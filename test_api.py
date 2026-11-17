import requests
import json

# Test the Wikipedia scraper endpoint
base_url = "http://127.0.0.1:8000"

print("Testing Wikipedia Scraper Endpoints")
print("=" * 50)

# Test 1: Search for Tesla
print("\n1. Searching for 'Tesla'...")
try:
    response = requests.get(f"{base_url}/api/search?q=Tesla")
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Success! Found {len(data['nodes'])} nodes and {len(data['edges'])} edges")
        if data['nodes']:
            print(f"   Root node: {data['nodes'][0]['label']}")
            print(f"   Description: {data['nodes'][0]['description'][:100]}...")
            print(f"   Avatar: {data['nodes'][0]['avatar']}")
    else:
        print(f"❌ Error: {response.status_code}")
        print(f"   Response: {response.text}")
except Exception as e:
    print(f"❌ Exception: {e}")

# Test 2: Search for Elon Musk
print("\n2. Searching for 'Elon_Musk'...")
try:
    response = requests.get(f"{base_url}/api/search?q=Elon_Musk")
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Success! Found {len(data['nodes'])} nodes and {len(data['edges'])} edges")
        if data['nodes']:
            print(f"   Root node: {data['nodes'][0]['label']}")
            print(f"   Description: {data['nodes'][0]['description'][:100]}...")
            print(f"   Avatar: {data['nodes'][0]['avatar']}")
    else:
        print(f"❌ Error: {response.status_code}")
        print(f"   Response: {response.text}")
except Exception as e:
    print(f"❌ Exception: {e}")

# Test 3: Search for non-existent page
print("\n3. Searching for non-existent page...")
try:
    response = requests.get(f"{base_url}/api/search?q=ThisPageDoesNotExist12345")
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Request successful")
        print(f"   Status: {data['stats'].get('status')}")
        print(f"   Message: {data['stats'].get('message')}")
    else:
        print(f"❌ Error: {response.status_code}")
except Exception as e:
    print(f"❌ Exception: {e}")

print("\n" + "=" * 50)
print("Testing complete!")
