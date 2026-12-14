// Renders the style sheet and sample frames to PNG/SVG in renders/.
// Usage: node scripts/export-renders.js   (needs Playwright + Chromium)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const C = require('../style/chapters.js');
const K = C.CAST;
const out = path.join(__dirname, '..', 'renders');
fs.mkdirSync(out, { recursive: true });

const frames = {
  'frame-16x9-classroom': ['classroom', [{ c: K.minaTeen, pose: 'wave', x: 780 }, { c: K.junTeen, pose: 'heart', expr: 'shy', x: 1140 }], '16:9', [1920, 1080]],
  'frame-9x16-classroom': ['classroom', [{ c: K.minaTeen, pose: 'wave', x: 850, scale: 1.0, y: 900 }, { c: K.junTeen, pose: 'heart', expr: 'shy', x: 1080, scale: 1.0, y: 915 }], '9:16', [1080, 1920]],
  'frame-16x9-apartment': ['apartment', [{ c: K.minaAdult, pose: 'hips', expr: 'smile', x: 1250, scale: 1.1 }, { c: K.junAdult, pose: 'wave', x: 1500, scale: 1.1 }], '16:9', [1920, 1080]],
  'frame-9x16-street': ['street', [{ c: K.minaAdult, pose: 'slump', expr: 'tired', x: 1340, scale: 1.05, y: 950 }], '9:16', [1080, 1920], 1170],
};

(async () => {
  const b = await chromium.launch();
  for (const [name, [set, cast, aspect, [w, h], cropX]] of Object.entries(frames)) {
    const svg = C.frame(set, cast, aspect, cropX).replace('<svg ', `<svg width="${w}" height="${h}" `);
    fs.writeFileSync(path.join(out, name + '.svg'), svg);
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(`<body style="margin:0">${svg}</body>`);
    await p.screenshot({ path: path.join(out, name + '.png') });
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.join(__dirname, '..', 'style', 'style-sheet.html'));
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(out, 'style-sheet.png'), fullPage: true });
  await b.close();
  console.log('done');
})();
