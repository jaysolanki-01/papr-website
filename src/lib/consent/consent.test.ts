import { describe, expect, it } from "vitest";
import { ACCEPT_ALL, CONSENT_COOKIE, CONSENT_MAX_AGE_SECONDS, REJECT_ALL, consentCookieString, isWithdrawal, readConsent, serializeConsent } from "./consent";
import { sanitizedLocation } from "./trackers";

const DAY = 86_400_000;
const header = (choice = ACCEPT_ALL, now = Date.now()) => `a=1; ${CONSENT_COOKIE}=${serializeConsent(choice, now)}; b=2`;

describe("consent cookie", () => {
  it("nothing is allowed when there is no cookie", () => {
    expect(readConsent("")).toBeNull();
    expect(readConsent("a=1; b=2")).toBeNull();
  });
  it("round-trips each choice", () => {
    expect(readConsent(header(REJECT_ALL))).toMatchObject({ analytics: false, advertising: false });
    expect(readConsent(header(ACCEPT_ALL))).toMatchObject({ analytics: true, advertising: true });
    expect(readConsent(header({ analytics: true, advertising: false }))).toMatchObject({ analytics: true, advertising: false });
  });
  it("lasts 6 months (183 days), then asks again", () => {
    const t = Date.UTC(2026, 0, 1);
    expect(CONSENT_MAX_AGE_SECONDS).toBe(183 * 86_400);
    expect(readConsent(header(ACCEPT_ALL, t), t + 182 * DAY)).not.toBeNull();
    expect(readConsent(header(ACCEPT_ALL, t), t + 184 * DAY)).toBeNull();
  });
  it("ignores damaged, old-version or future-dated cookies (treated as no choice)", () => {
    expect(readConsent(`${CONSENT_COOKIE}=%7Bbad`)).toBeNull();
    expect(readConsent(`${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify({ v: 0, analytics: true, advertising: true, ts: Date.now() }))}`)).toBeNull();
    expect(readConsent(`${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify({ v: 1, analytics: "yes", advertising: true, ts: Date.now() }))}`)).toBeNull();
    expect(readConsent(header(ACCEPT_ALL, Date.now() + 5 * DAY))).toBeNull();
  });
  it("writes a first-party cookie for 6 months, Lax, Secure on https", () => {
    const c = consentCookieString(REJECT_ALL, true);
    expect(c).toContain(`Max-Age=${183 * 86_400}`);
    expect(c).toContain("Path=/");
    expect(c).toContain("SameSite=Lax");
    expect(c).toContain("Secure");
    expect(c).not.toContain("Domain=");
    expect(consentCookieString(REJECT_ALL, false)).not.toContain("Secure");
  });
  it("detects a withdrawal (something allowed is switched off)", () => {
    expect(isWithdrawal(null, REJECT_ALL)).toBe(false);
    expect(isWithdrawal(REJECT_ALL, ACCEPT_ALL)).toBe(false);
    expect(isWithdrawal(ACCEPT_ALL, REJECT_ALL)).toBe(true);
    expect(isWithdrawal(ACCEPT_ALL, { analytics: true, advertising: false })).toBe(true);
    expect(isWithdrawal({ analytics: true, advertising: false }, { analytics: true, advertising: true })).toBe(false);
  });
});

describe("address sent to the tools", () => {
  it("keeps only the campaign tags on the landing page", () => {
    expect(sanitizedLocation("https://www.paprnow.in/pricing?utm_source=ig&utm_medium=cpc&email=a@b.in&token=x#top", true))
      .toBe("https://www.paprnow.in/pricing?utm_source=ig&utm_medium=cpc");
  });
  it("sends the bare path on later pages and never other query values", () => {
    expect(sanitizedLocation("https://www.paprnow.in/blog/post?utm_source=ig&name=Asha", false)).toBe("https://www.paprnow.in/blog/post");
    expect(sanitizedLocation("https://www.paprnow.in/?gstin=24ABCDE1234F1Z5", true)).toBe("https://www.paprnow.in/");
  });
});
