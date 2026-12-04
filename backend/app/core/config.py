from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    APP_NAME: str = "INTERVIQ"
    DEBUG: bool = True

    OPENAI_API_KEY: str
    OPENAI_MODEL: str = "gpt-6.2-astra"

    MONGODB_URL: str
    DATABASE_NAME: str

    SECRET_KEY: str

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()