from scraper.engine import GraphScraper
from pprint import pprint
import asyncio

async def test_scraper():
    scraper = GraphScraper()
    
    entities = ["Tesla, Inc.", "Elon Musk"]
    
    for entity in entities:
        print(f"\n----- Testing Ranking for '{entity}' -----")
        # enrichment uses the ranking logic internally now
        result = scraper._enrich_entity(entity)
        sources = result.get("sources", [])
        
        print(f"Total Sources: {len(sources)}")
        print("Top 5 Ranked Sources:")
        for i, source in enumerate(sources[:5]):
            print(f"{i+1}. {source.title} ({source.url})")

if __name__ == "__main__":
    asyncio.run(test_scraper())
