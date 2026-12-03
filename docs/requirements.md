# Análisis de requisitos — Biblia de Auditoría de Sistemas (Familia ISO 9000)

**Grupo 7**, Auditoría de Sistemas (SEP079), Ingeniería de Sistemas, UniSalamanca.
**Fuentes de requisitos:** (I) guía del instructor `Examen_Final_Auditoria_de_Sistemas.pdf`, que **tiene prioridad**; (P) especificación técnica del propietario; (D) decisiones del propietario del 2026-12-02.

## 1. Requisitos del instructor (I), transcritos y numerados
| ID | Requisito | Sección del PDF |
|---|---|---|
| I-01 | Aplicación funcional de consulta rápida sobre la Familia ISO 9000 (ISO 9001, ISO 19011, ISO/IEC 90003) | §1, §2 (grupo 7) |
| I-02 | Solo de consulta: sin módulos transaccionales, sin generadores de informes complejos y sin simuladores | §3.1 |
| I-03 | Buscador dinámico que filtra en tiempo real por palabras clave, numerales, controles o conceptos | §3.2 |
| I-04 | Índice visible de palabras clave estratégicas: **mínimo 15 y máximo 50** | §3.2 |
| I-05 | Navegación directa: al hacer clic en una palabra clave o al buscar, se muestran las fichas vinculadas | §3.2 |
| I-06 | Ficha en forma de tarjeta resumida. La guía exige al menos 3 de los 5 campos; **la rúbrica en nivel excelente exige los 5** | §3.3, §5 |
| I-07 | Campo 1: Norma / Numeral / Apartado exacto | §3.3 |
| I-08 | Campo 2: Objetivo de control (máximo 2 líneas) | §3.3 |
| I-09 | Campo 3: Evidencia esperada (viñetas cortas) | §3.3 |
| I-10 | Campo 4: Prueba o técnica concreta (inspección, indagación, observación, re-ejecución, CAAT) | §3.3 |
| I-11 | Campo 5: Riesgo asociado (máximo 2 líneas) | §3.3 |
| I-12 | Stack libre, pero 100 % funcional el día de la evaluación | §4.1 |
| I-13 | Código completo en un **GitHub público**, con un README.md breve que tenga instrucciones o el enlace de despliegue | §4.1 |
| I-14 | Un solo PDF que contenga **exclusivamente** la portada (universidad, asignatura, docente, grupo, tema e integrantes) y el enlace al repositorio (más la URL de despliegue si aplica) | §4.2 |
| I-15 | Sin manuales técnicos, de usuario ni documentos teóricos en la entrega | §4.2 |
| I-16 | Sustentación de máximo 5 minutos, con búsquedas en vivo del docente | §4.3 |
| I-17 | Rúbrica: rigor técnico y síntesis 40 %, buscador 30 %, cobertura 15 %, sustentación y entrega 15 % | §5 |

### Implicaciones de la rúbrica (nivel excelente)
- **Rigor (40 %)**: los 5 campos en **todas** las fichas, alta precisión y sin texto literal copiado. Es lo que más pesa: el contenido importa más que la infraestructura.
- **Buscador (30 %)**: filtra en tiempo real **sin fallos** y el índice responde **de inmediato**. Por eso se necesita latencia baja, tolerancia a tildes y errores de digitación, y numerales exactos.
- **Cobertura (15 %)**: de 15 a 50 palabras, cubriendo los capítulos fundamentales de las **tres** normas, sin concentrarse en uno solo.
- **Entrega (15 %)**: repositorio público funcional y demo fluida. Hay que tener un **plan B local** por si falla internet.

## 2. Requisitos funcionales (P)
| ID | Nombre | Resumen |
|---|---|---|
| RF-001 | Página principal | Identidad, buscador central, índice, filtros, acceso a las 3 normas, número **real** de fichas, enlace corporativo e información académica |
| RF-002 | Buscador dinámico | Debounce de unos 250 ms; sin distinguir tildes ni mayúsculas; sinónimos; coincidencias parciales; tolerancia a errores de digitación (trigramas); numeral exacto; ranking; cancelación de solicitudes obsoletas (AbortController); paginación; estados de carga, error y sin resultados; filtros en la URL; consulta a la BD real |
| RF-003 | Índice interactivo | **45** palabras visibles, cada una con 1 o más fichas verificadas. Los sinónimos no suman palabras |
| RF-004 | Filtros combinados | Norma, **edición** (selector, decisión D-01), capítulo, dominio, palabra clave y tipo (requisito / directriz / orientación) |
| RF-005 | Fichas | Los 5 campos; evidencias de 2 a 4 viñetas; fuente y edición explícitas; sin truncar en móvil |
| RF-006 | Catálogo por norma | Nombre, edición, propósito, naturaleza, capítulos, fichas, palabras clave y referencias |
| RF-007 | Relaciones | Navegar entre fichas relacionadas **solo dentro de la misma edición** y con una justificación documentada |
| RF-008 | Acerca del proyecto | Universidad, programa, asignatura, grupo, integrantes, objetivo, fuentes, enlace a GitHub, enlace a HEA y aviso académico. **No inventar nombres** |
| RF-009 | Actualizaciones normativas 2026 (D-01) | Página que resume ISO 9001:2026 e ISO 19011:2026 con fuentes oficiales, fechas de publicación y transición, y la diferencia frente a las ediciones base |
| RF-010 | Integración corporativa | «Volver a Henry Estrada Advisory» visible; opción «Normas ISO» en el sitio corporativo con un `<a href>` HTTPS (sin iframe ni redirección por JS) |

