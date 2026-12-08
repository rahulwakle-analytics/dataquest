"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { supabaseAnonKey, supabaseUrl } from "./env";

let client: ReturnType<typeof createBrowserClient<Database>> | null = null;

/** Browser Supabase client (anon key + the user's session cookie). Subject to RLS. */
export function createClient() {
  client ??= createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);
  return client;
}
