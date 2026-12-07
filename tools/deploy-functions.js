// Deploys the server functions in supabase/functions to Supabase.
// Each function is deployed as one file, with _shared/util.ts copied in.
// Usage: SUPABASE_PROJECT_REF=<ref> NODE_USE_ENV_PROXY=1 node tools/deploy-functions.js [name...]
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'supabase', 'functions');
const NO_JWT = new Set(['stripe-webhook']); // Stripe can't send a login token; it signs each notice instead

function bundle(name) {
  const shared = fs.readFileSync(path.join(dir, '_shared', 'util.ts'), 'utf8');
  const src = fs.readFileSync(path.join(dir, name, 'index.ts'), 'utf8');
  const out = src.replace(/^import \{[^}]+\} from "\.\.\/_shared\/util\.ts";\n/m, () =>
    '// --- shared helpers (from _shared/util.ts) ---\n' + shared + '\n// --- function ---\n');
  if (out === src) throw new Error(name + ': shared import not found');
  return out;
}

function names(args) {
  return args.length ? args
    : fs.readdirSync(dir).filter((n) => !n.startsWith('_') && fs.existsSync(path.join(dir, n, 'index.ts')));
}

if (require.main === module) {
  const { call } = require('./supabase-api');
  (async () => {
    for (const name of names(process.argv.slice(2))) {
      const form = new FormData();
      form.append('metadata', JSON.stringify({ name, entrypoint_path: 'index.ts', verify_jwt: !NO_JWT.has(name) }));
      form.append('file', new Blob([bundle(name)], { type: 'application/typescript' }), 'index.ts');
      const r = await call('POST', `/functions/deploy?slug=${name}`, form);
      console.log('Deployed', name, r && (r.version ?? r.status ?? ''));
    }
  })().catch((e) => { console.error(e.message); process.exit(1); });
}

module.exports = { bundle, names };
