const API_URL_PADRAO = "http://localhost:8000";

export const API_URL = (import.meta.env.VITE_API_URL || API_URL_PADRAO).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
  }
}

export function mensagemDeErro(status, corpo) {
  const detalhe = corpo?.detail;
  if (typeof detalhe === "string") {
    return detalhe;
  }
  if (Array.isArray(detalhe) && detalhe.length > 0) {
    const campos = detalhe.map((erro) => erro.loc?.at(-1)).filter(Boolean);
    return `Dados inválidos: verifique ${campos.join(", ")}.`;
  }
  return `A API respondeu com erro ${status}.`;
}

export async function requisicao(caminho, { method = "GET", body, params } = {}) {
  const url = new URL(`${API_URL}${caminho}`);
  for (const [chave, valor] of Object.entries(params ?? {})) {
    if (valor !== undefined && valor !== null && valor !== "") {
      url.searchParams.set(chave, valor);
    }
  }

  let resposta;
  try {
    resposta = await fetch(url.toString(), {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Não foi possível conectar à API. Verifique se o backend está rodando.", 0);
  }

  if (resposta.status === 204) {
    return null;
  }
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new ApiError(mensagemDeErro(resposta.status, corpo), resposta.status);
  }
  return corpo;
}
