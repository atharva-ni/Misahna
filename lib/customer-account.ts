import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { apiVersion, isShopifyConfigured, shopifyDomain } from "./shopify/client";
import { site } from "./site";

// Shopify Customer Account API: passwordless sign in with an emailed one-time code.
// https://shopify.dev/docs/api/customer

const clientId = process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID;
export const isAccountsConfigured = Boolean(isShopifyConfigured && clientId);

export const COOKIE = {
  oauth: "ca_oauth",
  access: "ca_access",
  refresh: "ca_refresh",
  idToken: "ca_id",
  expires: "ca_expires",
};

export const secureCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export const redirectUri = `${site.url}/account/callback`;

type Endpoints = {
  authorization: string;
  token: string;
  logout: string;
  graphql: string;
};

let endpointsPromise: Promise<Endpoints> | null = null;

export function getEndpoints(): Promise<Endpoints> {
  endpointsPromise ??= (async () => {
    const base = `https://${shopifyDomain}/.well-known`;
    const [oidc, api] = await Promise.all([
      fetch(`${base}/openid-configuration`, { next: { revalidate: 86400 } }).then((r) => r.json()),
      fetch(`${base}/customer-account-api`, { next: { revalidate: 86400 } }).then((r) => r.json()),
    ]);
    return {
      authorization: oidc.authorization_endpoint,
      token: oidc.token_endpoint,
      logout: oidc.end_session_endpoint,
      graphql: String(api.graphql_api).replace(/\/api\/[^/]+\/graphql$/, `/api/${apiVersion}/graphql`),
    };
  })().catch((e) => {
    endpointsPromise = null;
    throw e;
  });
  return endpointsPromise;
}

const b64url = (buf: Buffer) => buf.toString("base64url");

export function createPkce() {
  const verifier = b64url(randomBytes(32));
  const challenge = b64url(createHash("sha256").update(verifier).digest());
  return { verifier, challenge, state: b64url(randomBytes(16)), nonce: b64url(randomBytes(16)) };
}

type TokenResponse = {
  access_token: string;
  refresh_token: string;
  id_token?: string;
  expires_in: number;
};

async function tokenRequest(body: Record<string, string>): Promise<TokenResponse> {
  const { token } = await getEndpoints();
  const res = await fetch(token, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Origin: site.url,
      "User-Agent": "misahna-store",
    },
    body: new URLSearchParams({ client_id: clientId!, ...body }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Token request failed: ${res.status} ${await res.text()}`);
  return res.json();
}

export const exchangeCode = (code: string, verifier: string) =>
  tokenRequest({ grant_type: "authorization_code", redirect_uri: redirectUri, code, code_verifier: verifier });

export const refreshTokens = (refreshToken: string) =>
  tokenRequest({ grant_type: "refresh_token", refresh_token: refreshToken });

/** Only call from a Route Handler or Server Action (it sets cookies). */
export async function saveTokens(t: TokenResponse) {
  const jar = await cookies();
  const maxAge = 60 * 60 * 24 * 30;
  jar.set(COOKIE.access, t.access_token, { ...secureCookie, maxAge });
  jar.set(COOKIE.refresh, t.refresh_token, { ...secureCookie, maxAge });
  if (t.id_token) jar.set(COOKIE.idToken, t.id_token, { ...secureCookie, maxAge });
  jar.set(COOKIE.expires, String(Date.now() + (t.expires_in - 60) * 1000), { ...secureCookie, maxAge });
}

export async function clearTokens() {
  const jar = await cookies();
  for (const name of [COOKIE.access, COOKIE.refresh, COOKIE.idToken, COOKIE.expires]) jar.delete(name);
}

export type Session = { state: "none" } | { state: "expired" } | { state: "ok"; accessToken: string };

export async function getSession(): Promise<Session> {
  const jar = await cookies();
  const access = jar.get(COOKIE.access)?.value;
  if (!access) return { state: "none" };
  const expires = Number(jar.get(COOKIE.expires)?.value ?? 0);
  if (Date.now() > expires) return jar.get(COOKIE.refresh) ? { state: "expired" } : { state: "none" };
  return { state: "ok", accessToken: access };
}

export type CustomerOrder = {
  id: string;
  name: string;
  processedAt: string;
  financialStatus: string | null;
  statusPageUrl: string;
  totalPrice: { amount: string; currencyCode: string };
  fulfillments: {
    nodes: { status: string; trackingInformation: { number: string | null; url: string | null; company: string | null }[] }[];
  };
  lineItems: { nodes: { title: string; quantity: number; variantTitle: string | null }[] };
};

export type Customer = {
  firstName: string | null;
  emailAddress: { emailAddress: string } | null;
  orders: { nodes: CustomerOrder[] };
};

const CUSTOMER_QUERY = /* GraphQL */ `
  query CustomerOrders {
    customer {
      firstName
      emailAddress { emailAddress }
      orders(first: 25, sortKey: PROCESSED_AT, reverse: true) {
        nodes {
          id
          name
          processedAt
          financialStatus
          statusPageUrl
          totalPrice { amount currencyCode }
          fulfillments(first: 5) {
            nodes { status trackingInformation { number url company } }
          }
          lineItems(first: 10) { nodes { title quantity variantTitle } }
        }
      }
    }
  }
`;

export async function getCustomer(accessToken: string): Promise<Customer> {
  const { graphql } = await getEndpoints();
  const res = await fetch(graphql, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: accessToken },
    body: JSON.stringify({ query: CUSTOMER_QUERY }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Customer Account API ${res.status}`);
  const json = (await res.json()) as { data?: { customer: Customer }; errors?: { message: string }[] };
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
  return json.data!.customer;
}
