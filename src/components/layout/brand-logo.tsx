import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Logos originales de Henry Estrada Advisory, sin modificar (ADR-0006, NOTICE.md).
 * Se muestran a escala, sin recortes ni filtros: navy en claro y blanco en oscuro.
 */
export function BrandLogo({
  className,
  priority = false,
  sizes = "48px",
}: {
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <>
      <Image
        src="/brand/logo-hea-navy-clean.png"
        alt="Henry Estrada Advisory"
        width={1254}
        height={1254}
        priority={priority}
        sizes={sizes}
        className={cn("dark:hidden", className)}
      />
      <Image
        src="/brand/logo-hea-white-clean.png"
        alt="Henry Estrada Advisory"
        width={1254}
        height={1254}
        priority={priority}
        sizes={sizes}
        className={cn("hidden dark:block", className)}
      />
    </>
  );
}
