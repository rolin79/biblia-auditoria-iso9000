import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublicEnv } from "@/server/infrastructure/env";
import { BrandLogo } from "./brand-logo";
import { DesktopNav, MobileNav } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  // Enlace corporativo: <a> convencional por HTTPS (sin iframe ni redirección por JS).
  const { NEXT_PUBLIC_CORPORATE_URL: corporateUrl } = getPublicEnv();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex min-h-11 min-w-0 items-center gap-3 rounded-md" aria-label="Inicio · Biblia de Auditoría de Sistemas">
          <BrandLogo className="size-10 shrink-0" priority />
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-heading text-sm font-bold sm:text-base">
              Biblia de Auditoría de Sistemas
            </span>
            <span className="block truncate text-xs text-muted-foreground">Grupo 7 · UniSalamanca</span>
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <DesktopNav />
          <a
            href={corporateUrl}
            className="hidden h-11 items-center gap-1 rounded-md px-3 text-sm font-medium text-primary hover:bg-accent xl:inline-flex"
          >
            Volver a Henry Estrada Advisory
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <ThemeToggle />
          <MobileNav corporateUrl={corporateUrl} />
        </div>
      </div>
    </header>
  );
}
