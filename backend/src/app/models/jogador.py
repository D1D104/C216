from datetime import date

from sqlalchemy import Enum, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base
from app.models.enums import Posicao, StatusJogador


class Jogador(Base):
    __tablename__ = "jogadores"

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(80))
    posicao: Mapped[Posicao] = mapped_column(
        Enum(Posicao, native_enum=False, length=20)
    )
    numero_camisa: Mapped[int] = mapped_column(unique=True)
    data_nascimento: Mapped[date]
    status: Mapped[StatusJogador] = mapped_column(
        Enum(StatusJogador, native_enum=False, length=20),
        default=StatusJogador.disponivel,
    )
