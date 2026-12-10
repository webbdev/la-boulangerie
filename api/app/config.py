from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Read from environment variables or api/.env (see .env.example)."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # LLM. Without a key the assistant answers from simple built-in rules.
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


@lru_cache
def get_settings() -> Settings:
    return Settings()
