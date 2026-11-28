from app.models.enums import Posicao, StatusJogador, StatusPartida
from app.models.jogador import Jogador
from app.models.partida import Partida
from app.repositories.jogador_repository import JogadorRepository
from app.repositories.partida_repository import PartidaRepository
from app.schemas.escalacao import EscalacaoRead, EscalacaoUpdate
from app.schemas.jogadores import JogadorRead
from app.services.exceptions import (
    ConflitoError,
    NaoEncontradoError,
    RegraDeNegocioError,
)

TOTAL_TITULARES = 11
ORDEM_POSICOES = list(Posicao)


class EscalacaoService:
    def __init__(
        self,
        partida_repository: PartidaRepository,
        jogador_repository: JogadorRepository,
    ) -> None:
        self._partidas = partida_repository
        self._jogadores = jogador_repository

    def obter(self, partida_id: int) -> EscalacaoRead:
        return self._montar_resposta(self._buscar_partida(partida_id))

    def definir(self, partida_id: int, dados: EscalacaoUpdate) -> EscalacaoRead:
        partida = self._buscar_partida(partida_id)
        if partida.status == StatusPartida.encerrada:
            raise ConflitoError("A escalação de uma partida encerrada não pode mudar")

        ids = dados.jogador_ids
        if len(set(ids)) != len(ids):
            raise RegraDeNegocioError("Um jogador não pode ser escalado duas vezes")
        if len(ids) != TOTAL_TITULARES:
            raise RegraDeNegocioError(
                f"A escalação precisa ter {TOTAL_TITULARES} jogadores"
            )

        jogadores = self._jogadores.listar_por_ids(ids)
        if len(jogadores) != len(ids):
            encontrados = {jogador.id for jogador in jogadores}
            faltando = sorted(set(ids) - encontrados)
            raise RegraDeNegocioError(f"Jogadores inexistentes: {faltando}")

        indisponiveis = [
            jogador.nome
            for jogador in jogadores
            if jogador.status != StatusJogador.disponivel
        ]
        if indisponiveis:
            raise RegraDeNegocioError(
                f"Jogadores indisponíveis: {', '.join(sorted(indisponiveis))}"
            )

        goleiros = [j for j in jogadores if j.posicao == Posicao.goleiro]
        if len(goleiros) != 1:
            raise RegraDeNegocioError("A escalação precisa ter exatamente 1 goleiro")

        partida = self._partidas.definir_escalacao(partida, ids)
        return self._montar_resposta(partida)

    def _buscar_partida(self, partida_id: int) -> Partida:
        partida = self._partidas.obter(partida_id)
        if partida is None:
            raise NaoEncontradoError("Partida não encontrada")
        return partida

    def _montar_resposta(self, partida: Partida) -> EscalacaoRead:
        jogadores = sorted(
            (item.jogador for item in partida.escalacao), key=_ordem_em_campo
        )
        return EscalacaoRead(
            partida_id=partida.id,
            jogadores=[JogadorRead.model_validate(jogador) for jogador in jogadores],
        )


def _ordem_em_campo(jogador: Jogador) -> tuple[int, int]:
    return ORDEM_POSICOES.index(jogador.posicao), jogador.numero_camisa
