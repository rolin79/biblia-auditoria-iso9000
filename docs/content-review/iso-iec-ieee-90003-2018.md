# Revisión humana — ISO/IEC/IEEE 90003:2018

> Archivo generado con `pnpm content:review` a partir de `data/audit-cards.json`. **No lo edites a mano**: se sobrescribe.

- Fichas: 20 (pendientes de revisión: 0).
- Revisa cada ficha con su lista. Para aprobar, el revisor ejecuta:
  `pnpm content:approve --reviewer "Nombre Apellido" --slugs slug-1,slug-2`
  (solo pasa a `verified` las fichas en `source_checked`; registra el nombre y la fecha).
- Para corregir, edita `data/audit-cards.json` y vuelve a generar este archivo.

---

## 4.4 · Procesos del SGC en una organización de software

- **Slug:** `iso-iec-ieee-90003-2018-4-4-procesos-del-ciclo-de-vida`
- **Numeral en el índice oficial:** 4.4 «Quality management system and its processes»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (183/220)

Asegurar que una organización de software define sus procesos (desarrollo, pruebas, despliegue, soporte) y sus interacciones dentro del SGC, con responsables, controles e indicadores.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Descripción de los procesos de software y de sus interacciones por el medio que use la organización (un mapa de procesos es un ejemplo).
- Descripción de cada proceso con entradas, salidas, roles y herramientas.
- Seguimiento de los procesos (p. ej., indicadores) y acciones derivadas.

**3. Técnica y procedimiento sugerido** (259 caracteres; meta editorial 180–350) — Inspección documental, Recorrido (walkthrough)

Seguir un requisito desde que entra hasta que se despliega, verificando que cada proceso recorrido tiene responsable, controles y registros y que las entregas entre equipos están definidas. La falta de un mapa de procesos no es por sí sola una no conformidad.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (151/220)

Procesos de software mal definidos generan entregas incompletas entre equipos, defectos por falta de controles y dependencia de prácticas individuales.

**5. Palabras clave:** Ciclo de vida del software, Enfoque por procesos

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 4.4 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en

**Relaciones:**

- related → `iso-iec-ieee-90003-2018-8-1-ciclo-de-vida-del-software`: Los procesos definidos en el SGC se aplican en cada proyecto según el ciclo de vida planificado.

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 6.1 · Riesgos y oportunidades en proyectos de software

- **Slug:** `iso-iec-ieee-90003-2018-6-1-riesgos-de-proyectos-de-software`
- **Numeral en el índice oficial:** 6.1 «Actions to address risks and opportunities»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (202/220)

Con la orientación de ISO/IEC/IEEE 90003, comprobar que los riesgos y oportunidades de los proyectos de software se identifican y tratan en el ciclo de vida, y que se evalúa la eficacia de las acciones.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Identificación de riesgos y oportunidades del proyecto con su valoración y tratamiento, en el medio que use el equipo.
- Evidencia de revisión de riesgos y oportunidades durante el seguimiento del proyecto.
- Evaluación de la eficacia de las acciones (p. ej., riesgos materializados y respuesta aplicada).

**3. Técnica y procedimiento sugerido** (244 caracteres; meta editorial 180–350) — Inspección documental, Indagación o entrevista, Revisión analítica, Muestreo

Revisar cómo se identifican y actualizan los riesgos y oportunidades del proyecto. Seleccionar casos según su importancia (p. ej., tres) y verificar las acciones y su eficacia. Entrevistar al líder sobre los resultados del tratamiento aplicado.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (175/220)

Ignorar los riesgos técnicos y de seguridad en proyectos de software lleva a retrasos, sobrecostos y vulnerabilidades que se descubren cuando el sistema ya está en producción.

