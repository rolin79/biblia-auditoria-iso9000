"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EDITION_STATUS_LABEL, NORMATIVE_TYPE_LABEL } from "@/lib/labels";
import type { KeywordDto, StandardDto } from "@/server/dto";
import type { FilterPatch, SearchState } from "./use-search";

const ALL = "all";

interface Props {
  standards: StandardDto[];
  keywords: KeywordDto[];
  filters: SearchState["filters"];
  onChange: (patch: FilterPatch) => void;
  onClear: () => void;
  idPrefix: string;
}

function FilterSelect({
  id,
  label,
  value,
  onValueChange,
  options,
  allLabel,
}: {
  id: string;
  label: string;
  value: string | undefined;
  onValueChange: (value: string | undefined) => void;
  options: { value: string; label: string }[];
  allLabel: string;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Select value={value ?? ALL} onValueChange={(next) => onValueChange(next === ALL ? undefined : next)}>
        <SelectTrigger id={id} className="h-11 w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{allLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** Filtros de `/consulta` (barra lateral en escritorio y `Sheet` en móvil). */
export function FilterPanel({ standards, keywords, filters, onChange, onClear, idPrefix }: Props) {
  const selected = standards.find((standard) => standard.code === filters.standard);
  // Selector de edición: las de la norma elegida o, sin norma, los años disponibles.
  const editionOptions = selected
    ? selected.editions.map((edition) => ({
        value: String(edition.year),
        label: `${edition.label} (${EDITION_STATUS_LABEL[edition.status]})`,
      }))
    : [...new Set(standards.flatMap((standard) => standard.editions.map((edition) => edition.year)))]
        .sort((a, b) => b - a)
        .map((year) => ({ value: String(year), label: String(year) }));
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="grid gap-4">
      <FilterSelect
        id={`${idPrefix}-standard`}
        label="Norma"
        value={filters.standard}
        onValueChange={(value) => onChange({ standard: value, edition: undefined })}
        options={standards.map((standard) => ({ value: standard.code, label: standard.shortName }))}
        allLabel="Todas las normas"
      />
      <FilterSelect
        id={`${idPrefix}-edition`}
        label="Edición"
        value={filters.edition}
        onValueChange={(value) => onChange({ edition: value })}
        options={editionOptions}
        allLabel="Base académica (2015/2018)"
      />
      <FilterSelect
        id={`${idPrefix}-chapter`}
        label="Capítulo"
        value={filters.chapter}
        onValueChange={(value) => onChange({ chapter: value })}
        options={Array.from({ length: 10 }, (_, index) => ({
          value: String(index + 1),
          label: `Capítulo ${index + 1}`,
        }))}
        allLabel="Todos los capítulos"
      />
      <FilterSelect
        id={`${idPrefix}-type`}
        label="Naturaleza"
        value={filters.type}
        onValueChange={(value) => onChange({ type: value })}
        options={Object.entries(NORMATIVE_TYPE_LABEL).map(([value, label]) => ({ value, label }))}
        allLabel="Todas"
      />
      <FilterSelect
        id={`${idPrefix}-keyword`}
        label="Palabra clave"
        value={filters.keyword}
        onValueChange={(value) => onChange({ keyword: value })}
        options={keywords.map((keyword) => ({ value: keyword.slug, label: keyword.name }))}
        allLabel="Todas las palabras"
      />
      <Button type="button" variant="outline" className="h-11" onClick={onClear} disabled={!hasFilters}>
        Limpiar filtros
      </Button>
    </div>
  );
}
