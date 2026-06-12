from pydantic import BaseModel, Field


class ResearchRequest(BaseModel):
    editor_name: str = Field(..., min_length=2, max_length=120)
    topic: str = Field(..., min_length=3, max_length=400)
    target_similarity: float | None = Field(default=None, ge=0, le=100)
    max_rounds: int | None = Field(default=None, ge=1, le=5)


class SourceItem(BaseModel):
    title: str | None = None
    url: str
    content: str | None = None


class PlagiarismSentence(BaseModel):
    sentence: str
    similarity: float
    matched_source: str


class PlagiarismReport(BaseModel):
    overall_score: float
    risk_level: str
    total_sentences: int
    flagged_count: int
    flagged_sentences: list[PlagiarismSentence]


class FinalReport(BaseModel):
    content: str
    word_count: int
    docx_path: str | None = None
