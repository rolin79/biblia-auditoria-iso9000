# ADR-0010 — Norma nacional idéntica (IDT) como fuente de numerales

- **Estado:** Aceptada (2026-12-02)
- **Contexto:** El protocolo de validación (`docs/normative-validation.md` §4) pedía contrastar cada numeral con el índice oficial de ISO OBP. La vista previa pública de OBP solo muestra parte del índice: en ISO 9001:2015 llega hasta 8.6 en español y hasta 8.7 en inglés, y solo con dos niveles. Así no se pueden confirmar 9.2, 9.3, el capítulo 10 ni subnumerales como 7.5.3 u 8.5.6, que son centrales para el examen (por ejemplo, la consulta de la demo «8.5.6»).
- **Decisión:**
  - Se acepta como fuente de numerales y títulos una **adopción nacional idéntica (IDT)** que se declare traducción oficial de la norma ISO. En concreto, la NTC-ISO 9001:2015 de ICONTEC (cuarta actualización, 2015-09-23), cuya portada dice «idéntica (IDT) a la norma ISO 9001:2015 (traducción oficial)».
  - Nuevo valor `official_national_standard` en el enum `source_type` (migración `20261202150000_source_type_national_standard`).
  - `validateContent` acepta `official_obp_toc` u `official_national_standard` para que una ficha pase a `source_checked`.
  - Se usó el ejemplar del material del curso. Del documento solo se toman los **numerales y sus títulos**; no se copia texto al repositorio ni se publica el PDF. La URL registrada es el catálogo de ICONTEC, donde se adquiere la norma.
- **Consecuencias:** se pudieron confirmar 42 numerales más de 9001:2015 (subnumerales de los capítulos 7–9 y el capítulo 10). La revisión humana sigue siendo obligatoria para publicar.
- **Límites:** solo vale para normas IDT. Una adopción modificada (MOD) o una traducción no oficial no sirve como fuente de numerales.
