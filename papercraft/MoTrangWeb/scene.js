// Mở một trang web: a 45 s vertical pop-up papercraft film about what happens when you open a web page.
// Built with the papercraft skill (harness.js and lib/ as they are; every piece below is designed for this world).
//
// ---- PAPER SPEC -----------------------------------------------------------------------------------------------------
// BRIEF    the sample film of this template: a web request told as a letter's journey. Home (a paper browser), the DNS
//          office, three router towers along a road, the server castle, and back: the page builds itself piece by piece.
//          Must-not: real logos or brands; example.com and 192.0.2.1 are reserved for documentation.
// SUBJECT  a winged envelope; a browser window taller than a house. Twist: the page is itself a pop-up.
// PALETTE  pale sage ground #b7c3b0, cream road #ebe1ca; home coral #d8694f, DNS mustard #e0ab45, routers teal #3d8d88,
//          server indigo #4a5592; trees teal-green and blossom pink; cream paper, dark ink #2c2f3c.
// LIGHT    warm day key from the left, golden as the page appears, dusk with lamps and lit windows in the pull-back.
// LENS     fov 26, pitch 34-46, focus on the letter or the landmark. FORMAT 1080x1920, 30 fps, 45 s, 96 bpm.
// LAYOUT   one road up the frame: home z 6, DNS z -13, routers z -21/-28/-35, server z -46, hills behind.
// MOTION   six shots of three bars (7.5 s), cut on the bar.
// -----------------------------------------------------------------------------------------------------------------------
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { glideSchedule, polarCameraPos, checkContinuity, smootherstep as sm } from 'papercraft/lib/paper-motion.js';
import { createHarness } from './harness.js';

const { shade, rgba, fillLeaf } = P2;
const D = P2.draw2;
const C = { ground: '#b7c3b0', road: '#ebe1ca', coral: '#d8694f', mustard: '#e0ab45', teal: '#3d8d88', indigo: '#4a5592', indigo2: '#343c6e', cream: '#f3e9d2', ink: '#2c2f3c',
  leaf: '#5c9277', leafD: '#3f7562', leafL: '#8fbd94', blossom: '#e39a90', wood: '#9a6f4c', mint: '#7fe0b0', cyan: '#5fe3ff', skin: '#e6bd98', plum: '#8a6aa0' };
const clamp = (x) => Math.min(1, Math.max(0, x)), mixN = (a, b, k) => a + (b - a) * k, lerp3 = (a, b, k) => a.map((v, i) => mixN(v, b[i], k));

// ---- the timeline --------------------------------------------------------------------------------------------------------
const CUTS = [7.5, 15, 22.5, 30, 37.5], TEND = 45, FPS = 30;
const SEND = 4.7, ASK = 10.4, ANSWER = 12.9, GATE = 23.6, PACK = 26.4, BUILD = [31.0, 31.7, 32.3, 32.8, 33.3, 33.9], DONE = 34.3;

// ---- the plan ------------------------------------------------------------------------------------------------------------
const WEB = { x: -0.8, z: 6, w: 7.4, y: 0.5, h: 8.6 }, DNS = { x: -2.6, z: -13.5 }, SRV = { x: 0, z: -46 };
const ROAD = P2.pathLine([[-2, 46], [1, 30], [0, 20], [2.6, 13], [4.7, 5], [3.4, -3], [4.2, -10], [1.6, -17], [-1.8, -24], [1.8, -31], [-0.8, -38], [0, -45]]);
const roadX = (z) => { let b = ROAD.pts[0], bd = 1e9; for (const p of ROAD.pts) { const d = Math.abs(p[1] - z); if (d < bd) { bd = d; b = p; } } return b[0]; };
const ROUTERS = [[-21, 1], [-28, -1], [-35, 1]].map(([z, s]) => ({ x: roadX(z) + s * 3.4, z }));

const MOODS = {
  golden: { key: '#ffc98c', ki: 3.2, dir: [-0.9, 0.55, 0.45], fill: '#bcc2d8', fi: 0.85, sky: '#ffe6c4', skyG: '#8a7a68', si: 0.45, leak: '#8a5a34', glow: 0.9, lamp: 1.2,
    post: { exposure: 0.9, tint: [1.03, 0.99, 0.96], saturation: 1.04, haze: '#e6c7a0' } },
  dusk: { key: '#ffac8c', ki: 2.1, dir: [-0.9, 0.42, 0.42], fill: '#7a76b8', fi: 1.2, sky: '#a8a0d4', skyG: '#565078', si: 1.0, leak: '#5a4a84', glow: 1.5, lamp: 5,
    post: { exposure: 1.0, tint: [1.01, 0.97, 1.01], saturation: 1.04, haze: '#a696bc', vignette: 0.12, vignetteColor: '#1c1838', shadowTint: '#262454' } },
};
const H = createHarness({ ground: C.ground, bounds: { x0: -46, x1: 46, z0: -92, z1: 48 }, autoOpen: false, roam: true, crossTurn: 40,
  view: { pitch: 44, dist: 40, target: [0, 3, 0] }, testView: { dist: 24, target: [0, 3, 0] }, moods: MOODS,
  light: { key: '#ffe6c2', fill: '#e6e6dc', fillIntensity: 0.9, leak: '#6f6a52', shadowExtent: 40, ground: '#a3aa92' },
  lens: { haze: '#d5dccf', hazeStart: 60, hazeEnd: 130, hazeAmount: 0.3, maxBlur: 13, focusBand: 0.4, ramp: 0.32, saturation: 1.03 } });

// ---- the printed ground ----------------------------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd, torn, bandOf, washes }) => {
  washes(['#c6cfb8', '#a9b8a4', '#c9cdb2']);
  const blob = (x, z, rx, rz, col) => {
    const p = [];
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, k = 1 + 0.06 * Math.sin(a * 3 + x) + 0.04 * Math.sin(a * 7); p.push([x + Math.cos(a) * rx * k, z + Math.sin(a) * rz * k]); }
    torn(p, col);
  };
  blob(-0.5, 7, 9.5, 7, '#d8c3a6'); blob(DNS.x + 0.6, DNS.z + 1.5, 7.6, 6, '#e0cf9c'); blob(0, -45, 13, 7.5, '#b4b9d2');
  torn(bandOf(ROAD.pts, () => 1.5), C.road);
  g.lineCap = 'round'; g.strokeStyle = rgba(C.coral, 0.85); g.lineWidth = 0.16 * ppu; g.setLineDash([0.9 * ppu, 0.8 * ppu]);
  g.beginPath(); ROAD.pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 2600; i++) {   // grass ticks
    const x = -44 + rnd() * 88, z = -88 + rnd() * 132;
    if (ROAD.dist(x, z) < 2) continue;
    g.strokeStyle = rgba(rnd() < 0.5 ? '#8ea58c' : '#d6dcc2', 0.7); g.lineWidth = 0.07 * ppu; g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x + 0.12), Z(z - 0.4)); g.stroke();
  }
});

