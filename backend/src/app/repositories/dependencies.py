from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.database.session import get_session
from app.repositories.jogador_repository import JogadorRepository
from app.repositories.partida_repository import PartidaRepository

SessionDep = Annotated[Session, Depends(get_session)]


def get_jogador_repository(session: SessionDep) -> JogadorRepository:
    return JogadorRepository(session)


def get_partida_repository(session: SessionDep) -> PartidaRepository:
    return PartidaRepository(session)
