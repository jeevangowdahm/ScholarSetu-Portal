import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    APP_NAME: str = "ScholarSetu AI"
    ENVIRONMENT: str = "development"
    LOG_LEVEL: str = "INFO"
    APP_URL: str = "http://localhost:5173"
    API_URL: str = "http://localhost:8000"

    # Server configuration
    BACKEND_HOST: str = "127.0.0.1"
    BACKEND_PORT: int = 8000

    # Database
    DATABASE_URL: str = Field(
        default="sqlite:///./data/database/scholarsetu_greenfield.db",
        description="Primary SQLite or Supabase PostgreSQL connection string"
    )

    # Supabase (Cloud Database & Auth sync)
    SUPABASE_URL: str = "https://wtoloizjnhqtakseloyc.supabase.co"
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""

    # JWT Authentication Security
    SECRET_KEY: str = "scholarsetu-greenfield-enterprise-jwt-secret-key-2026-safe-token"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Google OAuth 2.0 PKCE
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = "http://localhost:5173/auth/callback"

    # Dual Provider AI Architecture (Groq Primary + Gemini Fallback)
    GROQ_API_KEY: str = Field(default="", description="Groq Cloud API Key")
    GEMINI_API_KEY: str = ""
    PRIMARY_AI_PROVIDER: str = "groq"
    FALLBACK_AI_PROVIDER: str = "gemini"

    # Cloudflare Turnstile CAPTCHA (Server-Side Verification)
    CLOUDFLARE_TURNSTILE_SECRET_KEY: str = ""
    CLOUDFLARE_TURNSTILE_SITE_KEY: str = ""

    # Document Vault Cryptography
    VAULT_ENCRYPTION_KEY: str = "3c7b8a1f4e92d60a5e8c2b7f1d4a9c6e3b8a1f4e92d60a5e8c2b7f1d4a9c6e3b"
    VAULT_STORAGE_PATH: str = "./data/documents/vault"
    MAX_UPLOAD_SIZE_BYTES: int = 10 * 1024 * 1024  # 10 MB

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:8000",
        "https://cho-mount-discretion-buildings.trycloudflare.com",
    ]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