// ---- the pieces --------------------------------------------------------------------------------------------------------------
const text = (g, s, x, y, size) => { g.save(); g.translate(x, y); g.scale(size / 100, -size / 100); g.font = '900 100px "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 4); g.restore(); };
const rr = (w, h, r = 0.2) => P2.shape.roundedRect(w, h, r);
const withGlow = ([pts, paint], fn) => [pts, (P) => { paint(P); P.glow((g) => { g.globalAlpha = 1; fn(g); }); }];
const inner = (P, c = '#3a2a20', a = 0.22) => P.innerShade(c, { alpha: a, blurPx: 7 });

// the six blocks the page is made of: [centre x, base y, w, h] on the browser card
const thumb = (x, c, label, col) => ({ box: [x, 2.05, 2.14, 2.1], label, col, paint: (P) => {
  P.fill('#fbf6ea'); P.felt(0.5);
  P.layer((g) => D.rect(g, -0.9, 0.95, 1.8, 0.98, 0.08), c, { lip: 0.8 });
  P.layer((g) => D.ell(g, 0, 1.44, 0.28, 0.28), C.cream, { lip: 0.7 });
  P.layer((g) => { D.rect(g, -0.9, 0.58, 1.8, 0.18, 0.08); D.rect(g, -0.9, 0.26, 1.2, 0.18, 0.08); }, '#b9b3a4', { lip: 0.4 });
  inner(P);
} });
const BLOCKS = [
  { box: [0, 6.95, 6.7, 0.72], label: 'HTML', col: C.coral, paint: (P) => {
    P.fill(C.indigo); P.felt(0.5);
    P.layer((g) => D.ell(g, -2.9, 0.36, 0.2, 0.2), C.mustard, { lip: 0.7 });
    P.layer((g) => { for (let i = 0; i < 3; i++) D.rect(g, 0.1 + i * 1.1, 0.26, 0.8, 0.2, 0.1); }, '#c9cdea', { lip: 0.5 });
    inner(P);
  } },
  { box: [0, 4.3, 6.7, 2.5], label: 'CSS', col: C.teal, paint: (P) => {
    P.gradient('#a6d0dc', '#f2d6b8', 0.5); P.felt(0.5);
    P.layer((g) => D.ell(g, 1.6, 1.75, 0.48, 0.48), C.mustard, { lip: 0.8 });
    P.layer((g) => D.poly(g, [[-3.4, 0], [-1.6, 1.9], [0, 0.4], [1.2, 1.3], [3.4, 0]]), '#7f93b8', { lip: 0.8 });
    P.layer((g) => D.poly(g, [[-3.4, 0], [-3.4, 0.5], [-1.2, 1.0], [0.6, 0.3], [2.2, 0.9], [3.4, 0.4], [3.4, 0]]), C.leaf, { lip: 0.8 });
    P.layer((g) => { for (const x of [-2.6, -2.1, 2.4, 2.8]) D.poly(g, [[x - 0.25, 0.4], [x + 0.25, 0.4], [x, 1.15]]); }, C.leafD, { lip: 0.7 });
    inner(P);
  } },
  thumb(-2.28, C.coral, 'JS', C.mustard), thumb(0, C.mustard, 'HTML', C.coral), thumb(2.28, C.teal, 'CSS', C.teal),
  { box: [0, 0.95, 3.6, 0.9], label: 'JS', col: C.mustard, paint: (P) => { P.fill(C.coral); P.felt(0.5); P.layer((g) => text(g, 'XIN CHÀO!', 0, 0.45, 0.5), C.cream, { lip: 0.4 }); inner(P); } },
];
// the browser window: a bar with three dots and an address field; the page is dashed outlines until it is built
const browserPiece = () => {
  const w = WEB.w, top = WEB.y + WEB.h, body = rr(WEB.w, WEB.h, 0.4).map(([x, y]) => [x, y + WEB.y]);
  const right = body.filter(([x]) => x > 0), left = body.filter(([x]) => x < 0);
  return [[[-2.6, 0], [-2, 0], [-2, WEB.y], [2, WEB.y], [2, 0], [2.6, 0], [2.6, WEB.y], ...right, ...left, [-2.6, WEB.y]], (P) => {
    P.fill(C.ink); P.felt(0.5);
    P.layer((g) => D.rect(g, -w / 2 + 0.2, WEB.y + 0.2, w - 0.4, WEB.h - 1.5, 0.12), C.cream, { lip: 0.6, shade: 0.8 });
    P.layer((g) => D.rect(g, -w / 2 + 1.75, top - 1.08, w - 2.05, 0.86, 0.4), '#fbf6ea', { lip: 0.7 });
    [C.coral, C.mustard, C.leafL].forEach((c, i) => P.layer((g) => D.ell(g, -w / 2 + 0.45 + i * 0.42, top - 0.65, 0.15, 0.15), c, { lip: 0.7 }));
    P.layer((g) => { g.lineWidth = 0.06; g.setLineDash([0.3, 0.22]); for (const { box: [x, y, bw, bh] } of BLOCKS) g.strokeRect(x - bw / 2 + 0.12, y + 0.12, bw - 0.24, bh - 0.24); g.setLineDash([]); }, '#cdbf9f', { lip: 0.1, shade: 0 });
    inner(P, '#101018');
  }];
};
const envelope = (up) => P2.drawnPiece((g, ink) => {
  const wing = (s) => { g.fillStyle = ink('#fdfaf2'); for (let k = 0; k < 3; k++) fillLeaf(g, s * 0.9, 1.3, 1.5 - k * 0.22, Math.PI / 2 - s * ((up ? 0.45 : 1.3) + k * 0.36), 0.42); };
  wing(1); wing(-1);
  g.fillStyle = ink('#fff3d6'); D.rect(g, -1.15, 0.4, 2.3, 1.5, 0.12);
  g.fillStyle = ink('#ecd9b0'); D.poly(g, [[-1.1, 1.86], [1.1, 1.86], [0, 0.92]]);
  g.fillStyle = ink(C.coral); D.ell(g, 0, 1.05, 0.27, 0.27);
  g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.6, 0.85, 0.09, 0.12); D.ell(g, 0.6, 0.85, 0.09, 0.12);
}, { w: 5.2, h: 3.4, name: 'envelope' });
const packetPiece = (label, col) => [rr(1.7, 1.25, 0.14), (P) => {
  P.fill(col); P.felt(0.5);
  P.layer((g) => { g.fillRect(-1, 0.94, 2, 0.14); }, shade(col, -0.25), { lip: 0.5 });
  P.layer((g) => D.rect(g, -0.68, 0.16, 1.36, 0.68, 0.08), C.cream, { lip: 0.6 });
  P.layer((g) => text(g, label, 0, 0.5, 0.48), C.ink, { lip: 0.2, shade: 0 }); inner(P);
}];
const tilePiece = (ch) => [rr(0.46, 0.62, 0.07), (P) => { P.fill('#fffaf0'); P.felt(0.4); P.layer((g) => text(g, ch, 0, 0.33, 0.44), C.ink, { lip: 0.1, shade: 0 }); }];

// a person standing at the browser, arms down or up
const kid = (up) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.indigo2); D.rect(g, -0.5, 0.15, 0.42, 1.4, 0.1); D.rect(g, 0.08, 0.15, 0.42, 1.4, 0.1);
  g.fillStyle = ink(C.cream); D.rect(g, -0.62, 0, 0.58, 0.28, 0.1); D.rect(g, 0.04, 0, 0.58, 0.28, 0.1);
  const arm = (s) => { g.save(); g.translate(s * 0.55, 2.5); g.rotate(up ? -s * 0.45 : Math.PI + s * 0.25); g.fillStyle = ink(shade(C.mustard, -0.12)); D.rect(g, -0.17, -0.1, 0.34, 1.2, 0.16); g.fillStyle = ink(C.skin); D.ell(g, 0, 1.16, 0.2, 0.2); g.restore(); };
  arm(1); arm(-1);
  g.fillStyle = ink(C.mustard); D.poly(g, [[-0.62, 1.35], [0.62, 1.35], [0.68, 2.55], [0.4, 2.8], [-0.4, 2.8], [-0.68, 2.55]]);
  g.fillStyle = ink(C.skin); D.rect(g, -0.17, 2.65, 0.34, 0.3); D.ell(g, 0, 3.4, 0.62, 0.6);
  g.fillStyle = ink('#3a2a26'); D.ell(g, 0, 3.78, 0.64, 0.34); D.ell(g, -0.5, 3.55, 0.2, 0.32); D.ell(g, 0.5, 3.55, 0.2, 0.32);
  g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.22, 3.36, 0.06, 0.08); D.ell(g, 0.22, 3.36, 0.06, 0.08); D.rect(g, -0.14, 3.06, 0.28, 0.06, 0.03);
  g.fillStyle = ink('#e08a78', 'print'); D.ell(g, -0.4, 3.18, 0.1, 0.06); D.ell(g, 0.4, 3.18, 0.1, 0.06);
}, { w: 3.0, h: 4.4, name: 'kid' });

