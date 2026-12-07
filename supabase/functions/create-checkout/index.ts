// Starts a Stripe Checkout page for the signed-in user's subscription.
import { ACTIVE, appUrl, getSubscription, getUser, handleOptions, json, stripe } from "../_shared/util.ts";

Deno.serve(async (req) => {
  const pre = handleOptions(req); if (pre) return pre;
  try {
    const user = await getUser(req);
    if (!user) return json({ code: "not_signed_in" }, 401);
    const price = Deno.env.get("STRIPE_PRICE_ID");
    if (!price) throw new Error("STRIPE_PRICE_ID secret is not set");

    const sub = await getSubscription(user.id);
    if (sub && ACTIVE.includes(sub.status)) return json({ code: "already_subscribed" }, 409);

    const params: Record<string, string> = {
      mode: "subscription",
      "line_items[0][price]": price,
      "line_items[0][quantity]": "1",
      client_reference_id: user.id,
      "subscription_data[metadata][user_id]": user.id,
      success_url: `${appUrl()}/?checkout=success`,
      cancel_url: `${appUrl()}/?checkout=cancel`,
    };
    if (sub?.stripe_customer_id) params.customer = sub.stripe_customer_id;
    else params.customer_email = user.email;

    const session = await stripe("checkout/sessions", params);
    return json({ url: session.url });
  } catch (e) {
    console.error(e);
    return json({ code: "server_error" }, 500);
  }
});
