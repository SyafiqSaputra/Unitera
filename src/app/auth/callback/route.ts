import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authLink, passwordFlowCookie } from "@/features/identity/links";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const code = query.get("code");
  const origin = authLink("/auth/callback");
  const send = (pathname: string) => NextResponse.redirect(new URL(pathname, origin), {
    status: 303,
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });

  if (!code || !/^[A-Za-z0-9_-]{16,256}$/.test(code)) return send("/verify-email");
  const client = await createSupabaseServerClient();
  const { data, error } = await client.auth.exchangeCodeForSession(code);
  if (error || !data.user?.email_confirmed_at) return send("/verify-email");

  if (query.get("flow") === "recovery") {
    (await cookies()).set(passwordFlowCookie, data.user.id, {
      httpOnly: true, sameSite: "lax", secure: origin.protocol === "https:", maxAge: 600, path: "/",
    });
    return send("/reset-password");
  }
  return send("/participant");
}
