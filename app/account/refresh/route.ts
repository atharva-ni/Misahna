import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { clearTokens, COOKIE, refreshTokens, saveTokens } from "@/lib/customer-account";

export async function GET(req: NextRequest) {
  const refresh = (await cookies()).get(COOKIE.refresh)?.value;
  if (refresh) {
    try {
      await saveTokens(await refreshTokens(refresh));
      return NextResponse.redirect(new URL("/account", req.url));
    } catch {}
  }
  await clearTokens();
  return NextResponse.redirect(new URL("/account", req.url));
}
