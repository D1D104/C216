from datetime import date
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.models.enums import Posicao, StatusJogador

Nome = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=2, max_length=80)
]
NumeroCamisa = Annotated[int, Field(ge=1, le=99)]


class JogadorCreate(BaseModel):
    nome: Nome
    posicao: Posicao
    numero_camisa: NumeroCamisa
    data_nascimento: date
    status: StatusJogador = StatusJogador.disponivel


class JogadorUpdate(JogadorCreate):
    pass


class JogadorRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nome: str
    posicao: Posicao
    numero_camisa: int
    data_nascimento: date
    status: StatusJogador
