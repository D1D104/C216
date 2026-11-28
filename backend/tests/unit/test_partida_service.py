from datetime import datetime

import pytest

from app.schemas.partidas import PartidaCreate, PartidaUpdate, ResultadoCreate
from app.services.exceptions import ConflitoError, RegraDeNegocioError


def test_nao_permite_duas_partidas_no_mesmo_dia(partida_service, dados_partida):
    partida_service.criar(PartidaCreate(**dados_partida(data_hora="2026-11-28T10:00")))

    with pytest.raises(ConflitoError, match="28/11/2026"):
        partida_service.criar(
            PartidaCreate(**dados_partida(data_hora="2026-11-28T21:30"))
        )


def test_permite_mudar_horario_no_mesmo_dia(partida_service, dados_partida):
    partida = partida_service.criar(
        PartidaCreate(**dados_partida(data_hora="2026-11-28T10:00"))
    )

    atualizada = partida_service.atualizar(
        partida.id, PartidaUpdate(**dados_partida(data_hora="2026-11-28T19:00"))
    )

    assert atualizada.data_hora == datetime(2026, 11, 28, 19, 0)


def test_resultado_encerra_a_partida(partida_service, dados_partida):
    partida = partida_service.criar(PartidaCreate(**dados_partida()))

    encerrada = partida_service.registrar_resultado(
        partida.id, ResultadoCreate(gols_pro=2, gols_contra=1)
    )

    assert encerrada.status == "encerrada"
    assert (encerrada.gols_pro, encerrada.gols_contra) == (2, 1)


def test_resultado_antes_do_jogo_comecar(partida_service, dados_partida):
    partida = partida_service.criar(
        PartidaCreate(**dados_partida(data_hora="2026-11-30T16:00"))
    )

    with pytest.raises(RegraDeNegocioError):
        partida_service.registrar_resultado(
            partida.id, ResultadoCreate(gols_pro=1, gols_contra=0)
        )


def test_partida_encerrada_nao_pode_ser_alterada(partida_service, dados_partida):
    partida = partida_service.criar(PartidaCreate(**dados_partida()))
    partida_service.registrar_resultado(
        partida.id, ResultadoCreate(gols_pro=0, gols_contra=0)
    )

    with pytest.raises(ConflitoError):
        partida_service.atualizar(partida.id, PartidaUpdate(**dados_partida()))
    with pytest.raises(ConflitoError):
        partida_service.excluir(partida.id)
    with pytest.raises(ConflitoError):
        partida_service.registrar_resultado(
            partida.id, ResultadoCreate(gols_pro=3, gols_contra=0)
        )


def test_data_com_fuso_e_convertida_para_horario_local():
    dados = PartidaCreate(
        adversario="Tupi",
        data_hora="2026-11-28T19:00:00+00:00",
        mando="fora",
        competicao="amistoso",
    )

    assert dados.data_hora.tzinfo is None
