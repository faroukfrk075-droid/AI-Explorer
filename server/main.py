import os
import json
import hashlib
from typing import List
from dotenv import load_dotenv

# Force-load .env BEFORE anything reads os.getenv
load_dotenv()

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from schemas import GraphResponse, OSINTResult
from scraper.engine import GraphScraper
from scraper.google_client import GoogleOSINTClient

app = FastAPI()
scraper = GraphScraper()
google_osint = GoogleOSINTClient()

# Path setup
BASE_DIR = os.path.dirname(__file__)
storage_path = os.path.join(BASE_DIR, "storage")
cache_path = os.path.join(storage_path, "cache") # Subfolder for JSON memory

os.makedirs(cache_path, exist_ok=True)
app.mount("/storage", StaticFiles(directory=storage_path), name="storage")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_cache_key(q: str, depth: int) -> str:
    """Creates a unique filename for the search query and depth."""
    identifier = f"{q.lower().strip()}_depth_{depth}"
    return hashlib.md5(identifier.encode()).hexdigest()

@app.get("/api/search", response_model=GraphResponse)
async def search(q: str = "", depth: int = 1):
    if not q:
        return {"nodes": [], "edges": [], "stats": {}}

    # 1. Check the Intelligence Vault (Cache)
    cache_file = os.path.join(cache_path, f"{get_cache_key(q, depth)}.json")
    
    if os.path.exists(cache_file):
        with open(cache_file, "r", encoding="utf-8") as f:
            return json.load(f)

    # 2. Cache Miss: Run the full Hybrid Scraper
    result = await scraper.search(q, depth=depth)
    
    # 3. Store in the Vault for next time
    # (Assuming result is a Pydantic model from your schemas)
    result_data = result.model_dump() if hasattr(result, 'model_dump') else result
    
    with open(cache_file, "w", encoding="utf-8") as f:
        json.dump(result_data, f, ensure_ascii=False, indent=2)

    return result

@app.get("/api/history")
async def get_history():
    """Returns the last 10 unique searches from the vault."""
    history_map = {} # Use dict to store unique queries (query -> item)

    # Iterate over all JSON files in the cache
    if os.path.exists(cache_path):
        for filename in os.listdir(cache_path):
            if filename.endswith(".json"):
                file_path = os.path.join(cache_path, filename)
                try:
                    with open(file_path, "r", encoding="utf-8") as f:
                        data = json.load(f)
                        stats = data.get("stats", {})
                        
                        # Only add if we have valid query info
                        query = stats.get("query")
                        if query:
                            # Get timestamp from file modification time as fallback if not in stats
                            timestamp = os.path.getmtime(file_path)
                            
                            # Create item structure
                            item = {
                                "query": query,
                                "id": filename.replace(".json", ""),
                                "timestamp": timestamp,
                                "depth": stats.get("depth", 1)
                            }

                            # If query not seen or this file is newer, update map
                            if query not in history_map or timestamp > history_map[query]["timestamp"]:
                                history_map[query] = item

                except Exception as e:
                    print(f"Error reading cache file {filename}: {e}")

    # Convert map to list and sort
    history_items = list(history_map.values())
    history_items.sort(key=lambda x: x["timestamp"], reverse=True)
    return history_items[:10]

@app.get("/api/osint/search", response_model=List[OSINTResult])
async def osint_search(query: str, platform: str):
    """
    Search OSINT sources using Google Custom Search.
    Platforms supported: linkedin, facebook_global, facebook_thawranews
    """
    if not google_osint.api_key or not google_osint.cx:
        raise HTTPException(
            status_code=500,
            detail="Missing Google API credentials in backend configuration"
        )
    return google_osint.search(query, platform)
