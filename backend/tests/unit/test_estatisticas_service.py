import pytest

from app.repositories.partida_repository import PartidaRepository
from app.schemas.partidas import PartidaCreate, ResultadoCreate
from app.services.estatisticas_service import EstatisticasService


@pytest.fixture
def estatisticas_service(db_session) -> EstatisticasService:
    return EstatisticasService(PartidaRepository(db_session))


@pytest.fixture
def jogar(partida_service, dados_partida):
    def registrar(dia: int, gols_pro: int, gols_contra: int, **campos):
        data_hora = f"2026-11-{dia:02d}T16:00"
        partida = partida_service.criar(
            PartidaCreate(**dados_partida(data_hora=data_hora, **campos))
        )
        partida_service.registrar_resultado(
            partida.id, ResultadoCreate(gols_pro=gols_pro, gols_contra=gols_contra)
        )

    return registrar


def test_sem_jogos_tudo_zerado(estatisticas_service):
    estatisticas = estatisticas_service.calcular()

    assert estatisticas.jogos == 0
    assert estatisticas.aproveitamento == 0


def test_calcula_campanha(estatisticas_service, partida_service, dados_partida, jogar):
    jogar(1, 2, 0)
    jogar(5, 1, 1)
    jogar(9, 0, 3)
    partida_service.criar(PartidaCreate(**dados_partida(data_hora="2026-12-20T16:00")))

    estatisticas = estatisticas_service.calcular()

    assert estatisticas.jogos == 3
    assert estatisticas.vitorias == 1
    assert estatisticas.empates == 1
    assert estatisticas.derrotas == 1
    assert (estatisticas.gols_pro, estatisticas.gols_contra) == (3, 4)
    assert estatisticas.saldo_gols == -1
    assert estatisticas.aproveitamento == 44.4


def test_filtra_por_competicao(estatisticas_service, jogar):
    jogar(1, 2, 0, competicao="serie_d")
    jogar(5, 0, 1, competicao="amistoso")

    estatisticas = estatisticas_service.calcular(competicao="serie_d")

    assert estatisticas.jogos == 1
    assert estatisticas.aproveitamento == 100.0
