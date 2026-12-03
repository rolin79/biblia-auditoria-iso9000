# ADR-0004 — Motor de búsqueda con PostgreSQL FTS, unaccent y pg_trgm

- **Estado:** Aceptada (2026-12-02)
- **Contexto:** Con unas 100 fichas, se necesitan tolerancia a tildes y errores de digitación, sinónimos, numerales exactos y un ranking de 7 niveles.
- **Decisión:**
  - Configuración de texto `es_unaccent` (copia de `spanish` con `unaccent` antes de `spanish_stem`) y una función `f_unaccent(text)` IMMUTABLE como envoltorio.
  - Vista materializada `mv_card_search`, con una fila por ficha publicada: `document tsvector` con pesos A = título de la ficha y del numeral, B = objetivo de control, C = evidencias y técnicas, D = riesgo; `search_text` normalizado para trigramas; arrays con los `keyword_norms` y `alias_norms`. Se refresca al final del seed (el contenido solo cambia por seed).
  - Índices GIN en `document` y GIN `gin_trgm_ops` en `search_text`.
  - Puntuación compuesta en SQL parametrizado (`$queryRaw` con tagged template):
    `1000·numeral_exacto + 300·prefijo_numeral + 700·palabra_clave_exacta + 500·título + 350·sinónimo + 100·ts_rank_cd('{0.1,0.2,0.4,1.0}', document, query) + 50·word_similarity(q, search_text)`.
    Si FTS no devuelve nada, se usa trigramas como respaldo (`word_similarity > 0.3`).
  - Detección de numeral con la regex `^(?:[A-Z]\.)?\d+(?:\.\d+)*$` (por ejemplo `8.5.6` o `A.6`).
- **Rechazado:** Elasticsearch, Meilisearch, bases vectoriales e IA, por ser desproporcionados para el volumen y añadir superficie de ataque.
- **Validación:** `EXPLAIN ANALYZE` documentado en `docs/database.md` y benchmark de p95 con k6 en local.
