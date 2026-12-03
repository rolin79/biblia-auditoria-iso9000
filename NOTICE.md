# Avisos, alcance de la licencia y exclusiones

**Biblia de Auditoría de Sistemas** es un proyecto académico del Grupo 7. Corresponde a la asignatura Auditoría de Sistemas (SEP079) del programa de Ingeniería de Sistemas de la Corporación Universitaria Empresarial de Salamanca (UniSalamanca).

## 1. Código fuente propio: licencia MIT

La licencia MIT de `LICENSE` cubre **solo el código fuente propio**:

- `src/`, salvo los recursos de los apartados 3 y 4.
- `scripts/`, `prisma/`, `tests/` e `infrastructure/`.
- Los archivos de configuración del repositorio.

**Titular declarado de los derechos sobre el código propio:** Henry Alexander Estrada Velandia, en la medida en que dichos derechos le correspondan.

**Participación académica:** el proyecto se presentó como trabajo del Grupo 7, integrado por:

- Henry Alexander Estrada Velandia;
- Duván Aponte Ramirez;
- Javier Danilo Tovar Bernal;
- Jhon Alexis Ferla Perez;
- Rafael Ricardo Zuñiga Mora.

La titularidad declarada del código no limita ni sustituye su participación académica. A la vez, pertenecer al grupo no atribuye por sí solo derechos de autor sobre el código.

El código se desarrolló con apoyo de herramientas de inteligencia artificial, bajo supervisión humana (ver README).

## 2. Contenido académico: excluido de la licencia MIT

Este apartado cubre:

- las fichas de auditoría y sus síntesis normativas (`data/*.json`);
- los documentos de revisión de contenido (`docs/content-review/`);
- la documentación académica.

**No** se licencian bajo MIT ni bajo una licencia abierta de contenido. Todos los derechos quedan reservados a sus autores, con estos permisos:

- **Se permite** consultar el contenido y reproducirlo dentro del repositorio en la medida necesaria para **ejecutar, compilar, configurar, probar y evaluar académicamente** el aplicativo. Esto incluye cargarlo en una base de datos local con `pnpm db:seed`.
- **No se permite** redistribuirlo ni explotarlo comercialmente fuera de ese fin sin autorización de sus titulares.
- Las fichas son **síntesis originales**: no reproducen el texto de las normas. Su revisión es **académica**, registrada con nombre y fecha (`reviewedBy`, `reviewedAt`, `reviewHistory`). **No es una certificación oficial** ni constituye cumplimiento de ninguna norma.

## 3. Marca e identidad de Henry Estrada Advisory: excluidas de la licencia MIT

| Elemento | Ubicación | Condiciones |
|---|---|---|
| Logo azul marino (modo claro) y logo blanco (modo oscuro) | `public/brand/` | Su titular autoriza su uso **solo para el funcionamiento de este aplicativo**. Se conservan los archivos originales, sin modificar proporciones, colores ni transparencia. No se pueden reutilizar, modificar ni redistribuir fuera de este aplicativo |
| Nombre, marca e identidad corporativa | Interfaz y documentación | Todos los derechos reservados a su titular |
| Material empresarial privado | **No incluido** en el repositorio | — |

## 4. Identidad institucional de UniSalamanca: excluida

El nombre de la Corporación Universitaria Empresarial de Salamanca (UniSalamanca) solo se usa como identificación académica del proyecto. No se incluye su logo. El aplicativo **no es un producto oficial de la universidad** ni de ISO.

## 5. Normas y publicaciones de terceros: excluidas

ISO 9001, ISO 19011, ISO/IEC/IEEE 90003, sus adopciones nacionales (por ejemplo, las NTC de ICONTEC) y las demás publicaciones de ISO, IEC, IEEE e ICONTEC son obras protegidas de sus titulares.

- El repositorio **no incluye** su texto.
- De las fuentes oficiales consultadas solo se toman numerales y títulos de apartados, como referencia.
- En algunos casos solo se consultaron índices o vistas previas oficiales, no el texto completo (ver `docs/normative-validation.md`).
- Para consultar el texto oficial hay que adquirirlo a ISO o al organismo nacional correspondiente.

## 6. Componentes de terceros

Conservan sus propias licencias. Lista verificada el 2026-12-02 con `pnpm licenses list` y contra las fuentes de cada proyecto:

| Componente | Licencia | Dónde aparece | Obligación |
|---|---|---|---|
| Dependencias de npm (`pnpm-lock.yaml`) | Mayoría MIT, ISC, Apache-2.0 y BSD | Código fuente: solo se versiona el lockfile, no el código de terceros | Ninguna adicional al publicar el código |
| Paquetes incluidos en el build `standalone` (next, react, react-dom, pg, pino, @prisma/client, @swc/helpers, styled-jsx, semver, sharp…) | MIT, Apache-2.0 e ISC | Artefacto compilado e imagen de contenedor | Incluir sus avisos y textos de licencia **al distribuir** el artefacto. El trazado de Next no copia los archivos de licencia; se generará un archivo `THIRD_PARTY_NOTICES` en el build |
| sharp / libvips (`@img/sharp-*`) | Apache-2.0 y **LGPL-3.0-or-later** (libvips) | Optimización de imágenes; incluido en el build `standalone` | Al distribuir el artefacto: aviso y texto de la LGPL, y posibilidad de sustituir la biblioteca (enlace dinámico) |
| Fuentes Manrope (© 2018 The Manrope Project Authors) y Public Sans (© 2015 The Public Sans Project Authors) | SIL Open Font License 1.1 | `next/font/google` las descarga al compilar y la aplicación las sirve como `.woff2` | Conservar el aviso de copyright y la licencia OFL. No vender las fuentes por separado |
| Íconos Lucide (`lucide-react` y favicon `src/app/icon.svg`, ícono «shield-check») | ISC (© Lucide Icons and Contributors). Los íconos derivados de Feather están bajo **MIT** (© 2013-present Cole Bemis) | Código cliente servido al navegador y favicon | Conservar los avisos ISC y MIT |
| Radix UI, TanStack Query, Zod, class-variance-authority, cn | MIT | Código cliente servido al navegador | Conservar el aviso MIT |

## 7. Uso de las normas y descargo

Este aplicativo es un proyecto académico de consulta. No sustituye a las normas oficiales, no declara cumplimiento ni certificación y no está respaldado por ISO, IEC, IEEE, ICONTEC ni UniSalamanca.
