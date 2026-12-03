#!/usr/bin/env node
/**
 * `pnpm dev:fixtures`: levanta `next dev` contra la BD de pruebas `hea_iso_test`
 * (datos ficticios de tests/integration/fixtures.sql), para revisar la UI antes de que
 * exista contenido real. Nunca se usa en producción: solo acepta localhost.
 * La BD de pruebas la crea `pnpm test:integration`.
 */
import "dotenv/config";
import { spawn } from "node:child_process";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

if (process.env.NODE_ENV === "production") {
  console.error("dev:fixtures no se ejecuta con NODE_ENV=production.");
  process.exit(1);
}

const raw = process.env.DATABASE_URL;
if (!raw) {
  console.error("Falta DATABASE_URL en .env.");
  process.exit(1);
}

const url = new URL(raw);
if (!LOCAL_HOSTS.has(url.hostname)) {
  console.error(`dev:fixtures solo funciona contra localhost (recibido: ${url.hostname}).`);
  process.exit(1);
}
url.pathname = "/hea_iso_test";

// `--start` sirve el build de producción (`pnpm build` antes) en lugar de `next dev`.
const mode = process.argv.includes("--start") ? "start" : "dev";
const port = process.env.PORT ?? (mode === "start" ? "3101" : "3100");
console.log(`[dev:fixtures] next ${mode} con DATOS DE PRUEBA (hea_iso_test) en http://localhost:${port}`);

const child = spawn("pnpm", ["exec", "next", mode, "-p", port], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, DATABASE_URL: url.toString() },
});
child.on("exit", (code) => process.exit(code ?? 0));
