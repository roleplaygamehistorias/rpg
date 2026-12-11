import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }

  return createBrowserClient(url, key, {
    auth: {
      // The static page exchanges the OAuth code explicitly in app/page.tsx.
      // Disable automatic URL detection to prevent a competing PKCE exchange.
      detectSessionInUrl: false,
    },
  });
}
