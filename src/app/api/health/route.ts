import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseUrl } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

/**
 * Reports only whether the Supabase settings are present (yes/no). Never returns a value.
 * - `inBuild`: the app was built with them, so signup works.
 * - `atRuntime`: the project has them now. If this is true and `inBuild` is false, redeploy without the build cache.
 */
export function GET() {
  const env = process.env as Record<string, string | undefined>;
  const present = (k: string) => Boolean(env[k]?.trim()); // dynamic key, so it is NOT inlined at build time
  return NextResponse.json(
    {
      inBuild: isSupabaseConfigured,
      // true when the built-in public fallback is used instead of Vercel variables
      usingFallback: supabaseUrl !== process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(),
      atRuntime: { NEXT_PUBLIC_SUPABASE_URL: present("NEXT_PUBLIC_SUPABASE_URL"), NEXT_PUBLIC_SUPABASE_ANON_KEY: present("NEXT_PUBLIC_SUPABASE_ANON_KEY") },
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
      env: process.env.VERCEL_ENV ?? null,
    },
    { headers: { "cache-control": "no-store" } }
  );
}
