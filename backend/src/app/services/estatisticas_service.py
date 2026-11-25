from app.models.enums import Competicao, StatusPartida
from app.repositories.partida_repository import PartidaRepository
from app.schemas.estatisticas import EstatisticasRead

PONTOS_VITORIA = 3
PONTOS_EMPATE = 1


class EstatisticasService:
    def __init__(self, repository: PartidaRepository) -> None:
        self._repository = repository

    def calcular(self, competicao: Competicao | None = None) -> EstatisticasRead:
        partidas = self._repository.listar(
            status=StatusPartida.encerrada, competicao=competicao
        )
        placares = [(p.gols_pro or 0, p.gols_contra or 0) for p in partidas]

        vitorias = sum(1 for pro, contra in placares if pro > contra)
        empates = sum(1 for pro, contra in placares if pro == contra)
        jogos = len(placares)
        gols_pro = sum(pro for pro, _ in placares)
        gols_contra = sum(contra for _, contra in placares)

        pontos = vitorias * PONTOS_VITORIA + empates * PONTOS_EMPATE
        aproveitamento = pontos / (jogos * PONTOS_VITORIA) * 100 if jogos else 0.0

        return EstatisticasRead(
            jogos=jogos,
            vitorias=vitorias,
            empates=empates,
            derrotas=jogos - vitorias - empates,
            gols_pro=gols_pro,
            gols_contra=gols_contra,
            saldo_gols=gols_pro - gols_contra,
            aproveitamento=round(aproveitamento, 1),
        )
