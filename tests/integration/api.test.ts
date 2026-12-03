import { describe, expect, it } from "vitest";
import * as cardRoute from "@/app/api/v1/cards/[slug]/route";
import * as cardsRoute from "@/app/api/v1/cards/route";
import * as clausesRoute from "@/app/api/v1/clauses/route";
import * as healthRoute from "@/app/api/v1/health/route";
import * as keywordCardsRoute from "@/app/api/v1/keywords/[slug]/cards/route";
import * as keywordsRoute from "@/app/api/v1/keywords/route";
import * as readyRoute from "@/app/api/v1/ready/route";
import * as searchRoute from "@/app/api/v1/search/route";
import * as standardEditionsRoute from "@/app/api/v1/standards/[id]/editions/route";
import * as standardRoute from "@/app/api/v1/standards/[id]/route";
import * as standardsRoute from "@/app/api/v1/standards/route";
import * as statsRoute from "@/app/api/v1/stats/route";
import * as updatesRoute from "@/app/api/v1/updates/route";
import { callRoute } from "./helpers";

describe("API /api/v1 (Route Handlers + BD real)", () => {
  it("GET /standards devuelve las normas con ediciones y conteo real", async () => {
    const { status, body, headers } = await callRoute(standardsRoute, "/api/v1/standards");
    expect(status).toBe(200);
    expect(headers.get("cache-control")).toContain("s-maxage=300");
    const data = body.data as { code: string; publishedCardCount: number; editions: unknown[] }[];
    expect(data.map((s) => s.code)).toEqual(["iso-9001", "iso-19011"]);
    expect(data[0]?.publishedCardCount).toBe(5); // 4 de 2015 + 1 de 2026 (el borrador no cuenta)
    expect(data[0]?.editions).toHaveLength(2);
  });

  it("GET /standards/{code} y /editions; 404 si no existe; 400 si el id es inválido", async () => {
    const one = await callRoute(standardRoute, "/api/v1/standards/iso-19011", { id: "iso-19011" });
    expect((one.body.data as { shortName: string }).shortName).toBe("ISO 19011");
    const editions = await callRoute(standardEditionsRoute, "/api/v1/standards/iso-9001/editions", {
      id: "iso-9001",
    });
    expect((editions.body.data as { year: number }[]).map((e) => e.year)).toEqual([2015, 2026]);
    const missing = await callRoute(standardRoute, "/api/v1/standards/x", {
      id: "00000000-0000-4000-8000-000000000000",
    });
    expect(missing.status).toBe(404);
    const invalid = await callRoute(standardRoute, "/api/v1/standards/x", { id: "iso-27001" });
    expect(invalid.status).toBe(400);
  });

  it("GET /cards excluye borradores y, por defecto, ediciones que no son base académica", async () => {
    const { body } = await callRoute(cardsRoute, "/api/v1/cards");
    const slugs = (body.data as { slug: string }[]).map((c) => c.slug);
    expect(slugs).not.toContain("riesgos-borrador");
    expect(slugs).not.toContain("riesgos-oportunidades-2026");
    expect(body.meta).toMatchObject({ page: 1, limit: 20, total: 5, totalPages: 1 });
  });

  it("GET /cards filtra por capítulo y palabra clave", async () => {
    const chapter = await callRoute(cardsRoute, "/api/v1/cards?chapter=8");
    expect((chapter.body.data as { slug: string }[]).map((c) => c.slug).sort()).toEqual([
      "identificacion-trazabilidad",
      "salidas-no-conformes",
    ]);
    const keyword = await callRoute(cardsRoute, "/api/v1/cards?keyword=trazabilidad");
    expect((keyword.body.data as { slug: string }[]).map((c) => c.slug)).toEqual(["identificacion-trazabilidad"]);
  });

  it("GET /cards/{slug} devuelve la ficha completa sin relaciones hacia borradores", async () => {
    const { status, body } = await callRoute(cardRoute, "/api/v1/cards/salidas-no-conformes", {
      slug: "salidas-no-conformes",
    });
    expect(status).toBe(200);
    const card = body.data as {
      clause: { number: string };
      evidence: string[];
      techniques: unknown[];
      sources: { accessedAt: string }[];
      related: { slug: string }[];
    };
    expect(card.clause.number).toBe("8.7");
    expect(card.evidence).toHaveLength(2);
    expect(card.techniques).toHaveLength(1);
    expect(card.sources[0]?.accessedAt).toBe("2026-12-02");
    expect(card.related.map((r) => r.slug)).toEqual(["no-conformidad-accion-correctiva"]);
    expect(JSON.stringify(card)).not.toMatch(/validationStatus|reviewedBy|"id"/);
  });

  it("GET /cards/{slug} de un borrador responde 404", async () => {
    const { status, body } = await callRoute(cardRoute, "/api/v1/cards/riesgos-borrador", {
      slug: "riesgos-borrador",
    });
    expect(status).toBe(404);
    expect(body.error?.code).toBe("NOT_FOUND");
  });

  it("GET /clauses lista los numerales de la edición base ordenados", async () => {
    const { body } = await callRoute(clausesRoute, "/api/v1/clauses?standard=iso-9001");
    expect((body.data as { clauseNumber: string }[]).map((c) => c.clauseNumber)).toEqual([
      "6.1",
      "7.5.3",
      "8.5.2",
      "8.7",
      "10.2",
    ]);
  });

  it("GET /keywords y /keywords/{slug}/cards", async () => {
    const list = await callRoute(keywordsRoute, "/api/v1/keywords");
    const keywords = list.body.data as { slug: string; cardCount: number }[];
    expect(keywords.find((k) => k.slug === "no-conformidades")?.cardCount).toBe(2);
    const cards = await callRoute(keywordCardsRoute, "/api/v1/keywords/no-conformidades/cards", {
      slug: "no-conformidades",
    });
    expect(cards.body.meta).toMatchObject({ total: 2 });
    const missing = await callRoute(keywordCardsRoute, "/api/v1/keywords/no-existe/cards", {
      slug: "no-existe",
    });
    expect(missing.status).toBe(404);
  });

  it("GET /stats devuelve conteos reales", async () => {
    const { body } = await callRoute(statsRoute, "/api/v1/stats");
    expect(body.data).toMatchObject({ standards: 2, editions: 3, publishedCards: 6, indexedKeywords: 5 });
  });

  it("GET /updates devuelve solo actualizaciones verificadas", async () => {
    const { body } = await callRoute(updatesRoute, "/api/v1/updates");
    expect((body.data as { title: string }[]).map((u) => u.title)).toEqual(["Actualización verificada"]);
  });

  it("los errores de validación siguen el formato del prompt §18 con requestId", async () => {
    const { status, body, headers } = await callRoute(searchRoute, "/api/v1/search?q=x&limit=500");
    expect(status).toBe(400);
    expect(body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR", message: "Parámetros inválidos" } });
    expect(body.error?.requestId).toBe(headers.get("x-request-id"));
    expect(headers.get("cache-control")).toBe("no-store");
  });

  it("rechaza parámetros desconocidos", async () => {
    const { status } = await callRoute(cardsRoute, "/api/v1/cards?admin=1");
    expect(status).toBe(400);
  });

  it("GET /health y /ready", async () => {
    const health = await callRoute(healthRoute, "/api/v1/health");
    expect(health.body.data).toEqual({ status: "ok" });
    const ready = await callRoute(readyRoute, "/api/v1/ready");
    expect(ready.status).toBe(200);
    expect(ready.headers.get("cache-control")).toBe("no-store");
  });
});
