# Project Source of Truth: Architectural Report

This document serves as the definitive technical overview for the GraphSight relationship explorer application. It details the current infrastructure, authentication mechanics, data intelligence logic, and end-to-end data flow.

---

## 1. Architecture Overview: The Current Stack

The application follows a modern decoupled architecture, separating high-frequency data scraping from real-time visualization.

### **Frontend Layer (Interactive Visualization)**

- **Framework**: React 18+ powered by **Vite** for blazing-fast development and build cycles.
- **Styling**: **Vanilla CSS + Tailwind CSS** for a premium, dark-themed aesthetic.
- **2D Visualization**: **@xyflow/react** (React Flow) for highly interactive node-link diagrams.
- **3D Aesthetic**: **Three.js & @react-three/fiber** for background visuals (`DataNebula`) to provide depth and premium feel.
- **Global State**: Context API (`AuthContext`) and custom hooks (`useGraphManager`).

### **Backend Layer (Data Intelligence)**

- **Framework**: **FastAPI** (Python 3.10+) providing high-performance asynchronous endpoints.
- **Orchestration**: `GraphScraper` class manages the lifecycle of a search request.
- **Environment**: Managed via `.venv` with dependencies defined in `server/requirements.txt`.

### **Integration Strategy**

The Frontend communicates with the Backend via RESTful API calls. The Backend serves as a proxy/enricher, shielding the frontend from the complexity of multi-source scraping and rate limiting.

---

## 2. Authentication Flow (Firebase)

The application uses Firebase Authentication for secure user access.

### **Provider Infrastructure**

- **AuthContext.tsx**: Acts as the single source of truth for the auth state. It uses `onAuthStateChanged` to listen for Firebase session tokens.
- **Route Protection**:
  - `ProtectedRoute.tsx`: Prevents access to `/app` (Dashboard) if `currentUser` is null, redirecting to `/login`.
  - `PublicRoute.tsx`: Prevents logged-in users from accessing `/login` or `/signup`, redirecting them to `/app`.

### **Logout Logic & State Reset**

- **Trigger**: `handleLogout` in `LandingLayout.tsx` calls `signOut(auth)`.
- **Logic**: Upon success, it executes `navigate(0)`.
- **Purpose**: This forces a hard refresh of the browser window. This is a critical design choice to **purge all in-memory graph data, cached search results, and context states**, ensuring no data leakage between different user sessions.

---

## 3. Data Intelligence Engine: The HybridScraper

The "Data Intelligence" core combines structured fact-finding with unstructured context enrichment.

### **Wikidata (Structured layer)**

- **Role**: Source of truth for relationships.
- **Logic**: Uses SPARQL via `WikidataClient`.
- **Traversal**:
  - **Outgoing**: Explicit properties (e.g., P26: Spouse, P40: Child).
  - **Incoming**: Finds entities that link _to_ the search target (e.g., find all Companies where Elon Musk is the Founder).

### **Wikipedia (Unstructured layer)**

- **Role**: Visual and narrative enrichment.
- **Logic**:
  - **REST API**: Fetches page summaries and high-res thumbnails.
  - **BeautifulSoup**: Scrapes "External Links" for social media profiles and "References" for evidence citations.
- **Hybrid Connection**: `GraphBuilder` scans Wikipedia summaries for mentions of other entities, allowing the graph to discover relationships that might be missing in formal Wikidata predicates.

### **JSON Structure (The Contract)**

The shared schema between layers consists of:

- **Node**: `{ id, label, type, description, avatar, primaryLinks, sources, data }`
- **Edge**: `{ id, source, target, relationshipType, confidence, evidence }`
- **Stats**: Metadata about the extraction (depth, node counts, source counts).

---

## 4. Data Flow Audit: From Query to Canvas

### **The Lifecycle of a Search**

1. **Input**: User submits a query in the `SearchBar`.
2. **Hook**: `useGraphManager` calls `handleSearch(searchTerm, depth)`.
3. **API**: `api.ts` makes an async GET request to `FastAPI: /api/search?q=...&depth=...`.
4. **Scraper**: `GraphScraper` finds the Wikidata CID (e.g., Q317521) and starts recursive expansion.
5. **Builder**: `GraphBuilder` balances expansion (round-robin between Personal, Business, and Wiki-mention nodes).
6. **Response**: FastAPI returns a `GraphResponse` (JSON).
7. **Processing**: `useGraphManager` updates `nodes` and `edges` state.
8. **Layout**: `layout.ts` calculates coordinates using the **Dagre** engine for a symmetrical tree.
9. **Render**: `GraphCanvas` maps AppNodes to **React Flow** components.

### **Hardcoded Logic Audit**

> [!IMPORTANT]
>
> - **'elon-1' Removed**: The old hardcoded root reference has been fully replaced by a dynamic `rootNodeId` system.
> - **Default Root**: `DEFAULT_ROOT_NODE_ID` is now an empty string. The system automatically designates `newNodes[0]` as the root upon the first successful search.

---

## 5. Risk Assessment & Next Steps

### **Potential Bottlenecks**

1. **Rate Limiting**: High-depth searches (Depth 3+) can trigger Wikidata/Wikipedia rate limits. Implementation of a cache (Redis/Local File) is recommended.
2. **Dagre Layout Performance**: As node counts approach 100+, the symmetrical layout calculation may cause UI stutters.
3. **Encoding Issues**: Windows environments have shown Unicode encoding errors for emojis in logs; fixed in diagnostic scripts but needs monitoring in main logs.

### **Top 3 Immediate Technical Priorities**

1. **[ ] Backend Caching Layer**: Implement a JSON-based file cache for the scraper to reduce API latency by 90% for repeated searches.
2. **[ ] 3D Graph Transition**: Migrate `GraphCanvas` from React Flow to a dedicated 3D Graph library (like `react-force-graph-3d`) if the user specifically requires spatial depth rather than flat hierarchy.
3. **[ ] Evidence Citations UI**: Enhance the `DetailPanel` to display the "Sources" array extracted by the scraper, closing the loop on "Verified Intelligence."
