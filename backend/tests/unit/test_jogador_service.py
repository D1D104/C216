from datetime import date

import pytest

from app.schemas.jogadores import JogadorCreate, JogadorUpdate
from app.services.exceptions import (
    ConflitoError,
    NaoEncontradoError,
    RegraDeNegocioError,
)
from app.services.jogador_service import calcular_idade


def test_calcular_idade_considera_se_ja_fez_aniversario():
    hoje = date(2026, 11, 24)

    assert calcular_idade(date(2000, 11, 24), hoje) == 26
    assert calcular_idade(date(2000, 11, 25), hoje) == 25


def test_criar_jogador(jogador_service, dados_jogador):
    jogador = jogador_service.criar(JogadorCreate(**dados_jogador()))

    assert jogador.id is not None
    assert jogador.numero_camisa == 10


def test_nao_permite_camisa_repetida(jogador_service, dados_jogador):
    jogador_service.criar(JogadorCreate(**dados_jogador(nome="Fulano")))

    with pytest.raises(ConflitoError, match="Fulano"):
        jogador_service.criar(JogadorCreate(**dados_jogador(nome="Ciclano")))


def test_nao_permite_jogador_com_menos_de_16_anos(jogador_service, dados_jogador):
    dados = JogadorCreate(**dados_jogador(data_nascimento="2010-11-25"))

    with pytest.raises(RegraDeNegocioError):
        jogador_service.criar(dados)


def test_aceita_jogador_que_faz_16_anos_hoje(jogador_service, dados_jogador):
    dados = JogadorCreate(**dados_jogador(data_nascimento="2010-11-24"))

    assert jogador_service.criar(dados).id is not None


def test_atualizar_mantendo_a_propria_camisa(jogador_service, dados_jogador):
    jogador = jogador_service.criar(JogadorCreate(**dados_jogador()))

    atualizado = jogador_service.atualizar(
        jogador.id, JogadorUpdate(**dados_jogador(status="lesionado"))
    )

    assert atualizado.status == "lesionado"


def test_atualizar_para_camisa_de_outro_jogador(jogador_service, dados_jogador):
    jogador_service.criar(JogadorCreate(**dados_jogador(numero_camisa=9)))
    jogador = jogador_service.criar(JogadorCreate(**dados_jogador(numero_camisa=7)))

    with pytest.raises(ConflitoError):
        jogador_service.atualizar(
            jogador.id, JogadorUpdate(**dados_jogador(numero_camisa=9))
        )


def test_obter_jogador_inexistente(jogador_service):
    with pytest.raises(NaoEncontradoError):
        jogador_service.obter(999)
