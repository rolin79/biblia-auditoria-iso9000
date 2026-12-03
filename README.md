# Biblia de Auditoría de Sistemas — Familia ISO 9000

Aplicativo web académico de **consulta rápida** para auditar sistemas de gestión con base en la familia ISO 9000. Cada ficha resume un numeral en cinco campos:

1. norma y numeral;
2. objetivo de control;
3. evidencias esperadas;
4. técnica o prueba de auditoría;
5. riesgo asociado.

Un buscador dinámico y un índice de palabras clave llevan directamente a las fichas.

| | |
|---|---|
| Institución | Corporación Universitaria Empresarial de Salamanca — UniSalamanca |
| Programa | Ingeniería de Sistemas |
| Asignatura | Auditoría de Sistemas (SEP079) |
| Docente | Mauricio Javier Bertel Dominguez |
| Grupo | 7 |
| Tema | Familia ISO 9000 |
| Integrantes | Henry Alexander Estrada Velandia · Duván Aponte Ramirez · Javier Danilo Tovar Bernal · Jhon Alexis Ferla Perez · Rafael Ricardo Zuñiga Mora |
| Examen y sustentación | 4 de diciembre de 2026 |
| Aplicativo en línea | https://iso.henryestradaadvisory.com.co |
| Repositorio público | https://github.com/rolin79/biblia-auditoria-iso9000 |

## Cobertura normativa

| Norma (edición base) | Naturaleza | Fichas |
|---|---|---:|
| ISO 9001:2015, sistemas de gestión de la calidad | Requisitos | 47 |
| ISO 19011:2018, directrices para la auditoría de sistemas de gestión | Directrices | 21 |
| ISO/IEC/IEEE 90003:2018, aplicación de ISO 9001 al software | Orientación | 20 |
| **Total** | | **88** |

- **Índice:** 45 palabras clave (15 de ISO 9001, 15 de ISO 19011, 12 de ISO/IEC/IEEE 90003 y 3 transversales), todas con fichas.
- **Contenido de las fichas:** 295 evidencias y 59 relaciones entre fichas de la misma edición.
- **Actualizaciones 2026:** una sección informativa resume la publicación de ISO 9001:2026 e ISO 19011:2026. Las fichas siguen las ediciones base.

## Funcionalidades

- **Buscador en tiempo real** (debounce de 250 ms, cancela las solicitudes anteriores). Busca por tema, palabra clave, sinónimo o sigla («NC», «PHVA») y por numeral exacto («8.5.6»), también con la norma delante («ISO 90003 8.6»).
- Ignora tildes, mayúsculas y espacios extra. Reconoce singular y plural, y corrige errores de digitación con el vocabulario del catálogo («trasabilidad» → «trazabilidad»), avisando de la corrección.
- **Índice de palabras clave** con navegación directa a las fichas vinculadas.
- **Filtros combinables:** norma, edición, capítulo, naturaleza y palabra clave. El estado se guarda en la URL.
- **Fichas** con los cinco campos, fuente y edición explícitas, y fichas relacionadas.
- **Catálogo por norma**, página de actualizaciones 2026 y página «Acerca de».
- **API REST de solo lectura** (`/api/v1`), documentada en `docs/openapi.yaml`.
- Diseño responsive, modo claro y oscuro, navegación por teclado.

## Arquitectura y tecnologías

Monolito modular: presentación, aplicación, dominio, persistencia e infraestructura. El navegador nunca accede a la base de datos.

- **Aplicación:** Next.js 16 (App Router), React 19, TypeScript estricto, Tailwind CSS 4, componentes shadcn/Radix, TanStack Query.
- **Datos:** PostgreSQL 17, con búsqueda de texto completo en español, `unaccent`, `pg_trgm` y vistas materializadas. Prisma 7 para migraciones y seed.
- **Seguridad:**
  - rol de base de datos de solo lectura para la aplicación y rol separado para migraciones;
  - Row Level Security;
  - consultas parametrizadas y validación con Zod;
  - cabeceras de seguridad (CSP, HSTS en producción) y límite de solicitudes.
- **Contenido:** archivos `data/*.json` validados antes de cargarse. Solo se publican las fichas con revisión humana registrada.
- **Pruebas:** Vitest (unitarias e integración contra PostgreSQL real) y un evaluador de relevancia del buscador.
- **Contenedores:** Docker Compose para PostgreSQL en desarrollo. En producción se prevé Caddy como proxy inverso con HTTPS.

Las decisiones de diseño están en `docs/adr/`, la arquitectura en `docs/architecture.md` y el funcionamiento y la evaluación del buscador en `docs/buscador-nota-tecnica.md`.

## Requisitos previos

