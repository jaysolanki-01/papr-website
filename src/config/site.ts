import { APP_URL } from "./app-url";

/**
 * The public address of this website, used for canonical links, the sitemap, robots.txt, Open Graph and email links.
 * Set NEXT_PUBLIC_SITE_URL (for example https://www.paprnow.in). If it is missing on Vercel we fall back to the
 * production domain Vercel knows about, so a deployed site never advertises localhost.
 */
function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel && process.env.VERCEL_ENV === "production") return `https://${vercel}`;
  return "http://localhost:3000";
}

export const siteConfig = {
  name: "Papr",
  tagline: "GST invoices and proposals that get you paid faster.",
  description:
    "Send proposals, collect payments and track what every client owes. GST invoices for Indian service businesses, with Claude to do it by just describing the work.",
  url: resolveSiteUrl(),
  /** Where the Papr app (login, settings, the Claude connector) lives. Set NEXT_PUBLIC_APP_URL to change it. */
  appUrl: APP_URL,
  builder: { name: "Sarvopaya", url: "https://sarvopaya.com" },
  trial: { days: 7, noCardRequired: true },
} as const;
