import os
import requests
from typing import List
from schemas import OSINTResult

class GoogleOSINTClient:
    def __init__(self):
        # Allow default or fallback to None if not in env
        self.api_key = os.getenv("GOOGLE_API_KEY")
        self.cx = os.getenv("GOOGLE_CX")
        self.base_url = "https://www.googleapis.com/customsearch/v1"

    def search(self, query: str, platform: str) -> List[OSINTResult]:
        if not self.api_key or not self.cx:
            print("Warning: GOOGLE_API_KEY or GOOGLE_CX environment variables not set.")
            # For testing/dev purposes, you could return dummy data here if needed.
            return []

        # Construct Dork query based on the platform
        dork_query = query
        platform_lower = platform.lower()
        if platform_lower == "linkedin":
            dork_query = f"site:linkedin.com/in/ {query}"
        elif platform_lower == "facebook_global":
            dork_query = f"site:facebook.com {query}"
        elif platform_lower == "facebook_thawranews":
            dork_query = f"site:facebook.com/ThawraNews {query}"
            
        params = {
            "key": self.api_key,
            "cx": self.cx,
            "q": dork_query,
            "num": 10
        }
        
        try:
            response = requests.get(self.base_url, params=params)
            response.raise_for_status()
            data = response.json()
            
            results = []
            for item in data.get("items", []):
                # Attempt to extract date from metatags if available
                pagemap = item.get("pagemap", {})
                metatags = pagemap.get("metatags", [{}])[0] if pagemap.get("metatags") else {}
                date = metatags.get("article:published_time") or metatags.get("og:updated_time")
                
                results.append(OSINTResult(
                    Title=item.get("title", ""),
                    Link=item.get("link", ""),
                    Snippet=item.get("snippet", ""),
                    Platform=platform,
                    Date=date
                ))
            return results
        except Exception as e:
            print(f"Google Search API error: {e}")
            return []
