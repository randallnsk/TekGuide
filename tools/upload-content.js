// Uploads build/content.json into the protected app_content table.
// Usage: node tools/build-content.js && SUPABASE_PROJECT_REF=<ref> NODE_USE_ENV_PROXY=1 node tools/upload-content.js
const fs = require('fs');
const path = require('path');
const { sql } = require('./supabase-api');

(async () => {
  const json = fs.readFileSync(path.join(__dirname, '..', 'build', 'content.json'), 'utf8');
  JSON.parse(json); // must be valid
  let tag = 'tg'; while (json.includes('$' + tag + '$')) tag += 'x'; // dollar-quote that can't appear in the text
  await sql(`insert into public.app_content (id, body) values ('main', $${tag}$${json}$${tag}$::jsonb)
             on conflict (id) do update set body = excluded.body, updated_at = now();`);
  const rows = await sql(`select length(body::text) as size, updated_at from public.app_content where id = 'main';`);
  console.log('Uploaded content:', rows[0]);
})().catch((e) => { console.error(e.message); process.exit(1); });
