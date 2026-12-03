import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center gap-4 px-4 py-20 sm:px-6">
      <p className="text-sm font-semibold text-primary">Error 404</p>
      <h1 className="font-heading text-3xl font-bold">No encontramos esta página</h1>
      <p className="text-muted-foreground">
        La dirección no existe o la ficha todavía no está publicada (solo se publican fichas con
        revisión humana).
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/consulta" className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Ir a la consulta
        </Link>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium hover:bg-accent">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
