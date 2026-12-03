import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense, cache } from "react";
import { ChevronLeft } from "lucide-react";
import { AuditCardDetail } from "@/components/cards/audit-card-detail";
import { Skeleton } from "@/components/ui/skeleton";
import { slugParamSchema } from "@/schemas/api";
import { getServices } from "@/server/container";
import { AppError } from "@/server/domain/errors";

/** Carga una ficha publicada; `null` si el slug no es válido o no existe (→ 404). */
const loadCard = cache(async (slug: string) => {
  await connection();
  const parsed = slugParamSchema.safeParse(slug);
  if (!parsed.success) return null;
  try {
    return await getServices().cards.getBySlug(parsed.data);
  } catch (error) {
    if (error instanceof AppError && error.code === "NOT_FOUND") return null;
    throw error;
  }
});

export async function generateMetadata({ params }: PageProps<"/fichas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const card = await loadCard(slug);
  if (!card) return { title: "Ficha no encontrada" };
  return {
    title: `${card.clause.number} · ${card.title}`,
    description: card.controlObjective,
  };
}

async function CardContent({ params }: { params: PageProps<"/fichas/[slug]">["params"] }) {
  const { slug } = await params;
  const card = await loadCard(slug);
  if (!card) notFound();
  return <AuditCardDetail card={card} />;
}

export default function FichaPage({ params }: PageProps<"/fichas/[slug]">) {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <Link href="/consulta" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ChevronLeft className="size-4" aria-hidden="true" />
        Volver a la consulta
      </Link>
      <Suspense
        fallback={
          <div className="space-y-4" aria-hidden="true">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
          </div>
        }
      >
        <CardContent params={params} />
      </Suspense>
    </div>
  );
}
