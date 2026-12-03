// Genera THIRD_PARTY_NOTICES.txt (AUD-30) con los avisos y textos de licencia de las dependencias
// de producción instaladas (`pnpm licenses list --prod --json`) y de las fuentes servidas.
//   node scripts/third-party-notices.mjs <salida.txt>
// Se ejecuta en el build de la imagen para reflejar los paquetes del sistema operativo real
// (Linux: incluye @img/sharp-libvips-* con LGPL-3.0). AUD-30 no se cierra solo por generarlo:
// hay que revisar el resultado sobre la imagen desplegada.
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const out = process.argv[2] ?? "THIRD_PARTY_NOTICES.txt";
const data = JSON.parse(execSync("pnpm licenses list --prod --json", { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
const NOTICE_FILE = /^(licen[cs]e|copying|notice)(\.|-|$)/i;

const entries = Object.values(data)
  .flat()
  .sort((a, b) => a.name.localeCompare(b.name));

const sections = [];
let missing = 0;
for (const pkg of entries) {
  const dir = pkg.paths?.find((p) => existsSync(p));
  const files = dir ? readdirSync(dir).filter((f) => NOTICE_FILE.test(f)).sort() : [];
  if (files.length === 0) missing++;
  const texts = files.map((f) => `--- ${f} ---\n${readFileSync(path.join(dir, f), "utf8").trim()}`);
  sections.push(
    [
      "=".repeat(78),
      `${pkg.name} ${pkg.versions.join(", ")}`,
      `Licencia declarada: ${pkg.license}`,
      pkg.homepage ? `Proyecto: ${pkg.homepage}` : null,
      texts.length ? texts.join("\n\n") : "(El paquete no incluye archivo de licencia; rige la licencia declarada.)",
    ]
      .filter(Boolean)
      .join("\n"),
  );
}

// Fuentes servidas (next/font las descarga de Google Fonts en el build): se incluye el texto OFL
// completo con sus avisos de copyright, tomado del repositorio oficial google/fonts. Si no se puede
// obtener, el build falla: no se distribuyen las fuentes sin su licencia.
const FONTS = [
  ["Manrope", "https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/OFL.txt"],
  ["Public Sans", "https://raw.githubusercontent.com/google/fonts/main/ofl/publicsans/OFL.txt"],
];
const fontSections = [];
for (const [name, url] of FONTS) {
  const res = await fetch(url);
  const text = res.ok ? await res.text() : "";
  if (!res.ok || !/SIL OPEN FONT LICENSE Version 1\.1/i.test(text)) {
    throw new Error(`third-party-notices: no se obtuvo la licencia OFL de ${name} (${res.status})`);
  }
  fontSections.push(["=".repeat(78), `${name} (tipografía servida en .woff2)`, "Licencia: OFL-1.1", `Fuente del texto: ${url}`, `--- OFL.txt ---\n${text.trim()}`].join("\n"));
}

// LGPL: si algún paquete la declara (libvips de sharp, que no trae archivo de licencia), se incluyen
// los textos oficiales de LGPL-3.0 y de la GPL-3.0 que esta incorpora, y la versión exacta de libvips.
const lgplPackages = entries.filter((pkg) => /LGPL/i.test(pkg.license));
const lgplSections = [];
if (lgplPackages.length) {
  for (const [name, url] of [
    // Textos oficiales de la lista SPDX (gnu.org rechaza descargas automatizadas).
    ["GNU LGPL v3", "https://raw.githubusercontent.com/spdx/license-list-data/main/text/LGPL-3.0-or-later.txt"],
    ["GNU GPL v3 (incorporada por la LGPL v3)", "https://raw.githubusercontent.com/spdx/license-list-data/main/text/GPL-3.0-or-later.txt"],
  ]) {
    const res = await fetch(url);
    const text = res.ok ? await res.text() : "";
    if (!res.ok || !/GNU (LESSER )?GENERAL PUBLIC LICENSE/.test(text)) {
      throw new Error(`third-party-notices: no se obtuvo ${name} (${res.status})`);
    }
    lgplSections.push(["=".repeat(78), `Texto de la licencia: ${name}`, `Fuente: ${url}`, text.trim()].join("\n"));
  }
  for (const pkg of lgplPackages) {
    const dir = pkg.paths?.find((p) => existsSync(p));
    const versionsFile = dir && ["versions.json", "lib/versions.json"].map((f) => path.join(dir, f)).find((f) => existsSync(f));
    const versions = versionsFile ? JSON.parse(readFileSync(versionsFile, "utf8")) : null;
    const vips = versions?.vips ?? "(ver el paquete)";
    lgplSections.unshift(
      [
        "=".repeat(78),
        `${pkg.name} ${pkg.versions.join(", ")}: binarios de libvips ${vips} y sus dependencias (LGPL-3.0-or-later).`,
        "Enlazada dinámicamente: puede sustituirse por otra compilación compatible de libvips.",
        `Código fuente de libvips ${vips}: https://github.com/libvips/libvips/releases/tag/v${vips}`,
        "Recetas de compilación de los binarios: https://github.com/lovell/sharp-libvips",
        versions ? `Versiones de los componentes incluidos: ${JSON.stringify(versions)}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }
}

const header = `AVISOS DE TERCEROS — Biblia de Auditoría de Sistemas
Generado: ${new Date().toISOString()}
Dependencias de producción: ${entries.length} (sin archivo de licencia propio: ${missing}).

Fuentes tipográficas servidas por el sitio (descargadas en el build con next/font):
  - Manrope — SIL Open Font License 1.1 — https://github.com/sharanda/manrope
  - Public Sans — SIL Open Font License 1.1 — https://github.com/uswds/public-sans
  El texto completo de la licencia de cada fuente, con su aviso de copyright, figura abajo.

sharp / libvips (si aparecen abajo como @img/sharp-libvips-*): libvips se distribuye bajo
LGPL-3.0-or-later y está enlazada dinámicamente; puede sustituirse por otra compilación
compatible. Código fuente: https://github.com/libvips/libvips (versión indicada en el paquete).
`;

writeFileSync(out, `${header}\n${[...fontSections, ...lgplSections, ...sections].join("\n\n")}\n`);
console.log(`third-party-notices: ${out} (${entries.length} paquetes; sin archivo de licencia: ${missing})`);
