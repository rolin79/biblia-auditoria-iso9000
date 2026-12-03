import type { PrismaClient } from "@/generated/prisma/client";
import { PUBLISHED } from "./card-repository";

/** Normas, ediciones, numerales, palabras clave, estadísticas y actualizaciones. */
export class CatalogRepository {
  constructor(private readonly db: PrismaClient) {}

  listStandards() {
    return this.db.standard.findMany({
      orderBy: { sortOrder: "asc" },
      include: { editions: { orderBy: { editionYear: "asc" } } },
    });
  }

  findStandard(codeOrId: string) {
    const isUuid = /^[0-9a-f-]{36}$/i.test(codeOrId);
    return this.db.standard.findFirst({
      where: isUuid ? { id: codeOrId } : { code: codeOrId },
      include: { editions: { orderBy: { editionYear: "asc" } } },
    });
  }

  /** Conteo de fichas publicadas por norma (una consulta agrupada sobre la vista). */
  async publishedCountByStandard(): Promise<Map<string, number>> {
    const rows = await this.db.$queryRaw<{ standard_code: string; count: bigint }[]>`
      SELECT standard_code, count(*) AS count FROM mv_card_search GROUP BY standard_code`;
    return new Map(rows.map((row) => [row.standard_code, Number(row.count)]));
  }

  async listClauses(
    filter: { standard?: string | undefined; edition?: number | undefined; chapter?: number | undefined },
    skip: number,
    take: number,
  ) {
    const where = {
      ...(filter.chapter !== undefined ? { chapter: filter.chapter } : {}),
      edition: {
        ...(filter.edition !== undefined ? { editionYear: filter.edition } : { isAcademicBase: true }),
        ...(filter.standard !== undefined ? { standard: { code: filter.standard } } : {}),
      },
    };
    const [rows, total] = await this.db.$transaction([
      this.db.clause.findMany({
        where,
        select: {
          clauseNumber: true,
          title: true,
          chapter: true,
          normativeType: true,
          parent: { select: { clauseNumber: true } },
          edition: { select: { editionYear: true, standard: { select: { code: true, sortOrder: true } } } },
        },
        orderBy: [{ edition: { standard: { sortOrder: "asc" } } }, { sortKey: "asc" }],
        skip,
        take,
      }),
      this.db.clause.count({ where }),
    ]);
    return { rows, total };
  }

  /** Palabras del índice visible con su número de fichas publicadas. */
  listIndexedKeywords() {
    return this.db.keyword.findMany({
      where: { isIndexed: true },
      select: {
        slug: true,
        name: true,
        domain: true,
        _count: { select: { cards: { where: { card: PUBLISHED } } } },
      },
      orderBy: [{ domain: "asc" }, { name: "asc" }],
    });
  }

  findKeyword(slug: string) {
    return this.db.keyword.findUnique({ where: { slug }, select: { slug: true, name: true, domain: true } });
  }

  async stats() {
    const [standards, editions, publishedCards, indexedKeywords] = await this.db.$transaction([
      this.db.standard.count(),
      this.db.standardEdition.count(),
      this.db.auditCard.count({ where: PUBLISHED }),
      this.db.keyword.count({ where: { isIndexed: true } }),
    ]);
    return { standards, editions, publishedCards, indexedKeywords };
  }

  listNormativeUpdates() {
    return this.db.normativeUpdate.findMany({
      where: { validationStatus: "verified" },
      include: {
        source: { select: { title: true, organization: true, url: true, accessedAt: true } },
        edition: {
          select: { versionLabel: true, status: true, standard: { select: { code: true, sortOrder: true } } },
        },
      },
      orderBy: [{ edition: { standard: { sortOrder: "asc" } } }, { sortOrder: "asc" }],
    });
  }

  async ping(): Promise<void> {
    await this.db.$queryRaw`SELECT 1`;
  }
}
