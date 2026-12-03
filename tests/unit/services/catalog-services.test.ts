import { describe, expect, it, vi } from "vitest";
import { AppError } from "@/server/domain/errors";
import type { CardRepository } from "@/server/repositories/card-repository";
import type { CatalogRepository } from "@/server/repositories/catalog-repository";
import {
  CardService,
  ClauseService,
  KeywordService,
  StandardService,
  StatsService,
  UpdateService,
} from "@/server/services/catalog-services";
import { pageMeta, toIsoDate, toSkip } from "@/server/services/mappers";
import { detailRow, summaryRow } from "./fixtures";

const edition = {
  id: "e1",
  standardId: "s1",
  editionYear: 2015,
  editionNumber: 5,
  versionLabel: "ISO 9001:2015",
  publicationDate: new Date("2015-09-15T00:00:00Z"),
  status: "superseded" as const,
  isAcademicBase: true,
  officialUrl: "https://www.iso.org/standard/62085.html",
  createdAt: new Date(),
  updatedAt: new Date(),
};

const standard = {
  id: "s1",
  code: "iso-9001",
  name: "Sistemas de gestión de la calidad",
  shortName: "ISO 9001",
  description: "Requisitos",
  normativeType: "requirement" as const,
  sortOrder: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
  editions: [edition],
};

function catalog(overrides: Partial<Record<keyof CatalogRepository, unknown>> = {}) {
  return {
    listStandards: vi.fn(async () => [standard]),
    findStandard: vi.fn(async (code: string) => (code === "iso-9001" ? standard : null)),
    publishedCountByStandard: vi.fn(async () => new Map([["iso-9001", 12]])),
    listClauses: vi.fn(async () => ({
      rows: [
        {
          clauseNumber: "8.7",
          title: "Salidas no conformes",
          chapter: 8,
          normativeType: "requirement",
          parent: { clauseNumber: "8" },
          edition: { editionYear: 2015, standard: { code: "iso-9001", sortOrder: 1 } },
        },
      ],
      total: 1,
    })),
    listIndexedKeywords: vi.fn(async () => [
      { slug: "trazabilidad", name: "Trazabilidad", domain: "9001", _count: { cards: 3 } },
    ]),
    findKeyword: vi.fn(async (slug: string) =>
      slug === "trazabilidad" ? { slug, name: "Trazabilidad", domain: "9001" } : null,
    ),
    stats: vi.fn(async () => ({ standards: 3, editions: 5, publishedCards: 12, indexedKeywords: 45 })),
    listNormativeUpdates: vi.fn(async () => [
      {
        title: "ISO 9001:2026 publicada",
        summary: "Resumen",
        publishedOn: new Date("2026-09-16T00:00:00Z"),
        transitionNote: null,
        edition: { versionLabel: "ISO 9001:2026", status: "current", standard: { code: "iso-9001", sortOrder: 1 } },
        source: { title: "ISO", organization: "ISO", url: "https://www.iso.org", accessedAt: new Date("2026-12-02T00:00:00Z") },
      },
    ]),
    ...overrides,
  } as unknown as CatalogRepository;
}

function cardRepo(): CardRepository {
  return {
    list: vi.fn(async () => ({ rows: [summaryRow()], total: 1 })),
    findBySlug: vi.fn(async (slug: string) => (slug === "salidas-no-conformes" ? detailRow() : null)),
    findSummariesByIds: vi.fn(),
  } as unknown as CardRepository;
}

describe("mappers", () => {
  it("pageMeta, toSkip y toIsoDate", () => {
    expect(pageMeta(2, 20, 41)).toEqual({ page: 2, limit: 20, total: 41, totalPages: 3 });
    expect(pageMeta(1, 20, 0).totalPages).toBe(0);
    expect(toSkip(3, 10)).toBe(20);
    expect(toIsoDate(new Date("2026-12-02T00:00:00Z"))).toBe("2026-12-02");
    expect(toIsoDate(null)).toBeNull();
  });
});

