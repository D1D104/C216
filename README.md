# Gestão do Pouso Alegre FC

Projeto final de C216 - Sistemas Distribuídos (Inatel 2026.2)

## Objetivo

Sistema web pra comissão técnica do Pouso Alegre FC organizar o time na temporada. Dá pra cadastrar o elenco, agendar os jogos, montar a escalação, lançar o placar e ver as estatísticas do time.

## Video

[TVÍDEO PROJETO FINAL C216](https://youtu.be/Z6zqMjbVkwg)

## Funcionalidades

- Cadastro de jogadores (criar, editar, excluir e listar), com filtro por posição e status
- Cadastro de partidas, com filtro por situação e competição
- Escalação dos 11 titulares de cada partida
- Registro do resultado (a partida fica encerrada)
- Estatísticas: jogos, vitórias, empates, derrotas, gols, saldo e aproveitamento

Regras principais:

- a camisa não pode repetir no elenco
- o jogador precisa ter pelo menos 16 anos
- só uma partida por dia
- o resultado só pode ser lançado depois do horário do jogo
- a escalação tem que ter 11 jogadores, só um goleiro, e só entra quem está disponível
- jogador que já foi escalado não pode ser excluído, só mudar o status
- partida encerrada não pode mais ser alterada

## Tecnologias

- Backend: FastAPI, SQLAlchemy, Alembic, Poetry
- Banco: PostgreSQL
- Frontend: React com Vite
- Testes: Pytest, Vitest, Testing Library e Playwright
- Lint/formatação: Ruff e Biome
- Docker, Docker Compose, GitHub Actions e Makefile

## Estrutura

```
backend/
  src/app/
    api/routes/     -> rotas
    services/       -> regras de negócio
    repositories/   -> acesso ao banco
    schemas/        -> pydantic
    models/         -> tabelas
  alembic/          -> migrações
  tests/            -> testes unitários e de integração
frontend/
  src/api/          -> chamadas pra API
  src/pages/        -> telas (Elenco, Partidas, Estatísticas)
  src/components/   -> formulários e componentes
  e2e/              -> testes do Playwright
docker-compose.yml
Makefile
.env.example
```

## Pré-requisitos

- Docker e Docker Compose
- make
- Para rodar fora do Docker e os testes: Python 3.13, Poetry e Node 22

## Variáveis de ambiente

Copiar o `.env.example` para `.env` (o `make docker-up` já faz isso se não existir).

- `FRONTEND_PORT` e `BACKEND_PORT`: portas do frontend e da API
- `VITE_API_URL`: endereço da API que o frontend usa
- `CORS_ORIGINS`: origens liberadas no CORS
- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT`: dados do banco
- `DATABASE_URL`: conexão da API com o banco quando roda fora do Docker
- `TZ`: fuso horário (usado na regra do resultado)

## Como rodar

Com Docker:

```bash
make docker-up
```

Para parar: `make docker-down`

Sem Docker (só o banco no Docker):

```bash
make install
make db-up
make db-upgrade
make run
make frontend-dev
```

## Acesso

- Frontend: http://localhost:5173
- API: http://localhost:8000
- Documentação da API: http://localhost:8000/docs

## Migrações

```bash
make db-migration msg="nome da migracao"
make db-upgrade
```

No Docker a API já roda as migrações quando sobe.

## Testes

```bash
make test                 # backend e frontend
make playwright-install   # so na primeira vez
make test-e2e             # teste e2e com a API real
make test-all             # todos
make check                # testes, lint e formatação
```

O CI roda a cada push: backend (Ruff e Pytest), frontend (Biome, Vitest, build e Playwright) e um teste subindo os containers com o Compose.
