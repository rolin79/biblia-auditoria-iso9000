/**
 * Contratos públicos (DTO) de la API y de los Server Components. No exponen ids internos,
 * estados de validación ni datos de revisión: solo lo que el usuario necesita consultar.
 */
export type NormativeTypeDto = "requirement" | "guideline" | "guidance";
export type EditionStatusDto = "current" | "superseded" | "withdrawn";

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PageMeta;
}

export interface EditionDto {
  year: number;
  editionNumber: number;
  label: string;
  publicationDate: string | null;
  status: EditionStatusDto;
  isAcademicBase: boolean;
  officialUrl: string;
}

export interface StandardDto {
  code: string;
  name: string;
  shortName: string;
  description: string;
  normativeType: NormativeTypeDto;
  editions: EditionDto[];
  publishedCardCount: number;
}

export interface ClauseDto {
  standardCode: string;
  editionYear: number;
  clauseNumber: string;
  title: string;
  chapter: number | null;
  normativeType: NormativeTypeDto;
  parentClauseNumber: string | null;
}

export interface KeywordRefDto {
  slug: string;
  name: string;
}

export interface CardSummaryDto {
  slug: string;
  title: string;
  standard: { code: string; shortName: string };
  edition: { year: number; label: string; status: EditionStatusDto };
  clause: { number: string; title: string };
  normativeType: NormativeTypeDto;
  controlObjective: string;
  associatedRisk: string;
  keywords: KeywordRefDto[];
}

export interface CardDetailDto extends CardSummaryDto {
  evidence: string[];
  auditProcedure: string;
  techniques: { slug: string; name: string; description: string }[];
  sources: {
    title: string;
    organization: string;
    url: string;
    accessedAt: string;
    locator: string | null;
  }[];
  related: { slug: string; title: string; clauseNumber: string; relationshipType: string }[];
}

export type MatchReason =
  | "exact_clause"
  | "clause_prefix"
  | "exact_keyword"
  | "title"
  | "synonym"
  | "full_text"
  | "fuzzy";

export interface SearchResultDto extends CardSummaryDto {
  score: number;
  matchedBy: MatchReason[];
}

export interface KeywordDto {
  slug: string;
  name: string;
  domain: string;
  cardCount: number;
}

export interface StatsDto {
  standards: number;
  editions: number;
  publishedCards: number;
  indexedKeywords: number;
  cardsByStandard: { code: string; shortName: string; count: number }[];
}

export interface NormativeUpdateDto {
  standardCode: string;
  editionLabel: string;
  editionStatus: EditionStatusDto;
  title: string;
  summary: string;
  publishedOn: string | null;
  transitionNote: string | null;
  source: { title: string; organization: string; url: string; accessedAt: string };
}
