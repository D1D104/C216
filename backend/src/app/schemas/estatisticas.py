from pydantic import BaseModel


class EstatisticasRead(BaseModel):
    jogos: int
    vitorias: int
    empates: int
    derrotas: int
    gols_pro: int
    gols_contra: int
    saldo_gols: int
    aproveitamento: float
