# SCHEMA DETAILLE - FLUX D'INFORMATION
## Relationship Explorer / OSINT Graph Application

---

## ARCHITECTURE GLOBALE

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            FRONTEND (React + TypeScript)                        │
│  Vite | Tailwind | @xyflow/react | Firebase Auth | React Router               │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌──────────┐  ┌───────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │  Pages   │  │Components │  │   Hooks      │  │  Services    │              │
│  │          │  │           │  │              │  │              │              │
│  │ Landing  │  │ Header    │  │useGraphMgr   │  │ api.ts       │─── HTTP ──┐  │
│  │ Login    │  │ Sidebar   │  │useScrollPos  │  │              │           │  │
│  │ Signup   │  │ GraphCanvas│  └──────────────┘  └──────────────┘           │  │
│  │ Explorer │  │ DetailPanel│                                              │  │
│  │ OSINT    │  │ OSINTMod  │  ┌──────────────┐  ┌──────────────┐           │  │
│  └──────────┘  │ DataNebula│  │   Context    │  │    Utils     │           │  │
│                │ EntityNode│  │              │  │              │           │  │
│                └───────────┘  │ AuthContext  │  │ layout.ts    │           │  │
│                               └──────────────┘  └──────────────┘           │  │
│                                                                             │  │
└─────────────────────────────────────────────────────────────────────────────┼──┘
                                                                              │
                                    HTTP REST (JSON)                          │
                                    localhost:8000                            │
                                                                              │
┌─────────────────────────────────────────────────────────────────────────────┼──┐
│                            BACKEND (Python + FastAPI)                        │  │
│  Uvicorn | Pydantic | BeautifulSoup4 | wikipedia-api | cachetools          │  │
├─────────────────────────────────────────────────────────────────────────────┤  │
│                                                                             │  │
│  ┌────────────────┐  ┌──────────────────────────────────────────────┐      │  │
│  │   main.py      │  │              server/scraper/                 │      │  │
│  │                │  │                                              │      │  │
│  │  FastAPI App   │  │  ┌─────────────────┐  ┌──────────────────┐  │      │  │
│  │  3 Endpoints ──┼──┼─▶│  engine.py      │  │ google_client.py │  │      │  │
│  │  CORS          │  │  │  (GraphScraper) │  │ (GoogleOSINT)    │  │      │  │
│  │  Cache Logic   │  │  └────────┬────────┘  └────────┬─────────┘  │      │  │
│  │  .env loader   │  │           │                     │            │      │  │
│  └────────────────┘  │           ▼                     │            │      │  │
│                      │  ┌─────────────────┐            │            │      │  │
│  ┌────────────────┐  │  │graph_builder.py │            │            │      │  │
│  │  schemas.py    │  │  │(GraphBuilder)   │            │            │      │  │
│  │                │  │  │ Orchestrator    │            │            │      │  │
│  │  Node          │  │  └──┬──────────┬───┘            │            │      │  │
│  │  Edge          │  │     │          │                │            │      │  │
│  │  GraphResponse │  │     ▼          ▼                │            │      │  │
│  │  OSINTResult   │  │  ┌────────┐ ┌──────────────┐   │            │      │  │
│  │  PrimaryLinks  │  │  │wikidata│ │wikipedia_    │   │            │      │  │
│  │  Source        │  │  │client  │ │enricher.py   │   │            │      │  │
│  └────────────────┘  │  │  .py   │ │              │   │            │      │  │
│                      │  └───┬────┘ └──────┬───────┘   │            │      │  │
│  ┌────────────────┐  │      │             │           │            │      │  │
│  │ storage/cache/ │◀─┼──────┴─────────────┘           │            │      │  │
│  │ (JSON files)   │  │                                │            │      │  │
│  └────────────────┘  └────────────────────────────────┼────────────┘      │  │
│                                                       │                   │  │
└───────────────────────────────────────────────────────┼───────────────────┘  │
                                                        │                      │
                    ┌───────────────────────────────────┼──────────────────────┘
                    │                                   │
                    ▼                                   ▼
        ┌──────────────────────┐            ┌──────────────────────┐
        │   EXTERNAL APIs      │            │   EXTERNAL APIs      │
        │                      │            │                      │
        │  Wikidata SPARQL     │            │  Google Custom       │
        │  query.wikidata.org  │            │  Search API          │
        │                      │            │  googleapis.com      │
        │  Wikidata API        │            │                      │
        │  wikidata.org/w/api  │            │  Variables ENV:      │
        │                      │            │  GOOGLE_API_KEY      │
        │  Wikipedia REST API  │            │  GOOGLE_CX           │
        │  en.wikipedia.org    │            └──────────────────────┘
        └──────────────────────┘
