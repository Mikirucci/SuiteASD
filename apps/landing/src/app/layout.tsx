import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SITE_NAME } from "@/content/site";
import { SITE_URL } from "@/lib/env";
import { organizationJsonLd, websiteJsonLd } from "@/lib/structured-data";
import "./globals.css";

const display = localFont({ src: "../../public/fonts/red-hat-display.woff2", weight: "300 900", variable: "--font-redhat-display", display: "swap" });
const text = localFont({ src: "../../public/fonts/red-hat-text.woff2", weight: "300 700", variable: "--font-redhat-text", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}, il gestionale per società sportive`, template: `%s | ${SITE_NAME}` },
  description:
    "Convocazioni, certificati medici, quote e classifiche della tua società sportiva, gestiti da soli. Ordine. Efficienza. Una sola app.",
  applicationName: SITE_NAME,
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#2f49e6",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it" className={`${display.variable} ${text.variable}`}>
      <body>
        <a
          href="#contenuto"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-toast focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-fg focus:shadow-overlay"
        >
          Vai al contenuto
        </a>
        <SiteHeader />
        <main id="contenuto">{children}</main>
        <SiteFooter />
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
      </body>
    </html>
  );
}
