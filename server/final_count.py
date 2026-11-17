
import asyncio
import sys
import os
import json

# Add parent directory to path to locate 'scraper' package
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from scraper.graph_builder import GraphBuilder

async def main():
    sys.stdout.reconfigure(encoding='utf-8')
    gb = GraphBuilder()
    graph = await gb.expand("Elon Musk", depth=3)
    print(f"DEPTH 3 RESULTS:")
    print(f"Nodes: {len(graph.nodes)}")
    print(f"Edges: {len(graph.edges)}")
    
    # Variety count
    persons = sum(1 for n in graph.nodes if n.type == "Person")
    companies = sum(1 for n in graph.nodes if n.type == "Company")
    print(f"Persons: {persons}")
    print(f"Companies: {companies}")
    
    # Enrichment check
    enriched = sum(1 for n in graph.nodes if n.description and len(n.description) > 50)
    print(f"Enriched: {enriched}")
    
    # JSON Sample
    if graph.nodes:
        print("\n--- JSON SAMPLE ---")
        print(graph.nodes[0].model_dump_json(indent=2))

if __name__ == "__main__":
    asyncio.run(main())
