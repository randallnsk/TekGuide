// Receives Stripe's payment notices and keeps the subscriptions table up to date.
// Deployed with JWT checking off: Stripe signs each notice instead, and every one is verified.
import { db, json, stripe, upsert } from "../_shared/util.ts";

const enc = new TextEncoder();

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// Stripe-Signature: t=<time>,v1=<hex hmac>[,v1=...]. Signed text is "<time>.<raw body>".
export async function verify(body: string, header: string, secret: string, now = Date.now() / 1000): Promise<boolean> {
  const parts = header.split(",").map((p) => p.split("="));
  const t = parts.find(([k]) => k === "t")?.[1];
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !sigs.length || Math.abs(now - Number(t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`${t}.${body}`)));
  const hex = [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
  return sigs.some((s) => safeEqual(s, hex));
}

function periodEnd(sub: any): string | null {
  const s = sub.current_period_end ?? sub.items?.data?.[0]?.current_period_end;
  return s ? new Date(s * 1000).toISOString() : null;
}

async function saveSubscription(sub: any, userIdHint?: string) {
  let userId = userIdHint ?? sub.metadata?.user_id;
  if (!userId) {
    const row = (await db(`subscriptions?stripe_customer_id=eq.${encodeURIComponent(sub.customer)}&select=user_id`))?.[0];
    userId = row?.user_id;
  }
  if (!userId) { console.warn("no user for subscription", sub.id); return; }
  await upsert("subscriptions", {
    user_id: userId,
    stripe_customer_id: sub.customer,
    stripe_subscription_id: sub.id,
    status: sub.status,
    current_period_end: periodEnd(sub),
    updated_at: new Date().toISOString(),
  });
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ code: "method" }, 405);
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!secret) return json({ code: "not_configured" }, 500);
  const body = await req.text();
  if (!(await verify(body, req.headers.get("Stripe-Signature") ?? "", secret))) return json({ code: "bad_signature" }, 400);

  try {
    const event = JSON.parse(body);
    const obj = event.data.object;
    switch (event.type) {
      case "checkout.session.completed":
        if (obj.mode === "subscription" && obj.subscription) {
          await saveSubscription(await stripe(`subscriptions/${obj.subscription}`), obj.client_reference_id ?? undefined);
        }
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        // Re-read from Stripe so a late or repeated notice can't set an old status.
        await saveSubscription(await stripe(`subscriptions/${obj.id}`));
        break;
    }
    return json({ received: true });
  } catch (e) {
    console.error(e);
    return json({ code: "server_error" }, 500); // Stripe retries failed notices.
  }
});
