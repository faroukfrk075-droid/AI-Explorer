import asyncio
import sys
import os

# Create absolute path to server module
server_path = os.path.abspath(os.path.join(os.getcwd()))
sys.path.append(server_path)

from server.scraper.engine import GraphScraper

async def test_enhanced_search():
    scraper = GraphScraper()
    
    print("\n--- Testing 'Elon Musk' Extraction Order and Types ---")
    result = await scraper.search("Elon Musk", depth=1)
    
    print(f"Total Nodes: {len(result.nodes)}")
    print("Nodes found (in order):")
    for node in result.nodes:
        print(f" - {node.label} [{node.type}] (ID: {node.id})")
        
    # Check if companies are prioritized (should be near top)
    companies = [n for n in result.nodes if n.type == "Company"]
    print(f"\nCompanies found: {len(companies)}")
    
    # Check prioritization logic
    # The first few should be Work/Company related if they exist in Infobox
    
    # Test Depth 2 with new logic
    print("\n--- Testing Depth 2 Expansion ---")
    # We expect recursion on the first few nodes (which should now be companies)
    result2 = await scraper.search("Elon Musk", depth=2)
    print(f"Depth 2 Total Nodes: {len(result2.nodes)}")
    
    depth1_ids = {n.id for n in result.nodes}
    new_nodes_depth2 = [n for n in result2.nodes if n.id not in depth1_ids]
    print(f"New nodes in Depth 2: {len(new_nodes_depth2)}")
    for n in new_nodes_depth2[:5]:
        print(f" - {n.label} [{n.type}]")

if __name__ == "__main__":
    asyncio.run(test_enhanced_search())
