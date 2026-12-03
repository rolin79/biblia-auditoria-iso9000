# Validación normativa — ediciones y estrategia de versiones

> Estado: **ediciones confirmadas en fuentes oficiales el 2026-12-02**. Los numerales de cada ficha se validan uno por uno.

## 1. Ediciones encontradas

| Norma | Edición base académica | Estado de la base | Edición vigente | Naturaleza |
|---|---|---|---|---|
| ISO 9001 | **2015** (5.ª ed.) | Sustituida | **ISO 9001:2026** (6.ª ed., publicada el 2026-09-16) | Requisitos de un SGC (certificable) |
| ISO 19011 | **2018** (3.ª ed.) | Retirada | **ISO 19011:2026** (4.ª ed., publicada en 2026-05) | Directrices para auditar sistemas de gestión (no certificable) |
| ISO/IEC/IEEE 90003 | **2018** (1.ª ed. ISO/IEC/IEEE) | **Vigente** (confirmada en la revisión de 2025) | 2018 | Guía para aplicar ISO 9001:2015 al software (no certificable) |

### Datos de transición confirmados (fuente: ISO/TC 176)
- Desde el 2028-03-31, las certificaciones acreditadas nuevas e iniciales solo podrán emitirse con ISO 9001:2026.
- Los certificados ISO 9001:2015 vigentes tienen plazo hasta el 2029-09-30 para migrar.
- ISO 19011 es una guía: **no tiene periodo de transición**.
- Fuentes secundarias reportan que los cambios principales de ISO 19011:2026 tratan sobre la auditoría remota (Anexo A ampliado, basado en ISO/IEC TS 17012). **Hay que confirmarlo contra el prólogo oficial (OBP) antes de publicarlo.**
- Según ISO, ISO 9001:2026 conserva la Estructura Armonizada. **No hay que afirmar que la numeración de los subapartados sea idéntica sin comprobarla en el índice oficial.**

## 2. Decisión del propietario (2026-12-02): estrategia mixta con gestión de versiones
1. La base académica es ISO 9001:2015, ISO 19011:2018 e ISO/IEC/IEEE 90003:2018, porque son las ediciones vistas en clase y 90003:2018 está alineada con 9001:2015.
2. La sección **«Actualizaciones normativas 2026»** documenta los cambios usando solo fuentes oficiales verificables.
3. La interfaz distingue visualmente las ediciones vigentes de las sustituidas o retiradas.
4. El buscador tiene un **selector de edición**. La base de datos soporta varias ediciones por norma.
5. **No se mezclan numerales de ediciones distintas.** No se inventan equivalencias ni cambios.
6. Solo se publican fichas con contenido y referencias verificadas.
7. Se mantiene el máximo de 50 palabras clave visibles (objetivo: 45).

Ver `docs/adr/ADR-0001-estrategia-ediciones.md`.

## 3. Fuentes oficiales consultadas (2026-12-02)
- ISO 9001:2026 — https://www.iso.org/standard/9001
- ISO, nota de prensa del lanzamiento — https://www.iso.org/news/2026/09/ISO9001-2026
- ISO 9001:2026, qué deben saber las empresas — https://www.iso.org/quality-management/iso-9001-2026
- ISO/TC 176, publicación de ISO 9001:2026 — https://committee.iso.org/sites/tc176/home/news/content-left-area/news-and-updates/news.html
- ISO 19011:2026 — https://committee.iso.org/standard/19011
- ISO/TC 176, publicación de ISO 19011:2026 — https://committee.iso.org/sites/tc176/home/news/content-left-area/news-and-updates/iso-19011-2026-released.html
- ISO 19011:2026 en OBP — https://www.iso.org/obp/ui#iso:std:iso:19011:ed-4:v1:en
- ISO/IEC/IEEE 90003:2018 — https://www.iso.org/standard/74348.html
- IEEE/ISO/IEC 90003-2018 (Active Standard) — https://standards.ieee.org/ieee/90003/7197
- Derechos de autor de ISO — https://www.iso.org/copyright.html

Fuentes secundarias (solo como contexto, **nunca como evidencia de numerales**): LRQA, NSF, TÜV SÜD, CertBetter, Abilene Academy.

## 4. Protocolo de validación por ficha (obligatorio)
Cada ficha pasa por estos estados (`validation_status`):

