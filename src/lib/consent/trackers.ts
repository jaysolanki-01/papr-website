/**
 * The two optional tools. NOTHING here runs until the visitor allows the matching category.
 * Browser only. The IDs come from NEXT_PUBLIC_GA_ID and NEXT_PUBLIC_META_PIXEL_ID; if one is missing, that tool is never loaded.
 *
 * What is (and is not) sent: page views only. No names, emails, GSTIN or invoice data: these pages hold none, the
 * sign-in and sign-up pages are outside the banner and load neither tool, and no custom events or user properties are set.
 */
export const GA_ID = (process.env.NEXT_PUBLIC_GA_ID ?? "").trim();
export const META_PIXEL_ID = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").trim();

// Only well-formed IDs are ever put into a script address
export const gaEnabled = /^G-[A-Z0-9]{4,20}$/.test(GA_ID);
export const pixelEnabled = /^\d{5,20}$/.test(META_PIXEL_ID);

type AnyFn = (...args: unknown[]) => void;
type Fbq = AnyFn & { callMethod?: (...args: unknown[]) => void; queue: unknown[][]; loaded: boolean; version: string; push: unknown; disablePushState?: boolean };
type Win = {
  dataLayer?: unknown[];
  gtag?: AnyFn;
  fbq?: Fbq;
  _fbq?: unknown;
  [key: `ga-disable-${string}`]: boolean | undefined;
};
const win = () => window as unknown as Win;

const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

/** The address sent to the tools: origin + path, keeping only the campaign tags (utm_*). Never any other query value. */
export function sanitizedLocation(href: string, keepCampaign: boolean): string {
  const u = new URL(href);
  const keep = new URLSearchParams();
  if (keepCampaign) for (const k of UTM) { const v = u.searchParams.get(k); if (v) keep.set(k, v.slice(0, 100)); }
  const q = keep.toString();
  return `${u.origin}${u.pathname}${q ? `?${q}` : ""}`;
}

function addScript(src: string, id: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id; s.async = true; s.src = src;
  document.head.appendChild(s);
}

let gaStarted = false;
export function loadAnalytics() {
  if (!gaEnabled || gaStarted) return;
  gaStarted = true;
  const w = win();
  w[`ga-disable-${GA_ID}`] = false;
  w.dataLayer = w.dataLayer || [];
  // gtag.js needs the real "arguments" object here, not an array
  // eslint-disable-next-line prefer-rest-params
  w.gtag = function () { (w.dataLayer as unknown[]).push(arguments); };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID, {
    send_page_view: false, // sent by hand below, so the address can be cleaned
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  addScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`, "papr-ga");
  trackPageView(true);
}

let pixelStarted = false;
export function loadAdvertising() {
  if (!pixelEnabled || pixelStarted) return;
  pixelStarted = true;
  const w = win();
  if (!w.fbq) {
    const q = ((...args: unknown[]) => {
      if (q.callMethod) q.callMethod(...args);
      else q.queue.push(args);
    }) as Fbq;
    q.push = q; q.loaded = true; q.version = "2.0"; q.queue = [];
    w.fbq = q; w._fbq = q;
  }
  const fbq = w.fbq!;
  fbq.disablePushState = true; // page views are sent by hand, with a cleaned address
  fbq("set", "autoConfig", false, META_PIXEL_ID); // no automatic collection of form fields or button text
  fbq("init", META_PIXEL_ID);
  addScript("https://connect.facebook.net/en_US/fbevents.js", "papr-pixel");
  trackPageView(true);
}

/** Sends a page view to whichever tools are currently allowed and loaded. */
export function trackPageView(landing = false) {
  const w = win();
  const here = sanitizedLocation(window.location.href, landing);
  if (gaStarted && w.gtag) w.gtag("event", "page_view", { page_location: here, page_title: document.title, page_referrer: landing ? document.referrer : undefined });
  if (pixelStarted && w.fbq) w.fbq("track", "PageView");
}

const OPTIONAL = [/^_ga$/, /^_ga_.+$/, /^_gid$/, /^_gat.*$/, /^_gcl_.+$/, /^_fbp$/, /^_fbc$/];

/** Deletes the cookies the optional tools set, on this host and every parent domain. */
export function removeOptionalCookies() {
  const names = document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => OPTIONAL.some((r) => r.test(n)));
  const parts = window.location.hostname.split(".");
  const domains = [undefined as string | undefined, ...parts.map((_, i) => parts.slice(i).join(".")).filter((d) => d.includes(".")).flatMap((d) => [d, `.${d}`])];
  for (const n of names) for (const d of domains) document.cookie = `${n}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ""}`;
  if (gaEnabled) win()[`ga-disable-${GA_ID}`] = true;
}
