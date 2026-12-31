/**
 * Cookie consent: what the visitor chose, how it is stored, and when it expires.
 * Pure functions only (no browser access), so they can be unit tested.
 *
 * The choice is kept in ONE first-party cookie, "papr_consent", for 6 months. It is a strictly necessary cookie: it
 * only remembers the choice. Necessary is always on; Analytics and Advertising are off until the visitor says yes.
 */
export const CONSENT_COOKIE = "papr_consent";
export const CONSENT_VERSION = 1; // raise this to ask everyone again (for example when a new tool is added)
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 183; // 6 months

export type ConsentChoice = { analytics: boolean; advertising: boolean };
export type StoredConsent = ConsentChoice & { v: number; ts: number };

export const REJECT_ALL: ConsentChoice = { analytics: false, advertising: false };
export const ACCEPT_ALL: ConsentChoice = { analytics: true, advertising: true };

export function serializeConsent(choice: ConsentChoice, now = Date.now()): string {
  const value: StoredConsent = { v: CONSENT_VERSION, analytics: choice.analytics === true, advertising: choice.advertising === true, ts: now };
  return encodeURIComponent(JSON.stringify(value));
}

/** The cookie header value to write (name=value plus attributes). */
export function consentCookieString(choice: ConsentChoice, secure: boolean, now = Date.now()): string {
  return `${CONSENT_COOKIE}=${serializeConsent(choice, now)}; Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}

/** Reads the saved choice from a document.cookie string. Returns null when there is none, it is old, or it is damaged. */
export function readConsent(cookieHeader: string, now = Date.now()): StoredConsent | null {
  const raw = cookieHeader.split(";").map((p) => p.trim()).find((p) => p.startsWith(`${CONSENT_COOKIE}=`));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw.slice(CONSENT_COOKIE.length + 1)));
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.v !== CONSENT_VERSION) return null;
    if (typeof parsed.analytics !== "boolean" || typeof parsed.advertising !== "boolean" || typeof parsed.ts !== "number") return null;
    const age = now - parsed.ts;
    if (age < 0 || age > CONSENT_MAX_AGE_SECONDS * 1000) return null; // expired (the browser also drops the cookie)
    return parsed as StoredConsent;
  } catch {
    return null;
  }
}

/** True when something that was allowed is now switched off, so its cookies must be removed. */
export const isWithdrawal = (before: ConsentChoice | null, after: ConsentChoice) =>
  !!before && ((before.analytics && !after.analytics) || (before.advertising && !after.advertising));
