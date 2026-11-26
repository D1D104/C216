import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  atualizarJogador,
  criarJogador,
  excluirJogador,
  listarJogadores,
} from "../api/jogadores.js";
import Elenco from "./Elenco.jsx";

vi.mock("../api/jogadores.js", () => ({
  listarJogadores: vi.fn(),
  criarJogador: vi.fn(),
  atualizarJogador: vi.fn(),
  excluirJogador: vi.fn(),
}));

const GOLEIRO = {
  id: 1,
  nome: "Gabriel Souza",
  posicao: "goleiro",
  numero_camisa: 1,
  data_nascimento: "1998-03-10",
  status: "disponivel",
};

beforeEach(() => {
  vi.resetAllMocks();
});

async function preencherFormulario(usuario, { nome, camisa, nascimento }) {
  await usuario.type(screen.getByLabelText("Nome"), nome);
  await usuario.type(screen.getByLabelText("Camisa"), camisa);
  await usuario.type(screen.getByLabelText("Nascimento"), nascimento);
}

describe("Elenco", () => {
  it("mostra o carregamento e depois os jogadores da API", async () => {
    listarJogadores.mockResolvedValue([GOLEIRO]);

    render(<Elenco />);

    expect(screen.getByText("Carregando elenco...")).toBeInTheDocument();
    const linha = (await screen.findByText("Gabriel Souza")).closest("tr");
    expect(within(linha).getByText("Goleiro")).toBeInTheDocument();
    expect(within(linha).getByText("Disponível")).toBeInTheDocument();
  });

  it("avisa quando o elenco está vazio", async () => {
    listarJogadores.mockResolvedValue([]);

    render(<Elenco />);

    expect(await screen.findByText("Nenhum jogador encontrado.")).toBeInTheDocument();
  });

  it("cadastra um jogador e recarrega a lista", async () => {
    const usuario = userEvent.setup();
    const novo = {
      ...GOLEIRO,
      id: 2,
      nome: "Caio Lima",
      posicao: "atacante",
      numero_camisa: 9,
    };
    listarJogadores.mockResolvedValueOnce([]).mockResolvedValueOnce([novo]);
    criarJogador.mockResolvedValue(novo);

    render(<Elenco />);
    await screen.findByText("Nenhum jogador encontrado.");
    await preencherFormulario(usuario, {
      nome: "  Caio Lima ",
      camisa: "9",
      nascimento: "2001-07-15",
    });
    await usuario.selectOptions(screen.getByLabelText("Posição"), "atacante");
    await usuario.click(screen.getByRole("button", { name: "Cadastrar jogador" }));

    expect(criarJogador).toHaveBeenCalledWith({
      nome: "Caio Lima",
      posicao: "atacante",
      numero_camisa: 9,
      data_nascimento: "2001-07-15",
      status: "disponivel",
    });
    expect(await screen.findByRole("status")).toHaveTextContent("Caio Lima entrou para o elenco.");
    expect(screen.getByText("Caio Lima")).toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).toHaveValue("");
  });

  it("mostra o erro da API e mantém os dados no formulário", async () => {
    const usuario = userEvent.setup();
    listarJogadores.mockResolvedValue([GOLEIRO]);
    criarJogador.mockRejectedValue(new Error("Já existe um jogador com a camisa 1"));

    render(<Elenco />);
    await screen.findByText("Gabriel Souza");
    await preencherFormulario(usuario, {
      nome: "Outro Goleiro",
      camisa: "1",
      nascimento: "2000-01-01",
    });
    await usuario.click(screen.getByRole("button", { name: "Cadastrar jogador" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Já existe um jogador com a camisa 1",
    );
    expect(screen.getByLabelText("Nome")).toHaveValue("Outro Goleiro");
  });

  it("edita um jogador existente", async () => {
    const usuario = userEvent.setup();
    listarJogadores.mockResolvedValue([GOLEIRO]);
    atualizarJogador.mockResolvedValue({ ...GOLEIRO, status: "lesionado" });

    render(<Elenco />);
    await usuario.click(await screen.findByRole("button", { name: "Editar Gabriel Souza" }));
    expect(screen.getByRole("heading", { name: "Editar Gabriel Souza" })).toBeInTheDocument();
    await usuario.selectOptions(screen.getByLabelText("Status"), "lesionado");
    await usuario.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(atualizarJogador).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ status: "lesionado" }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Gabriel Souza foi atualizado.");
  });

  it("exclui um jogador depois da confirmação", async () => {
    const usuario = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    listarJogadores.mockResolvedValueOnce([GOLEIRO]).mockResolvedValueOnce([]);
    excluirJogador.mockResolvedValue(null);

    render(<Elenco />);
    await usuario.click(await screen.findByRole("button", { name: "Excluir Gabriel Souza" }));

    expect(window.confirm).toHaveBeenCalledWith("Excluir Gabriel Souza do elenco?");
    expect(excluirJogador).toHaveBeenCalledWith(1);
    expect(await screen.findByText("Nenhum jogador encontrado.")).toBeInTheDocument();
  });

  it("permite tentar de novo quando a API está fora do ar", async () => {
    const usuario = userEvent.setup();
    listarJogadores
      .mockRejectedValueOnce(new Error("Não foi possível conectar à API."))
      .mockResolvedValueOnce([GOLEIRO]);

    render(<Elenco />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível conectar à API.");
    await usuario.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByText("Gabriel Souza")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
