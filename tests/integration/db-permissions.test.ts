import { describe, expect, it } from "vitest";
import { testAppUrl, testMigratorUrl, withClient } from "./helpers";

async function errorCode(url: string, sql: string): Promise<string | undefined> {
  return withClient(url, async (client) => {
    try {
      await client.query(sql);
      return undefined;
    } catch (error) {
      return (error as { code?: string }).code;
    }
  });
}

describe("privilegios y RLS del rol hea_iso_app (ADR-0005)", () => {
  it.each([
    ["INSERT", "INSERT INTO keywords (id, name, normalized_name, slug, domain) VALUES (gen_random_uuid(), 'x', 'x', 'x', '9001')"],
    ["UPDATE", "UPDATE audit_cards SET title = 'x'"],
    ["DELETE", "DELETE FROM evidence_items"],
    ["DDL", "CREATE TABLE intruso (id int)"],
    ["DROP", "DROP TABLE audit_cards"],
    ["TRUNCATE", "TRUNCATE sources"],
    ["REFRESH", "REFRESH MATERIALIZED VIEW mv_card_search"],
    ["historial de migraciones", "SELECT * FROM _prisma_migrations"],
  ])("no puede ejecutar %s", async (_label, sql) => {
    // 42501 = insufficient_privilege; 42809/42P01 no aplican: se exige denegación explícita.
    expect(await errorCode(testAppUrl(), sql)).toBe("42501");
  });

  it("la RLS oculta las fichas en borrador y sus filas hijas", async () => {
    const counts = await withClient(testAppUrl(), async (client) => {
      const cards = await client.query<{ n: string }>(
        "SELECT count(*) AS n FROM audit_cards WHERE slug = 'riesgos-borrador'",
      );
      const evidence = await client.query<{ n: string }>(
        `SELECT count(*) AS n FROM evidence_items e
         WHERE e.description LIKE '%riesgos-borrador'`,
      );
      const total = await client.query<{ n: string }>("SELECT count(*) AS n FROM audit_cards");
      return { cards: Number(cards.rows[0]?.n), evidence: Number(evidence.rows[0]?.n), total: Number(total.rows[0]?.n) };
    });
    expect(counts).toEqual({ cards: 0, evidence: 0, total: 6 });
  });

  it("el migrador sí ve los borradores (no está sujeto a la RLS)", async () => {
    const total = await withClient(testMigratorUrl(), async (client) => {
      const result = await client.query<{ n: string }>("SELECT count(*) AS n FROM audit_cards");
      return Number(result.rows[0]?.n);
    });
    expect(total).toBe(7);
  });
});

describe("integridad en la BD", () => {
  it("CHECK: no se puede publicar una ficha que no esté verificada", async () => {
    expect(
      await errorCode(
        testMigratorUrl(),
        "UPDATE audit_cards SET published_at = now() WHERE slug = 'riesgos-borrador'",
      ),
    ).toBe("23514");
  });

  it("CHECK: 'verified' exige revisión humana registrada", async () => {
    expect(
      await errorCode(
        testMigratorUrl(),
        "UPDATE audit_cards SET validation_status = 'verified' WHERE slug = 'riesgos-borrador'",
      ),
    ).toBe("23514");
  });

  it("CHECK: objetivo de control de más de 220 caracteres", async () => {
    expect(
      await errorCode(
        testMigratorUrl(),
        `UPDATE audit_cards SET control_objective = repeat('x', 221) WHERE slug = 'salidas-no-conformes'`,
      ),
    ).toBeDefined();
  });

  it("trigger: no se relacionan fichas de ediciones distintas", async () => {
    expect(
      await errorCode(
        testMigratorUrl(),
        `INSERT INTO card_relationships (id, source_card_id, target_card_id, relationship_type, justification)
         SELECT gen_random_uuid(), a.id, b.id, 'related', 'cruce de ediciones'
         FROM audit_cards a, audit_cards b
         WHERE a.slug = 'salidas-no-conformes' AND b.slug = 'riesgos-oportunidades-2026'`,
      ),
    ).toBe("23514");
  });

  it("CHECK: el numeral debe tener formato válido", async () => {
    expect(
      await errorCode(testMigratorUrl(), "UPDATE clauses SET clause_number = '8..7' WHERE clause_number = '8.7'"),
    ).toBe("23514");
  });
});
