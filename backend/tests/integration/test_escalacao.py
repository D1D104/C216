def criar_titulares(client, dados_jogador):
    posicoes = ["goleiro"] + ["zagueiro"] * 4 + ["meia"] * 4 + ["atacante"] * 2
    return [
        client.post(
            "/jogadores",
            json=dados_jogador(
                nome=f"Jogador {numero}", numero_camisa=numero, posicao=posicao
            ),
        ).json()["id"]
        for numero, posicao in enumerate(posicoes, start=1)
    ]


def test_definir_e_consultar_escalacao(client, dados_jogador, dados_partida):
    ids = criar_titulares(client, dados_jogador)
    partida = client.post("/partidas", json=dados_partida()).json()

    assert client.get(f"/partidas/{partida['id']}/escalacao").json()["jogadores"] == []

    resposta = client.put(
        f"/partidas/{partida['id']}/escalacao", json={"jogador_ids": ids}
    )
    assert resposta.status_code == 200

    escalacao = client.get(f"/partidas/{partida['id']}/escalacao").json()
    assert len(escalacao["jogadores"]) == 11


def test_escalacao_incompleta_retorna_422(client, dados_jogador, dados_partida):
    ids = criar_titulares(client, dados_jogador)
    partida = client.post("/partidas", json=dados_partida()).json()

    resposta = client.put(
        f"/partidas/{partida['id']}/escalacao", json={"jogador_ids": ids[:5]}
    )

    assert resposta.status_code == 422
    assert "11" in resposta.json()["detail"]


def test_excluir_jogador_escalado_retorna_409(client, dados_jogador, dados_partida):
    ids = criar_titulares(client, dados_jogador)
    partida = client.post("/partidas", json=dados_partida()).json()
    client.put(f"/partidas/{partida['id']}/escalacao", json={"jogador_ids": ids})

    assert client.delete(f"/jogadores/{ids[0]}").status_code == 409


def test_excluir_partida_remove_a_escalacao(client, dados_jogador, dados_partida):
    ids = criar_titulares(client, dados_jogador)
    partida = client.post("/partidas", json=dados_partida()).json()
    client.put(f"/partidas/{partida['id']}/escalacao", json={"jogador_ids": ids})

    assert client.delete(f"/partidas/{partida['id']}").status_code == 204
    assert client.delete(f"/jogadores/{ids[0]}").status_code == 204


def test_escalacao_de_partida_inexistente_retorna_404(client):
    assert client.get("/partidas/999/escalacao").status_code == 404
