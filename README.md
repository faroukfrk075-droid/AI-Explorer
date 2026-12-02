# GraphSight — Relationship Explorer

GraphSight is a full-stack application that explores and visualizes the
relationships between people, companies, and organizations as an interactive
graph. It combines structured data from **Wikidata** with narrative
enrichment from **Wikipedia**, and adds an **OSINT** search module.

## ✨ Features

- Interactive node-link graph visualization (React Flow) with a 3D animated background (Three.js).
- Hybrid data engine: Wikidata (structured relationships) + Wikipedia (descriptions, images, sources).
- Recursive search with adjustable depth (1–3 levels).
- Evidence & source citations for each relationship.
- Local JSON caching layer for fast repeated searches.
- Search history.
- OSINT search across platforms via Google Custom Search.
- Secure authentication with Firebase (protected routes).

## 🧱 Tech Stack

**Frontend**
- React 19 + TypeScript + Vite
- Tailwind CSS
- React Flow (`@xyflow/react`), Three.js / `@react-three/fiber`
- Firebase Authentication, React Router
- Storybook + Vitest (testing)

**Backend**
- Python 3.10+ / FastAPI
- Wikidata & Wikipedia clients, BeautifulSoup
- Uvicorn (ASGI server)

> Note: This project does **not** currently use LangChain or LangGraph. The
> "graph" is a knowledge/relationship graph built with a custom scraper, not an
> LLM/agent orchestration graph. See the roadmap below for how they could be added.

## 📁 Project Structure

```
.
├── src/                # Frontend (React + TypeScript)
│   ├── components/     # UI components (graph, panels, sidebar, ...)
│   ├── pages/          # Landing, Login, Signup, GraphExplorer, OSINTPage
│   ├── services/api.ts # Backend API client
│   ├── context/        # AuthContext (Firebase)
│   └── routes/         # App routing + protected/public routes
├── server/             # Backend (FastAPI)
│   ├── main.py         # App entrypoint + API endpoints
│   ├── scraper/        # GraphScraper, GraphBuilder, Wikidata/Wikipedia clients
│   ├── schemas.py      # Pydantic models (Node, Edge, GraphResponse)
│   └── storage/cache/  # JSON cache (generated)
├── .env                # Firebase config (VITE_*)
└── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- A Firebase project (config in `.env`)
- (Optional) Google Custom Search API key + CX for OSINT (`server/.env`)

### 1. Install dependencies
```bash
# Frontend
npm install

# Backend
pip install -r server/requirements.txt
```

### 2. Configure environment variables
- Root `.env` — Firebase:
  ```
  VITE_FIREBASE_API_KEY=...
  VITE_FIREBASE_AUTH_DOMAIN=...
  VITE_FIREBASE_PROJECT_ID=...
  VITE_FIREBASE_STORAGE_BUCKET=...
  VITE_FIREBASE_MESSAGING_SENDER_ID=...
  VITE_FIREBASE_APP_ID=...
  ```
- `server/.env` — OSINT (optional):
  ```
  GOOGLE_API_KEY=...
  GOOGLE_CX=...
  ```

### 3. Run the backend (Terminal 1)
```bash
source .venv/Scripts/activate   # Windows (Git Bash); use .venv/bin/activate on macOS/Linux
cd server
uvicorn main:app --reload --port 8000
```

### 4. Run the frontend (Terminal 2)
```bash
npm run dev
```
Open http://localhost:5173.

## 🔌 API Endpoints

| Method | Endpoint              | Description                                  |
|--------|-----------------------|----------------------------------------------|
| GET    | `/api/search?q=&depth=` | Build a relationship graph for a query     |
| GET    | `/api/history`        | Last 10 unique searches                      |
| GET    | `/api/osint/search?query=&platform=` | OSINT results (LinkedIn, Facebook, ...) |

Interactive docs: http://localhost:8000/docs

## 📜 Scripts

| Command                   | Action                          |
|---------------------------|---------------------------------|
| `npm run dev`             | Start Vite dev server           |
| `npm run build`           | Type-check + production build   |
| `npm run preview`         | Preview production build        |
| `npm run lint`            | Run ESLint                      |
| `npm run storybook`       | Start Storybook                 |

## 🔮 Roadmap: Extending with LangChain / LangGraph

LangChain and LangGraph are **not** used today, but they can add an
intelligent, agentic layer on top of the existing scraper. Recommended additions
(keep the current Wikidata/Wikipedia engine and React Flow rendering as-is):

| Priority | Feature | Tech | Where |
|----------|---------|------|-------|
| 1 | Natural-language query → structured search params | LangChain (structured output) | `server/ai/query_parser.py` |
| 2 | Graph-neighborhood summarization with citations | LangChain chain | new `/api/summarize` |
| 3 | Conversational "go deeper" exploration agent | LangGraph | `server/ai/explorer_agent.py` |
| 4 | RAG over search history (ask across past graphs) | LangChain + vector store | new `/api/ask` |

**Cautions**
- Keep *scraped facts* clearly separated from *LLM inferences* (tag inferred
  relationships with lower confidence) to preserve evidence integrity.
- LLM calls add latency and require API keys (add to `server/.env`); keep the
  JSON cache in front and consider a small model for query parsing.

## 🔒 Notes

- Never commit `.env` files or API keys.
- High-depth searches may hit Wikidata/Wikipedia rate limits; results are cached locally.

## 📄 License

Add your preferred license here (e.g., MIT).