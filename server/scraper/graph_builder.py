"""
Graph Builder Module
Orchestrates recursive graph expansion combining Wikidata + Wikipedia.
"""
from typing import List, Set, Dict, Any, Optional
from concurrent.futures import ThreadPoolExecutor, as_completed
import sys
import os

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from schemas import GraphResponse, Node, Edge, PrimaryLinks, Source
from scraper.wikidata_client import WikidataClient
from scraper.wikipedia_enricher import WikipediaEnricher
from scraper.utils import (
    validate_qid, deduplicate_nodes, deduplicate_edges,
    normalize_confidence, extract_qid_from_uri
)


class GraphBuilder:
    """Orchestrates recursive graph expansion using Wikidata + Wikipedia."""
    
    # Relationship properties to expand (whitelist for controlled expansion)
    RELATIONSHIP_WHITELIST = [
        # --- PERSONAL / FAMILY ---
        "P26",   # spouse
        "P40",   # child
        "P3373", # sibling
        "P22",   # father
        "P25",   # mother
        "P451",  # unmarried partner

        # --- BUSINESS / PROFESSIONAL ---
        "P112",  # founded by / founder of
        "P169",  # chief executive officer
        "P108",  # employer
        "P127",  # owned by
        "P749",  # parent organization
        "P355",  # subsidiary
        "P1830", # owner of
        "P6",    # head of government / head of executive body
        "P488",  # chairperson
        "P1037", # director / manager
    ]
    
    # Max relationships per entity per level
    MAX_RELATIONSHIPS_DEPTH_1 = 20  # Root level
    MAX_RELATIONSHIPS_DEPTH_2 = 10  # Level 1
    MAX_RELATIONSHIPS_DEPTH_3 = 5   # Level 2+
    
    # Max total nodes per depth
    MAX_NODES_DEPTH_1 = 25
    MAX_NODES_DEPTH_2 = 50
    MAX_NODES_DEPTH_3 = 100
    
    def __init__(self):
        self.wikidata_client = WikidataClient()
        self.wikipedia_enricher = WikipediaEnricher()
        self.visited_qids: Set[str] = set()
        self.nodes: List[Node] = []
        self.edges: List[Edge] = []
        self.max_depth = 3
    
    def _get_max_relationships_for_level(self, level: int) -> int:
        """Get max relationships allowed for current expansion level."""
        if level == 0:
            return self.MAX_RELATIONSHIPS_DEPTH_1
        elif level == 1:
            return self.MAX_RELATIONSHIPS_DEPTH_2
        else:
            return self.MAX_RELATIONSHIPS_DEPTH_3
    
    def _get_max_nodes(self, depth: int) -> int:
        """Get max total nodes allowed for current depth."""
        if depth == 1:
            return self.MAX_NODES_DEPTH_1
        elif depth == 2:
            return self.MAX_NODES_DEPTH_2
        else:
            return self.MAX_NODES_DEPTH_3
    
    def _create_node_from_entity(
        self,
        qid: str,
        entity_data: Dict[str, Any],
        wikipedia_data: Dict[str, Any],
        confidence: float = 1.0
    ) -> Node:
        """
        Create a Node object from Wikidata + Wikipedia data.
        
        Args:
            qid: Wikidata Q-ID
            entity_data: Data from WikidataClient.get_entity_data()
            wikipedia_data: Data from WikipediaEnricher.enrich_entity()
            confidence: Confidence score
            
        Returns:
            Node object
        """
        return Node(
            id=qid,
            label=entity_data.get("label", "Unknown"),
            type=entity_data.get("type", "Entity"),
            description=wikipedia_data.get("summary", entity_data.get("description", "")),
            avatar=wikipedia_data.get("image_url"),
            confidence=normalize_confidence(confidence),
            primaryLinks=wikipedia_data.get("links"),  # From Wikipedia enrichment
            sources=wikipedia_data.get("sources", []),  # From Wikipedia enrichment
            data={
                "qid": qid,
                "wikipedia_url": wikipedia_data.get("page_url"),
                "wikidata_url": f"https://www.wikidata.org/wiki/{qid}",
                "source": "wikidata+wikipedia"
            }
        )
    
    def _enrich_entity(self, qid: str, label: str) -> Dict[str, Any]:
        """
        Enrich single entity with Wikipedia data.
        
        Args:
            qid: Wikidata Q-ID
            label: Entity label
            
        Returns:
            Enrichment data dict
        """
        try:
            return self.wikipedia_enricher.enrich_entity(qid, label, self.wikidata_client)
        except Exception as e:
            print(f"⚠️ Enrichment failed for {qid}: {str(e)}")
            return {
                "summary": "No description available.",
                "image_url": None,
                "infobox": {},
                "page_url": None
            }
    
    def _expand_entity(
        self,
        qid: str,
        current_depth: int,
        max_depth: int,
        parent_qid: Optional[str] = None,
        relationship_type: str = "ROOT"
    ) -> None:
        """
        Recursively expand an entity and its relationships.
        
        Args:
            qid: Wikidata Q-ID to expand
            current_depth: Current depth level (0 = root)
            max_depth: Maximum depth to expand to
            parent_qid: Parent entity Q-ID (for edge creation)
            relationship_type: Type of relationship from parent
        """
        # Check if already visited (cycle prevention)
        if qid in self.visited_qids:
            return
        
        # Check if we've hit node limit
        max_nodes = self._get_max_nodes(max_depth)
        if len(self.nodes) >= max_nodes:
            return
        

        
        # Mark as visited
        self.visited_qids.add(qid)
        
        # Fetch entity data from Wikidata
        entity_data = self.wikidata_client.get_entity_data(qid)
        if not entity_data:
            print(f"{'  ' * current_depth}⚠️ No Wikidata data for {qid}")
            return
        
        # Enrich with Wikipedia
        wikipedia_data = self._enrich_entity(qid, entity_data.get("label", ""))
        
        # Calculate confidence (decrease with depth)
        confidence = 1.0 / (current_depth + 1)
        
        # Create node
        node = self._create_node_from_entity(qid, entity_data, wikipedia_data, confidence)
        self.nodes.append(node)
        
        # Create edge from parent (if not root)
        if parent_qid and parent_qid in self.visited_qids:
            edge = Edge(
                id=f"{parent_qid}-{qid}",
                source=parent_qid,
                target=qid,
                relationshipType=relationship_type,
                confidence=normalize_confidence(confidence),
                evidence={"source": "Wikidata SPARQL"}
            )
            self.edges.append(edge)
        
        # Stop if we've reached max depth
        if current_depth >= max_depth:
            return
        
        # Get relationships
        max_relationships_for_depth = self._get_max_relationships_for_level(current_depth)
        
        # 2.5 Hybrid Expansion: Add nodes found in Wikipedia Summary
        # This fulfills the user requirement to "get more nodes from wikidata and from wikipidia"
        wiki_related_entities = []
        label = entity_data.get("label", "Unknown")
        if wikipedia_data.get("summary_links"):
            # Limit to top 5 links to keep API calls reasonable
            for i, link in enumerate(wikipedia_data["summary_links"]):
                if i >= 5: # Limit to 5 summary links
                    break
                
                link_title = link["title"]
                try:
                    # Use search_entities to get QID and label, as search_entity only returns QID
                    search_results = self.wikidata_client.search_entities(link_title)
                    if search_results:
                        # Take the first result as the most relevant
                        wiki_qid = search_results[0]["id"]
                        wiki_label = search_results[0]["label"]
                        
                        # Avoid self-loops and already visited nodes
                        if wiki_qid == qid or wiki_qid in self.visited_qids:
                            continue
                            
                        # Add connection to a temporary list for processing
                        wiki_related_entities.append({
                            "target_qid": wiki_qid,
                            "property_id": "P_WIKI_MENTION", # Custom property for Wikipedia mentions
                            "property_label": "mentioned in Wikipedia",
                            "target_label": wiki_label
                        })
                except Exception as e:
                    print(f"{'  ' * current_depth}  ⚠️ Failed to resolve Wiki link '{link_title}': {e}")

        # Get structured relationships from Wikidata (Outgoing)
        wikidata_relationships = self.wikidata_client.get_relationships(qid, max_relationships_for_depth)
        
        # Filter Wikidata relationships by whitelist
        filtered_outgoing = [
            rel for rel in wikidata_relationships
            if rel["property_id"] in self.RELATIONSHIP_WHITELIST
        ]
        
        # Get incoming relationships (Reverse: Companies where Person is Founder/CEO etc.)
        # This is critical for finding companies associated with a person!
        wikidata_incoming = self.wikidata_client.get_incoming_relationships(qid, max_relationships_for_depth)
        
        # Merge all findings with a Balanced Strategy
        # We want to ensure we get a mix of Family (Outgoing), Business (Incoming), and Context (Wiki)
        # instead of just filling the quota with the first list.
        
        relationships_to_expand = []
        limit = max_relationships_for_depth
        
        # Queues to draw from
        q_outgoing = list(filtered_outgoing)
        q_incoming = list(wikidata_incoming)
        q_wiki = list(wiki_related_entities)
        
        # Round-robin selection to ensure diversity
        while len(relationships_to_expand) < limit and (q_outgoing or q_incoming or q_wiki):
            # 1. Prefer Outgoing (Family/Personal)
            if q_outgoing:
                relationships_to_expand.append(q_outgoing.pop(0))
            
            if len(relationships_to_expand) >= limit: break
                
            # 2. Then Incoming (Business/Companies)
            if q_incoming:
                relationships_to_expand.append(q_incoming.pop(0))
            
            if len(relationships_to_expand) >= limit: break
            
            # 3. Then Wikipedia Context
            if q_wiki:
                relationships_to_expand.append(q_wiki.pop(0))
        

        
        # Recursively expansion
        for rel in relationships_to_expand:
            if len(self.nodes) >= max_nodes:
                break
            
            target_qid = rel.get("target_qid") or rel.get("id") # Handle potential schema diffs
            if not target_qid:
                 continue

            confidence_score = 1.0
            if rel.get("property_id") == "P_WIKI_MENTION":
                confidence_score = 0.9
            
            # Label adjustment for incoming edges to make them readable
            rel_label = rel.get("property_label", "related_to")
            if rel.get("direction") == "incoming":
                 # e.g. "founded by" -> "founder of" (manual map or just append arrow)
                 # Simpler: just use the label from query (which is usually the property name "founded by")
                 # But visually in graph "SpaceX --[founded by]--> Elon" is correct. 
                 # But if we draw edge Elon -> SpaceX, label "founded by" is wrong.
                 # Edge direction in graph is Source -> Target.
                 # If we are validly exploring Elon -> SpaceX, we create Edge(Elon, SpaceX).
                 # Label should be "founder of".
                 # Wikidata doesn't easily give inverse labels.
                 # We'll stick to the property label for now, or maybe map common ones.
                 pass

            # Skip if already visited (cycle prevention)
            if target_qid in self.visited_qids:
                # If target is already visited, just add an edge if it doesn't exist
                existing_edge_id = f"{qid}-{target_qid}"
                if not any(edge.id == existing_edge_id for edge in self.edges):
                    edge = Edge(
                        id=existing_edge_id,
                        source=qid,
                        target=target_qid,
                        relationshipType=rel_label,
                        confidence=normalize_confidence(confidence_score),
                        evidence={"source": "Wikidata (Incoming)" if rel.get("direction") == "incoming" else "Wikidata"}
                    )
                    self.edges.append(edge)
                continue
            
            # Recursively expand
            self._expand_entity(
                target_qid, 
                current_depth + 1, 
                max_depth,
                parent_qid=qid,
                relationship_type=rel_label
            )
    
    async def expand(self, entity_name: str, depth: int = 1) -> GraphResponse:
        """
        Main entry point: Expand entity graph with specified depth.
        
        Args:
            entity_name: Entity name to search for
            depth: Expansion depth (1-3)
            
        Returns:
            GraphResponse with nodes and edges
        """
        # Validate and clamp depth
        depth = max(1, min(depth, self.max_depth))
        

        
        # Reset state
        self.visited_qids = set()
        self.nodes = []
        self.edges = []
        
        try:
            # Step 1: Search for entity Q-ID
            qid = self.wikidata_client.search_entity(entity_name)
            if not qid:
                print(f"❌ Entity not found in Wikidata: '{entity_name}'")
                return GraphResponse(
                    nodes=[],
                    edges=[],
                    stats={
                        "status": "not_found",
                        "query": entity_name,
                        "message": "Entity not found in Wikidata"
                    }
                )
            

            
            # Step 2: Recursively expand from root
            self._expand_entity(
                qid=qid,
                current_depth=0,
                max_depth=depth,  # depth=1 means expand to depth 1 (not depth 0)
                parent_qid=None,
                relationship_type="ROOT"
            )
            
            # Step 3: Deduplicate
            self.nodes = deduplicate_nodes(self.nodes)
            self.edges = deduplicate_edges(self.edges)
            

            
            return GraphResponse(
                nodes=self.nodes,
                edges=self.edges,
                stats={
                    "status": "success",
                    "query": entity_name,
                    "root_qid": qid,
                    "depth": depth,
                    "total_nodes": len(self.nodes),
                    "total_edges": len(self.edges),
                    "source": "wikidata+wikipedia"
                }
            )
            
        except Exception as e:
            print(f"❌ Error during graph expansion: {str(e)}")
            import traceback
            traceback.print_exc()
            
            return GraphResponse(
                nodes=[],
                edges=[],
                stats={
                    "status": "error",
                    "query": entity_name,
                    "message": str(e)
                }
            )
