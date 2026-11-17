import requests
import time
import sys

BASE_URL = "http://localhost:8000/api/search"
QUERY = "Elon Musk"

def get_node_count(depth):
    print(f"🔍 Fetching Depth {depth} for '{QUERY}'...")
    try:
        start = time.time()
        resp = requests.get(f"{BASE_URL}?q={QUERY}&depth={depth}")
        if resp.status_code != 200:
            print(f"❌ Error: API returned {resp.status_code}")
            return 0
        data = resp.json()
        count = len(data.get("nodes", []))
        duration = time.time() - start
        print(f"   => Found {count} nodes in {duration:.2f}s")
        return count
    except Exception as e:
        print(f"❌ Connection Error: {e}")
        return 0

def run_verification():
    print("🚀 Verifying Graph Shrinkage Fix...")
    
    count_d2 = get_node_count(2)
    time.sleep(1) # Breathe
    count_d3 = get_node_count(3)
    
    print("-" * 30)
    print(f"Depth 2 Nodes: {count_d2}")
    print(f"Depth 3 Nodes: {count_d3}")
    
    if count_d3 > count_d2:
        print("✅ SUCCESS: Depth 3 yielded more nodes than Depth 2.")
        diff = count_d3 - count_d2
        print(f"   (+{diff} nodes)")
        sys.exit(0)
    elif count_d3 == count_d2:
        print("⚠️  WARNING: Node counts are equal. (Maybe max nodes limit reached?)")
        sys.exit(1)
    else:
        print("❌ FAILURE: Depth 3 yielded FEWER nodes than Depth 2!")
        sys.exit(1)

if __name__ == "__main__":
    run_verification()
