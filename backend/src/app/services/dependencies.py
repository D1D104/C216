from typing import Annotated

from fastapi import Depends

from app.repositories.dependencies import get_jogador_repository
from app.repositories.jogador_repository import JogadorRepository
from app.services.jogador_service import JogadorService

JogadorRepositoryDep = Annotated[JogadorRepository, Depends(get_jogador_repository)]


def get_jogador_service(repository: JogadorRepositoryDep) -> JogadorService:
    return JogadorService(repository)
