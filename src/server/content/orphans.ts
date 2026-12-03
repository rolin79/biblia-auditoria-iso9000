/**
 * Fichas de la BD que ya no están en data/ (residuales, p. ej. por un cambio de slug).
 *
 * El seed solo las borra con `--prune` y sobre una BD local. Aun así, solo se borra una
 * ficha cuya obsolescencia es segura: nunca revisada ni publicada, y sin relaciones
 * entrantes desde fichas vigentes. Las demás se conservan y se informan para revisión humana.
 */
export interface OrphanCard {
  slug: string;
  validationStatus: string;
  reviewedBy: string | null;
  publishedAt: Date | null;
  /** Relaciones que llegan a esta ficha desde fichas que siguen en data/. */
  incomingFromLive: number;
}

export interface OrphanDecision {
  slug: string;
  prune: boolean;
  reason: string;
}

export function classifyOrphan(o: OrphanCard): OrphanDecision {
  if (o.validationStatus === "verified") return { slug: o.slug, prune: false, reason: "está aprobada (verified)" };
  if (o.reviewedBy !== null) return { slug: o.slug, prune: false, reason: "tiene revisor registrado" };
  if (o.publishedAt !== null) return { slug: o.slug, prune: false, reason: "tiene fecha de publicación" };
  if (o.incomingFromLive > 0) return { slug: o.slug, prune: false, reason: `recibe ${o.incomingFromLive} relación(es) de fichas vigentes` };
  return { slug: o.slug, prune: true, reason: "nunca revisada ni publicada y sin relaciones desde fichas vigentes" };
}

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);

/** `--prune` solo se acepta si DIRECT_URL apunta a localhost y NODE_ENV no es production. */
export function pruneAllowed(directUrl: string, nodeEnv: string | undefined): { ok: boolean; reason: string } {
  if (nodeEnv === "production") return { ok: false, reason: "NODE_ENV=production" };
  let host: string;
  try {
    host = new URL(directUrl).hostname;
  } catch {
    return { ok: false, reason: "DIRECT_URL no es una URL válida" };
  }
  return LOCAL_HOSTS.has(host) ? { ok: true, reason: `BD local (${host})` } : { ok: false, reason: `DIRECT_URL apunta a "${host}"` };
}
