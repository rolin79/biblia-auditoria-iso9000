// Protección para comandos destructivos de la BD (reset, migrate dev).
// Solo permite continuar si DIRECT_URL apunta a localhost y NODE_ENV no es "production".
import "dotenv/config";

const url = process.env.DIRECT_URL;
const fail = (message) => {
  console.error(`guard-local: ${message}`);
  process.exit(1);
};

if (process.env.NODE_ENV === "production") fail("NODE_ENV=production. Operación cancelada.");
if (!url) fail("falta DIRECT_URL en el entorno.");

let host;
try {
  host = new URL(url).hostname;
} catch {
  fail("DIRECT_URL no es una URL válida.");
}

if (!["127.0.0.1", "localhost", "::1", "[::1]"].includes(host)) {
  fail(`DIRECT_URL apunta a "${host}", no a localhost. Operación cancelada.`);
}

console.log(`guard-local: BD local (${host}). Se permite continuar.`);
