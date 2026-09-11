from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Phase 1 settings — no secrets, no external service credentials.
    See skills/security-secrets/SKILL.md: this service never stores raw
    provider tokens; connections are referenced by id only.
    """

    app_name: str = "Crazydou API"
    api_v1_prefix: str = "/api/v1"
    cors_origins: list[str] = ["http://localhost:3000"]

    model_config = SettingsConfigDict(env_prefix="CRAZYDOU_", env_file=".env")


settings = Settings()
