/*
 * CHAPTERS v2 — "GOLDEN HOUR" look.
 * Indie-anime music-video feel: ~7-head characters, messy layered hair, anime
 * eyes, thin COLOURED line art (no black outlines), two-tone cel shading from a
 * scene light, warm rim light, and a film finish (grade, bloom, colour fringe,
 * grain, vignette). Original characters, sets and colours.
 *
 * Figures: origin = between the feet on the ground, y up is negative.
 * Sets: 1920 x 1080. A 9:16 frame is a 607.5 x 1080 crop of a set.
 */
(function (root) {
  'use strict';

  // ------------------------------------------------------------ utilities
  let UID = 0;
  const uid = (p) => `${p}${++UID}`;
  const f = (n) => Math.round(n * 10) / 10;
  const P2 = (p) => `${f(p[0])} ${f(p[1])}`;
  const hex2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgb2 = (r) => '#' + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex2(a), B = hex2(b); return rgb2(A.map((v, i) => v + (B[i] - v) * t)); };
  const ink = (c) => mix(c, '#2A1426', 0.62);          // coloured line = darker, warmer version of the fill
  const rad = (d) => (d * Math.PI) / 180;
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  // Catmull-Rom through points -> cubic segments (no initial M)
  function catmull(P) {
    let d = '';
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
      d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${P2(p2)}`;
    }
    return d;
  }

  // Tapered limb outline through pts with widths ws (rounded ends)
  function taper(pts, ws) {
    const P = [], W = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 3; k++) {
      const t = k / 3;
      P.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]);
      W.push(ws[i] + (ws[i + 1] - ws[i]) * t);
    }
    P.push(pts[pts.length - 1]); W.push(ws[ws.length - 1]);
    const N = P.length, L = [], R = [];
    for (let i = 0; i < N; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      L.push([P[i][0] + nx * W[i] / 2, P[i][1] + ny * W[i] / 2]);
      R.push([P[i][0] - nx * W[i] / 2, P[i][1] - ny * W[i] / 2]);
    }
    const dir = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    const de = dir(P[N - 2], P[N - 1]), ds = dir(P[1], P[0]), k = 0.66, we = W[N - 1] * k, w0 = W[0] * k;
    let d = `M${P2(L[0])}` + catmull(L);
    d += ` C${P2([L[N - 1][0] + de[0] * we, L[N - 1][1] + de[1] * we])} ${P2([R[N - 1][0] + de[0] * we, R[N - 1][1] + de[1] * we])} ${P2(R[N - 1])}`;
    d += catmull(R.slice().reverse());
    d += ` C${P2([R[0][0] + ds[0] * w0, R[0][1] + ds[1] * w0])} ${P2([L[0][0] + ds[0] * w0, L[0][1] + ds[1] * w0])} ${P2(L[0])} Z`;
    return d;
  }

  function joint(s, start, l1, l2, th, bend) {
    const e = [start[0] + s * Math.sin(rad(th)) * l1, start[1] + Math.cos(rad(th)) * l1];
    const ph = th + bend;
    return [start, e, [e[0] + s * Math.sin(rad(ph)) * l2, e[1] + Math.cos(rad(ph)) * l2]];
  }
  const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // A painted part: fill + cel shadow (shape minus itself shifted toward the light) + coloured line.
  // union=true draws the line UNDER the fill so overlapping pieces read as one outline.
  function part(d, fill, L, o = {}) {
    const line = o.line || ink(fill), lw = o.lw || 2.2;
    let s = '';
    const subs = o.union ? d.split(/(?=M)/).filter((x) => x.trim()) : [d];
    if (o.union) s += subs.map((x) => `<path d="${x}" fill="${fill}" stroke="${line}" stroke-width="${lw * 2}" stroke-linejoin="round"/>`).join('');
    s += subs.map((x) => `<path d="${x}" fill="${fill}"/>`).join('');
    if (!o.flat) {
      const id = uid('sh'), k = o.k || 1;
      s += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><g fill="#fff">${subs.map((x) => `<path d="${x}"/>`).join('')}</g><g fill="#000" transform="translate(${f(L.dx * k)} ${f(L.dy * k)})">${subs.map((x) => `<path d="${x}"/>`).join('')}</g></mask>` +
           `<g fill="${L.shadow}" opacity="${L.op}" mask="url(#${id})">${subs.map((x) => `<path d="${x}"/>`).join('')}</g>`;
    }
    if (!o.union) s += `<path d="${d}" fill="none" stroke="${line}" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round"/>`;
    return s;
  }
  const strokeP = (d, c, w = 1.8, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;

  // -------------------------------------------------------------- tokens
  const SKIN = { light: '#F6D9C4', medium: '#E7B996' };
  const BODY = {
    teen:  { H: 700, a: 44, b: 52, neckL: 13, torso: 175, waist: 120, upper: 118, fore: 106, thighK: 0.51,
             f: { sw: 50, ww: 29, hw: 40, arm: [19, 14, 11], leg: [31, 21, 13] }, m: { sw: 58, ww: 37, hw: 39, arm: [22, 17, 13], leg: [34, 24, 15] },
             ew: 12, eh: 13, blush: 0.45 },
    adult: { H: 760, a: 42, b: 53, neckL: 16, torso: 195, waist: 135, upper: 128, fore: 116, thighK: 0.51,
             f: { sw: 53, ww: 30, hw: 42, arm: [19, 14, 11], leg: [31, 21, 13] }, m: { sw: 64, ww: 40, hw: 41, arm: [24, 18, 14], leg: [36, 25, 16] },
             ew: 11, eh: 10.5, blush: 0.2 },
  };

  const CAST = {
    minaTeen: { id: 'minaTeen', name: 'Mina', age: 'teen', sex: 'f', skin: SKIN.light, hair: '#3E2A33', iris: '#B86A3C', hairStyle: 'shagBob', outfit: 'cardigan', seed: 11, clip: '#F2C14E',
      c: { shirt: '#F7F1E6', ribbon: '#C8464B', skirt: '#3F4A63', cardigan: '#E8D3B0', socks: '#F4EFE6', shoes: '#5B3A30' } },
    junTeen:  { id: 'junTeen', name: 'Jun', age: 'teen', sex: 'm', skin: SKIN.medium, hair: '#2B2633', iris: '#5A4038', hairStyle: 'messy', outfit: 'hoodie', seed: 7, wrist: { color: '#3FA7B5', type: 'band' },
      c: { shirt: '#F4F1EA', tie: '#3F4A63', hoodie: '#6D7457', pants: '#2F3342', shoes: '#ECE5D8', sole: '#B9AE9C' } },
    minaAdult:{ id: 'minaAdult', name: 'Mina', age: 'adult', sex: 'f', skin: SKIN.light, hair: '#3E2A33', iris: '#B86A3C', hairStyle: 'long', outfit: 'trench', seed: 12, clip: '#F2C14E',
      c: { top: '#E2836B', coat: '#CDB08A', pants: '#3B3440', shoes: '#2E2629' } },
    junAdult: { id: 'junAdult', name: 'Jun', age: 'adult', sex: 'm', skin: SKIN.medium, hair: '#2B2633', iris: '#5A4038', hairStyle: 'short', outfit: 'office', seed: 8, wrist: { color: '#3FA7B5', type: 'watch' },
      c: { shirt: '#EEF1F4', tie: '#2F3A55', pants: '#4A4E5A', shoes: '#3A2A26', lanyard: '#9A4B4B' } },
  };

  // arms/legs: [thetaL, bendL, thetaR, bendR]; L = viewer-left limb. theta 0 = down, + = outward.
  const POSES = {
    stand:   { arms: [6, -8, 6, -8],      legs: [2, 0, 5, 4] },
    pockets: { arms: [10, -28, 10, -28],  legs: [3, 0, 6, 5], hide: [1, 1] },
    wave:    { arms: [6, -8, 128, 30],    legs: [2, 0, 5, 4], expr: 'happy', tilt: -5 },
    phone:   { arms: [6, -8, 122, -226],  legs: [2, 0, 6, 5], expr: 'nervous', tilt: 6, look: -0.3, prop: 'phoneEar' },
    books:   { arms: [8, -118, 8, -118],  legs: [2, 0, 4, 3], expr: 'shy', tilt: 5, look: 0.25, prop: 'books' },
    neck:    { arms: [6, -8, 140, -205],  legs: [2, 0, 6, 5], expr: 'nervous', tilt: -6, look: 0.3 },
    slump:   { arms: [3, -4, 3, -4],      legs: [1, 0, 2, 2], expr: 'tired', tilt: 9, look: -0.15 },
    cheer:   { arms: [150, 18, 150, 18],  legs: [7, 0, 7, 0], expr: 'happy' },
    reach:   { arms: [6, -8, 70, -10],    legs: [2, 0, 6, 4], expr: 'smile', look: 0.3 },
  };

  // --------------------------------------------------------------- face
  function face(c, B, L, expr, look, gaze) {
    const a = B.a, b = B.b, ew = B.ew, eh = B.eh, fx = look * a * 0.26;
    const D = '#2A1426', brow = ink(c.hair), skinSh = mix(c.skin, L.shadow, 0.35);
    const ey = b * 0.2, ex = a * 0.42, my = b * 0.7;
    const E = {
      neutral:    { eye: 'open', brow: [0, 0], mouth: 'neutral', blush: 0.6 },
      smile:      { eye: 'open', brow: [-1, 1], mouth: 'smile', blush: 1 },
      happy:      { eye: 'closedUp', brow: [-3, 1], mouth: 'open', blush: 1.6, hatch: true },
      sad:        { eye: 'open', brow: [-6, 2], mouth: 'frown', gazeY: 3, tear: true, blush: 0.5 },
      nervous:    { eye: 'open', brow: [-5, 1], mouth: 'wobble', gaze: -1, sweat: true, hatch: true, blush: 1 },
      surprised:  { eye: 'wide', brow: [-6, -6], mouth: 'o', blush: 0.5 },
      tired:      { eye: 'half', brow: [-2, 2], mouth: 'neutral', bags: true, blush: 0.2 },
      determined: { eye: 'open', brow: [5, -1], mouth: 'tight', blush: 0.3 },
      shy:        { eye: 'down', brow: [-4, 1], mouth: 'smallSmile', hatch: true, blush: 2 },
    }[expr] || {};
    const g = gaze != null ? gaze : (E.gaze || look * 0.8);
    let s = '';

    // blush (soft) + hatching
    const bl = B.blush * (E.blush || 0.6);
    for (const sd of [-1, 1]) {
      const cx = fx + sd * (ex + 3) * (sd * look > 0 ? 0.9 : 1.0), cy = b * 0.5;
      s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="12" ry="6" fill="#F08F8F" opacity="${f(Math.min(0.7, bl))}"/>`;
      if (E.hatch) for (let i = -1; i <= 1; i++) s += strokeP(`M${f(cx + i * 4.5 - 2)} ${f(cy + 4)} L${f(cx + i * 4.5 + 3)} ${f(cy - 4)}`, '#D9606B', 1.5, 0.9);
    }

    const eye = (sd) => {
      const sq = sd * look < -0.1 ? 0.86 : 1;   // far eye narrower in 3/4
      const x = fx + sd * ex * (sd * look < -0.1 ? 0.9 : 1), y = ey, w = ew * sq;
      const inner = [x - sd * w, y + 2], outer = [x + sd * w, y + 1];
      const H = E.eye === 'wide' ? eh * 1.25 : eh;
      const top = [x + sd * 2, y - H * 1.95], bot = [x, y + H * 1.55];
      const almond = `M${P2(inner)} Q${P2(top)} ${P2(outer)} Q${P2(bot)} ${P2(inner)} Z`;
      let e = '';
      if (E.eye === 'closedUp') return strokeP(`M${f(x - w)} ${f(y + 3)} Q${f(x)} ${f(y - H * 1.3)} ${f(x + w)} ${f(y + 3)}`, D, 3.2) + strokeP(`M${P2([x + sd * w, y + 3])} l${sd * 4} 2`, D, 2);
      if (E.eye === 'down' && expr === 'shy') return strokeP(`M${f(x - w)} ${f(y + 1)} Q${f(x)} ${f(y + H * 0.9)} ${f(x + w)} ${f(y + 1)}`, D, 3) + strokeP(`M${P2([x + sd * w, y + 1])} l${sd * 4} -2`, D, 2);
      const cid = uid('ec'), cid2 = uid('ic');
      const ix = x + g * w * 0.32, iy = y + 1 + (E.gazeY || 0), rx = w * (E.eye === 'wide' ? 0.55 : 0.68), ry = H * (E.eye === 'wide' ? 0.8 : 0.98);
      e += `<clipPath id="${cid}"><path d="${almond}"/></clipPath><clipPath id="${cid2}"><ellipse cx="${f(ix)}" cy="${f(iy)}" rx="${f(rx)}" ry="${f(ry)}"/></clipPath>`;
      e += `<path d="${almond}" fill="#FFF8F0"/>`;
      e += `<g clip-path="url(#${cid})"><ellipse cx="${f(ix)}" cy="${f(iy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c.iris}"/>` +
           `<g clip-path="url(#${cid2})"><ellipse cx="${f(ix)}" cy="${f(iy - ry * 0.75)}" rx="${f(rx * 1.3)}" ry="${f(ry * 0.75)}" fill="${mix(c.iris, D, 0.6)}"/></g>` +
           `<ellipse cx="${f(ix)}" cy="${f(iy + 1)}" rx="${f(rx * 0.42)}" ry="${f(ry * 0.5)}" fill="${D}"/>` +
           `<path d="M${P2(inner)} Q${P2(top)} ${P2(outer)} L${f(outer[0])} ${f(y - H)} L${f(inner[0])} ${f(y - H)} Z" fill="${skinSh}" opacity=".25"/>` +
           `<circle cx="${f(ix + rx * 0.38)}" cy="${f(iy - ry * 0.42)}" r="${f(w * 0.26)}" fill="#fff"/><circle cx="${f(ix - rx * 0.35)}" cy="${f(iy + ry * 0.45)}" r="1.6" fill="#fff" opacity=".85"/></g>`;
      if (E.eye === 'half') {
        e += `<path d="M${f(inner[0])} ${f(y - H * 2.2)} L${f(outer[0] + sd * 2)} ${f(y - H * 2.2)} L${f(outer[0] + sd * 2)} ${f(y - H * 0.05)} Q${f(x)} ${f(y - H * 0.35)} ${f(inner[0])} ${f(y + 0.5)} Z" fill="${c.skin}"/>`;
        e += strokeP(`M${P2(inner)} Q${f(x)} ${f(y - H * 0.55)} ${f(outer[0])} ${f(y - H * 0.1)}`, D, 3.2);
      } else {
        e += strokeP(`M${P2(inner)} Q${P2(top)} ${P2(outer)}`, D, 3.4);
        e += strokeP(`M${f(x - sd * w * 0.4)} ${f(y - H * 1.15)} Q${f(x + sd * w * 0.4)} ${f(y - H * 1.45)} ${f(x + sd * w * 0.95)} ${f(y - H * 0.8)}`, ink(c.skin), 1.3, 0.75);
      }
      e += strokeP(`M${P2(outer)} l${sd * (c.sex === 'f' ? 5 : 3)} ${c.sex === 'f' ? -3 : 0}`, D, 2.4);
      e += strokeP(`M${f(x + sd * w * 0.15)} ${f(y + H * 0.8)} Q${f(x + sd * w * 0.75)} ${f(y + H * 0.62)} ${P2(outer)}`, D, 1.4, 0.65);
      if (E.bags) e += strokeP(`M${f(x - w * 0.6)} ${f(y + H * 1.15)} Q${f(x)} ${f(y + H * 1.45)} ${f(x + w * 0.6)} ${f(y + H * 1.15)}`, ink(c.skin), 1.3, 0.55);
      if (E.tear && sd > 0) e += `<path d="M${f(x + w * 0.4)} ${f(y + H * 1.2)} q-4 8 0 11 q4 -3 0 -11Z" fill="#CFEFFF" stroke="#7FB6D6" stroke-width="1.2"/>` + strokeP(`M${f(x - w * 0.6)} ${f(y + H * 0.95)} L${f(x + w * 0.6)} ${f(y + H * 0.95)}`, '#fff', 1.6, 0.9);
      return e;
    };
    s += eye(-1) + eye(1);

    // brows (returned separately so they sit on top of the fringe)
    let brows = '';
    for (const sd of [-1, 1]) {
      const x = fx + sd * ex * (sd * look < -0.1 ? 0.9 : 1), y = ey - eh * 2.05;
      const [iD, oD] = E.brow || [0, 0];
      brows += strokeP(`M${f(x - sd * ew * 0.85)} ${f(y + iD)} Q${f(x)} ${f(y - 3 + (iD + oD) / 2)} ${f(x + sd * ew * 1.1)} ${f(y + 2 + oD)}`, brow, 2.6);
    }
    // nose + mouth
    s += strokeP(`M${f(fx + look * 6 + 1)} ${f(b * 0.46)} q-2.5 5 1.5 6.5`, ink(c.skin), 1.7, 0.85);
    const mx = fx + look * 3, M = {
      neutral: strokeP(`M${f(mx - 5)} ${f(my)} Q${f(mx)} ${f(my + 1.5)} ${f(mx + 5)} ${f(my)}`, D, 1.9),
      smile: strokeP(`M${f(mx - 8)} ${f(my - 2)} Q${f(mx)} ${f(my + 5)} ${f(mx + 8)} ${f(my - 2)}`, D, 2),
      smallSmile: strokeP(`M${f(mx - 5)} ${f(my - 1)} Q${f(mx)} ${f(my + 3)} ${f(mx + 5)} ${f(my - 1)}`, D, 1.9),
      open: `<path d="M${f(mx - 9)} ${f(my - 3)} Q${f(mx)} ${f(my + 13)} ${f(mx + 9)} ${f(my - 3)} Z" fill="#7A2E3A" stroke="${D}" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="${f(mx)}" cy="${f(my + 4)}" rx="4.5" ry="2.4" fill="#E58A8A"/>`,
      frown: strokeP(`M${f(mx - 6)} ${f(my + 2)} Q${f(mx)} ${f(my - 2.5)} ${f(mx + 6)} ${f(my + 2)}`, D, 1.9),
      wobble: strokeP(`M${f(mx - 7)} ${f(my)} Q${f(mx - 3.5)} ${f(my - 3)} ${f(mx)} ${f(my)} Q${f(mx + 3.5)} ${f(my + 3)} ${f(mx + 7)} ${f(my)}`, D, 1.9),
      o: `<ellipse cx="${f(mx)}" cy="${f(my + 2)}" rx="4.5" ry="6" fill="#7A2E3A" stroke="${D}" stroke-width="1.8"/>`,
      tight: strokeP(`M${f(mx - 7)} ${f(my + 1)} L${f(mx + 6)} ${f(my - 1)}`, D, 2.3),
    };
    s += M[E.mouth || 'neutral'];
    if (E.sweat) s += `<path d="M${f(fx + a * 0.9)} ${f(-b * 0.25)} q-6 12 0 16 q6 -4 0 -16Z" fill="#DDF3FF" stroke="#7FB6D6" stroke-width="1.4"/>`;
    return { s, brows };
  }

  // --------------------------------------------------------------- hair
  function lock(root, tip, w, bend) {
    const mx = (root[0] + tip[0]) / 2 + bend, my = (root[1] + tip[1]) / 2;
    const dx = tip[0] - root[0], dy = tip[1] - root[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2;
    return `M${f(root[0] + nx)} ${f(root[1] + ny)} Q${f(mx + nx * 0.85)} ${f(my + ny * 0.85)} ${P2(tip)} Q${f(mx - nx * 0.85)} ${f(my - ny * 0.85)} ${f(root[0] - nx)} ${f(root[1] - ny)} Z`;
  }

  const HAIR = {
    // each returns { back, front, bangs } path strings (head-local coords)
    shagBob(a, b, r) {
      let back = `M${f(-a * 1.2)} ${f(-b * 0.3)} C${f(-a * 1.35)} ${f(-b * 1.5)} ${f(a * 1.35)} ${f(-b * 1.5)} ${f(a * 1.2)} ${f(-b * 0.3)} Z`;
      for (let i = 0; i < 9; i++) { const t = i / 8, x = -a * 1.22 + t * a * 2.44; back += lock([x * 0.85, -b * 0.3], [x * 1.08 + (r() - 0.5) * 8, b * (0.95 + r() * 0.22)], 26, (x < 0 ? -1 : 1) * 4); }
      let front = `M${f(-a * 1.13)} ${f(b * 0.05)} C${f(-a * 1.28)} ${f(-b * 1.42)} ${f(a * 1.28)} ${f(-b * 1.42)} ${f(a * 1.13)} ${f(b * 0.05)} C${f(a * 0.9)} ${f(-b * 0.5)} ${f(-a * 0.9)} ${f(-b * 0.5)} ${f(-a * 1.13)} ${f(b * 0.05)} Z`;
      front += lock([-a * 0.2, -b * 0.95], [-a * 0.45, -b * 1.35], 10, -3) + lock([a * 0.1, -b * 0.98], [a * 0.15, -b * 1.3], 8, 4);
      for (const sd of [-1, 1]) front += lock([sd * a * 0.9, -b * 0.5], [sd * a * 1.05, b * 0.82], 20, sd * 3) + lock([sd * a * 0.8, -b * 0.3], [sd * a * 0.82, b * 0.6], 14, -sd * 2);
      let bangs = '';
      for (let i = 0; i < 7; i++) { const t = i / 6, tx = -a * 0.98 + t * a * 1.96 + (r() - 0.5) * 5; bangs += lock([tx * 0.35 + a * 0.1, -b * 0.9], [tx, -b * (0.42 - Math.abs(t - 0.5) * 0.5) + r() * b * 0.1], 22, (r() - 0.5) * 10 + 4); }
      return { back, front: front + bangs, bangs };
    },
    long(a, b, r) {
      let back = `M${f(-a * 1.2)} ${f(-b * 0.3)} C${f(-a * 1.35)} ${f(-b * 1.5)} ${f(a * 1.35)} ${f(-b * 1.5)} ${f(a * 1.2)} ${f(-b * 0.3)} Z`;
      for (let i = 0; i < 9; i++) { const t = i / 8, x = -a * 1.15 + t * a * 2.3; back += lock([x * 0.9, -b * 0.3], [x * 1.05 + (r() - 0.5) * 10, b * (2.4 + r() * 0.35)], 30, (x < 0 ? -1 : 1) * 6); }
      let front = `M${f(-a * 1.12)} ${f(b * 0.05)} C${f(-a * 1.26)} ${f(-b * 1.4)} ${f(a * 1.26)} ${f(-b * 1.4)} ${f(a * 1.12)} ${f(b * 0.05)} C${f(a * 0.9)} ${f(-b * 0.5)} ${f(-a * 0.9)} ${f(-b * 0.5)} ${f(-a * 1.12)} ${f(b * 0.05)} Z`;
      for (const sd of [-1, 1]) front += lock([sd * a * 0.92, -b * 0.45], [sd * a * 1.12, b * 1.9], 22, sd * 6) + lock([sd * a * 0.78, -b * 0.3], [sd * a * 0.9, b * 1.1], 14, -sd * 3);
      let bangs = '';  // side-swept, parted on the right
      for (let i = 0; i < 6; i++) { const t = i / 5, tx = -a * 1.0 + t * a * 1.55; bangs += lock([a * 0.35, -b * 0.95], [tx, b * (-0.42 + 0.3 * (1 - t) + r() * 0.06)], 26 - t * 6, -8 + r() * 4); }
      bangs += lock([a * 0.4, -b * 0.95], [a * 0.98, -b * 0.15], 18, 6);
      return { back, front: front + bangs, bangs };
    },
    messy(a, b, r) {
      let back = `M${f(-a * 1.16)} ${f(-b * 0.2)} C${f(-a * 1.3)} ${f(-b * 1.5)} ${f(a * 1.3)} ${f(-b * 1.5)} ${f(a * 1.16)} ${f(-b * 0.2)} Z`;
      for (let i = 0; i < 7; i++) { const t = i / 6, x = -a * 1.1 + t * a * 2.2; back += lock([x * 0.8, -b * 0.4], [x * 1.12, b * (0.25 + r() * 0.2)], 22, 3); }
      let front = `M${f(-a * 1.12)} ${f(-b * 0.05)} C${f(-a * 1.3)} ${f(-b * 1.5)} ${f(a * 1.3)} ${f(-b * 1.5)} ${f(a * 1.12)} ${f(-b * 0.05)} C${f(a * 0.9)} ${f(-b * 0.55)} ${f(-a * 0.9)} ${f(-b * 0.55)} ${f(-a * 1.12)} ${f(-b * 0.05)} Z`;
      for (let i = 0; i < 6; i++) { const an = rad(-155 + i * 26 + (r() - 0.5) * 10), R0 = a * 0.9, R1 = a * (1.18 + r() * 0.1);
        front += lock([Math.cos(an) * R0, -b * 0.45 + Math.sin(an) * R0], [Math.cos(an + 0.25) * R1, -b * 0.45 + Math.sin(an + 0.25) * R1], 30, 9); }
      for (const sd of [-1, 1]) front += lock([sd * a * 0.92, -b * 0.4], [sd * a * 1.12, b * 0.35], 18, sd * 4);
      let bangs = '';
      for (let i = 0; i < 7; i++) { const t = i / 6, tx = -a * 0.98 + t * a * 1.96 + (r() - 0.5) * 6; bangs += lock([tx * 0.4 - a * 0.05, -b * 0.9], [tx + (r() - 0.5) * 8, -b * (0.38 - Math.abs(t - 0.5) * 0.4) + r() * b * 0.12], 22, (r() - 0.5) * 14); }
      return { back, front: front + bangs, bangs };
    },
    short(a, b, r) {
      const back = '';
      let front = `M${f(-a * 1.05)} ${f(-b * 0.2)} C${f(-a * 1.16)} ${f(-b * 1.38)} ${f(a * 1.16)} ${f(-b * 1.38)} ${f(a * 1.05)} ${f(-b * 0.2)} C${f(a * 0.8)} ${f(-b * 0.62)} ${f(-a * 0.8)} ${f(-b * 0.62)} ${f(-a * 1.05)} ${f(-b * 0.2)} Z`;
      for (const sd of [-1, 1]) front += lock([sd * a * 0.95, -b * 0.4], [sd * a * 1.0, b * 0.12], 12, sd * 2);
      let bangs = '';
      for (let i = 0; i < 6; i++) { const t = i / 5, tx = -a * 0.95 + t * a * 1.5; bangs += lock([a * 0.45, -b * 0.95], [tx, -b * (0.4 - r() * 0.15) + (1 - t) * b * 0.12], 22, -6 + r() * 3); }
      return { back, front: front + bangs, bangs };
    },
  };

  // --------------------------------------------------------------- head
  function head(c, L, o = {}) {
    const B = BODY[c.age], a = B.a, b = B.b, look = o.look || 0, r = rng(c.seed);
    const hs = HAIR[c.hairStyle](a, b, r);
    const hair = c.hair, hairSh = { ...L, shadow: mix(hair, '#000000', 0.5), op: 0.5 };
    const cx = look * a * 0.22, chinK = c.age === 'adult' ? 0.6 : 0.55;
    const headD = `M${-a} ${f(-b * 0.05)} C${-a} ${f(-b * 1.25)} ${a} ${f(-b * 1.25)} ${a} ${f(-b * 0.05)} C${a} ${f(b * 0.38)} ${f(a * chinK + cx)} ${f(b * 0.7)} ${f(a * 0.12 + cx)} ${f(b * 0.93)} Q${f(cx)} ${f(b * 0.99)} ${f(-a * 0.12 + cx)} ${f(b * 0.93)} C${f(-a * chinK + cx)} ${f(b * 0.7)} ${-a} ${f(b * 0.38)} ${-a} ${f(-b * 0.05)} Z`;
    const hid = uid('hd');
    let back = hs.back ? part(hs.back, mix(hair, '#000000', 0.12), hairSh, { union: true, lw: 1.8 }) : '';
    let s = '';
    if (c.hairStyle === 'short') for (const sd of [-1, 1]) if (sd * look > -0.2) s += part(`M${sd * (a - 3)} ${f(b * 0.0)} C${sd * (a + 9)} ${f(-b * 0.14)} ${sd * (a + 10)} ${f(b * 0.3)} ${sd * (a - 2)} ${f(b * 0.36)} Z`, c.skin, L, { k: 0.5, lw: 1.8 });
    s += part(headD, c.skin, L, { k: 0.8 });
    s += `<clipPath id="${hid}"><path d="${headD}"/></clipPath><g clip-path="url(#${hid})"><path d="${hs.bangs}" transform="translate(${f(L.dx * 0.4)} 9)" fill="${mix(c.skin, L.shadow, 0.55)}" opacity=".55"/></g>`;
    const F = face(c, B, L, o.expr || 'neutral', look, o.gaze);
    s += F.s;
    s += `<g transform="translate(${f(look * a * 0.12)} 0)">` + part(hs.front, hair, hairSh, { union: true, lw: 1.8 });
    // shine ring
    const rr = rng(c.seed + 3); let shine = '';
    const sx = L.dx > 0 ? 1 : -1;
    for (let i = 0; i < 3; i++) { const x0 = sx * a * (0.12 + i * 0.24), y0 = -b * (1.02 - i * 0.1) + rr() * 3; shine += `M${f(x0)} ${f(y0)} q${f(sx * a * 0.22)} ${f(b * 0.1)} ${f(sx * a * 0.26)} ${f(b * 0.36)} `; }
    s += `<path d="${shine}" fill="none" stroke="${mix(hair, '#FFE2C0', 0.38)}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
    s += F.brows;
    if (c.clip) s += clipStar(-a * 0.62, -b * 0.42, 9, c.clip);
    s += '</g>';
    return { back, front: s };
  }
  function clipStar(cx, cy, R, col) {
    let d = '';
    for (let i = 0; i < 10; i++) { const rr = i % 2 ? R * 0.48 : R, an = rad(-90 + i * 36); d += (i ? 'L' : 'M') + f(cx + rr * Math.cos(an)) + ' ' + f(cy + rr * Math.sin(an)); }
    return `<path d="${d}Z" fill="${col}" stroke="${ink(col)}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${f(cx - 2)}" cy="${f(cy - 2)}" r="1.6" fill="#fff" opacity=".8"/>`;
  }

  // ------------------------------------------------------------- figure
  function torsoD(M, e = {}) {
    const sw = M.sw + (e.sw || 0), ww = M.ww + (e.ww || 0), hw = M.hw + (e.hw || 0), top = M.shY, hem = e.hem != null ? e.hem : M.hipY, nk = e.nk || 12, fl = e.flare || 0, ap = top + 68;
    return `M${-nk} ${top - 2} Q${f(-sw * 0.55)} ${top - 1} ${-sw} ${top + 14} Q${-sw - 5} ${top + 42} ${-sw + 3} ${ap} Q${-ww - 3} ${f((ap + M.waistY) / 2)} ${-ww} ${M.waistY} Q${-hw - 2} ${f((M.waistY + hem) / 2)} ${-hw - fl} ${hem} ` +
           `Q0 ${hem + 6} ${hw + fl} ${hem} Q${hw + 2} ${f((M.waistY + hem) / 2)} ${ww} ${M.waistY} Q${ww + 3} ${f((ap + M.waistY) / 2)} ${sw - 3} ${ap} Q${sw + 5} ${top + 42} ${sw} ${top + 14} Q${f(sw * 0.55)} ${top - 1} ${nk} ${top - 2} Z`;
  }

  function figure(c, o = {}) {
    const B = BODY[c.age], S = B[c.sex], L = o.light || LIGHTS.warm;
    const pose = Object.assign({}, POSES[o.pose || 'stand'], o.override || {});
    const expr = o.expr || pose.expr || 'neutral', look = o.look != null ? o.look : (pose.look || 0);
    const headCY = -B.H + B.b, chinY = headCY + B.b * 0.93, shY = chinY + B.neckL, M = { shY, waistY: shY + B.waist, hipY: shY + B.torso, sw: S.sw, ww: S.ww, hw: S.hw };
    const C = c.c;
    let s = `<ellipse cx="0" cy="2" rx="${f(B.H * 0.11)}" ry="10" fill="${L.ground || '#2A1426'}" opacity=".22"/>`;
    const H = head(c, L, { expr, look, gaze: o.gaze });
    const headT = `translate(0 ${f(headCY)}) rotate(${pose.tilt || 0} 0 ${f(B.b + B.neckL)})`;
    s += `<g transform="${headT}">${H.back}</g>`;

    // legs
    const legLen = -30 - (M.hipY - 8), lx = S.hw * 0.42;
    const legs = [-1, 1].map((sg, i) => joint(sg, [sg * lx, M.hipY - 8], legLen * B.thighK, legLen * (1 - B.thighK), pose.legs[i * 2], pose.legs[i * 2 + 1]));
    const out = { minaTeen: 1 };
    const outfit = c.outfit;
    const shoe = (ank, sg, col, kind) => {
      const x = ank[0] + sg * 5, y = ank[1] + 16;
      let d = `M${f(x - 15)} ${f(y + 10)} Q${f(x - 17)} ${f(y - 12)} ${f(x)} ${f(y - 14)} Q${f(x + 17)} ${f(y - 12)} ${f(x + 15)} ${f(y + 10)} Q${f(x)} ${f(y + 14)} ${f(x - 15)} ${f(y + 10)} Z`;
      let r = part(d, col, L, { k: 0.6 });
      if (kind === 'sneaker') r += strokeP(`M${f(x - 15)} ${f(y + 6)} Q${f(x)} ${f(y + 10)} ${f(x + 15)} ${f(y + 6)}`, C.sole || ink(col), 3, 0.9);
      return r;
    };
    if (outfit === 'cardigan') {
      s += part(legs.map((p) => taper(p, S.leg)).join(' '), c.skin, L, { union: true });
      legs.forEach((p, i) => { const sg = i ? 1 : -1, a0 = along(p[1], p[2], 0.72); s += part(taper([a0, [p[2][0], p[2][1] + 4]], [S.leg[2] + 6, S.leg[2] + 8]), C.socks, L, { k: 0.5 }) + strokeP(`M${f(a0[0] - 7)} ${f(a0[1] + 12)} q7 3 14 0 M${f(a0[0] - 7)} ${f(a0[1] + 26)} q7 3 14 0`, ink(C.socks), 1.3, 0.6); s += shoe(p[2], sg, C.shoes, 'loafer'); });
    } else {
      const pc = C.pants;
      s += part(legs.map((p) => taper([p[0], p[1], [p[2][0], p[2][1] + 6]], c.sex === 'm' ? [S.leg[0] + 16, S.leg[1] + 14, S.leg[2] + 14] : [S.leg[0] + 10, S.leg[1] + 8, S.leg[2] + 7])).join(' ') +
        ` M${-S.hw - 1} ${M.waistY + 4} L${S.hw + 1} ${M.waistY + 4} L${S.hw + 3} ${M.hipY + 12} L${-S.hw - 3} ${M.hipY + 12} Z`, pc, L, { union: true });
      legs.forEach((p) => { s += strokeP(`M${P2(along(p[0], p[1], 0.75))} q4 10 -2 18`, ink(pc), 1.4, 0.6); });
      legs.forEach((p, i) => { s += shoe(p[2], i ? 1 : -1, C.shoes, outfit === 'hoodie' ? 'sneaker' : 'flat'); });
    }

    // neck
    s += part(taper([[0, chinY - 14], [0, shY + 6]], [21, 23]), c.skin, L, { k: 0.6 });
    s += `<path d="M-11 ${f(chinY - 4)} L11 ${f(chinY - 4)} L11.5 ${f(chinY + 9)} Q0 ${f(chinY + 17)} -11.5 ${f(chinY + 9)} Z" fill="${mix(c.skin, L.shadow, 0.5)}" opacity=".55"/>`;

    // torso + outfit
    if (outfit === 'cardigan') {
      const sk = `M${-S.ww - 2} ${M.waistY - 4} L${S.ww + 2} ${M.waistY - 4} L${S.hw + 28} ${M.waistY + 128} Q0 ${M.waistY + 138} ${-S.hw - 28} ${M.waistY + 128} Z`;
      s += part(sk, C.skirt, L);
      for (const x of [-0.66, -0.33, 0, 0.33, 0.66]) s += strokeP(`M${f(x * S.ww)} ${M.waistY + 8} L${f(x * (S.hw + 30))} ${M.waistY + 130}`, ink(C.skirt), 1.3, 0.6);
      s += part(torsoD(M, { sw: 6, ww: 11, hw: 10, hem: M.hipY + 18, flare: 4 }), C.cardigan, L);
      s += part(`M-11 ${shY - 3} L11 ${shY - 3} L17 ${M.waistY} L-17 ${M.waistY} Z`, C.shirt, L, { k: 0.5 });
      s += part(`M-17 ${M.waistY} L17 ${M.waistY} L22 ${M.hipY + 15} L-22 ${M.hipY + 15} Z`, C.skirt, L, { k: 0.5 });
      s += part(`M-11 ${shY - 3} L0 ${shY + 12} L-15 ${shY + 8} Z M11 ${shY - 3} L0 ${shY + 12} L15 ${shY + 8} Z`, C.shirt, L, { flat: true, lw: 1.5 });
      s += part(`M0 ${shY + 12} L-13 ${shY + 5} L-11 ${shY + 22} Z M0 ${shY + 12} L13 ${shY + 5} L11 ${shY + 22} Z M-3 ${shY + 14} L-8 ${shY + 34} L-2 ${shY + 31} Z M3 ${shY + 14} L8 ${shY + 34} L2 ${shY + 31} Z`, C.ribbon, L, { flat: true, lw: 1.5 });
      s += `<circle cx="0" cy="${shY + 12}" r="3.6" fill="${C.ribbon}" stroke="${ink(C.ribbon)}" stroke-width="1.5"/>`;
      s += strokeP(`M${-S.sw + 4} ${M.hipY + 8} L${-S.hw - 6} ${M.hipY + 8}`, ink(C.cardigan), 1.2, 0.5);
    } else if (outfit === 'hoodie') {
      s += part(`M${-S.sw + 6} ${shY + 4} Q0 ${shY - 24} ${S.sw - 6} ${shY + 4} Q0 ${shY + 10} ${-S.sw + 6} ${shY + 4} Z`, mix(C.hoodie, '#000000', 0.15), L, { flat: true });
      s += part(torsoD(M, { sw: 4, ww: 6, hw: 6, hem: M.hipY + 14 }), C.hoodie, L);
      s += part(`M-14 ${shY - 3} L14 ${shY - 3} L22 ${M.hipY + 12} L-22 ${M.hipY + 12} Z`, C.shirt, L, { k: 0.5 });
      s += part(`M-11 ${shY - 3} L0 ${shY + 10} L-16 ${shY + 7} Z M11 ${shY - 3} L0 ${shY + 10} L16 ${shY + 7} Z`, C.shirt, L, { flat: true, lw: 1.5 });
      s += part(`M-2 ${shY + 10} L6 ${shY + 10} L9 ${shY + 70} L3 ${shY + 80} L-2 ${shY + 70} Z`, C.tie, L, { k: 0.4 });
      s += strokeP(`M-16 ${shY + 6} q-3 30 0 60 M16 ${shY + 6} q3 30 0 60`, '#EFE7D6', 2.2) + strokeP(`M${-S.sw - 2} ${M.hipY + 2} L${S.sw + 2} ${M.hipY + 2}`, ink(C.hoodie), 1.3, 0.5);
    } else if (outfit === 'trench') {
      const hem = M.hipY + 205;
      s += part(torsoD(M, { sw: 6, ww: 12, hw: 18, hem, flare: 22 }), C.coat, L);
      s += part(`M-13 ${shY - 3} L13 ${shY - 3} L19 ${M.waistY} L-19 ${M.waistY} Z`, C.top, L, { k: 0.5 });
      s += part(`M-19 ${M.waistY} L19 ${M.waistY} L38 ${hem + 2} L-38 ${hem + 2} Z`, C.pants, L, { k: 0.5 });
      s += part(`M-13 ${shY - 3} L-4 ${shY + 40} L-26 ${shY + 14} Z M13 ${shY - 3} L4 ${shY + 40} L26 ${shY + 14} Z`, mix(C.coat, '#FFFFFF', 0.1), L, { k: 0.4 });
      s += part(`M${-S.ww - 12} ${M.waistY - 6} L-19 ${M.waistY - 6} L-19 ${M.waistY + 6} L${-S.ww - 13} ${M.waistY + 6} Z M19 ${M.waistY - 6} L${S.ww + 12} ${M.waistY - 6} L${S.ww + 13} ${M.waistY + 6} L19 ${M.waistY + 6} Z M20 ${M.waistY + 2} l-6 44 l8 -2 Z`, mix(C.coat, '#000000', 0.12), L, { flat: true, lw: 1.5 });
      s += strokeP(`M${-S.hw - 10} ${M.hipY + 60} q8 60 -2 130 M${S.hw + 10} ${M.hipY + 60} q-6 60 4 130`, ink(C.coat), 1.3, 0.45);
    } else if (outfit === 'office') {
      s += part(torsoD(M, { hem: M.waistY + 10 }), C.shirt, L);
      s += strokeP(`M0 ${shY + 30} L0 ${M.waistY + 8}`, ink(C.shirt), 1.3, 0.6);
      s += part(`M-12 ${shY - 3} L-2 ${shY + 14} L-20 ${shY + 10} Z M12 ${shY - 3} L2 ${shY + 14} L20 ${shY + 10} Z`, C.shirt, L, { flat: true, lw: 1.5 });
      s += part(`M-4 ${shY + 14} L5 ${shY + 14} L9 ${shY + 96} L2 ${shY + 106} L-3 ${shY + 96} Z`, C.tie, L, { k: 0.4 });
      s += strokeP(`M-14 ${shY} Q-26 ${shY + 70} -6 ${shY + 112} M14 ${shY} Q22 ${shY + 70} 6 ${shY + 112}`, C.lanyard, 2.6);
      s += part(`M-16 ${shY + 110} L16 ${shY + 110} L16 ${shY + 150} L-16 ${shY + 150} Z`, '#F7F4EE', L, { flat: true, lw: 1.5 }) + `<rect x="-11" y="${shY + 118}" width="10" height="12" fill="#9AB3C6"/>`;
      s += part(`M${-S.ww - 2} ${M.waistY + 4} L${S.ww + 2} ${M.waistY + 4} L${S.ww + 2} ${M.waistY + 14} L${-S.ww - 2} ${M.waistY + 14} Z`, '#3A2A26', L, { flat: true, lw: 1.4 });
    }

    // arms
    const sl = { cardigan: [C.cardigan, 1.08, [30, 27, 27], 'paw'], hoodie: [C.hoodie, 0.98, [30, 26, 24], 'cuff'], trench: [C.coat, 0.97, [30, 26, 24], 'cuff'], office: [C.shirt, 0.6, [30, 27], 'roll'] }[outfit];
    [-1, 1].forEach((sg, i) => {
      const sh = [sg * (S.sw - 11), shY + 18];
      const pts = joint(sg, sh, B.upper, B.fore, pose.arms[i * 2], pose.arms[i * 2 + 1]);
      const hidden = pose.hide && pose.hide[i];
      const dir = (() => { const dx = pts[2][0] - pts[1][0], dy = pts[2][1] - pts[1][1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; })();
      const prop = pose.prop;
      // hand (under sleeve so a paw sleeve overlaps it)
      const handAt = (w) => {
        const tip = [w[0] + dir[0] * 22, w[1] + dir[1] * 22], perp = [-dir[1] * sg, dir[0] * sg];
        return part(taper([w, tip], [S.arm[2] + 3, S.arm[2] + 1]), c.skin, L, { k: 0.5, lw: 1.8 }) +
               part(taper([[w[0] + dir[0] * 4 + perp[0] * 7, w[1] + dir[1] * 4 + perp[1] * 7], [w[0] + dir[0] * 14 + perp[0] * 9, w[1] + dir[1] * 14 + perp[1] * 9]], [7, 6]), c.skin, L, { flat: true, lw: 1.6 });
      };
      let arm = '';
      if (sl[3] === 'roll') {
        arm += part(taper(pts, S.arm), c.skin, L);
        const e2 = along(pts[1], pts[2], 0.18);
        arm += part(taper([pts[0], pts[1], e2], sl[2].concat([26])), sl[0], L);
        arm += part(taper([along(pts[1], pts[2], 0.06), along(pts[1], pts[2], 0.2)], [25, 24]), mix(sl[0], '#8C9AAD', 0.18), L, { k: 0.4 });
      } else {
        if (!hidden) arm += handAt(along(pts[1], pts[2], sl[3] === 'paw' ? 0.88 : 0.95));
        const end = sl[3] === 'paw' ? along(pts[1], pts[2], 1.04) : along(pts[1], pts[2], 0.94);
        arm = arm + part(taper([pts[0], pts[1], end], sl[2]), sl[0], L);
        if (sl[3] === 'cuff') arm += part(taper([along(pts[1], pts[2], 0.82), end], [sl[2][2] + 1, sl[2][2] + 1]), mix(sl[0], '#000000', 0.1), L, { k: 0.4 });
        arm += strokeP(`M${P2(along(pts[0], pts[1], 0.85))} q${sg * 6} 6 ${sg * 2} 14`, ink(sl[0]), 1.2, 0.5);
      }
      if (sl[3] === 'roll' && !hidden) arm += handAt(along(pts[1], pts[2], 0.95));
      if (c.wrist && sg > 0) {
        const w0 = along(pts[1], pts[2], sl[3] === 'roll' ? 0.78 : 0.76), w1 = along(pts[1], pts[2], sl[3] === 'roll' ? 0.88 : 0.82);
        arm += part(taper([w0, w1], [S.arm[2] + 9, S.arm[2] + 9]), c.wrist.color, L, { k: 0.4, lw: 1.6 });
        if (c.wrist.type === 'watch') arm += `<circle cx="${f((w0[0] + w1[0]) / 2)}" cy="${f((w0[1] + w1[1]) / 2)}" r="6.5" fill="#F7F4EE" stroke="${ink('#cccccc')}" stroke-width="1.6"/>`;
      }
      if (prop === 'phoneEar' && sg > 0) { const w = pts[2]; arm += `<rect x="${f(w[0] - 9)}" y="${f(w[1] - 26)}" width="15" height="30" rx="3" fill="#2E2A3A" stroke="#1A1520" stroke-width="1.5" transform="rotate(-18 ${f(w[0])} ${f(w[1])})"/>`; }
      s += arm;
    });
    if (pose.prop === 'books') {
      const y = shY + 72;
      s += part(`M-34 ${y} L30 ${y - 6} L32 ${y + 66} L-32 ${y + 72} Z`, '#B9573F', L) + part(`M-30 ${y + 6} L34 ${y} L35 ${y + 18} L-29 ${y + 24} Z`, '#E8C76A', L, { k: 0.4 }) + part(`M-26 ${y + 30} L38 ${y + 24} L38 ${y + 44} L-26 ${y + 50} Z`, '#5D7A8C', L, { k: 0.4 });
      for (const sg of [-1, 1]) s += part(taper([[sg * 28, y + 30], [sg * 18, y + 36]], [15, 13]), c.skin, L, { k: 0.4, lw: 1.8 });
    }

    s += `<g transform="${headT}">${H.front}</g>`;
    return s;
  }

  // ------------------------------------------------------------ lights
  // dx/dy: shift of the shading mask (toward the light). shadow colour + opacity, rim colour.
  const LIGHTS = {
    warm:   { dx: 7, dy: -4, shadow: '#7A3F5E', op: 0.32, rim: '#FFD7A0', ground: '#5A2A3A' },
    sunset: { dx: -8, dy: -3, shadow: '#6A2F5A', op: 0.38, rim: '#FFB27A', ground: '#4A2040' },
    window: { dx: -7, dy: -4, shadow: '#6E4060', op: 0.34, rim: '#FFE2B0', ground: '#5A3040' },
    office: { dx: 7, dy: -3, shadow: '#2E3A66', op: 0.36, rim: '#BFE4FF', ground: '#1A2040' },
    dusk:   { dx: 8, dy: -4, shadow: '#3A2E66', op: 0.38, rim: '#FFC08A', ground: '#1E1A3A' },
    lamp:   { dx: -7, dy: -5, shadow: '#5E3450', op: 0.36, rim: '#FFD08A', ground: '#3A2030' },
  };

  // --------------------------------------------------------------- sets
  const R = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rg = (id, c, a = 0.7) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const ln = (d, c, w = 2, op = 0.55) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;

  const SETS = {
    bedroom: { period: 'High school', label: 'Bedroom · sunrise', light: 'window', grade: ['#FFB38A', '#B48AD0'], draw() {
      let s = `<defs>${lg('bw', [[0, '#F2C6A8'], [1, '#D9A9A6']])}${lg('bsky', [[0, '#FFD6A3'], [0.6, '#FFB991'], [1, '#F59A8C']])}${rg('bsun', '#FFE9B8', 0.9)}</defs>`;
      s += R(0, 0, 1920, 1080, 'url(#bw)') + R(0, 840, 1920, 240, '#B97C6C') + ln('M0 840 L1920 840', '#8A5560', 3, 0.5);
      s += R(1190, 120, 560, 600, '#E9B79A') + R(1210, 140, 520, 560, 'url(#bsky)') + `<circle cx="1470" cy="560" r="260" fill="url(#bsun)"/><circle cx="1470" cy="590" r="70" fill="#FFF1CF"/>`;
      s += R(1466, 140, 8, 560, '#E9B79A') + R(1210, 410, 520, 8, '#E9B79A') + ln('M1190 120 h560 v600 h-560 Z', '#A86E6C', 3);
      s += `<path d="M1150 100 h90 v640 q-30 20 -90 0 Z" fill="#F4E3CF"/><path d="M1700 100 h90 v640 q-50 18 -90 0 Z" fill="#F4E3CF"/>` + ln('M1180 120 q10 300 -6 600 M1745 120 q-8 300 6 600', '#C9A08C', 2);
      s += `<path d="M1210 700 L1730 700 L1300 1080 L520 1080 Z" fill="#FFE2B0" opacity=".28"/>`;
      s += R(150, 220, 380, 22, '#A86E5C', 'rx="4"') + R(170, 150, 34, 70, '#6F86A0') + R(206, 160, 28, 60, '#D9935F') + R(236, 140, 30, 80, '#8EA07A') + R(270, 170, 46, 50, '#C9645C') + `<circle cx="450" cy="190" r="30" fill="#7F9A72"/><path d="M430 220 h40 l-6 -28 h-28 Z" fill="#B9785E"/>`;
      s += R(80, 380, 300, 200, '#F6E5CF', 'rx="6" transform="rotate(-3 230 480)"') + ln('M110 420 h220 M110 450 h170 M110 480 h200', '#B78E86', 3, 0.5);
      s += `<path d="M-20 900 Q200 820 640 860 L700 1080 L-20 1080 Z" fill="#F7EADC"/><path d="M-20 950 Q260 890 660 930" fill="none" stroke="#D8BFB0" stroke-width="3"/>`;
      return s; } },
    hallway: { period: 'High school', label: 'School hallway · after class', light: 'window', grade: ['#FFB07A', '#A07AB0'], draw() {
      const vx = 1150, vy = 470;
      let s = `<defs>${lg('hw', [[0, '#C98466'], [1, '#B06E5A']])}${lg('hwin', [[0, '#FFF3D6'], [1, '#FFD9A0']])}</defs>`;
      s += R(0, 0, 1920, 1080, 'url(#hw)');
      s += `<path d="M0 0 L${vx - 130} ${vy - 120} L${vx + 130} ${vy - 120} L1920 0 Z" fill="#D99C7A"/>`;
      s += `<path d="M0 1080 L${vx - 130} ${vy + 110} L${vx + 130} ${vy + 110} L1920 1080 Z" fill="#A8664F"/>`;
      s += `<path d="M0 0 L${vx - 130} ${vy - 120} L${vx - 130} ${vy + 110} L0 1080 Z" fill="#C88466"/>`;
      s += `<path d="M1920 0 L${vx + 130} ${vy - 120} L${vx + 130} ${vy + 110} L1920 1080 Z" fill="#B97862"/>`;
      s += R(vx - 130, vy - 120, 260, 230, '#D59A78') + R(vx - 40, vy - 40, 80, 150, '#FFF0D0', 'opacity=".9"');
      const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      for (const [t0, t1] of [[0.02, 0.2], [0.27, 0.42], [0.48, 0.58], [0.63, 0.7]]) {
        const a0 = lerp([0, 120], [vx - 130, vy - 90], t0), a1 = lerp([0, 120], [vx - 130, vy - 90], t1), b0 = lerp([0, 690], [vx - 130, vy + 50], t0), b1 = lerp([0, 690], [vx - 130, vy + 50], t1);
        s += `<path d="M${P2(a0)} L${P2(a1)} L${P2(b1)} L${P2(b0)} Z" fill="url(#hwin)"/>`;
        const f0 = lerp([0, 1080], [vx - 130, vy + 110], t0), f1 = lerp([0, 1080], [vx - 130, vy + 110], t1);
        s += `<path d="M${P2(b0)} L${P2(b1)} L${f(f1[0] + 520 * (1 - t1))} ${f(f1[1] - 10)} L${f(f0[0] + 520 * (1 - t0))} ${f(f0[1] - 10)} Z" fill="#FFE6B8" opacity=".35"/>`;
      }
      for (let i = 0; i < 10; i++) {
        const t0 = 0.06 + i * 0.085, t1 = t0 + 0.07;
        const p = (t, y0, y1) => lerp([1920, y0], [vx + 130, y1], t);
        s += `<path d="M${P2(p(t0, 260, vy - 70))} L${P2(p(t1, 260, vy - 70))} L${P2(p(t1, 940, vy + 95))} L${P2(p(t0, 940, vy + 95))} Z" fill="${i % 2 ? '#8E6670' : '#86606A'}"/>`;
      }
      s += ln(`M1920 260 L${vx + 130} ${vy - 70} M1920 940 L${vx + 130} ${vy + 95}`, '#8E5E64', 3, 0.5);
      for (const t of [0.15, 0.45, 0.7]) { const a = lerp([0, 0], [vx - 130, vy - 120], t), b = lerp([1920, 0], [vx + 130, vy - 120], t); s += `<path d="M${f(a[0] + (b[0] - a[0]) * 0.35)} ${f(a[1] + 6)} L${f(a[0] + (b[0] - a[0]) * 0.65)} ${f(b[1] + 6)}" stroke="#FFF6E0" stroke-width="${f(14 * (1 - t))}" stroke-linecap="round"/>`; }
      return s; } },
    rooftop: { period: 'High school', label: 'Rooftop · sunset', light: 'sunset', grade: ['#FF9E8A', '#8E78C8'], draw() {
      let s = `<defs>${lg('rs', [[0, '#B79AD8'], [0.45, '#F4A6B0'], [0.8, '#FFC9A0'], [1, '#FFE2B6']])}${rg('rsun', '#FFE9C0', 0.95)}<filter id="soft"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
      s += R(0, 0, 1920, 1080, 'url(#rs)') + `<circle cx="420" cy="600" r="300" fill="url(#rsun)"/><circle cx="420" cy="630" r="80" fill="#FFF3DA"/>`;
      s += `<g filter="url(#soft)" fill="#FFF0F0" opacity=".6"><ellipse cx="1300" cy="220" rx="260" ry="50"/><ellipse cx="1480" cy="190" rx="150" ry="40"/><ellipse cx="600" cy="300" rx="200" ry="34"/></g>`;
      for (const [x, w, h, c] of [[0, 220, 200, '#C9849A'], [200, 140, 280, '#B97A98'], [330, 260, 160, '#C9849A'], [820, 160, 240, '#B97A98'], [970, 250, 180, '#C48098'], [1400, 200, 300, '#B07496'], [1590, 330, 220, '#BE7E98']]) s += R(x, 720 - h, w, h + 40, c, 'opacity=".85"');
      s += `<g fill="#9A6086" opacity=".9"><rect x="1660" y="380" width="120" height="110"/><rect x="1690" y="490" width="10" height="70"/><rect x="1740" y="490" width="10" height="70"/><path d="M1650 380 L1720 340 L1790 380 Z"/></g>`;
      s += R(0, 760, 1920, 320, '#C08488') + R(0, 760, 1920, 10, '#A56E7E');
      s += R(0, 600, 1920, 8, '#7E4A6A') + R(0, 735, 1920, 8, '#7E4A6A');
      for (let x = 30; x < 1920; x += 190) s += R(x, 590, 10, 175, '#7E4A6A');
      s += `<g stroke="#7E4A6A" stroke-width="1.6" opacity=".35">` + Array.from({ length: 64 }, (_, i) => `<path d="M${i * 30} 608 l30 127 M${i * 30 + 30} 608 l-30 127"/>`).join('') + `</g>`;
      s += `<path d="M0 1080 L0 900 Q700 860 1920 920 L1920 1080 Z" fill="#B57A84" opacity=".6"/>`;
      return s; } },
    office: { period: 'Adult', label: 'Office · late night', light: 'office', grade: ['#6E86C8', '#3A2E66'], draw() {
      let s = `<defs>${lg('ow', [[0, '#3A3F66'], [1, '#2A2C4A']])}${rg('mon', '#A8D8FF', 0.55)}${rg('bok', '#FFD08A', 0.8)}</defs>`;
      s += R(0, 0, 1920, 1080, 'url(#ow)');
      s += R(80, 90, 1180, 640, '#1E2240') + R(96, 106, 1148, 608, '#262B52');
      const r = rng(5);
      for (let i = 0; i < 46; i++) { const x = 110 + r() * 1120, y = 300 + r() * 380, rr = 6 + r() * 16; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="url(#bok)" opacity="${f(0.4 + r() * 0.5)}"/>`; }
      s += R(660, 106, 10, 608, '#1E2240') + R(96, 400, 1148, 8, '#1E2240');
      s += R(0, 0, 1920, 40, '#23264A') + R(300, 36, 380, 10, '#D8E6FF', 'opacity=".5"') + R(1200, 36, 380, 10, '#D8E6FF', 'opacity=".25"');
      s += R(0, 760, 1920, 320, '#2E3156') + R(1180, 640, 740, 26, '#4A4F7A') + R(1220, 666, 18, 140, '#3A3F66') + R(1860, 666, 18, 140, '#3A3F66');
      s += `<circle cx="1560" cy="560" r="300" fill="url(#mon)"/>` + R(1450, 470, 220, 140, '#1A1D33', 'rx="8"') + R(1462, 482, 196, 116, '#BFE4FF') + R(1548, 610, 24, 32, '#1A1D33');
      s += ln('M1480 510 h120 M1480 530 h90 M1480 550 h130', '#7FA8D0', 4, 0.8);
      s += `<path d="M1700 640 l-10 -40 h34 Z" fill="#5A4A6A"/>` + `<rect x="1300" y="618" width="40" height="22" fill="#7A6A8A" rx="3"/>`;
      return s; } },
    apartment: { period: 'Adult', label: 'Apartment kitchen · golden evening', light: 'lamp', grade: ['#FFB070', '#8A5A9A'], draw() {
      let s = `<defs>${lg('aw', [[0, '#E9B68E'], [1, '#C98E74']])}${lg('asky', [[0, '#FFB98A'], [1, '#F0866E']])}</defs>`;
      s += R(0, 0, 1920, 1080, 'url(#aw)') + R(0, 850, 1920, 230, '#9E6656');
      s += R(1180, 140, 520, 470, '#7A4A50') + R(1196, 156, 488, 438, 'url(#asky)');
      for (let y = 170; y < 590; y += 26) s += R(1196, y, 488, 14, '#F7D2A8', 'opacity=".85"');
      for (let i = 0; i < 9; i++) s += `<path d="M${1196 - i * 20} ${170 + i * 52} L${1684 - i * 20} ${170 + i * 52} L${1100 - i * 120} ${900 + i * 20} L${560 - i * 120} ${900 + i * 20} Z" fill="#FFE0A8" opacity=".09"/>`;
      s += R(0, 560, 1000, 40, '#E8CBB0') + R(0, 600, 1000, 250, '#B97862') + ln('M330 600 v250 M660 600 v250', '#8A5048', 3, 0.5);
      s += R(80, 140, 540, 220, '#C98A72') + ln('M80 250 h540 M350 140 v220', '#8A5048', 3, 0.45);
      s += `<path d="M700 520 l-16 40 h70 l-16 -40 Z" fill="#E8D3B0"/><path d="M160 520 q30 -60 60 0 Z" fill="#7F9A72"/><rect x="170" y="520" width="40" height="40" fill="#B9785E"/>`;
      s += R(1250, 700, 380, 20, '#7A4A3A', 'rx="6"') + R(1280, 720, 14, 140, '#6A3E32') + R(1590, 720, 14, 140, '#6A3E32') + `<circle cx="1440" cy="688" r="14" fill="#F4EFE6"/>`;
      return s; } },
    street: { period: 'Adult', label: 'Street · dusk, walking home', light: 'dusk', grade: ['#FF9A7A', '#5A4A9A'], draw() {
      let s = `<defs>${lg('ss', [[0, '#5A5AA0'], [0.55, '#B88AB8'], [0.85, '#F6A68E'], [1, '#FFC79A']])}${rg('kon', '#FFF0C0', 0.8)}</defs>`;
      s += R(0, 0, 1920, 1080, 'url(#ss)');
      for (const [x, w, h, c] of [[0, 300, 420, '#3E3466'], [280, 220, 520, '#463A70'], [1300, 260, 480, '#3E3466'], [1540, 380, 380, '#463A70']]) s += R(x, 800 - h, w, h, c);
      s += R(560, 470, 700, 330, '#4A3E72') + R(600, 560, 620, 220, '#FFF4D8') + R(560, 520, 700, 40, '#5FA8A0') + `<circle cx="910" cy="700" r="420" fill="url(#kon)"/>`;
      s += ln('M620 600 h580 M620 650 h580', '#E0C8A0', 4, 0.6);
      for (const x of [140, 1460]) s += R(x, 160, 18, 660, '#2E2650') + R(x - 50, 220, 118, 10, '#2E2650') + R(x - 34, 262, 86, 8, '#2E2650');
      s += `<g fill="none" stroke="#2E2650" stroke-width="3" opacity=".9"><path d="M-20 240 Q520 330 1470 226 Q1700 250 1940 200"/><path d="M-20 280 Q560 380 1470 268 Q1720 300 1940 250"/><path d="M-20 200 Q600 300 1470 224"/></g>`;
      s += R(0, 800, 1920, 280, '#4A3F6E') + R(0, 800, 1920, 12, '#6A5A8A');
      for (let x = 60; x < 1920; x += 160) s += R(x, 940, 100, 26, '#D8C8E8', 'opacity=".35"');
      s += `<ellipse cx="910" cy="880" rx="520" ry="50" fill="#FFE8B0" opacity=".25"/>`;
      return s; } },
  };

  // -------------------------------------------------------------- frame
  function defsFX(id, z = 1) {
    return `<filter id="${id}rim" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="erode" radius="0" result="a"/>` +
      `<feOffset in="SourceAlpha" dx="RIMDX" dy="3" result="off"/><feComposite in="SourceAlpha" in2="off" operator="out" result="edge"/><feGaussianBlur in="edge" stdDeviation="1.2" result="edgeb"/>` +
      `<feFlood flood-color="RIMC" flood-opacity=".95"/><feComposite in2="edgeb" operator="in" result="rim"/>` +
      `<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="wob"/>` +
      `<feMerge result="m"><feMergeNode in="SourceGraphic"/><feMergeNode in="rim"/></feMerge><feDisplacementMap in="m" in2="wob" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter>` +
      `<filter id="${id}post" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/><feOffset in="r" dx="${f(2.2 / z)}" result="r2"/>` +
      `<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>` +
      `<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/><feOffset in="b" dx="${f(-2.2 / z)}" result="b2"/>` +
      `<feBlend in="r2" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b2" mode="screen" result="rgb"/>` +
      `<feGaussianBlur in="rgb" stdDeviation="${f(18 / z)}" result="bl"/><feComponentTransfer in="bl" result="hi"><feFuncR type="linear" slope="1.1" intercept="-0.62"/><feFuncG type="linear" slope="1.1" intercept="-0.62"/><feFuncB type="linear" slope="1.1" intercept="-0.62"/></feComponentTransfer>` +
      `<feBlend in="rgb" in2="hi" mode="screen"/></filter>` +
      `<filter id="${id}grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f(0.9 * z)}" numOctaves="2" seed="9"/><feColorMatrix type="saturate" values="0"/></filter>` +
      `<radialGradient id="${id}vig" cx="50%" cy="50%" r="75%"><stop offset="0.55" stop-color="#1A0E1E" stop-opacity="0"/><stop offset="1" stop-color="#1A0E1E" stop-opacity=".55"/></radialGradient>`;
  }

  // cast: [{c, pose, expr, look, gaze, x, y, scale, flip, opacity}]
  // cam = { zoom, cx, cy }: push in on a point of the 1920x1080 set (medium shots / close-ups)
  function frame(setName, cast, aspect = '16:9', cropX = 656, overlay = '', cam = null) {
    const set = SETS[setName], L = LIGHTS[set.light], id = uid('fx');
    let vb = aspect === '9:16' ? [cropX, 0, 607.5, 1080] : [0, 0, 1920, 1080];
    if (cam) { const z = cam.zoom || 1, w = vb[2] / z, h = vb[3] / z; vb = [f(cam.cx - w / 2), f(cam.cy - h / 2), f(w), f(h)]; }
    let defs = defsFX(id, cam ? cam.zoom || 1 : 1).replace('RIMDX', String(L.dx < 0 ? 3 : -3)).replace('RIMC', L.rim);
    defs += `<linearGradient id="${id}gr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${set.grade[0]}"/><stop offset="1" stop-color="${set.grade[1]}"/></linearGradient>`;
    const people = cast.map((p) => {
      const k = p.scale || 1, y = p.y || 990, fl = p.flip ? ' scale(-1 1)' : '';
      return `<g transform="translate(${p.x} ${y}) scale(${k})${fl}" opacity="${p.opacity == null ? 1 : p.opacity}"><g filter="url(#${id}rim)">${figure(p.c, { ...p, light: L })}</g></g>`;
    }).join('');
    const [x, y, w, h] = vb;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>` +
      `<g filter="url(#${id}post)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>${set.draw()}${people}` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}gr)" opacity=".22" style="mix-blend-mode:soft-light"/>${overlay}</g>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#${id}grain)" opacity=".13" style="mix-blend-mode:overlay"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}vig)"/></svg>`;
  }

  // handwritten journal-style lyric / caption (font: Caveat, OFL — see style/fonts)
  function note(lines, x, y, o = {}) {
    const size = o.size || 54, col = o.color || '#FFF4E6', rot = o.rot || -4;
    const t = lines.map((l, i) => `<tspan x="${x}" dy="${i ? size * 1.05 : 0}">${l}</tspan>`).join('');
    return `<g transform="rotate(${rot} ${x} ${y})"><text x="${x}" y="${y}" font-family="Caveat, 'Segoe Print', cursive" font-weight="500" font-size="${size}" fill="${col}" ` +
      `stroke="${o.shadow || '#5A2A3A'}" stroke-opacity=".35" stroke-width="${size * 0.06}" paint-order="stroke" text-anchor="${o.anchor || 'start'}">${t}</text></g>`;
  }

  // plain figure on a card (for sheets): neutral light, no post
  function card(c, o = {}, vb) {
    const L = o.light ? LIGHTS[o.light] : LIGHTS.warm, id = uid('cd');
    const defs = defsFX(id).replace('RIMDX', '-3').replace('RIMC', L.rim);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs>${defs}</defs><g filter="url(#${id}rim)">${figure(c, { ...o, light: L })}</g></svg>`;
  }
  function headCard(c, expr, look = 0) {
    const L = LIGHTS.warm, H = head(c, L, { expr, look });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -85 160 175">${H.back}${H.front}</svg>`;
  }

  const api = { CAST, POSES, SETS, LIGHTS, BODY, figure, head, frame, card, headCard, note, mix, ink };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Golden = api;
})(typeof window !== 'undefined' ? window : globalThis);
