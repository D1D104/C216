from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.errors import tratar_erro_de_dominio
from app.api.routes import estatisticas, health, jogadores, partidas
from app.config import get_cors_origins
from app.services.exceptions import ErroDeDominio


def create_app(cors_origins: list[str] | None = None) -> FastAPI:
    application = FastAPI(
        title="Pouso Alegre FC",
        description="Gestão do elenco, partidas e escalações do Pouso Alegre FC.",
        version="0.1.0",
    )
    application.add_middleware(
        CORSMiddleware,
        allow_origins=cors_origins if cors_origins is not None else get_cors_origins(),
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Content-Type"],
    )
    application.include_router(health.router)
    application.add_exception_handler(ErroDeDominio, tratar_erro_de_dominio)
    application.include_router(jogadores.router)
    application.include_router(partidas.router)
    application.include_router(estatisticas.router)
    return application


app = create_app()