// the DNS office's board and filing cabinets
const boardPiece = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.wood); D.rect(g, -2.3, 0, 0.3, 1.2); D.rect(g, 2.0, 0, 0.3, 1.2); g.fillStyle = ink(C.ink); D.rect(g, -2.8, 0.8, 5.6, 2.0, 0.2); }, { w: 5.8, h: 2.9, name: 'board' });
const boardText = (s, bg, fg) => [rr(5.2, 1.6, 0.12), (P) => { P.fill(bg); P.felt(0.4); P.layer((g) => text(g, s, 0, 0.82, 0.68), fg, { lip: 0.2, shade: 0.3 }); inner(P); }];
const cabinetPiece = (col) => [P2.shape.rect(2.0, 4.0), (P) => {
  P.fill(col); P.felt(0.6);
  for (let k = 0; k < 4; k++) {
    P.layer((g) => D.rect(g, -0.85, 0.2 + k * 0.95, 1.7, 0.8, 0.06), shade(col, 0.14), { lip: 0.8 });
    P.layer((g) => D.rect(g, -0.5, 0.5 + k * 0.95, 1.0, 0.3, 0.04), C.cream, { lip: 0.5 });
    P.layer((g) => D.rect(g, -0.25, 0.29 + k * 0.95, 0.5, 0.12, 0.05), C.ink, { lip: 0.4 });
  }
  inner(P);
}];
const houseNode = (x, z, { w, d, wallH, roofH, wall, roof, sign }) => {
  const win = (P, list) => {
    P.layer((g) => { for (const [a, b, ww, hh] of list) D.rect(g, a - 0.1, b - 0.1, ww + 0.2, hh + 0.2, 0.06); }, C.cream, { lip: 0.8 });
    P.layer((g) => { for (const [a, b, ww, hh] of list) D.rect(g, a, b, ww, hh, 0.03); }, '#7794a8', { lip: 0.4 });
    P.glow((g) => { g.globalAlpha = 1; g.fillStyle = '#ffd88a'; for (const [a, b, ww, hh] of list) g.fillRect(a, b, ww, hh); });
  };
  const front = (P) => {
    P.fill(wall); P.felt(0.6);
    P.layer((g) => { for (let y = 0.5; y < wallH; y += 0.7) g.fillRect(-w, y, 2 * w, 0.07); }, shade(wall, -0.12), { lip: 0.2, shade: 0 });
    P.layer((g) => D.rect(g, -0.55, 0, 1.1, Math.min(2.0, wallH * 0.62), 0.1), C.wood, { lip: 0.8 });
    P.layer((g) => D.ell(g, 0.32, 0.8, 0.08, 0.08), C.mustard, { lip: 0.6 });
    win(P, [[-w / 2 + 0.35, wallH * 0.35, w * 0.2, wallH * 0.3], [w / 2 - 0.35 - w * 0.2, wallH * 0.35, w * 0.2, wallH * 0.3]]);
    if (sign) { P.layer((g) => D.rect(g, -1.9, wallH - 1.75, 3.8, 1.5, 0.2), C.ink, { lip: 0.8 }); P.layer((g) => text(g, sign, 0, wallH - 1.0, 1.25), C.cream, { lip: 0.4 }); }
    inner(P);
  };
  const gable = (P) => { const { box } = P; P.fill(shade(wall, -0.06)); P.felt(0.6); win(P, [[(box.x0 + box.x1) / 2 - 0.35, wallH * 0.4, 0.7, 0.8]]); inner(P); };
  const roofP = (P) => {
    const { box } = P; P.fill(roof); P.felt(0.6);
    for (let y = box.y1 - 0.4, k = 0; y > box.y0 - 0.4; y -= 0.42, k++) P.layer((g) => { for (let a = box.x0 - 0.2 + (k % 2) * 0.26; a < box.x1 + 0.4; a += 0.52) D.ell(g, a, y, 0.27, 0.3); }, shade(roof, (k % 3 - 1) * 0.07), { lip: 0.5, shade: 0.5 });
    inner(P);
  };
  return boxFold({ w, d, wallH, roofH, overhang: 0.3, paper: H.paper, seed: Math.abs(Math.round(x * 31 + z * 17)) + 3, print: H.cardOpts(x, z), paints: { front, gable, roof: roofP } });
};
const routerPiece = () => withGlow(P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.ink); D.poly(g, [[-0.75, 0], [0.75, 0], [0.22, 3.4], [-0.22, 3.4]]);
  g.fillStyle = ink(C.teal); D.rect(g, -1.35, 2.6, 2.7, 1.5, 0.2);
  g.fillStyle = ink(shade(C.teal, -0.3), 'print'); D.rect(g, -1.15, 2.8, 2.3, 0.5, 0.08);
  g.fillStyle = ink(C.cream); for (const x of [-0.75, 0, 0.75]) D.ell(g, x, 3.72, 0.2, 0.2);
  g.fillStyle = ink(C.ink); D.rect(g, -1.0, 4.0, 0.16, 1.3); D.rect(g, 0.84, 4.0, 0.16, 1.3); D.ell(g, -0.92, 5.3, 0.2, 0.2); D.ell(g, 0.92, 5.3, 0.2, 0.2);
  g.fillStyle = ink(C.mustard); D.poly(g, [[-0.9, 1.15], [0.6, 1.15], [0.6, 0.9], [1.3, 1.45], [0.6, 2.0], [0.6, 1.75], [-0.9, 1.75]]);
}, { w: 3.2, h: 5.6, name: 'router' }), (g) => { g.fillStyle = C.mint; for (const x of [-0.75, 0, 0.75]) D.ell(g, x, 3.72, 0.2, 0.2); g.fillStyle = C.cyan; D.ell(g, -0.92, 5.3, 0.2, 0.2); D.ell(g, 0.92, 5.3, 0.2, 0.2); });

