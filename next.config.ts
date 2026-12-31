import type { NextConfig } from "next";

const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://app.paprnow.in").replace(/\/+$/, "");
// Sign in and sign up live only in the app. These redirects keep old links, bookmarks and e-mails working.
// Temporary (307) until the move has been checked on the live site; then switch `permanent` to true.
const PERMANENT = false;
const moved = ["/login", "/signup", "/signup/verify", "/forgot-password", "/reset-password", "/auth/callback"];

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      ...moved.map((path) => ({ source: path, destination: `${appUrl}${path}`, permanent: PERMANENT })),
      // The old trial page: customers now see their account in the app
      { source: "/account", destination: `${appUrl}/dashboard`, permanent: PERMANENT },
    ];
  },
};

export default nextConfig;
