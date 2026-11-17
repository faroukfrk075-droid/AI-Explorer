
import asyncio
import sys
import os
import json
import time

# Add parent directory to path to locate 'scraper' package
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from scraper.graph_builder import GraphBuilder

async def run_diagnostic(entity_name="Elon Musk"):
    print(f"🔬 INITIALIZING DIAGNOSTIC FOR: {entity_name}")
    print("=" * 60)
    
    gb = GraphBuilder()
    
    # --- TEST DEPTH 1 ---
    print("\n🔍 TEST 1: DEPTH 1 (CORE)")
    start_time = time.time()
    graph_d1 = await gb.expand(entity_name, depth=1)
    duration = time.time() - start_time
    
    nodes_d1 = graph_d1.nodes
    edges_d1 = graph_d1.edges
    
    print(f"Time: {duration:.2f}s | Nodes: {len(nodes_d1)} | Edges: {len(edges_d1)}")
    
    # Audit Nodes
    print("\n--- Node Audit (Depth 1) ---")
    person_count = 0
    company_count = 0
    enriched_count = 0
    
    for node in nodes_d1:
        n_type = node.type.replace("http://www.wikidata.org/entity/", "")
        label = node.label
        summary = node.description or ""
        image = node.avatar
        
        is_enriched = len(summary) > 50 and summary != "No description available."
        if is_enriched: enriched_count += 1
        
        print(f"[{'✓' if is_enriched else '❌'}] {label:<20} | Type: {n_type:<10} | Img: {'Yes' if image else 'No'}")
        
        if "human" in n_type.lower() or "person" in n_type.lower():
            person_count += 1
        elif "business" in n_type.lower() or "company" in n_type.lower() or "organization" in n_type.lower() or "enterprise" in n_type.lower():
            company_count += 1
            
    print(f"\nStats: Persons: {person_count}, Companies: {company_count} (Approx based on raw type)")
    print(f"Enrichment: {enriched_count}/{len(nodes_d1)} nodes have summaries.")

    # Audit Edges
    print("\n--- Edge Audit (Do relations have names?) ---")
    for edge in edges_d1[:10]:
        print(f"{edge.source} --[{edge.relationshipType}]--> {edge.target}")
    if len(edges_d1) > 10: print("... (more edges) ...")

    # --- TEST DEPTH 2 ---
    print("\n\n🔍 TEST 2: DEPTH 2 (NETWORK)")
    gb2 = GraphBuilder()
    
    start_time = time.time()
    graph_d2 = await gb2.expand(entity_name, depth=2)
    duration = time.time() - start_time
    
    nodes_d2 = graph_d2.nodes
    print(f"Time: {duration:.2f}s | Nodes: {len(nodes_d2)} | Edges: {len(graph_d2.edges)}")
    print(f"Growth: {len(nodes_d2) - len(nodes_d1)} new nodes found.")
    
    # Variety Check
    subsidiaries = [n.label for n in nodes_d2 if "SpaceX" in n.label or "Tesla" in n.label or "Neuralink" in n.label]
    print(f"Key Entities Present: {list(set(subsidiaries))[:5]}")

    # --- TEST DEPTH 3 ---
    print("\n\n🔍 TEST 3: DEPTH 3 (INTELLIGENCE WEB)")
    gb3 = GraphBuilder()
    start_time = time.time()
    graph_d3 = await gb3.expand(entity_name, depth=3)
    duration = time.time() - start_time
    
    print(f"Time: {duration:.2f}s")
    print(f"Final Count: {len(graph_d3.nodes)} Nodes, {len(graph_d3.edges)} Edges")

    # Dump JSON snippet
    print("\n--- JSON Snippet (First Node) ---")
    if graph_d3.nodes:
        print(graph_d3.nodes[0].model_dump_json(indent=2))

if __name__ == "__main__":
    asyncio.run(run_diagnostic())
