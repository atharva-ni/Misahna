import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { clearTokens, COOKIE, getEndpoints, isAccountsConfigured } from "@/lib/customer-account";
import { site } from "@/lib/site";

export async function GET(req: NextRequest) {
  const idToken = (await cookies()).get(COOKIE.idToken)?.value;
  await clearTokens();
  if (!isAccountsConfigured || !idToken) return NextResponse.redirect(new URL("/", req.url));
  try {
    const { logout } = await getEndpoints();
    const url = new URL(logout);
    url.searchParams.set("id_token_hint", idToken);
    url.searchParams.set("post_logout_redirect_uri", `${site.url}/`);
    return NextResponse.redirect(url);
  } catch {
    return NextResponse.redirect(new URL("/", req.url));
  }
}
