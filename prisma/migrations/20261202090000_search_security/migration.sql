-- Migración manual: búsqueda (ADR-0004), integridad y seguridad (ADR-0005).
-- Requiere que existan los roles hea_iso_migrator y hea_iso_app
-- (infrastructure/docker/db-init/01-roles.sh). La ejecuta hea_iso_migrator.

-- =========================================================================
-- 1. Extensiones y normalización de texto
-- =========================================================================
-- unaccent y pg_trgm son extensiones "trusted": basta con CREATE en la BD.
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Envoltorio IMMUTABLE de unaccent (la función original es STABLE y no sirve en índices).
CREATE OR REPLACE FUNCTION f_unaccent(text)
  RETURNS text
  LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, $1) $$;

-- Normalización usada por la vista y por las consultas: minúsculas y sin tildes.
CREATE OR REPLACE FUNCTION f_normalize(text)
  RETURNS text
  LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
AS $$ SELECT lower(public.f_unaccent($1)) $$;

-- Configuración FTS en español que ignora tildes: unaccent antes del stemmer.
CREATE TEXT SEARCH CONFIGURATION es_unaccent (COPY = pg_catalog.spanish);
ALTER TEXT SEARCH CONFIGURATION es_unaccent
  ALTER MAPPING FOR hword, hword_part, word WITH unaccent, spanish_stem;

-- =========================================================================
-- 2. Restricciones CHECK
-- =========================================================================
ALTER TABLE standards
  ADD CONSTRAINT standards_code_format CHECK (code ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

ALTER TABLE standard_editions
  ADD CONSTRAINT standard_editions_year_range CHECK (edition_year BETWEEN 1987 AND 2100),
  ADD CONSTRAINT standard_editions_number_positive CHECK (edition_number >= 1),
  ADD CONSTRAINT standard_editions_url_https CHECK (official_url LIKE 'https://%');

ALTER TABLE clauses
  ADD CONSTRAINT clauses_number_format CHECK (clause_number ~ '^(?:[A-Z]\.)?\d+(?:\.\d+)*$'),
  ADD CONSTRAINT clauses_chapter_range CHECK (chapter IS NULL OR chapter BETWEEN 0 AND 10),
  ADD CONSTRAINT clauses_not_own_parent CHECK (parent_clause_id IS NULL OR parent_clause_id <> id);

ALTER TABLE audit_cards
  ADD CONSTRAINT audit_cards_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ADD CONSTRAINT audit_cards_objective_length CHECK (char_length(control_objective) BETWEEN 20 AND 220),
  ADD CONSTRAINT audit_cards_risk_length CHECK (char_length(associated_risk) BETWEEN 20 AND 220),
  ADD CONSTRAINT audit_cards_procedure_length CHECK (char_length(audit_procedure) BETWEEN 20 AND 600),
  -- Solo se publica lo verificado (ADR-0005).
  ADD CONSTRAINT audit_cards_publish_requires_verified
    CHECK (published_at IS NULL OR validation_status = 'verified'),
  -- "verified" exige una revisión humana registrada.
  ADD CONSTRAINT audit_cards_verified_requires_review
    CHECK (validation_status <> 'verified' OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL));

ALTER TABLE evidence_items
  ADD CONSTRAINT evidence_items_sort_order_range CHECK (sort_order BETWEEN 1 AND 4),
  ADD CONSTRAINT evidence_items_description_length CHECK (char_length(description) >= 5);

ALTER TABLE audit_techniques
  ADD CONSTRAINT audit_techniques_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

ALTER TABLE keywords
  ADD CONSTRAINT keywords_domain_values CHECK (domain IN ('9001', '19011', '90003', 'transversal')),
  ADD CONSTRAINT keywords_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ADD CONSTRAINT keywords_normalized CHECK (normalized_name = f_normalize(normalized_name));

ALTER TABLE keyword_aliases
  ADD CONSTRAINT keyword_aliases_normalized CHECK (normalized_alias = f_normalize(normalized_alias));

ALTER TABLE sources
  ADD CONSTRAINT sources_url_https CHECK (url LIKE 'https://%');

