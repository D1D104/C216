from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.enums import Posicao, StatusJogador
from app.models.jogador import Jogador
from app.models.partida import Escalacao


class JogadorRepository:
    def __init__(self, session: Session) -> None:
        self._session = session

    def listar(
        self,
        posicao: Posicao | None = None,
        status: StatusJogador | None = None,
    ) -> list[Jogador]:
        consulta = select(Jogador).order_by(Jogador.numero_camisa)
        if posicao is not None:
            consulta = consulta.where(Jogador.posicao == posicao)
        if status is not None:
            consulta = consulta.where(Jogador.status == status)
        return list(self._session.scalars(consulta))

    def obter(self, jogador_id: int) -> Jogador | None:
        return self._session.get(Jogador, jogador_id)

    def obter_por_numero(self, numero_camisa: int) -> Jogador | None:
        consulta = select(Jogador).where(Jogador.numero_camisa == numero_camisa)
        return self._session.scalar(consulta)

    def listar_por_ids(self, ids: list[int]) -> list[Jogador]:
        consulta = select(Jogador).where(Jogador.id.in_(ids))
        return list(self._session.scalars(consulta))

    def possui_escalacao(self, jogador_id: int) -> bool:
        consulta = select(Escalacao.jogador_id).where(
            Escalacao.jogador_id == jogador_id
        )
        return self._session.scalar(consulta.limit(1)) is not None

    def criar(self, dados: dict[str, Any]) -> Jogador:
        jogador = Jogador(**dados)
        self._session.add(jogador)
        self._session.commit()
        self._session.refresh(jogador)
        return jogador

    def atualizar(self, jogador: Jogador, dados: dict[str, Any]) -> Jogador:
        for campo, valor in dados.items():
            setattr(jogador, campo, valor)
        self._session.commit()
        self._session.refresh(jogador)
        return jogador

    def excluir(self, jogador: Jogador) -> None:
        self._session.delete(jogador)
        self._session.commit()
