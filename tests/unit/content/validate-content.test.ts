import { describe, expect, it } from "vitest";
import { auditCardSchema, type AuditCardInput, type ContentBundle } from "@/schemas/content";
import { validateContent } from "@/server/content/validate-content";

const OBP = "https://www.iso.org/obp/ui/#iso:std:iso:9001:ed-5:v1:es";
const CATALOG = "https://www.iso.org/standard/62085.html";

function card(overrides: Partial<AuditCardInput> = {}): AuditCardInput {
  return {
    slug: "ficha-a",
    standard: "iso-9001",
    edition: 2015,
    clause: "4.1",
    title: "Ficha de prueba",
    controlObjective: "Verificar que la organización hace algo verificable.",
    evidence: ["Registro uno con atributo", "Registro dos con atributo"],
    techniques: ["muestreo"],
    auditProcedure: "Seleccionar una muestra y verificar el atributo.",
    associatedRisk: "Si no se hace, ocurre un impacto concreto.",
    keywords: ["clave-a"],
    sources: [{ url: OBP, locator: "Índice, numeral 4.1" }],
    relations: [],
    validationStatus: "source_checked",
    reviewedBy: null,
    reviewedAt: null,
    ...overrides,
  };
}

function bundle(overrides: Partial<ContentBundle> = {}): ContentBundle {
  return {
    standards: [
      {
        code: "iso-9001",
        name: "Sistemas de gestión de la calidad",
        shortName: "ISO 9001",
        description: "Norma de prueba para validación.",
        normativeType: "requirement",
        sortOrder: 1,
        editions: [
          { year: 2015, editionNumber: 5, versionLabel: "ISO 9001:2015", publicationDate: null, status: "superseded", isAcademicBase: true, officialUrl: CATALOG },
          { year: 2026, editionNumber: 6, versionLabel: "ISO 9001:2026", publicationDate: null, status: "current", isAcademicBase: false, officialUrl: "https://www.iso.org/standard/9001" },
        ],
      },
    ],
    clauses: [
      { standard: "iso-9001", edition: 2015, number: "4.1", title: "Contexto", sourceUrl: OBP },
      { standard: "iso-9001", edition: 2015, number: "4.2", title: "Partes", sourceUrl: OBP },
      { standard: "iso-9001", edition: 2026, number: "4.1", title: "Contexto", sourceUrl: OBP },
    ],
    techniques: [{ slug: "muestreo", name: "Muestreo", description: "Seleccionar una muestra." }],
    sources: [
      { url: OBP, title: "Índice OBP", organization: "ISO", sourceType: "official_obp_toc", usageBasis: "Numerales", accessedAt: "2026-12-02" },
      { url: CATALOG, title: "Catálogo", organization: "ISO", sourceType: "official_catalog", usageBasis: "Edición", accessedAt: "2026-12-02" },
    ],
    keywords: [{ name: "Clave A", slug: "clave-a", domain: "9001", indexed: true, aliases: ["sinonimo a"] }],
    normativeUpdates: [],
    auditCards: [card()],
    ...overrides,
  };
}