ALTER TABLE card_relationships
  ADD CONSTRAINT card_relationships_not_self CHECK (source_card_id <> target_card_id);

-- =========================================================================
-- 3. Trigger: no se relacionan fichas de ediciones distintas (ADR-0001)
-- =========================================================================
CREATE OR REPLACE FUNCTION check_card_relationship_same_edition()
  RETURNS trigger
  LANGUAGE plpgsql
AS $$
DECLARE
  source_edition uuid;
  target_edition uuid;
BEGIN
  SELECT cl.standard_edition_id INTO source_edition
    FROM audit_cards c JOIN clauses cl ON cl.id = c.clause_id
   WHERE c.id = NEW.source_card_id;
  SELECT cl.standard_edition_id INTO target_edition
    FROM audit_cards c JOIN clauses cl ON cl.id = c.clause_id
   WHERE c.id = NEW.target_card_id;

  IF source_edition IS DISTINCT FROM target_edition THEN
    RAISE EXCEPTION 'No se permiten relaciones entre fichas de ediciones distintas'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER card_relationships_same_edition
  BEFORE INSERT OR UPDATE OF source_card_id, target_card_id ON card_relationships
  FOR EACH ROW EXECUTE FUNCTION check_card_relationship_same_edition();

-- =========================================================================
-- 4. Vista materializada de búsqueda (solo fichas publicadas)
-- =========================================================================
CREATE MATERIALIZED VIEW mv_card_search AS
SELECT
  c.id                   AS card_id,
  c.slug                 AS slug,
  s.code                 AS standard_code,
  se.id                  AS edition_id,
  se.edition_year        AS edition_year,
  se.is_academic_base    AS is_academic_base,
  cl.clause_number       AS clause_number,
  cl.chapter             AS chapter,
  cl.normative_type      AS normative_type,
  cl.sort_key            AS sort_key,
  f_normalize(c.title)   AS title_norm,
  f_normalize(cl.title)  AS clause_title_norm,
  setweight(to_tsvector('es_unaccent', c.title || ' ' || cl.title), 'A')
    || setweight(to_tsvector('es_unaccent', c.control_objective), 'B')
    || setweight(to_tsvector('es_unaccent',
         coalesce(ev.text, '') || ' ' || coalesce(tq.text, '') || ' ' || c.audit_procedure), 'C')
    || setweight(to_tsvector('es_unaccent', c.associated_risk), 'D') AS document,
  f_normalize(concat_ws(' ', c.title, cl.title, c.control_objective, ev.text, tq.text,
                        c.audit_procedure, c.associated_risk, kw.names)) AS search_text,
  coalesce(kw.norms, '{}'::text[]) AS keyword_norms,
  coalesce(al.norms, '{}'::text[]) AS alias_norms
FROM audit_cards c
JOIN clauses cl            ON cl.id = c.clause_id
JOIN standard_editions se  ON se.id = cl.standard_edition_id
JOIN standards s           ON s.id = se.standard_id
LEFT JOIN LATERAL (
  SELECT string_agg(e.description, ' ' ORDER BY e.sort_order) AS text
    FROM evidence_items e WHERE e.audit_card_id = c.id
) ev ON true
LEFT JOIN LATERAL (
  SELECT string_agg(t.name, ' ' ORDER BY t.name) AS text
    FROM card_techniques ct JOIN audit_techniques t ON t.id = ct.technique_id
   WHERE ct.audit_card_id = c.id
) tq ON true
LEFT JOIN LATERAL (
  SELECT string_agg(k.name, ' ') AS names, array_agg(k.normalized_name) AS norms
    FROM card_keywords ck JOIN keywords k ON k.id = ck.keyword_id
   WHERE ck.audit_card_id = c.id
) kw ON true
LEFT JOIN LATERAL (
  SELECT array_agg(ka.normalized_alias) AS norms
    FROM card_keywords ck JOIN keyword_aliases ka ON ka.keyword_id = ck.keyword_id
   WHERE ck.audit_card_id = c.id
) al ON true
WHERE c.validation_status = 'verified'
  AND c.published_at IS NOT NULL;

