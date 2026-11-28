from fastapi import Request
from fastapi.responses import JSONResponse

from app.services.exceptions import ErroDeDominio


async def tratar_erro_de_dominio(_: Request, erro: ErroDeDominio) -> JSONResponse:
    return JSONResponse(status_code=erro.status_code, content={"detail": erro.mensagem})
