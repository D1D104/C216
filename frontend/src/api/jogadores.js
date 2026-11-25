import { requisicao } from "./client.js";

export function listarJogadores(filtros = {}) {
  return requisicao("/jogadores", { params: filtros });
}

export function criarJogador(dados) {
  return requisicao("/jogadores", { method: "POST", body: dados });
}

export function atualizarJogador(id, dados) {
  return requisicao(`/jogadores/${id}`, { method: "PUT", body: dados });
}

export function excluirJogador(id) {
  return requisicao(`/jogadores/${id}`, { method: "DELETE" });
}
