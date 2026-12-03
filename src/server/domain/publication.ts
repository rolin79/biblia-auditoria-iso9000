/**
 * Regla de publicación de una ficha (docs/normative-validation.md §4, ADR-0005).
 * La BD repite lo esencial con CHECK y RLS; esta función da mensajes claros al seed
 * y a `content:validate`.
 */
export type ValidationStatus = "draft" | "source_checked" | "verified" | "rejected";

export const CARD_LIMITS = {
  objectiveMin: 20,
  objectiveMax: 220,
  riskMin: 20,
  riskMax: 220,
  procedureMin: 20,
  procedureMax: 600,
  evidenceMin: 2,
  evidenceMax: 4,
} as const;

export interface PublishableCandidate {
  validationStatus: ValidationStatus;
  reviewedBy: string | null;
  reviewedAt: Date | null;
  controlObjective: string;
  associatedRisk: string;
  auditProcedure: string;
  evidenceCount: number;
  sourceCount: number;
  techniqueCount: number;
}

export type PublicationIssue =
  | "not_verified"
  | "missing_review"
  | "objective_length"
  | "risk_length"
  | "procedure_length"
  | "evidence_count"
  | "missing_source"
  | "missing_technique";

const within = (text: string, min: number, max: number): boolean => {
  const length = text.trim().length;
  return length >= min && length <= max;
};

export function publicationIssues(card: PublishableCandidate): PublicationIssue[] {
  const issues: PublicationIssue[] = [];
  if (card.validationStatus !== "verified") issues.push("not_verified");
  if (!card.reviewedBy?.trim() || !card.reviewedAt) issues.push("missing_review");
  if (!within(card.controlObjective, CARD_LIMITS.objectiveMin, CARD_LIMITS.objectiveMax)) {
    issues.push("objective_length");
  }
  if (!within(card.associatedRisk, CARD_LIMITS.riskMin, CARD_LIMITS.riskMax)) {
    issues.push("risk_length");
  }
  if (!within(card.auditProcedure, CARD_LIMITS.procedureMin, CARD_LIMITS.procedureMax)) {
    issues.push("procedure_length");
  }
  if (card.evidenceCount < CARD_LIMITS.evidenceMin || card.evidenceCount > CARD_LIMITS.evidenceMax) {
    issues.push("evidence_count");
  }
  if (card.sourceCount < 1) issues.push("missing_source");
  if (card.techniqueCount < 1) issues.push("missing_technique");
  return issues;
}

export function isPublishable(card: PublishableCandidate): boolean {
  return publicationIssues(card).length === 0;
}
