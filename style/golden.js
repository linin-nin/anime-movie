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
    minaTeen: { id: 'minaTeen', name: 'Mina', age: 'teen', sex: 'f', skin: SKIN.light, hair: '#3E2A33', iris: '#B86A3C', hairStyle: 'bob', outfit: 'cardigan', seed: 11, clip: '#F2C14E',
      c: { shirt: '#F7F1E6', ribbon: '#C8464B', skirt: '#3F4A63', cardigan: '#E8D3B0', socks: '#F4EFE6', shoes: '#5B3A30' } },
    junTeen:  { id: 'junTeen', name: 'Jun', age: 'teen', sex: 'm', skin: SKIN.medium, hair: '#2B2633', iris: '#5A4038', hairStyle: 'fluffy', outfit: 'hoodie', seed: 7, wrist: { color: '#3FA7B5', type: 'band' },
      c: { shirt: '#F4F1EA', tie: '#3F4A63', hoodie: '#6D7457', pants: '#2F3342', shoes: '#ECE5D8', sole: '#B9AE9C' } },
    minaAdult:{ id: 'minaAdult', name: 'Mina', age: 'adult', sex: 'f', skin: SKIN.light, hair: '#3E2A33', iris: '#B86A3C', hairStyle: 'long', outfit: 'trench', seed: 12, clip: '#F2C14E',
      c: { top: '#E2836B', coat: '#CDB08A', pants: '#3B3440', shoes: '#2E2629' } },
    junAdult: { id: 'junAdult', name: 'Jun', age: 'adult', sex: 'm', skin: SKIN.medium, hair: '#2B2633', iris: '#5A4038', hairStyle: 'neat', outfit: 'office', seed: 8, wrist: { color: '#3FA7B5', type: 'watch' },
      c: { shirt: '#EEF1F4', tie: '#2F3A55', pants: '#4A4E5A', shoes: '#3A2A26', lanyard: '#9A4B4B' } },
  };

  // arms/legs: [thetaL, bendL, thetaR, bendR]; L = viewer-left limb. theta 0 = down, + = outward.
  const POSES = {
    stand:   { arms: [9, -16, 9, -16],     legs: [2, 0, 5, 4] },
    pockets: { arms: [16, -40, 16, -40],   legs: [3, 0, 6, 5], hide: [1, 1] },
    wave:    { arms: [9, -16, 128, 30],    legs: [2, 0, 5, 4], expr: 'happy', tilt: -5 },
    phone:   { arms: [9, -16, 122, -226],  legs: [2, 0, 6, 5], expr: 'nervous', tilt: 6, look: -0.3, prop: 'phoneEar', handFront: [0, 1] },
    books:   { arms: [12, -112, 12, -112], legs: [2, 0, 4, 3], expr: 'shy', tilt: 5, look: 0.25, prop: 'books', hide: [1, 1] },
    neck:    { arms: [9, -16, 140, -205],  legs: [2, 0, 6, 5], expr: 'nervous', tilt: -6, look: 0.3 },
    slump:   { arms: [4, -8, 4, -8],       legs: [1, 0, 2, 2], expr: 'tired', tilt: 9, look: -0.15 },
    cheer:   { arms: [150, 18, 150, 18],   legs: [7, 0, 7, 0], expr: 'happy' },
    reach:   { arms: [9, -16, 62, -18],    legs: [2, 0, 6, 4], expr: 'smile', look: 0.3 },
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
  // Hand-authored hair in head units (x × a = half head width, y × b = half head height).
  // Commands are absolute M/C/Q/L/Z with normalized numbers; S() scales them.
  function S(str, a, b) {
    let i = 0;
    return str.replace(/-?\d*\.?\d+/g, (n) => f(parseFloat(n) * (i++ % 2 ? b : a)));
  }
  // fringe helper: from current point, alternate valley/tip points with clump-shaped curves
  function clumps(from, pts) {
    let d = '', A = from;
    for (const B of pts) {
      const down = B[1] > A[1];
      const c1 = down ? [A[0], A[1] + (B[1] - A[1]) * 0.5] : [A[0] + (B[0] - A[0]) * 0.1, A[1] - 0.14];
      const c2 = down ? [B[0] + (A[0] - B[0]) * 0.45, B[1] - 0.1] : [B[0] - (B[0] - A[0]) * 0.05, B[1] + 0.22];
      d += ` C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${B[0]} ${B[1]}`;
      A = B;
    }
    return d;
  }

  const HAIR = {
    // Mina, 16: soft layered bob, side-swept fringe, ends curling in, one ahoge
    bob: {
      back: 'M -1.18 -0.2 C -1.3 -1.35 1.3 -1.35 1.18 -0.2 C 1.26 0.35 1.28 0.78 1.14 1.04 C 1.04 1.14 0.9 1.08 0.84 0.98 L -0.84 0.98 C -0.9 1.08 -1.04 1.14 -1.14 1.04 C -1.28 0.78 -1.26 0.35 -1.18 -0.2 Z',
      front: 'M -1.17 0.12 C -1.32 -1.42 1.32 -1.42 1.17 0.12 C 1.23 0.5 1.17 0.88 1.03 1.05 C 0.97 0.76 0.92 0.4 0.84 0.06' +
        clumps([0.84, 0.06], [[0.6, -0.5], [0.4, -0.15], [0.18, -0.56], [-0.06, -0.12], [-0.28, -0.56], [-0.52, -0.1], [-0.7, -0.44]]) +
        ' C -0.84 -0.1 -0.88 0.4 -0.93 0.7 C -0.96 0.86 -1.0 0.96 -1.05 1.06 C -1.2 0.86 -1.25 0.5 -1.17 0.12 Z' +
        'M 0.06 -1.12 C 0.14 -1.46 0.46 -1.54 0.54 -1.32 C 0.38 -1.42 0.22 -1.32 0.16 -1.08 Z',
      strands: 'M 0.55 -0.95 Q 0.52 -0.55 0.42 -0.25 M 0.12 -1.0 Q 0.06 -0.55 -0.04 -0.22 M -0.32 -0.95 Q -0.42 -0.5 -0.5 -0.2 M 1.02 -0.2 Q 1.08 0.4 1.02 0.86 M -1.02 -0.1 Q -1.06 0.5 -1.02 0.86',
      clip: [-0.62, -0.5],
    },
    // Mina, 29: long straight hair, side part with a curtain fringe, front locks over the shoulders
    long: {
      back: 'M -1.2 -0.2 C -1.32 -1.4 1.32 -1.4 1.2 -0.2 C 1.36 0.8 1.42 1.8 1.32 2.6 C 1.1 2.7 0.95 2.62 0.8 2.7 C 0.5 2.62 0.3 2.72 0 2.66 C -0.3 2.72 -0.5 2.62 -0.8 2.7 C -0.95 2.62 -1.1 2.7 -1.32 2.6 C -1.42 1.8 -1.36 0.8 -1.2 -0.2 Z',
      front: 'M 0.3 -0.94 C -0.1 -0.8 -0.52 -0.5 -0.7 0.02 C -0.82 0.6 -0.86 1.35 -0.74 2.14 C -0.98 1.96 -1.1 1.7 -1.13 1.4 C -1.2 0.9 -1.22 0.5 -1.16 0.1 C -1.3 -1.42 1.3 -1.42 1.16 0.1 C 1.2 0.6 1.16 1.3 0.9 2.06 C 0.84 1.4 0.84 0.7 0.74 0.08 C 0.66 -0.38 0.52 -0.74 0.3 -0.94 Z' +
        'M 0.22 -0.9 C -0.04 -0.62 -0.22 -0.38 -0.3 -0.14 C -0.4 -0.32 -0.54 -0.36 -0.66 -0.3 C -0.5 -0.62 -0.2 -0.86 0.22 -0.9 Z',
      strands: 'M 0.18 -0.85 Q -0.3 -0.52 -0.56 -0.02 M -0.96 0.3 Q -1.02 1.0 -0.92 1.8 M 0.96 0.3 Q 1.0 1.0 0.94 1.7 M 0.6 -0.92 Q 0.84 -0.52 0.86 0.0',
      clip: [-0.7, -0.42],
    },
    // Jun, 16: fluffy, slightly messy hair, soft tufts on the crown, fringe to the brows
    fluffy: {
      back: 'M -1.15 -0.3 C -1.25 -1.3 1.25 -1.3 1.15 -0.3 C 1.2 0.1 1.12 0.4 1.0 0.56 C 0.9 0.42 0.84 0.46 0.74 0.6 L -0.74 0.6 C -0.84 0.46 -0.9 0.42 -1.0 0.56 C -1.12 0.4 -1.2 0.1 -1.15 -0.3 Z',
      front: 'M -1.16 0.06 C -1.27 -0.45 -1.22 -0.95 -0.9 -1.18 C -0.8 -1.42 -0.55 -1.52 -0.38 -1.4 C -0.25 -1.56 0.05 -1.62 0.18 -1.46 C 0.35 -1.56 0.68 -1.5 0.78 -1.28 C 1.0 -1.22 1.2 -0.98 1.26 -0.78 C 1.14 -0.8 1.12 -0.72 1.14 -0.5 C 1.22 -0.2 1.2 0.1 1.12 0.34 C 1.05 0.16 1.0 0.0 0.95 -0.08' +
        clumps([0.95, -0.08], [[0.7, -0.46], [0.5, -0.06], [0.3, -0.54], [0.1, -0.02], [-0.1, -0.54], [-0.34, -0.08], [-0.52, -0.5], [-0.76, 0.0], [-0.86, -0.3]]) +
        ' C -0.98 -0.1 -1.04 0.12 -1.08 0.34 C -1.14 0.24 -1.16 0.14 -1.16 0.06 Z',
      strands: 'M 0.5 -1.1 Q 0.6 -0.7 0.52 -0.3 M 0.05 -1.15 Q 0.15 -0.7 0.12 -0.25 M -0.45 -1.1 Q -0.4 -0.7 -0.36 -0.3 M 0.9 -0.9 Q 1.04 -0.6 1.04 -0.2',
    },
    // Jun, 29: short neat cut, side-swept with lift, ears and sideburns visible
    neat: {
      back: '',
      front: 'M -0.98 0.12 C -1.12 -0.3 -1.16 -0.9 -0.82 -1.2 C -0.45 -1.5 0.45 -1.52 0.86 -1.16 C 1.14 -0.9 1.14 -0.35 1.0 0.12 C 0.96 -0.05 0.94 -0.15 0.92 -0.3' +
        clumps([0.92, -0.3], [[0.42, -0.74], [0.56, -0.4], [0.02, -0.78], [0.14, -0.46], [-0.4, -0.76], [-0.3, -0.5], [-0.8, -0.62]]) +
        ' C -0.88 -0.4 -0.92 -0.15 -0.98 0.12 Z',
      strands: 'M -0.5 -1.15 Q 0.1 -1.05 0.5 -0.5 M -0.1 -1.25 Q 0.4 -1.1 0.75 -0.6 M -0.8 -0.95 Q -0.4 -0.85 -0.1 -0.55',
    },
  };

  // --------------------------------------------------------------- head
  function head(c, L, o = {}) {
    const B = BODY[c.age], a = B.a, b = B.b, look = o.look || 0;
    const st = HAIR[c.hairStyle];
    const hair = c.hair, hairSh = { ...L, shadow: mix(hair, '#000000', 0.55), op: 0.45 };
    const cx = look * a * 0.22, chinK = c.age === 'adult' ? 0.6 : 0.55;
    const headD = `M${-a} ${f(-b * 0.05)} C${-a} ${f(-b * 1.25)} ${a} ${f(-b * 1.25)} ${a} ${f(-b * 0.05)} C${a} ${f(b * 0.38)} ${f(a * chinK + cx)} ${f(b * 0.7)} ${f(a * 0.12 + cx)} ${f(b * 0.93)} Q${f(cx)} ${f(b * 0.99)} ${f(-a * 0.12 + cx)} ${f(b * 0.93)} C${f(-a * chinK + cx)} ${f(b * 0.7)} ${-a} ${f(b * 0.38)} ${-a} ${f(-b * 0.05)} Z`;
    const hid = uid('hd'), front = S(st.front, a, b), hx = look * a * 0.1;
    const back = st.back ? `<g transform="translate(${f(hx * 0.5)} 0)">${part(S(st.back, a, b), mix(hair, '#000000', 0.14), hairSh, { lw: 1.8 })}</g>` : '';
    let s = '';
    if (c.hairStyle === 'neat' || c.hairStyle === 'fluffy') for (const sd of [-1, 1]) if (sd * look > -0.25)
      s += part(`M${sd * (a - 3)} ${f(b * 0.0)} C${sd * (a + 9)} ${f(-b * 0.14)} ${sd * (a + 10)} ${f(b * 0.3)} ${sd * (a - 2)} ${f(b * 0.36)} Z`, c.skin, L, { k: 0.5, lw: 1.8 }) +
           strokeP(`M${sd * (a + 1)} ${f(b * 0.06)} q${sd * 4} 6 0 12`, ink(c.skin), 1.2, 0.6);
    s += part(headD, c.skin, L, { k: 0.8 });
    // fringe shadow on the forehead
    s += `<clipPath id="${hid}"><path d="${headD}"/></clipPath><g clip-path="url(#${hid})"><path d="${front}" transform="translate(${f(hx + L.dx * 0.3)} 6)" fill="${mix(c.skin, L.shadow, 0.5)}" opacity=".22"/></g>`;
    const F = face(c, B, L, o.expr || 'neutral', look, o.gaze);
    s += F.s;
    s += `<g transform="translate(${f(hx)} 0)">` + part(front, hair, hairSh, { union: true, lw: 1.8, k: 1.2 });
    s += `<path d="${S(st.strands, a, b)}" fill="none" stroke="${ink(hair)}" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`;
    // highlight leaves on the crown (lit side)
    const sx = L.dx > 0 ? 1 : -1;
    let hl = '';
    for (const x of [0.12, 0.36, 0.6]) { const X = sx * x, y0 = -0.98 + X * X * 0.3; hl += lock([X * a, y0 * b], [(X + sx * 0.07) * a, (y0 + 0.34) * b], 4.5, sx * 1.5); }
    s += `<path d="${hl}" fill="${mix(hair, '#FFE6CC', 0.4)}" opacity=".45"/>`;
    s += F.brows;
    if (c.clip && st.clip) s += clipStar(st.clip[0] * a, st.clip[1] * b, 9, c.clip);
    s += '</g>';
    return { back, front: s };
  }
  function lock(root, tip, w, bend) {
    const mx = (root[0] + tip[0]) / 2 + bend, my = (root[1] + tip[1]) / 2;
    const dx = tip[0] - root[0], dy = tip[1] - root[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2;
    return `M${f(root[0] + nx)} ${f(root[1] + ny)} Q${f(mx + nx * 0.85)} ${f(my + ny * 0.85)} ${P2(tip)} Q${f(mx - nx * 0.85)} ${f(my - ny * 0.85)} ${f(root[0] - nx)} ${f(root[1] - ny)} Z`;
  }
  function clipStar(cx, cy, R, col) {
    let d = '';
    for (let i = 0; i < 10; i++) { const rr = i % 2 ? R * 0.48 : R, an = rad(-90 + i * 36); d += (i ? 'L' : 'M') + f(cx + rr * Math.cos(an)) + ' ' + f(cy + rr * Math.sin(an)); }
    return `<path d="${d}Z" fill="${col}" stroke="${ink(col)}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${f(cx - 2)}" cy="${f(cy - 2)}" r="1.6" fill="#fff" opacity=".8"/>`;
  }

  // ------------------------------------------------------------- figure
  // Torso: sloped trapezius, rounded deltoids, waist, hips.
  function torsoD(M, e = {}) {
    const sw = M.sw + (e.sw || 0), ww = M.ww + (e.ww || 0), hw = M.hw + (e.hw || 0), top = M.shY, hem = e.hem != null ? e.hem : M.hipY, nk = e.nk || 11, fl = e.flare || 0, ap = top + 64;
    return `M${-nk} ${top - 5} C${-nk - 12} ${top - 1} ${-sw + 14} ${top + 1} ${-sw + 3} ${top + 11} C${-sw - 5} ${top + 20} ${-sw - 3} ${top + 44} ${-sw + 4} ${ap} ` +
      `C${-ww - 5} ${ap + 28} ${-ww - 1} ${M.waistY - 22} ${-ww} ${M.waistY} C${-ww - 1} ${M.waistY + 22} ${-hw - fl} ${hem - 24} ${-hw - fl} ${hem} Q0 ${hem + 7} ${hw + fl} ${hem} ` +
      `C${hw + fl} ${hem - 24} ${ww + 1} ${M.waistY + 22} ${ww} ${M.waistY} C${ww + 1} ${M.waistY - 22} ${ww + 5} ${ap + 28} ${sw - 4} ${ap} ` +
      `C${sw + 3} ${top + 44} ${sw + 5} ${top + 20} ${sw - 3} ${top + 11} C${sw - 14} ${top + 1} ${nk + 12} ${top - 1} ${nk} ${top - 5} Z`;
  }
  // half-width of the body at height y (to know if a hand is in front of the torso)
  const halfAt = (M, y) => (y < M.waistY ? M.sw - 6 : M.hw);

  // Relaxed hand drawn in its own frame (+y = along the forearm), mirrored per side.
  function hand(w, dir, sg, skin, L, k = 1, pose = 'relaxed') {
    const ang = Math.atan2(dir[1], dir[0]) * 180 / Math.PI - 90;
    const palm = pose === 'fist'
      ? 'M -7 0 C -9 6 -9.5 12 -7.5 16 C -5 20 4 20 7 16 C 8.5 12 8 5 7 0 Z'
      : 'M -6.5 0 C -8.5 6 -9 12 -7.5 18 C -6 23 -2 25.5 1.5 24.5 C 5.5 23.5 7.5 19 7.5 13 C 7.5 8 7 4 6.5 0 Z';
    const thumb = 'M -6 4 C -11.5 7 -12.5 13 -9.5 16.5 C -7.5 17.5 -6.5 14 -6 11 Z';
    const g = part(palm, skin, L, { k: 0.4, lw: 1.7 }) + part(thumb, skin, L, { flat: true, lw: 1.6 }) +
      (pose === 'fist' ? '' : strokeP('M 1.5 12 Q 2 17 1.5 22 M -2.5 13 Q -3 17 -3 21', ink(skin), 1.1, 0.6));
    return `<g transform="translate(${f(w[0])} ${f(w[1])}) rotate(${f(ang)}) scale(${f(sg * k)} ${f(k)})">${g}</g>`;
  }

  function shoe(ank, sg, col, kind, L, sole) {
    const x = ank[0] + sg * 4, y = ank[1] + 14;
    const d = `M${f(x - 13)} ${f(y + 1)} C${f(x - 15)} ${f(y - 11)} ${f(x + 15)} ${f(y - 11)} ${f(x + 13)} ${f(y + 1)} L${f(x + 15)} ${f(y + 11)} Q${f(x)} ${f(y + 16)} ${f(x - 15)} ${f(y + 11)} Z`;
    let r = part(d, col, L, { k: 0.6 });
    if (kind === 'sneaker') r += strokeP(`M${f(x - 15)} ${f(y + 8)} Q${f(x)} ${f(y + 12)} ${f(x + 15)} ${f(y + 8)}`, sole || ink(col), 3, 0.9) + strokeP(`M${f(x - 5)} ${f(y - 6)} l10 0 M${f(x - 6)} ${f(y - 2)} l12 0`, ink(col), 1.2, 0.6);
    if (kind === 'loafer') r += strokeP(`M${f(x - 8)} ${f(y - 3)} Q${f(x)} ${f(y + 1)} ${f(x + 8)} ${f(y - 3)}`, ink(col), 1.3, 0.7);
    return r;
  }

  function figure(c, o = {}) {
    const B = BODY[c.age], Sx = B[c.sex], L = o.light || LIGHTS.warm;
    const pose = Object.assign({}, POSES[o.pose || 'stand'], o.override || {});
    const expr = o.expr || pose.expr || 'neutral', look = o.look != null ? o.look : (pose.look || 0);
    const headCY = -B.H + B.b, chinY = headCY + B.b * 0.93, shY = chinY + B.neckL;
    const M = { shY, waistY: shY + B.waist, hipY: shY + B.torso, sw: Sx.sw, ww: Sx.ww, hw: Sx.hw };
    const C = c.c, outfit = c.outfit, hk = c.sex === 'm' ? (c.age === 'adult' ? 1.15 : 1.05) : 0.95;
    const H = head(c, L, { expr, look, gaze: o.gaze });
    const headT = `translate(0 ${f(headCY)}) rotate(${pose.tilt || 0} 0 ${f(B.b + B.neckL)})`;
    let s = `<ellipse cx="0" cy="2" rx="${f(B.H * 0.11)}" ry="10" fill="${L.ground || '#2A1426'}" opacity=".22"/>`;
    s += `<g transform="${headT}">${H.back}</g>`;

    // ---- legs (thigh, knee, calf, ankle)
    const legLen = -30 - (M.hipY - 8), lx = Sx.hw * 0.42;
    const legs = [-1, 1].map((sg, i) => {
      const p = joint(sg, [sg * lx, M.hipY - 8], legLen * B.thighK, legLen * (1 - B.thighK), pose.legs[i * 2], pose.legs[i * 2 + 1]);
      return [p[0], p[1], along(p[1], p[2], 0.32), p[2]];
    });
    const legW = [Sx.leg[0], Sx.leg[1], Sx.leg[1] + 2, Sx.leg[2]];
    if (outfit === 'cardigan') {
      s += part(legs.map((p) => taper(p, legW)).join(' '), c.skin, L, { union: true });
      legs.forEach((p, i) => {
        const a0 = along(p[2], p[3], 0.45);
        s += part(taper([a0, [p[3][0], p[3][1] + 4]], [Sx.leg[2] + 7, Sx.leg[2] + 6]), C.socks, L, { k: 0.5 }) + strokeP(`M${f(a0[0] - 8)} ${f(a0[1] + 6)} q8 3 16 0`, ink(C.socks), 1.2, 0.6);
        s += shoe(p[3], i ? 1 : -1, C.shoes, 'loafer', L);
      });
    } else {
      const pc = C.pants, wide = c.sex === 'm' ? [16, 13, 12, 13] : [9, 8, 6, 6];
      s += part(legs.map((p) => taper([p[0], p[1], p[2], [p[3][0], p[3][1] + 6]], legW.map((w, j) => w + wide[j]))).join(' ') +
        ` M${-Sx.hw - 2} ${M.waistY + 2} L${Sx.hw + 2} ${M.waistY + 2} C${Sx.hw + 4} ${M.hipY - 10} ${Sx.hw + 4} ${M.hipY + 6} ${Sx.hw} ${M.hipY + 16} L${-Sx.hw} ${M.hipY + 16} C${-Sx.hw - 4} ${M.hipY + 6} ${-Sx.hw - 4} ${M.hipY - 10} ${-Sx.hw - 2} ${M.waistY + 2} Z`, pc, L, { union: true });
      legs.forEach((p) => { s += strokeP(`M${P2(along(p[0], p[1], 0.82))} q5 8 -1 16 M${P2(along(p[2], p[3], 0.85))} q6 4 12 0`, ink(pc), 1.3, 0.55); });
      s += strokeP(`M0 ${M.waistY + 8} L0 ${M.hipY + 8}`, ink(pc), 1.2, 0.5);
      legs.forEach((p, i) => { s += shoe(p[3], i ? 1 : -1, C.shoes, outfit === 'hoodie' ? 'sneaker' : 'flat', L, C.sole); });
    }

    // ---- arms: computed now, drawn behind the torso; forearms over the body are redrawn in front
    const SL = {
      cardigan: { col: C.cardigan, w: [31, 27, 29], end: 1.02, cuff: 'rib', paw: true },
      hoodie: { col: C.hoodie, w: [31, 27, 25], end: 0.96, cuff: 'band' },
      trench: { col: C.coat, w: [31, 27, 25], end: 0.96, cuff: 'strap' },
      office: { col: C.shirt, w: [30, 27, 25], end: 0.2, cuff: 'roll' },
    }[outfit];
    const arms = [-1, 1].map((sg, i) => {
      const sh = [sg * (Sx.sw - 8), shY + 20];
      const pts = joint(sg, sh, B.upper, B.fore, pose.arms[i * 2], pose.arms[i * 2 + 1]);
      const dx = pts[2][0] - pts[1][0], dy = pts[2][1] - pts[1][1], l = Math.hypot(dx, dy);
      return { sg, i, pts, dir: [dx / l, dy / l] };
    });
    const drawArm = (A, from) => {   // from: 0 = whole arm, 1 = forearm only
      const { sg, i, pts, dir } = A, hidden = pose.hide && pose.hide[i];
      const fore = from ? [pts[1], pts[2]] : pts;
      const wrist = along(pts[1], pts[2], SL.paw ? 0.86 : 0.93);
      let r = '';
      if (SL.cuff === 'roll') {
        r += part(taper(fore, from ? [Sx.arm[1], Sx.arm[2]] : [Sx.arm[0] + 2, Sx.arm[1], Sx.arm[2]]), c.skin, L);
        if (!hidden) r += hand(along(pts[1], pts[2], 0.94), dir, sg, c.skin, L, hk);
        const e2 = along(pts[1], pts[2], SL.end);
        if (!from) r += part(taper([pts[0], pts[1], e2], SL.w), SL.col, L) + strokeP(`M${P2(along(pts[0], pts[1], 0.55))} q${sg * 7} 8 ${sg * 2} 18`, ink(SL.col), 1.2, 0.5);
        r += part(taper([along(pts[1], pts[2], 0.08), along(pts[1], pts[2], 0.24)], [24, 23]), mix(SL.col, '#8C9AAD', 0.1), L, { k: 0.4 });
      } else {
        if (!hidden) r += hand(wrist, dir, sg, c.skin, L, hk);
        const end = along(pts[1], pts[2], SL.end);
        r += part(taper(from ? [pts[1], end] : [pts[0], pts[1], end], from ? [SL.w[1], SL.w[2]] : SL.w), SL.col, L);
        const c0 = along(pts[1], pts[2], SL.end - 0.14);
        if (SL.cuff === 'band' || SL.cuff === 'rib') r += part(taper([c0, end], [SL.w[2] + 1, SL.w[2] + 1]), mix(SL.col, '#000000', 0.08), L, { k: 0.4 }) + (SL.cuff === 'rib' ? strokeP(`M${P2(along(c0, end, 0.35))} l${f(-dir[1] * 6)} ${f(dir[0] * 6)} M${P2(along(c0, end, 0.7))} l${f(-dir[1] * 6)} ${f(dir[0] * 6)}`, ink(SL.col), 1, 0.5) : '');
        if (SL.cuff === 'strap') r += part(taper([along(c0, end, 0.1), along(c0, end, 0.4)], [SL.w[2] + 3, SL.w[2] + 3]), mix(SL.col, '#000000', 0.14), L, { k: 0.3, lw: 1.5 });
        if (!from) r += strokeP(`M${P2(along(pts[0], pts[1], 0.86))} q${sg * 6} 5 ${sg * 2} 13 M${P2(along(pts[1], pts[2], 0.1))} q${-sg * 5} 4 ${-sg * 1} 10`, ink(SL.col), 1.2, 0.5);
      }
      if (c.wrist && sg > 0) {
        const t0 = SL.cuff === 'roll' ? 0.78 : (SL.end - 0.24), w0 = along(pts[1], pts[2], t0), w1 = along(pts[1], pts[2], t0 + 0.08);
        r += part(taper([w0, w1], [Sx.arm[2] + 8, Sx.arm[2] + 8]), c.wrist.color, L, { k: 0.4, lw: 1.6 });
        if (c.wrist.type === 'watch') r += `<circle cx="${f((w0[0] + w1[0]) / 2)}" cy="${f((w0[1] + w1[1]) / 2)}" r="6.5" fill="#F7F4EE" stroke="${ink('#cccccc')}" stroke-width="1.6"/>`;
      }
      if (pose.prop === 'phoneEar' && sg > 0) { const w = pts[2]; r += `<rect x="${f(w[0] - 8)}" y="${f(w[1] - 22)}" width="15" height="30" rx="3" fill="#2E2A3A" stroke="#1A1520" stroke-width="1.5" transform="rotate(-18 ${f(w[0])} ${f(w[1])})"/>`; }
      return r;
    };
    arms.forEach((A) => { s += drawArm(A, 0); });

    // ---- neck
    s += part(taper([[0, chinY - 14], [0, shY + 4]], [21, 24]), c.skin, L, { k: 0.6 });
    s += `<path d="M-11 ${f(chinY - 4)} L11 ${f(chinY - 4)} L11.5 ${f(chinY + 9)} Q0 ${f(chinY + 17)} -11.5 ${f(chinY + 9)} Z" fill="${mix(c.skin, L.shadow, 0.5)}" opacity=".55"/>`;

    // ---- clothes
    const fold = (d, col, op = 0.45) => strokeP(d, ink(col), 1.2, op);
    if (outfit === 'cardigan') {
      const top = M.waistY - 4, hem = M.waistY + 122, n = 8, bw = Sx.hw + 24;
      let hemPts = ''; for (let k = n; k >= 0; k--) { const x = -bw + (2 * bw * k) / n; hemPts += ` L${f(x)} ${f(hem + (k % 2 ? 7 : 0) + Math.abs(x) * 0.04)}`; }
      const sk = `M${-Sx.ww - 1} ${top} L${Sx.ww + 1} ${top} C${Sx.ww + 6} ${top + 40} ${bw - 6} ${hem - 40} ${bw} ${hem}${hemPts.replace(/^ L/, ' L')} C${-bw + 6} ${hem - 40} ${-Sx.ww - 6} ${top + 40} ${-Sx.ww - 1} ${top} Z`;
      s += part(sk, C.skirt, L);
      for (let k = 1; k < n; k++) { const x = -bw + (2 * bw * k) / n; s += fold(`M${f(x * 0.35)} ${top + 14} L${f(x)} ${f(hem + (k % 2 ? 7 : 0) + Math.abs(x) * 0.04)}`, C.skirt, 0.55); }
      s += part(torsoD(M, { hem: M.waistY + 6 }), C.shirt, L, { flat: true });
      const cHem = M.hipY + 22;
      s += part(torsoD(M, { sw: 5, ww: 10, hw: 9, hem: cHem, flare: 5 }), C.cardigan, L);
      const btn = shY + 84, xw = 22 * (M.waistY - btn) / (cHem - btn);
      s += part(`M-14 ${shY - 5} L14 ${shY - 5} L0 ${btn} Z`, C.shirt, L, { k: 0.5 });
      s += part(`M0 ${btn + 4} L${f(xw)} ${M.waistY} L${f(-xw)} ${M.waistY} Z`, C.shirt, L, { k: 0.4 });
      s += part(`M${f(-xw)} ${M.waistY} L${f(xw)} ${M.waistY} L22 ${cHem + 2} L-22 ${cHem + 2} Z`, C.skirt, L, { k: 0.4 });
      s += `<circle cx="0" cy="${btn + 2}" r="4.2" fill="${mix(C.cardigan, '#6A4A3A', 0.5)}" stroke="${ink(C.cardigan)}" stroke-width="1.4"/>`;
      s += part(`M-12 ${shY - 5} L-2 ${shY + 11} L-17 ${shY + 9} Z M12 ${shY - 5} L2 ${shY + 11} L17 ${shY + 9} Z`, C.shirt, L, { flat: true, lw: 1.5 });
      s += part(`M0 ${shY + 12} L-13 ${shY + 5} L-11 ${shY + 21} Z M0 ${shY + 12} L13 ${shY + 5} L11 ${shY + 21} Z M-3 ${shY + 14} L-9 ${shY + 34} L-2 ${shY + 31} Z M3 ${shY + 14} L9 ${shY + 34} L2 ${shY + 31} Z`, C.ribbon, L, { flat: true, lw: 1.5 });
      s += `<circle cx="0" cy="${shY + 12}" r="3.6" fill="${C.ribbon}" stroke="${ink(C.ribbon)}" stroke-width="1.5"/>`;
      s += fold(`M${-Sx.hw - 12} ${cHem - 12} Q0 ${cHem - 6} ${Sx.hw + 12} ${cHem - 12}`, C.cardigan, 0.5);
      s += fold(`M${-Sx.ww - 6} ${M.hipY - 16} l20 0 l0 26 M${Sx.ww + 6} ${M.hipY - 16} l-20 0 l0 26`, C.cardigan, 0.45);
      s += fold(`M${-Sx.ww - 8} ${M.waistY - 10} q8 4 14 -2 M${Sx.ww + 8} ${M.waistY - 10} q-8 4 -14 -2`, C.cardigan, 0.4);
    } else if (outfit === 'hoodie') {
      s += part(torsoD(M, { hem: M.hipY + 10 }), C.shirt, L, { flat: true });
      const hHem = M.hipY + 16;
      s += part(torsoD(M, { sw: 5, ww: 8, hw: 8, hem: hHem }), C.hoodie, L);
      s += part(`M-15 ${shY - 4} L15 ${shY - 4} L17 ${hHem} L-17 ${hHem} Z`, C.shirt, L, { k: 0.5 });
      s += part(`M-11 ${shY - 4} L-1 ${shY + 10} L-15 ${shY + 8} Z M11 ${shY - 4} L1 ${shY + 10} L15 ${shY + 8} Z`, C.shirt, L, { flat: true, lw: 1.5 });
      s += part(`M-3 ${shY + 12} L5 ${shY + 12} L8 ${shY + 74} L2 ${shY + 84} L-3 ${shY + 74} Z`, C.tie, L, { k: 0.4 }) + `<path d="M-4 ${shY + 6} L5 ${shY + 6} L4 ${shY + 14} L-3 ${shY + 14} Z" fill="${C.tie}" stroke="${ink(C.tie)}" stroke-width="1.4"/>`;
      s += fold(`M-17 ${shY} L-17 ${hHem} M17 ${shY} L17 ${hHem}`, C.hoodie, 0.8) + strokeP(`M-19 ${shY + 6} L-19 ${hHem - 4} M19 ${shY + 6} L19 ${hHem - 4}`, '#B9B39A', 1.3, 0.6);
      const hd = mix(C.hoodie, '#000000', 0.12);
      s += part(`M-12 ${shY - 6} C-30 ${shY - 14} -48 ${shY - 2} -44 ${shY + 18} C-34 ${shY + 26} -22 ${shY + 18} -16 ${shY + 6} Z M12 ${shY - 6} C30 ${shY - 14} 48 ${shY - 2} 44 ${shY + 18} C34 ${shY + 26} 22 ${shY + 18} 16 ${shY + 6} Z`, hd, L, { k: 0.5 });
      s += strokeP(`M-15 ${shY + 8} q-3 26 1 52 M15 ${shY + 8} q3 26 -1 52`, '#EFE7D6', 2.2) + `<circle cx="-14" cy="${shY + 61}" r="2.4" fill="#C9C1AE"/><circle cx="14" cy="${shY + 61}" r="2.4" fill="#C9C1AE"/>`;
      s += part(`M${-Sx.hw - 8} ${hHem - 12} L-17 ${hHem - 12} L-17 ${hHem + 2} L${-Sx.hw - 8} ${hHem} Z M${Sx.hw + 8} ${hHem - 12} L17 ${hHem - 12} L17 ${hHem + 2} L${Sx.hw + 8} ${hHem} Z`, hd, L, { flat: true, lw: 1.4 });
      s += fold(`M-18 ${M.hipY - 44} Q${-Sx.ww - 2} ${M.hipY - 42} ${-Sx.hw - 4} ${M.hipY - 2} M18 ${M.hipY - 44} Q${Sx.ww + 2} ${M.hipY - 42} ${Sx.hw + 4} ${M.hipY - 2}`, C.hoodie, 0.55);
    } else if (outfit === 'trench') {
      s += part(torsoD(M), C.top, L, { flat: true });
      const hem = M.hipY + 210;
      s += part(torsoD(M, { sw: 5, ww: 10, hw: 16, hem, flare: 24 }), C.coat, L);
      s += part(`M-12 ${shY - 5} L12 ${shY - 5} L5 ${M.waistY - 6} L-5 ${M.waistY - 6} Z`, C.top, L, { k: 0.5 });
      s += part(`M-6 ${M.waistY + 8} L6 ${M.waistY + 8} L42 ${hem + 2} L-42 ${hem + 2} Z`, C.pants, L, { k: 0.4 });
      const lap = mix(C.coat, '#FFFFFF', 0.08);
      s += part(`M-12 ${shY - 5} L-34 ${shY + 8} L-24 ${shY + 30} L-30 ${shY + 40} L-5 ${M.waistY - 8} Z M12 ${shY - 5} L34 ${shY + 8} L24 ${shY + 30} L30 ${shY + 40} L5 ${M.waistY - 8} Z`, lap, L, { k: 0.4 });
      const bc = mix(C.coat, '#000000', 0.12);
      s += part(`M${-Sx.ww - 11} ${M.waistY - 6} L${Sx.ww + 11} ${M.waistY - 6} L${Sx.ww + 12} ${M.waistY + 7} L${-Sx.ww - 12} ${M.waistY + 7} Z`, bc, L, { flat: true, lw: 1.5 });
      s += `<rect x="-8" y="${M.waistY - 8}" width="16" height="17" rx="2" fill="none" stroke="#7A6040" stroke-width="2.4"/>` + part(`M8 ${M.waistY + 4} l-4 46 l9 -3 Z`, bc, L, { flat: true, lw: 1.4 });
      for (const y of [shY + 92, shY + 118]) s += `<circle cx="-16" cy="${y}" r="3.4" fill="#7A6040"/><circle cx="16" cy="${y}" r="3.4" fill="#7A6040"/>`;
      s += fold(`M${-Sx.hw - 12} ${M.hipY + 50} q8 70 -4 150 M${Sx.hw + 12} ${M.hipY + 50} q-6 70 6 150 M-20 ${M.hipY + 60} q-6 60 -10 140`, C.coat, 0.4);
    } else if (outfit === 'office') {
      s += part(torsoD(M, { hem: M.waistY + 14, ww: 2 }), C.shirt, L);
      s += fold(`M0 ${shY + 22} L0 ${M.waistY + 10}`, C.shirt, 0.6);
      for (const y of [shY + 50, shY + 84, shY + 118]) if (y < M.waistY) s += `<circle cx="2" cy="${y}" r="2" fill="${ink(C.shirt)}" opacity=".5"/>`;
      s += fold(`M${-Sx.ww - 2} ${M.waistY + 2} q12 -10 20 0 M${Sx.ww + 2} ${M.waistY + 2} q-12 -10 -20 0 M-22 ${shY + 70} q-8 20 -4 36`, C.shirt, 0.45);
      s += part(`M-13 ${shY - 6} L-3 ${shY + 14} L-22 ${shY + 12} Z M13 ${shY - 6} L3 ${shY + 14} L22 ${shY + 12} Z`, C.shirt, L, { flat: true, lw: 1.5 });
      s += part(`M-2 ${shY + 18} L7 ${shY + 18} L11 ${shY + 98} L4 ${shY + 108} L-1 ${shY + 98} Z`, C.tie, L, { k: 0.4 }) + `<path d="M-3 ${shY + 10} L7 ${shY + 10} L6 ${shY + 20} L-2 ${shY + 20} Z" fill="${C.tie}" stroke="${ink(C.tie)}" stroke-width="1.4"/>`;
      s += strokeP(`M-14 ${shY - 2} Q-28 ${shY + 70} -8 ${shY + 112} M14 ${shY - 2} Q22 ${shY + 70} 6 ${shY + 112}`, C.lanyard, 2.6);
      s += part(`M-16 ${shY + 110} L16 ${shY + 110} L16 ${shY + 150} L-16 ${shY + 150} Z`, '#F7F4EE', L, { flat: true, lw: 1.5 }) + `<rect x="-11" y="${shY + 118}" width="10" height="12" fill="#9AB3C6"/>` + strokeP(`M3 ${shY + 120} h9 M3 ${shY + 127} h7`, '#9A9AA6', 1.4);
      s += part(`M${-Sx.ww - 4} ${M.waistY + 6} L${Sx.ww + 4} ${M.waistY + 6} L${Sx.ww + 4} ${M.waistY + 16} L${-Sx.ww - 4} ${M.waistY + 16} Z`, '#3A2A26', L, { flat: true, lw: 1.4 }) + `<rect x="-6" y="${M.waistY + 5}" width="12" height="12" rx="1.5" fill="none" stroke="#B9A27A" stroke-width="2"/>`;
    }

    // ---- forearms that cross in front of the body, then the head, then hands that sit in front of the face
    arms.forEach((A) => { const h = A.pts[2]; if (Math.abs(h[0]) < halfAt(M, h[1]) + 6 && h[1] > shY) s += drawArm(A, 1); });
    if (pose.prop === 'books') {
      const y = shY + 70;
      s += part(`M-34 ${y} L30 ${y - 6} L32 ${y + 66} L-32 ${y + 72} Z`, '#B9573F', L) + part(`M-30 ${y + 6} L34 ${y} L35 ${y + 18} L-29 ${y + 24} Z`, '#E8C76A', L, { k: 0.4 }) + part(`M-26 ${y + 30} L38 ${y + 24} L38 ${y + 44} L-26 ${y + 50} Z`, '#5D7A8C', L, { k: 0.4 });
      s += hand([-30, y + 26], [0.6, 0.8], -1, c.skin, L, hk) + hand([28, y + 22], [-0.6, 0.8], 1, c.skin, L, hk);
    }
    s += `<g transform="${headT}">${H.front}</g>`;
    arms.forEach((A) => { if (pose.handFront && pose.handFront[A.i]) s += drawArm(A, 1); });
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