## 3. Requisitos no funcionales (P)
| ID | Categoría | Requisito |
|---|---|---|
| RNF-01 | Arquitectura | Monolito modular con capas de presentación, aplicación, dominio, persistencia e infraestructura. El frontend nunca accede a PostgreSQL directamente |
| RNF-02 | API | REST de solo lectura bajo `/api/v1`, con contrato `{success,data,meta}` / `{success:false,error}` y OpenAPI 3.1. Solo GET/HEAD/OPTIONS |
| RNF-03 | Seguridad | OWASP Top 10 / ASVS como referencia; Zod; consultas parametrizadas; CSP; HSTS; rate limiting; request-id; sin stack traces; STRIDE |
| RNF-04 | Datos | PostgreSQL 17, Prisma migrations, FTS en español + unaccent + pg_trgm, GIN, UUID, FK, UNIQUE, CHECK y RLS |
| RNF-05 | Privilegios | BD `hea_iso_db`; rol `hea_iso_app` (solo SELECT de lo publicado) y rol `hea_iso_migrator` (DDL y carga) |
| RNF-06 | Rendimiento | p95 de la API de búsqueda < 300 ms; LCP ≤ 2,5 s; CLS ≤ 0,1; INP ≤ 200 ms; 20 resultados por defecto y 50 como máximo. **Se declara cumplido solo con mediciones** |
| RNF-07 | Accesibilidad | WCAG 2.2 AA (teclado, foco, contraste, etiquetas); mobile-first; modo claro y oscuro |
| RNF-08 | Contenedores | Dockerfile multi-stage sin root; compose con `iso-app` + `iso-db`; redes `hea_iso_internal` y `hea_proxy`; límites; healthchecks |
| RNF-09 | Calidad | Vitest, Playwright, axe, Lighthouse y ZAP baseline; cobertura ≥ 80 % en la lógica crítica |
| RNF-10 | Portabilidad | Sin depender de Vercel ni Render; destino: servidor propio con Caddy como proxy inverso |
| RNF-11 | Privacidad | No guardar búsquedas ni datos personales; logs independientes |
| RNF-12 | Licencia | MIT **solo** para el código fuente propio (aprobado con condiciones el 2026-12-02, D-07; titulares por confirmar). **Contenido académico y síntesis normativas, logos y marca HEA, identidad UniSalamanca, normas de ISO, IEC, IEEE e ICONTEC y componentes de terceros excluidos de la MIT** |

## 4. Restricciones (fuera de alcance)
Autenticación o registro, transacciones, simuladores, informes complejos, carga de evidencias, flujos de aprobación, evaluación automática de cumplimiento, chatbots o IA en producción, endpoints de escritura, Elasticsearch o bases vectoriales, y cualquier componente o credencial de otros proyectos.

## 5. Decisiones del propietario (D) — 2026-12-02
| ID | Decisión |
|---|---|
| D-01 | Ediciones: estrategia mixta (base 2015/2018/2018), sección «Actualizaciones 2026», selector de edición, BD multiedición y sin mezclar numerales |
| D-02 | Repositorio Git **independiente**, fuera del repositorio del sitio corporativo. En el sitio corporativo solo se modifica la navegación |
| D-03 | Docker Desktop con WSL 2 y PostgreSQL 17 en contenedor, sin afectar otros motores de bases de datos instalados en el equipo. Puerto de la BD publicado solo en `127.0.0.1` |
| D-04 | Logos HEA (navy y blanco) autorizados sin modificaciones: navy en modo claro y blanco en modo oscuro. UniSalamanca debe quedar visible. Logos excluidos de la MIT |

