// Backs up a user's optional My Building entries and photos. Every query is limited to that user.
import { db, handleOptions, json, requireAccess } from "../_shared/util.ts";

const MAX_RECORDS = 900, MAX_PHOTOS = 150, MAX_BODY = 8_000, MAX_PHOTO = 700_000;
const okId = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9-]{1,40}$/.test(v);

Deno.serve(async (req) => {
  const pre = handleOptions(req); if (pre) return pre;
  try {
    const access = await requireAccess(req);
    if ("refuse" in access) return access.refuse;
    const mine = `user_id=eq.${access.user.id}`;
    const uid = access.user.id;
    const input = await req.json().catch(() => ({}));
    const merge = { Prefer: "resolution=merge-duplicates,return=minimal" };

    switch (input.action) {
      case "pull": {
        const records = await db(`building_records?${mine}&select=id,body,t,deleted`);
        const photos = await db(`building_photos?${mine}&select=id`);
        return json({ records, photos: photos.map((p: { id: string }) => p.id) });
      }
      case "push": {
        const list = input.records;
        if (!Array.isArray(list) || !list.length || list.length > 50) return json({ code: "bad_request" }, 400);
        for (const r of list) {
          const okBody = r?.deleted === true || (r?.body && typeof r.body === "object" && JSON.stringify(r.body).length <= MAX_BODY);
          if (!okId(r?.id) || !Number.isSafeInteger(r.t) || !okBody) return json({ code: "bad_request" }, 400);
        }
        const have = new Set((await db(`building_records?${mine}&select=id`)).map((r: { id: string }) => r.id));
        list.forEach((r: { id: string }) => have.add(r.id));
        if (have.size > MAX_RECORDS) return json({ code: "too_many" }, 413);
        await db("building_records", {
          method: "POST", headers: merge,
          body: JSON.stringify(list.map((r) => ({ user_id: uid, id: r.id, t: r.t, deleted: r.deleted === true, body: r.deleted === true ? null : r.body }))),
        });
        return json({ ok: true });
      }
      case "photo-put": {
        if (!okId(input.id) || typeof input.data !== "string" || input.data.length > MAX_PHOTO ||
          !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(input.data)) return json({ code: "bad_request" }, 400);
        const ids = (await db(`building_photos?${mine}&select=id`)).map((p: { id: string }) => p.id);
        if (!ids.includes(input.id) && ids.length >= MAX_PHOTOS) return json({ code: "too_many" }, 413);
        await db("building_photos", { method: "POST", headers: merge, body: JSON.stringify({ user_id: uid, id: input.id, data: input.data }) });
        return json({ ok: true });
      }
      case "photo-get": {
        if (!okId(input.id)) return json({ code: "bad_request" }, 400);
        const row = (await db(`building_photos?${mine}&id=eq.${input.id}&select=data`))?.[0];
        return row ? json({ data: row.data }) : json({ code: "not_found" }, 404);
      }
      case "photo-delete": {
        if (!okId(input.id)) return json({ code: "bad_request" }, 400);
        await db(`building_photos?${mine}&id=eq.${input.id}`, { method: "DELETE" });
        return json({ ok: true });
      }
    }
    return json({ code: "bad_request" }, 400);
  } catch (e) {
    console.error(e);
    return json({ code: "server_error" }, 500);
  }
});