// the server castle: the hall behind, racks in front, gears
const arch = (g, r) => { g.beginPath(); g.moveTo(-r, 0); g.lineTo(-r, 2.8); g.arc(0, 2.8, r, Math.PI, 0, true); g.lineTo(r, 0); g.closePath(); g.fill(); };
const hallPiece = () => {
  const w = 17, pts = [[-w / 2, 0], [w / 2, 0]];
  for (let i = 0; i < 9; i++) { const x1 = w / 2 - i * w / 9, y = i % 2 ? 7.6 : 8.5; pts.push([x1, y], [x1 - w / 9, y]); }
  return [pts, (P) => {
    P.gradient(shade(C.indigo, 0.08), C.indigo2, 0.5); P.felt(0.7);
    P.layer((g) => { for (let y = 0.6; y < 7.4; y += 1.0) g.fillRect(-w / 2, y, w, 0.1); }, shade(C.indigo, -0.2), { lip: 0.3 });
    P.layer((g) => D.rect(g, -3.5, 5.3, 7.0, 1.7, 0.2), C.cream, { lip: 0.9 });
    P.layer((g) => text(g, 'MÁY CHỦ', 0, 6.1, 1.15), C.indigo2, { lip: 0.2, shade: 0.2 });
    P.layer((g) => arch(g, 1.5), '#161a34', { lip: 0.8 });
    P.glow((g) => { g.globalAlpha = 0.9; g.fillStyle = '#4a6fd0'; arch(g, 1.3); });
    inner(P, '#10122a', 0.3);
  }];
};
const rackPiece = (seed) => {
  const r = P2.rng(seed), w = 2.6, h = 5.6, leds = [];
  for (let y = 0.5; y < h - 0.7; y += 0.62) for (let i = 0; i < 5; i++) leds.push([-0.85 + i * 0.28, y + 0.22, r() < 0.5 ? C.mint : r() < 0.6 ? C.cyan : '#ffc45a']);
  return [rr(w, h, 0.18), (P) => {
    P.fill('#3b4160'); P.felt(0.5);
    P.layer((g) => { for (let y = 0.45; y < h - 0.6; y += 0.62) D.rect(g, -w / 2 + 0.2, y, w - 0.4, 0.46, 0.06); }, '#59618c', { lip: 0.8 });
    P.layer((g) => { for (let y = 0.45; y < h - 0.6; y += 0.62) D.rect(g, 0.55, y + 0.14, 0.45, 0.18, 0.05); }, '#2a2f4a', { lip: 0.4 });
    P.layer((g) => { for (const [x, y] of leds) D.ell(g, x, y, 0.09, 0.09); }, '#a9c9b8', { lip: 0.3 });
    P.layer((g) => g.fillRect(-w, h - 0.3, 2 * w, 0.3), C.coral, { lip: 0.7 });
    P.glow((g) => { g.globalAlpha = 1; for (const [x, y, c] of leds) { g.fillStyle = c; D.ell(g, x, y, 0.11, 0.11); } });
    inner(P, '#10122a', 0.3);
  }];
};
const gearPiece = (R, col) => {
  const pts = [];
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, k = i % 5 < 2 ? R : R * 0.8; pts.push([Math.cos(a) * k, Math.sin(a) * k]); }
  return [pts, (P) => {
    P.fill(col); P.felt(0.5);
    P.layer((g) => D.ell(g, 0, 0, R * 0.55, R * 0.55), shade(col, 0.2), { lip: 0.8 });
    P.layer((g) => D.ell(g, 0, 0, R * 0.2, R * 0.2), C.ink, { lip: 0.6 });
    P.layer((g) => { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; D.ell(g, Math.cos(a) * R * 0.38, Math.sin(a) * R * 0.38, R * 0.07, R * 0.07); } }, shade(col, -0.2), { lip: 0.4 });
    inner(P);
  }];
};
const cloudPiece = (seed) => [P2.shape.cloud(P2.rng(seed), { w: 7, h: 2.8, puffs: 5 }), (P) => { P.fill('#eef0ee'); P.felt(0.5); P.layer((g) => { D.ell(g, -1.5, 0.5, 1.4, 0.5); D.ell(g, 1.2, 0.6, 1.6, 0.6); }, '#d9dfe4', { lip: 0.7 }); inner(P, '#506080', 0.2); }];
const lampPiece = () => withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.ink); D.rect(g, -0.3, 0, 0.6, 0.25, 0.08); D.rect(g, -0.1, 0, 0.2, 2.6); g.fillStyle = ink(C.cream); D.ell(g, 0, 2.85, 0.5, 0.5); }, { w: 1.2, h: 3.5, name: 'lamp' }), (g) => { g.fillStyle = '#ffd98a'; D.ell(g, 0, 2.85, 0.42, 0.42); });

// plants: trees, pines, bushes, flowers
const treePiece = (leaf, seed) => {
  const r = P2.rng(seed), leaves = [];
  for (const c of [shade(leaf, 0.16), shade(leaf, -0.14)]) for (let k = 0; k < 9; k++) leaves.push([c, (r() - 0.5) * 1.9, 2.3 + r() * 1.8, Math.PI / 2 + (r() - 0.5) * 1.6]);
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.wood); D.poly(g, [[-0.3, 0], [0.3, 0], [0.18, 2.2], [-0.18, 2.2]]);
    g.fillStyle = ink(leaf); D.ell(g, 0, 3.2, 1.35, 1.5); D.ell(g, -0.7, 2.6, 0.85, 0.8); D.ell(g, 0.75, 2.7, 0.8, 0.85);
    for (const [c, x, y, a] of leaves) { g.fillStyle = ink(c); fillLeaf(g, x, y, 0.5, a, 0.5); }
  }, { w: 3.6, h: 5.0, name: 'tree' });
};
const pinePiece = (col) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.wood); D.rect(g, -0.2, 0, 0.4, 1); for (let k = 0; k < 4; k++) { g.fillStyle = ink(shade(col, (k - 1.5) * 0.08)); const y = 0.6 + k * 0.95, hw = 1.35 - k * 0.27; D.poly(g, [[-hw, y], [hw, y], [0, y + 1.6]]); } }, { w: 3, h: 5.3, name: 'pine' });
const bushPiece = (col, dot, seed) => {
  const r = P2.rng(seed);
  return [P2.shape.mound(P2.rng(seed), { w: 2.4, h: 1.2, lobes: 6 }), (P) => {
    P.fill(col); P.felt(0.6);
    for (const c of [shade(col, -0.14), shade(col, 0.15)]) P.layer((g) => { for (let k = 0; k < 8; k++) fillLeaf(g, (r() - 0.5) * 1.9, 0.1 + r() * 0.7, 0.4, Math.PI / 2 + (r() - 0.5) * 1.4, 0.5); }, c, { lip: 0.6 });
    P.layer((g) => { for (let k = 0; k < 6; k++) D.ell(g, (r() - 0.5) * 1.8, 0.2 + r() * 0.6, 0.12, 0.12); }, dot, { lip: 0.6 });
    inner(P);
  }];
};
const flowerPiece = (col) => P2.drawnPiece((g, ink) => {
  const heads = [[-0.5, 0.95], [0, 1.25], [0.5, 0.9]];
  g.fillStyle = ink(C.leafD); for (const x of [-0.5, 0, 0.5]) D.rect(g, x - 0.07, 0, 0.14, 0.9); D.rect(g, -0.7, 0, 1.4, 0.3, 0.1);
  g.fillStyle = ink(col); for (const [x, y] of heads) for (let k = 0; k < 5; k++) D.ell(g, x + Math.cos(k * 1.257) * 0.17, y + Math.sin(k * 1.257) * 0.17, 0.15, 0.15);
  g.fillStyle = ink(C.cream); for (const [x, y] of heads) D.ell(g, x, y, 0.1, 0.1);
}, { w: 2, h: 1.8, name: 'flower' });
const hillPiece = (seed, col, h) => [P2.shape.hill(P2.rng(seed), { w: 60, h, bumps: 3 }), (P) => { const r = P2.rng(seed); P.fill(col); P.felt(0.7); P.layer((g) => { for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 56, y = r() * h * 0.55; D.poly(g, [[x - 0.5, y], [x + 0.5, y], [x, y + 1.4]]); } }, shade(col, -0.1), { lip: 0.5 }); inner(P); }];

// ---- building the world --------------------------------------------------------------------------------------------------------
const POPS = [], G = { lamps: [], houses: [], racks: [], gears: [], routers: [], clouds: [] };
const pop = (h, t) => { POPS.push([h, t]); return h; };
// a piece off the hinges: shown, flown and turned by the film itself (letters, packets, the blocks of the page)
const loose = (pp, o = {}) => { const h = H.popup(...pp, { x: 0, z: 0, yaw: 0, level: true, ...o }), i = H.hinges.indexOf(h); if (i >= 0) H.hinges.splice(i, 1); h.pivot.rotation.set(0, 0, 0); h.group.visible = false; return h; };
const setGlow = (h, v) => h.group.traverse((o) => o.userData.setGlow?.(v));
const put = (h, x, y, z) => h.group.position.set(x, y, z);

