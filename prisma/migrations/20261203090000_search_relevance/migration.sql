-- Relevancia del buscador (docs/buscador-nota-tecnica.md, ADR-0004).
--
-- 1. mv_card_search se recrea con dos documentos adicionales:
--    - title_document: título de la ficha + título del numeral (para «todas las palabras de la
--      consulta están en el título», con raíces: singular/plural y sin tildes).
--    - keyword_document: nombres de palabras clave + alias (coincidencia parcial de índice).
--    - clause_depth: profundidad del numeral (8 → 1, 8.5 → 2, 8.5.2 → 3).
-- 2. mv_search_lexicon: vocabulario de las fichas publicadas para corregir errores de
--    digitación palabra por palabra («trasabilidad» → «trazabilidad»). Sale de mv_card_search,
--    así que nunca contiene texto de fichas en borrador.
-- Las definiciones de las demás columnas no cambian.

DROP MATERIALIZED VIEW IF EXISTS mv_card_search;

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
  array_length(string_to_array(cl.clause_number, '.'), 1) AS clause_depth,
  f_normalize(c.title)   AS title_norm,
  f_normalize(cl.title)  AS clause_title_norm,
  setweight(to_tsvector('es_unaccent', c.title || ' ' || cl.title), 'A')
    || setweight(to_tsvector('es_unaccent', c.control_objective), 'B')
    || setweight(to_tsvector('es_unaccent',
         coalesce(ev.text, '') || ' ' || coalesce(tq.text, '') || ' ' || c.audit_procedure), 'C')
    || setweight(to_tsvector('es_unaccent', c.associated_risk), 'D') AS document,
  to_tsvector('es_unaccent', c.title || ' ' || cl.title) AS title_document,
  to_tsvector('es_unaccent', coalesce(kw.names, '') || ' ' || coalesce(al.names, '')) AS keyword_document,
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
  SELECT string_agg(ka.alias, ' ') AS names, array_agg(ka.normalized_alias) AS norms
    FROM card_keywords ck JOIN keyword_aliases ka ON ka.keyword_id = ck.keyword_id
   WHERE ck.audit_card_id = c.id
) al ON true
WHERE c.validation_status = 'verified'
  AND c.published_at IS NOT NULL;

-- Índice único: permite REFRESH MATERIALIZED VIEW CONCURRENTLY.
CREATE UNIQUE INDEX mv_card_search_card_id_idx ON mv_card_search (card_id);
CREATE INDEX mv_card_search_document_idx ON mv_card_search USING gin (document);
CREATE INDEX mv_card_search_title_document_idx ON mv_card_search USING gin (title_document);
CREATE INDEX mv_card_search_keyword_document_idx ON mv_card_search USING gin (keyword_document);
CREATE INDEX mv_card_search_trgm_idx ON mv_card_search USING gin (search_text gin_trgm_ops);
CREATE INDEX mv_card_search_keywords_idx ON mv_card_search USING gin (keyword_norms);
CREATE INDEX mv_card_search_aliases_idx ON mv_card_search USING gin (alias_norms);
CREATE INDEX mv_card_search_clause_idx ON mv_card_search (clause_number text_pattern_ops);
CREATE INDEX mv_card_search_filters_idx ON mv_card_search (standard_code, edition_year, chapter);

-- Vocabulario para la corrección ortográfica. is_core: la palabra aparece en un título,
-- una palabra clave o un alias (se prefiere frente a palabras que solo están en el contenido).
CREATE MATERIALIZED VIEW mv_search_lexicon AS
WITH words AS (
  SELECT w AS word, true AS is_core
    FROM mv_card_search m,
         regexp_split_to_table(
           concat_ws(' ', m.title_norm, m.clause_title_norm,
                     array_to_string(m.keyword_norms, ' '), array_to_string(m.alias_norms, ' ')),
           '[^a-z0-9]+') AS w
  UNION ALL
  SELECT w, false
    FROM mv_card_search m, regexp_split_to_table(m.search_text, '[^a-z0-9]+') AS w
)
SELECT word, bool_or(is_core) AS is_core, count(*)::int AS frequency
  FROM words
 WHERE length(word) >= 3 AND word !~ '^[0-9]+$'
 GROUP BY word;

CREATE UNIQUE INDEX mv_search_lexicon_word_idx ON mv_search_lexicon (word);
CREATE INDEX mv_search_lexicon_trgm_idx ON mv_search_lexicon USING gin (word gin_trgm_ops);

GRANT SELECT ON mv_card_search, mv_search_lexicon TO hea_iso_app;
