import { beforeEach, describe, expect, it, vi } from "vitest";

const exchange = vi.fn(), verifyOtp = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServer: async () => ({ auth: { exchangeCodeForSession: exchange, verifyOtp } }) }));
vi.mock("@/lib/supabase/env", () => ({ isSupabaseConfigured: true }));

import { NextRequest } from "next/server";
import { GET } from "./route";

const call = async (qs: string) => {
  const res = await GET(new NextRequest(`https://www.paprnow.in/auth/callback${qs}`));
  return { to: res.headers.get("location")!, cache: res.headers.get("cache-control") };
};

beforeEach(() => {
  vi.clearAllMocks();
  exchange.mockResolvedValue({ error: null });
  verifyOtp.mockResolvedValue({ error: null });
});

describe("/auth/callback on the website", () => {
  it("a verified signup goes to onboarding in the app", async () => {
    expect((await call("?code=abc&next=/account/onboarding")).to).toBe("https://app.paprnow.in/account/onboarding");
  });
  it("defaults to the app dashboard", async () => {
    expect((await call("?code=abc")).to).toBe("https://app.paprnow.in/dashboard");
  });
  it("a reset link stays on the website for the password form", async () => {
    expect((await call("?code=abc&next=/reset-password")).to).toBe("https://www.paprnow.in/reset-password");
  });
  it("never sends anyone to another site", async () => {
    for (const evil of ["//evil.com", "https://evil.com", "/\\evil.com", "/%2f/evil.com"]) {
      expect((await call(`?code=abc&next=${encodeURIComponent(evil)}`)).to).toBe("https://app.paprnow.in/dashboard");
    }
  });
  it("a failed or missing code returns to sign-in with a fixed error code", async () => {
    expect((await call("")).to).toBe("https://www.paprnow.in/login?error=link");
    exchange.mockResolvedValue({ error: { message: "bad" } });
    expect((await call("?code=abc&next=/invoices")).to).toBe("https://www.paprnow.in/login?error=link");
  });
  it("token-hash links (email templates) verify the same way", async () => {
    expect((await call("?token_hash=h&type=signup&next=/account/onboarding")).to).toBe("https://app.paprnow.in/account/onboarding");
    expect(verifyOtp).toHaveBeenCalledWith({ type: "signup", token_hash: "h" });
    verifyOtp.mockResolvedValue({ error: { message: "expired" } });
    expect((await call("?token_hash=h&type=recovery")).to).toBe("https://www.paprnow.in/login?error=link");
  });
  it("is never cached", async () => {
    expect((await call("?code=abc")).cache).toBe("no-store");
  });
});
