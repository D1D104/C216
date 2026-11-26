import { spawn, spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const backendDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../backend");
const databasePath = join(tmpdir(), "pafc-e2e.db").replaceAll("\\", "/");
const port = process.env.E2E_BACKEND_PORT ?? "8001";
const env = {
  ...process.env,
  DATABASE_URL: `sqlite:///${databasePath}`,
  CORS_ORIGINS: process.env.E2E_FRONTEND_ORIGIN ?? "http://127.0.0.1:5174",
};
const options = {
  cwd: backendDir,
  env,
  stdio: "inherit",
  shell: process.platform === "win32",
};

rmSync(databasePath, { force: true });

const migracao = spawnSync(
  "poetry",
  ["run", "python", "-m", "alembic", "upgrade", "head"],
  options,
);
if (migracao.status !== 0) {
  process.exit(migracao.status ?? 1);
}

const servidor = spawn(
  "poetry",
  [
    "run",
    "python",
    "-m",
    "uvicorn",
    "app.main:app",
    "--host",
    "127.0.0.1",
    "--port",
    port,
    "--app-dir",
    "src",
  ],
  options,
);

for (const sinal of ["SIGINT", "SIGTERM"]) {
  process.on(sinal, () => servidor.kill(sinal));
}
servidor.on("exit", (codigo) => {
  rmSync(databasePath, { force: true });
  process.exit(codigo ?? 0);
});
