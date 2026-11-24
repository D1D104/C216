from typing import Annotated

from fastapi import APIRouter, Depends, Path, Response, status

from app.models.enums import Competicao, StatusPartida
from app.schemas.partidas import (
    PartidaCreate,
    PartidaRead,
    PartidaUpdate,
    ResultadoCreate,
)
from app.services.dependencies import get_partida_service
from app.services.partida_service import PartidaService

router = APIRouter(prefix="/partidas", tags=["partidas"])

Service = Annotated[PartidaService, Depends(get_partida_service)]
PartidaId = Annotated[int, Path(gt=0)]


@router.get("", response_model=list[PartidaRead])
def listar_partidas(
    service: Service,
    status: StatusPartida | None = None,
    competicao: Competicao | None = None,
) -> list[PartidaRead]:
    return service.listar(status=status, competicao=competicao)


@router.post("", response_model=PartidaRead, status_code=status.HTTP_201_CREATED)
def criar_partida(dados: PartidaCreate, service: Service) -> PartidaRead:
    return service.criar(dados)


@router.get("/{partida_id}", response_model=PartidaRead)
def obter_partida(partida_id: PartidaId, service: Service) -> PartidaRead:
    return service.obter(partida_id)


@router.put("/{partida_id}", response_model=PartidaRead)
def atualizar_partida(
    partida_id: PartidaId, dados: PartidaUpdate, service: Service
) -> PartidaRead:
    return service.atualizar(partida_id, dados)


@router.delete("/{partida_id}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_partida(partida_id: PartidaId, service: Service) -> Response:
    service.excluir(partida_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{partida_id}/resultado", response_model=PartidaRead)
def registrar_resultado(
    partida_id: PartidaId, resultado: ResultadoCreate, service: Service
) -> PartidaRead:
    return service.registrar_resultado(partida_id, resultado)
