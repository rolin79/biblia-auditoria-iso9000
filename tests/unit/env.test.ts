import { describe, expect, it } from "vitest";
import { parsePublicEnv, parseServerEnv } from "@/server/infrastructure/env";

const validServer = {
  NODE_ENV: "development",
  APP_URL: "http://localhost:3000",
  DATABASE_URL: "postgresql://hea_iso_app:x@127.0.0.1:5433/hea_iso_db?schema=public",
};

describe("parseServerEnv", () => {
  it("acepta una configuración mínima válida y aplica valores por defecto", () => {
    const env = parseServerEnv(validServer);
    expect(env.LOG_LEVEL).toBe("info");
    expect(env.TRUST_PROXY).toBe(false);
    expect(env.RATE_LIMIT_WINDOW_MS).toBe(60_000);
    expect(env.RATE_LIMIT_MAX_REQUESTS).toBe(120);
  });

  it("convierte TRUST_PROXY y los límites numéricos desde texto", () => {
    const env = parseServerEnv({
      ...validServer,
      TRUST_PROXY: "true",
      RATE_LIMIT_MAX_REQUESTS: "30",
    });
    expect(env.TRUST_PROXY).toBe(true);
    expect(env.RATE_LIMIT_MAX_REQUESTS).toBe(30);
  });

  it("falla si falta DATABASE_URL", () => {
    expect(() => parseServerEnv({ ...validServer, DATABASE_URL: undefined })).toThrow(
      /DATABASE_URL/,
    );
  });

  it("rechaza una DATABASE_URL que no sea de PostgreSQL", () => {
    expect(() =>
      parseServerEnv({ ...validServer, DATABASE_URL: "mysql://u:p@localhost/db" }),
    ).toThrow(/DATABASE_URL/);
  });

  it("rechaza TRUST_PROXY con un valor distinto de true/false", () => {
    expect(() => parseServerEnv({ ...validServer, TRUST_PROXY: "yes" })).toThrow(/TRUST_PROXY/);
  });
});

describe("parsePublicEnv", () => {
  it("acepta URLs públicas válidas", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_CORPORATE_URL: "https://henryestradaadvisory.com.co",
    });
    expect(env.NEXT_PUBLIC_CORPORATE_URL).toBe("https://henryestradaadvisory.com.co");
  });

  it("exige HTTPS para el enlace corporativo", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
        NEXT_PUBLIC_CORPORATE_URL: "http://henryestradaadvisory.com.co",
      }),
    ).toThrow(/NEXT_PUBLIC_CORPORATE_URL/);
  });
});