```

---

## FLUX 1 : RECHERCHE DE GRAPHE RELATIONNEL (Hybride Wikidata + Wikipedia)

### Etape par etape avec fichiers impliques :

```
ETAPE 1: SAISIE UTILISATEUR
━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: src/components/MainContent.tsx
Fichier: src/pages/GraphExplorer.tsx
Action:  L'utilisateur saisit "Elon Musk" + profondeur (1-3)
Donnees: { query: "Elon Musk", depth: 2 }
         ↓
ETAPE 2: HOOK DE GESTION D'ETAT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: src/hooks/useGraphManager.ts
Action:  handleSearch(term) declenche l'appel API
         setIsLoading(true), reset selections
         Appel: getGraphData(term, depth)
         ↓
ETAPE 3: APPEL HTTP FRONTEND
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: src/services/api.ts  [LIGNE 52-74: searchEntities()]
Action:  fetch("http://localhost:8000/api/search?q=Elon+Musk&depth=2")
Format:  HTTP GET → URL encode query params
         ↓
ETAPE 4: RECEPTION BACKEND
━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: server/main.py  [LIGNE 42-64: /api/search]
Action:  FastAPI recoit q="Elon Musk", depth=2
         ↓
ETAPE 5: VERIFICATION CACHE (Intelligence Vault)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: server/main.py  [LIGNE 37-52]
Action:  get_cache_key() → MD5("elon musk_depth_2")
         Check: server/storage/cache/{hash}.json existe?
         ├─ OUI → Retour JSON cache direct (FIN)
         └─ NON → Continue vers scraping
         ↓
ETAPE 6: ORCHESTRATION SCRAPING HYBRIDE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: server/scraper/engine.py  [LIGNE 442-460: GraphScraper.search()]
Action:  self.graph_builder.expand(query, depth)
         ↓
ETAPE 7: RESOLUTION INITIALE WIKIDATA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: server/scraper/graph_builder.py  [LIGNE 339-404: expand()]
Action:  Step 1: qid = wikidata_client.search_entity("Elon Musk")
         ↓
Fichier: server/scraper/wikidata_client.py  [LIGNE 58-98: search_entity()]
Action:  GET wikidata.org/w/api.php?action=wbsearchentities&search=Elon+Musk
Result:  Q317521 (Elon Musk)
         ↓
ETAPE 8: EXPANSION RECURSIVE DU GRAPHE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: server/scraper/graph_builder.py  [LIGNE 142-337: _expand_entity()]
Action:  Pour chaque entite, a chaque niveau de profondeur:
         │
         ├─ 8a. RECUPERATION DONNEES WIKIDATA
         │     Fichier: server/scraper/wikidata_client.py [LIGNE 139-202]
         │     SPARQL Query → label, description, type, wikipedia_url
         │
         ├─ 8b. ENRICHISSEMENT WIKIPEDIA
         │     Fichier: server/scraper/wikipedia_enricher.py [LIGNE 387-443]
         │     ├── extract_summary() → resume de la page
         │     ├── extract_image_url() → thumbnail/avatar
         │     ├── extract_infobox_data() → metadonnees structurees
         │     ├── _extract_sources() → citations/references
         │     ├── _rank_sources() → scoring des sources
         │     ├── _extract_links() → liens sociaux (LinkedIn, Twitter...)
         │     └── extract_summary_links() → liens mentionnes dans le resume
         │
         ├─ 8c. RECUPERATION RELATIONS SORTANTES (Personal/Family)
         │     Fichier: server/scraper/wikidata_client.py [LIGNE 204-278]
         │     SPARQL: get_relationships(qid) → spouse, child, father, founder...
         │     Filtre par RELATIONSHIP_WHITELIST (P26, P40, P112, P169...)
         │
         ├─ 8d. RECUPERATION RELATIONS ENTRANTES (Business/Companies)
         │     Fichier: server/scraper/wikidata_client.py [LIGNE 280-363]
         │     SPARQL: get_incoming_relationships(qid)
         │     Trouve: Companies founded_by/ceo cette personne
         │
         ├─ 8e. LIENS WIKIPEDIA (Contexte supplementaire)
         │     Fichier: server/scraper/graph_builder.py [LIGNE 209-240]
         │     Top 5 liens du resume Wikipedia → recherche QID pour chacun
         │
         ├─ 8f. FUSION ROUND-ROBIN
         │     Fichier: server/scraper/graph_builder.py [LIGNE 256-283]
         │     Mix: Outgoing (famille) → Incoming (business) → Wiki context
         │
         └─ 8g. RECURSION
               Fichier: server/scraper/graph_builder.py [LIGNE 287-337]
               Pour chaque relation: _expand_entity(qid, depth+1)
               Limite: MAX_NODES_DEPTH_1=25, DEPTH_2=50, DEPTH_3=100
         ↓
