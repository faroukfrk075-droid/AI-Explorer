"""
Wikipedia Enricher Module
Enriches Wikidata entities with Wikipedia content (summaries, images, infobox data).
"""
import requests
import wikipediaapi
import re
import sys
import os
from typing import Optional, Dict, Any, List
from bs4 import BeautifulSoup

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from schemas import Source, PrimaryLinks


class WikipediaEnricher:
    """Enriches entities with Wikipedia content."""
    
    def __init__(self):
        self.wiki = wikipediaapi.Wikipedia(
            user_agent='GraphSight/1.0 (Educational; farouk@example.com)',
            language='en'
        )
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": "GraphSight/1.0 (Educational)"
        })
    
    def get_wikipedia_page(self, title: str) -> Optional[wikipediaapi.WikipediaPage]:
        """
        Get Wikipedia page object by title.
        
        Args:
            title: Wikipedia page title (from Wikidata sitelink)
            
        Returns:
            WikipediaPage object or None if not found
        """
        try:
            page = self.wiki.page(title)
            if page.exists():
                return page
            return None
        except Exception as e:
            print(f"⚠️ Error fetching Wikipedia page '{title}': {str(e)}")
            return None
    
    def get_wikipedia_page_from_qid(self, qid: str, wikidata_client) -> Optional[wikipediaapi.WikipediaPage]:
        """
        Get Wikipedia page from Wikidata Q-ID using sitelink.
        
        Args:
            qid: Wikidata Q-ID
            wikidata_client: Instance of WikidataClient for sitelink resolution
            
        Returns:
            WikipediaPage object or None if not found
        """
        try:
            # Get Wikipedia title from Wikidata
            wiki_title = wikidata_client.get_wikipedia_sitelink(qid)
            if not wiki_title:
                return None
            
            return self.get_wikipedia_page(wiki_title)
            
        except Exception as e:
            print(f"⚠️ Error resolving Wikipedia page for {qid}: {str(e)}")
            return None
    
    def extract_summary(self, page: wikipediaapi.WikipediaPage, max_length: int = 300) -> str:
        """
        Extract Wikipedia summary (lead section).
        
        Args:
            page: WikipediaPage object
            max_length: Maximum summary length
            
        Returns:
            Summary text (truncated if needed)
        """
        if not page or not page.summary:
            return "No description available."
        
        summary = page.summary.strip()
        
        if len(summary) > max_length:
            # Truncate at word boundary
            summary = summary[:max_length].rsplit(' ', 1)[0] + "..."
        
        return summary
    
    def extract_image_url(self, page: wikipediaapi.WikipediaPage) -> Optional[str]:
        """
        Extract main image URL from Wikipedia page.
        
        Args:
            page: WikipediaPage object
            
        Returns:
            Image URL or None if not found
        """
        if not page:
            return None
        
        try:
            # Try REST API first (most reliable)
            safe_title = page.title.replace(" ", "_")
            api_url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{safe_title}"
            
            response = self.session.get(api_url, timeout=5)
            if response.status_code == 200:
                data = response.json()
                thumbnail = data.get("thumbnail", {}).get("source")
                if thumbnail:
                    return thumbnail
            
            # Fallback: Parse HTML for og:image
            resp = self.session.get(page.fullurl, timeout=10)
            if resp.status_code == 200:
                soup = BeautifulSoup(resp.text, 'html.parser')
                og_image = soup.find("meta", property="og:image")
                if og_image:
                    return og_image.get("content")
            
            return None
            
        except Exception as e:
            print(f"⚠️ Error extracting image for '{page.title}': {str(e)}")
            return None
    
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

    def extract_summary_links(self, page: wikipediaapi.WikipediaPage, limit: int = 5) -> List[Dict[str, str]]:
        """
        Extract links from the page summary (intro section) to find other relevant entities.
        
        Args:
            page: WikipediaPage object
            limit: Max number of links to return
            
        Returns:
            List of dicts with 'title' and 'url'
        """
        if not page:
            return []
            
        links = []
        # wikipedia-api provides page.links which is a dictionary of title -> WikipediaPage
        # checking extracting links from summary text is harder with just the API object
        # but we can filter page.links to things mentioned in the summary, or just take top links.
        #
        # Better heuristic: Top linked pages that are NOT generic terms.
        # We'll use a simple heuristic: links that are keys in page.links AND appear in the first 500 chars 
        # roughly approximates "mentioned in summary".
        
        summary_text = page.summary[:1000] if page.summary else ""
        
        count = 0
        for title in page.links:
            if count >= limit:
                break
                
            # Filter out utility links
            if ":" in title or "List of" in title or "(identifier)" in title:
                continue
                
            # Check if this link title (or part of it) is in the summary
            # This is a naive check but effective for finding "Elon Musk is CEO of *SpaceX*"
            if title in summary_text:
                links.append({
                    "title": title,
                    "url": page.links[title].fullurl
                })
                count += 1
                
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
                        # Remove [1], ^, retrieved dates, etc.
                        title = re.sub(r'\[\d+\]', '', title)
                        title = re.sub(r'\^', '', title).strip()
                        
                        if len(title) > 120:
                            title = title[:117] + "..."
                        
                        sources.append(Source(title=title, url=url))
                        processed_urls.add(url)
                        
        return sources
    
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
    
    def extract_infobox_data(self, page: wikipediaapi.WikipediaPage) -> Dict[str, Any]:
        """
        Extract structured data from Wikipedia infobox.
        
        Args:
            page: WikipediaPage object
            
        Returns:
            Dictionary of infobox key-value pairs
        """
        if not page:
            return {}
        
        try:
            resp = self.session.get(page.fullurl, timeout=10)
            if resp.status_code != 200:
                return {}
            
            soup = BeautifulSoup(resp.text, 'html.parser')
            infobox = soup.find("table", class_="infobox")
            
            if not infobox:
                return {}
            
            data = {}
            rows = infobox.find_all("tr")
            
            for row in rows:
                header = row.find("th")
                cell = row.find("td")
                
                if header and cell:
                    key = header.get_text(strip=True)
                    value = cell.get_text(strip=True)
                    
                    # Clean up value
                    value = value.replace("\n", " ").strip()
                    
                    if key and value:
                        data[key] = value
            
            return data
            
        except Exception as e:
            print(f"⚠️ Error extracting infobox for '{page.title}': {str(e)}")
            return {}
    
    def enrich_entity(self, qid: str, label: str, wikidata_client) -> Dict[str, Any]:
        """
        Full enrichment: get summary, image, infobox, sources, and links for an entity.
        
        Args:
            qid: Wikidata Q-ID
            label: Entity label/name (fallback if sitelink fails)
            wikidata_client: WikidataClient instance
            
        Returns:
            Dict with summary, image_url, infobox, sources, links, and page_url
        """
        # Try to get page from Q-ID first
        page = self.get_wikipedia_page_from_qid(qid, wikidata_client)
        
        # Fallback to label search
        if not page and label:
            page = self.get_wikipedia_page(label)
        
        if not page:
            return {
                "summary": "No description available.",
                "image_url": None,
                "infobox": {},
                "sources": [],
                "links": None,
                "page_url": None,
                "summary_links": []
            }
        
        # Fetch full HTML for links and sources
        try:
            resp = self.session.get(page.fullurl, timeout=10)
            if resp.status_code == 200:
                soup = BeautifulSoup(resp.text, 'html.parser')
                raw_sources = self._extract_sources(soup)
                sources = self._rank_sources(raw_sources, label)
                links = self._extract_links(soup)
                summary_links = self.extract_summary_links(page) # Added this line
            else:
                sources = []
                links = None
                summary_links = [] # Added this line
        except Exception as e:
            print(f"⚠️ Error fetching HTML for {label}: {str(e)}")
            sources = []
            links = None
            summary_links = [] # Added this line
        
        return {
            "summary": self.extract_summary(page),
            "image_url": self.extract_image_url(page),
            "infobox": self.extract_infobox_data(page),
            "sources": sources,
            "links": links,
            "page_url": page.fullurl if page else None
        }
