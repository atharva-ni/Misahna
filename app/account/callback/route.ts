import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, exchangeCode, saveTokens } from "@/lib/customer-account";

export async function GET(req: NextRequest) {
  const jar = await cookies();
  const raw = jar.get(COOKIE.oauth)?.value;
  jar.delete(COOKIE.oauth);

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  let saved: { verifier: string; state: string; returnTo: string } | null = null;
  try {
    saved = raw ? JSON.parse(raw) : null;
  } catch {}

  if (!code || !saved || saved.state !== state) {
    return NextResponse.redirect(new URL("/account?error=state", req.url));
  }

  try {
    await saveTokens(await exchangeCode(code, saved.verifier));
  } catch (e) {
    console.error("Customer account sign-in failed", e);
    return NextResponse.redirect(new URL("/account?error=failed", req.url));
  }
  return NextResponse.redirect(new URL(saved.returnTo, req.url));
}
