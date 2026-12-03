import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  FileSearch,
  Link2,
  Tags,
  Target,
} from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/labels";
import type { CardDetailDto } from "@/server/dto";
import { EditionSeal, NormativeTypeBadge, StandardBadge } from "./badges";

const RELATIONSHIP_LABEL: Record<string, string> = {
  related: "Relacionada",
  complements: "Complementa",
  prerequisite: "Prerrequisito",
  audited_with: "Se audita con",
};

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="mb-3 flex items-center gap-2 font-heading text-base font-bold">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Vista completa de una ficha de auditoría (`/fichas/[slug]`). */
export function AuditCardDetail({ card }: { card: CardDetailDto }) {
  return (
    <article className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <StandardBadge label={card.standard.shortName} />
          <EditionSeal label={card.edition.label} status={card.edition.status} />
          <NormativeTypeBadge type={card.normativeType} />
        </div>
        <p className="text-sm font-semibold text-primary">
          Numeral {card.clause.number} · {card.clause.title}
        </p>
        <h1 className="font-heading text-2xl font-bold leading-tight sm:text-3xl">{card.title}</h1>
        {card.normativeType !== "requirement" ? (
          <p className="text-sm text-muted-foreground">
            {card.normativeType === "guideline"
              ? "Directriz: orienta cómo auditar y no establece requisitos certificables."
              : "Orientación: explica cómo aplicar ISO 9001 al software y no añade requisitos."}
          </p>
        ) : null}
        {card.edition.status !== "current" ? (
          <p className="rounded-md border border-amber-700/30 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            Esta ficha corresponde a una edición que ya no está vigente. Se conserva como base
            académica; consulta «Actualizaciones 2026» para conocer los cambios.
          </p>
        ) : null}
      </header>

      <Section icon={<Target className="size-5 text-primary" aria-hidden="true" />} title="1. Objetivo de control">
        <p>{card.controlObjective}</p>
      </Section>

      <Section icon={<FileSearch className="size-5 text-primary" aria-hidden="true" />} title="2. Evidencias esperadas o equivalentes">
        <ul className="list-disc space-y-1 pl-5">
          {card.evidence.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      <Section
        icon={<ClipboardCheck className="size-5 text-primary" aria-hidden="true" />}
        title="3. Técnica y procedimiento sugerido"
      >
        <p>{card.auditProcedure}</p>
        <p className="mt-3 rounded-md border bg-muted/50 p-3 text-sm text-muted-foreground">
          Procedimiento propuesto por el equipo académico, no exigido por la norma. Las cantidades son
          ejemplos: la muestra se ajusta al universo, la criticidad y el riesgo. Toda prueba técnica,
          consulta, restauración, confirmación externa o reejecución requiere autorización del auditado y
          se hace con acceso de solo lectura o en un ambiente controlado, nunca sobre producción.
        </p>
        {card.techniques.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Técnicas de auditoría">
            {card.techniques.map((technique) => (
              <li key={technique.slug}>
                <Badge variant="secondary" title={technique.description}>
                  {technique.name}
                </Badge>
              </li>
            ))}
          </ul>
        ) : null}
      </Section>

      <Section
        icon={<AlertTriangle className="size-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />}
        title="4. Riesgo asociado"
      >
        <p>{card.associatedRisk}</p>
      </Section>

      <Section icon={<Tags className="size-5 text-primary" aria-hidden="true" />} title="5. Palabras clave">
        <ul className="flex flex-wrap gap-2">
          {card.keywords.map((keyword) => (
            <li key={keyword.slug}>
              <Link
                href={`/consulta?keyword=${keyword.slug}`}
                className="inline-flex min-h-9 items-center rounded-full border px-3 text-sm hover:bg-accent hover:text-accent-foreground"
              >
                {keyword.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {card.related.length > 0 ? (
        <Section icon={<Link2 className="size-5 text-primary" aria-hidden="true" />} title="Fichas relacionadas">
          <ul className="grid gap-2">
            {card.related.map((related) => (
              <li key={`${related.slug}-${related.relationshipType}`} className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{RELATIONSHIP_LABEL[related.relationshipType] ?? related.relationshipType}</Badge>
                <Link href={`/fichas/${related.slug}`} className="inline-flex min-h-11 items-center hover:underline">
                  {related.clauseNumber} · {related.title}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section icon={<BookOpen className="size-5 text-primary" aria-hidden="true" />} title="Fuentes consultadas">
        <ul className="grid gap-3 text-sm">
          {card.sources.map((source) => (
            <li key={source.url}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                {source.title}
                <ExternalLink className="size-3.5" aria-hidden="true" />
                <span className="sr-only">(se abre en una pestaña nueva)</span>
              </a>
              <p className="text-muted-foreground">
                {source.organization}
                {source.locator ? ` · ${source.locator}` : ""} · Consultada el {formatDate(source.accessedAt)}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          Síntesis original con fines académicos. No reemplaza la lectura de la norma oficial.
        </p>
      </Section>
    </article>
  );
}
