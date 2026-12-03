import pg from "pg";

export const TEST_DB = "hea_iso_test";

export function withDatabase(url: string, database: string): string {
  const parsed = new URL(url);
  parsed.pathname = `/${database}`;
  return parsed.toString();
}

/** Cadena del rol de la app (solo lectura) apuntando a la BD de pruebas. */
export function testAppUrl(): string {
  return withDatabase(process.env.HEA_ORIGINAL_DATABASE_URL ?? "", TEST_DB);
}

/** Cadena del rol migrador apuntando a la BD de pruebas. */
export function testMigratorUrl(): string {
  return withDatabase(process.env.DIRECT_URL ?? "", TEST_DB);
}

export async function withClient<T>(url: string, fn: (client: pg.Client) => Promise<T>): Promise<T> {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.end();
  }
}

/** Llama a un Route Handler como lo haría Next.js. */
export async function callRoute<P extends Record<string, string>>(
  route: { GET: (request: Request, context: { params: Promise<P> }) => Promise<Response> },
  path: string,
  params: P = {} as P,
) {
  const response = await route.GET(new Request(`http://localhost${path}`), {
    params: Promise.resolve(params),
  });
  const body = (await response.json()) as Record<string, unknown> & {
    success: boolean;
    data?: unknown;
    meta?: Record<string, unknown>;
    error?: { code: string; message: string; requestId: string };
  };
  return { status: response.status, headers: response.headers, body };
}
