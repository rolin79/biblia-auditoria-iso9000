import Link from "next/link";
import { AlertTriangle, ArrowRight, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MATCH_REASON_LABEL } from "@/lib/labels";
import type { CardSummaryDto, MatchReason } from "@/server/dto";
import { EditionSeal, NormativeTypeBadge, StandardBadge } from "./badges";

interface Props {
  card: CardSummaryDto;
  matchedBy?: MatchReason[];
  headingLevel?: "h2" | "h3";
}

/** Vista compacta de una ficha (listas y resultados de búsqueda). */
export function AuditCardSummary({ card, matchedBy, headingLevel = "h2" }: Props) {
  const Heading = headingLevel;
  return (
    <article className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <StandardBadge label={card.standard.shortName} />
        <EditionSeal label={card.edition.label} status={card.edition.status} />
        <NormativeTypeBadge type={card.normativeType} />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-primary">
          Numeral {card.clause.number} · {card.clause.title}
        </p>
        <Heading className="font-heading text-lg font-bold leading-snug">
          <Link href={`/fichas/${card.slug}`} className="rounded-sm hover:underline">
            {card.title}
          </Link>
        </Heading>
      </div>
      <dl className="grid gap-3 text-sm">
        <div className="flex gap-2">
          <Target className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <dt className="font-semibold">Objetivo de control</dt>
            <dd className="text-muted-foreground">{card.controlObjective}</dd>
          </div>
        </div>
        <div className="flex gap-2">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <div>
            <dt className="font-semibold">Riesgo asociado</dt>
            <dd className="text-muted-foreground">{card.associatedRisk}</dd>
          </div>
        </div>
      </dl>
      <div className="mt-auto flex flex-wrap items-center gap-2">
        {matchedBy && matchedBy.length > 0 ? (
          <p className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            <span>Coincide por:</span>
            {matchedBy.map((reason) => (
              <Badge key={reason} variant="secondary">
                {MATCH_REASON_LABEL[reason]}
              </Badge>
            ))}
          </p>
        ) : null}
        <Link
          href={`/fichas/${card.slug}`}
          className="ml-auto inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-medium text-primary hover:underline"
          aria-label={`Ver ficha completa: ${card.title}`}
        >
          Ver ficha completa
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
