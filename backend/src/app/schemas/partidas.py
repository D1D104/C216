from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

from app.models.enums import Competicao, Mando, StatusPartida

Adversario = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=2, max_length=80)
]
Gols = Annotated[int, Field(ge=0, le=99)]


class PartidaCreate(BaseModel):
    adversario: Adversario
    data_hora: datetime
    mando: Mando
    competicao: Competicao

    @field_validator("data_hora")
    @classmethod
    def usar_horario_local(cls, valor: datetime) -> datetime:
        if valor.tzinfo is not None:
            valor = valor.astimezone().replace(tzinfo=None)
        return valor.replace(second=0, microsecond=0)


class PartidaUpdate(PartidaCreate):
    pass


class ResultadoCreate(BaseModel):
    gols_pro: Gols
    gols_contra: Gols


class PartidaRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    adversario: str
    data_hora: datetime
    mando: Mando
    competicao: Competicao
    gols_pro: int | None
    gols_contra: int | None
    status: StatusPartida
