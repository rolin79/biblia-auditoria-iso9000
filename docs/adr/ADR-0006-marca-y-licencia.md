# ADR-0006 — Uso de marca HEA, identidad académica y licencia

- **Estado:** Aceptada en cuanto a los logos (2026-12-02). Licencia MIT **pendiente de aprobación**.
- **Decisión:**
  - Se copian `logo-hea-navy-clean.png` (modo claro) y `logo-hea-white-clean.png` (modo oscuro) a `public/brand/` sin modificarlos: misma proporción, colores y transparencia. En `<Image>` se fija solo el alto y el ancho se deja en `auto`.
  - La identificación académica (UniSalamanca, programa, asignatura y grupo 7) siempre se ve en el encabezado o el pie y en la página Acerca de. HEA aparece como «entorno de alojamiento e integración tecnológica». No se declara certificación ni respaldo de ISO.
  - No se usa el logo de UniSalamanca salvo que lo entregue la universidad o el usuario: solo el nombre en texto.
  - `LICENSE` (MIT) cubre únicamente el código fuente. `NOTICE.md` excluye los logos e identidad de HEA, la identidad de UniSalamanca y los títulos y referencias normativas de ISO, IEC e IEEE (marcas y textos de terceros).
  - No se incorpora ningún otro recurso del sitio corporativo (foto, video, íconos ni textos legales).