ETAPE 9: DEDUPLICATION & CONSTRUCTION REPONSE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: server/scraper/graph_builder.py  [LIGNE 386-404]
Fichier: server/scraper/utils.py
Action:  deduplicate_nodes() + deduplicate_edges()
Result:  GraphResponse { nodes: [...], edges: [...], stats: {...} }
Format:  Pydantic Models (server/schemas.py)
         ↓
ETAPE 10: SAUVEGARDE CACHE
━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: server/main.py  [LIGNE 57-63]
Action:  JSON dump → server/storage/cache/{md5_hash}.json
         ↓
ETAPE 11: TRANSFORMATION FRONTEND
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: src/services/api.ts  [LIGNE 104-142: getGraphData()]
Action:  mapEntityType() → "Person" | "Company"
         Transform BackendNode → Node (TypeScript)
         Transform BackendEdge → Edge (TypeScript)
         ↓
ETAPE 12: MISE A JOUR ETAT REACT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: src/hooks/useGraphManager.ts  [LIGNE 36-58]
Action:  setNodes(newNodes), setEdges(newEdges)
         Filtrage: visibleNodes par type + confidence
         Auto-select premier node
         ↓
ETAPE 13: RENDU VISUEL
━━━━━━━━━━━━━━━━━━━━━━
Fichier: src/components/GraphCanvas.tsx
Action:  ReactFlow render → nodes + edges avec layout (dagre)
Fichier: src/utils/layout.ts → getTreeLayout()
Fichier: src/components/EntityNode.tsx → rendu custom des noeuds
Fichier: src/components/DetailPanel.tsx → panneau de details
Fichier: src/components/GraphLegend.tsx → legende des types
```

---

## FLUX 2 : RECHERCHE OSINT (Google Custom Search)

```
ETAPE 1: SAISIE OSINT
━━━━━━━━━━━━━━━━━━━━━
Fichier: src/components/OSINTSearchModule.tsx
Action:  User saisit query + platform (linkedin/facebook_global/facebook_thawranews)
         ↓
ETAPE 2: APPEL API
━━━━━━━━━━━━━━━━━━
Fichier: src/services/api.ts  [LIGNE 152-179: searchOSINT()]
Action:  fetch("http://localhost:8000/api/osint/search?query=...&platform=...")
         ↓
ETAPE 3: VALIDATION CREDENTIALS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: server/main.py  [LIGNE 107-118: /api/osint/search]
Action:  Verifie GOOGLE_API_KEY et GOOGLE_CX dans .env
         ├─ Manquant → HTTPException 500
         └─ Present → Continue
         ↓
ETAPE 4: CONSTRUCTION DORK QUERY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: server/scraper/google_client.py  [LIGNE 13-58: GoogleOSINTClient.search()]
Action:  
         linkedin        → "site:linkedin.com/in/ {query}"
         facebook_global → "site:facebook.com {query}"
         facebook_thawra → "site:facebook.com/ThawraNews {query}"
         ↓
ETAPE 5: APPEL GOOGLE API
━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: server/scraper/google_client.py  [LIGNE 36-57]
Action:  GET googleapis.com/customsearch/v1?key=...&cx=...&q=...&num=10
Extrait: Title, Link, Snippet, Platform, Date (depuis metatags)
         ↓
ETAPE 6: RETOUR FRONTEND
━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: src/components/OSINTSearchModule.tsx
Format:  List[OSINTResult] → { Title, Link, Snippet, Platform, Date }
Rendu:   Table avec badges plateforme, liens externes, snippets
```

---

## FLUX 3 : HISTORIQUE DES RECHERCHES

```
TRIGGER: Chargement page ou acces sidebar
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier: src/components/HistoryTab.tsx ou SidebarHistory.tsx
         ↓
