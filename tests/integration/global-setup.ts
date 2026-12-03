import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import "dotenv/config";
import pg from "pg";

/**
 * Prepara la BD de pruebas `hea_iso_test` en el contenedor local: la recrea, aplica las
 * migraciones reales con el rol migrador y carga datos de prueba. Solo funciona contra
 * localhost (misma protección que scripts/guard-local.mjs).
 */
export const TEST_DB = "hea_iso_test";

function withDatabase(url: string, database: string): string {
  const parsed = new URL(url);
  parsed.pathname = `/${database}`;
  return parsed.toString();
}

export default async function setup(): Promise<void> {
  const directUrl = process.env.DIRECT_URL;
  const appUrl = process.env.DATABASE_URL;
  if (!directUrl || !appUrl) throw new Error("Faltan DIRECT_URL o DATABASE_URL en .env");
  const host = new URL(directUrl).hostname;
  if (!["127.0.0.1", "localhost", "::1"].includes(host)) {
    throw new Error(`Las pruebas de integración solo corren contra localhost (DIRECT_URL → ${host})`);
  }

  const admin = new pg.Client({ connectionString: directUrl });
  await admin.connect();
  try {
    await admin.query(`DROP DATABASE IF EXISTS ${TEST_DB} WITH (FORCE)`);
    await admin.query(`CREATE DATABASE ${TEST_DB}`);
    await admin.query(`REVOKE ALL ON DATABASE ${TEST_DB} FROM PUBLIC`);
    await admin.query(`GRANT CONNECT ON DATABASE ${TEST_DB} TO hea_iso_app`);
  } finally {
    await admin.end();
  }

  const testDirectUrl = withDatabase(directUrl, TEST_DB);
  execSync("pnpm exec prisma migrate deploy", {
    env: { ...process.env, DIRECT_URL: testDirectUrl },
    stdio: "pipe",
  });

  const migrator = new pg.Client({ connectionString: testDirectUrl });
  await migrator.connect();
  try {
    // En una BD nueva el esquema public pertenece a pg_database_owner (el migrador):
    // se repite el endurecimiento de db-init para que las pruebas reflejen producción.
    await migrator.query("REVOKE CREATE ON SCHEMA public FROM PUBLIC");
    await migrator.query("GRANT USAGE ON SCHEMA public TO hea_iso_app");
    const fixtures = readFileSync(fileURLToPath(new URL("./fixtures.sql", import.meta.url)), "utf8");
    await migrator.query(fixtures);
  } finally {
    await migrator.end();
  }
}
