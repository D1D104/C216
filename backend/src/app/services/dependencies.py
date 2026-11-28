from typing import Annotated

from fastapi import Depends

from app.repositories.dependencies import (
    get_jogador_repository,
    get_partida_repository,
)
from app.repositories.jogador_repository import JogadorRepository
from app.repositories.partida_repository import PartidaRepository
from app.services.escalacao_service import EscalacaoService
from app.services.estatisticas_service import EstatisticasService
from app.services.jogador_service import JogadorService
from app.services.partida_service import PartidaService

JogadorRepositoryDep = Annotated[JogadorRepository, Depends(get_jogador_repository)]
PartidaRepositoryDep = Annotated[PartidaRepository, Depends(get_partida_repository)]


def get_jogador_service(repository: JogadorRepositoryDep) -> JogadorService:
    return JogadorService(repository)


def get_partida_service(repository: PartidaRepositoryDep) -> PartidaService:
    return PartidaService(repository)


def get_escalacao_service(
    partidas: PartidaRepositoryDep, jogadores: JogadorRepositoryDep
) -> EscalacaoService:
    return EscalacaoService(partidas, jogadores)


def get_estatisticas_service(repository: PartidaRepositoryDep) -> EstatisticasService:
    return EstatisticasService(repository)
