export const NOME_DO_TIME = "Pouso Alegre FC";

export const POSICOES = {
  goleiro: "Goleiro",
  zagueiro: "Zagueiro",
  lateral: "Lateral",
  volante: "Volante",
  meia: "Meia",
  atacante: "Atacante",
};

export const STATUS_JOGADOR = {
  disponivel: "Disponível",
  lesionado: "Lesionado",
  suspenso: "Suspenso",
};

export const COMPETICOES = {
  campeonato_mineiro: "Campeonato Mineiro",
  serie_d: "Série D",
  copa_do_brasil: "Copa do Brasil",
  amistoso: "Amistoso",
};

export const MANDOS = {
  casa: "Em casa",
  fora: "Fora de casa",
};

export function calcularIdade(nascimento, hoje = new Date()) {
  const [ano, mes, dia] = nascimento.split("-").map(Number);
  const fezAniversario =
    hoje.getMonth() + 1 > mes || (hoje.getMonth() + 1 === mes && hoje.getDate() >= dia);
  return hoje.getFullYear() - ano - (fezAniversario ? 0 : 1);
}

export function formatarDataHora(valor) {
  const [data, hora] = valor.split("T");
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano} às ${hora.slice(0, 5)}`;
}

export function paraCampoDataHora(valor) {
  return valor.slice(0, 16);
}

export function textoDoConfronto(partida) {
  const emCasa = partida.mando === "casa";
  const mandante = emCasa ? NOME_DO_TIME : partida.adversario;
  const visitante = emCasa ? partida.adversario : NOME_DO_TIME;
  if (partida.status !== "encerrada") {
    return `${mandante} x ${visitante}`;
  }
  const golsMandante = emCasa ? partida.gols_pro : partida.gols_contra;
  const golsVisitante = emCasa ? partida.gols_contra : partida.gols_pro;
  return `${mandante} ${golsMandante} x ${golsVisitante} ${visitante}`;
}

export function resultadoDaPartida(partida) {
  if (partida.status !== "encerrada") {
    return null;
  }
  if (partida.gols_pro > partida.gols_contra) {
    return "vitória";
  }
  if (partida.gols_pro < partida.gols_contra) {
    return "derrota";
  }
  return "empate";
}
