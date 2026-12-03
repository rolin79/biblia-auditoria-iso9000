import type { CardListQuery, ClauseListQuery } from "@/schemas/api";
import type {
  CardDetailDto,
  CardSummaryDto,
  ClauseDto,
  EditionDto,
  KeywordDto,
  NormativeUpdateDto,
  Paginated,
  StandardDto,
  StatsDto,
} from "@/server/dto";
import { AppError } from "@/server/domain/errors";
import type { CardRepository } from "@/server/repositories/card-repository";
import type { CatalogRepository } from "@/server/repositories/catalog-repository";
import { pageMeta, toCardDetail, toCardSummary, toEditionDto, toIsoDate, toSkip } from "./mappers";

export class CardService {
  constructor(private readonly cards: CardRepository) {}

  async list(query: CardListQuery): Promise<Paginated<CardSummaryDto>> {
    const { page, limit, ...filter } = query;
    const { rows, total } = await this.cards.list(filter, toSkip(page, limit), limit);
    return { items: rows.map(toCardSummary), meta: pageMeta(page, limit, total) };
  }

  async getBySlug(slug: string): Promise<CardDetailDto> {
    const row = await this.cards.findBySlug(slug);
    if (!row) throw new AppError("NOT_FOUND", { message: "Ficha no encontrada" });
    return toCardDetail(row);
  }
}

export class StandardService {
  constructor(private readonly catalog: CatalogRepository) {}

  async list(): Promise<StandardDto[]> {
    const [standards, counts] = await Promise.all([
      this.catalog.listStandards(),
      this.catalog.publishedCountByStandard(),
    ]);
    return standards.map((s) => ({
      code: s.code,
      name: s.name,
      shortName: s.shortName,
      description: s.description,
      normativeType: s.normativeType,
      editions: s.editions.map(toEditionDto),
      publishedCardCount: counts.get(s.code) ?? 0,
    }));
  }

  async get(codeOrId: string): Promise<StandardDto> {
    const [standard, counts] = await Promise.all([
      this.catalog.findStandard(codeOrId),
      this.catalog.publishedCountByStandard(),
    ]);
    if (!standard) throw new AppError("NOT_FOUND", { message: "Norma no encontrada" });
    return {
      code: standard.code,
      name: standard.name,
      shortName: standard.shortName,
      description: standard.description,
      normativeType: standard.normativeType,
      editions: standard.editions.map(toEditionDto),
      publishedCardCount: counts.get(standard.code) ?? 0,
    };
  }

  async editions(codeOrId: string): Promise<EditionDto[]> {
    return (await this.get(codeOrId)).editions;
  }
}

export class ClauseService {
  constructor(private readonly catalog: CatalogRepository) {}

  async list(query: ClauseListQuery): Promise<Paginated<ClauseDto>> {
    const { page, limit, ...filter } = query;
    const { rows, total } = await this.catalog.listClauses(filter, toSkip(page, limit), limit);
    return {
      items: rows.map((row) => ({
        standardCode: row.edition.standard.code,
        editionYear: row.edition.editionYear,
        clauseNumber: row.clauseNumber,
        title: row.title,
        chapter: row.chapter,
        normativeType: row.normativeType,
        parentClauseNumber: row.parent?.clauseNumber ?? null,
      })),
      meta: pageMeta(page, limit, total),
    };
  }
}

export class KeywordService {
  constructor(
    private readonly catalog: CatalogRepository,
    private readonly cardService: CardService,
  ) {}

  async listIndexed(): Promise<KeywordDto[]> {
    const rows = await this.catalog.listIndexedKeywords();
    return rows.map((row) => ({
      slug: row.slug,
      name: row.name,
      domain: row.domain,
      cardCount: row._count.cards,
    }));
  }

  async cards(slug: string, page: number, limit: number) {
    const keyword = await this.catalog.findKeyword(slug);
    if (!keyword) throw new AppError("NOT_FOUND", { message: "Palabra clave no encontrada" });
    const result = await this.cardService.list({ page, limit, keyword: slug });
    return { keyword, ...result };
  }
}

export class StatsService {
  constructor(private readonly catalog: CatalogRepository) {}

  async get(): Promise<StatsDto> {
    const [totals, standards, counts] = await Promise.all([
      this.catalog.stats(),
      this.catalog.listStandards(),
      this.catalog.publishedCountByStandard(),
    ]);
    return {
      ...totals,
      cardsByStandard: standards.map((s) => ({
        code: s.code,
        shortName: s.shortName,
        count: counts.get(s.code) ?? 0,
      })),
    };
  }
}

export class UpdateService {
  constructor(private readonly catalog: CatalogRepository) {}

  async list(): Promise<NormativeUpdateDto[]> {
    const rows = await this.catalog.listNormativeUpdates();
    return rows.map((row) => ({
      standardCode: row.edition.standard.code,
      editionLabel: row.edition.versionLabel,
      editionStatus: row.edition.status,
      title: row.title,
      summary: row.summary,
      publishedOn: toIsoDate(row.publishedOn),
      transitionNote: row.transitionNote,
      source: {
        title: row.source.title,
        organization: row.source.organization,
        url: row.source.url,
        accessedAt: toIsoDate(row.source.accessedAt) ?? "",
      },
    }));
  }
}
