from collections.abc import Callable
from datetime import date, datetime

from app.models.enums import Posicao, StatusJogador
from app.models.jogador import Jogador
from app.repositories.jogador_repository import JogadorRepository
from app.schemas.jogadores import JogadorCreate, JogadorRead, JogadorUpdate
from app.services.exceptions import (
    ConflitoError,
    NaoEncontradoError,
    RegraDeNegocioError,
)

IDADE_MINIMA = 16


def calcular_idade(nascimento: date, hoje: date) -> int:
    fez_aniversario = (hoje.month, hoje.day) >= (nascimento.month, nascimento.day)
    return hoje.year - nascimento.year - (0 if fez_aniversario else 1)


class JogadorService:
    def __init__(
        self,
        repository: JogadorRepository,
        agora: Callable[[], datetime] = datetime.now,
    ) -> None:
        self._repository = repository
        self._agora = agora

    def listar(
        self,
        posicao: Posicao | None = None,
        status: StatusJogador | None = None,
    ) -> list[JogadorRead]:
        jogadores = self._repository.listar(posicao=posicao, status=status)
        return [JogadorRead.model_validate(jogador) for jogador in jogadores]

    def obter(self, jogador_id: int) -> JogadorRead:
        return JogadorRead.model_validate(self._buscar(jogador_id))

    def criar(self, dados: JogadorCreate) -> JogadorRead:
        self._validar(dados)
        jogador = self._repository.criar(dados.model_dump())
        return JogadorRead.model_validate(jogador)

    def atualizar(self, jogador_id: int, dados: JogadorUpdate) -> JogadorRead:
        jogador = self._buscar(jogador_id)
        self._validar(dados, jogador_id=jogador_id)
        atualizado = self._repository.atualizar(jogador, dados.model_dump())
        return JogadorRead.model_validate(atualizado)

    def excluir(self, jogador_id: int) -> None:
        jogador = self._buscar(jogador_id)
        if self._repository.possui_escalacao(jogador_id):
            raise ConflitoError(
                "Jogador já escalado em partidas não pode ser excluído; "
                "altere o status dele"
            )
        self._repository.excluir(jogador)

    def _buscar(self, jogador_id: int) -> Jogador:
        jogador = self._repository.obter(jogador_id)
        if jogador is None:
            raise NaoEncontradoError("Jogador não encontrado")
        return jogador

    def _validar(self, dados: JogadorCreate, jogador_id: int | None = None) -> None:
        idade = calcular_idade(dados.data_nascimento, self._agora().date())
        if idade < IDADE_MINIMA:
            raise RegraDeNegocioError(
                f"O jogador precisa ter pelo menos {IDADE_MINIMA} anos"
            )

        dono_do_numero = self._repository.obter_por_numero(dados.numero_camisa)
        if dono_do_numero is not None and dono_do_numero.id != jogador_id:
            raise ConflitoError(
                f"A camisa {dados.numero_camisa} já é de {dono_do_numero.nome}"
            )
