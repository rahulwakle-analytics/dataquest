import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { isSupabaseConfigured, SupabaseNotConfiguredError, supabaseAnonKey, supabaseUrl } from "./env";

/** A Supabase client acting as the signed-in user (or anonymous), for Server Components, Actions and Route Handlers. */
export async function createClient() {
  if (!isSupabaseConfigured) throw new SupabaseNotConfiguredError();
  const store = await cookies();
  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. The middleware refreshes sessions.
        }
      },
    },
  });
}
