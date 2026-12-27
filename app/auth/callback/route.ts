import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const destination = request.nextUrl.clone();
  destination.pathname = "/onboarding";
  destination.search = "";

  if (!code) {
    destination.pathname = "/login";
    destination.searchParams.set(
      "error",
      "The confirmation link is invalid or has expired."
    );
    return NextResponse.redirect(destination);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    destination.pathname = "/login";
    destination.searchParams.set(
      "error",
      "We could not confirm your account. Please request a new confirmation email."
    );
  }

  return NextResponse.redirect(destination);
}
