// Bundles every file in content/ into one JSON file: build/content.json.
// In the paid version this bundle is stored behind the login (see PAID-VERSION.md),
// so the app's public files hold no guides, flowcharts or brand data.
// Usage: node tools/build-content.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
// Order matters only for files that extend an object another file created.
const FILES = ['hvac', 'plumbing', 'electrical', 'fire-life-safety', 'daily-rounds', 'escalation',
  'drawings', 'manuals', 'building', 'examples', 'codeguides', 'brands', 'wiring', 'plans'];

const sandbox = { window: {} };
vm.createContext(sandbox);
for (const f of FILES) vm.runInContext(fs.readFileSync(path.join(root, 'content', f + '.js'), 'utf8'), sandbox, { filename: f + '.js' });

const data = {};
for (const [k, v] of Object.entries(sandbox.window)) if (k.startsWith('TG_')) data[k] = v;

// The connection drawings travel inside the bundle, so they stay behind the login and work with no signal.
const W = data.TG_WIRING;
W.svg = {};
for (const v of Object.values(W.byEquipment)) for (const g of v.diagrams) {
  W.svg[g.file] = fs.readFileSync(path.join(root, 'content', 'wiring', g.file + '.svg'), 'utf8');
}

// The bundle must survive a JSON round trip exactly (no functions or regexes in content).
const json = JSON.stringify(data);
if (JSON.stringify(JSON.parse(json)) !== json) throw new Error('content is not plain JSON');
const unlisted = fs.readdirSync(path.join(root, 'content')).filter((f) => f.endsWith('.js') && !FILES.includes(f.slice(0, -3)));
if (unlisted.length) throw new Error('content files missing from FILES: ' + unlisted.join(', '));

fs.mkdirSync(path.join(root, 'build'), { recursive: true });
fs.writeFileSync(path.join(root, 'build', 'content.json'), json);
console.log('Wrote build/content.json', Math.round(json.length / 1024) + ' KB:', Object.keys(data).join(', '));