**5. Palabras clave:** Riesgos y oportunidades

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 6.1 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 6.1.1 Risk identification and 6.1.2 Risk treatment (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 7.1.3 · Infraestructura del software: entornos y herramientas

- **Slug:** `iso-iec-ieee-90003-2018-7-1-3-entorno-y-herramientas`
- **Numeral en el índice oficial:** 7.1.3 «Infrastructure»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (193/220)

Con la orientación de ISO/IEC/IEEE 90003, comprobar que la infraestructura del software (entornos de desarrollo, prueba y operación, y herramientas) está determinada, se mantiene y se controla.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Relación de entornos y herramientas usados en el ciclo de vida, con su versión o estado de soporte.
- Controles de separación y de acceso entre entornos, cuando el riesgo lo requiera.
- Registros de mantenimiento, actualización o soporte de las herramientas críticas.

**3. Técnica y procedimiento sugerido** (274 caracteres; meta editorial 180–350) — Inspección documental, Técnicas de auditoría asistidas por computador (CAAT)

Revisar los entornos y herramientas utilizados. Con autorización y acceso de solo lectura, contrastar los permisos configurados con los usuarios autorizados. Verificar que las herramientas críticas se mantienen adecuadamente y que los riesgos de su utilización se gestionan.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (159/220)

Entornos mezclados o herramientas sin soporte permiten cambios directos en producción, pérdida de datos y resultados de pruebas que no representan la realidad.

**5. Palabras clave:** Desarrollo de software

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 7.1 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 7.1.3 Infrastructure (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 7.2 · Competencia del equipo de software

- **Slug:** `iso-iec-ieee-90003-2018-7-2-competencia-del-equipo-de-software`
- **Numeral en el índice oficial:** 7.2 «Competence»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (172/220)

Verificar que la organización define la competencia técnica de cada rol de software (desarrollo, pruebas, arquitectura, operación) y que el personal la tiene o la adquiere.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Competencia definida por rol de software (tecnologías y prácticas); las certificaciones son un ejemplo de evidencia, no un requisito.
- Evidencia de las habilidades del equipo frente a las tecnologías del proyecto (una matriz de habilidades es un ejemplo).
- Planes de formación técnica y evidencia de su eficacia.

**3. Técnica y procedimiento sugerido** (291 caracteres; meta editorial 180–350) — Muestreo, Inspección documental

Comparar las tecnologías del proyecto con las habilidades del equipo. Seleccionar integrantes según el tamaño del equipo y la criticidad de su rol (p. ej., cinco) y verificar su competencia frente al rol. Para las brechas, comprobar las acciones de formación o acompañamiento y su resultado.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (142/220)

Un equipo sin la competencia técnica necesaria introduce defectos, malas prácticas de seguridad y deuda técnica que encarece el mantenimiento.

**5. Palabras clave:** Competencia

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 7.2 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 7.5.3 · Control de versiones de los artefactos del software

- **Slug:** `iso-iec-ieee-90003-2018-7-5-3-control-de-versiones`
- **Numeral en el índice oficial:** 7.5.3 «Control of documented information»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (201/220)

Con la orientación de ISO/IEC/IEEE 90003, comprobar que el código, la documentación y la configuración del software se controlan como información documentada: versiones, acceso, historial y protección.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Mecanismo de control de versiones (p. ej., un sistema como git; la herramienta concreta no es exigible).
- Permisos de modificación limitados al personal autorizado.
- Historial de cambios con autor, fecha y descripción.
- Mecanismos de respaldo o recuperación y evidencia de su eficacia, según los riesgos de pérdida de información.

**3. Técnica y procedimiento sugerido** (256 caracteres; meta editorial 180–350) — Técnicas de auditoría asistidas por computador (CAAT), Inspección documental

Revisar, con autorización y acceso de solo lectura, el mecanismo de versiones, permisos e historial de cambios. Verificar los controles de modificación definidos y los mecanismos de recuperación. Comprobar la evidencia de restauraciones cuando corresponda.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (165/220)

Sin control de versiones se pierde código, se sobrescriben cambios, no se puede saber quién modificó qué y una falla del servidor puede borrar el trabajo del equipo.

**5. Palabras clave:** Control de versiones, Información documentada

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 7.5 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 7.5.3 Control of documented information (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.1 · Planificación del ciclo de vida del software

- **Slug:** `iso-iec-ieee-90003-2018-8-1-ciclo-de-vida-del-software`
- **Numeral en el índice oficial:** 8.1 «Operational planning and control»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (177/220)

Verificar que cada proyecto de software define su modelo de ciclo de vida (cascada, iterativo o ágil), con fases o iteraciones, entregables, criterios de aceptación y controles.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Ciclo de vida definido para el proyecto (cascada, iterativo, ágil u otro), en el medio que la organización use.
- Definición de fases o iteraciones con entregables y criterios de terminado.
- Registros que muestren que el proyecto siguió el ciclo planificado (p. ej., cierres de fase o de iteración).

**3. Técnica y procedimiento sugerido** (263 caracteres; meta editorial 180–350) — Inspección documental, Recorrido (walkthrough), Indagación o entrevista, Muestreo

Seleccionar proyectos de software según su riesgo (p. ej., uno en curso y uno terminado). Recorrer sus fases o iteraciones verificando entregables y criterios de terminado. Entrevistar al líder técnico sobre cómo se adapta el ciclo cuando cambian las prioridades.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (177/220)

Sin un ciclo de vida definido el desarrollo se vuelve improvisado: se omiten fases de análisis o pruebas y los defectos se descubren en producción, donde corregirlos cuesta más.

**5. Palabras clave:** Ciclo de vida del software

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.1 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en

**Relaciones:**

- related → `iso-iec-ieee-90003-2018-8-2-requisitos-de-software`: El ciclo de vida planificado define cuándo y cómo se obtienen y revisan los requisitos del software.

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.2 · Requisitos del software y su trazabilidad

- **Slug:** `iso-iec-ieee-90003-2018-8-2-requisitos-de-software`
- **Numeral en el índice oficial:** 8.2 «Requirements for products and services»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (206/220)

Con la orientación de ISO/IEC/IEEE 90003, comprobar que se determinan los requisitos del software (explícitos, implícitos, técnicos, legales y los necesarios para el uso previsto), se revisan y se rastrean.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Requisitos funcionales, no funcionales, técnicos y legales documentados en el medio que use el equipo, con criterios de aceptación.
- Revisión con el cliente antes del compromiso, incluidos los requisitos no declarados pero necesarios para el uso previsto.
- Trazabilidad entre requisitos, diseño y pruebas, por matriz, herramienta o enlaces equivalentes.
- Cambios a los requisitos con su análisis de impacto.

**3. Técnica y procedimiento sugerido** (295 caracteres; meta editorial 180–350) — Inspección documental, Muestreo, Recorrido (walkthrough)

Seleccionar requisitos de un proyecto según su criticidad y el universo (p. ej., diez). Verificar criterios de aceptación, revisión con el cliente e identificación de requisitos implícitos y legales, y seguirlos hasta su diseño y sus pruebas. Revisar si los cambios tuvieron análisis de impacto.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (177/220)

Requisitos ambiguos o sin trazabilidad producen software que no hace lo que el cliente necesita, funcionalidades sin probar y discusiones contractuales al momento de la entrega.

**5. Palabras clave:** Requisitos de software, Trazabilidad

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.2 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.3 · Diseño y desarrollo del software

- **Slug:** `iso-iec-ieee-90003-2018-8-3-diseno-y-desarrollo-del-software`
- **Numeral en el índice oficial:** 8.3 «Design and development of products and services»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (177/220)

Con la orientación de ISO/IEC/IEEE 90003, comprobar que el diseño del software (arquitectura, componentes, interfaces y datos) se planifica, se documenta y se revisa por etapas.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Descripción de la arquitectura o del diseño con las decisiones técnicas registradas, al nivel de detalle que defina la organización.
- Convenciones o estándares de codificación adoptados, si la organización los definió.
- Registros de revisión del diseño y del código (p. ej., revisiones entre pares o pull requests).

**3. Técnica y procedimiento sugerido** (270 caracteres; meta editorial 180–350) — Inspección documental, Técnicas de auditoría asistidas por computador (CAAT), Muestreo

Revisar la documentación y las decisiones de diseño. Seleccionar cambios según volumen y riesgo (p. ej., diez) y comprobar los controles de revisión definidos. Si se utilizan repositorios o herramientas, acceder con autorización y solo lectura. Consultar la ficha 8.3.4.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (154/220)

Un diseño sin revisión ni estándares genera código frágil y difícil de mantener, defectos de integración y dependencia de las personas que lo escribieron.

**5. Palabras clave:** Diseño de software, Desarrollo de software

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.3 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en

**Relaciones:**

- complements → `iso-iec-ieee-90003-2018-8-3-4-verificacion-y-validacion`: El diseño se controla mediante revisiones, verificación y validación (8.3.4).

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.3.4 · Verificación, validación y pruebas del software

- **Slug:** `iso-iec-ieee-90003-2018-8-3-4-verificacion-y-validacion`
- **Numeral en el índice oficial:** 8.3.4 «Design and development controls»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (210/220)

Con la orientación de ISO/IEC/IEEE 90003, comprobar que se aplican controles al diseño del software: revisiones, verificación frente a las entradas y validación para el uso previsto, con resultados conservados.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Plan o estrategia de pruebas con los niveles y criterios de salida que la organización defina.
- Casos de prueba trazados a requisitos y resultados de su ejecución.
- Resultados de pruebas automatizadas o manuales, según la práctica del equipo.
- Resultados de validación en condiciones representativas del uso previsto, mediante usuarios, representantes u otros métodos adecuados.

**3. Técnica y procedimiento sugerido** (292 caracteres; meta editorial 180–350) — Inspección documental, Re-ejecución, Muestreo

Seleccionar requisitos según criticidad (p. ej., cinco). Revisar las evidencias de revisión, verificación frente a requisitos y validación del uso previsto. Acceder a registros técnicos con autorización y solo lectura. Reejecutar pruebas únicamente con autorización en un ambiente controlado.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (189/220)

Sin verificación ni validación el software llega al usuario con defectos o sin resolver su necesidad real, lo que genera reprocesos, pérdida de confianza y posibles incidentes de seguridad.

**5. Palabras clave:** Verificación, Validación, Pruebas de software

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.3 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 8.3.4 Design and development controls (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Relaciones:**

- prerequisite → `iso-iec-ieee-90003-2018-8-6-liberacion-del-software`: La verificación y validación aportan evidencia para la liberación del software, considerando las excepciones debidamente autorizadas.

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.3.6 · Cambios del diseño del software

- **Slug:** `iso-iec-ieee-90003-2018-8-3-6-cambios-del-diseno-del-software`
- **Numeral en el índice oficial:** 8.3.6 «Design and development changes»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (176/220)

Con la orientación de ISO/IEC/IEEE 90003, comprobar que los cambios al diseño del software se identifican, revisan y controlan para que no afecten negativamente la conformidad.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Registro de cambios de diseño con su descripción y justificación.
- Resultado de la revisión del impacto del cambio sobre requisitos, arquitectura e interfaces.
- Autorización del cambio y acciones para prevenir impactos adversos.

**3. Técnica y procedimiento sugerido** (238 caracteres; meta editorial 180–350) — Inspección documental, Muestreo

Seleccionar cambios de diseño del periodo según su alcance (p. ej., tres) y verificar que se registraron, que se revisó su impacto y que fueron autorizados. Comprobar que se actualizaron la documentación de diseño y las pruebas afectadas.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (145/220)

Cambiar el diseño sin control introduce incompatibilidades, incumple requisitos ya validados y deja documentación que no refleja el sistema real.

**5. Palabras clave:** Diseño de software, Control de cambios

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.3 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 8.3.6 Design and development changes (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Relaciones:**

- related → `iso-iec-ieee-90003-2018-8-3-diseno-y-desarrollo-del-software`: Controla los cambios sobre el diseño descrito en la ficha 8.3.

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.4 · Software y servicios de terceros

- **Slug:** `iso-iec-ieee-90003-2018-8-4-software-de-terceros`
- **Numeral en el índice oficial:** 8.4 «Control of externally provided processes, products and services»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (175/220)

Verificar que el software, los componentes y los servicios provistos por terceros (licencias, librerías de código abierto, nube, desarrollo contratado) se evalúan y controlan.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Relación de componentes y librerías de terceros con versión y licencia (p. ej., un inventario o una lista de materiales del software).
- Evaluación de proveedores de software, nube o desarrollo contratado.
- Contratos o acuerdos de nivel de servicio con requisitos de calidad y seguridad.
- Análisis de vulnerabilidades de las dependencias, cuando la organización lo realice.

**3. Técnica y procedimiento sugerido** (273 caracteres; meta editorial 180–350) — Inspección documental, Técnicas de auditoría asistidas por computador (CAAT), Muestreo

Comparar las dependencias declaradas con las utilizadas, mediante revisión documental o herramientas, con autorización y solo lectura. Verificar licencias y riesgos de seguridad. Seleccionar proveedores según criticidad (p. ej., uno) y revisar su evaluación y cumplimiento.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (158/220)

Componentes de terceros sin control introducen vulnerabilidades, incumplimientos de licencias y dependencia de proveedores que pueden interrumpir el servicio.

**5. Palabras clave:** Proveedores externos

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.4 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.5 · Construcción controlada y gestión de configuración

- **Slug:** `iso-iec-ieee-90003-2018-8-5-construccion-y-gestion-de-configuracion`
- **Numeral en el índice oficial:** 8.5 «Production and service provision»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (183/220)

Evaluar que el software se construye bajo condiciones controladas y que sus versiones y elementos de configuración pueden identificarse y recuperarse según las necesidades aplicables.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Identificación de los elementos de configuración y de sus líneas base, en el medio que use la organización.
- Etiquetas o marcas de versión de lo entregado.
- Proceso de construcción definido y repetible (automatizado o manual documentado).

**3. Técnica y procedimiento sugerido** (260 caracteres; meta editorial 180–350) — Técnicas de auditoría asistidas por computador (CAAT), Inspección documental, Re-ejecución

Verificar, con autorización y solo lectura, los mecanismos de identificación y recuperación de las versiones entregadas. Si se reconstruye una versión, hacerlo con autorización en un ambiente aislado y comparar los resultados con lo entregado. Consultar 8.5.6.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (182/220)

Sin gestión de configuración no se sabe qué versión está en producción, los cambios no autorizados pasan sin control y no es posible reconstruir una versión para corregir un defecto.

**5. Palabras clave:** Gestión de configuración, Desarrollo de software

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.5 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en

**Relaciones:**

- complements → `iso-iec-ieee-90003-2018-7-5-3-control-de-versiones`: Las líneas base se apoyan en el control de versiones de los artefactos.
- related → `iso-iec-ieee-90003-2018-8-5-6-control-de-cambios-del-software`: Los cambios sobre los elementos de configuración se controlan según 8.5.6.

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.5.5 · Mantenimiento y soporte del software

- **Slug:** `iso-iec-ieee-90003-2018-8-5-5-mantenimiento-y-soporte`
- **Numeral en el índice oficial:** 8.5.5 «Post-delivery activities»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (164/220)

Evaluar que el mantenimiento y soporte del software consideran los compromisos con el cliente, las obligaciones aplicables y los riesgos asociados a su utilización.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Acuerdo de soporte o mantenimiento con alcance y tiempos de respuesta, cuando exista.
- Registro de solicitudes de soporte con prioridad, fechas y solución.
- Versiones de mantenimiento con sus notas de versión.
- Indicadores de cumplimiento de lo acordado.

**3. Técnica y procedimiento sugerido** (281 caracteres; meta editorial 180–350) — Muestreo, Revisión analítica, Inspección documental

Seleccionar solicitudes de soporte según volumen y prioridad (p. ej., diez). Verificar su tratamiento frente a compromisos y obligaciones aplicables. Analizar tendencias y comprobar los controles de cambios y pruebas pertinentes. Acceder a sistemas con autorización y solo lectura.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (153/220)

Un mantenimiento sin control incumple los acuerdos con el cliente y, si las correcciones se aplican sin pruebas, introduce nuevos defectos en producción.

**5. Palabras clave:** Mantenimiento de software

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.5 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 8.5.5 Post-delivery activities (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.5.6 · Control de cambios del software en operación

- **Slug:** `iso-iec-ieee-90003-2018-8-5-6-control-de-cambios-del-software`
- **Numeral en el índice oficial:** 8.5.6 «Control of changes»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (198/220)

Con la orientación de ISO/IEC/IEEE 90003, comprobar que los cambios al software en operación se revisan y controlan, y que se conserva quién los autorizó, el resultado de su revisión y las acciones.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Solicitudes de cambio con evaluación de impacto y aprobación antes de implementarse.
- Evidencia de pruebas proporcionales al riesgo del cambio.
- Información de la persona que autorizó cada cambio y del resultado de su revisión.

**3. Técnica y procedimiento sugerido** (271 caracteres; meta editorial 180–350) — Muestreo, Inspección documental, Técnicas de auditoría asistidas por computador (CAAT)

Con autorización y acceso de solo lectura, obtener los cambios desplegados y seleccionar una muestra según volumen y criticidad (p. ej., cinco). Verificar su evaluación, aprobación y pruebas pertinentes. Revisar los cambios no autorizados y el tratamiento de emergencias.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (146/220)

Cambios no autorizados o sin pruebas en el software en operación provocan fallas de servicio, pérdida de datos y versiones imposibles de rastrear.

**5. Palabras clave:** Control de cambios, Gestión de configuración

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.5 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 8.5.6 Control of changes (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Relaciones:**

- complements → `iso-iec-ieee-90003-2018-8-5-construccion-y-gestion-de-configuracion`: Los cambios afectan a los elementos de configuración y a sus líneas base.

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.6 · Liberación del software

- **Slug:** `iso-iec-ieee-90003-2018-8-6-liberacion-del-software`
- **Numeral en el índice oficial:** 8.6 «Release of products and services»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (173/220)

Comprobar que la liberación del software cuenta con evidencia de cumplimiento de los criterios de aceptación y autorización, incluidas las excepciones debidamente aprobadas.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Criterios de liberación definidos (p. ej., pruebas aprobadas y defectos críticos resueltos o aceptados).
- Autorizaciones de liberación y excepciones aprobadas por la autoridad pertinente y, cuando corresponda, por el cliente.
- Notas de versión y, según el riesgo, un plan de reversión (rollback) u otra medida de contingencia.
- Registros del despliegue y de su verificación posterior.

**3. Técnica y procedimiento sugerido** (260 caracteres; meta editorial 180–350) — Muestreo, Inspección documental, Técnicas de auditoría asistidas por computador (CAAT)

Seleccionar liberaciones según frecuencia e impacto (p. ej., cinco). Verificar criterios, resultados y autorizaciones, incluidas las excepciones aplicables. Con autorización y acceso de solo lectura, contrastar los registros de despliegue con las aprobaciones.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (167/220)

Liberar sin criterios ni autorización lleva a producción versiones defectuosas, interrumpe el servicio y deja a la organización sin forma rápida de revertir el cambio.

**5. Palabras clave:** Liberación de software, Pruebas de software

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.6 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 8.7 · Gestión de defectos del software

- **Slug:** `iso-iec-ieee-90003-2018-8-7-gestion-de-defectos`
- **Numeral en el índice oficial:** 8.7 «Control of nonconforming outputs»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (162/220)

Evaluar que los defectos del software se identifican, controlan y tratan según su impacto, evitando entregas no conformes sin una decisión debidamente autorizada.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Registro de defectos con severidad, estado y responsable, en la herramienta o el medio que use el equipo.
- Registros del tratamiento de los defectos y verificación de la conformidad cuando se hayan corregido.
- Decisiones autorizadas para liberar con defectos conocidos, sin contravenir obligaciones legales, contractuales o de seguridad.
- Indicadores de defectos por versión y de defectos detectados en producción.

**3. Técnica y procedimiento sugerido** (269 caracteres; meta editorial 180–350) — Técnicas de auditoría asistidas por computador (CAAT), Muestreo, Revisión analítica

Analizar con autorización y solo lectura los registros de defectos. Seleccionar casos según severidad (p. ej., cinco) y verificar su tratamiento y las pruebas aplicables. Revisar concesiones autorizadas y comprobar que respetan las obligaciones legales y contractuales.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (165/220)

Si los defectos no se gestionan, se acumulan, se repiten en nuevas versiones y llegan al usuario, con fallas de servicio, pérdida de datos o incidentes de seguridad.

**5. Palabras clave:** Gestión de defectos, No conformidades

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 8.7 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 9.1 · Medición y evaluación del desempeño del software

- **Slug:** `iso-iec-ieee-90003-2018-9-1-medicion-del-software`
- **Numeral en el índice oficial:** 9.1 «Monitoring, measurement, analysis and evaluation»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (179/220)

Con la orientación de ISO/IEC/IEEE 90003, comprobar que la organización determina qué medir del software y de sus procesos, con qué métodos y cuándo, y que analiza los resultados.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Métricas definidas con fórmula, fuente de datos y frecuencia (un catálogo formal es opcional).
- Resultados periódicos de las métricas.
- Decisiones o acciones derivadas del análisis.

**3. Técnica y procedimiento sugerido** (259 caracteres; meta editorial 180–350) — Revisión analítica, Recálculo, Técnicas de auditoría asistidas por computador (CAAT)

Seleccionar métricas relacionadas con los objetivos (p. ej., densidad de defectos o disponibilidad). Recalcular sus resultados con datos obtenidos con autorización y solo lectura. Verificar su análisis y las decisiones o acciones adoptadas cuando corresponda.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (138/220)

Sin métricas confiables la organización no sabe si su software mejora o empeora, y decide sobre calidad y plazos a partir de percepciones.

**5. Palabras clave:** Medición del software

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 9 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 9.1 Monitoring, measurement, analysis and evaluation (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 9.2 · Auditoría interna de los procesos de software

- **Slug:** `iso-iec-ieee-90003-2018-9-2-auditoria-interna-de-procesos-de-software`
- **Numeral en el índice oficial:** 9.2 «Internal audit»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (195/220)

Con la orientación de ISO/IEC/IEEE 90003, comprobar que las auditorías internas cubren los procesos del ciclo de vida del software con auditores técnicamente competentes, objetivos e imparciales.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Programa de auditoría que incluye procesos del ciclo de vida del software (requisitos, desarrollo, pruebas, liberación y soporte).
- Competencia técnica en software del equipo auditor o de un experto técnico.
- Selección de auditores que asegure la objetividad y la imparcialidad del proceso.
- Hallazgos sobre los procesos de software y su seguimiento.

**3. Técnica y procedimiento sugerido** (280 caracteres; meta editorial 180–350) — Inspección documental, Muestreo

Revisar el programa y seleccionar informes según riesgo (p. ej., dos). Comprobar cobertura, competencia del equipo, objetividad e imparcialidad, así como el seguimiento de hallazgos. Si se requiere acceder a sistemas o evidencias técnicas, hacerlo con autorización y solo lectura.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (158/220)

Auditar una organización de software sin conocimiento técnico deja sin examinar los procesos donde se originan los defectos y produce hallazgos superficiales.

**5. Palabras clave:** Programa de auditoría, Ciclo de vida del software

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents, clause 9 (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 9.2 Internal audit (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 10.2 · No conformidad y acción correctiva en el software

- **Slug:** `iso-iec-ieee-90003-2018-10-2-accion-correctiva-en-software`
- **Numeral en el índice oficial:** 10.2 «Nonconformity and corrective action»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (168/220)

Evaluar el tratamiento de las no conformidades del software, la necesidad de eliminar sus causas y la eficacia de las acciones correctivas cuando se hayan implementado.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Registro de no conformidades del software o de sus procesos (p. ej., incidentes en producción o defectos escapados).
- Corrección del defecto (p. ej., un parche) registrada por separado de la acción correctiva sobre la causa en el proceso.
- Evaluación de causas, posibles no conformidades similares y resultados de las acciones correctivas implementadas.

**3. Técnica y procedimiento sugerido** (280 caracteres; meta editorial 180–350) — Muestreo, Inspección documental

Seleccionar no conformidades según su impacto (p. ej., cinco). Verificar su corrección, evaluación de causas y problemas similares. Comprobar la necesidad de acciones correctivas y su eficacia cuando se implementen. Acceder a registros de sistemas con autorización y solo lectura.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (116/220)

Corregir defectos uno a uno sin atacar su causa en el proceso hace que fallas similares reaparezcan en cada versión.

**5. Palabras clave:** No conformidades, Gestión de defectos

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents (chapter 10 not visible in the preview) (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 10.2 Nonconformity and corrective action (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Relaciones:**

- related → `iso-iec-ieee-90003-2018-8-7-gestion-de-defectos`: Los defectos gestionados en 8.7 alimentan el análisis de causas.

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---

## 10.3 · Mejora continua de los procesos de software

- **Slug:** `iso-iec-ieee-90003-2018-10-3-mejora-continua-del-software`
- **Numeral en el índice oficial:** 10.3 «Continual improvement»
- **Estado:** Verificada y publicable
- **Naturaleza de la norma:** Orientación para aplicar ISO 9001 (no añade requisitos)
- **Revisada por:** Henry Estrada (2026-12-02T22:49:55.582Z)
- **Historial de revisión:**
  - 2026-12-02T22:49:55.582Z · aprobada por Henry Estrada

**1. Objetivo de control** (172/220)

Evaluar cómo la organización mejora continuamente la adecuación y eficacia de sus procesos de software, aprovechando resultados, experiencias y oportunidades identificadas.

**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)

- Mejoras de los procesos de software identificadas con su origen (p. ej., métricas, auditorías, retrospectivas o incidentes).
- Mejoras implementadas y evidencia cuantitativa o cualitativa de sus resultados.
- Lecciones aprendidas de los proyectos incorporadas a los procesos de la organización.

**3. Técnica y procedimiento sugerido** (275 caracteres; meta editorial 180–350) — Inspección documental, Indagación o entrevista, Muestreo

Seleccionar mejoras según su impacto (p. ej., tres). Rastrear su origen, implementación y resultados mediante evidencia objetiva. Entrevistar a responsables sobre la incorporación de lecciones aprendidas. Acceder a herramientas de seguimiento con autorización y solo lectura.

> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.

**4. Riesgo asociado** (159/220)

Sin mejora de los procesos, los equipos repiten los mismos errores en cada proyecto y las lecciones aprendidas se pierden al cambiar de proyecto o de personal.

**5. Palabras clave:** Mejora continua, Ciclo de vida del software

**Fuentes:**

- ISO/IEC/IEEE 90003:2018(en) — índice (vista previa pública en ISO OBP) — Table of contents (chapter 10 not visible in the preview) (consultada: 2026-12-02) — https://www.iso.org/obp/ui/#iso:std:iso-iec-ieee:90003:ed-1:v1:en
- ISO/IEC/IEEE 90003:2018(E) — vista previa oficial de IEC (portada e índice), distribuida por VDE VERLAG — IEC preview, table of contents, clause 10.3 Continual improvement (consultada: 2026-12-02) — https://www.vde-verlag.de/iec-normen/preview-pdf/info_isoiecieee90003%7Bed1.0%7Den.pdf

**Relaciones:**

- prerequisite → `iso-iec-ieee-90003-2018-9-1-medicion-del-software`: Las métricas del software muestran qué procesos mejorar y si la mejora funcionó.
- related → `iso-iec-ieee-90003-2018-10-2-accion-correctiva-en-software`: Las acciones correctivas atacan causas puntuales; la mejora continua cambia los procesos de forma general.

**Lista de revisión:**

- [ ] El numeral y el título coinciden con el índice oficial de esta edición.
- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.
- [ ] Las evidencias y el procedimiento son concretos y verificables.
- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________

---
