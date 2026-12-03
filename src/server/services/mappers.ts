import type { CardDetailRow, CardSummaryRow } from "@/server/repositories/card-repository";
import type { CardDetailDto, CardSummaryDto, EditionDto, PageMeta } from "@/server/dto";

/** Fecha de calendario (columnas DATE) en formato ISO AAAA-MM-DD, sin desfase horario. */
export function toIsoDate(value: Date | null): string | null {
  return value === null ? null : value.toISOString().slice(0, 10);
}

export function pageMeta(page: number, limit: number, total: number): PageMeta {
  return { page, limit, total, totalPages: total === 0 ? 0 : Math.ceil(total / limit) };
}

export function toSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}

export function toEditionDto(edition: {
  editionYear: number;
  editionNumber: number;
  versionLabel: string;
  publicationDate: Date | null;
  status: EditionDto["status"];
  isAcademicBase: boolean;
  officialUrl: string;
}): EditionDto {
  return {
    year: edition.editionYear,
    editionNumber: edition.editionNumber,
    label: edition.versionLabel,
    publicationDate: toIsoDate(edition.publicationDate),
    status: edition.status,
    isAcademicBase: edition.isAcademicBase,
    officialUrl: edition.officialUrl,
  };
}

export function toCardSummary(row: CardSummaryRow): CardSummaryDto {
  const { clause } = row;
  return {
    slug: row.slug,
    title: row.title,
    standard: { code: clause.edition.standard.code, shortName: clause.edition.standard.shortName },
    edition: {
      year: clause.edition.editionYear,
      label: clause.edition.versionLabel,
      status: clause.edition.status,
    },
    clause: { number: clause.clauseNumber, title: clause.title },
    normativeType: clause.normativeType,
    controlObjective: row.controlObjective,
    associatedRisk: row.associatedRisk,
    keywords: row.keywords.map(({ keyword }) => ({ slug: keyword.slug, name: keyword.name })),
  };
}

export function toCardDetail(row: CardDetailRow): CardDetailDto {
  return {
    ...toCardSummary(row),
    evidence: row.evidence.map((item) => item.description),
    auditProcedure: row.auditProcedure,
    techniques: row.techniques.map(({ technique }) => ({ ...technique })),
    sources: row.sources.map(({ source, locator }) => ({
      title: source.title,
      organization: source.organization,
      url: source.url,
      accessedAt: toIsoDate(source.accessedAt) ?? "",
      locator,
    })),
    related: row.outgoingRelations.map((relation) => ({
      slug: relation.targetCard.slug,
      title: relation.targetCard.title,
      clauseNumber: relation.targetCard.clause.clauseNumber,
      relationshipType: relation.relationshipType,
    })),
  };
}
