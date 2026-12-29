/**
 * Supabase connection settings.
 *
 * These two values are PUBLIC by design: the URL and the "anon" key are sent to every visitor's browser and
 * Row Level Security is what protects the data. Vercel's NEXT_PUBLIC_* variables win when they are present;
 * the fallback keeps sign-up working if they are missing from the Vercel project at build time.
 * NEVER put the service_role key or any secret here.
 *
 * Each variable must be referenced by its full literal name so Next.js can inline it at build time.
 */
const FALLBACK_URL = "https://pkeglbufrjtnzqguayqs.supabase.co";
const FALLBACK_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBrZWdsYnVmcmp0bnpxZ3VheXFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxMjgyNzQsImV4cCI6MjExMTcwNDI3NH0.OkOGtbwr8LrXDPwB7uFVeLRlvYTsxoAwMu3KCYIn5XE";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || FALLBACK_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || FALLBACK_ANON_KEY;
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
