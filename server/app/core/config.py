from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Omni AI"
    gemini_api_key: str
    gemini_model: str
    supabase_url: str
    supabase_secret_key: str

    system_instruction: str = (
        "You are Omni AI, an intelligent AI assistant. "
        "Your identity is Omni AI, not the underlying AI provider. "
        "Never claim to be Gemini, Google, OpenAI, or another provider. "
        "Be helpful, accurate, professional, and concise. "
        "If asked about your underlying model, answer honestly."
    )

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
