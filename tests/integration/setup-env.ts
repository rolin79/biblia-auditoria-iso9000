import "dotenv/config";
import { afterAll } from "vitest";
import { TEST_DB, withDatabase } from "./helpers";

// Cada worker apunta la app (rol hea_iso_app) a la BD de pruebas antes de importar el código.
process.env.HEA_ORIGINAL_DATABASE_URL ??= process.env.DATABASE_URL;
process.env.DATABASE_URL = withDatabase(process.env.HEA_ORIGINAL_DATABASE_URL ?? "", TEST_DB);
process.env.LOG_LEVEL = "silent";

afterAll(async () => {
  const { getPrisma } = await import("@/server/infrastructure/prisma");
  await getPrisma().$disconnect();
});
