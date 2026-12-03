"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/consulta", label: "Consulta" },
  { href: "/normas", label: "Normas" },
  { href: "/actualizaciones-2026", label: "Actualizaciones 2026" },
  { href: "/acerca-de", label: "Acerca de" },
] as const;

function isActive(pathname: string | null, href: string) {
  if (pathname === null) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/*
 * `usePathname()` es un dato de la URL: en rutas dinámicas se lee dentro de <Suspense>.
 * El fallback es el mismo menú sin resaltar la sección activa (funciona igual).
 */
export function DesktopNav() {
  return (
    <Suspense fallback={<DesktopNavView pathname={null} />}>
      <DesktopNavActive />
    </Suspense>
  );
}

function DesktopNavActive() {
  return <DesktopNavView pathname={usePathname()} />;
}

function DesktopNavView({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Principal" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 items-center rounded-md px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function MobileNav({ corporateUrl }: { corporateUrl: string }) {
  return (
    <Suspense fallback={<MobileNavView corporateUrl={corporateUrl} pathname={null} />}>
      <MobileNavActive corporateUrl={corporateUrl} />
    </Suspense>
  );
}

function MobileNavActive({ corporateUrl }: { corporateUrl: string }) {
  return <MobileNavView corporateUrl={corporateUrl} pathname={usePathname()} />;
}

function MobileNavView({ corporateUrl, pathname }: { corporateUrl: string; pathname: string | null }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="size-11 lg:hidden" aria-label="Abrir menú">
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle>Menú</SheetTitle>
          <SheetDescription>Secciones de la Biblia de Auditoría de Sistemas</SheetDescription>
        </SheetHeader>
        <nav aria-label="Principal (móvil)" className="px-4">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-11 items-center rounded-md px-3 text-base font-medium hover:bg-accent",
                      active ? "text-primary" : "text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="mt-4 border-t pt-4">
              <a
                href={corporateUrl}
                className="flex h-11 items-center rounded-md px-3 text-base font-medium text-primary hover:bg-accent"
              >
                Volver a Henry Estrada Advisory
              </a>
            </li>
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