### Decisiones del bloque 1 de remediación (2026-12-02)
| ID | Decisión |
|---|---|
| D-05 | **Publicación (alternativa B):** este repositorio se conserva como repositorio privado de desarrollo, mantenimiento y auditoría, con todos sus commits, hashes y registros de aprobación. El repositorio académico público será independiente y limpio: se genera con un manifiesto explícito de archivos permitidos, sin copiar `.git`, sin reescribir historial, sin borrar commits y sin force push. Debe contener todo lo necesario para ejecutar, compilar, configurar, probar y reproducir el aplicativo |
| D-06 | **Cuenta de GitHub:** cuenta personal del propietario. Nombre propuesto del repositorio público: `biblia-auditoria-iso9000`. El remoto se crea solo con autorización expresa. Los commits nuevos usan el correo noreply de GitHub, configurado solo en este repositorio |
| D-07 | **Licencia:** MIT solo para el código fuente propio sobre el que haya derechos suficientes. **No** se aplica CC BY ni CC BY-NC al contenido. El contenido académico y las síntesis normativas quedan fuera de la MIT, con permiso para ejecutar y evaluar académicamente el aplicativo. Titulares por confirmar; no se atribuyen derechos a todos los integrantes solo por pertenecer al grupo |
| D-08 | **Revisor:** se conserva el nombre del revisor humano en los registros públicos (`reviewedBy`, `reviewedAt`, `reviewHistory`). La revisión es académica, no una certificación oficial |
| D-09 | **Uso de IA:** el README declarará de forma transparente el uso de herramientas de IA como apoyo. Las decisiones y aprobaciones las supervisa y autoriza el responsable humano. No se afirma que las normas se hayan verificado íntegramente cuando solo se consultaron índices o vistas previas |
| D-10 | **Logos HEA en el repositorio público:** autorizados solo para el funcionamiento de este aplicativo, con los archivos originales sin modificar y excluidos de la MIT. El aplicativo no se presenta como producto oficial de ISO ni de la universidad |
| D-11 | **Privacidad:** en los archivos públicos se generalizan las referencias empresariales. No se publican referencias a otros proyectos, rutas locales, correos personales, credenciales, configuración privada del servidor, información de clientes, respaldos, instrucciones internas ni hallazgos de seguridad abiertos. El proveedor de alojamiento se describe de forma genérica. Se conservan las referencias técnicas necesarias (PostgreSQL, Docker, Prisma, Next.js, Caddy) |

## 6. Datos académicos

**Definitivos, confirmados por el propietario el 2026-12-02 (bloque 2):**

| Campo | Valor |
|---|---|
| Universidad | Corporación Universitaria Empresarial de Salamanca — UniSalamanca |
| Programa | Ingeniería de Sistemas |
| Asignatura | Auditoría de Sistemas (SEP079) |
| Docente | Mauricio Javier Bertel Dominguez |
| Grupo | 7 |
| Tema | Familia ISO 9000 |
| Nombre del proyecto | Biblia de Auditoría de Sistemas |
| Integrantes | Henry Alexander Estrada Velandia; Duván Aponte Ramirez; Javier Danilo Tovar Bernal; Jhon Alexis Ferla Perez; Rafael Ricardo Zuñiga Mora |
| Examen y sustentación | 4 de diciembre de 2026 |
| Titular declarado del código propio | Henry Alexander Estrada Velandia, en la medida en que los derechos le correspondan (D-12) |
| Cuenta de GitHub | Cuenta personal del propietario (D-06). Repositorio previsto: `biblia-auditoria-iso9000`, **no creado** |

### Decisiones del bloque 2 (2026-12-02)
| ID | Decisión |
|---|---|
| D-12 | **Titularidad:** el copyright del código propio es «Copyright (c) 2026 Henry Alexander Estrada Velandia» y la MIT se aplica solo a ese código. La titularidad del código se distingue de la participación académica de los cinco integrantes. No se aplica CC BY ni CC BY-NC al contenido |
| D-13 | **Servidor de despliegue:** el VPS ya está aprovisionado. Sus datos operativos (dirección, acceso y claves) constan solo en documentación privada; en los documentos públicos el servidor se describe de forma genérica. Disponer del servidor **no autoriza** acceder a él, configurarlo ni desplegar. Será un servidor compartido por varios proyectos, así que antes de intervenirlo habrá que presentar un inventario y un plan de aislamiento |

**Pendientes (no inventar):**
- URL pública definitiva del repositorio (se verifica cuando se cree, con autorización).
- URL de despliegue (subdominio previsto; no existe hasta desplegar).
- Características de CPU, RAM, almacenamiento y plan contratado del servidor.
