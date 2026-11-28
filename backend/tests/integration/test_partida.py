from datetime import datetime, timedelta

import pytest


def test_crud_completo_de_partida(client, dados_partida):
    criada = client.post("/partidas", json=dados_partida())
    assert criada.status_code == 201
    partida = criada.json()
    assert partida["status"] == "agendada"
    assert partida["gols_pro"] is None

    atualizada = client.put(
        f"/partidas/{partida['id']}", json=dados_partida(adversario="Tupi")
    )
    assert atualizada.json()["adversario"] == "Tupi"

    assert client.delete(f"/partidas/{partida['id']}").status_code == 204
    assert client.get(f"/partidas/{partida['id']}").status_code == 404


def test_lista_em_ordem_de_data_e_com_filtros(client, dados_partida):
    client.post("/partidas", json=dados_partida(data_hora="2026-12-10T16:00"))
    client.post(
        "/partidas",
        json=dados_partida(data_hora="2026-12-01T16:00", competicao="amistoso"),
    )

    datas = [partida["data_hora"] for partida in client.get("/partidas").json()]
    assert datas == ["2026-12-01T16:00:00", "2026-12-10T16:00:00"]

    amistosos = client.get("/partidas", params={"competicao": "amistoso"}).json()
    assert len(amistosos) == 1


def test_registrar_resultado(client, dados_partida):
    ontem = (datetime.now() - timedelta(days=1)).isoformat(timespec="minutes")
    partida = client.post("/partidas", json=dados_partida(data_hora=ontem)).json()

    resposta = client.post(
        f"/partidas/{partida['id']}/resultado", json={"gols_pro": 3, "gols_contra": 1}
    )

    assert resposta.status_code == 200
    assert resposta.json()["status"] == "encerrada"
    encerradas = client.get("/partidas", params={"status": "encerrada"}).json()
    assert len(encerradas) == 1


def test_resultado_de_partida_futura_retorna_422(client, dados_partida):
    amanha = (datetime.now() + timedelta(days=1)).isoformat(timespec="minutes")
    partida = client.post("/partidas", json=dados_partida(data_hora=amanha)).json()

    resposta = client.post(
        f"/partidas/{partida['id']}/resultado", json={"gols_pro": 1, "gols_contra": 0}
    )

    assert resposta.status_code == 422


def test_duas_partidas_no_mesmo_dia_retorna_409(client, dados_partida):
    client.post("/partidas", json=dados_partida(data_hora="2026-12-05T10:00"))

    resposta = client.post(
        "/partidas", json=dados_partida(data_hora="2026-12-05T20:00")
    )

    assert resposta.status_code == 409


@pytest.mark.parametrize(
    "resultado", [{"gols_pro": -1, "gols_contra": 0}, {"gols_pro": 1}]
)
def test_resultado_invalido_retorna_422(client, dados_partida, resultado):
    partida = client.post("/partidas", json=dados_partida()).json()

    resposta = client.post(f"/partidas/{partida['id']}/resultado", json=resultado)

    assert resposta.status_code == 422
