from app.config import get_settings
from app.services.llm_service import LLMService
from app.services.search_service import SearchService
from app.services.plagiarism_service import PlagiarismService
from app.services.docx_service import DocxService


class ResearchAgent:
    def __init__(self):
        self.settings = get_settings()
        self.llm = LLMService()
        self.search = SearchService()
        self.plagiarism = PlagiarismService()
        self.docx = DocxService()

    def _truncate_text(self, value: str | None, max_chars: int) -> str:
        text = (value or "").strip()
        if len(text) <= max_chars:
            return text
        return text[:max_chars].rsplit(" ", 1)[0].rstrip() + "..."

    def _fit_prompt(self, text: str, reserved_chars: int = 0) -> str:
        max_chars = max(1000, self.settings.llm_max_prompt_chars - reserved_chars)
        return self._truncate_text(text, max_chars)

    def build_source_context(self, sources: list[dict]) -> str:
        blocks = []
        for i, src in enumerate(sources[: self.settings.max_sources_for_llm], 1):
            blocks.append(
                f"""
[{i}] {src.get('title')}
URL: {src.get('url')}
Snippet: {self._truncate_text(src.get('content'), self.settings.source_max_chars)}
""".strip()
            )
        return "\n\n".join(blocks)

    async def create_draft(self, topic: str, sources: list[dict]) -> str:
        source_context = self.build_source_context(sources)
        system_prompt = """
You are a source-grounded research assistant.
Write original academic content using the provided web sources.
Use citations like [1], [2], [3] based only on the source list.
Do not copy wording from source snippets.
Do not fabricate facts or references.
Write in clear markdown.
"""
        user_prompt = f"""
Research topic: {topic}

Sources:
{source_context}

Write a structured research article with:
# Title
## Introduction
## Background
## Main Analysis
## Key Findings
## Limitations
## Conclusion

Keep it around 700-900 words.
Use inline citations.
"""
        return await self.llm.ainvoke(system_prompt, self._fit_prompt(user_prompt))

    async def refine(self, topic: str, draft: str, sources: list[dict], report: dict) -> str:
        source_context = self.build_source_context(sources)
        flagged = "\n".join(
            f"- {item['sentence']} ({item['similarity']}% similar to {item['matched_source']})"
            for item in report.get("flagged_sentences", [])
        ) or "No specific flagged sentence list available."

        system_prompt = """
You improve academic originality ethically.
Rewrite the draft so it is more analytical, better synthesized, and less textually similar to sources.
Keep citations. Do not remove evidence. Do not invent sources.
Avoid simple synonym replacement. Use fresh structure and explanation.
"""
        user_prompt = f"""
Topic: {topic}

Current similarity report:
Overall score: {report.get('overall_score')}%
Risk level: {report.get('risk_level')}
Flagged sentences:
{self._truncate_text(flagged, 2500)}

Original draft:
{self._truncate_text(draft, 14000)}

Sources:
{source_context}

Rewrite the full article in markdown.
Improve originality by synthesis, re-organization, and explanation.
Keep inline citations like [1], [2].
"""
        return await self.llm.ainvoke(system_prompt, user_prompt)

    def final_payload(self, content: str, docx_path: str) -> dict:
        words = [w for w in content.split() if w.strip()]
        return {
            "content": content,
            "word_count": len(words),
            "docx_path": docx_path,
        }
