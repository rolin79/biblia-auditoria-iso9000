import Link from "next/link";
import { ACADEMIC_INFO } from "@/lib/academic";
import { getPublicEnv } from "@/server/infrastructure/env";

export function SiteFooter() {
  const { NEXT_PUBLIC_CORPORATE_URL: corporateUrl } = getPublicEnv();
  return (
    <footer className="mt-16 border-t bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 text-sm sm:px-6 md:grid-cols-3">
        <div className="space-y-2">
          <p className="font-heading font-bold">Biblia de Auditoría de Sistemas</p>
          <p className="text-muted-foreground">
            {ACADEMIC_INFO.course} · {ACADEMIC_INFO.group} · {ACADEMIC_INFO.institutionShort}.
          </p>
          <p className="text-muted-foreground">
            Proyecto académico de solo consulta. Las fichas son síntesis originales: no reproducen
            el texto de las normas ISO, que están protegidas por derechos de autor.
          </p>
        </div>
        <nav aria-label="Pie de página" className="space-y-2">
          <p className="font-heading font-bold">Secciones</p>
          <ul className="grid gap-1">
            <li><Link className="inline-flex min-h-11 items-center hover:underline md:min-h-0" href="/consulta">Consulta de fichas</Link></li>
            <li><Link className="inline-flex min-h-11 items-center hover:underline md:min-h-0" href="/normas">Normas y ediciones</Link></li>
            <li><Link className="inline-flex min-h-11 items-center hover:underline md:min-h-0" href="/actualizaciones-2026">Actualizaciones normativas 2026</Link></li>
            <li><Link className="inline-flex min-h-11 items-center hover:underline md:min-h-0" href="/acerca-de">Acerca del proyecto</Link></li>
          </ul>
        </nav>
        <div className="space-y-2">
          <p className="font-heading font-bold">Henry Estrada Advisory</p>
          <p className="text-muted-foreground">
            Alojado en el ecosistema de Henry Estrada Advisory. El logo y la identidad corporativa
            no forman parte de la licencia del código.
          </p>
          <a className="inline-flex min-h-11 items-center font-medium text-primary hover:underline md:min-h-0" href={corporateUrl}>
            Volver a Henry Estrada Advisory
          </a>
        </div>
      </div>
      <p className="border-t px-4 py-4 text-center text-xs text-muted-foreground">
        ISO es una marca registrada de la Organización Internacional de Normalización. Este sitio no
        está afiliado a ISO ni a IEEE y no certifica el cumplimiento de ninguna norma.
      </p>
    </footer>
  );
}
