import type { CardDetailRow, CardSummaryRow } from "@/server/repositories/card-repository";

export function summaryRow(overrides: Partial<CardSummaryRow> = {}): CardSummaryRow {
  return {
    id: "card-1",
    clauseId: "clause-1",
    slug: "salidas-no-conformes",
    title: "Control de salidas no conformes",
    controlObjective: "Objetivo de prueba suficientemente largo.",
    auditProcedure: "Procedimiento de prueba suficientemente largo.",
    associatedRisk: "Riesgo de prueba suficientemente largo.",
    validationStatus: "verified",
    reviewedBy: "Revisor",
    reviewedAt: new Date("2026-12-01T00:00:00Z"),
    publishedAt: new Date("2026-12-01T00:00:00Z"),
    createdAt: new Date("2026-12-01T00:00:00Z"),
    updatedAt: new Date("2026-12-01T00:00:00Z"),
    clause: {
      clauseNumber: "8.7",
      title: "Control de las salidas no conformes",
      normativeType: "requirement",
      sortKey: "0008.0007",
      edition: {
        editionYear: 2015,
        versionLabel: "ISO 9001:2015",
        status: "superseded",
        standard: { code: "iso-9001", shortName: "ISO 9001" },
      },
    },
    keywords: [{ keyword: { slug: "no-conformidades", name: "No conformidades" } }],
    ...overrides,
  };
}

export function detailRow(): CardDetailRow {
  return {
    ...summaryRow(),
    evidence: [{ description: "Evidencia 1" }, { description: "Evidencia 2" }],
    techniques: [{ technique: { slug: "muestreo", name: "Muestreo", description: "Selección de muestra." } }],
    sources: [
      {
        locator: "Índice, 8.7",
        source: {
          title: "ISO 9001:2015",
          organization: "ISO",
          url: "https://www.iso.org/standard/62085.html",
          accessedAt: new Date("2026-12-02T00:00:00Z"),
        },
      },
    ],
    outgoingRelations: [
      {
        relationshipType: "related",
        targetCard: { slug: "accion-correctiva", title: "Acción correctiva", clause: { clauseNumber: "10.2" } },
      },
    ],
  };
}
