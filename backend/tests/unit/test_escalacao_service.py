import pytest

from app.schemas.escalacao import EscalacaoUpdate
from app.schemas.partidas import PartidaCreate, ResultadoCreate
from app.services.exceptions import ConflitoError, RegraDeNegocioError


@pytest.fixture
def partida_id(partida_service, dados_partida) -> int:
    return partida_service.criar(PartidaCreate(**dados_partida())).id


def escalar(service, partida_id, ids):
    return service.definir(partida_id, EscalacaoUpdate(jogador_ids=ids))


def test_escalacao_valida_comeca_pelo_goleiro(escalacao_service, partida_id, elenco):
    escalacao = escalar(escalacao_service, partida_id, elenco["titulares"])

    assert len(escalacao.jogadores) == 11
    assert escalacao.jogadores[0].posicao == "goleiro"
    assert escalacao_service.obter(partida_id) == escalacao


def test_trocar_a_escalacao(escalacao_service, partida_id, elenco):
    titulares = elenco["titulares"]
    escalar(escalacao_service, partida_id, titulares)

    nova = [elenco["goleiro_reserva"][0], *titulares[1:]]
    escalacao = escalar(escalacao_service, partida_id, nova)

    assert escalacao.jogadores[0].numero_camisa == 12


def test_escalacao_precisa_de_11_jogadores(escalacao_service, partida_id, elenco):
    with pytest.raises(RegraDeNegocioError, match="11"):
        escalar(escalacao_service, partida_id, elenco["titulares"][:10])


def test_jogador_repetido(escalacao_service, partida_id, elenco):
    ids = [*elenco["titulares"][:10], elenco["titulares"][0]]

    with pytest.raises(RegraDeNegocioError, match="duas vezes"):
        escalar(escalacao_service, partida_id, ids)


def test_precisa_de_exatamente_um_goleiro(escalacao_service, partida_id, elenco):
    dois_goleiros = [*elenco["titulares"][:10], elenco["goleiro_reserva"][0]]
    sem_goleiro = [*elenco["titulares"][1:], elenco["meia_reserva"][0]]

    with pytest.raises(RegraDeNegocioError, match="1 goleiro"):
        escalar(escalacao_service, partida_id, dois_goleiros)
    with pytest.raises(RegraDeNegocioError, match="1 goleiro"):
        escalar(escalacao_service, partida_id, sem_goleiro)


def test_jogador_lesionado_nao_pode_ser_escalado(escalacao_service, partida_id, elenco):
    ids = [*elenco["titulares"][:10], elenco["lesionado"][0]]

    with pytest.raises(RegraDeNegocioError, match="indisponíveis"):
        escalar(escalacao_service, partida_id, ids)


def test_jogador_inexistente(escalacao_service, partida_id, elenco):
    ids = [*elenco["titulares"][:10], 999]

    with pytest.raises(RegraDeNegocioError, match="999"):
        escalar(escalacao_service, partida_id, ids)


def test_partida_encerrada_nao_muda_escalacao(
    escalacao_service, partida_service, partida_id, elenco
):
    partida_service.registrar_resultado(
        partida_id, ResultadoCreate(gols_pro=1, gols_contra=0)
    )

    with pytest.raises(ConflitoError):
        escalar(escalacao_service, partida_id, elenco["titulares"])


def test_jogador_escalado_nao_pode_ser_excluido(
    escalacao_service, jogador_service, partida_id, elenco
):
    escalar(escalacao_service, partida_id, elenco["titulares"])

    with pytest.raises(ConflitoError):
        jogador_service.excluir(elenco["titulares"][0])
    jogador_service.excluir(elenco["lesionado"][0])
