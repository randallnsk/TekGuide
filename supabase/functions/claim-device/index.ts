// Called right after login. Makes this login session the user's only allowed device.
import { getUser, handleOptions, json, upsert } from "../_shared/util.ts";

Deno.serve(async (req) => {
  const pre = handleOptions(req); if (pre) return pre;
  try {
    const user = await getUser(req);
    if (!user) return json({ code: "not_signed_in" }, 401);
    await upsert("devices", { user_id: user.id, session_id: user.sessionId, claimed_at: new Date().toISOString() });
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ code: "server_error" }, 500);
  }
});
