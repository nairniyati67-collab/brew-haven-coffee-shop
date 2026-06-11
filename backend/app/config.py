"""Application configuration loaded from environment variables."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Centralized application settings."""

    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/brew_haven_db"
    SECRET_KEY: str = "brew-haven-secret-key-change-in-production-2024"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    APP_NAME: str = "Brew Haven Coffee Shop"
    DEBUG: bool = True

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
