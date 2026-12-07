// Returns the guides only to a signed-in user, on their current device, with an active subscription.
import { ACTIVE, db, getSubscription, getUser, handleOptions, json } from "../_shared/util.ts";

Deno.serve(async (req) => {
  const pre = handleOptions(req); if (pre) return pre;
  try {
    const user = await getUser(req);
    if (!user) return json({ code: "not_signed_in" }, 401);

    const dev = (await db(`devices?user_id=eq.${user.id}&select=session_id`))?.[0];
    if (!dev || dev.session_id !== user.sessionId) return json({ code: "other_device" }, 409);

    const sub = await getSubscription(user.id);
    if (!sub || !ACTIVE.includes(sub.status)) return json({ code: "no_subscription", status: sub?.status ?? "none" }, 402);

    const row = (await db("app_content?id=eq.main&select=body,updated_at"))?.[0];
    if (!row) return json({ code: "no_content" }, 503);
    return json({ content: row.body, version: row.updated_at, checkedAt: new Date().toISOString() });
  } catch (e) {
    console.error(e);
    return json({ code: "server_error" }, 500);
  }
});
