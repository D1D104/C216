import { requisicao } from "./client.js";

export function listarPartidas(filtros = {}) {
  return requisicao("/partidas", { params: filtros });
}

export function criarPartida(dados) {
  return requisicao("/partidas", { method: "POST", body: dados });
}

export function atualizarPartida(id, dados) {
  return requisicao(`/partidas/${id}`, { method: "PUT", body: dados });
}

export function excluirPartida(id) {
  return requisicao(`/partidas/${id}`, { method: "DELETE" });
}

export function registrarResultado(id, placar) {
  return requisicao(`/partidas/${id}/resultado`, {
    method: "POST",
    body: placar,
  });
}

export function obterEscalacao(id) {
  return requisicao(`/partidas/${id}/escalacao`);
}

export function definirEscalacao(id, jogadorIds) {
  return requisicao(`/partidas/${id}/escalacao`, {
    method: "PUT",
    body: { jogador_ids: jogadorIds },
  });
}
