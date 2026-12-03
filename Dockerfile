# Imagen de producción del aplicativo (Next.js standalone) y de la herramienta de migraciones.
#
#   docker build --target runner -t hea-iso-app:<commit> \
#     --build-arg NEXT_PUBLIC_APP_URL=https://iso.example.com \
#     --build-arg NEXT_PUBLIC_CORPORATE_URL=https://www.example.com .
#   docker build --target tools  -t hea-iso-tools:<commit> .
#
# Procedencia: la imagen se construye SIEMPRE desde un commit de este repositorio (fuente de las
# migraciones originales). Nunca se mezclan migraciones de la copia pública en el mismo entorno.
# Ningún secreto entra en la imagen: las variables NEXT_PUBLIC_* son URLs públicas.

ARG NODE_IMAGE=node:24.14.0-alpine

FROM ${NODE_IMAGE} AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH NEXT_TELEMETRY_DISABLED=1
RUN corepack enable && corepack prepare pnpm@10.34.9 --activate
WORKDIR /app

# --- Dependencias (capa cacheable) ---
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml prisma.config.ts ./
COPY prisma/schema.prisma prisma/schema.prisma
RUN pnpm install --frozen-lockfile

# --- Compilación ---
FROM deps AS build
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_CORPORATE_URL
ENV NODE_ENV=production \
    NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL} \
    NEXT_PUBLIC_CORPORATE_URL=${NEXT_PUBLIC_CORPORATE_URL}
COPY . .
RUN test -n "$NEXT_PUBLIC_APP_URL" && test -n "$NEXT_PUBLIC_CORPORATE_URL" \
 && pnpm exec prisma generate && pnpm build \
 && node scripts/third-party-notices.mjs /app/THIRD_PARTY_NOTICES.txt

# --- Herramienta de operación: migraciones y seed (contenedor efímero, no expuesto) ---
FROM deps AS tools
ENV NODE_ENV=production
COPY prisma ./prisma
COPY data ./data
COPY scripts ./scripts
COPY src ./src
COPY tsconfig.json ./
# Archivos de root y legibles: el usuario node solo necesita leerlos (sin chown -R, muy lento).
RUN pnpm exec prisma generate
# Sin pnpm en ejecución: corepack intentaría descargarlo y la red interna no tiene salida.
ENV HOME=/tmp PATH=/app/node_modules/.bin:$PATH
USER node
CMD ["prisma", "migrate", "deploy"]

# --- Ejecución ---
FROM ${NODE_IMAGE} AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# Avisos de terceros (AUD-30): dentro de la imagen y publicados en /THIRD_PARTY_NOTICES.txt.
COPY --from=build --chown=node:node /app/THIRD_PARTY_NOTICES.txt ./THIRD_PARTY_NOTICES.txt
COPY --from=build --chown=node:node /app/THIRD_PARTY_NOTICES.txt ./public/THIRD_PARTY_NOTICES.txt
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