- Node.js 24 (`.nvmrc`) y pnpm 10 (`corepack enable`).
- Docker Desktop o Docker Engine con Docker Compose.
- Puerto local 5433 libre: PostgreSQL se publica solo en `127.0.0.1`.

## Ejecución desde un clon limpio

```bash
# 1. Dependencias (también genera el cliente de Prisma)
pnpm install

# 2. Variables de entorno: copiar la plantilla y reemplazar las contraseñas de ejemplo
cp .env.example .env

# 3. Base de datos local (PostgreSQL 17 en Docker; crea los roles de la app y de migraciones)
pnpm db:up

# 4. Migraciones y carga del catálogo (88 fichas)
pnpm db:migrate
pnpm db:seed

# 5. Desarrollo en http://localhost:3000
pnpm dev
```

Para un build de producción local: `pnpm build` y luego `pnpm start`. Para detener la base de datos sin borrar los datos: `pnpm db:down`.

### Variables de entorno

`.env.example` documenta todas las variables. Cada contraseña de ejemplo debe sustituirse por un valor propio. Nunca se versiona el archivo `.env`. Valores ficticios de referencia:

```dotenv
NODE_ENV=development
APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
POSTGRES_PASSWORD=cambia-esta-clave-superusuario
HEA_ISO_MIGRATOR_PASSWORD=cambia-esta-clave-migrador
HEA_ISO_APP_PASSWORD=cambia-esta-clave-app
DATABASE_URL=postgresql://hea_iso_app:cambia-esta-clave-app@127.0.0.1:5433/hea_iso_db?schema=public
DIRECT_URL=postgresql://hea_iso_migrator:cambia-esta-clave-migrador@127.0.0.1:5433/hea_iso_db?schema=public
```

- `DATABASE_URL` usa el rol de solo lectura (`hea_iso_app`) con el que se ejecuta la aplicación.
- `DIRECT_URL` usa el rol de migraciones (`hea_iso_migrator`), que solo emplean Prisma y el seed.

## Pruebas y calidad

| Comando | Qué hace |
|---|---|
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `next typegen` y TypeScript (`tsc --noEmit`) |
| `pnpm test` | Pruebas unitarias |
| `pnpm test:integration` | Pruebas de integración contra PostgreSQL real: crea la base `hea_iso_test` con datos de prueba. Requiere `pnpm db:up` |
| `pnpm test:all` | Unitarias e integración |
| `pnpm content:validate` | Valida el catálogo de `data/` sin base de datos (`--release` exige las metas de entrega) |
| `pnpm search:eval:check` | Evalúa la relevancia del buscador sobre el catálogo cargado (requiere la base con el seed) |
| `pnpm build` | Build de producción (no necesita base de datos) |

## Uso de inteligencia artificial

> Este aplicativo fue desarrollado como proyecto académico del Grupo 7, utilizando herramientas de inteligencia artificial como apoyo para la arquitectura, programación, documentación, pruebas y revisión técnica. Las decisiones de implementación y las aprobaciones académicas del contenido fueron supervisadas y autorizadas por el responsable humano del proyecto.

## Fuentes normativas y limitaciones

- Las fichas son **síntesis originales** con fines académicos. **No reproducen el texto de las normas.**
- Los numerales y títulos se contrastaron con fuentes oficiales: el catálogo de ISO, la norma nacional adoptada idéntica y la vista previa oficial de un coeditor. La fuente de cada ficha se registra con su fecha de consulta.
- En algunos casos **solo se consultaron índices o vistas previas oficiales, no el texto completo de la norma**. Es el caso de ISO/IEC/IEEE 90003:2018 (ver `docs/normative-validation.md` y ADR-0010/ADR-0011).
- Para consultar el texto oficial hay que adquirirlo a ISO o al organismo nacional de normalización.

## Revisión académica, no certificación

Cada ficha publicada tiene una **revisión humana académica** registrada (revisor, fecha e historial en `data/audit-cards.json`). Esa revisión **no es una certificación oficial**.

El aplicativo no declara ni certifica el cumplimiento de ninguna norma, no sustituye a las normas oficiales y no está respaldado por ISO, IEC, IEEE, ICONTEC ni UniSalamanca.

## Licencia

- El **código fuente propio** se distribuye con licencia **MIT** (`LICENSE`). Titular declarado: Henry Alexander Estrada Velandia.
- **Excluidos de la MIT** (ver `NOTICE.md`):
  - el contenido académico y las síntesis normativas (con permiso para ejecutar y evaluar académicamente el aplicativo);
  - los logos y la marca de Henry Estrada Advisory;
  - la identidad institucional de UniSalamanca;
  - las publicaciones de ISO, IEC, IEEE e ICONTEC;
  - los componentes de terceros, que conservan sus propias licencias.
