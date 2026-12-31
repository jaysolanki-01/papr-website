import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;

const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://app.paprnow.in").replace(/\/+$/, "");
const appHost = new URL(appUrl).host;
const authPages = ["/login", "/signup", "/verify-email", "/forgot-password", "/reset-password", "/auth/callback"];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  reactStrictMode: true,
  poweredByHeader: false,
  // The sign-in pages are also served at app.paprnow.in/login and /signup: the app forwards those paths here.
  // "/site-static" is how their scripts and styles are fetched through the app's address (Next.js multi-zones).
  assetPrefix: "/site-static",
  // The forms post from app.paprnow.in, so that origin must be allowed for server actions
  experimental: { serverActions: { allowedOrigins: [appHost] } },
  async redirects() {
    return [
      { source: "/signup/verify", destination: "/verify-email", permanent: true },
      // The old trial page: the dashboard now lives in the app
      { source: "/account", destination: `${appUrl}/dashboard`, permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Sign-in pages and email links are never cached or framed
      ...authPages.map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Frame-Options", value: "DENY" }],
      })),
    ];
  },
};

export default nextConfig;
