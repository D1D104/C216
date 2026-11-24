class ErroDeDominio(Exception):
    status_code = 400

    def __init__(self, mensagem: str) -> None:
        super().__init__(mensagem)
        self.mensagem = mensagem


class NaoEncontradoError(ErroDeDominio):
    status_code = 404


class ConflitoError(ErroDeDominio):
    status_code = 409


class RegraDeNegocioError(ErroDeDominio):
    status_code = 422
