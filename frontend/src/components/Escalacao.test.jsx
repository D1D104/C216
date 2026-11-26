import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listarJogadores } from "../api/jogadores.js";
import { definirEscalacao, obterEscalacao } from "../api/partidas.js";
import Escalacao from "./Escalacao.jsx";

vi.mock("../api/jogadores.js", () => ({ listarJogadores: vi.fn() }));
vi.mock("../api/partidas.js", () => ({
  obterEscalacao: vi.fn(),
  definirEscalacao: vi.fn(),
}));

const JOGADORES = [
  { id: 1, nome: "Gabriel", posicao: "goleiro", numero_camisa: 1 },
  { id: 2, nome: "Rafael", posicao: "zagueiro", numero_camisa: 4 },
  { id: 3, nome: "Caio", posicao: "atacante", numero_camisa: 9 },
];

const AGENDADA = { id: 7, status: "agendada" };

beforeEach(() => {
  vi.resetAllMocks();
});

describe("Escalacao", () => {
  it("marca os jogadores já escalados e conta os goleiros", async () => {
    obterEscalacao.mockResolvedValue({
      partida_id: 7,
      jogadores: [JOGADORES[0]],
    });
    listarJogadores.mockResolvedValue(JOGADORES);

    render(<Escalacao partida={AGENDADA} onSalva={vi.fn()} onErro={vi.fn()} />);

    expect(screen.getByText("Carregando escalação...")).toBeInTheDocument();
    expect(await screen.findByLabelText("1 · Gabriel (Goleiro)")).toBeChecked();
    expect(screen.getByLabelText("9 · Caio (Atacante)")).not.toBeChecked();
    expect(screen.getByText("1/11 selecionados · 1 goleiro(s)")).toBeInTheDocument();
    expect(listarJogadores).toHaveBeenCalledWith({ status: "disponivel" });
  });

  it("envia os selecionados e repassa o erro de regra da API", async () => {
    const usuario = userEvent.setup();
    const onErro = vi.fn();
    obterEscalacao.mockResolvedValue({ partida_id: 7, jogadores: [] });
    listarJogadores.mockResolvedValue(JOGADORES);
    definirEscalacao.mockRejectedValue(new Error("A escalação precisa ter 11 titulares"));

    render(<Escalacao partida={AGENDADA} onSalva={vi.fn()} onErro={onErro} />);
    await usuario.click(await screen.findByLabelText("1 · Gabriel (Goleiro)"));
    await usuario.click(screen.getByLabelText("9 · Caio (Atacante)"));
    expect(screen.getByText("2/11 selecionados · 1 goleiro(s)")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Salvar escalação" }));

    expect(definirEscalacao).toHaveBeenCalledWith(7, [1, 3]);
    expect(onErro).toHaveBeenCalledWith("A escalação precisa ter 11 titulares");
  });

  it("só mostra a lista quando a partida já foi encerrada", async () => {
    obterEscalacao.mockResolvedValue({
      partida_id: 7,
      jogadores: [JOGADORES[2]],
    });
    listarJogadores.mockResolvedValue(JOGADORES);

    render(
      <Escalacao partida={{ id: 7, status: "encerrada" }} onSalva={vi.fn()} onErro={vi.fn()} />,
    );

    expect(await screen.findByText("9 · Caio (Atacante)")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar escalação" })).not.toBeInTheDocument();
  });
});