const house = (x, z, o, t, yaw = 0) => { const h = pop(H.popup(null, null, { node: houseNode(x, z, o), height: o.wallH + o.roofH, x, z, yaw }), t); G.houses.push(h); return h; };
const webH = H.popup(...browserPiece(), { x: WEB.x, z: WEB.z, yaw: 0, level: true, res: 1.3 });   // stands from the first frame: it is the thumbnail
H.onRestart(() => webH.reset(1)); webH.reset(1);
const kidDown = pop(H.popup(...kid(false), { x: -4.9, z: 9.4, yaw: 0.1, level: true }), 1.0), kidUp = loose(kid(true)); put(kidUp, -4.9, 0.02, 9.4);
const tiles = [...'example.com'].map((ch, i) => { const h = loose(tilePiece(ch), { res: 1.6 }); put(h, WEB.x - 1.6 + i * 0.46, WEB.y + WEB.h - 0.97, WEB.z + 0.14); return h; });
const blocks = BLOCKS.map((b) => { const h = loose([rr(b.box[2], b.box[3], 0.14), b.paint], { res: 1.3 }); put(h, WEB.x + b.box[0], b.box[1], WEB.z + 0.2); return h; });
const letters = [true, false].map((u) => loose(envelope(u), { res: 1.4 }));
const packets = BLOCKS.map((b) => loose(packetPiece(b.label, b.col), { res: 1.4 }));

house(DNS.x, DNS.z, { w: 7, d: 4, wallH: 5, roofH: 2.6, wall: C.mustard, roof: C.coral, sign: 'DNS' }, 1.2);
pop(H.popup(...boardPiece(), { x: DNS.x, z: DNS.z + 4.2, yaw: 0, level: true }), 1.3);
const asks = [boardText('example.com ?', C.cream, C.ink), boardText('192.0.2.1', C.teal, '#ffffff')].map((pp, i) => { const h = loose(pp, { res: 1.3 }); put(h, DNS.x, 1.0, DNS.z + 4.34 + i * 0.12); return h; });
pop(H.popup(...cabinetPiece(C.teal), { x: DNS.x - 4.6, z: DNS.z + 0.8, yaw: 0.2 }), 1.5); pop(H.popup(...cabinetPiece(C.plum), { x: DNS.x - 6.6, z: DNS.z + 0.2, yaw: 0.2, scale: 1.15 }), 1.6);
for (const q of ROUTERS) G.routers.push(pop(H.popup(...routerPiece(), { x: q.x, z: q.z, yaw: 0, level: true }), 1.6));
G.hall = pop(H.popup(...hallPiece(), { x: 0, z: SRV.z, yaw: 0, level: true }), 1.5);
for (const [i, x] of [-6.6, -3.5, 3.5, 6.6].entries()) G.racks.push(pop(H.popup(...rackPiece(40 + i), { x, z: SRV.z + (i % 3 ? 1.6 : 2.6), yaw: -x * 0.03, level: true }), 1.7));
for (const [x, y, R, c] of [[-6.2, 7.6, 1.3, C.mustard], [6.2, 7.6, 1.3, C.coral], [4.6, 8.7, 0.9, C.cream], [-4.6, 8.7, 0.9, C.teal]]) { const h = loose(gearPiece(R, c)); put(h, x, y, SRV.z + 0.25); G.gears.push([h, R, x]); }
for (const [x, z, y, s] of [[-9, -50, 8, 1], [8.5, -51, 9, 1.1], [0, -52, 10.5, 1.2]]) { const h = loose(cloudPiece(x + 60), { scale: s }); put(h, x, y, z); G.clouds.push([h, x]); }
for (const [z, col, h, s] of [[-66, '#8fa6a6', 11, 5], [-60, '#9fb59f', 8, 8], [-55, '#86a48c', 5, 3]]) pop(H.popup(...hillPiece(s, col, h), { x: 0, z, yaw: 0, level: true, res: 0.5 }), 1.2);
for (const [x, z, wall, roof, t] of [[-11, 1, C.cream, C.teal, 1.1], [10.5, 1.5, '#e8c9a8', C.indigo, 1.2], [9.5, -8, C.cream, C.coral, 1.3], [-11, -7, '#dfc4c0', C.plum, 1.4], [-8.5, -23, C.cream, C.mustard, 1.5], [9.5, -27, '#e8c9a8', C.teal, 1.5], [-9, -33, '#dfc4c0', C.coral, 1.5]]) house(x, z, { w: 4, d: 3, wallH: 3, roofH: 1.9, wall, roof }, t, -x * 0.03);
for (let z = 14; z > -42; z -= 7) for (const s of [-1, 1]) {
  const x = roadX(z) + s * 2.2;
  if ((Math.abs(x - WEB.x) < 5 && z > 4 && z < 12) || (Math.abs(x - DNS.x) < 4.5 && z < -4 && z > -15)) continue;
  G.lamps.push(pop(H.popup(...lampPiece(), { x, z, yaw: 0, level: true }), 1.3));
}
for (const [x, y, z] of [[0, 3, 11], [4, 3, -3], [-1, 3, -10], [0, 3, -24], [0, 4, -42]]) H.lamp(x, y, z, 0.8, 15);

// the fill: plants on a jittered grid, clear of the road, the landmarks and the sight lines to them
{
  const r = P2.rng(909);
  const T = [treePiece(C.leaf, 1), treePiece(C.leafD, 2), treePiece(C.blossom, 3), treePiece('#86ad72', 4), pinePiece(C.leafD), pinePiece('#5a8a80')].map(([p, f]) => [p, H.printed(p, f, { cross: true, res: 0.8 })]);
  const B = [bushPiece(C.leaf, C.blossom, 11), bushPiece(C.leafL, C.mustard, 12), bushPiece('#6f9a6a', C.cream, 13), flowerPiece(C.coral), flowerPiece(C.mustard), flowerPiece('#b58ac0')].map(([p, f]) => [p, H.printed(p, f, { res: 0.9 })]);
  const clear = (x, z, m) => ROAD.dist(x, z) > m && !(x > -8 && x < 5 && z > 3.5 && z < 18) && !(x > DNS.x - 8 && x < DNS.x + 5 && z > DNS.z - 5 && z < DNS.z + 9.5) && !(Math.abs(x) < 10 && z < -39 && z > -53)
    && !ROUTERS.some((q) => Math.hypot(q.x - x, q.z - z + 1) < 2.4) && !G.houses.some((h) => Math.abs(h.x - x) < 3 && z > h.z - 4 && z < h.z + 2.5) && !G.lamps.some((h) => Math.hypot(h.x - x, h.z - z) < 1.1);
  for (let z = -54; z < 26; z += 2.6) for (let x = -19; x <= 19; x += 2.5) {
    const px = x + (r() - 0.5) * 1.7, pz = z + (r() - 0.5) * 1.7, k = r(), n = Math.floor(r() * 6), s = 0.75 + r() * 0.35, skip = Math.abs(px) > 13 && r() < 0.35, jt = r() * 0.3;
    const tall = k < 0.5;
    if (skip || !clear(px, pz, tall ? 3.1 : 2.1)) continue;
    const t = 0.5 + Math.max(0, 12 - pz) * 0.022 + jt;
    if (tall) pop(H.popup(T[n][0], null, { materials: T[n][1], x: px, z: pz, cross: true, scale: s, sway: 0.2 }), t);
    else for (let q = 0; q < 2; q++) { const b = B[(n + q * 3) % 6]; pop(H.popup(b[0], null, { materials: b[1], x: px + q * 1.1 - 0.5, z: pz + q * 0.5, scale: s * (q ? 0.85 : 1.05) }), t); }
  }
}
H.scene.traverse((o) => { for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) if (m.emissiveMap && m.emissive) m.emissive.set('#ffffff'); });

