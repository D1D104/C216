from pydantic import BaseModel

from app.schemas.jogadores import JogadorRead


class EscalacaoUpdate(BaseModel):
    jogador_ids: list[int]


class EscalacaoRead(BaseModel):
    partida_id: int
    jogadores: list[JogadorRead]
