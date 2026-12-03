# Nota técnica: buscador de la Biblia de Auditoría de Sistemas

Esta nota describe cómo funciona el buscador y cómo se evalúa su calidad. Las métricas son **controles internos de calidad** del proyecto, no exigencias de la guía del examen. Todas las cifras salen de ejecuciones reales sobre el catálogo local de 88 fichas.

## 1. Flujo de una búsqueda

1. **Normalización.** Pasa la consulta a minúsculas, quita tildes y espacios extra, y la limita a 100 caracteres (`src/server/domain/text.ts`).
2. **Norma más numeral.** Detecta consultas como «8.5.6», «ISO 90003 8.6» o «ISO 9001:2015 8.5.2»: la norma y la edición, si se escriben, actúan como filtro.
3. **Corrección ortográfica.** Las palabras de 4 o más letras que no están en el vocabulario de las fichas publicadas se corrigen si existe una candidata parecida (pg_trgm, similitud ≥ 0,35) **y** a una distancia de edición pequeña (Damerau-Levenshtein: 1 cambio hasta 8 letras y 2 desde 9). Se analizan como máximo 8 palabras, pero la consulta corregida **conserva todas** las palabras escritas. La interfaz avisa de la corrección.
4. **Búsqueda principal.** Combina texto completo en español (`unaccent` y raíces), título, palabras clave, alias, numeral y prefijo de numeral (§2).
5. **Respaldo aproximado.** Solo si lo anterior no encuentra nada. Exige que **cada** palabra significativa de la consulta se parezca a una palabra de la ficha (`word_similarity` ≥ 0,7). La interfaz indica que son resultados aproximados.
6. **Paginación coherente.** El modo que se usa (consulta corregida, original o aproximada) se decide siempre sobre la primera página. Así, todas las páginas comparten modo, orden y total. Una página posterior a la última llega vacía, conserva el total y no cambia de modo.

## 2. Puntuación: suma ponderada

La puntuación de una ficha es la **suma** de las señales presentes:

| Señal | Aporte |
|---|---:|
| Numeral exacto | 1000 |
| Título exacto (ficha o numeral) | 800 |
| Palabra clave exacta | 700 |
| Todas las palabras de la consulta en el título (con raíces y en cualquier orden) | 500 |
| Sinónimo o alias exacto | 350 |
| Prefijo de numeral | 300 |
| Coincidencia parcial con palabras clave y alias | 200 |
| Relevancia en el contenido | 100 × `ts_rank_cd` |
| Cercanía del título a la consulta | 60 × `similarity` |
| Similitud por trigramas con el contenido | 50 × `word_similarity` |

- **`ts_rank_cd` no está normalizado ni acotado a 1:** se han medido valores de hasta 3,7, es decir, hasta 370 puntos.
- **Las señales se acumulan.** Una ficha con varias señales de menor peso puede superar a otra con una sola de mayor peso. Por eso el orden de la tabla expresa **preferencia, no un orden estricto**. En una medición de 15.260 pares de fichas hubo 8 inversiones de ese tipo, ninguna en la primera posición de las consultas evaluadas.
- **Regla de especificidad.** Si una ficha de numeral general (por ejemplo, 6.4) tiene la misma palabra clave exacta que una ficha de un subnumeral suyo (6.4.7), la general recibe la puntuación de la específica menos 0,01, cuando la suya era mayor o igual. No se aplica si su título coincide exactamente con la consulta. Esta regla **puede reducir** la puntuación de la ficha general y dejarla por debajo de otras fichas.

Los pesos están en `src/server/domain/ranking.ts`. No se cambian sin evidencia de que mejoren los resultados.

## 3. Evaluación

`pnpm search:eval` (con `--check` como compuerta) consulta el catálogo cargado con un rol de solo lectura. Cada conjunto se informa por separado:

| Conjunto | Archivo | Papel |
|---|---|---|
| Calibración | `scripts/search-eval/cases.ts` más las 45 palabras clave | Se usó para ajustar pesos y umbrales |
| Independiente histórico | `scripts/search-eval/holdout.ts` (46 consultas) | Se redactó antes de su primera ejecución y nunca se usó para calibrar. Hoy es un conjunto de **regresión**, no una validación ciega nueva |
| Negativos | `scripts/search-eval/negatives.ts` (12) | Términos ajenos que deben quedar vacíos |
| Ortografía | `scripts/search-eval/spelling.ts` | 24 errores reales con su corrección esperada, y correcciones prohibidas (por ejemplo, «ciberseguridad» no debe convertirse en «seguridad») |

### Definiciones

| Indicador | Definición | Denominador |
|---|---|---|
| Top-1 estricto | La primera ficha está entre las respuestas aceptadas | Consultas con respuesta, no ambiguas y que no son palabra clave del índice |
| Top-3 | Alguna de las tres primeras es pertinente | Consultas con respuesta |
| MRR estricto | Media de 1/posición de la primera respuesta aceptada | Consultas con respuesta (sin vacías) |
| MRR amplio | Lo mismo con todas las fichas pertinentes | Consultas con respuesta |
| Palabras clave | Las 45 palabras del índice; aceptan cualquier ficha etiquetada | 45 |
| Estado vacío | Consultas que deben devolver cero resultados y lo hacen | Consultas vacías del conjunto |

### Resultados (2026-12-02, `docs/search-eval/despues-revision.json`)

| Conjunto | Resultado |
|---|---|
| Calibración | Top-1 estricto 50/51 (98,0 %); Top-3 113/113; MRR estricto 0,996 (amplio 1,000); palabras clave 45/45; estado vacío 3/3 |
| Independiente histórico | Top-1 estricto 37/38 (97,4 %); Top-3 41/41; MRR estricto 0,988; estado vacío 5/5 |
| Negativos | Estado vacío 12/12 |
| Ortografía | 24/24 corregidos a la palabra esperada, con resultados; correcciones prohibidas respetadas 4/4 |
| Todos | 0 resultados duplicados |

- **Servicio de búsqueda:** mediana de 15,5 ms y p95 de 27,3 ms (1.218 mediciones en un portátil de desarrollo con PostgreSQL 17 en Docker).
- **Fallos de primera posición que se mantienen** (la ficha esperada queda segunda):
  - «provedores externos» pone primero 9001 8.4.2, cuyo título nombra literalmente el tema;
  - «identificación del producto» pone primero 9001 8.7.

  Se documentan sin cambiar las expectativas.

## 4. Limitaciones

- Los conjuntos de evaluación son pequeños, los redactó el equipo y no proceden de registros de uso real. Las cifras miden la calidad sobre ellos, no sobre el uso real.
- Los sinónimos se limitan a los alias del índice (`data/keywords.json`). No hay sinónimos semánticos sin alias.
- El vocabulario de corrección sale de las fichas publicadas y se refresca con el seed.
- Una palabra válida pero ausente del catálogo puede corregirse a otra de la misma familia (por ejemplo, «contratista» → «contratistas»). La interfaz siempre muestra la consulta usada.
