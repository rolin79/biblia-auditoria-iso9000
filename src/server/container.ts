import { getPrisma } from "@/server/infrastructure/prisma";
import { CardRepository } from "@/server/repositories/card-repository";
import { CatalogRepository } from "@/server/repositories/catalog-repository";
import { SearchRepository } from "@/server/repositories/search-repository";
import {
  CardService,
  ClauseService,
  KeywordService,
  StandardService,
  StatsService,
  UpdateService,
} from "@/server/services/catalog-services";
import { SearchService } from "@/server/services/search-service";

/** Composición de dependencias (perezosa: no toca la BD hasta el primer uso). */
function build() {
  const db = getPrisma();
  const cardRepository = new CardRepository(db);
  const catalogRepository = new CatalogRepository(db);
  const cardService = new CardService(cardRepository);
  return {
    catalogRepository,
    cards: cardService,
    standards: new StandardService(catalogRepository),
    clauses: new ClauseService(catalogRepository),
    keywords: new KeywordService(catalogRepository, cardService),
    stats: new StatsService(catalogRepository),
    updates: new UpdateService(catalogRepository),
    search: new SearchService(new SearchRepository(db), cardRepository),
  };
}

let services: ReturnType<typeof build> | undefined;

export function getServices() {
  services ??= build();
  return services;
}
