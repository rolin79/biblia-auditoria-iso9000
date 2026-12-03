import type { Metadata, Viewport } from "next";
import { Manrope, Public_Sans } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { THEME_INIT_SCRIPT } from "@/components/layout/theme";
import { Providers } from "@/components/providers";
import "./globals.css";

// Mismas fuentes del sitio corporativo, servidas por next/font (sin CDN externo).
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Biblia de Auditoría de Sistemas · Henry Estrada Advisory",
    template: "%s · Biblia de Auditoría de Sistemas",
  },
  description:
    "Aplicativo académico de consulta de fichas de auditoría de la familia ISO 9000 (ISO 9001, ISO 19011 e ISO/IEC/IEEE 90003). Grupo 7, UniSalamanca.",
  applicationName: "Biblia de Auditoría de Sistemas",
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "Biblia de Auditoría de Sistemas",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-CO"
      className={`${manrope.variable} ${publicSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Constante estática, sin datos del usuario (ADR-0008). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Saltar al contenido
        </a>
        <Providers>
          <SiteHeader />
          <main id="contenido" className="flex w-full flex-1 flex-col">
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
