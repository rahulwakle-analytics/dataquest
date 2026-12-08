import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Skip static assets and the self-hosted WebAssembly engines.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|duckdb/|pyodide/|datasets/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|wasm|csv|whl|js)$).*)"],
};