describe("validateContent", () => {
  it("acepta un contenido coherente", () => {
    expect(validateContent(bundle()).errors).toEqual([]);
  });

  it("rechaza una ficha cuyo numeral no existe en esa edición", () => {
    const report = validateContent(bundle({ auditCards: [card({ clause: "9.9" })] }));
    expect(report.errors.join()).toMatch(/numeral iso-9001:2015 9\.9 no existe/);
  });

  it("rechaza relaciones entre ediciones distintas (ADR-0001)", () => {
    const report = validateContent(
      bundle({
        auditCards: [
          card({ relations: [{ target: "ficha-b", type: "related", justification: "Justificación de prueba" }] }),
          card({ slug: "ficha-b", edition: 2026 }),
        ],
      }),
    );
    expect(report.errors.join()).toMatch(/otra edición/);
  });

  it("rechaza autorrelaciones y relaciones con fichas inexistentes", () => {
    const report = validateContent(
      bundle({
        auditCards: [
          card({
            relations: [
              { target: "ficha-a", type: "related", justification: "Justificación de prueba" },
              { target: "no-existe", type: "related", justification: "Justificación de prueba" },
            ],
          }),
        ],
      }),
    );
    expect(report.errors.join()).toMatch(/consigo misma/);
    expect(report.errors.join()).toMatch(/inexistente/);
  });

  it("exige revisión humana registrada para publicar", () => {
    const report = validateContent(bundle({ auditCards: [card({ validationStatus: "verified" })] }));
    expect(report.errors.join()).toMatch(/reviewedBy y reviewedAt/);
  });

  it("exige el índice oficial para source_checked", () => {
    const report = validateContent(
      bundle({ auditCards: [card({ sources: [{ url: CATALOG, locator: null }] })] }),
    );
    expect(report.errors.join()).toMatch(/official_obp_toc/);
  });

  it("acepta una norma nacional idéntica (IDT) como fuente del numeral", () => {
    const NTC = "https://icontec.isolutions.iso.org";
    const base = bundle({ auditCards: [card({ sources: [{ url: NTC, locator: "NTC-ISO 9001, 4.1" }] })] });
    base.sources.push({ url: NTC, title: "NTC-ISO 9001", organization: "ICONTEC", sourceType: "official_national_standard", usageBasis: "Numerales", accessedAt: "2026-12-02" });
    expect(validateContent(base).errors).toEqual([]);
  });

  it("acepta la vista previa oficial de un coeditor como fuente del numeral (ADR-0011)", () => {
    const PREVIEW = "https://www.vde-verlag.de/iec-normen/preview-pdf/info_x.pdf";
    const base = bundle({ auditCards: [card({ sources: [{ url: PREVIEW, locator: "IEC preview, 7.1.3" }] })] });
    base.sources.push({ url: PREVIEW, title: "Vista previa IEC", organization: "IEC", sourceType: "official_publisher_preview", usageBasis: "Numerales", accessedAt: "2026-12-02" });
    expect(validateContent(base).errors).toEqual([]);
  });

  it("no permite publicar una ficha cuyo último evento de revisión es una reapertura", () => {
    const at = "2026-12-02T10:00:00.000Z";
    const report = validateContent(
      bundle({
        auditCards: [
          card({
            validationStatus: "verified",
            reviewedBy: "Persona Revisora",
            reviewedAt: at,
            reviewHistory: [
              { event: "approved", by: "Persona Revisora", at, reason: null },
              { event: "reopened", by: null, at: "2026-12-02T11:00:00.000Z", reason: "Contenido corregido" },
            ],
          }),
        ],
      }),
    );
    expect(report.errors.join()).toMatch(/último evento de revisión es "reopened"/);
  });

  it("avisa si una técnica intrusiva no menciona la autorización", () => {
    const base = bundle({ auditCards: [card({ techniques: ["caat"], auditProcedure: "Extraer los datos del sistema y analizarlos con una herramienta para detectar duplicados en los registros." })] });
    base.techniques.push({ slug: "caat", name: "CAAT", description: "Técnicas de auditoría asistidas por computador." });
    const report = validateContent(base);
    expect(report.errors).toEqual([]);
    expect(report.warnings.join()).toMatch(/no menciona la autorización/);
  });

  it("permite borradores sin el índice oficial", () => {
    const report = validateContent(
      bundle({ auditCards: [card({ validationStatus: "draft", sources: [{ url: CATALOG, locator: null }] })] }),
    );
    expect(report.errors).toEqual([]);
  });

  it("rechaza referencias desconocidas (técnica, palabra y fuente)", () => {
    const report = validateContent(
      bundle({
        auditCards: [
          card({ techniques: ["inventada"], keywords: ["otra"], sources: [{ url: "https://example.com/x", locator: null }] }),
        ],
      }),
    );
    const text = report.errors.join();
    expect(text).toMatch(/técnica desconocida/);
    expect(text).toMatch(/palabra clave desconocida/);
    expect(text).toMatch(/fuente desconocida/);
  });

  it("rechaza un sinónimo que ya pertenece a otra palabra", () => {
    const report = validateContent(
      bundle({
        keywords: [
          { name: "Clave A", slug: "clave-a", domain: "9001", indexed: true, aliases: ["Sinónimo A"] },
          { name: "Clave B", slug: "clave-b", domain: "9001", indexed: true, aliases: ["sinonimo a"] },
        ],
      }),
    );
    expect(report.errors.join()).toMatch(/ya pertenece a "clave-a"/);
  });

  it("rechaza slugs y numerales repetidos", () => {
    const report = validateContent(
      bundle({
        auditCards: [card(), card()],
        clauses: [
          { standard: "iso-9001", edition: 2015, number: "4.1", title: "Contexto", sourceUrl: OBP },
          { standard: "iso-9001", edition: 2015, number: "4.1", title: "Otra vez", sourceUrl: OBP },
        ],
      }),
    );
    expect(report.errors.join()).toMatch(/slug repetido "ficha-a"/);
    expect(report.errors.join()).toMatch(/numeral repetido/);
  });

  it("exige una sola edición base académica por norma", () => {
    const base = bundle();
    base.standards[0]!.editions[1]!.isAcademicBase = true;
    expect(validateContent(base).errors.join()).toMatch(/exactamente una edición base/);
  });

  it("deja las metas de entrega como pendientes, no como errores", () => {
    const report = validateContent(bundle());
    expect(report.errors).toEqual([]);
    expect(report.releaseErrors.join()).toMatch(/la meta es exactamente 45/);
    expect(report.releaseErrors.join()).toMatch(/sin ninguna ficha publicada/);
    expect(report.coverage.keywordsWithoutPublishedCard).toEqual(["clave-a"]);
  });

  it("cuenta como publicada solo una ficha verificada con revisión", () => {
    const report = validateContent(
      bundle({
        auditCards: [card({ validationStatus: "verified", reviewedBy: "Nombre Real", reviewedAt: "2026-12-02T10:00:00Z" })],
      }),
    );
    expect(report.errors).toEqual([]);
    expect(report.coverage.keywordsWithoutPublishedCard).toEqual([]);
    expect(report.coverage.cardsByStatus).toEqual({ verified: 1 });
  });
});

describe("auditCardSchema", () => {
  it("limita el objetivo de control a 220 caracteres", () => {
    expect(auditCardSchema.safeParse(card({ controlObjective: "V".repeat(221) })).success).toBe(false);
  });

  it("exige entre 2 y 4 evidencias", () => {
    expect(auditCardSchema.safeParse(card({ evidence: ["Solo una evidencia"] })).success).toBe(false);
    expect(auditCardSchema.safeParse(card({ evidence: ["a1234", "b1234", "c1234", "d1234", "e1234"] })).success).toBe(false);
  });

  it("rechaza campos desconocidos y fuentes que no son HTTPS", () => {
    expect(auditCardSchema.safeParse({ ...card(), extra: 1 }).success).toBe(false);
    expect(auditCardSchema.safeParse(card({ sources: [{ url: "http://iso.org", locator: null }] })).success).toBe(false);
  });
});
