-- DATOS DE PRUEBA (solo para la BD hea_iso_test). No son contenido publicable.
-- Los títulos de los numerales se usan solo para ejercitar la búsqueda.

INSERT INTO standards (id, code, name, short_name, description, normative_type, sort_order, updated_at) VALUES
  (gen_random_uuid(), 'iso-9001', 'Sistemas de gestión de la calidad — Requisitos', 'ISO 9001', 'Norma de prueba 9001', 'requirement', 1, now()),
  (gen_random_uuid(), 'iso-19011', 'Directrices para la auditoría de sistemas de gestión', 'ISO 19011', 'Norma de prueba 19011', 'guideline', 2, now());

INSERT INTO standard_editions (id, standard_id, edition_year, edition_number, version_label, publication_date, status, is_academic_base, official_url, updated_at)
SELECT gen_random_uuid(), s.id, e.year, e.num, e.label, e.pub::date, e.status::edition_status, e.base, 'https://www.iso.org/standard/test-' || e.year || '.html', now()
FROM (VALUES
  ('iso-9001', 2015, 5, 'ISO 9001:2015', '2015-09-15', 'superseded', true),
  ('iso-9001', 2026, 6, 'ISO 9001:2026', '2026-09-16', 'current', false),
  ('iso-19011', 2018, 3, 'ISO 19011:2018', '2018-07-01', 'withdrawn', true)
) AS e(code, year, num, label, pub, status, base)
JOIN standards s ON s.code = e.code;

INSERT INTO clauses (id, standard_edition_id, clause_number, title, normative_type, sort_key, chapter, updated_at)
SELECT gen_random_uuid(), se.id, c.num, c.title, c.ntype::normative_type, c.sort_key, c.chapter, now()
FROM (VALUES
  ('iso-9001', 2015, '6.1', 'Acciones para abordar riesgos y oportunidades', 'requirement', '0006.0001', 6),
  ('iso-9001', 2015, '7.5.3', 'Control de la información documentada', 'requirement', '0007.0005.0003', 7),
  ('iso-9001', 2015, '8.5.2', 'Identificación y trazabilidad', 'requirement', '0008.0005.0002', 8),
  ('iso-9001', 2015, '8.7', 'Control de las salidas no conformes', 'requirement', '0008.0007', 8),
  ('iso-9001', 2015, '10.2', 'No conformidad y acción correctiva', 'requirement', '0010.0002', 10),
  ('iso-9001', 2026, '6.1', 'Acciones para abordar riesgos y oportunidades', 'requirement', '0006.0001', 6),
  ('iso-19011', 2018, '4', 'Principios de auditoría', 'guideline', '0004', 4)
) AS c(code, year, num, title, ntype, sort_key, chapter)
JOIN standards s ON s.code = c.code
JOIN standard_editions se ON se.standard_id = s.id AND se.edition_year = c.year;

INSERT INTO audit_techniques (id, slug, name, description) VALUES
  (gen_random_uuid(), 'revision-documental', 'Revisión documental', 'Técnica de prueba: revisión de documentos.'),
  (gen_random_uuid(), 'muestreo', 'Muestreo', 'Técnica de prueba: selección de una muestra.');

INSERT INTO sources (id, title, organization, url, source_type, usage_basis, accessed_at) VALUES
  (gen_random_uuid(), 'Fuente de prueba', 'ISO', 'https://www.iso.org/test-source', 'official_catalog', 'Prueba automatizada', '2026-12-02');

INSERT INTO keywords (id, name, normalized_name, slug, is_indexed, domain) VALUES
  (gen_random_uuid(), 'Información documentada', 'informacion documentada', 'informacion-documentada', true, '9001'),
  (gen_random_uuid(), 'No conformidades', 'no conformidades', 'no-conformidades', true, '9001'),
  (gen_random_uuid(), 'Trazabilidad', 'trazabilidad', 'trazabilidad', true, '9001'),
  (gen_random_uuid(), 'Independencia del auditor', 'independencia del auditor', 'independencia-del-auditor', true, '19011'),
  (gen_random_uuid(), 'Riesgos y oportunidades', 'riesgos y oportunidades', 'riesgos-y-oportunidades', true, '9001');

INSERT INTO keyword_aliases (id, keyword_id, alias, normalized_alias)
SELECT gen_random_uuid(), k.id, a.alias, a.norm
FROM (VALUES
  ('no-conformidades', 'NC', 'nc'),
  ('informacion-documentada', 'Documentos controlados', 'documentos controlados')
) AS a(slug, alias, norm)
JOIN keywords k ON k.slug = a.slug;

