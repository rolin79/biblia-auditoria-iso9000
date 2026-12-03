// Configuración de la CLI de Prisma 7 (migraciones y seed).
// La CLI usa DIRECT_URL (rol hea_iso_migrator). La app en ejecución usa DATABASE_URL
// (rol hea_iso_app, solo lectura) a través de @prisma/adapter-pg. Ver ADR-0005.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DIRECT_URL"],
  },
});