describe("CardService", () => {
  it("lista fichas como DTO sin datos internos", async () => {
    const service = new CardService(cardRepo());
    const result = await service.list({ page: 1, limit: 20 });
    expect(result.items[0]).toMatchObject({
      slug: "salidas-no-conformes",
      standard: { code: "iso-9001" },
      clause: { number: "8.7" },
      keywords: [{ slug: "no-conformidades" }],
    });
    expect(result.items[0]).not.toHaveProperty("validationStatus");
    expect(result.items[0]).not.toHaveProperty("id");
  });

  it("devuelve el detalle o NOT_FOUND", async () => {
    const service = new CardService(cardRepo());
    const card = await service.getBySlug("salidas-no-conformes");
    expect(card.evidence).toEqual(["Evidencia 1", "Evidencia 2"]);
    expect(card.sources[0]?.accessedAt).toBe("2026-12-02");
    expect(card.related[0]).toEqual({
      slug: "accion-correctiva",
      title: "Acción correctiva",
      clauseNumber: "10.2",
      relationshipType: "related",
    });
    await expect(service.getBySlug("no-existe")).rejects.toMatchObject({ code: "NOT_FOUND", status: 404 });
  });
});

describe("StandardService", () => {
  it("lista normas con ediciones y conteo de fichas publicadas", async () => {
    const [first] = await new StandardService(catalog()).list();
    expect(first).toMatchObject({ code: "iso-9001", publishedCardCount: 12 });
    expect(first?.editions[0]).toEqual({
      year: 2015,
      editionNumber: 5,
      label: "ISO 9001:2015",
      publicationDate: "2015-09-15",
      status: "superseded",
      isAcademicBase: true,
      officialUrl: "https://www.iso.org/standard/62085.html",
    });
  });

  it("obtiene una norma y sus ediciones; NOT_FOUND si no existe", async () => {
    const service = new StandardService(catalog());
    expect((await service.get("iso-9001")).shortName).toBe("ISO 9001");
    expect(await service.editions("iso-9001")).toHaveLength(1);
    await expect(service.get("iso-19011")).rejects.toBeInstanceOf(AppError);
  });
});

describe("ClauseService, KeywordService, StatsService y UpdateService", () => {
  it("mapea numerales con su numeral padre", async () => {
    const result = await new ClauseService(catalog()).list({ page: 1, limit: 20 });
    expect(result.items[0]).toEqual({
      standardCode: "iso-9001",
      editionYear: 2015,
      clauseNumber: "8.7",
      title: "Salidas no conformes",
      chapter: 8,
      normativeType: "requirement",
      parentClauseNumber: "8",
    });
  });

  it("lista palabras indexadas y sus fichas; NOT_FOUND si no existe", async () => {
    const service = new KeywordService(catalog(), new CardService(cardRepo()));
    expect(await service.listIndexed()).toEqual([
      { slug: "trazabilidad", name: "Trazabilidad", domain: "9001", cardCount: 3 },
    ]);
    const result = await service.cards("trazabilidad", 1, 20);
    expect(result.keyword.name).toBe("Trazabilidad");
    expect(result.meta.total).toBe(1);
    await expect(service.cards("otra", 1, 20)).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("devuelve estadísticas con conteo por norma", async () => {
    const stats = await new StatsService(catalog()).get();
    expect(stats).toEqual({
      standards: 3,
      editions: 5,
      publishedCards: 12,
      indexedKeywords: 45,
      cardsByStandard: [{ code: "iso-9001", shortName: "ISO 9001", count: 12 }],
    });
  });

  it("mapea las actualizaciones normativas con su fuente", async () => {
    const [update] = await new UpdateService(catalog()).list();
    expect(update).toMatchObject({
      standardCode: "iso-9001",
      editionLabel: "ISO 9001:2026",
      publishedOn: "2026-09-16",
      source: { accessedAt: "2026-12-02" },
    });
  });
});
