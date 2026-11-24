from collections.abc import Callable, Iterator
from datetime import datetime
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session

import app.models  # noqa: F401
from app.database.base import Base
from app.database.session import get_session
from app.main import create_app
from app.repositories.jogador_repository import JogadorRepository
from app.repositories.partida_repository import PartidaRepository
from app.services.jogador_service import JogadorService
from app.services.partida_service import PartidaService


@pytest.fixture
def db_engine(tmp_path: Path) -> Iterator[Engine]:
    engine = create_engine(
        f"sqlite:///{tmp_path / 'test.db'}",
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def db_session(db_engine: Engine) -> Iterator[Session]:
    with Session(db_engine) as session:
        yield session


@pytest.fixture
def client(db_engine: Engine) -> Iterator[TestClient]:
    application = create_app()

    def override_session() -> Iterator[Session]:
        with Session(db_engine) as session:
            yield session

    application.dependency_overrides[get_session] = override_session
    with TestClient(application) as test_client:
        yield test_client
    application.dependency_overrides.clear()


AGORA = datetime(2026, 11, 24, 15, 0)


@pytest.fixture
def agora() -> datetime:
    return AGORA


@pytest.fixture
def dados_jogador() -> Callable[..., dict[str, Any]]:
    def criar(**campos: Any) -> dict[str, Any]:
        dados = {
            "nome": "Jogador Teste",
            "posicao": "meia",
            "numero_camisa": 10,
            "data_nascimento": "2000-05-10",
            "status": "disponivel",
        }
        return {**dados, **campos}

    return criar


@pytest.fixture
def jogador_service(db_session: Session) -> JogadorService:
    return JogadorService(JogadorRepository(db_session), agora=lambda: AGORA)


@pytest.fixture
def dados_partida() -> Callable[..., dict[str, Any]]:
    def criar(**campos: Any) -> dict[str, Any]:
        dados = {
            "adversario": "Athletic Club",
            "data_hora": "2026-11-20T16:00:00",
            "mando": "casa",
            "competicao": "campeonato_mineiro",
        }
        return {**dados, **campos}

    return criar


@pytest.fixture
def partida_service(db_session: Session) -> PartidaService:
    return PartidaService(PartidaRepository(db_session), agora=lambda: AGORA)
