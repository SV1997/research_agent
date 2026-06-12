from langchain_tavily import TavilySearch
from app.config import get_settings


class SearchService:
    def __init__(self):
        settings = get_settings()
        self.search_tool = TavilySearch(
            tavily_api_key=settings.tavily_api_key,
            max_results=7,
            search_depth="advanced",
            include_answer=True,
            include_raw_content=False,
        )

    async def generate_queries(self, llm_service, topic: str) -> list[str]:
        system_prompt = """
You create focused web-search queries for an academic research agent.
Return only 4 to 6 search queries, one query per line.
Do not number them.
"""
        user_prompt = f"Topic: {topic}\nCreate search queries that cover background, current trends, evidence, criticism, and examples."
        raw = await llm_service.ainvoke(system_prompt, user_prompt)
        queries = []
        for line in raw.splitlines():
            cleaned = line.strip().lstrip("-•0123456789. ").strip()
            if cleaned and len(cleaned) > 5:
                queries.append(cleaned)
        return queries[:6] or [topic]

    async def search(self, queries: list[str]) -> list[dict]:
        seen = set()
        sources: list[dict] = []

        for query in queries:
            result = await self.search_tool.ainvoke({"query": query})
            items = result.get("results", []) if isinstance(result, dict) else []

            for item in items:
                url = item.get("url")
                if not url or url in seen:
                    continue
                seen.add(url)
                sources.append({
                    "title": item.get("title") or "Untitled source",
                    "url": url,
                    "content": item.get("content") or "",
                })

        return sources[:12]
