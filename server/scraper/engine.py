import os
import sys
import requests
import wikipediaapi
from bs4 import BeautifulSoup
from typing import List, Set, Dict, Optional, Tuple
from concurrent.futures import ThreadPoolExecutor, as_completed

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from schemas import GraphResponse, Node, Edge, PrimaryLinks, Source
from scraper.graph_builder import GraphBuilder

class GraphScraper:
    # Safety limits per depth level
    MAX_NODES_DEPTH_1 = 20
    MAX_NODES_DEPTH_2 = 40
    MAX_DEPTH = 3  # Updated to match GraphBuilder max depth
    
    def __init__(self, use_hybrid: bool = True):
        """
        Initialize GraphScraper.
        
        Args:
            use_hybrid: If True, use hybrid Wikidata+Wikipedia approach.
                       If False, use legacy Wikipedia-only approach.
        """
        self.use_hybrid = use_hybrid
        self.base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.storage_dir = os.path.join(self.base_dir, "storage")
        os.makedirs(self.storage_dir, exist_ok=True)
        
        # Initialize hybrid graph builder if enabled
        if self.use_hybrid:
            self.graph_builder = GraphBuilder()
        else:
            pass
        
        # Keep Wikipedia client for backward compatibility
        self.wiki = wikipediaapi.Wikipedia(
            user_agent='GraphExplorer/1.0 (Educational Project; farouk@example.com)',
            language='en'
        )
        
        self.headers = {"User-Agent": "GraphExplorer/1.0 (Educational Project)"}

    def _extract_links(self, soup: BeautifulSoup) -> PrimaryLinks:
        """Extract website and social media links from infobox and external links."""
        links = PrimaryLinks()
        infobox = soup.find("table", class_="infobox")
        
        if infobox:
            rows = infobox.find_all("tr")
            for row in rows:
                th = row.find("th")
                td = row.find("td")
                if th and td:
                    header = th.get_text(strip=True).lower()
                    if "website" in header or "official website" in header:
                        a_tag = td.find("a", href=True)
                        if a_tag:
                            links.website = a_tag["href"]
        
        # Check External links section and infobox for social media
        external_links_section = soup.find("span", id="External_links")
        search_areas = [infobox] if infobox else []
        if external_links_section:
            parent = external_links_section.find_parent(["h2", "h3"])
            if parent:
                sibling = parent.find_next_sibling()
                while sibling and sibling.name not in ["h2", "h3"]:
                    if sibling.name in ["ul", "div", "p"]:
                        search_areas.append(sibling)
                    sibling = sibling.find_next_sibling()
        
        social_map = {
            "linkedin": ["linkedin.com"],
            "twitter": ["twitter.com", "x.com"],
            "instagram": ["instagram.com"],
            "facebook": ["facebook.com"]
        }
        
        for area in search_areas:
            a_tags = area.find_all("a", href=True)
            for a in a_tags:
                href = a["href"].lower()
                for key, domains in social_map.items():
                    if getattr(links, key) is None:  # Only set if not already found
                        if any(domain in href for domain in domains):
                            # Ensure it's not a generic link
                            if len(href.split("/")) > 3:
                                setattr(links, key, a["href"])
        
        return links

    def _extract_sources(self, soup: BeautifulSoup) -> List[Source]:
        """Extract real citations from the Reference section."""
        sources = []
        
        # Strategy 1: Look for specific reference containers
        containers = soup.find_all(["div", "ol", "ul"], class_=["reflist", "references"])
        
        # Strategy 2: Look for the References header and scan after it
        if not containers:
            ref_header = soup.find(["h2", "h3"], id=["References", "Bibliography", "Notes"])
            if ref_header:
                sibling = ref_header.find_next_sibling()
                while sibling and len(sources) < 10:
                    if sibling.name in ["div", "ol", "ul"] and ("reflist" in sibling.get("class", []) or "references" in sibling.get("class", [])):
                        containers.append(sibling)
                        break
                    # Sometimes references are just listed in p tags or bare lists after header
                    if sibling.name in ["ol", "ul"]:
                        containers.append(sibling)
                        break
                    sibling = sibling.find_next_sibling()

        processed_urls = set()
        
        for container in containers:
            if len(sources) >= 10:
                break
                
            items = container.find_all("li")
            for item in items:
                if len(sources) >= 10:
                    break
                    
                # Try to find the external link citation
                link = item.find("a", class_="external", href=True)
                if link:
                    url = link["href"]
                    if url in processed_urls:
                        continue
                        
                    # Extract title
                    title = None
                    
                    # Try to get text from the widely used 'reference-text' span
                    ref_text_span = item.find("span", class_="reference-text")
                    if ref_text_span:
                        title = ref_text_span.get_text(strip=True)
                    else:
                        # Fallback to the link text or surrounding text
                        title = link.get_text(strip=True)
                        if not title or len(title) < 5:
                           title = item.get_text(strip=True)

                    if title:
                        # Clean up title
                        import re
                        # Remove [1], ^, retrieved dates, etc.
                        title = re.sub(r'\[\d+\]', '', title)
                        title = re.sub(r'\^', '', title).strip()
                        
                        if len(title) > 120:
                            title = title[:117] + "..."
                        
                        sources.append(Source(title=title, url=url))
                        processed_urls.add(url)
                        
        return sources

    def _detect_entity_type(self, soup: BeautifulSoup) -> str:
        """Detect entity type based on infobox keywords."""
        infobox = soup.find("table", class_="infobox")
        if not infobox:
            return "Entity"
        
        infobox_text = infobox.get_text().lower()
        
        person_keywords = ["born", "spouse", "occupation", "education", "died", "children", "parents"]
        company_keywords = ["founded", "industry", "headquarters", "revenue", "employees", "ceo", "traded as"]
        
        person_score = sum(1 for kw in person_keywords if kw in infobox_text)
        company_score = sum(1 for kw in company_keywords if kw in infobox_text)
        
        if person_score > company_score:
            return "Person"
        elif company_score > person_score:
            return "Company"
        return "Entity"

    def _rank_sources(self, sources: List[Source], entity_name: str) -> List[Source]:
        """Rank sources by relevance and importance."""
        if not sources:
            return []
            
        ranked = []
        entity_lower = entity_name.lower()
        entity_parts = entity_lower.split()
        
        for i, source in enumerate(sources):
            score = 0
            title_lower = source.title.lower() if source.title else ""
            url_lower = source.url.lower()
            
            # Tier 1: Official Links (+3)
            if "official" in title_lower or "official" in url_lower:
                score += 3
            if "website" in title_lower and entity_parts[0] in title_lower:
                score += 3
                
            # Tier 2: High Value Documents (+2)
            high_value_keywords = ["annual report", "profile", "biography", "investor relations", "history of"]
            if any(kw in title_lower for kw in high_value_keywords):
                score += 2
                
            # Tier 3: Entity Match (+1)
            if entity_lower in title_lower:
                score += 1
                
            # Tier 4: Reputable Domains (+1)
            reputable_domains = ["nytimes.com", "bloomberg.com", "reuters.com", "wsj.com", "forbes.com", "sec.gov"]
            if any(domain in url_lower for domain in reputable_domains):
                score += 1

            ranked.append({
                "source": source,
                "score": score,
                "original_index": i
            })
            
        # Sort: Primary by score (desc), Secondary by original index (asc)
        ranked.sort(key=lambda x: (-x["score"], x["original_index"]))
        
        return [item["source"] for item in ranked]

    def _enrich_entity(self, title: str) -> Dict:
        """Perform a mini-fetch to get avatar and description for an entity."""
        try:
            safe_title = title.replace(" ", "_")
            # Use standard wiki page fetch for better content
            page = self.wiki.page(title)
            if not page.exists():
                return {"exists": False, "avatar": None, "description": None, "type": "Entity", "links": None, "sources": []}
            
            api_url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{safe_title}"
            response = requests.get(api_url, headers=self.headers, timeout=5)
            
            avatar = None
            description = page.summary[:200] + "..." if len(page.summary) > 200 else page.summary
            
            if response.status_code == 200:
                data = response.json()
                avatar = data.get("thumbnail", {}).get("source")
            
            # For links and sources, we need the full page soup
            resp = requests.get(page.fullurl, headers=self.headers, timeout=10)
            links = None
            sources = []
            entity_type = "Entity"
            
            if resp.status_code == 200:
                soup = BeautifulSoup(resp.text, 'html.parser')
                links = self._extract_links(soup)
                raw_sources = self._extract_sources(soup)
                sources = self._rank_sources(raw_sources, title)
                entity_type = self._detect_entity_type(soup)
            
            return {
                "exists": True,
                "avatar": avatar,
                "description": description,
                "type": entity_type,
                "links": links,
                "sources": sources
            }
            
        except Exception as e:
            print(f"⚠️ Error enriching {title}: {str(e)}")
            return {"exists": True, "avatar": None, "description": None, "type": "Entity", "links": None, "sources": []}

    def _extract_connections(self, soup: BeautifulSoup, page_title: str, max_connections: int = 15) -> List[Dict]:
        """Extract connections from infobox and summary."""
        infobox_connections = []
        infobox = soup.find("table", class_="infobox")
        
        if infobox:
            rows = infobox.find_all("tr")
            target_keys = ["Founder", "Spouse", "Key people", "Parent", "Children", "Founded by", "Title", "Known for", "Organizations", "Works", "Label", "Occupation", "Occupations"]
            
            for row in rows:
                header = row.find("th")
                if not header:
                    continue
                
                header_text = header.get_text(strip=True)
                matched_key = next((k for k in target_keys if k.lower() in header_text.lower()), None)
                
                if matched_key:
                    cell = row.find("td")
                    if cell:
                        links = cell.find_all("a", href=True)
                        for link in links:
                            title = link.get("title")
                            href = link.get("href")
                            
                            if not title or not href.startswith("/wiki/") or ":" in href:
                                continue
                            
                            label = "RELATED"
                            priority = 1
                            
                            if "Spouse" in matched_key:
                                label = "SPOUSE"
                                priority = 2
                            elif "Founder" in matched_key or "Founded by" in matched_key:
                                label = "FOUNDER"
                                priority = 3
                            elif "Parent" in matched_key:
                                label = "PARENT"
                                priority = 2
                            elif "Children" in matched_key:
                                label = "CHILD"
                                priority = 2
                            elif "Title" in matched_key or "Label" in matched_key:
                                label = "LEADER"
                                priority = 3
                            elif "Occupation" in matched_key or "Occupations" in matched_key:
                                # For Elon Musk, Occupations lists companies. For others it might be generic.
                                # Check if link text looks like a company?
                                # Priority 3 to ensure they are checked.
                                label = "ASSOCIATED"
                                priority = 3
                            elif "Known for" in matched_key or "Organizations" in matched_key or "Works" in matched_key:
                                label = "ASSOCIATED"
                                priority = 3
                                
                            infobox_connections.append({
                                "title": title,
                                "url": f"https://en.wikipedia.org{href}",
                                "label": label,
                                "confidence": 1.0,
                                "priority": priority
                            })

        # Summary connections
        summary_connections = []
        content_div = soup.find("div", id="mw-content-text")
        if content_div:
            parser_output = content_div.find("div", class_="mw-parser-output")
            if parser_output:
                elements = parser_output.find_all(["p", "ul"], recursive=False)
                
                for element in elements:
                    if len(summary_connections) >= 5:
                        break
                    
                    links = element.find_all("a", href=True)
                    for link in links:
                        title = link.get("title")
                        href = link.get("href")
                        
                        if not title or not href.startswith("/wiki/") or ":" in href:
                            continue
                            
                        if title == page_title:
                            continue

                        summary_connections.append({
                            "title": title,
                            "url": f"https://en.wikipedia.org{href}",
                            "label": "RELATED",
                            "confidence": 0.7,
                            "priority": 0  # Lowest priority
                        })
        
        # Combine and deduplicate
        all_potentials = infobox_connections + summary_connections
        
        # Sort by priority (high to low)
        all_potentials.sort(key=lambda x: x["priority"], reverse=True)
        
        final_connections = []
        seen_titles = {page_title}
        
        for conn in all_potentials:
            if len(final_connections) >= max_connections:
                break
            if conn["title"] not in seen_titles:
                final_connections.append(conn)
                seen_titles.add(conn["title"])
        
        return final_connections

    def _search_single(self, query: str, visited_nodes: Set[str], max_connections: int = 15) -> Tuple[Optional[Node], List[Dict]]:
        """
        Search for a single entity and return its node + connections.
        Does NOT create child nodes - just returns connection info.
        """
        try:
            page = self.wiki.page(query)
            
            if not page.exists():
                return None, []

            response = requests.get(page.fullurl, headers=self.headers, timeout=10)
            
            if response.status_code != 200:
                return None, []
                
            soup = BeautifulSoup(response.text, 'html.parser')
            
            # Get image
            image_url = None
            og_image = soup.find("meta", property="og:image")
            if og_image:
                image_url = og_image.get("content")
            
            root_type = self._detect_entity_type(soup)
            primary_links = self._extract_links(soup)
            raw_sources = self._extract_sources(soup)
            sources = self._rank_sources(raw_sources, page.title)
            
            root_node = Node(
                id=page.title.replace(" ", "_"),
                label=page.title,
                type=root_type,
                description=page.summary[0:200] + "..." if len(page.summary) > 200 else page.summary,
                avatar=image_url,
                confidence=1.0,
                primaryLinks=primary_links,
                sources=sources,
                data={
                    "url": page.fullurl,
                    "page_id": str(page.pageid),
                    "source": "Wikipedia"
                }
            )
            
            # Extract connections (excluding already visited)
            connections = self._extract_connections(soup, page.title, max_connections)
            connections = [c for c in connections if c["title"].replace(" ", "_") not in visited_nodes]
            
            return root_node, connections
            
        except Exception as e:
            print(f"⚠️ Error searching {query}: {str(e)}")
            return None, []

    async def search(self, query: str, depth: int = 1) -> GraphResponse:
        """
        Search for entities with recursive depth support.
        
        Args:
            query: Search term
            depth: How many levels deep to search (1-3 for hybrid, 1-2 for legacy)
        
        Returns:
            GraphResponse with nodes, edges, and stats
        """
        # Validate and clamp depth
        depth = min(max(depth, 1), self.MAX_DEPTH)
        
        # Route to hybrid or legacy implementation
        if self.use_hybrid:
            return await self.graph_builder.expand(query, depth)
        else:
            return await self._search_legacy(query, depth)
    
    async def _search_legacy(self, query: str, depth: int = 1) -> GraphResponse:
        """
        Legacy Wikipedia-only search implementation.
        Kept for backward compatibility and comparison testing.
        
        Args:
            query: Search term
            depth: How many levels deep to search (1 = direct connections, 2 = friends of friends)
        """
        
        max_nodes = self.MAX_NODES_DEPTH_1 if depth == 1 else self.MAX_NODES_DEPTH_2
        
        try:
            nodes: List[Node] = []
            edges: List[Edge] = []
            visited_nodes: Set[str] = set()
            
            # Level 1: Search the main query
            root_node, root_connections = self._search_single(query, visited_nodes, max_connections=15)
            
            if not root_node:
                return GraphResponse(
                    nodes=[], edges=[],
                    stats={"status": "not_found", "query": query}
                )
            
            nodes.append(root_node)
            visited_nodes.add(root_node.id)
            
            # Enrich and create nodes for level 1 connections
            enrichment_results = {}
            
            with ThreadPoolExecutor(max_workers=5) as executor:
                future_to_title = {
                    executor.submit(self._enrich_entity, conn["title"]): conn["title"]
                    for conn in root_connections
                }
                
                for future in as_completed(future_to_title):
                    title = future_to_title[future]
                    try:
                        enrichment_results[title] = future.result()
                    except Exception as e:
                        enrichment_results[title] = {"exists": True, "avatar": None, "description": None, "type": "Entity"}
            
            # Create level 1 nodes and edges
            level_1_nodes = []
            for conn in root_connections:
                if len(nodes) >= max_nodes:
                    break
                    
                conn_id = conn["title"].replace(" ", "_")
                
                if conn_id in visited_nodes:
                    continue
                
                enrichment = enrichment_results.get(conn["title"], {})
                
                neighbor_node = Node(
                    id=conn_id,
                    label=conn["title"],
                    type=enrichment.get("type", "Entity"),
                    description=enrichment.get("description") or "No description available.",
                    avatar=enrichment.get("avatar"),
                    confidence=conn["confidence"],
                    primaryLinks=enrichment.get("links"),
                    sources=enrichment.get("sources"),
                    data={"url": conn["url"]}
                )
                nodes.append(neighbor_node)
                level_1_nodes.append(neighbor_node)
                visited_nodes.add(conn_id)
                
                edge = Edge(
                    id=f"{root_node.id}-{conn_id}",
                    source=root_node.id,
                    target=conn_id,
                    relationshipType=conn["label"],
                    confidence=conn["confidence"],
                    evidence={"source": "Wikipedia Infobox/Summary"}
                )
                edges.append(edge)

            # Level 2: Search friends of friends (if depth > 1)
            if depth >= 2 and len(nodes) < max_nodes:
                # Take top 3-4 level 1 nodes for recursive search
                nodes_to_expand = level_1_nodes[:4]
                
                
                for expand_node in nodes_to_expand:
                    if len(nodes) >= max_nodes:
                        break
                    
                    _, sub_connections = self._search_single(
                        expand_node.label, 
                        visited_nodes, 
                        max_connections=4  # Fewer connections per sub-node
                    )
                    
                    # Limit sub-connections
                    sub_connections = sub_connections[:3]
                    
                    # Enrich sub-connections
                    sub_enrichments = {}
                    with ThreadPoolExecutor(max_workers=3) as executor:
                        future_to_title = {
                            executor.submit(self._enrich_entity, conn["title"]): conn["title"]
                            for conn in sub_connections
                        }
                        for future in as_completed(future_to_title):
                            title = future_to_title[future]
                            try:
                                sub_enrichments[title] = future.result()
                            except:
                                sub_enrichments[title] = {"exists": True, "avatar": None, "description": None, "type": "Entity", "links": None, "sources": []}
                    
                    # Create level 2 nodes and edges
                    for conn in sub_connections:
                        if len(nodes) >= max_nodes:
                            break
                            
                        conn_id = conn["title"].replace(" ", "_")
                        
                        if conn_id in visited_nodes:
                            # Node exists, just create edge if not duplicate
                            edge_id = f"{expand_node.id}-{conn_id}"
                            if not any(e.id == edge_id for e in edges):
                                # Check reverse edge doesn't exist
                                reverse_edge_id = f"{conn_id}-{expand_node.id}"
                                if not any(e.id == reverse_edge_id for e in edges):
                                    edge = Edge(
                                        id=edge_id,
                                        source=expand_node.id,
                                        target=conn_id,
                                        relationshipType=conn["label"],
                                        confidence=conn["confidence"] * 0.8,  # Reduce confidence for depth 2
                                        evidence={"source": "Wikipedia Infobox/Summary (Depth 2)"}
                                    )
                                    edges.append(edge)
                            continue
                        
                        enrichment = sub_enrichments.get(conn["title"], {})
                        
                        sub_node = Node(
                            id=conn_id,
                            label=conn["title"],
                            type=enrichment.get("type", "Entity"),
                            description=enrichment.get("description") or "No description available.",
                            avatar=enrichment.get("avatar"),
                            confidence=conn["confidence"] * 0.8,  # Reduce confidence for depth 2
                            primaryLinks=enrichment.get("links"),
                            sources=enrichment.get("sources"),
                            data={"url": conn["url"]}
                        )
                        nodes.append(sub_node)
                        visited_nodes.add(conn_id)
                        
                        edge = Edge(
                            id=f"{expand_node.id}-{conn_id}",
                            source=expand_node.id,
                            target=conn_id,
                            relationshipType=conn["label"],
                            confidence=conn["confidence"] * 0.8,
                            evidence={"source": "Wikipedia Infobox/Summary (Depth 2)"}
                        )
                        edges.append(edge)


            
            return GraphResponse(
                nodes=nodes,
                edges=edges,
                stats={
                    "status": "success",
                    "query": query,
                    "depth": depth,
                    "total_nodes": len(nodes),
                    "total_edges": len(edges)
                }
            )

        except Exception as e:
            print(f"⚠️ Unexpected error: {str(e)}")
            return GraphResponse(
                nodes=[], edges=[],
                stats={"status": "error", "message": str(e)}
            )