// ---- life ------------------------------------------------------------------------------------------------------------------------
const camT = new THREE.Vector3(0, 0, 5);
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 21, wind: [0.5, 0.15], box: { w: 14, d: 14, h: 4 } });
life.fallers({ count: 26, colors: [C.blossom, '#f2d3cb', C.cream], cut: 'leaf', size: [0.07, 0.11] });
life.flyers({ count: 7, colors: [C.coral, C.mustard, '#b58ac0'], size: 0.13 });
life.cloudShadows({ count: 3, alpha: 0.1 });
const confetti = life.bursts({ capacity: 400, colors: [C.coral, C.mustard, C.mint, C.cyan, C.blossom, C.cream], size: [0.06, 0.1], gravity: 0.8, drag: 1.3 });
life.reset(camT); H.onStep((t, dt) => life.update(dt, camT)); H.onRestart(() => { life.reset(camT); life.setNight(0); });

// ---- the film ----------------------------------------------------------------------------------------------------------------------
// the letter's flight: [time, x, y, z] keys, joined by a smooth curve
const KEYS = [[SEND, WEB.x, 8.2, 6.6], [SEND + 1.3, 2.2, 6.6, 9.6], [7.5, 3.6, 6.2, 7.0], [9.2, 4.2, 5.6, -2], [ASK, 2.4, 5.0, -7.4], [14.4, 2.2, 5.0, -7.6], [15.4, 3.8, 5.2, -11], [17.0, roadX(-21) + 0.6, 8.6, -19.5], [19.2, roadX(-28) + 0.4, 5.2, -27.5], [21.2, roadX(-35) - 0.3, 5.2, -34.5], [22.8, 0, 4.4, -40.5], [GATE, 0, 1.2, -45.3]];
const letterAt = (t) => {
  if (t <= KEYS[0][0]) return KEYS[0].slice(1);
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i], b = KEYS[i + 1];
    if (t > b[0]) continue;
    const p = KEYS[Math.max(0, i - 1)], n = KEYS[Math.min(KEYS.length - 1, i + 2)], L = b[0] - a[0], s = (t - a[0]) / L;
    return [1, 2, 3].map((j) => {
      const m0 = (b[j] - p[j]) / Math.max(0.1, b[0] - p[0]) * L * 0.8, m1 = (n[j] - a[j]) / Math.max(0.1, n[0] - a[0]) * L * 0.8;
      return (2 * s ** 3 - 3 * s * s + 1) * a[j] + (s ** 3 - 2 * s * s + s) * m0 + (-2 * s ** 3 + 3 * s * s) * b[j] + (s ** 3 - s * s) * m1;
    });
  }
  return KEYS[KEYS.length - 1].slice(1);
};
const gl = (a, b, hs = 0, he = 0.2) => glideSchedule({ duration: 7.5, fps: FPS, holdStart: hs, easeIn: a, easeOut: b, holdEnd: he });
const U = [gl(1.8, 2.2, 0.2), gl(1.0, 3.6), gl(1.2, 1.6, 0, 0), gl(1.4, 2), gl(1.4, 2.4), gl(1.8, 2.6, 0, 0.4)];
const shotOf = (t) => CUTS.filter((c) => t >= c).length;
const cam = (t) => {
  const s = shotOf(t), u = U[s](t - (s ? CUTS[s - 1] : 0)), mx = (a, b) => mixN(a, b, u);
  let tgt, azim, dist, pitchDeg, focus, band = 0.4;
  if (s === 0) { tgt = [0, mx(3, 3.6), mx(4, 7)]; azim = mx(0.42, 0.06); dist = mx(50, 35); pitchDeg = mx(46, 37); focus = [WEB.x, 5, WEB.z]; }
  else if (s === 1) { tgt = lerp3([2, 2.8, 2], [-0.9, 2.6, -9.5], u); azim = mx(-0.22, 0.16); dist = mx(34, 33); pitchDeg = mx(42, 37); focus = lerp3([3.6, 5, 4], [DNS.x, 3, DNS.z + 3], u); }
  else if (s === 2) { tgt = lerp3([1.8, 2.4, -11], [-0.3, 2.4, -34], u); azim = mx(0.46, -0.3); dist = 34; pitchDeg = 43; focus = letterAt(t); }
  else if (s === 3) { tgt = lerp3([0, 3.0, -42.5], [0, 2.4, -41], u); azim = mx(-0.24, 0.2); dist = mx(48, 41); pitchDeg = mx(40, 36); focus = [0, 4, SRV.z + 2]; }
  else if (s === 4) { tgt = [-0.7, mx(3.2, 3.6), 7]; azim = mx(0.34, -0.04); dist = mx(38, 32); pitchDeg = mx(40, 34); focus = [WEB.x, 4.6, WEB.z]; }
  else { tgt = lerp3([-0.7, 3.6, 7], [0, 1, -2], u); azim = mx(-0.04, 0.2); dist = mx(33, 68); pitchDeg = mx(34, 43); focus = lerp3([WEB.x, 4.6, WEB.z], [0, 3, -1], u); band = mx(0.4, 0.62); }
  return { shot: s, tgt, azim, dist, pitchDeg, focus, band, pos: polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: t }) };
};
const check = checkContinuity(cam, { duration: TEND, fps: FPS, cuts: CUTS, maxPosStep: 1.4 });
if (!check.ok) console.warn('the camera path jumps', JSON.stringify(check.issues.slice(0, 5)));
let lastLight = '', azim = 0;
H.onRestart(() => { lastLight = ''; });
H.setCameraController((t, dt, ctx) => {
  const c = cam(t); azim = c.azim;
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  ctx.setFocus(...c.focus); if (ctx.post.o.focusBand !== c.band) { ctx.post.o.focusBand = c.band; ctx.post.apply(); } ctx.fitShadow(ctx.lights, ctx.target); camT.set(c.tgt[0], 0, c.tgt[2]);
  const [a, b, k] = t < 37 ? ['day', 'golden', sm(32.5, 36, t)] : ['golden', 'dusk', sm(38, 42.5, t)], key = a + b + k.toFixed(3);
  if (t >= 32.5 && key !== lastLight) { H.mixMood(a, b, k); lastLight = key; }
  life.setNight(sm(38, 43, t));
});
H.cue(0.05, () => { for (const [h, t] of POPS) H.fold(h, true, Math.max(0, t * 0.7 - 0.05)); });
// a flap that comes down toward us and closes flat, with a small overshoot
const flapIn = (h, t, t0, d = 0.45) => { const k = (t - t0) / d; h.group.visible = k > 0; if (k > 0) h.pivot.rotation.x = k >= 2.2 ? 0 : (Math.PI / 2) * Math.exp(-3.2 * k) * Math.cos(k * 3.6); };
const fired = new Set(); H.onRestart(() => fired.clear());
const once = (key, t, t0, fn) => { if (t >= t0 && t < t0 + 1 && !fired.has(key)) { fired.add(key); fn(); } };
const flapSound = (key, t, t0, size = 0.2) => once(key, t, t0, () => H.recordFlap({ size, up: true, key }));
H.onStep((t) => {
  // the address, typed tile by tile
  tiles.forEach((h, i) => flapIn(h, t, 0.75 + i * 0.12, 0.3));
  for (let i = 0; i < 11; i += 3) flapSound('tile' + i, t, 0.8 + i * 0.12, 0.1);
  // the letter
  const on = t >= SEND && t < GATE + 0.05, [x, y, z] = letterAt(t), [x2] = letterAt(t + 0.1), beat = Math.floor(t * 7) % 2, size = 0.95 * clamp((t - SEND) / 0.2) * (1 - 0.6 * sm(GATE - 0.5, GATE, t));
  letters.forEach((h, i) => {
    h.group.visible = on && i === beat; put(h, x, y + Math.sin(t * 5) * 0.14 - 1, z); h.group.rotation.y = azim;
    h.pivot.rotation.z = Math.max(-0.3, Math.min(0.3, (x - x2) * 1.1)) + Math.sin(t * 2.3) * 0.05; h.group.scale.setScalar(Math.max(0.01, size));
  });
  flapSound('send', t, SEND, 0.4);
  // the DNS board: the question, then the answer
  flapIn(asks[0], t, 8.6); flapIn(asks[1], t, ANSWER); flapSound('ask', t, 8.6, 0.35); flapSound('answer', t, ANSWER, 0.45);
  // each router lights as the letter passes
  G.routers.forEach((h, i) => { const d = t - (16.9 + i * 2); setGlow(h, 0.15 + (d > 0 ? 0.5 + 1.6 * Math.exp(-d * 0.8) * (0.6 + 0.4 * Math.sin(d * 18)) : 0)); });
  // the server works: LEDs, gears
  const work = sm(GATE, GATE + 0.6, t);
  G.racks.forEach((h, i) => setGlow(h, 0.35 + work * (0.6 + 0.6 * (Math.sin(t * (9 + i * 2.3) + i * 2) > -0.2 ? 1 : 0))));
  setGlow(G.hall, 0.4 + work * (0.8 + 0.4 * Math.sin(t * 6)));
  G.gears.forEach(([h, R, gx]) => { h.group.visible = t > 2.4; h.pivot.rotation.z = (gx > 0 ? 1 : -1) * (t * 0.5 + Math.max(0, t - GATE) * 2.2) / R; });
  G.clouds.forEach(([h, cx], i) => { h.group.visible = t > 2.4; h.group.position.x = cx + Math.sin(t * 0.25 + i) * 1.2; });
  // the packets: out of the gate, then (after the cut) home, each onto its block
  packets.forEach((h, i) => {
    const out = (t - PACK - i * 0.42) / 2.6, home = (t - (BUILD[i] - 1.15)) / 1.15, side = i % 2 ? 1 : -1;
    h.group.visible = false; h.group.rotation.y = azim;
    if (t < CUTS[3] && out > 0 && out < 1.4) {
      const zz = -45 + 17 * out, xx = roadX(zz) * 0.6 + side * 1.6 * Math.sin(out * 3);
      put(h, xx, 1.2 + 3.6 * sm(0, 0.35, out) + Math.sin(t * 4 + i) * 0.15, zz); h.group.scale.setScalar(0.5 + 0.8 * sm(0, 0.3, out)); h.group.visible = true; h.pivot.rotation.z = Math.sin(t * 5 + i) * 0.14;
    } else if (t >= CUTS[3] && home > 0 && home < 1) {
      const b = BLOCKS[i].box, e = home * home * (3 - 2 * home), p = lerp3([5.5 * side + WEB.x, 5 + i * 0.3, 12 + (i % 3)], [WEB.x + b[0], b[1] + b[3] / 2 - 0.6, WEB.z + 0.5], e);
      put(h, p[0], p[1] + Math.sin(home * Math.PI) * 2, p[2]); h.group.scale.setScalar(1.3 - 0.5 * e); h.group.visible = true; h.pivot.rotation.z = (1 - e) * side * 0.5;
    }
  });
  blocks.forEach((h, i) => { flapIn(h, t, BUILD[i], 0.4); flapSound('block' + i, t, BUILD[i], 0.35); });
  // cheering
  const cheer = t >= DONE - 0.1;
  kidDown.group.visible = !cheer; kidUp.group.visible = cheer;
  if (cheer) kidUp.group.position.y = 0.02 + Math.abs(Math.sin(t * 6)) * 0.35 * Math.exp(-(t - DONE) * 0.25);
  for (const [i, dt, dx, yy] of [[0, 0, -3, 8], [1, 0.4, 3, 9], [2, 0.9, 0, 10], [3, 1.6, -2, 9]]) once('c' + i, t, DONE + dt, () => confetti.spawn([WEB.x + dx, yy, WEB.z + 1.2], { count: 55, speed: [1.6, 2.8], upBoost: 0.8, life: [2.2, 3.4] }));
  const night = sm(37.5, 42, t);
  for (const h of G.lamps) setGlow(h, 0.2 + night * 1.5);
  for (const h of G.houses) setGlow(h, night * 1.5);
});

