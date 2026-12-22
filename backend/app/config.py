import os
from pydantic_settings import BaseSettings
from functools import lru_cache

_env_path = os.path.normpath(os.path.join(os.path.dirname(__file__), "..", ".env"))


class Settings(BaseSettings):
    # App
    app_name: str = "KisanSaathi"
    environment: str = "development"
    allowed_origins: str = "http://localhost:5173,http://localhost:3000,http://localhost:3001"

    # Database
    database_url: str = "postgresql+asyncpg://postgres:root@localhost:5432/kisansathi"

    # Redis
    redis_url: str = "redis://localhost:6379/0"

    # JWT
    jwt_secret_key: str = "change-this-secret"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 10080  # 7 days

    # External APIs
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash-lite"
    openweather_api_key: str = ""
    agmarknet_api_key: str = ""

    # Twilio
    twilio_account_sid: str = ""
    twilio_auth_token: str = ""
    twilio_phone_number: str = ""

    # WhatsApp
    whatsapp_access_token: str = ""
    whatsapp_phone_number_id: str = ""

    @property
    def origins_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",")]

    class Config:
        env_file = (_env_path, ".env")
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
