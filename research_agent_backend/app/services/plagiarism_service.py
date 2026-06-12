import re
from difflib import SequenceMatcher


class PlagiarismService:
    """
    Local similarity checker for demo/dissertation prototype.

    This is NOT a replacement for Turnitin/Copyleaks.
    It compares generated sentences with fetched source snippets and reports
    sentence-level similarity so the agent can rewrite overly similar parts.
    """

    def split_sentences(self, text: str) -> list[str]:
        sentences = re.split(r"(?<=[.!?])\s+", text.strip())
        return [s.strip() for s in sentences if len(s.strip()) > 35]

    def similarity(self, a: str, b: str) -> float:
        return round(SequenceMatcher(None, a.lower(), b.lower()).ratio() * 100, 2)

    def check(self, content: str, sources: list[dict]) -> dict:
        sentences = self.split_sentences(content)
        flagged = []
        scores = []

        source_chunks = []
        for source in sources:
            title = source.get("title") or source.get("url") or "source"
            text = source.get("content") or ""
            for chunk in self.split_sentences(text):
                source_chunks.append((title, chunk))

        for sentence in sentences:
            best_score = 0.0
            best_source = "No close source match"

            for title, chunk in source_chunks:
                score = self.similarity(sentence, chunk)
                if score > best_score:
                    best_score = score
                    best_source = title

            scores.append(best_score)

            if best_score >= 45:
                flagged.append({
                    "sentence": sentence[:180],
                    "similarity": best_score,
                    "matched_source": best_source[:100],
                })

        if not scores:
            overall = 0.0
        else:
            # Weighted metric: high matches matter more than ordinary overlap.
            high_scores = [s for s in scores if s >= 45]
            overall = round(sum(high_scores) / max(len(scores), 1), 2)

        if overall >= 35:
            risk = "High"
        elif overall >= 18:
            risk = "Medium"
        else:
            risk = "Low"

        return {
            "overall_score": overall,
            "risk_level": risk,
            "total_sentences": len(sentences),
            "flagged_count": len(flagged),
            "flagged_sentences": flagged[:8],
        }
