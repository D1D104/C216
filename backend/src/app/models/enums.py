from enum import StrEnum


class Posicao(StrEnum):
    goleiro = "goleiro"
    zagueiro = "zagueiro"
    lateral = "lateral"
    volante = "volante"
    meia = "meia"
    atacante = "atacante"


class StatusJogador(StrEnum):
    disponivel = "disponivel"
    lesionado = "lesionado"
    suspenso = "suspenso"


class Mando(StrEnum):
    casa = "casa"
    fora = "fora"


class Competicao(StrEnum):
    campeonato_mineiro = "campeonato_mineiro"
    serie_d = "serie_d"
    copa_do_brasil = "copa_do_brasil"
    amistoso = "amistoso"


class StatusPartida(StrEnum):
    agendada = "agendada"
    encerrada = "encerrada"
