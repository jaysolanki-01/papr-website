import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { siteConfig } from "@/config/site";
import { getContent } from "@/lib/content";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getContent("site.seo");
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: seo.defaultTitle, template: `%s | ${siteConfig.name}` },
    description: seo.description,
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title: seo.defaultTitle,
      description: seo.description,
      images: [{ url: seo.ogImage || "/og.png", width: 1200, height: 630, alt: "Papr: Create, Send, Grow" }],
    },
    twitter: { card: "summary_large_image", images: [seo.ogImage || "/og.png"] },
  };
}

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-dvh bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
