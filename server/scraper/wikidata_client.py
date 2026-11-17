"""
Wikidata SPARQL Client
Provides interface to Wikidata knowledge graph via SPARQL queries.
"""
import requests
from typing import Optional, List, Dict, Any
from cachetools import TTLCache
import time


class WikidataClient:
    """Client for querying Wikidata via SPARQL endpoint."""
    
    SPARQL_ENDPOINT = "https://query.wikidata.org/sparql"
    ENTITY_SEARCH_URL = "https://www.wikidata.org/w/api.php"
    
    # Cache for entity lookups (TTL = 1 hour)
    _entity_cache = TTLCache(maxsize=500, ttl=3600)
    
    # Relationship properties we care about (whitelist for controlled expansion)
    RELATIONSHIP_PROPERTIES = {
        "P31": "instance_of",          # Type classification
        "P106": "occupation",           # Person's occupation
        "P108": "employer",             # Works for
        "P127": "owned_by",             # Company ownership
        "P159": "headquarters",         # Company HQ
        "P452": "industry",             # Industry classification
        "P1830": "owner_of",            # Inverse of owned_by
        "P26": "spouse",                # Spouse relationship
        "P22": "father",                # Parent relationships
        "P25": "mother",
        "P40": "child",
        "P3373": "sibling",
        "P102": "member_of",            # Political party, organization
        "P166": "award_received",       # Awards
        "P101": "field_of_work",        # Research/work domain
        "P39": "position_held",         # Job titles
        "P112": "founded_by",           # Company founders
        "P169": "ceo",                  # Chief executive
        "P27": "country_of_citizenship" # Nationality
    }
    
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": "GraphSight/1.0 (Educational; farouk@example.com)"
        })
        self._last_request_time = 0
        self._min_request_interval = 0.5  # Rate limit: 2 requests/second
    
    def _rate_limit(self):
        """Enforce rate limiting to avoid 429 errors."""
        elapsed = time.time() - self._last_request_time
        if elapsed < self._min_request_interval:
            time.sleep(self._min_request_interval - elapsed)
        self._last_request_time = time.time()
    
    def search_entity(self, name: str) -> Optional[str]:
        """
        Search for an entity by name and return its Q-ID.
        
        Args:
            name: Entity name (e.g., "Elon Musk")
            
        Returns:
            Q-ID string (e.g., "Q317521") or None if not found
        """
        # Check cache first
        cache_key = f"search:{name.lower()}"
        if cache_key in self._entity_cache:
            return self._entity_cache[cache_key]
        
        self._rate_limit()
        
        try:
            params = {
                "action": "wbsearchentities",
                "format": "json",
                "language": "en",
                "search": name,
                "limit": 1
            }
            
            response = self.session.get(self.ENTITY_SEARCH_URL, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            if data.get("search"):
                qid = data["search"][0]["id"]
                self._entity_cache[cache_key] = qid
                return qid
                
            self._entity_cache[cache_key] = None
            return None
            
        except Exception as e:
            print(f"⚠️ Wikidata search error for '{name}': {str(e)}")
            return None
    
    def search_entities(self, name: str, limit: int = 5) -> List[Dict[str, str]]:
        """
        Search for entities by name and return a list of matches.
        
        Args:
            name: Entity name (e.g., "Elon Musk")
            limit: Maximum number of results
            
        Returns:
            List of dicts containing 'id' and 'label'
        """
        self._rate_limit()
        
        try:
            params = {
                "action": "wbsearchentities",
                "format": "json",
                "language": "en",
                "search": name,
                "limit": limit
            }
            
            response = self.session.get(self.ENTITY_SEARCH_URL, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            results = []
            if data.get("search"):
                for item in data["search"]:
                    results.append({
                        "id": item["id"],
                        "label": item.get("label", name)
                    })
            return results
            
        except Exception as e:
            print(f"⚠️ Wikidata search error for '{name}': {str(e)}")
            return []

    def get_entity_data(self, qid: str) -> Optional[Dict[str, Any]]:
        """
        Fetch entity metadata from Wikidata.
        
        Args:
            qid: Wikidata Q-ID
            
        Returns:
            Dict with label, description, type, wikipedia_link
        """
        # Check cache
        cache_key = f"entity:{qid}"
        if cache_key in self._entity_cache:
            return self._entity_cache[cache_key]
        
        self._rate_limit()
        
        query = f"""
        SELECT ?label ?description ?typeLabel ?article WHERE {{
          wd:{qid} rdfs:label ?label .
          OPTIONAL {{ wd:{qid} schema:description ?description . }}
          OPTIONAL {{ 
            wd:{qid} wdt:P31 ?type .
            ?type rdfs:label ?typeLabel .
            FILTER(LANG(?typeLabel) = "en")
          }}
          OPTIONAL {{
            ?article schema:about wd:{qid} .
            ?article schema:inLanguage "en" .
            ?article schema:isPartOf <https://en.wikipedia.org/> .
          }}
          FILTER(LANG(?label) = "en")
          FILTER(LANG(?description) = "en")
        }}
        LIMIT 1
        """
        
        try:
            params = {"query": query, "format": "json"}
            response = self.session.get(self.SPARQL_ENDPOINT, params=params, timeout=15)
            response.raise_for_status()
            
            data = response.json()
            bindings = data.get("results", {}).get("bindings", [])
            
            if not bindings:
                self._entity_cache[cache_key] = None
                return None
            
            result = bindings[0]
            entity_data = {
                "qid": qid,
                "label": result.get("label", {}).get("value", ""),
                "description": result.get("description", {}).get("value", ""),
                "type": result.get("typeLabel", {}).get("value", "Entity"),
                "wikipedia_url": result.get("article", {}).get("value")
            }
            
            self._entity_cache[cache_key] = entity_data
            return entity_data
            
        except Exception as e:
            print(f"⚠️ Wikidata entity fetch error for {qid}: {str(e)}")
            return None
    
    def get_relationships(self, qid: str, max_relationships: int = 20) -> List[Dict[str, Any]]:
        """
        Fetch relationships for an entity.
        
        Args:
            qid: Wikidata Q-ID
            max_relationships: Maximum number of relationships to return
            
        Returns:
            List of relationship dicts with property, target_qid, target_label
        """
        self._rate_limit()
        
        # Build SPARQL query for relationships
        # Use wdt: for property predicates (truthy statements)
        property_filters = " ".join([f"wdt:{prop}" for prop in self.RELATIONSHIP_PROPERTIES.keys()])
        
        query = f"""
        SELECT ?prop ?propLabel ?target ?targetLabel WHERE {{
          # Find all relationships from the entity
          {{
            SELECT ?prop ?target WHERE {{
              VALUES ?prop {{ {property_filters} }}
              wd:{qid} ?prop ?target .
              FILTER(STRSTARTS(STR(?target), "http://www.wikidata.org/entity/Q"))
            }}
            LIMIT {max_relationships}
          }}
          
          # Get labels
          SERVICE wikibase:label {{ 
            bd:serviceParam wikibase:language "en" .
            ?target rdfs:label ?targetLabel .
            ?prop rdfs:label ?propLabel .
          }}
        }}
        """
        
        try:
            params = {"query": query, "format": "json"}
            response = self.session.get(self.SPARQL_ENDPOINT, params=params, timeout=15)
            response.raise_for_status()
            
            data = response.json()
            bindings = data.get("results", {}).get("bindings", [])
            
            relationships = []
            for binding in bindings:
                property_uri = binding.get("prop", {}).get("value", "")
                property_id = property_uri.split("/")[-1] if property_uri else ""
                
                target_uri = binding.get("target", {}).get("value", "")
                target_qid = target_uri.split("/")[-1] if target_uri else ""
                
                if property_id in self.RELATIONSHIP_PROPERTIES and target_qid.startswith("Q"):
                    # Prioritize our local human-readable label
                    fallback_label = self.RELATIONSHIP_PROPERTIES.get(property_id, "related to")
                    prop_label = binding.get("propLabel", {}).get("value")
                    
                    # If label service failed or returned a URI, use our fallback
                    if not prop_label or prop_label.startswith("http"):
                        prop_label = fallback_label

                    relationships.append({
                        "property_id": property_id,
                        "property_label": prop_label,
                        "target_qid": target_qid,
                        "target_label": binding.get("targetLabel", {}).get("value", "Unknown")
                    })
            
            return relationships
            
        except Exception as e:
            print(f"⚠️ Wikidata relationships fetch error for {qid}: {str(e)}")
            return []
    
    def get_incoming_relationships(self, qid: str, max_relationships: int = 15) -> List[Dict[str, Any]]:
        """
        Fetch entities that link TO this entity (reverse relationships).
        Useful for finding Companies founded/led by a Person.
        
        Args:
            qid: Wikidata Q-ID (e.g., Q317521 for Elon Musk)
            max_relationships: limit
            
        Returns:
            List of relationship dicts (formatted like get_relationships)
        """
        self._rate_limit()
        
        # Properties to check in reverse (Organization -> Person)
        # P112: founded by
        # P169: chief executive officer
        # P1037: director / manager
        # P488: chairperson
        # P35: head of state
        # P6: head of government
        incoming_properties = ["P112", "P169", "P1037", "P488", "P35", "P6"]
        
        values_clause = " ".join([f"wdt:{p}" for p in incoming_properties])
        
        query = f"""
        SELECT ?source ?sourceLabel ?prop ?propLabel WHERE {{
          VALUES ?prop {{ {values_clause} }}
          
          # Find entities that have 'qid' as the object of these properties
          ?source ?prop wd:{qid} .
          
          # Ensure source is a valid Q-item
          FILTER(STRSTARTS(STR(?source), "http://www.wikidata.org/entity/Q"))
          
          SERVICE wikibase:label {{ 
            bd:serviceParam wikibase:language "en" .
            ?source rdfs:label ?sourceLabel .
            ?prop rdfs:label ?propLabel .
          }}
        }}
        LIMIT {max_relationships}
        """
        
        try:
            params = {"query": query, "format": "json"}
            response = self.session.get(self.SPARQL_ENDPOINT, params=params, timeout=15)
            response.raise_for_status()
            
            data = response.json()
            bindings = data.get("results", {}).get("bindings", [])
            
            relationships = []
            for binding in bindings:
                source_uri = binding.get("source", {}).get("value", "")
                source_qid = source_uri.split("/")[-1] if source_uri else ""
                
                prop_uri = binding.get("prop", {}).get("value", "")
                prop_id = prop_uri.split("/")[-1] if prop_uri else ""
                
                if source_qid.startswith("Q"):
                    # Prioritize our local human-readable label
                    fallback_label = self.RELATIONSHIP_PROPERTIES.get(prop_id, "linked from")
                    prop_label = binding.get("propLabel", {}).get("value")
                    
                    if not prop_label or prop_label.startswith("http"):
                         prop_label = fallback_label
                    
                    relationships.append({
                        "property_id": prop_id,
                        # For incoming edges, the relationship is "inverted" in English
                        # If SpaceX (source) -> founded by (prop) -> Elon, 
                        # then for Elon, the rel is "founded" or "founder of"
                        "property_label": prop_label,
                        "target_qid": source_qid, # The "source" is the target of our graph traversal
                        "target_label": binding.get("sourceLabel", {}).get("value", "Unknown"),
                        "direction": "incoming"
                    })
            
            return relationships

        except Exception as e:
            print(f"⚠️ Wikidata incoming relationships fetch error for {qid}: {str(e)}")
            return []

    def get_wikipedia_sitelink(self, qid: str) -> Optional[str]:
        """
        Get English Wikipedia page title for a Q-ID.
        
        Args:
            qid: Wikidata Q-ID
            
        Returns:
            Wikipedia page title or None
        """
        entity_data = self.get_entity_data(qid)
        if entity_data and entity_data.get("wikipedia_url"):
            # Extract page title from URL
            url = entity_data["wikipedia_url"]
            if "/wiki/" in url:
                return url.split("/wiki/")[-1].replace("_", " ")
        return None
