from collections.abc import Callable
from datetime import datetime

from app.models.enums import Competicao, StatusPartida
from app.models.partida import Partida
from app.repositories.partida_repository import PartidaRepository
from app.schemas.partidas import (
    PartidaCreate,
    PartidaRead,
    PartidaUpdate,
    ResultadoCreate,
)
from app.services.exceptions import (
    ConflitoError,
    NaoEncontradoError,
    RegraDeNegocioError,
)


class PartidaService:
    def __init__(
        self,
        repository: PartidaRepository,
        agora: Callable[[], datetime] = datetime.now,
    ) -> None:
        self._repository = repository
        self._agora = agora

    def listar(
        self,
        status: StatusPartida | None = None,
        competicao: Competicao | None = None,
    ) -> list[PartidaRead]:
        partidas = self._repository.listar(status=status, competicao=competicao)
        return [PartidaRead.model_validate(partida) for partida in partidas]

    def obter(self, partida_id: int) -> PartidaRead:
        return PartidaRead.model_validate(self._buscar(partida_id))

    def criar(self, dados: PartidaCreate) -> PartidaRead:
        self._validar_data(dados)
        partida = self._repository.criar(dados.model_dump())
        return PartidaRead.model_validate(partida)

    def atualizar(self, partida_id: int, dados: PartidaUpdate) -> PartidaRead:
        partida = self._buscar_agendada(partida_id)
        self._validar_data(dados, partida_id=partida_id)
        atualizada = self._repository.atualizar(partida, dados.model_dump())
        return PartidaRead.model_validate(atualizada)

    def excluir(self, partida_id: int) -> None:
        partida = self._buscar_agendada(partida_id)
        self._repository.excluir(partida)

    def registrar_resultado(
        self, partida_id: int, resultado: ResultadoCreate
    ) -> PartidaRead:
        partida = self._buscar_agendada(partida_id)
        if partida.data_hora > self._agora():
            raise RegraDeNegocioError(
                "O resultado só pode ser registrado depois do início da partida"
            )
        encerrada = self._repository.atualizar(
            partida,
            {**resultado.model_dump(), "status": StatusPartida.encerrada},
        )
        return PartidaRead.model_validate(encerrada)

    def _buscar(self, partida_id: int) -> Partida:
        partida = self._repository.obter(partida_id)
        if partida is None:
            raise NaoEncontradoError("Partida não encontrada")
        return partida

    def _buscar_agendada(self, partida_id: int) -> Partida:
        partida = self._buscar(partida_id)
        if partida.status == StatusPartida.encerrada:
            raise ConflitoError("A partida já foi encerrada e não pode ser alterada")
        return partida

    def _validar_data(
        self, dados: PartidaCreate, partida_id: int | None = None
    ) -> None:
        dia = dados.data_hora.date()
        if self._repository.existe_no_dia(dia, ignorar_id=partida_id):
            raise ConflitoError(
                f"Já existe uma partida marcada para {dia.strftime('%d/%m/%Y')}"
            )
