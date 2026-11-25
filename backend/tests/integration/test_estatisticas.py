def test_estatisticas_pela_api(client, dados_partida):
    partida = client.post("/partidas", json=dados_partida()).json()
    client.post(
        f"/partidas/{partida['id']}/resultado", json={"gols_pro": 4, "gols_contra": 2}
    )

    resposta = client.get("/estatisticas")

    assert resposta.status_code == 200
    assert resposta.json() == {
        "jogos": 1,
        "vitorias": 1,
        "empates": 0,
        "derrotas": 0,
        "gols_pro": 4,
        "gols_contra": 2,
        "saldo_gols": 2,
        "aproveitamento": 100.0,
    }


def test_competicao_invalida_retorna_422(client):
    resposta = client.get("/estatisticas", params={"competicao": "brasileirao"})

    assert resposta.status_code == 422
