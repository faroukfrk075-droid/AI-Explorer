import requests
import time
import os
import hashlib

BASE_URL = "http://localhost:8000/api/search"
CACHE_DIR = os.path.join("server", "storage", "cache")

def get_cache_filename(query, depth=1):
    identifier = f"{query.lower().strip()}_depth_{depth}"
    hashed = hashlib.md5(identifier.encode()).hexdigest()
    return f"{hashed}.json"

def run_benchmark(query="Elon Musk", depth=1):
    print(f"🚀 Benchmarking '{query}' (Depth {depth})...")
    
    # Ensure cache is clear for cold start test
    cache_file = os.path.join(CACHE_DIR, get_cache_filename(query, depth))
    if os.path.exists(cache_file):
        try:
            os.remove(cache_file)
            print("❄️  Cleared cache for Cold Start test.")
        except Exception as e:
            print(f"⚠️  Could not clear cache: {e}")

    # COLD START
    start_time = time.time()
    try:
        resp = requests.get(f"{BASE_URL}?q={query}&depth={depth}")
        if resp.status_code != 200:
            print(f"❌ API Error: {resp.status_code}")
            return
    except Exception as e:
        print(f"❌ Connection Error: {e}")
        return
    
    cold_duration = time.time() - start_time
    print(f"❄️  Cold Start Duration: {cold_duration:.2f} seconds")
    
    # Verify cache created
    if os.path.exists(cache_file):
        print("✅ Cache file verified: created.")
    else:
        print("❌ Cache file NOT found!")

    # WARM START
    start_time = time.time()
    try:
        resp = requests.get(f"{BASE_URL}?q={query}&depth={depth}")
    except Exception as e:
         print(f"❌ Connection Error: {e}")
         return

    warm_duration = time.time() - start_time
    print(f"🔥 Warm Start Duration: {warm_duration:.2f} seconds")
    
    # Summary
    if warm_duration < cold_duration:
        improvement = (cold_duration - warm_duration) / cold_duration * 100
        print(f"⚡ Performance Improvement: {improvement:.1f}% faster!")
    else:
        print("⚠️  No performance improvement detected.")

if __name__ == "__main__":
    # Ensure we run from the project root or adjust paths
    if not os.path.exists("server"):
        print("Please run this script from the project root directory (parent of 'server').")
    else:
        run_benchmark()
