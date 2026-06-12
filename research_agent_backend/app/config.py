from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    groq_api_key: str
    tavily_api_key: str
    database_url: str | None = None
    groq_model: str = "llama-3.3-70b-versatile"
    groq_max_output_tokens: int = 1600
    llm_max_prompt_chars: int = 24000
    source_max_chars: int = 900
    max_sources_for_llm: int = 10
    target_similarity: float = 15.0
    max_refinement_rounds: int = 2
    output_dir: str = "app/output"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
