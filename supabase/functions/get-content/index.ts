// Returns the guides only to a signed-in user, on their current device, with an active subscription.
import { db, handleOptions, json, requireAccess } from "../_shared/util.ts";

Deno.serve(async (req) => {
  const pre = handleOptions(req); if (pre) return pre;
  try {
    const access = await requireAccess(req);
    if ("refuse" in access) return access.refuse;

    const row = (await db("app_content?id=eq.main&select=body,updated_at"))?.[0];
    if (!row) return json({ code: "no_content" }, 503);
    return json({ content: row.body, version: row.updated_at, checkedAt: new Date().toISOString() });
  } catch (e) {
    console.error(e);
    return json({ code: "server_error" }, 500);
  }
});
