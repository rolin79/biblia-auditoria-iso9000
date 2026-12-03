import { describe, expect, it } from "vitest";
import { classifyOrphan, pruneAllowed, type OrphanCard } from "@/server/content/orphans";

const base: OrphanCard = { slug: "antigua", validationStatus: "source_checked", reviewedBy: null, publishedAt: null, incomingFromLive: 0 };

describe("classifyOrphan", () => {
  it("borra una ficha residual nunca revisada, sin publicar y sin relaciones vigentes", () => {
    expect(classifyOrphan(base).prune).toBe(true);
  });
  it("conserva una ficha aprobada", () => {
    expect(classifyOrphan({ ...base, validationStatus: "verified" }).prune).toBe(false);
  });
  it("conserva una ficha con revisor registrado", () => {
    expect(classifyOrphan({ ...base, reviewedBy: "Revisor" }).prune).toBe(false);
  });
  it("conserva una ficha con fecha de publicación", () => {
    expect(classifyOrphan({ ...base, publishedAt: new Date() }).prune).toBe(false);
  });
  it("conserva una ficha que recibe relaciones de fichas vigentes", () => {
    const d = classifyOrphan({ ...base, incomingFromLive: 1 });
    expect(d.prune).toBe(false);
    expect(d.reason).toContain("1 relación");
  });
});

describe("pruneAllowed", () => {
  it("acepta una BD local", () => {
    expect(pruneAllowed("postgresql://u:p@127.0.0.1:5433/db", "development").ok).toBe(true);
    expect(pruneAllowed("postgresql://u:p@localhost:5433/db", undefined).ok).toBe(true);
  });
  it("rechaza un host remoto", () => {
    expect(pruneAllowed("postgresql://u:p@db.example.com:5432/db", "development").ok).toBe(false);
  });
  it("rechaza NODE_ENV=production aunque el host sea local", () => {
    expect(pruneAllowed("postgresql://u:p@127.0.0.1:5433/db", "production").ok).toBe(false);
  });
  it("rechaza una URL inválida", () => {
    expect(pruneAllowed("no-es-url", "development").ok).toBe(false);
  });
});
