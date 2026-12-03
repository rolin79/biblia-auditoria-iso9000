"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Límite de error de las páginas: mensaje genérico (sin detalles internos) y reintento. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center gap-4 px-4 py-20 sm:px-6">
      <p className="text-sm font-semibold text-destructive">Error</p>
      <h1 className="font-heading text-3xl font-bold">No pudimos cargar esta sección</h1>
      <p className="text-muted-foreground">
        Puede ser un problema temporal con la base de datos. Intenta de nuevo en unos segundos.
      </p>
      {error.digest ? <p className="text-xs text-muted-foreground">Código de referencia: {error.digest}</p> : null}
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={reset} className="h-11">
          Reintentar
        </Button>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium hover:bg-accent">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
