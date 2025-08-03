from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # OpenAI Configuration
    openai_api_key: str
    
    # Keycloak Configuration
    keycloak_url: str = "http://localhost:8080"
    keycloak_realm: str = "demo-ecosystem"
    keycloak_client_id: str = "chat-backend"
    keycloak_client_secret: Optional[str] = None
    
    # API Configuration
    api_host: str = "127.0.0.1"
    api_port: int = 8000
    
    class Config:
        env_file = ".env"

settings = Settings()