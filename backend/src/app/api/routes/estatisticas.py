from typing import Annotated

from fastapi import APIRouter, Depends

from app.models.enums import Competicao
from app.schemas.estatisticas import EstatisticasRead
from app.services.dependencies import get_estatisticas_service
from app.services.estatisticas_service import EstatisticasService

router = APIRouter(prefix="/estatisticas", tags=["estatisticas"])

Service = Annotated[EstatisticasService, Depends(get_estatisticas_service)]


@router.get("", response_model=EstatisticasRead)
def obter_estatisticas(
    service: Service, competicao: Competicao | None = None
) -> EstatisticasRead:
    return service.calcular(competicao=competicao)
