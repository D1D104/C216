from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enums import Competicao, Mando, StatusPartida
from app.models.jogador import Jogador


class Partida(Base):
    __tablename__ = "partidas"

    id: Mapped[int] = mapped_column(primary_key=True)
    adversario: Mapped[str] = mapped_column(String(80))
    data_hora: Mapped[datetime] = mapped_column(DateTime)
    mando: Mapped[Mando] = mapped_column(Enum(Mando, native_enum=False, length=10))
    competicao: Mapped[Competicao] = mapped_column(
        Enum(Competicao, native_enum=False, length=30)
    )
    gols_pro: Mapped[int | None]
    gols_contra: Mapped[int | None]
    status: Mapped[StatusPartida] = mapped_column(
        Enum(StatusPartida, native_enum=False, length=20),
        default=StatusPartida.agendada,
    )

    escalacao: Mapped[list["Escalacao"]] = relationship(
        back_populates="partida", cascade="all, delete-orphan"
    )


class Escalacao(Base):
    __tablename__ = "escalacoes"

    partida_id: Mapped[int] = mapped_column(
        ForeignKey("partidas.id", ondelete="CASCADE"), primary_key=True
    )
    jogador_id: Mapped[int] = mapped_column(
        ForeignKey("jogadores.id"), primary_key=True
    )

    partida: Mapped[Partida] = relationship(back_populates="escalacao")
    jogador: Mapped[Jogador] = relationship()
