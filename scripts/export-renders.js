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

// ---- v2 "golden hour" sheet + frames
(async () => {
  const G = require('../style/golden.js'), GK = G.CAST;
  const font = `<style>@font-face{font-family:Caveat;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, '..', 'style', 'fonts', 'caveat-latin.woff2')).toString('base64')}) format('woff2');}</style>`;
  const v2 = {
    'v2-16x9-rooftop-medium': ['rooftop', [{ c: GK.minaTeen, pose: 'books', x: 860 }, { c: GK.junTeen, pose: 'neck', x: 1110 }], '16:9', [1920, 1080], 0, G.note(['you never said it,', 'but I heard it anyway'], 1150, 250, { size: 30 }), { zoom: 2.3, cx: 990, cy: 410 }],
    'v2-16x9-hallway': ['hallway', [{ c: GK.junTeen, pose: 'pockets', x: 960, look: -0.2, expr: 'sad' }], '16:9', [1920, 1080], 0, G.note(['everyone else', 'already knew where', 'they were going'], 140, 820, { size: 58, rot: -3 })],
    'v2-16x9-apartment': ['apartment', [{ c: GK.minaAdult, pose: 'stand', expr: 'smile', x: 800, look: 0.3 }, { c: GK.junAdult, pose: 'wave', x: 1050 }], '16:9', [1920, 1080], 0, '', { zoom: 1.5, cx: 930, cy: 560 }],
    'v2-9x16-bedroom': ['bedroom', [{ c: GK.minaTeen, pose: 'phone', x: 1000 }], '9:16', [1080, 1920], 700, G.note(['what do I even', 'say to him?'], 735, 170, { size: 44, rot: -5 })],
    'v2-9x16-office': ['office', [{ c: GK.junAdult, pose: 'slump', x: 1240 }], '9:16', [1080, 1920], 1000, G.note(['still here.', 'again.'], 1040, 160, { size: 48, color: '#DCEBFF', shadow: '#1A2040' })],
  };
  const b = await chromium.launch();
  for (const [name, [set, cast, aspect, [w, h], cropX, overlay, cam]] of Object.entries(v2)) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const svg = G.frame(set, cast, aspect, cropX, overlay, cam).replace('<svg ', `<svg width="${w}" height="${h}" `);
    await p.setContent(`<html><head>${font}</head><body style="margin:0">${svg}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name + '.png') });
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.join(__dirname, '..', 'style', 'golden-sheet.html'));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(out, 'v2-golden-sheet.png'), fullPage: true });
  await b.close();
  console.log('v2 done');
})();
