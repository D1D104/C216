import { requisicao } from "./client.js";

export function obterEstatisticas(competicao = "") {
  return requisicao("/estatisticas", { params: { competicao } });
}
