from typing import Annotated

from fastapi import APIRouter, Depends, Path, Response, status

from app.models.enums import Posicao, StatusJogador
from app.schemas.jogadores import JogadorCreate, JogadorRead, JogadorUpdate
from app.services.dependencies import get_jogador_service
from app.services.jogador_service import JogadorService

router = APIRouter(prefix="/jogadores", tags=["jogadores"])

Service = Annotated[JogadorService, Depends(get_jogador_service)]
JogadorId = Annotated[int, Path(gt=0)]


@router.get("", response_model=list[JogadorRead])
def listar_jogadores(
    service: Service,
    posicao: Posicao | None = None,
    status: StatusJogador | None = None,
) -> list[JogadorRead]:
    return service.listar(posicao=posicao, status=status)


@router.post("", response_model=JogadorRead, status_code=status.HTTP_201_CREATED)
def criar_jogador(dados: JogadorCreate, service: Service) -> JogadorRead:
    return service.criar(dados)


@router.get("/{jogador_id}", response_model=JogadorRead)
def obter_jogador(jogador_id: JogadorId, service: Service) -> JogadorRead:
    return service.obter(jogador_id)


@router.put("/{jogador_id}", response_model=JogadorRead)
def atualizar_jogador(
    jogador_id: JogadorId, dados: JogadorUpdate, service: Service
) -> JogadorRead:
    return service.atualizar(jogador_id, dados)


@router.delete("/{jogador_id}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_jogador(jogador_id: JogadorId, service: Service) -> Response:
    service.excluir(jogador_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
