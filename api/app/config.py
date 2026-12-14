from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Read from environment variables or api/.env (see .env.example)."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # LLM. Set one key; with none the assistant answers from simple built-in rules.
    # Gemini is used when GEMINI_API_KEY is set (free tier: aistudio.google.com/apikey).
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash-lite"
    gemini_max_tokens: int = 1024  # includes the model's (minimal) thinking tokens
    anthropic_api_key: str = ""
    chat_model: str = "claude-haiku-5-5"
    chat_max_tokens: int = 300
    chat_rate_limit_per_minute: int = 10

    # Sanity (same project as the website). Empty = use app/seed.json.
    sanity_project_id: str = ""
    sanity_dataset: str = "production"
    content_cache_seconds: int = 300

    # Orders
    database_path: str = "orders.db"
    admin_token: str = ""  # required to list orders via GET /orders

    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:3000"])

    @property
    def llm_provider(self) -> str | None:
        if self.gemini_api_key:
            return "gemini"
        if self.anthropic_api_key:
            return "anthropic"
        return None


@lru_cache
def get_settings() -> Settings:
    return Settings()
