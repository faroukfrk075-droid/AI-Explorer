import requests
from bs4 import BeautifulSoup

def inspect_infobox():
    url = "https://en.wikipedia.org/api/rest_v1/page/html/Elon_Musk" 
    # Actually, let's use the standard URL to get the HTML structure roughly as the scraper sees it
    # But scraper uses requests.get(page.fullurl).
    
    # Using simple requests
    r = requests.get("https://en.wikipedia.org/wiki/Elon_Musk", headers={"User-Agent": "GraphExplorer/1.0"})
    soup = BeautifulSoup(r.text, 'html.parser')
    
    infobox = soup.find("table", class_="infobox")
    if not infobox:
        print("No infobox found")
        return

    print("--- Infobox Headers ---")
    rows = infobox.find_all("tr")
    for row in rows:
        th = row.find("th")
        if th:
            print(f"Header: '{th.get_text(strip=True)}'")
            # Check for links in the corresponding td
            td = row.find("td")
            if td:
                links = [a.get('title') for a in td.find_all('a', href=True) if a.get('title')]
                print(f"  -> Links: {links}")

if __name__ == "__main__":
    inspect_infobox()