| Estado | Significado | ¿Se publica? |
|---|---|---|
| `draft` | Redactada por el equipo o por la IA. | No |
| `source_checked` | El numeral y el título se contrastaron con el **índice oficial** (ISO OBP, vista previa pública) y se registraron la URL y la fecha de consulta. | No |
| `verified` | Revisión humana de un integrante del grupo (registrada en `reviewedBy` y `reviewedAt`), con redacción original y sintética. | **Sí** |
| `rejected` | No se pudo verificar o contenía un error. | No |

Reglas:
- La IA **no** es evidencia única. El paso a `verified` exige revisión humana registrada.
- No se reproduce texto normativo literal. Los títulos de los numerales se citan de forma breve. El resto es síntesis original.
- Toda ficha registra: norma, edición, numeral, naturaleza (requisito / directriz / orientación), fuente, fecha de consulta, estado y referencia documental.
- 90003:2018 se presenta como **orientación**, 19011 como **directriz** y solo 9001 como **requisito**.

## 5. Pendientes de validación
- [~] Índice oficial de ISO 9001:2015 (OBP, `iso:std:iso:9001:ed-5:v1:es`), consultado el 2026-12-02 como usuario anónimo. **Confirmados:** capítulos 4–8 y sus numerales de segundo nivel (4.1–4.4, 5.1–5.3, 6.1–6.3, 7.1–7.5, 8.1–8.6), con sus títulos en español (`data/clauses.json`). **No visibles en la vista previa:** los numerales de tercer nivel (p. ej. 5.1.1, 7.5.3, 8.5.6) y los capítulos 9 y 10. Resuelto con la NTC-ISO 9001:2015 de ICONTEC (IDT, traducción oficial; ADR-0010): 42 numerales más confirmados el 2026-12-02 (subnumerales de los capítulos 7–9, 9.2, 9.3 y el capítulo 10).
- [~] Índice oficial de ISO 19011:2018 (OBP, `iso:std:iso:19011:ed-3:v1:es`), consultado el 2026-12-02. **Confirmados:** 4, 5.1–5.7, 6.1–6.7, 7.1–7.6, el título del Anexo A y los términos 3.1–3.26. **No visibles:** la lista con letras de los principios (capítulo 4), los numerales de tercer nivel (p. ej. 6.4.7) y los apartados del Anexo A (muestreo, entrevistas). Las fichas no los citan.
- [~] Índice oficial de ISO/IEC/IEEE 90003:2018 (OBP, `iso:std:iso-iec-ieee:90003:ed-1:v1:en`), consultado el 2026-12-02. **Confirmados:** 4–8 con sus numerales 4.1–8.7 y el título del capítulo 9, en inglés (no hay versión oficial en español). **No visibles:** los numerales de tercer nivel y 9.x.
- [x] Índice completo de ISO/IEC/IEEE 90003:2018, incluidos el tercer nivel y los capítulos 9 y 10, en la vista previa oficial de IEC (ADR-0011), consultada el 2026-12-02. Se cargaron 10 numerales: 7.1.3, 7.5.3, 8.3.4, 8.3.6, 8.5.5, 8.5.6, 9.1, 9.2, 10 y 10.2.
- [x] ISO 9001:2015/Amd 1:2024 (cambio climático, 4.1 y 4.2): existencia y estado según el catálogo ISO (hoy retirada); alcance según el comunicado IAF-ISO del 2024-02-22. El texto de la enmienda no está en la vista previa pública.
- [x] ISO 19011:2018 6.4.1–6.4.10: confirmados el 2026-12-02 en el extracto oficial gratuito de AENOR (UNE-EN ISO 19011:2018, idéntica). Se descargó con autorización del propietario y no se incorporó al repositorio.
- [ ] ISO 19011:2018 Anexo A (A.6 muestreo, A.17 entrevistas): el extracto solo lista «Anexo A (Informativo)». Siguen sin confirmar.
- [ ] Prólogo oficial de ISO 19011:2026 e ISO 9001:2026, para redactar la sección «Actualizaciones normativas 2026».
- [ ] Revisión humana del grupo para cada ficha. Si una ficha aprobada cambia, `pnpm content:reopen` deja sin efecto su aprobación y la conserva en `reviewHistory`.
