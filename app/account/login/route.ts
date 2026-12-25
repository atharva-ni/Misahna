import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  COOKIE,
  createPkce,
  getEndpoints,
  isAccountsConfigured,
  redirectUri,
  secureCookie,
} from "@/lib/customer-account";

// Only same-site paths: "/orders" yes, "//evil.com" or "/\evil.com" no.
const safePath = (p: string) => (/^\/(?![/\\])/.test(p) ? p : "/account");

export async function GET(req: NextRequest) {
  if (!isAccountsConfigured) return NextResponse.redirect(new URL("/account?error=setup", req.url));

  const email = req.nextUrl.searchParams.get("email")?.trim() ?? "";
  const returnTo = req.nextUrl.searchParams.get("returnTo") ?? "/account";
  const { verifier, challenge, state, nonce } = createPkce();

  (await cookies()).set(
    COOKIE.oauth,
    JSON.stringify({ verifier, state, nonce, returnTo: safePath(returnTo) }),
    { ...secureCookie, maxAge: 600 },
  );

  const { authorization } = await getEndpoints();
  const url = new URL(authorization);
  url.searchParams.set("scope", "openid email customer-account-api:full");
  url.searchParams.set("client_id", process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID!);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("nonce", nonce);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  if (email) url.searchParams.set("login_hint", email);

  return NextResponse.redirect(url);
}
