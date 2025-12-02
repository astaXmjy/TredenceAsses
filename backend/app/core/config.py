"""
Application configuration settings
"""
from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from typing import List


class AppSettings(BaseSettings):
    """Application configuration settings"""
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

    # Project Info
    PROJECT_NAME: str = "Real-Time Pair Programming API"
    VERSION: str = "1.0.0"

    # Database
    DATABASE_URL: str = "postgresql://neondb_owner:npg_WnTU5ABOQua9@ep-steep-rice-a8801f2u-pooler.eastus2.azure.neon.tech/neondb?sslmode=require&channel_binding=require"

    # CORS
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]

    # WebSocket
    WS_MESSAGE_QUEUE_SIZE: int = 100
    WS_HEARTBEAT_INTERVAL: int = 30

    # Room Settings
    ROOM_CODE_LENGTH: int = 8
    MAX_USERS_PER_ROOM: int = 10
    ROOM_INACTIVITY_TIMEOUT: int = 3600  # 1 hour in seconds

    # AI Autocomplete Settings
    AUTOCOMPLETE_DEBOUNCE_MS: int = 600
    MAX_SUGGESTIONS: int = 5


@lru_cache()
def get_app_settings() -> AppSettings:
    """Get cached application settings"""
    return AppSettings()


settings = get_app_settings()