// ---- the score: a bright electronic piece, 96 bpm (a bar is 2.5 s, three bars a shot), C G Am F ---------------------------------
const BEAT = 60 / 96, BARS = 2.5;
const PROG = ['C', 'G', 'Am', 'F'];
const PAD = { Am: [57, 60, 64, 69], F: [53, 57, 60, 65], C: [55, 60, 64, 67], G: [55, 59, 62, 67] };
const ROOT = { Am: 33, F: 29, C: 36, G: 31 };
const ARPN = { Am: [57, 60, 64, 69, 72, 69, 64, 60], F: [57, 60, 65, 69, 72, 69, 65, 60], C: [55, 60, 64, 67, 72, 67, 64, 60], G: [55, 59, 62, 67, 71, 67, 62, 59] };
const LEAD = [
  [[0, 76, 1.2], [1.5, 74, 0.5], [2, 72, 0.9], [3, 74, 0.9]],
  [[0, 72, 0.7], [0.75, 74, 0.7], [1.5, 76, 1.2], [3, 77, 0.9]],
  [[0, 79, 1.4], [1.5, 76, 0.5], [2, 72, 0.9], [3, 76, 0.9]],
  [[0, 74, 1.4], [1.5, 71, 0.5], [2, 67, 0.9], [3, 71, 0.9]],
];
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const inR = (b, a, z) => b >= a && b <= z;
async function renderTech(sec, sr, from) {
  const start = Math.max(0, from || 0), dur = start + Math.max(0.1, sec);
  const ctx = new OfflineAudioContext(2, Math.ceil(dur * sr), sr);
  const rnd = P2.rng(77);
  const noise = ctx.createBuffer(1, sr * 4, sr); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  // the bus: music (ducked by the kick) + drums -> glue compressor -> master with fades
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 6; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.12;
  const master = ctx.createGain(); comp.connect(master); master.connect(ctx.destination);
  master.gain.setValueAtTime(0.0001, 0); master.gain.linearRampToValueAtTime(0.9, 0.4);
  master.gain.setValueAtTime(0.9, dur - 2.2); master.gain.linearRampToValueAtTime(0.0001, dur);
  const duck = ctx.createGain(); duck.connect(comp);
  const drums = ctx.createGain(); drums.gain.value = 1; drums.connect(comp);
  const rev = ctx.createConvolver(); { const n = Math.floor(sr * 2.4), ir = ctx.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / n, 3.2); } rev.buffer = ir; }
  const revG = ctx.createGain(); revG.gain.value = 0.22; rev.connect(revG); revG.connect(duck);
  const dly = ctx.createDelay(1.0); dly.delayTime.value = BEAT * 0.75; const fb = ctx.createGain(); fb.gain.value = 0.34; const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2600;
  dly.connect(dlp); dlp.connect(fb); fb.connect(dly); const dlyG = ctx.createGain(); dlyG.gain.value = 0.4; dlp.connect(dlyG); dlyG.connect(duck);
  const out = (node, pan = 0, send = 0.3, echo = 0) => { const p = ctx.createStereoPanner(); p.pan.value = pan; node.connect(p); p.connect(duck); if (send) { const s = ctx.createGain(); s.gain.value = send; p.connect(s); s.connect(rev); } if (echo) { const e = ctx.createGain(); e.gain.value = echo; p.connect(e); e.connect(dly); } };
  const osc = (type, f, t0, t1, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); o.detune.value = det; o.start(t0); o.stop(t1); return o; };
  const env = (t0, a, v, d, hold = 0) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + a); if (hold) g.gain.setValueAtTime(v, t0 + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + hold + d); return g; };
  const lp = (f, q = 0.7, type = 'lowpass') => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const nz = (t0, len) => { const s = ctx.createBufferSource(); s.buffer = noise; s.start(t0, rnd() * 1.0, len + 0.05); return s; };
  const ok = (t) => t >= 0 && t < dur - 0.3;
  // instruments
  const kick = (t, v = 1) => { if (!ok(t)) return; const o = osc('sine', 150, t, t + 0.5); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); const g = env(t, 0.002, 0.95 * v, 0.42); o.connect(g); g.connect(drums);
    duck.gain.setValueAtTime(0.32, t); duck.gain.linearRampToValueAtTime(1, t + 0.3); };
  const hat = (t, v = 0.12, open = false) => { if (!ok(t)) return; const s = nz(t, open ? 0.3 : 0.06), f = lp(7500, 0.8, 'highpass'), g = env(t, 0.001, v, open ? 0.26 : 0.045); s.connect(f); f.connect(g); const p = ctx.createStereoPanner(); p.pan.value = 0.25; g.connect(p); p.connect(drums); };
  const clap = (t, v = 0.5) => { if (!ok(t)) return; for (const [dt, k] of [[0, 0.7], [0.012, 0.8], [0.024, 1]]) { const s = nz(t + dt, 0.25), f = lp(1500, 1.2, 'bandpass'), g = env(t + dt, 0.001, v * k, dt === 0.024 ? 0.2 : 0.01); s.connect(f); f.connect(g); g.connect(drums); const r = ctx.createGain(); r.gain.value = 0.25; g.connect(r); r.connect(rev); } };
  const bass = (t, m, len, v = 0.3) => { if (!ok(t)) return; const f = lp(260, 4); f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(220, t + 0.18); const g = env(t, 0.005, v, 0.08, len);
    for (const d of [-7, 7]) osc('sawtooth', hz(m), t, t + len + 0.2, d).connect(f); osc('sine', hz(m - 12), t, t + len + 0.2).connect(g); f.connect(g); out(g, 0, 0); };
  const pad = (t, notes, len, v, cut) => { const f = lp(cut, 0.6); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.5); g.gain.setValueAtTime(v, t + len - 0.3); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.4);
    notes.forEach((m, i) => { for (const d of [-11, 9]) osc('sawtooth', hz(m), t, t + len + 0.5, d + i).connect(f); }); f.connect(g); out(g, 0, 0.6); };
  const pluck = (t, m, v, cut, pan) => { if (!ok(t)) return; const f = lp(cut, 3); f.frequency.setValueAtTime(cut * 2.2, t); f.frequency.exponentialRampToValueAtTime(cut * 0.5, t + 0.16); const g = env(t, 0.002, v, 0.2); osc('square', hz(m), t, t + 0.3).connect(f); osc('sawtooth', hz(m + 12), t, t + 0.3, 5).connect(f); f.connect(g); out(g, pan, 0.2, 0.5); };
  const lead = (t, m, len, v = 0.11) => { if (!ok(t)) return; const f = lp(2400, 1.5); const g = env(t, 0.02, v, 0.35, Math.max(0, len - 0.2)); for (const d of [-9, 0, 9]) { const o = osc('sawtooth', hz(m), t, t + len + 0.6, d); const l = ctx.createOscillator(); l.frequency.value = 5.5; const lg = ctx.createGain(); lg.gain.value = 10; l.connect(lg); lg.connect(o.detune); l.start(t + 0.25); l.stop(t + len + 0.6); o.connect(f); } f.connect(g); out(g, 0, 0.35, 0.35); };
  const bleep = (t, m, v = 0.09) => { if (!ok(t)) return; const g = env(t, 0.002, v, 0.22); const o = osc('square', hz(m), t, t + 0.3); o.frequency.setValueAtTime(hz(m + 12), t + 0.05); const f = lp(3800); o.connect(f); f.connect(g); out(g, 0.15, 0.3, 0.45); };
  const riser = (t, len, v = 0.18) => { const s = nz(t, len), f = lp(300, 2, 'bandpass'); f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(7000, t + len); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + len); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.05);
    s.connect(f); f.connect(g); out(g, 0, 0.4); };
  const impact = (t, v = 0.6) => { if (!ok(t)) return; const o = osc('sine', 90, t, t + 1.6); o.frequency.exponentialRampToValueAtTime(32, t + 1.2); const g = env(t, 0.003, v, 1.4); o.connect(g); g.connect(drums);
    const s = nz(t, 1.9), f = lp(5000, 0.5), gn = env(t, 0.002, v * 0.35, 1.8); s.connect(f); f.connect(gn); gn.connect(rev); gn.connect(drums); };
  // the arrangement, bar by bar (18 bars = 45 s)
  for (let b = 0; b < 18; b++) {
    const t = 0.1 + b * BARS, ch = PROG[b % 4], intro = b < 3, brk = b === 11, happy = b >= 12 && b <= 15, outro = b >= 16;
    pad(t, PAD[ch], BARS, 0.055, intro ? 700 + b * 300 : outro ? 1100 : 1700);
    for (let i = 0; i < 16; i++) if (i % 2 === 0 || !intro) pluck(t + i * BEAT / 4, ARPN[ch][i % 8] + (happy && i >= 8 ? 12 : 0), (intro || outro ? 0.05 : 0.06) * (i % 4 === 0 ? 1.15 : 1), intro ? 900 + b * 300 : happy ? 2800 : 1800, i % 2 ? 0.3 : -0.3);
    if (b >= 1 && b <= 16 && !brk) for (let k = 0; k < 4; k++) if (b >= 3 || k % 2 === 0) kick(t + k * BEAT, b < 3 ? 0.5 : 0.75);
    if (b >= 2 && b <= 16) for (let i = 0; i < 8; i++) hat(t + i * BEAT / 2, i % 2 ? 0.12 : 0.06);
    if ((b >= 6 && b <= 10) || happy) for (const k of [1, 3]) clap(t + k * BEAT, 0.26);
    if (brk) for (let i = 0; i < 16; i++) clap(t + i * BEAT / 4, 0.04 + 0.16 * (i / 15) ** 2);
    if (b >= 3 && b <= 16 && !brk) for (let i = 0; i < 8; i++) bass(t + i * BEAT / 2, ROOT[ch] + 12 + (i % 2 ? 12 : 0), BEAT / 2 - 0.06, 0.18);
    if (happy || (b >= 6 && b <= 8)) for (const [bt, m, len] of LEAD[(b + 2) % 4]) lead(t + bt * BEAT, m, len * BEAT, happy ? 0.085 : 0.055);
  }
  // the film's beats: the address typed, the letter off, the answer, the routers, the gate, every block of the page
  [...'example.com'].forEach((c, i) => bleep(0.8 + i * 0.12, 72 + (i * 5) % 12, 0.04));
  [[SEND, 76], [SEND + 0.1, 81], [ANSWER, 79], [ANSWER + 0.1, 84], [16.9, 72], [18.9, 76], [20.9, 79]].forEach(([tt, m]) => bleep(tt, m, 0.08));
  BUILD.forEach((tt, i) => bleep(tt, [72, 74, 76, 79, 81, 84][i], 0.1));
  riser(13.2, 1.8, 0.08); riser(28.0, 2.0, 0.12); riser(DONE - 1.4, 1.4, 0.1);
  impact(GATE, 0.35); impact(DONE, 0.5);
  const full = await ctx.startRendering();
  if (start <= 0) return full;
  const n0 = Math.min(full.length - 1, Math.round(start * sr)), n = full.length - n0, fadeN = Math.min(n, Math.round(0.02 * sr));
  const res = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: sr });
  for (let c = 0; c < 2; c++) { const d = res.getChannelData(c); d.set(full.getChannelData(c).subarray(n0)); for (let i = 0; i < fadeN; i++) d[i] *= i / fadeN; }
  return res;
}
H.setMusicRenderer((sec, sr, from) => renderTech(sec, sr, from));

H.start();
