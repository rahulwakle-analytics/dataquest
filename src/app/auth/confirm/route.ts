import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth/validation";
import { createClient } from "@/lib/supabase/server";

/** Email links (sign-up confirmation, password reset) land here and are exchanged for a session. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  const supabase = await createClient();

  const { error } = tokenHash && type ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash }) : code ? await supabase.auth.exchangeCodeForSession(code) : { error: new Error("missing token") };
  if (error) return NextResponse.redirect(new URL("/login?error=link", request.url));
  return NextResponse.redirect(new URL(next, request.url));
}
