import { describe, expect, it } from "vitest";
import { pricingCtaHref } from "./pricing";

const APP = "https://app.paprnow.in";

describe("pricing card links", () => {
  it("tags the signup link with the plan and billing choice", () => {
    expect(pricingCtaHref(`${APP}/signup`, "pro", "monthly", APP)).toBe(`${APP}/signup?utm_source=paprnow_website&utm_medium=pricing_page&utm_campaign=free_trial&utm_content=pro_monthly`);
    expect(pricingCtaHref(`${APP}/signup`, "pro", "annual", APP)).toContain("utm_content=pro_annual");
    expect(pricingCtaHref(`${APP}/signup`, "solo", "annual", APP)).toContain("utm_content=solo_annual");
    expect(pricingCtaHref(`${APP}/signup`, "business", "monthly", APP)).toContain("utm_content=business_monthly");
  });
  it("gives every plan and billing choice a different link", () => {
    const links = ["solo", "pro", "business"].flatMap((p) => (["monthly", "annual"] as const).map((i) => pricingCtaHref(`${APP}/signup`, p, i, APP)));
    expect(new Set(links).size).toBe(6);
  });
  it("never tags other sites, and keeps tags that are already there", () => {
    expect(pricingCtaHref("https://sarvopaya.com", "enterprise", "monthly", APP)).toBe("https://sarvopaya.com");
    expect(pricingCtaHref("/pricing", "pro", "annual", APP)).toBe("/pricing");
    expect(pricingCtaHref(`${APP}/signup?utm_campaign=jan`, "pro", "annual", APP)).toContain("utm_campaign=jan");
  });
});