-- Fichas: (slug, norma, año, numeral, título, estado, publicada)
INSERT INTO audit_cards (id, clause_id, slug, title, control_objective, audit_procedure, associated_risk, validation_status, reviewed_by, reviewed_at, published_at, updated_at)
SELECT gen_random_uuid(), cl.id, f.slug, f.title,
       'Objetivo de control de prueba para la ficha ' || f.slug || '.',
       'Procedimiento de auditoría de prueba para verificar la ficha ' || f.slug || '.',
       'Riesgo de prueba asociado a la ficha ' || f.slug || '.',
       f.status::validation_status,
       CASE WHEN f.status = 'verified' THEN 'Revisor de pruebas' END,
       CASE WHEN f.status = 'verified' THEN now() END,
       CASE WHEN f.published THEN now() END,
       now()
FROM (VALUES
  ('control-informacion-documentada', 'iso-9001', 2015, '7.5.3', 'Control de la información documentada', 'verified', true),
  ('salidas-no-conformes', 'iso-9001', 2015, '8.7', 'Control de salidas no conformes', 'verified', true),
  ('no-conformidad-accion-correctiva', 'iso-9001', 2015, '10.2', 'No conformidad y acción correctiva', 'verified', true),
  ('identificacion-trazabilidad', 'iso-9001', 2015, '8.5.2', 'Identificación y trazabilidad de salidas', 'verified', true),
  ('riesgos-borrador', 'iso-9001', 2015, '6.1', 'Riesgos y oportunidades (borrador)', 'draft', false),
  ('principio-independencia', 'iso-19011', 2018, '4', 'Principio de independencia del auditor', 'verified', true),
  ('riesgos-oportunidades-2026', 'iso-9001', 2026, '6.1', 'Riesgos y oportunidades 2026', 'verified', true)
) AS f(slug, code, year, num, title, status, published)
JOIN standards s ON s.code = f.code
JOIN standard_editions se ON se.standard_id = s.id AND se.edition_year = f.year
JOIN clauses cl ON cl.standard_edition_id = se.id AND cl.clause_number = f.num;

INSERT INTO evidence_items (id, audit_card_id, description, sort_order)
SELECT gen_random_uuid(), c.id, 'Evidencia de prueba ' || n || ' de ' || c.slug, n
FROM audit_cards c CROSS JOIN generate_series(1, 2) AS n;

INSERT INTO card_techniques (audit_card_id, technique_id)
SELECT c.id, t.id FROM audit_cards c JOIN audit_techniques t ON t.slug = 'revision-documental';

INSERT INTO card_sources (audit_card_id, source_id, locator)
SELECT c.id, s.id, 'Prueba' FROM audit_cards c CROSS JOIN sources s;

INSERT INTO card_keywords (audit_card_id, keyword_id)
SELECT c.id, k.id
FROM (VALUES
  ('control-informacion-documentada', 'informacion-documentada'),
  ('salidas-no-conformes', 'no-conformidades'),
  ('no-conformidad-accion-correctiva', 'no-conformidades'),
  ('identificacion-trazabilidad', 'trazabilidad'),
  ('riesgos-borrador', 'riesgos-y-oportunidades'),
  ('principio-independencia', 'independencia-del-auditor'),
  ('riesgos-oportunidades-2026', 'riesgos-y-oportunidades')
) AS ck(card, keyword)
JOIN audit_cards c ON c.slug = ck.card
JOIN keywords k ON k.slug = ck.keyword;

INSERT INTO card_relationships (id, source_card_id, target_card_id, relationship_type, justification, validation_status)
SELECT gen_random_uuid(), a.id, b.id, r.type::relationship_type, 'Relación de prueba', 'verified'
FROM (VALUES
  ('salidas-no-conformes', 'no-conformidad-accion-correctiva', 'related'),
  ('salidas-no-conformes', 'riesgos-borrador', 'related')
) AS r(source, target, type)
JOIN audit_cards a ON a.slug = r.source
JOIN audit_cards b ON b.slug = r.target;

INSERT INTO normative_updates (id, standard_edition_id, title, summary, published_on, source_id, accessed_at, validation_status, updated_at)
SELECT gen_random_uuid(), se.id, u.title, 'Resumen de prueba.', '2026-09-16', s.id, '2026-12-02', u.status::validation_status, now()
FROM (VALUES ('Actualización verificada', 'verified'), ('Actualización borrador', 'draft')) AS u(title, status)
JOIN standard_editions se ON se.edition_year = 2026
CROSS JOIN sources s;

REFRESH MATERIALIZED VIEW mv_card_search;
REFRESH MATERIALIZED VIEW mv_search_lexicon;
