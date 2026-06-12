# Research Agent Backend

FastAPI backend for your React research-agent UI.

## Stack

- FastAPI
- LangChain
- Groq API via `langchain-groq`
- Tavily API via `langchain-tavily`
- Server-Sent Events for your existing React hook
- Local source-similarity checker
- Word file export using `python-docx`

## Setup

```bash
cd research_agent_backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Add your keys in `.env`:

```env
GROQ_API_KEY=your_groq_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
DATABASE_URL=postgresql://user:password@host:5432/database
FRONTEND_URL=https://your-frontend.vercel.app
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_MAX_OUTPUT_TOKENS=1600
LLM_MAX_PROMPT_CHARS=24000
SOURCE_MAX_CHARS=900
MAX_SOURCES_FOR_LLM=10
TARGET_SIMILARITY=15
MAX_REFINEMENT_ROUNDS=2
```

## Database

This backend uses Prisma with PostgreSQL to store research runs.

```bash
prisma generate
prisma db push
```

On Render, add a PostgreSQL database and set `DATABASE_URL` from its external connection string.

Recommended Render commands:

```bash
pip install -r requirements.txt && prisma generate && prisma db push
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

Your frontend already proxies `/api` to `http://localhost:8000`, so run the frontend separately:

```bash
npm install
npm run dev
```

## Main endpoint

```http
POST /api/v1/research
Content-Type: application/json

{
  "topic": "Impact of AI on software development jobs"
}
```

The response is `text/event-stream` and emits these events:

- `step`
- `queries`
- `sources`
- `draft`
- `plagiarism`
- `refined_plagiarism`
- `final`
- `error`

Saved research runs can be read with:

```http
GET /api/v1/research-runs
GET /api/v1/research-runs/{research_id}
```

## Download generated Word file

The final event returns `docx_path`. Download it with:

```http
GET /api/v1/download?path=app/output/file_name.docx
```

## Note about plagiarism

This backend uses a local similarity checker for prototype/demo use. For production, integrate Copyleaks, Turnitin-compatible institutional API, or another licensed plagiarism checker.
