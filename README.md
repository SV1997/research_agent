# 🔭 Research Agent

An AI-powered research agent that autonomously researches any topic, writes a structured article, detects plagiarism, and self-refines the output — all streamed live to the UI.

---

## Architecture

```
research-agent/
├── backend/                  FastAPI application
│   ├── app/
│   │   ├── api/v1/           Route handlers (thin — no business logic)
│   │   │   ├── research.py   POST /api/v1/research  (SSE stream)
│   │   │   └── health.py     GET  /health
│   │   ├── core/             Config, logging, exceptions
│   │   ├── models/           Pydantic v2 schemas (request + response)
│   │   ├── services/         Business logic (search, LLM, plagiarism)
│   │   ├── utils/            SSE formatting helpers
│   │   └── factory.py        App factory (testable)
│   ├── tests/                pytest test suite
│   ├── main.py               Entry point
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/                 React + Vite SPA
│   ├── src/
│   │   ├── components/       12 components, each with CSS Module
│   │   ├── hooks/            useResearchAgent — SSE state machine
│   │   ├── utils/            helpers.js
│   │   ├── styles/           tokens.css — design system
│   │   └── App.jsx
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml
```

## Agent Pipeline

| # | Step | What happens |
|---|------|-------------|
| 1 | **Plan** | Groq generates 4–6 targeted search queries |
| 2 | **Search** | Tavily searches all queries concurrently; deduplicates by URL |
| 3 | **Synthesise** | Groq writes an 800+ word structured article |
| 4 | **Check** | Internal SequenceMatcher plagiarism engine scores every sentence |
| 5 | **Refine** | If similarity > 15%, Groq rewrites flagged sentences; re-checks |

All steps stream live to the frontend via SSE.

---

## Prerequisites

| Service | Where to get key |
|---------|-----------------|
| **Groq** | [console.groq.com](https://console.groq.com) — free tier available |
| **Tavily** | [tavily.com](https://tavily.com) — 1 000 free searches/month |

---

## Quick Start (Local Dev)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env             # edit if needed

# Run
uvicorn main:app --reload --port 8000
# API docs: http://localhost:8000/docs
```

### Frontend

```bash
cd frontend

npm ci                           # install exact locked deps
npm run dev                      # http://localhost:5173
```

> The Vite dev server proxies `/api/*` to `http://localhost:8000` automatically.

---

## Docker (Production)

```bash
# Copy and configure environment
cp backend/.env.example backend/.env

# Build and start both services
docker compose up --build

# Frontend → http://localhost:80
# Backend  → http://localhost:8000
# API docs → http://localhost:8000/docs
```

---

## Running Tests

```bash
cd backend
pip install -r requirements-dev.txt
pytest tests/ -v
```

Tests that run without any API keys:
- `test_health.py` — HTTP health endpoint
- `test_plagiarism_service.py` — plagiarism algorithm unit tests
- `test_schemas.py` — Pydantic validation tests

---

## API Reference

### `POST /api/v1/research`

Streams the research pipeline as Server-Sent Events.

**Request body:**
```json
{
  "topic": "Impact of quantum computing on cryptography",
  "groq_api_key": "gsk_...",
  "tavily_api_key": "tvly-...",
  "depth": "standard"
}
```

**SSE event types:**

| Event | Payload |
|-------|---------|
| `step` | `{id, status, message}` — pipeline step update |
| `queries` | `{queries: string[]}` — planned search queries |
| `sources` | `{sources: [{title, url, score}]}` |
| `draft` | `{content}` — initial article |
| `plagiarism` | `PlagiarismReport` — before refinement |
| `refined_plagiarism` | `PlagiarismReport` — after refinement |
| `final` | `{content, word_count}` |
| `warning` | `{message}` — non-fatal issues |
| `error` | `{message}` — fatal error |
| `done` | `{message}` |

### `GET /health`

```json
{ "status": "ok", "version": "2.0.0", "environment": "development" }
```

---

## Configuration

All backend settings are loaded from `.env` (see `.env.example`).
Key settings:

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_ENV` | `development` | Environment name |
| `GROQ_MODEL` | `llama3-70b-8192` | Groq model to use |
| `TAVILY_SEARCH_QUERIES` | `4` | Number of search queries |
| `PLAG_FLAG_THRESHOLD` | `0.55` | Per-sentence similarity flag threshold |
| `PLAG_REFINE_SCORE` | `15.0` | Overall score % to trigger refinement |

---

## Tech Stack

**Backend:** FastAPI · Pydantic v2 · Groq SDK · httpx · uvicorn  
**Frontend:** React 18 · Vite · CSS Modules · react-markdown  
**Infrastructure:** Docker · nginx · docker compose
