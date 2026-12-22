// Shared helpers for the TekGuide server functions. tools/deploy-functions.js inlines
// this file into each function, so every function deploys as one self-contained file.

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const APP_URL = (Deno.env.get("APP_URL") ?? "").replace(/\/$/, "");

export const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": APP_URL || "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
}

export function appUrl(): string {
  if (!APP_URL) throw new Error("APP_URL secret is not set");
  return APP_URL;
}

export type User = { id: string; email: string; sessionId: string };

// Checks the login token with Supabase Auth, then reads its session id.
export async function getUser(req: Request): Promise<User | null> {
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` } });
  if (!r.ok) return null;
  const user = await r.json();
  const part = token.split(".")[1] ?? "";
  const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "=")));
  if (!payload.session_id || payload.sub !== user.id) return null;
  return { id: user.id, email: user.email, sessionId: payload.session_id };
}

// Database access through the REST API with the service key (server only).
export async function db(path: string, init: RequestInit = {}): Promise<any> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!r.ok) throw new Error(`db ${path}: ${r.status} ${await r.text()}`);
  const text = await r.text();
  return text ? JSON.parse(text) : null;
}

export function upsert(table: string, row: Record<string, unknown>): Promise<any> {
  return db(table, { method: "POST", body: JSON.stringify(row), headers: { Prefer: "resolution=merge-duplicates,return=minimal" } });
}

// Stripe REST call. Params use Stripe's bracket names, e.g. {"line_items[0][price]": "price_..."}.
export async function stripe(path: string, params?: Record<string, string>, method = params ? "POST" : "GET"): Promise<any> {
  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!key) throw new Error("STRIPE_SECRET_KEY secret is not set");
  const r = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: params ? new URLSearchParams(params).toString() : undefined,
  });
  const body = await r.json();
  if (!r.ok) throw new Error(`stripe ${path}: ${r.status} ${body?.error?.message ?? ""}`);
  return body;
}

export async function getSubscription(userId: string): Promise<any | null> {
  const rows = await db(`subscriptions?user_id=eq.${userId}&select=*`);
  return rows?.[0] ?? null;
}

export const ACTIVE = ["active", "trialing"];

// The one gate for anything paid: signed in, on the current device, with an active subscription.
// Returns the user, or the refusal to send back.
export async function requireAccess(req: Request): Promise<{ user: User } | { refuse: Response }> {
  const user = await getUser(req);
  if (!user) return { refuse: json({ code: "not_signed_in" }, 401) };
  const dev = (await db(`devices?user_id=eq.${user.id}&select=session_id`))?.[0];
  if (!dev || dev.session_id !== user.sessionId) return { refuse: json({ code: "other_device" }, 409) };
  const sub = await getSubscription(user.id);
  if (!sub || !ACTIVE.includes(sub.status)) return { refuse: json({ code: "no_subscription", status: sub?.status ?? "none" }, 402) };
  return { user };
}

export function handleOptions(req: Request): Response | null {
  return req.method === "OPTIONS" ? new Response("ok", { headers: CORS }) : null;
}
