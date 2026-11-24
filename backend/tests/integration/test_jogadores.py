import pytest


def test_crud_completo_de_jogador(client, dados_jogador):
    criado = client.post("/jogadores", json=dados_jogador())
    assert criado.status_code == 201
    jogador_id = criado.json()["id"]

    assert client.get(f"/jogadores/{jogador_id}").json()["nome"] == "Jogador Teste"

    atualizado = client.put(
        f"/jogadores/{jogador_id}", json=dados_jogador(nome="Outro Nome")
    )
    assert atualizado.status_code == 200
    assert atualizado.json()["nome"] == "Outro Nome"

    assert client.delete(f"/jogadores/{jogador_id}").status_code == 204
    assert client.get(f"/jogadores/{jogador_id}").status_code == 404


def test_lista_ordenada_pela_camisa_e_com_filtros(client, dados_jogador):
    client.post("/jogadores", json=dados_jogador(numero_camisa=9, posicao="atacante"))
    client.post("/jogadores", json=dados_jogador(numero_camisa=1, posicao="goleiro"))
    client.post(
        "/jogadores",
        json=dados_jogador(numero_camisa=5, posicao="volante", status="lesionado"),
    )

    todos = client.get("/jogadores").json()
    assert [jogador["numero_camisa"] for jogador in todos] == [1, 5, 9]

    goleiros = client.get("/jogadores", params={"posicao": "goleiro"}).json()
    assert [jogador["numero_camisa"] for jogador in goleiros] == [1]

    lesionados = client.get("/jogadores", params={"status": "lesionado"}).json()
    assert [jogador["numero_camisa"] for jogador in lesionados] == [5]


def test_camisa_repetida_retorna_409(client, dados_jogador):
    client.post("/jogadores", json=dados_jogador())

    resposta = client.post("/jogadores", json=dados_jogador(nome="Outro"))

    assert resposta.status_code == 409
    assert "camisa 10" in resposta.json()["detail"]


def test_jogador_menor_de_16_retorna_422(client, dados_jogador):
    resposta = client.post(
        "/jogadores", json=dados_jogador(data_nascimento="2020-01-01")
    )

    assert resposta.status_code == 422


@pytest.mark.parametrize(
    "campo_invalido",
    [{"numero_camisa": 100}, {"numero_camisa": 0}, {"nome": " "}, {"posicao": "pivo"}],
)
def test_dados_invalidos_retornam_422(client, dados_jogador, campo_invalido):
    resposta = client.post("/jogadores", json=dados_jogador(**campo_invalido))

    assert resposta.status_code == 422


def test_jogador_inexistente_retorna_404(client, dados_jogador):
    assert client.get("/jogadores/999").status_code == 404
    assert client.put("/jogadores/999", json=dados_jogador()).status_code == 404
    assert client.delete("/jogadores/999").status_code == 404
