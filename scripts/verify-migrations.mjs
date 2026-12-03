// Verifica la procedencia de las migraciones aplicadas (DIRECT_URL): cada fila terminada de
// _prisma_migrations debe tener el checksum (sha256 de migration.sql) de ESTE árbol, y no puede
// haber migraciones aplicadas que este árbol no tenga. Prisma 7 no lo comprueba en
// `migrate deploy` ni en `migrate status`: sin esta verificación, una BD migrada desde la copia
// pública pasaría inadvertida. Sale con código 1 ante cualquier diferencia.
//   node scripts/verify-migrations.mjs            (antes y después de `prisma migrate deploy`)
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";

const dir = path.resolve("prisma/migrations");
const local = new Map(
  readdirSync(dir)
    .filter((name) => existsSync(path.join(dir, name, "migration.sql")))
    .map((name) => [name, createHash("sha256").update(readFileSync(path.join(dir, name, "migration.sql"))).digest("hex")]),
);

const client = new pg.Client({ connectionString: process.env.DIRECT_URL });
await client.connect();
let rows = [];
try {
  const exists = await client.query("select to_regclass('public._prisma_migrations') is not null as ok");
  if (exists.rows[0].ok) {
    rows = (await client.query(
      "select migration_name, checksum, finished_at, rolled_back_at from _prisma_migrations order by migration_name",
    )).rows;
  }
} finally {
  await client.end();
}

const problems = [];
for (const row of rows) {
  if (row.rolled_back_at) continue;
  if (!row.finished_at) problems.push(`${row.migration_name}: aplicada a medias (finished_at vacío)`);
  const expected = local.get(row.migration_name);
  if (!expected) problems.push(`${row.migration_name}: aplicada en la BD pero ausente en este árbol`);
  else if (expected !== row.checksum) problems.push(`${row.migration_name}: checksum distinto (otra procedencia)`);
}
const pending = [...local.keys()].filter((name) => !rows.some((row) => row.migration_name === name && !row.rolled_back_at));

console.log(`migraciones aplicadas: ${rows.length}; locales: ${local.size}; pendientes: ${pending.length ? pending.join(", ") : "ninguna"}`);
if (problems.length) {
  console.error("PROCEDENCIA INVÁLIDA:\n  - " + problems.join("\n  - "));
  process.exit(1);
}
console.log("procedencia: correcta (todas las migraciones aplicadas coinciden con este árbol)");
