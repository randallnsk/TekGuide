// Opens Stripe's page where a customer can cancel or update their card.
import { appUrl, getSubscription, getUser, handleOptions, json, stripe } from "../_shared/util.ts";

Deno.serve(async (req) => {
  const pre = handleOptions(req); if (pre) return pre;
  try {
    const user = await getUser(req);
    if (!user) return json({ code: "not_signed_in" }, 401);
    const sub = await getSubscription(user.id);
    if (!sub?.stripe_customer_id) return json({ code: "no_customer" }, 404);
    const session = await stripe("billing_portal/sessions", { customer: sub.stripe_customer_id, return_url: `${appUrl()}/` });
    return json({ url: session.url });
  } catch (e) {
    console.error(e);
    return json({ code: "server_error" }, 500);
  }
});
