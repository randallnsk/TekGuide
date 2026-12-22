// Bundles the app into one self-contained page (used for the Claude preview link).
// Run node tools/build-content.js first.
// Usage: node tools/build-preview.js <output.html>
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const html = read('index.html');
const between = (a, b) => html.split(a)[1].split(b)[0].trim();
const head = between('<!--HEAD-START-->', '<!--HEAD-END-->');
const app = between('<!--APP-START-->', '<!--APP-END-->');

// Photos are embedded so the single-file preview shows them.
const inlinePhotos = (s) => s.replace(/"(photos\/[^"]+\.(jpe?g|png))"/g, (m, p, ext) =>
  '"data:image/' + (ext === 'png' ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(path.join(root, p)).toString('base64') + '"');
const script = (js) => '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>';

// The preview can't fetch files, so the content bundle is embedded and the loader uses it.
const content = inlinePhotos(read('build/content.json'));
const out = [
  head,
  '<style>\n' + read('styles.css') + '\n</style>',
  app,
  // Same job as loader.js, done inline: put the content in place, then run the app files in order.
  script('(function (d) { window.TG_LOADER = true; for (var k in d) window[k] = d[k]; })(' + content + ');'),
  ...['app.js', 'guide.js', 'equipment.js', 'brandsui.js', 'mybuilding.js', 'plans.js', 'search.js', 'checklist.js'].map((f) => script(read(f))),
  script('window.TG && window.TG.start && window.TG.start();'),
].join('\n');

const dest = process.argv[2] || path.join(root, 'preview.html');
fs.writeFileSync(dest, out);
console.log('Wrote', dest, Math.round(out.length / 1024) + ' KB');
