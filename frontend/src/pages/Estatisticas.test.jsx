import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { obterEstatisticas } from "../api/estatisticas.js";
import Estatisticas from "./Estatisticas.jsx";

vi.mock("../api/estatisticas.js", () => ({ obterEstatisticas: vi.fn() }));

const SEM_JOGOS = {
  jogos: 0,
  vitorias: 0,
  empates: 0,
  derrotas: 0,
  gols_pro: 0,
  gols_contra: 0,
  saldo_gols: 0,
  aproveitamento: 0,
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("Estatisticas", () => {
  it("mostra os números do time e o aproveitamento", async () => {
    obterEstatisticas.mockResolvedValue({
      ...SEM_JOGOS,
      jogos: 3,
      vitorias: 2,
      derrotas: 1,
      gols_pro: 5,
      gols_contra: 3,
      saldo_gols: 2,
      aproveitamento: 66.7,
    });

    render(<Estatisticas />);

    expect(screen.getByText("Carregando estatísticas...")).toBeInTheDocument();
    expect(await screen.findByTestId("aproveitamento")).toHaveTextContent("66.7%");
    expect(obterEstatisticas).toHaveBeenCalledWith("");
  });

  it("busca de novo ao filtrar por competição", async () => {
    const usuario = userEvent.setup();
    obterEstatisticas.mockResolvedValue(SEM_JOGOS);

    render(<Estatisticas />);
    await screen.findByText("Nenhuma partida encerrada ainda. Registre um resultado.");
    await usuario.selectOptions(screen.getByLabelText("Filtrar por competição"), "serie_d");

    expect(obterEstatisticas).toHaveBeenLastCalledWith("serie_d");
  });

  it("mostra o erro quando a API falha", async () => {
    obterEstatisticas.mockRejectedValue(new Error("A API respondeu com erro 500."));

    render(<Estatisticas />);

    expect(await screen.findByRole("alert")).toHaveTextContent("A API respondeu com erro 500.");
  });
});
