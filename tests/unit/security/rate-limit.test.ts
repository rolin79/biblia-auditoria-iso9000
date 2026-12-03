import { describe, expect, it } from "vitest";
import { clientKey, TokenBucketLimiter } from "@/server/security/rate-limit";

describe("TokenBucketLimiter", () => {
  it("permite hasta la capacidad y luego rechaza", () => {
    const limiter = new TokenBucketLimiter({ capacity: 3, windowMs: 60_000 });
    const now = 1_000_000;
    expect(limiter.take("a", now).allowed).toBe(true);
    expect(limiter.take("a", now).allowed).toBe(true);
    const third = limiter.take("a", now);
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);
    const fourth = limiter.take("a", now);
    expect(fourth.allowed).toBe(false);
    expect(fourth.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("recarga fichas con el paso del tiempo", () => {
    const limiter = new TokenBucketLimiter({ capacity: 2, windowMs: 2_000 });
    const t0 = 0;
    limiter.take("a", t0);
    limiter.take("a", t0);
    expect(limiter.take("a", t0).allowed).toBe(false);
    // 1 ficha por segundo (2 fichas / 2 s).
    expect(limiter.take("a", t0 + 1_000).allowed).toBe(true);
  });

  it("lleva cubetas independientes por cliente", () => {
    const limiter = new TokenBucketLimiter({ capacity: 1, windowMs: 60_000 });
    expect(limiter.take("a", 0).allowed).toBe(true);
    expect(limiter.take("b", 0).allowed).toBe(true);
    expect(limiter.take("a", 0).allowed).toBe(false);
  });

  it("limita la memoria descartando las cubetas más antiguas", () => {
    const limiter = new TokenBucketLimiter({ capacity: 1, windowMs: 60_000, maxKeys: 2 });
    limiter.take("a", 0);
    limiter.take("b", 1);
    limiter.take("c", 2);
    expect(limiter.size).toBeLessThanOrEqual(2);
  });
});

describe("clientKey", () => {
  const headers = (init: Record<string, string>) => new Headers(init);

  it("usa la IP más a la derecha de X-Forwarded-For solo con proxy de confianza", () => {
    const h = headers({ "x-forwarded-for": "6.6.6.6, 203.0.113.7" });
    expect(clientKey(h, true)).toBe("203.0.113.7");
  });

  it("ignora X-Forwarded-For sin proxy de confianza (no se puede falsificar)", () => {
    const h = headers({ "x-forwarded-for": "6.6.6.6" });
    expect(clientKey(h, false)).toBe("direct");
  });

  it("descarta valores que no parecen IP", () => {
    const h = headers({ "x-forwarded-for": "<script>" });
    expect(clientKey(h, true)).toBe("direct");
  });
});
