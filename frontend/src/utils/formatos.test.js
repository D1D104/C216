import { describe, expect, it } from "vitest";
import {
  calcularIdade,
  formatarDataHora,
  paraCampoDataHora,
  resultadoDaPartida,
  textoDoConfronto,
} from "./formatos.js";

const partida = {
  adversario: "Tupi",
  mando: "casa",
  status: "encerrada",
  gols_pro: 2,
  gols_contra: 1,
};

describe("formatos", () => {
  it("calcula a idade considerando o aniversário", () => {
    const hoje = new Date(2026, 10, 24);

    expect(calcularIdade("2000-11-24", hoje)).toBe(26);
    expect(calcularIdade("2000-11-25", hoje)).toBe(25);
  });

  it("formata data e hora no padrão brasileiro", () => {
    expect(formatarDataHora("2026-11-28T16:00:00")).toBe("28/11/2026 às 16:00");
    expect(paraCampoDataHora("2026-11-28T16:00:00")).toBe("2026-11-28T16:00");
  });

  it("mostra o mandante primeiro no confronto", () => {
    expect(textoDoConfronto(partida)).toBe("Pouso Alegre FC 2 x 1 Tupi");
    expect(textoDoConfronto({ ...partida, mando: "fora" })).toBe("Tupi 1 x 2 Pouso Alegre FC");
    expect(textoDoConfronto({ ...partida, status: "agendada" })).toBe("Pouso Alegre FC x Tupi");
  });

  it("identifica vitória, empate e derrota", () => {
    expect(resultadoDaPartida(partida)).toBe("vitória");
    expect(resultadoDaPartida({ ...partida, gols_pro: 1 })).toBe("empate");
    expect(resultadoDaPartida({ ...partida, gols_pro: 0 })).toBe("derrota");
    expect(resultadoDaPartida({ ...partida, status: "agendada" })).toBeNull();
  });
});
