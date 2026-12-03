# ADR-0002 — Repositorio independiente fuera del repo corporativo

- **Estado:** Aceptada (2026-12-02)
- **Contexto:** El sitio corporativo de Henry Estrada Advisory vive en un repositorio git que también contiene otros proyectos. Crear el aplicativo dentro de él lo dejaría anidado en ese repositorio.
- **Decisión:** El aplicativo vive en un repositorio git propio (rama `main`). Sus dependencias, `.env`, BD, pruebas, Docker y CI/CD son independientes. En el sitio corporativo solo se añade un enlace de navegación hacia el aplicativo.
- **Consecuencias:** No hay rutas relativas ni paquetes compartidos entre los dos repos. Los logos se **copian** (sin modificarlos) a `public/brand/`. La configuración privada de la infraestructura (IP, secretos y Caddyfile productivo real) queda fuera del repo público; solo se publican plantillas `*.example`.
