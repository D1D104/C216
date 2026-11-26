import { expect, test } from "@playwright/test";

const apiURL = process.env.E2E_API_URL ?? "http://127.0.0.1:8001";

const POSICOES_DO_TIME = [
  "goleiro",
  "zagueiro",
  "zagueiro",
  "lateral",
  "lateral",
  "volante",
  "volante",
  "meia",
  "meia",
  "atacante",
  "atacante",
];

test("gerencia o elenco pela tela e mantém os dados depois de recarregar", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Elenco" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await page.getByLabel("Nome").fill("Gabriel Souza");
  await page.getByLabel("Camisa").fill("1");
  await page.getByLabel("Posição", { exact: true }).selectOption("goleiro");
  await page.getByLabel("Nascimento").fill("1998-03-10");
  await page.getByRole("button", { name: "Cadastrar jogador" }).click();
  await expect(page.getByRole("status")).toHaveText("Gabriel Souza entrou para o elenco.");
  await expect(page.getByRole("row", { name: /Gabriel Souza/ })).toContainText("Disponível");

  await page.getByLabel("Nome").fill("Outro Goleiro");
  await page.getByLabel("Camisa").fill("1");
  await page.getByLabel("Nascimento").fill("2000-01-01");
  await page.getByRole("button", { name: "Cadastrar jogador" }).click();
  await expect(page.getByRole("alert")).toHaveText("A camisa 1 já é de Gabriel Souza");

  await page.getByRole("button", { name: "Editar Gabriel Souza" }).click();
  await page.getByLabel("Status", { exact: true }).selectOption("lesionado");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByRole("status")).toHaveText("Gabriel Souza foi atualizado.");

  await expect(page.getByRole("row", { name: /Gabriel Souza/ })).toContainText("Lesionado");
  const salvos = await (await request.get(`${apiURL}/jogadores`)).json();
  expect(salvos).toContainEqual(
    expect.objectContaining({
      nome: "Gabriel Souza",
      numero_camisa: 1,
      status: "lesionado",
    }),
  );

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Excluir Gabriel Souza" }).click();
  await expect(page.getByRole("status")).toHaveText("Gabriel Souza foi excluído.");
  await page.reload();
  await expect(page.getByText("Nenhum jogador encontrado.")).toBeVisible();
});

test("agenda uma partida, escala o time, registra o resultado e atualiza as estatísticas", async ({
  page,
  request,
}) => {
  for (const [indice, posicao] of POSICOES_DO_TIME.entries()) {
    const resposta = await request.post(`${apiURL}/jogadores`, {
      data: {
        nome: `Titular ${indice + 20}`,
        posicao,
        numero_camisa: indice + 20,
        data_nascimento: "2000-05-20",
        status: "disponivel",
      },
    });
    expect(resposta.status()).toBe(201);
  }

  await page.goto("/");
  await page.getByRole("button", { name: "Partidas" }).click();
  await page.getByLabel("Adversário").fill("Tupi");
  await page.getByLabel("Data e hora").fill("2026-01-10T16:00");
  await page.getByLabel("Competição", { exact: true }).selectOption("campeonato_mineiro");
  await page.getByRole("button", { name: "Agendar partida" }).click();
  await expect(page.getByRole("status")).toHaveText("Partida contra Tupi agendada.");

  const partida = page.getByRole("listitem").filter({ hasText: "Tupi" });
  await expect(partida).toContainText("10/01/2026 às 16:00");

  await partida.getByRole("button", { name: "Escalação", exact: true }).click();
  await expect(partida.getByText("0/11 selecionados · 0 goleiro(s)")).toBeVisible();
  for (const indice of POSICOES_DO_TIME.keys()) {
    await partida.getByLabel(new RegExp(`· Titular ${indice + 20} `)).check();
  }
  await expect(partida.getByText("11/11 selecionados · 1 goleiro(s)")).toBeVisible();
  await partida.getByRole("button", { name: "Salvar escalação" }).click();
  await expect(page.getByRole("status")).toHaveText("Escalação salva.");

  await partida.getByRole("button", { name: "Resultado", exact: true }).click();
  await partida.getByLabel("Gols do Pouso Alegre").fill("2");
  await partida.getByLabel("Gols do adversário").fill("1");
  await partida.getByRole("button", { name: "Registrar resultado" }).click();
  await expect(page.getByRole("status")).toHaveText("Resultado contra Tupi registrado.");
  await expect(partida.getByRole("heading")).toHaveText("Pouso Alegre FC 2 x 1 Tupi");
  await expect(partida).toContainText("vitória");

  await page.getByRole("button", { name: "Estatísticas" }).click();
  await expect(page.getByTestId("aproveitamento")).toHaveText("100%");

  await page.reload();
  await page.getByRole("button", { name: "Partidas" }).click();
  await partida.getByRole("button", { name: "Ver escalação" }).click();
  await expect(partida.getByRole("listitem")).toHaveCount(11);
});
