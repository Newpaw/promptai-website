import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { JsonLd } from "@/components/json-ld";
import { siteConfig } from "@/content/site";
import { absoluteUrl } from "@/lib/url";
import { websiteSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "PromptAI s.r.o. | Prakticke AI systemy pro firmy",
    template: "%s | PromptAI"
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": absoluteUrl("/feed.xml"),
      "application/atom+xml": absoluteUrl("/atom.xml")
    }
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: "PromptAI s.r.o. | Prakticke AI systemy pro firmy",
    description: siteConfig.description,
    url: siteConfig.url,
    images: [
      {
        url: "/images/promptai-hero.png",
        width: 1536,
        height: 864,
        alt: "Abstraktni vizual AI systemu pro PromptAI"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "PromptAI s.r.o. | Prakticke AI systemy pro firmy",
    description: siteConfig.description,
    images: ["/images/promptai-hero.png"]
  },
  robots: {
    index: true,
    follow: true
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050607",
  colorScheme: "dark"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body className="min-h-screen bg-graphite-950 font-sans antialiased">
        <JsonLd data={websiteSchema()} />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
