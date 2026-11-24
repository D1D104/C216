from datetime import date, datetime, time, timedelta
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.enums import Competicao, StatusPartida
from app.models.partida import Escalacao, Partida


class PartidaRepository:
    def __init__(self, session: Session) -> None:
        self._session = session

    def listar(
        self,
        status: StatusPartida | None = None,
        competicao: Competicao | None = None,
    ) -> list[Partida]:
        consulta = select(Partida).order_by(Partida.data_hora)
        if status is not None:
            consulta = consulta.where(Partida.status == status)
        if competicao is not None:
            consulta = consulta.where(Partida.competicao == competicao)
        return list(self._session.scalars(consulta))

    def obter(self, partida_id: int) -> Partida | None:
        return self._session.get(Partida, partida_id)

    def existe_no_dia(self, dia: date, ignorar_id: int | None = None) -> bool:
        inicio = datetime.combine(dia, time.min)
        fim = inicio + timedelta(days=1)
        consulta = select(Partida.id).where(
            Partida.data_hora >= inicio, Partida.data_hora < fim
        )
        if ignorar_id is not None:
            consulta = consulta.where(Partida.id != ignorar_id)
        return self._session.scalar(consulta.limit(1)) is not None

    def criar(self, dados: dict[str, Any]) -> Partida:
        partida = Partida(**dados)
        self._session.add(partida)
        self._session.commit()
        self._session.refresh(partida)
        return partida

    def atualizar(self, partida: Partida, dados: dict[str, Any]) -> Partida:
        for campo, valor in dados.items():
            setattr(partida, campo, valor)
        self._session.commit()
        self._session.refresh(partida)
        return partida

    def definir_escalacao(self, partida: Partida, jogador_ids: list[int]) -> Partida:
        partida.escalacao = [
            Escalacao(jogador_id=jogador_id) for jogador_id in jogador_ids
        ]
        self._session.commit()
        self._session.refresh(partida)
        return partida

    def excluir(self, partida: Partida) -> None:
        self._session.delete(partida)
        self._session.commit()
