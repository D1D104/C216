from collections.abc import Callable, Iterator
from datetime import datetime
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session

import app.models  # noqa: F401
from app.config import DEFAULT_CORS_ORIGINS
from app.database.base import Base
from app.database.session import get_session
from app.main import create_app
from app.repositories.jogador_repository import JogadorRepository
from app.repositories.partida_repository import PartidaRepository
from app.schemas.jogadores import JogadorCreate
from app.services.escalacao_service import EscalacaoService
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
    application = create_app(cors_origins=list(DEFAULT_CORS_ORIGINS))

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


@pytest.fixture
def escalacao_service(db_session: Session) -> EscalacaoService:
    return EscalacaoService(
        PartidaRepository(db_session), JogadorRepository(db_session)
    )


@pytest.fixture
def elenco(jogador_service, dados_jogador) -> dict[str, list[int]]:
    """11 titulares (1 goleiro), dois reservas e um lesionado."""

    def criar(numero: int, posicao: str, status: str = "disponivel") -> int:
        dados = dados_jogador(
            nome=f"Jogador {numero}",
            numero_camisa=numero,
            posicao=posicao,
            status=status,
        )
        return jogador_service.criar(JogadorCreate(**dados)).id

    linha = ["zagueiro"] * 4 + ["volante"] * 2 + ["meia"] * 2 + ["atacante"] * 2
    return {
        "titulares": [criar(1, "goleiro")]
        + [criar(numero, posicao) for numero, posicao in enumerate(linha, start=2)],
        "goleiro_reserva": [criar(12, "goleiro")],
        "meia_reserva": [criar(13, "meia")],
        "lesionado": [criar(20, "atacante", "lesionado")],
    }