-- Índice único: permite REFRESH MATERIALIZED VIEW CONCURRENTLY.
CREATE UNIQUE INDEX mv_card_search_card_id_idx ON mv_card_search (card_id);
CREATE INDEX mv_card_search_document_idx ON mv_card_search USING gin (document);
CREATE INDEX mv_card_search_trgm_idx ON mv_card_search USING gin (search_text gin_trgm_ops);
CREATE INDEX mv_card_search_keywords_idx ON mv_card_search USING gin (keyword_norms);
CREATE INDEX mv_card_search_aliases_idx ON mv_card_search USING gin (alias_norms);
CREATE INDEX mv_card_search_clause_idx ON mv_card_search (clause_number text_pattern_ops);
CREATE INDEX mv_card_search_filters_idx ON mv_card_search (standard_code, edition_year, chapter);

-- Índices de apoyo para las búsquedas de palabras clave y alias.
CREATE INDEX keywords_normalized_trgm_idx ON keywords USING gin (normalized_name gin_trgm_ops);
CREATE INDEX keyword_aliases_normalized_trgm_idx ON keyword_aliases USING gin (normalized_alias gin_trgm_ops);

-- =========================================================================
-- 5. Row Level Security (defensa en profundidad, ADR-0005)
-- =========================================================================
-- El dueño (hea_iso_migrator) no está sujeto a la RLS (no se usa FORCE): el seed escribe
-- borradores. hea_iso_app solo ve lo verificado y publicado.
ALTER TABLE audit_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY audit_cards_app_read ON audit_cards
  FOR SELECT TO hea_iso_app
  USING (validation_status = 'verified' AND published_at IS NOT NULL);

-- Tablas hijas: visibles solo si la ficha padre es visible (la subconsulta aplica la RLS).
ALTER TABLE evidence_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY evidence_items_app_read ON evidence_items
  FOR SELECT TO hea_iso_app
  USING (EXISTS (SELECT 1 FROM audit_cards c WHERE c.id = evidence_items.audit_card_id));

ALTER TABLE card_techniques ENABLE ROW LEVEL SECURITY;
CREATE POLICY card_techniques_app_read ON card_techniques
  FOR SELECT TO hea_iso_app
  USING (EXISTS (SELECT 1 FROM audit_cards c WHERE c.id = card_techniques.audit_card_id));

ALTER TABLE card_keywords ENABLE ROW LEVEL SECURITY;
CREATE POLICY card_keywords_app_read ON card_keywords
  FOR SELECT TO hea_iso_app
  USING (EXISTS (SELECT 1 FROM audit_cards c WHERE c.id = card_keywords.audit_card_id));

ALTER TABLE card_sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY card_sources_app_read ON card_sources
  FOR SELECT TO hea_iso_app
  USING (EXISTS (SELECT 1 FROM audit_cards c WHERE c.id = card_sources.audit_card_id));

ALTER TABLE card_relationships ENABLE ROW LEVEL SECURITY;
CREATE POLICY card_relationships_app_read ON card_relationships
  FOR SELECT TO hea_iso_app
  USING (
    validation_status = 'verified'
    AND EXISTS (SELECT 1 FROM audit_cards c WHERE c.id = card_relationships.source_card_id)
    AND EXISTS (SELECT 1 FROM audit_cards c WHERE c.id = card_relationships.target_card_id)
  );

ALTER TABLE normative_updates ENABLE ROW LEVEL SECURITY;
CREATE POLICY normative_updates_app_read ON normative_updates
  FOR SELECT TO hea_iso_app
  USING (validation_status = 'verified');

-- =========================================================================
-- 6. Privilegios: hea_iso_app solo lee el contenido (nada de _prisma_migrations)
-- =========================================================================
GRANT SELECT ON
  standards, standard_editions, clauses, audit_cards, evidence_items,
  audit_techniques, card_techniques, keywords, keyword_aliases, card_keywords,
  sources, card_sources, card_relationships, normative_updates, mv_card_search
TO hea_iso_app;
