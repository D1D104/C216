import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, mensagemDeErro, requisicao } from "./client.js";

function respostaFalsa(status, corpo) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => corpo,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("mensagemDeErro", () => {
  it("usa o detail da API quando ele é um texto", () => {
    expect(mensagemDeErro(409, { detail: "Já existe um jogador com a camisa 10" })).toBe(
      "Já existe um jogador com a camisa 10",
    );
  });

  it("lista os campos inválidos quando o detail vem do Pydantic", () => {
    const corpo = {
      detail: [{ loc: ["body", "nome"] }, { loc: ["body", "numero_camisa"] }],
    };
    expect(mensagemDeErro(422, corpo)).toBe("Dados inválidos: verifique nome, numero_camisa.");
  });

  it("usa uma mensagem genérica quando não há detail", () => {
    expect(mensagemDeErro(500, null)).toBe("A API respondeu com erro 500.");
  });
});

describe("requisicao", () => {
  it("envia JSON e ignora filtros vazios", async () => {
    const fetchFalso = vi.fn().mockResolvedValue(respostaFalsa(201, { id: 1 }));
    vi.stubGlobal("fetch", fetchFalso);

    const corpo = await requisicao("/jogadores", {
      method: "POST",
      body: { nome: "Gabriel" },
      params: { posicao: "goleiro", status: "" },
    });

    expect(corpo).toEqual({ id: 1 });
    const [url, opcoes] = fetchFalso.mock.calls[0];
    expect(url).toBe("http://localhost:8000/jogadores?posicao=goleiro");
    expect(opcoes.method).toBe("POST");
    expect(opcoes.headers).toEqual({ "Content-Type": "application/json" });
    expect(opcoes.body).toBe(JSON.stringify({ nome: "Gabriel" }));
  });

  it("retorna null quando a resposta é 204", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respostaFalsa(204, null)));

    await expect(requisicao("/jogadores/1", { method: "DELETE" })).resolves.toBeNull();
  });

  it("lança ApiError com a mensagem e o status da API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(respostaFalsa(404, { detail: "Jogador não encontrado" })),
    );

    const erro = await requisicao("/jogadores/99").catch((falha) => falha);

    expect(erro).toBeInstanceOf(ApiError);
    expect(erro.status).toBe(404);
    expect(erro.message).toBe("Jogador não encontrado");
  });

  it("avisa quando não consegue conectar na API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(requisicao("/jogadores")).rejects.toThrow("Não foi possível conectar à API");
  });
});
