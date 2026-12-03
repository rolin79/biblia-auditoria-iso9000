import { Badge } from "@/components/ui/badge";
import {
  EDITION_STATUS_CLASS,
  EDITION_STATUS_LABEL,
  NORMATIVE_TYPE_LABEL,
} from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { EditionStatusDto, NormativeTypeDto } from "@/server/dto";

export function StandardBadge({ label }: { label: string }) {
  return (
    <Badge className="bg-brand-navy text-white dark:bg-primary dark:text-primary-foreground">{label}</Badge>
  );
}

export function NormativeTypeBadge({ type }: { type: NormativeTypeDto }) {
  return (
    <Badge variant="outline" title="Naturaleza del numeral">
      {NORMATIVE_TYPE_LABEL[type]}
    </Badge>
  );
}

/** Sello de edición: texto + color (nunca solo color, WCAG 1.4.1). */
export function EditionSeal({ label, status }: { label: string; status: EditionStatusDto }) {
  return (
    <Badge variant="outline" className={cn("font-medium", EDITION_STATUS_CLASS[status])}>
      {label} · {EDITION_STATUS_LABEL[status]}
    </Badge>
  );
}
