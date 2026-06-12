import os
import traceback
from collections.abc import AsyncGenerator

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse

from app.config import get_settings
from app.db import connect_db, db, disconnect_db, is_db_enabled
from app.schemas import ResearchRequest
from app.sse import sse_event
from app.services.research_agent import ResearchAgent
from app.services.research_storage import ResearchStorage

app = FastAPI(
    title="Research Agent Backend",
    version="1.0.0",
    description="FastAPI + LangChain + Groq + Tavily backend for the React research-agent UI.",
)

frontend_url = os.getenv("FRONTEND_URL")
vercel_url = os.getenv("VERCEL_URL")
print(vercel_url,"24")
allowed_origins = [
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))
elif vercel_url:
    allowed_origins.append(f"https://{vercel_url}".rstrip("/"))

print(allowed_origins)
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup() -> None:
    await connect_db()


@app.on_event("shutdown")
async def shutdown() -> None:
    await disconnect_db()


@app.get("/")
def health():
    return {"status": "ok", "message": "Research Agent Backend running"}


@app.post("/api/v1/research")
async def research(payload: ResearchRequest):
    return StreamingResponse(
        stream_research(payload),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/api/v1/research-runs")
async def list_research_runs(limit: int = 20):
    if not is_db_enabled() or not db.is_connected():
        raise HTTPException(status_code=503, detail="Database storage is not configured")

    safe_limit = min(max(limit, 1), 100)
    runs = await db.researchrun.find_many(
        take=safe_limit,
        order={"createdAt": "desc"},
    )
    return [
        {
            "id": run.id,
            "editorName": run.editorName,
            "topic": run.topic,
            "status": run.status,
            "wordCount": run.wordCount,
            "createdAt": run.createdAt,
            "updatedAt": run.updatedAt,
        }
        for run in runs
    ]


@app.get("/api/v1/research-runs/{run_id}")
async def get_research_run(run_id: str):
    if not is_db_enabled() or not db.is_connected():
        raise HTTPException(status_code=503, detail="Database storage is not configured")

    run = await db.researchrun.find_unique(where={"id": run_id})
    if not run:
        raise HTTPException(status_code=404, detail="Research run not found")
    return run


@app.delete("/api/v1/research-runs/{run_id}")
async def delete_research_run(run_id: str):
    if not is_db_enabled() or not db.is_connected():
        raise HTTPException(status_code=503, detail="Database storage is not configured")

    run = await db.researchrun.find_unique(where={"id": run_id})
    if not run:
        raise HTTPException(status_code=404, detail="Research run not found")

    await db.researchrun.delete(where={"id": run_id})
    return {"deleted": True, "id": run_id}


async def stream_research(payload: ResearchRequest) -> AsyncGenerator[str, None]:
    settings = get_settings()
    target = payload.target_similarity or settings.target_similarity
    max_rounds = payload.max_rounds or settings.max_refinement_rounds
    storage = ResearchStorage()
    run_id: str | None = None

    try:
        agent = ResearchAgent()
        run_id = await storage.create_run(payload.editor_name, payload.topic, target, max_rounds)

        yield sse_event("step", {"id": 1, "status": "active", "message": "Planning research strategy"})
        queries = await agent.search.generate_queries(agent.llm, payload.topic)
        await storage.update_run(run_id, queries=queries)
        yield sse_event("queries", {"queries": queries})
        yield sse_event("step", {"id": 1, "status": "done", "message": "Research strategy ready"})

        yield sse_event("step", {"id": 2, "status": "active", "message": "Searching the web with Tavily"})
        sources = await agent.search.search(queries)
        await storage.update_run(run_id, sources=sources)
        yield sse_event("sources", {"sources": sources})
        yield sse_event("step", {"id": 2, "status": "done", "message": f"Found {len(sources)} useful sources"})

        yield sse_event("step", {"id": 3, "status": "active", "message": "Synthesising article with Groq"})
        draft = await agent.create_draft(payload.topic, sources)
        await storage.update_run(run_id, draft=draft)
        yield sse_event("draft", {"content": draft})
        yield sse_event("step", {"id": 3, "status": "done", "message": "Draft article generated"})

        yield sse_event("step", {"id": 4, "status": "active", "message": "Checking source similarity"})
        first_report = agent.plagiarism.check(draft, sources)
        await storage.update_run(run_id, plagiarismReport=first_report)
        yield sse_event("plagiarism", first_report)
        yield sse_event("step", {"id": 4, "status": "done", "message": "Similarity report generated"})

        current = draft
        latest_report = first_report

        if latest_report["overall_score"] > target:
            yield sse_event("step", {"id": 5, "status": "active", "message": "Refining article for originality"})

            for _round in range(max_rounds):
                current = await agent.refine(payload.topic, current, sources, latest_report)
                latest_report = agent.plagiarism.check(current, sources)
                await storage.update_run(run_id, refinedReport=latest_report)
                yield sse_event("refined_plagiarism", latest_report)

                if latest_report["overall_score"] <= target:
                    break

            yield sse_event("step", {"id": 5, "status": "done", "message": "Article refined"})
        else:
            yield sse_event("step", {"id": 5, "status": "skipped", "message": "Refinement not required"})

        docx_path = agent.docx.create(payload.topic, current, sources)
        final = agent.final_payload(current, docx_path)
        await storage.update_run(
            run_id,
            status="completed",
            finalContent=final["content"],
            wordCount=final["word_count"],
            docxPath=final["docx_path"],
        )
        yield sse_event("final", {**final, "research_id": run_id})

    except Exception as exc:
        traceback.print_exc()
        await storage.update_run(run_id, status="failed", error=str(exc))
        yield sse_event("error", {"message": str(exc)})


@app.get("/api/v1/download")
def download(path: str):
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(
        path=path,
        filename=os.path.basename(path),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    )
