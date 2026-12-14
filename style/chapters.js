/*
 * CHAPTERS — character + set builder for the "Chapters" animation style.
 *
 * Everything is plain SVG strings so the same code can be used in:
 *   - the style sheet (style/style-sheet.html)
 *   - a Remotion / React scene (dangerouslySetInnerHTML or port the parts)
 *   - any Node script that writes .svg files
 *
 * Coordinate rule for figures: origin (0,0) = between the feet on the ground,
 * y goes UP as negative numbers. Scale a figure with transform="scale(k)".
 * Coordinate rule for sets: every set is drawn in a 1920 x 1080 canvas,
 * floor line around y = 820-860. A 9:16 frame is a centre crop of the set.
 */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- tokens
  const INK = '#2A2333';     // the ONE line colour (warm plum-black)
  const LW = 3.5;            // line width at figure scale 1 (teen ≈ 560 px tall)

  const PALETTE = {
    ink: INK,
    mouth: '#7A2F3B', tongue: '#E77C7C', blush: '#F29C9C', tear: '#8FCDEB', white: '#FFFFFF',
    skin: { light: '#F7D7BE', medium: '#ECB993', tan: '#C98B62', deep: '#8E5B3F' },
    // period palettes: sets use these; characters keep their own colours
    highSchool: { sky: '#BFE3F2', cream: '#F2E4CC', peach: '#FFC9A8', mint: '#BFE8D2', wood: '#D8BE98', chalk: '#557566', sunset1: '#FF9E7A', sunset2: '#FFD39A' },
    adult:      { slate: '#5D6B82', mist: '#DCE0E6', lavender: '#B9B2D6', lamp: '#F4C27A', concrete: '#B9BEC7', night: '#2C3152', dusk: '#6C6FA8' },
  };

  // Proportions. a/b = head half-width / half-height. Heads: teen 5.5 tall, adult 6.5 tall.
  const AGE = {
    teen:  { H: 560, a: 50, b: 51, neck: 12, torso: 150, sw: 40, hip: 33, upper: 80, fore: 76, armW: 20, legW: 26, eyeRx: 7.5, eyeRy: 11, blush: 0.6, chin: 0.5, eyeY: 0.14 },
    adult: { H: 650, a: 46, b: 50, neck: 18, torso: 188, sw: 44, hip: 35, upper: 95, fore: 90, armW: 21, legW: 27, eyeRx: 6.6, eyeRy: 8.8, blush: 0.28, chin: 0.4, eyeY: 0.1 },
  };

  // ------------------------------------------------------------------ cast
  const CAST = {
    minaTeen: {
      id: 'minaTeen', name: 'Mina', period: 'High school (16)', age: 'teen', sex: 'f',
      skin: PALETTE.skin.light, hair: '#3B2C3F', hairStyle: 'bob',
      top: '#34406B', shirt: '#FBFAF5', bottom: '#4B5A8C', bottomType: 'skirt', skirtLen: 88, pleats: true,
      socks: '#FBFAF5', shoes: '#5A3A36', tie: '#D9534F', collar: 'blazer-ribbon', sleeve: 'long',
      clip: '#F5C542', identity: '#F5C542', identityNote: 'yellow star hair clip',
    },
    junTeen: {
      id: 'junTeen', name: 'Jun', period: 'High school (16)', age: 'teen', sex: 'm',
      skin: PALETTE.skin.medium, hair: '#2A2230', hairStyle: 'spiky',
      top: '#34406B', shirt: '#FBFAF5', bottom: '#3E4766', bottomType: 'pants',
      shoes: '#2F2A35', tie: '#D9534F', collar: 'blazer-tie', sleeve: 'long',
      wrist: { color: '#3FA7B5', type: 'band' }, identity: '#3FA7B5', identityNote: 'teal wristband',
    },
    minaAdult: {
      id: 'minaAdult', name: 'Mina', period: 'Adult (29)', age: 'adult', sex: 'f',
      skin: PALETTE.skin.light, hair: '#3B2C3F', hairStyle: 'long',
      top: '#E9937A', shirt: '#FBFAF5', bottom: '#5B5F6E', bottomType: 'skirt', skirtLen: 125, pleats: false,
      socks: null, shoes: '#3A2F38', collar: 'vneck', sleeve: 'long',
      clip: '#F5C542', identity: '#F5C542', identityNote: 'same yellow star clip, now pinning long hair',
    },
    junAdult: {
      id: 'junAdult', name: 'Jun', period: 'Adult (29)', age: 'adult', sex: 'm',
      skin: PALETTE.skin.medium, hair: '#2A2230', hairStyle: 'tidy',
      top: '#4A4F63', shirt: '#E9EEF2', bottom: '#3A3E4D', bottomType: 'pants',
      shoes: '#2B2630', tie: null, collar: 'blazer-open', sleeve: 'long',
      wrist: { color: '#3FA7B5', type: 'watch' }, identity: '#3FA7B5', identityNote: 'teal band became a teal watch strap',
    },
  };

  // ----------------------------------------------------------------- poses
  // arms: [thetaL, bendL, thetaR, bendR] in degrees. theta 0 = hanging down,
  // positive = swung outward (away from body). bend is added at the elbow.
  // legs: same idea. tilt = head tilt, look = head turn (-1 left … 1 right).
  const POSES = {
    idle:   { arms: [8, -6, 8, -6],       legs: [3, 0, 3, 0] },
    wave:   { arms: [8, -6, 140, 28],     legs: [3, 0, 3, 0], expr: 'happy', tilt: -5, look: 0.25 },
    cheer:  { arms: [150, 18, 150, 18],   legs: [9, 0, 9, 0], expr: 'happy' },
    hips:   { arms: [50, -100, 50, -100], legs: [7, 0, 7, 0], expr: 'determined' },
    heart:  { arms: [8, -6, -16, -150],   legs: [2, 0, 2, 0], expr: 'shy', tilt: 6, look: -0.3 },
    slump:  { arms: [2, 0, 2, 0],         legs: [1, 0, 1, 0], expr: 'sad', tilt: 12, look: 0.2 },
    phone:  { arms: [8, -6, 10, -108],    legs: [3, 0, 3, 0], expr: 'tired', tilt: 10, look: -0.35, prop: 'phone' },
    shout:  { arms: [28, -30, 28, -30],   legs: [10, 0, 10, 0], expr: 'angry', tilt: -3 },
    shock:  { arms: [55, -70, 55, -70],   legs: [6, 0, 6, 0], expr: 'surprised', tilt: -4 },
  };

  // --------------------------------------------------------------- helpers
  const f = (n) => (Math.round(n * 10) / 10).toString();
  const rad = (d) => (d * Math.PI) / 180;
  const ST = (w = LW) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

  function pathD(pts) { return 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join(' L'); }

  // Outlined capsule limb: an ink stroke under a colour stroke (seamless joints)
  function limb(pts, w, color) {
    const d = pathD(pts);
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(w + LW * 2)}" stroke-linecap="round" stroke-linejoin="round"/>` +
           `<path d="${d}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // sub-polyline between fractions t0..t1 of its length
  function sub(pts, t0, t1) {
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
    const at = (t) => {
      let d = t * total;
      for (let i = 0; i < seg.length; i++) {
        if (d <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, d / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k, i]; }
        d -= seg[i];
      }
    };
    const A = at(t0), B = at(t1);
    const out = [[A[0], A[1]]];
    for (let i = A[2] + 1; i <= B[2]; i++) out.push(pts[i]);
    out.push([B[0], B[1]]);
    return out;
  }

  function jointPts(s, start, l1, l2, th, bend) {
    const e = [start[0] + s * Math.sin(rad(th)) * l1, start[1] + Math.cos(rad(th)) * l1];
    const ph = th + bend;
    return [start, e, [e[0] + s * Math.sin(rad(ph)) * l2, e[1] + Math.cos(rad(ph)) * l2]];
  }

  function star(cx, cy, r, color) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.48 : r, an = rad(-90 + i * 36);
      d += (i ? 'L' : 'M') + f(cx + rr * Math.cos(an)) + ' ' + f(cy + rr * Math.sin(an));
    }
    return `<path d="${d}Z" fill="${color}" ${ST(LW * 0.8)}/>`;
  }

  // ------------------------------------------------------------------ face
  function face(expr, P, c) {
    const a = P.a, b = P.b, ex = a * 0.42, ey = b * P.eyeY, rx = P.eyeRx, ry = P.eyeRy, my = b * 0.56;
    const N = `fill="none" ${ST()}`;
    let s = '';
    const eye = (x, k = 1) => `<ellipse cx="${f(x)}" cy="${f(ey)}" rx="${f(rx * k)}" ry="${f(ry * k)}" fill="${INK}"/>` +
      `<circle cx="${f(x + rx * 0.32 * k)}" cy="${f(ey - ry * 0.42 * k)}" r="${f(2.7 * k)}" fill="#fff"/>`;
    const arcUp = (x) => `<path d="M${f(x - 8)} ${f(ey + 3)} Q${f(x)} ${f(ey - 9)} ${f(x + 8)} ${f(ey + 3)}" ${N}/>`;
    const arcDown = (x) => `<path d="M${f(x - 8)} ${f(ey - 1)} Q${f(x)} ${f(ey + 7)} ${f(x + 8)} ${f(ey - 1)}" ${N}/>`;
    const brow = (x, inner, outer, lift = 0) => {
      const sg = Math.sign(x), y = ey - ry - 9 - lift;
      return `<path d="M${f(x - sg * 8)} ${f(y + inner)} Q${f(x)} ${f(y - 3 + (inner + outer) / 2)} ${f(x + sg * 9)} ${f(y + outer)}" ${N}/>`;
    };
    const brows = (i, o, l) => brow(-ex, i, o, l) + brow(ex, i, o, l);
    const blush = (k = 1) => `<g fill="${PALETTE.blush}" opacity="${f(Math.min(1, P.blush * k))}"><ellipse cx="${f(-ex - 5)}" cy="${f(ey + 17)}" rx="9" ry="5"/><ellipse cx="${f(ex + 5)}" cy="${f(ey + 17)}" rx="9" ry="5"/></g>`;
    const nose = `<path d="M-2 ${f(b * 0.37)} Q1 ${f(b * 0.43)} 3.5 ${f(b * 0.36)}" fill="none" ${ST(2.6)}/>`;
    const M = {
      neutral: `<path d="M-7 ${f(my)} Q0 ${f(my + 5)} 7 ${f(my)}" ${N}/>`,
      smile:   `<path d="M-10 ${f(my - 2)} Q0 ${f(my + 9)} 10 ${f(my - 2)}" ${N}/>`,
      open:    `<path d="M-12 ${f(my - 3)} Q0 ${f(my + 19)} 12 ${f(my - 3)} Z" fill="${PALETTE.mouth}" ${ST()}/><ellipse cx="0" cy="${f(my + 7)}" rx="5" ry="2.6" fill="${PALETTE.tongue}"/>`,
      frown:   `<path d="M-9 ${f(my + 5)} Q0 ${f(my - 4)} 9 ${f(my + 5)}" ${N}/>`,
      o:       `<ellipse cx="0" cy="${f(my + 3)}" rx="6.5" ry="8.5" fill="${PALETTE.mouth}" ${ST()}/>`,
      grit:    `<rect x="-12" y="${f(my - 3)}" width="24" height="10" rx="3" fill="#fff" ${ST()}/><path d="M-12 ${f(my + 2)} L12 ${f(my + 2)}" ${ST(2)}/>`,
      squiggle:`<path d="M-8 ${f(my + 1)} Q-4 ${f(my - 3)} 0 ${f(my + 1)} Q4 ${f(my + 5)} 8 ${f(my + 1)}" ${N}/>`,
      flat:    `<path d="M-7 ${f(my + 2)} L7 ${f(my + 2)}" ${N}/>`,
      smirk:   `<path d="M-8 ${f(my + 1)} Q2 ${f(my + 6)} 10 ${f(my - 4)}" ${N}/>`,
    };
    switch (expr) {
      case 'happy':
        s = arcUp(-ex) + arcUp(ex) + brows(-1, 1, 3) + nose + M.open + blush(1.4); break;
      case 'sad':
        s = eye(-ex, 0.92) + eye(ex, 0.92) + brows(-7, 3, 0) + nose + M.frown + blush(0.6) +
            `<path d="M${f(ex + 2)} ${f(ey + ry + 3)} q-5 9 0 13 q5 -4 0 -13Z" fill="${PALETTE.tear}" ${ST(2)}/>`; break;
      case 'angry':
        s = eye(-ex, 0.8) + eye(ex, 0.8) + brows(8, -4, -2) + nose + M.grit; break;
      case 'surprised':
        s = eye(-ex, 1.15) + eye(ex, 1.15) + brows(-2, -2, 7) + nose + M.o; break;
      case 'shy':
        s = arcDown(-ex) + arcDown(ex) + brows(-4, 1, 1) + nose + M.squiggle + blush(2.2) +
            `<path d="M${f(-a * 0.95)} ${f(-b * 0.15)} q-4 8 0 11 q4 -3 0 -11Z" fill="${PALETTE.tear}" opacity=".9" ${ST(1.8)}/>`; break;
      case 'tired': {
        const lid = (x) => `<rect x="${f(x - rx - 3)}" y="${f(ey - ry - 3)}" width="${f(rx * 2 + 6)}" height="${f(ry + 2)}" fill="${c.skin}"/>` +
          `<path d="M${f(x - rx - 2)} ${f(ey - 1)} L${f(x + rx + 2)} ${f(ey - 1)}" ${N}/>` +
          `<path d="M${f(x - 6)} ${f(ey + ry + 5)} Q${f(x)} ${f(ey + ry + 8)} ${f(x + 6)} ${f(ey + ry + 5)}" fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>`;
        s = eye(-ex) + eye(ex) + lid(-ex) + lid(ex) + brows(-3, 2, -2) + nose + M.flat; break;
      }
      case 'determined':
        s = eye(-ex) + eye(ex) + brows(5, -3, 0) + nose + M.smirk + blush(0.6); break;
      case 'smile':
        s = eye(-ex) + eye(ex) + brows(0, 0, 0) + nose + M.smile + blush(); break;
      default:
        s = eye(-ex) + eye(ex) + brows(0, 0, 0) + nose + M.neutral + blush();
    }
    return s;
  }

  // ------------------------------------------------------------------ hair
  function hairBack(c, P) {
    const a = P.a, b = P.b;
    if (c.hairStyle === 'bob')
      return `<path d="M${f(-a - 9)} ${f(-b * 0.2)} C${f(-a - 13)} ${f(-b * 1.38)} ${f(a + 13)} ${f(-b * 1.38)} ${f(a + 9)} ${f(-b * 0.2)} L${f(a + 11)} ${f(b * 0.88)} Q${f(a + 2)} ${f(b * 1.02)} ${f(a - 11)} ${f(b * 0.82)} L${f(-a + 11)} ${f(b * 0.82)} Q${f(-a - 2)} ${f(b * 1.02)} ${f(-a - 11)} ${f(b * 0.88)} Z" fill="${c.hair}" ${ST()}/>`;
    if (c.hairStyle === 'long')
      return `<path d="M${f(-a - 9)} ${f(-b * 0.2)} C${f(-a - 14)} ${f(-b * 1.4)} ${f(a + 14)} ${f(-b * 1.4)} ${f(a + 9)} ${f(-b * 0.2)} Q${f(a + 12)} ${f(b * 1.1)} ${f(a - 2)} ${f(b * 1.95)} Q${f(a * 0.4)} ${f(b * 2.12)} 0 ${f(b * 1.9)} Q${f(-a * 0.4)} ${f(b * 2.12)} ${f(-a + 2)} ${f(b * 1.95)} Q${f(-a - 12)} ${f(b * 1.1)} ${f(-a - 9)} ${f(-b * 0.2)} Z" fill="${c.hair}" ${ST()}/>`;
    return '';
  }

  function hairFront(c, P) {
    const a = P.a, b = P.b;
    let d;
    switch (c.hairStyle) {
      case 'bob':
        d = `M${f(-a - 7)} ${f(b * 0.2)} C${f(-a - 9)} ${f(-b * 1.3)} ${f(a + 9)} ${f(-b * 1.3)} ${f(a + 7)} ${f(b * 0.2)} L${f(a - 5)} ${f(-b * 0.12)} Q${f(a * 0.55)} ${f(-b * 0.04)} ${f(a * 0.35)} ${f(-b * 0.3)} Q${f(a * 0.1)} ${f(-b * 0.06)} ${f(-a * 0.2)} ${f(-b * 0.33)} Q${f(-a * 0.5)} ${f(-b * 0.06)} ${f(-a * 0.8)} ${f(-b * 0.25)} L${f(-a - 7)} ${f(b * 0.2)} Z`; break;
      case 'long':
        d = `M${f(-a - 7)} ${f(b * 0.35)} C${f(-a - 9)} ${f(-b * 1.32)} ${f(a + 9)} ${f(-b * 1.32)} ${f(a + 7)} ${f(b * 0.35)} L${f(a - 3)} ${f(-b * 0.1)} Q${f(a * 0.25)} ${f(-b * 0.58)} ${f(-a * 0.55)} ${f(-b * 0.22)} Q${f(-a * 0.85)} ${f(-b * 0.05)} ${f(-a - 1)} ${f(b * 0.35)} Z`; break;
      case 'spiky':
        d = `M${f(-a - 4)} ${f(-b * 0.02)} C${f(-a - 7)} ${f(-b * 1.42)} ${f(a + 7)} ${f(-b * 1.42)} ${f(a + 4)} ${f(-b * 0.02)} L${f(a - 2)} ${f(-b * 0.3)} L${f(a * 0.62)} ${f(-b * 0.16)} L${f(a * 0.42)} ${f(-b * 0.44)} L${f(a * 0.12)} ${f(-b * 0.22)} L${f(-a * 0.18)} ${f(-b * 0.47)} L${f(-a * 0.45)} ${f(-b * 0.2)} L${f(-a * 0.7)} ${f(-b * 0.4)} L${f(-a + 1)} ${f(-b * 0.12)} Z` +
            `M${f(-a * 0.2)} ${f(-b * 1.02)} L${f(-a * 0.05)} ${f(-b * 1.3)} L${f(a * 0.22)} ${f(-b * 1.0)} Z`; break;
      case 'tidy':
        d = `M${f(-a - 3)} ${f(-b * 0.02)} C${f(-a - 6)} ${f(-b * 1.36)} ${f(a + 6)} ${f(-b * 1.36)} ${f(a + 3)} ${f(-b * 0.02)} L${f(a - 1)} ${f(-b * 0.36)} Q${f(a * 0.2)} ${f(-b * 0.5)} ${f(-a * 0.35)} ${f(-b * 0.64)} Q${f(-a * 0.75)} ${f(-b * 0.42)} ${f(-a - 1)} ${f(-b * 0.08)} Z`; break;
      default: return '';
    }
    const shine = `<path d="M${f(-a * 0.55)} ${f(-b * 0.82)} Q${f(-a * 0.1)} ${f(-b * 1.02)} ${f(a * 0.35)} ${f(-b * 0.86)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>`;
    return `<path d="${d}" fill="${c.hair}" ${ST()}/>` + shine;
  }

  // ------------------------------------------------------------------ head
  function head(c, opt = {}) {
    const P = AGE[c.age], a = P.a, b = P.b;
    const expr = opt.expr || 'neutral', look = opt.look || 0;
    const fx = look * a * 0.28;
    const headD = `M${-a} 0 C${-a} ${f(-b * 1.33)} ${a} ${f(-b * 1.33)} ${a} 0 C${a} ${f(b * 0.62)} ${f(a * P.chin)} ${b} 0 ${b} C${f(-a * P.chin)} ${b} ${-a} ${f(b * 0.62)} ${-a} 0 Z`;
    const ear = (x) => `<circle cx="${f(x)}" cy="${f(b * 0.15)}" r="9" fill="${c.skin}" ${ST()}/>`;
    let s = '';
    if (look > -0.2) s += ear(-a + 1);
    if (look < 0.2) s += ear(a - 1);
    s += `<path d="${headD}" fill="${c.skin}" ${ST()}/>`;
    s += `<g transform="translate(${f(fx)} 0)">${face(expr, P, c)}</g>`;
    s += `<g transform="translate(${f(fx * 0.35)} 0)">${hairFront(c, P)}</g>`;
    if (c.clip) s += star(-a * 0.62 + fx * 0.35, c.hairStyle === 'long' ? -b * 0.5 : -b * 0.55, 10, c.clip);
    return s;
  }

  // ---------------------------------------------------------------- figure
  function figure(c, opt = {}) {
    const P = AGE[c.age], male = c.sex === 'm';
    const pose = Object.assign({}, POSES[opt.pose || 'idle'], opt.override || {});
    const expr = opt.expr || pose.expr || 'neutral';
    const look = opt.look != null ? opt.look : (pose.look || 0);
    const sw = P.sw + (male ? 6 : 0), hip = P.hip + (male ? 2 : 0);
    const hcY = -P.H + P.b, shY = -P.H + 2 * P.b + P.neck, hipY = shY + P.torso;
    const headT = `translate(0 ${f(hcY)}) rotate(${pose.tilt || 0} 0 ${f(P.b + P.neck)})`;
    let s = '';

    s += `<ellipse cx="0" cy="0" rx="${f(P.H * 0.12)}" ry="9" fill="${INK}" opacity=".14"/>`;
    s += `<g transform="${headT}">${hairBack(c, P)}</g>`;

    // legs
    const legLen = -18 - (hipY - 4), lx = hip - P.legW / 2 - 2;
    const legs = [-1, 1].map((sg, i) => jointPts(sg, [sg * lx, hipY - 4], legLen / 2, legLen / 2, pose.legs[i * 2], pose.legs[i * 2 + 1]));
    legs.forEach((pts, i) => {
      const sg = i ? 1 : -1;
      if (c.bottomType === 'skirt') {
        s += limb(pts, P.legW - 8, c.skin);
        if (c.socks) s += limb(sub(pts, 0.62, 1), P.legW - 6, c.socks);
      } else s += limb(pts, P.legW, c.bottom);
      const ank = pts[2], w = 38, x0 = sg > 0 ? ank[0] - 13 : ank[0] - w + 13;
      s += `<rect x="${f(x0)}" y="${f(ank[1] - 1)}" width="${w}" height="19" rx="9.5" fill="${c.shoes}" ${ST()}/>`;
    });

    // skirt
    if (c.bottomType === 'skirt') {
      const L = c.skirtLen, top = hipY - 14, bw = hip + (c.pleats ? 18 : 6);
      s += `<path d="M${-hip - 2} ${top} L${hip + 2} ${top} L${bw} ${top + L} Q0 ${top + L + 8} ${-bw} ${top + L} Z" fill="${c.bottom}" ${ST()}/>`;
      if (c.pleats) for (const x of [-0.5, 0, 0.5]) s += `<path d="M${f(x * hip)} ${top + 20} L${f(x * bw * 1.05)} ${top + L + 2}" ${ST(2)} fill="none" stroke-opacity=".55"/>`;
    }

    // neck + torso
    s += limb([[0, hcY + P.b * 0.6], [0, shY + 8]], 19, c.skin);
    const torsoD = `M${-sw} ${shY + 16} Q${-sw} ${shY} ${-sw + 16} ${shY} L${sw - 16} ${shY} Q${sw} ${shY} ${sw} ${shY + 16} L${hip + 3} ${hipY} Q0 ${hipY + 7} ${-hip - 3} ${hipY} Z`;
    s += `<path d="${torsoD}" fill="${c.top}"/>`;
    s += `<path d="M${sw - 12} ${shY + 10} L${sw} ${shY + 16} L${hip + 3} ${hipY} L${hip - 9} ${hipY + 2} Z" fill="${INK}" opacity=".12"/>`;
    s += collar(c, shY, hipY);
    s += `<path d="${torsoD}" fill="none" ${ST()}/>`;

    // arms
    [-1, 1].forEach((sg, i) => {
      const sh = [sg * (sw - 9), shY + 13];
      const pts = jointPts(sg, sh, P.upper, P.fore, pose.arms[i * 2], pose.arms[i * 2 + 1]);
      if (c.sleeve === 'short') { s += limb(pts, P.armW - 3, c.skin); s += limb(sub(pts, 0, 0.3), P.armW + 2, c.top); }
      else s += limb(sub(pts, 0, 0.93), P.armW, c.top);
      const hand = pts[2];
      if (pose.prop === 'phone' && sg > 0) s += `<rect x="${f(hand[0] - 11)}" y="${f(hand[1] - 30)}" width="22" height="36" rx="4" fill="#2F3445" ${ST()}/><rect x="${f(hand[0] - 7)}" y="${f(hand[1] - 26)}" width="14" height="24" rx="2" fill="#9EC3E0"/>`;
      if (c.wrist && sg > 0) {
        const w = sub(pts, 0.8, 0.9);
        s += limb(w, P.armW + 3, c.wrist.color);
        if (c.wrist.type === 'watch') { const m = w[w.length - 1]; s += `<circle cx="${f(m[0])}" cy="${f(m[1])}" r="7" fill="#fff" ${ST(2.5)}/>`; }
      }
      s += `<circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="${f(P.armW * 0.66)}" fill="${c.skin}" ${ST()}/>`;
    });

    s += `<g transform="${headT}">${head(c, { expr, look })}</g>`;
    const lean = pose.lean || 0;
    return lean ? `<g transform="rotate(${lean})">${s}</g>` : s;
  }

  function collar(c, shY, hipY) {
    const W = c.shirt;
    switch (c.collar) {
      case 'blazer-ribbon':
        return `<path d="M-16 ${shY} L16 ${shY} L0 ${shY + 42} Z" fill="${W}" ${ST()}/>` +
          `<path d="M0 ${shY + 13} L-15 ${shY + 5} L-15 ${shY + 22} Z M0 ${shY + 13} L15 ${shY + 5} L15 ${shY + 22} Z" fill="${c.tie}" ${ST(2.6)}/><circle cx="0" cy="${shY + 13}" r="5" fill="${c.tie}" ${ST(2.6)}/>` +
          `<path d="M0 ${shY + 42} L0 ${hipY + 3}" ${ST(2.5)}/><circle cx="6" cy="${shY + 72}" r="3" fill="${INK}"/><circle cx="6" cy="${shY + 102}" r="3" fill="${INK}"/>`;
      case 'blazer-tie':
        return `<path d="M-17 ${shY} L17 ${shY} L0 ${shY + 56} Z" fill="${W}" ${ST()}/>` +
          `<path d="M-5 ${shY + 3} L5 ${shY + 3} L8 ${shY + 40} L0 ${shY + 52} L-8 ${shY + 40} Z" fill="${c.tie}" ${ST(2.6)}/>` +
          `<path d="M0 ${shY + 56} L0 ${hipY + 3}" ${ST(2.5)}/><circle cx="6" cy="${shY + 86}" r="3" fill="${INK}"/><circle cx="6" cy="${shY + 114}" r="3" fill="${INK}"/>`;
      case 'blazer-open':
        return `<path d="M-20 ${shY} L20 ${shY} L14 ${hipY + 2} L-14 ${hipY + 2} Z" fill="${W}" ${ST()}/>` +
          `<path d="M-6 ${shY} L0 ${shY + 12} L6 ${shY} Z" fill="${c.skin}" ${ST(2.4)}/>` +
          `<path d="M-20 ${shY} L-6 ${shY + 64} L-14 ${hipY + 2} M20 ${shY} L6 ${shY + 64} L14 ${hipY + 2}" fill="${c.top}" ${ST()}/>`;
      case 'vneck':
        return `<path d="M-14 ${shY - 1} L14 ${shY - 1} L0 ${shY + 30} Z" fill="${c.skin}" ${ST()}/>` +
          `<path d="M-${16} ${hipY - 22} Q0 ${hipY - 14} 16 ${hipY - 22}" fill="none" ${ST(2.2)} stroke-opacity=".5"/>`;
      default: return '';
    }
  }

  // ------------------------------------------------------------------ sets
  // All sets: 1920 x 1080, flat fills, NO ink outlines, low-to-mid saturation.
  const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

  const SETS = {
    classroom: { period: 'highSchool', label: 'Classroom · morning', draw() {
      let s = rect(0, 0, 1920, 820, '#F2E4CC') + rect(0, 800, 1920, 22, '#E2CDAA') + rect(0, 820, 1920, 260, '#D8BE98');
      s += rect(250, 160, 840, 370, '#C9A777', 'rx="6"') + rect(264, 174, 812, 342, '#557566');
      s += `<g stroke="#fff" stroke-opacity=".45" stroke-width="6" stroke-linecap="round" fill="none"><path d="M330 250 L520 250 M330 300 L470 300 M330 350 L560 350"/><path d="M760 260 q40 -40 80 0 t80 0"/><circle cx="900" cy="400" r="45"/></g>`;
      s += rect(250, 528, 840, 14, '#B8956A');
      s += `<circle cx="670" cy="88" r="36" fill="#fff"/><circle cx="670" cy="88" r="36" fill="none" stroke="#C9A777" stroke-width="7"/><path d="M670 88 L670 64 M670 88 L688 96" stroke="#7D6A58" stroke-width="5" stroke-linecap="round"/>`;
      for (const x of [1260, 1580]) s += rect(x - 10, 130, 300, 450, '#fff') + rect(x, 140, 280, 430, '#BFE3F2') + rect(x + 136, 140, 8, 430, '#fff') + rect(x, 350, 280, 8, '#fff');
      s += `<ellipse cx="1360" cy="240" rx="60" ry="22" fill="#fff" opacity=".9"/><ellipse cx="1700" cy="300" rx="70" ry="24" fill="#fff" opacity=".9"/>`;
      s += `<path d="M1250 570 L1860 570 L1500 1080 L700 1080 Z" fill="#FFF6DC" opacity=".35"/>`;
      for (const x of [120, 1100, 1700]) s += rect(x, 690, 200, 18, '#C89F72', 'rx="4"') + rect(x + 20, 708, 14, 110, '#B48A60') + rect(x + 166, 708, 14, 110, '#B48A60');
      return s; } },
    corridor: { period: 'highSchool', label: 'School corridor · lunch', draw() {
      let s = rect(0, 0, 1920, 830, '#EDE3D1') + rect(0, 830, 1920, 250, '#CDBB9E');
      for (let x = 60; x < 1920; x += 360) s += rect(x, 80, 300, 170, '#CFE8F3', 'rx="4"') + rect(x + 146, 80, 8, 170, '#EDE3D1');
      for (let x = 0; x < 1920; x += 122) s += rect(x + 4, 330, 112, 480, '#A8C3C8', 'rx="4"') + `<path d="M${x + 30} 380 h56 M${x + 30} 396 h56 M${x + 30} 412 h56" stroke="#93AFB5" stroke-width="5"/>` + rect(x + 90, 560, 8, 40, '#7F9AA0', 'rx="4"');
      for (let x = 100; x < 1920; x += 360) s += rect(x, 880, 220, 40, '#E6D8BF', 'rx="20" opacity=".8"');
      return s; } },
    rooftop: { period: 'highSchool', label: 'Rooftop · sunset (first love, promises)', draw() {
      let s = `<defs><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9E7A"/><stop offset="1" stop-color="#FFD39A"/></linearGradient></defs>`;
      s += rect(0, 0, 1920, 1080, 'url(#sun)') + `<circle cx="1460" cy="560" r="100" fill="#FFF0C2"/>`;
      for (const [x, w, h] of [[0, 160, 180], [150, 120, 260], [260, 200, 140], [450, 110, 220], [1000, 180, 200], [1170, 140, 120], [1600, 160, 240], [1750, 170, 170]]) s += rect(x, 700 - h, w, h + 40, '#D97B6C', 'opacity=".55"');
      s += rect(0, 740, 1920, 340, '#C9A79A');
      s += rect(0, 560, 1920, 10, '#8E6A78') + rect(0, 700, 1920, 10, '#8E6A78');
      for (let x = 40; x < 1920; x += 200) s += rect(x, 540, 12, 205, '#8E6A78');
      s += `<g stroke="#8E6A78" stroke-opacity=".35" stroke-width="2">` + Array.from({ length: 48 }, (_, i) => `<path d="M${i * 40} 570 l40 130 M${i * 40 + 40} 570 l-40 130"/>`).join('') + `</g>`;
      return s; } },
    office: { period: 'adult', label: 'Open-plan office · late afternoon', draw() {
      let s = rect(0, 0, 1920, 860, '#DCE0E6') + rect(0, 860, 1920, 220, '#B9BEC7');
      for (const x of [200, 800, 1400]) s += rect(x, 40, 320, 18, '#F5F7FA', 'rx="9"');
      s += rect(70, 130, 640, 620, '#AFC2D6');
      for (const [x, w, h] of [[90, 120, 300], [230, 90, 420], [340, 150, 260], [510, 110, 380], [630, 70, 220]]) s += rect(x, 750 - h, w, h, '#93A6BC');
      s += rect(386, 130, 10, 620, '#DCE0E6') + rect(70, 440, 640, 10, '#DCE0E6');
      for (let x = 820; x < 1920; x += 360) { s += rect(x, 560, 70, 52, '#3A4150', 'rx="5"') + rect(x + 6, 566, 58, 38, '#9EC3E0') + rect(x + 160, 570, 60, 44, '#3A4150', 'rx="5"') + rect(x + 166, 576, 48, 30, '#BFD4E6'); }
      s += rect(780, 640, 1140, 220, '#8E99A8') + rect(780, 628, 1140, 16, '#7A8594');
      for (let x = 780; x < 1920; x += 360) s += rect(x, 644, 6, 216, '#7A8594');
      s += `<path d="M1850 860 l-30 -70 h60 Z" fill="#8F7F72"/><ellipse cx="1850" cy="760" rx="44" ry="50" fill="#7FA08A"/>`;
      return s; } },
    street: { period: 'adult', label: 'City street · night (walking home)', draw() {
      let s = `<defs><linearGradient id="nite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C3152"/><stop offset="1" stop-color="#4A4D72"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#FFD98A" stop-opacity=".55"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>`;
      s += rect(0, 0, 1920, 1080, 'url(#nite)') + `<circle cx="300" cy="140" r="46" fill="#F3EED8" opacity=".9"/>`;
      const B = [[0, 260, 520, '#3A3F63'], [250, 230, 640, '#343858'], [470, 300, 470, '#3D4268'], [760, 220, 700, '#33375A'], [970, 320, 520, '#3A3F63'], [1280, 260, 610, '#343858'], [1530, 390, 480, '#3D4268']];
      for (const [x, w, h, col] of B) {
        s += rect(x, 860 - h, w, h, col);
        for (let yy = 860 - h + 40; yy < 800; yy += 70) for (let xx = x + 30; xx < x + w - 40; xx += 64) if ((xx * 7 + yy * 3) % 5 < 2) s += rect(xx, yy, 30, 38, '#F4C27A', 'opacity=".75"');
      }
      s += rect(0, 860, 1920, 220, '#4D4F6B') + rect(0, 860, 1920, 12, '#5E6080');
      s += `<circle cx="1480" cy="330" r="230" fill="url(#glow)"/><ellipse cx="1480" cy="960" rx="260" ry="40" fill="#F4C27A" opacity=".22"/>`;
      s += rect(1472, 330, 16, 560, '#22253D') + `<path d="M1440 320 h80 l-10 -34 h-60 Z" fill="#22253D"/><rect x="1452" y="318" width="56" height="12" fill="#FFE2A6"/>`;
      return s; } },
    apartment: { period: 'adult', label: 'Small apartment · evening', draw() {
      let s = `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6C6FA8"/><stop offset="1" stop-color="#F2A67E"/></linearGradient><radialGradient id="lamp"><stop offset="0" stop-color="#FFE0A0" stop-opacity=".6"/><stop offset="1" stop-color="#FFE0A0" stop-opacity="0"/></radialGradient></defs>`;
      s += rect(0, 0, 1920, 860, '#E8D8C3') + rect(0, 860, 1920, 220, '#B98E6A');
      s += rect(1170, 140, 520, 490, '#fff') + rect(1182, 152, 496, 466, 'url(#dusk)') + rect(1426, 152, 8, 466, '#fff');
      s += `<path d="M1120 120 h90 v560 q-40 -30 -90 0 Z M1650 120 h90 v560 q-50 -30 -90 0 Z" fill="#C98F6B"/>`;
      s += `<circle cx="330" cy="330" r="260" fill="url(#lamp)"/>` + rect(322, 360, 12, 500, '#6E5A4E') + `<path d="M270 360 h120 l-24 -90 h-72 Z" fill="#F1D7A6"/>`;
      s += rect(420, 650, 560, 150, '#7C8DA6', 'rx="26"') + rect(440, 560, 520, 110, '#8A9BB3', 'rx="26"') + rect(400, 600, 60, 200, '#7C8DA6', 'rx="22"') + rect(940, 600, 60, 200, '#7C8DA6', 'rx="22"');
      s += `<ellipse cx="900" cy="980" rx="520" ry="60" fill="#D7B79A" opacity=".7"/>`;
      s += `<path d="M1810 860 l-26 -80 h70 Z" fill="#A9765A"/><ellipse cx="1820" cy="740" rx="60" ry="70" fill="#7FA08A"/>`;
      return s; } },
  };

  // -------------------------------------------------------------- framing
  // place: [{c, pose, expr, x, scale, flip, opacity}] in 1920x1080 set space, feet on y.
  function placeAll(list, floorY = 960) {
    return list.map((p) => {
      const k = p.scale || 1.2, y = p.y || floorY;
      const fl = p.flip ? ` scale(-1 1)` : '';
      return `<g transform="translate(${p.x} ${y}) scale(${k})${fl}" opacity="${p.opacity == null ? 1 : p.opacity}">${figure(p.c, p)}</g>`;
    }).join('');
  }

  // 16:9 frame (full set) or 9:16 frame (centre crop of the same set: 607.5 x 1080)
  function frame(setName, cast, aspect = '16:9', cropX = 656, extra = '') {
    const set = SETS[setName].draw();
    const vb = aspect === '9:16' ? `${cropX} 0 607.5 1080` : '0 0 1920 1080';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${set}${placeAll(cast)}${extra}</svg>`;
  }

  const api = { INK, LW, PALETTE, AGE, CAST, POSES, SETS, figure, head, frame, placeAll };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Chapters = api;
})(typeof window !== 'undefined' ? window : globalThis);
