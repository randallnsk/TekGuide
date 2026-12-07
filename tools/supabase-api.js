// Small helper for the Supabase Management API (api.supabase.com).
// The access token is never in this code or in the shell: the session's network proxy adds it.
const PROJECT_REF = process.env.SUPABASE_PROJECT_REF;
if (!PROJECT_REF) throw new Error('Set SUPABASE_PROJECT_REF (the id in https://<ref>.supabase.co)');

async function call(method, path, body, headers = {}) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}${path}`, {
    method,
    headers: { Authorization: 'Bearer sbp_placeholder_added_by_proxy', ...headers },
    body,
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : null;
}
const sql = (query) => call('POST', '/database/query', JSON.stringify({ query }), { 'Content-Type': 'application/json' });

module.exports = { call, sql, PROJECT_REF };
