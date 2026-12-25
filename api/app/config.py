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
    # Header holding the visitor's IP, set by a proxy that overwrites any value the visitor
    # sends: "cf-connecting-ip" behind Cloudflare (as on Render). Empty = the direct
    # connection's address. Never X-Forwarded-For: its first entry is whatever the visitor sends.
    client_ip_header: str = ""

    # Sanity (same project as the website). Empty = use app/seed.json.
    sanity_project_id: str = ""
    sanity_dataset: str = "production"
    content_cache_seconds: int = 300

    # PostgreSQL (Neon) for the staff dashboard. Empty = no database; the public chat
    # never needs one.
    database_url: str = ""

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