APPEL: GET /api/history
━━━━━━━━━━━━━━━━━━━━━━
Fichier: src/services/api.ts (endpoint history)
Fichier: server/main.py  [LIGNE 66-105: /api/logique history]
Action:  Scan server/storage/cache/*.json
         Extrait stats.query, stats.depth, mtime
         Deduplique par query, trie par date, retourne top 10
         ↓
RENDU: Liste historique avec query, depth, timestamp
```

---

## MODELE DE DONNEES (Schemas Pydantic ↔ TypeScript)

```
server/schemas.py                          src/types.ts
─────────────────                          ────────────
Node {                                     Node {
  id: str                                    id: string
  label: str                                 type: 'Person'|'Company'|'Entity'
  type: str                                  label: string
  confidence: float                          confidence: number
  description?: str                          description?: string
  avatar?: str                               avatar?: string
  primaryLinks?: PrimaryLinks                primaryLinks?: PrimaryLinks
  sources?: List[Source]                     sources?: Source[]
  data: Dict                                 (pas de data côté TS)
}                                          }

Edge {                                     Edge {
  id: str                                    id: string
  source: str                                source: string
  target: str                                target: string
  relationshipType: str                      relationshipType: str
  confidence: float                          confidence: number
  evidence?: Dict                            evidence?: Evidence
}                                          }

GraphResponse {                            ← getGraphData() retourne:
  nodes: List[Node]                          { nodes: Node[], edges: Edge[] }
  edges: List[Edge]
  stats: Dict
}

OSINTResult {                              OSINTResult (api.ts) {
  Title: str                                 title: string
  Link: str                                  link: string
  Snippet: str                               snippet: string
  Platform: str                              platform: string
  Date?: str                                 date: string
}                                          }
```

---

## TECHNOLOGIES PAR COUCHE

```
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND                                                    │
│  ├── React 19 + TypeScript 5.9                               │
│  ├── Vite 7.2 (Build)                                        │
│  ├── @xyflow/react 12.10 (Graphe interactif 2D)              │
│  ├── @react-three/fiber + drei (3D optionnel)                │
│  ├── Tailwind CSS 4.1 (Styling)                              │
│  ├── Firebase 12.8 (Auth: Login/Signup/Protected Routes)     │
│  ├── React Router DOM 7.12 (Routing)                         │
│  ├── Framer Motion 12.29 (Animations)                        │
│  ├── dagre 0.8.5 (Layout en arbre)                           │
│  ├── lucide-react 0.562 (Icons)                              │
│  └── Storybook 10.1 (Documentation composants)               │
│                                                              │
│  BACKEND                                                     │
│  ├── Python 3.10+                                            │
│  ├── FastAPI + Uvicorn (Serveur HTTP async)                  │
│  ├── Pydantic (Validation schemas)                           │
│  ├── wikipedia-api (Acces Wikipedia)                         │
│  ├── BeautifulSoup4 (Parsing HTML)                           │
│  ├── requests (HTTP client synchrone)                        │
│  ├── cachetools (Cache TTL in-memory)                        │
│  ├── python-dotenv (Variables environnement)                 │
│  └── hashlib MD5 (Cle de cache)                              │
│                                                              │
│  EXTERNE                                                     │
│  ├── Wikidata SPARQL Endpoint (requete knowledge graph)      │
│  ├── Wikidata API (recherche entites)                        │
│  ├── Wikipedia REST API (summaries, images)                  │
│  └── Google Custom Search API (OSINT dorking)                │
│                                                              │
│  PERSISTANCE                                                 │
│  └── JSON flat files (server/storage/cache/)                 │
│      [Neo4j prevu mais pas encore implemente]                │
└──────────────────────────────────────────────────────────────┘
```

---

## MATRICE DES APPELS INTER-FICHIERS

| Source | → | Cible | Protocole | Donnee |
|---|---|---|---|---|
| `src/hooks/useGraphManager.ts` | → | `src/services/api.ts` | Function call | query, depth |
| `src/services/api.ts` | → | `server/main.py` | HTTP GET `/api/search` | q, depth |
| `src/services/api.ts` | → | `server/main.py` | HTTP GET `/api/osint/search` | query, platform |
| `src/services/api.ts` | → | `server/main.py` | HTTP GET `/api/history` | (none) |
| `server/main.py` | → | `server/scraper/engine.py` | Function call | query, depth |
| `server/scraper/engine.py` | → | `server/scraper/graph_builder.py` | Function call | query, depth |
| `server/scraper/graph_builder.py` | → | `server/scraper/wikidata_client.py` | Function call | qid, name |
| `server/scraper/graph_builder.py` | → | `server/scraper/wikipedia_enricher.py` | Function call | qid, label |
| `server/scraper/wikidata_client.py` | → | `query.wikidata.org/sparql` | HTTP GET SPARQL | Cypher query |
| `server/scraper/wikidata_client.py` | → | `wikidata.org/w/api.php` | HTTP GET API | entity search |
| `server/scraper/wikipedia_enricher.py` | → | `en.wikipedia.org/api/rest_v1` | HTTP GET REST | page summary |
| `server/scraper/wikipedia_enricher.py` | → | `en.wikipedia.org/wiki/*` | HTTP GET HTML | full page (BS4) |
| `server/scraper/google_client.py` | → | `googleapis.com/customsearch/v1` | HTTP GET API | dork query |
| `server/main.py` | → | `server/storage/cache/*.json` | File I/O | JSON dump/load |
| `src/components/GraphCanvas.tsx` | → | `src/utils/layout.ts` | Function call | nodes, edges |
| `src/hooks/useGraphManager.ts` | → | `src/components/GraphCanvas.tsx` | React props | visibleNodes, visibleEdges |
