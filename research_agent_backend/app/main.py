import os
import traceback
from collections.abc import AsyncGenerator

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse

from app.config import get_settings
from app.schemas import ResearchRequest
from app.sse import sse_event
from app.services.research_agent import ResearchAgent

app = FastAPI(
    title="Research Agent Backend",
    version="1.0.0",
    description="FastAPI + LangChain + Groq + Tavily backend for the React research-agent UI.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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


async def stream_research(payload: ResearchRequest) -> AsyncGenerator[str, None]:
    settings = get_settings()
    target = payload.target_similarity or settings.target_similarity
    max_rounds = payload.max_rounds or settings.max_refinement_rounds

    try:
        agent = ResearchAgent()

        yield sse_event("step", {"id": 1, "status": "active", "message": "Planning research strategy"})
        queries = await agent.search.generate_queries(agent.llm, payload.topic)
        yield sse_event("queries", {"queries": queries})
        yield sse_event("step", {"id": 1, "status": "done", "message": "Research strategy ready"})

        yield sse_event("step", {"id": 2, "status": "active", "message": "Searching the web with Tavily"})
        sources = await agent.search.search(queries)
        yield sse_event("sources", {"sources": sources})
        yield sse_event("step", {"id": 2, "status": "done", "message": f"Found {len(sources)} useful sources"})

        yield sse_event("step", {"id": 3, "status": "active", "message": "Synthesising article with Groq"})
        draft = await agent.create_draft(payload.topic, sources)
        yield sse_event("draft", {"content": draft})
        yield sse_event("step", {"id": 3, "status": "done", "message": "Draft article generated"})

        yield sse_event("step", {"id": 4, "status": "active", "message": "Checking source similarity"})
        first_report = agent.plagiarism.check(draft, sources)
        yield sse_event("plagiarism", first_report)
        yield sse_event("step", {"id": 4, "status": "done", "message": "Similarity report generated"})

        current = draft
        latest_report = first_report

        if latest_report["overall_score"] > target:
            yield sse_event("step", {"id": 5, "status": "active", "message": "Refining article for originality"})

            for _round in range(max_rounds):
                current = await agent.refine(payload.topic, current, sources, latest_report)
                latest_report = agent.plagiarism.check(current, sources)
                yield sse_event("refined_plagiarism", latest_report)

                if latest_report["overall_score"] <= target:
                    break

            yield sse_event("step", {"id": 5, "status": "done", "message": "Article refined"})
        else:
            yield sse_event("step", {"id": 5, "status": "skipped", "message": "Refinement not required"})

        docx_path = agent.docx.create(payload.topic, current, sources)
        yield sse_event("final", agent.final_payload(current, docx_path))

    except Exception as exc:
        traceback.print_exc()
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
