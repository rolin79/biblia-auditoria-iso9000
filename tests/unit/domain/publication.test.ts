import { describe, expect, it } from "vitest";
import { isPublishable, publicationIssues, type PublishableCandidate } from "@/server/domain/publication";

const base: PublishableCandidate = {
  validationStatus: "verified",
  reviewedBy: "Revisor humano",
  reviewedAt: new Date("2026-12-02T00:00:00Z"),
  controlObjective: "Asegurar que la información documentada se controla y conserva.",
  associatedRisk: "Uso de versiones obsoletas que provoca decisiones erróneas.",
  auditProcedure: "Revisar el procedimiento y verificar una muestra de documentos.",
  evidenceCount: 3,
  sourceCount: 1,
  techniqueCount: 1,
};

describe("isPublishable", () => {
  it("acepta una ficha completa, verificada y revisada", () => {
    expect(isPublishable(base)).toBe(true);
    expect(publicationIssues(base)).toEqual([]);
  });

  it.each(["draft", "source_checked", "rejected"] as const)(
    "rechaza el estado %s",
    (validationStatus) => {
      expect(isPublishable({ ...base, validationStatus })).toBe(false);
    },
  );

  it("exige revisión humana registrada", () => {
    expect(publicationIssues({ ...base, reviewedBy: null })).toContain("missing_review");
    expect(publicationIssues({ ...base, reviewedAt: null })).toContain("missing_review");
  });

  it("exige entre 2 y 4 evidencias", () => {
    expect(publicationIssues({ ...base, evidenceCount: 1 })).toContain("evidence_count");
    expect(publicationIssues({ ...base, evidenceCount: 5 })).toContain("evidence_count");
    expect(isPublishable({ ...base, evidenceCount: 2 })).toBe(true);
    expect(isPublishable({ ...base, evidenceCount: 4 })).toBe(true);
  });

  it("exige al menos una fuente y una técnica", () => {
    expect(publicationIssues({ ...base, sourceCount: 0 })).toContain("missing_source");
    expect(publicationIssues({ ...base, techniqueCount: 0 })).toContain("missing_technique");
  });

  it("limita objetivo y riesgo a 220 caracteres (unas 2 líneas)", () => {
    expect(publicationIssues({ ...base, controlObjective: "x".repeat(221) })).toContain(
      "objective_length",
    );
    expect(publicationIssues({ ...base, associatedRisk: "x".repeat(221) })).toContain(
      "risk_length",
    );
  });

  it("rechaza campos vacíos o demasiado cortos", () => {
    expect(publicationIssues({ ...base, auditProcedure: "  " })).toContain("procedure_length");
    expect(publicationIssues({ ...base, controlObjective: "corto" })).toContain("objective_length");
  });
});
