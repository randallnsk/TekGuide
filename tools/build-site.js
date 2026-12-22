// Copies ONLY the public app files into dist/. This is what Cloudflare Pages publishes.
// The guides (content/ and build/) are never copied: they live behind the login.
// It never deletes anything. If dist/ holds a file it didn't put there, it stops.
// Usage: node tools/build-site.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');

const FILES = ['index.html', 'manifest.json', 'styles.css', 'config.js', 'loader.js', 'service-worker.js',
  'app.js', 'guide.js', 'equipment.js', 'brandsui.js', 'mybuilding.js', 'plans.js', 'search.js', 'checklist.js',
  'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const DIRS = ['photos'];

fs.mkdirSync(dist, { recursive: true });
const allowed = new Set([...FILES, ...DIRS]);
const extra = fs.readdirSync(dist).filter((f) => !allowed.has(f));
if (extra.length) throw new Error('dist/ has files this tool did not make: ' + extra.join(', ') + '. Move them out, then run again.');

for (const f of FILES) fs.copyFileSync(path.join(root, f), path.join(dist, f));
for (const d of DIRS) fs.cpSync(path.join(root, d), path.join(dist, d), { recursive: true });

// Safety check: no guide data may end up in the public site.
for (const f of fs.readdirSync(dist)) {
  if (!f.endsWith('.js')) continue;
  const s = fs.readFileSync(path.join(dist, f), 'utf8');
  if (/window\.TG_(CONTENT|ROUNDS|ESCALATION|DRAWINGS|MANUALS|BUILDING|EXAMPLES|CODEGUIDES|BRANDS|WIRING|PLANS)\s*=\s*[{[]/.test(s)) {
    throw new Error('guide data found in public file ' + f);
  }
}
console.log('Wrote dist/ with', fs.readdirSync(dist).length, 'entries (no guide data).');
