'use strict';
{
const $ = i => document.getElementById(i), T = THREE;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('nf_' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('nf_' + k, JSON.stringify(v)) } catch {} } };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) };
const rnd = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v) };

/* ---------- Bühne ---------- */
let scale = 1;
const renderer = new T.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
const VW = 390, VH = 330, scene = new T.Scene(), cam = new T.PerspectiveCamera(47, VW / VH, .5, 2200);
const cast = new T.WebGLRenderer({ canvas: $('cast'), antialias: true, alpha: true });
const fx = $('fx'), g2 = fx.getContext('2d');
let fxS = 1;
function fit() {
  const W = innerWidth, H = innerHeight, wide = W / H > .62;
  scale = wide ? H / 700 : Math.max(W / 390, H / 844);
  const x = (W - 390 * scale) / 2, y = wide ? -70 * scale : Math.min(0, (H - 844 * scale) * .35);
  $('stage').style.transform = `translate(${x}px,${y}px) scale(${scale})`;
  const pr = Math.min(2.4, (devicePixelRatio || 1) * scale);
  renderer.setPixelRatio(pr); renderer.setSize(VW, VH, false);
  cast.setPixelRatio(Math.min(2.2, pr)); cast.setSize(390, 330, false); fxS = Math.min(2, pr); fx.width = 390 * fxS; fx.height = 844 * fxS;
}
addEventListener('resize', fit); fit();

/* ---------- Route ---------- */
const L = 60, VIEW = 13;
const pX = s => 90 * Math.sin(s / 610) + 40 * Math.sin(s / 233 + 1) + 17 * Math.sin(s / 91 + 2);
const dX = s => 90 / 610 * Math.cos(s / 610) + 40 / 233 * Math.cos(s / 233 + 1) + 17 / 91 * Math.cos(s / 91 + 2);
const pY = s => 7 * Math.sin(s / 420) + 3 * Math.sin(s / 170 + .7);
const C = h => { const c = new T.Color(h); return [c.r, c.g, c.b] };
// name, Chunks, Limit, Boden A, Boden B, Fels
const R = [
  ['Tannenwald', 34, 80, '#3f6b4c', '#2f5744', '#5f6a78'],
  ['Alpenpass', 34, 80, '#5d7560', '#7a8377', '#767f9c'],
  ['Mondsee', 32, 100, '#4d7a58', '#5f8a5c', '#6f7890'],
  ['Laternendorf', 26, 50, '#5a7f50', '#4b7048', '#77808a'],
  ['Bergtunnel', 12, 80, '#556', '#556', '#556'],
  ['Große Brücke', 16, 100, '#4b6a62', '#3f5d5a', '#66708a'],
  ['Neonstadt', 32, 50, '#3c4258', '#353a4e', '#444b66'],
  ['Windpark', 28, 100, '#8a9455', '#a59a58', '#7e8070'],
  ['Roter Canyon', 32, 80, '#b0694a', '#9a5740', '#b85f42'],
  ['Palmenküste', 34, 100, '#d8b67e', '#c9a671', '#a89078'],
].map((r, i, a) => ({ i, name: r[0], n: r[1], lim: r[2], a: C(r[3]), b: C(r[4]), r: C(r[5]) }));
let sum = 0; for (const b of R) { b.at = sum; sum += b.n } const LOOP = sum;
const bio = k => { k = ((k % LOOP) + LOOP) % LOOP; return R.findLast(b => b.at <= k) };
const TUN = 4, BRI = 5;
function hgt(b, s, o) {
  const r = Math.abs(o), near = smooth(8, 42, r), n = noise(s / 46, o / 40 + 50), f = noise(s / 150, o / 90 + 9);
  switch (b) {
    case 0: return near * (n * 7 - 1) + smooth(90, 240, r) * 55 * f;
    case 1: return o < 0 ? smooth(8, 30, r) * 16 * (.5 + n) + smooth(20, 190, r) * 130 * (.45 + f) * (.7 + .5 * n) : -near * 9 + smooth(85, 230, r) * 130 * (.3 + f) * (.7 + .5 * n);
    case 2: return o < 0 ? -smooth(9, 22, r) * 9 + smooth(200, 260, r) * 75 * f : near * n * 9 + smooth(60, 240, r) * 60 * f;
    case 3: return near * (n * 1.5) + smooth(90, 240, r) * 50 * f;
    case 4: return smooth(8, 60, r) * 60 * (.5 + n);
    case 5: return -smooth(5, 9, r) * 34 + smooth(210, 260, r) * 90 * f;
    case 6: return 0;
    case 7: return near * (n * 5 - 1) + smooth(50, 240, r) * 26 * f;
    case 8: return smooth(13, 24, r) * 13 * (.4 + n) + smooth(34, 52, r) * 24 * (.3 + f) + smooth(80, 120, r) * 40 * (.3 + n);
    default: return o > 0 ? -smooth(10, 32, r) * 8 : near * n * 6 + smooth(60, 240, r) * 46 * f;
  }
}
const WATER = { 2: [-260, -10, -4.5], 5: [-262, 262, -26], 9: [14, 262, -3.5] };
function height(s, o) {
  const k = Math.floor(s / L), b = bio(k), end = (Math.floor(k / LOOP) * LOOP + b.at + b.n) * L, nx = R[(b.i + 1) % R.length];
  const t = smooth(end - 130, end, s), h = hgt(b.i, s, o); return t > 0 ? lerp(h, hgt(nx.i, s, o), t) : h;
}

/* ---------- Geometrie-Baukasten ---------- */
class Geo {
  constructor(s0) { this.s0 = s0; this.p = []; this.c = []; this.n = [] }
  P(s, o, h) { const d = dX(s), m = Math.hypot(1, d); return [pX(s) + o / m, pY(s) + h, -(s - this.s0) + o * d / m] }
  tri(a, b, c, col) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const m = Math.hypot(x, y, z) || 1; x /= m; y /= m; z /= m;
    this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { this.n.push(x, y, z); this.c.push(col[0], col[1], col[2]) }
  }
  quad(a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col) }
  strip(s1, s2, o1, o2, h, col) { this.quad(this.P(s1, o1, h), this.P(s1, o2, h), this.P(s2, o2, h), this.P(s2, o1, h), col) }
  F(s, o, h) { const d = dX(s), m = Math.hypot(1, d), b = this.P(s, o, h); return (x, y, z) => [b[0] + x / m + z * d / m, b[1] + y, b[2] + x * d / m - z / m] } // x rechts, y hoch, z voraus
  box(f, x, y, z, w, h, d, col, top) {
    const a = f(x - w / 2, y, z - d / 2), b = f(x + w / 2, y, z - d / 2), c = f(x + w / 2, y, z + d / 2), e = f(x - w / 2, y, z + d / 2);
    const A = f(x - w / 2, y + h, z - d / 2), B = f(x + w / 2, y + h, z - d / 2), Cc = f(x + w / 2, y + h, z + d / 2), E = f(x - w / 2, y + h, z + d / 2);
    this.quad(a, b, B, A, col); this.quad(b, c, Cc, B, col); this.quad(e, a, A, E, col); this.quad(A, B, Cc, E, top || col); this.quad(c, e, E, Cc, col);
  }
  cone(f, x, y, z, r, h, n, col, r2 = 0, rot = 0) {
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + rot, b = (i + 1) / n * 6.283 + rot, k = .86 + .28 * ((i * 7 % 5) / 5), cc = [col[0] * k, col[1] * k, col[2] * k];
      const p = f(x + Math.cos(a) * r, y, z + Math.sin(a) * r), q = f(x + Math.cos(b) * r, y, z + Math.sin(b) * r);
      if (r2) this.quad(q, p, f(x + Math.cos(a) * r2, y + h, z + Math.sin(a) * r2), f(x + Math.cos(b) * r2, y + h, z + Math.sin(b) * r2), cc); else this.tri(q, p, f(x, y + h, z), cc);
    }
  }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return g }
}
const mLit = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), mGlow = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.18, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c) })();
const mPts = new T.PointsMaterial({ size: 6, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
const COL = { road: C('#4b5068'), road2: C('#525873'), line: C('#f2f0e6'), rail: C('#aab2c8'), post: C('#eeeeee'), red: C('#ff5a3c'), amb: C('#ffc36b'), warm: C('#ffd48a'), cool: C('#a9d4ff'), trunk: C('#5b4334'), pine: C('#2f6650'), pine2: C('#3f7c5b'), leaf: C('#4f8a52'), rock: C('#7c829c'), water: C('#36608f'), water2: C('#40719f'), fall: C('#cfe6ff'), wall: C('#f0dfc4'), wall2: C('#dba98a'), wall3: C('#b8c4cf'), roof: C('#a04a3c'), roof2: C('#5d5470'), conc: C('#8d93a8'), white: C('#ffffff'), palm: C('#4a8c5a'), cact: C('#4f7d52'), sail: C('#f5ead6'), tun: C('#6c7088') };
const NEON = ['#ff4f9a', '#4fe0ff', '#b06bff', '#ffd24f', '#5dffb0'].map(C);
const rotorGeo = (() => { const g = new T.BufferGeometry(), p = []; for (let i = 0; i < 3; i++) { const a = i * 2.094, c = Math.cos(a), s = Math.sin(a); for (const [x, y] of [[-.9, 2], [.9, 1], [.1, 26]]) p.push(x * c - y * s, x * s + y * c, 0) } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g })();
const mRotor = new T.MeshLambertMaterial({ color: '#eef1ff', side: T.DoubleSide });
const OFF = [-260, -200, -145, -100, -70, -46, -30, -19, -11, -5.2], OFFS = [...OFF, ...OFF.map(x => -x).reverse()];

function tree(g, s, o, r, big) {
  const h = height(s, o), f = g.F(s, o, h), H = (7 + r() * 8) * (big || 1), w = H * .27, c = r() < .5 ? COL.pine : COL.pine2;
  g.cone(f, 0, 0, 0, .35, H * .25, 4, COL.trunk, .3); const ro = r() * 3;
  g.cone(f, 0, H * .15, 0, w, H * .45, 6, c, 0, ro); g.cone(f, 0, H * .38, 0, w * .78, H * .38, 6, c, 0, ro + .4); g.cone(f, 0, H * .6, 0, w * .52, H * .4, 6, c, 0, ro + .8);
}
function oak(g, s, o, r) { const f = g.F(s, o, height(s, o)), R1 = 2.4 + r() * 2; g.cone(f, 0, 0, 0, .45, 4, 5, COL.trunk, .3); g.cone(f, 0, 3, 0, R1 * .55, R1 * .7, 6, COL.leaf, R1); g.cone(f, 0, 3 + R1 * .7, 0, R1, R1 * 1.2, 6, COL.leaf, R1 * .35); }
function rock(g, s, o, r, k, col = COL.rock) { const f = g.F(s, o, height(s, o) - .4); g.cone(f, 0, 0, 0, k, k * (.7 + r() * .8), 5, col, k * .45, r() * 3); g.cone(f, 0, k * .7, 0, k * .6, k * .6, 5, col, 0, r() * 3) }
function house(g, e, pts, s, o, r) {
  const f = g.F(s, o, height(s, o) - .3), w = 7 + r() * 4, h = 4.5 + r() * 3, d = 8 + r() * 3, c = [COL.wall, COL.wall2, COL.wall3][r() * 3 | 0], rc = r() < .6 ? COL.roof : COL.roof2, t = h + 3.6;
  g.box(f, 0, 0, 0, w, h, d, c); const a = w / 2 + .7, b = d / 2 + .7;
  g.quad(f(-a, h, -b), f(-a, h, b), f(0, t, b), f(0, t, -b), rc); g.quad(f(a, h, b), f(a, h, -b), f(0, t, -b), f(0, t, b), rc); g.tri(f(-w / 2, h, -d / 2), f(w / 2, h, -d / 2), f(0, t, -d / 2), c);
  const q = (x, y, ww, hh) => e.quad(f(x, y, -d / 2 - .06), f(x + ww, y, -d / 2 - .06), f(x + ww, y + hh, -d / 2 - .06), f(x, y + hh, -d / 2 - .06), COL.warm);
  for (let y = 1.4; y < h - 1; y += 2.7) { if (r() < .8) q(-w / 2 + 1, y, 1.3, 1.5); if (r() < .8) q(w / 2 - 2.3, y, 1.3, 1.5) }
  const si = -Math.sign(o) * (w / 2 + .06); for (let y = 1.4; y < h - 1; y += 2.7) for (const z of [-d / 4, d / 4]) if (r() < .75) e.quad(f(si, y, z - .7), f(si, y, z + .7), f(si, y + 1.5, z + .7), f(si, y + 1.5, z - .7), COL.warm);
}
function tower(g, e, s, o, r) {
  const f = g.F(s, o, -1), w = 12 + r() * 9, d = 12 + r() * 9, h = 16 + r() * r() * 90 + Math.abs(o) * .18, c = [.16 + r() * .1, .18 + r() * .1, .3 + r() * .12]; g.box(f, 0, 0, 0, w, h, d, c);
  const nx = 4, ny = Math.min(13, h / 4.5 | 0), wc = r() < .6 ? COL.warm : COL.cool, sx = -Math.sign(o) * (w / 2 + .1);
  for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const y = j * h / ny;
    if (r() < .5) { const x = -w / 2 + (i + .25) * w / nx; e.quad(f(x, y, -d / 2 - .1), f(x + w / nx * .5, y, -d / 2 - .1), f(x + w / nx * .5, y + 1.8, -d / 2 - .1), f(x, y + 1.8, -d / 2 - .1), wc) }
    if (r() < .4) { const z = -d / 2 + (i + .25) * d / nx; e.quad(f(sx, y, z), f(sx, y, z + d / nx * .5), f(sx, y + 1.8, z + d / nx * .5), f(sx, y + 1.8, z), wc) } }
  const n = NEON[r() * 5 | 0]; if (r() < .65) { const y = Math.min(h - 2, 5 + r() * 14); e.box(f, 0, y, -d / 2 - .4, w * .7, 1.1, .3, n); e.box(f, sx, y + 4 > h ? h - 8 : y, 0, .4, 7, 1.6, n) }
  if (r() < .5) e.box(f, 0, h, 0, w + .3, .5, d + .3, n);
}
function makeChunk(k) {
  const s0 = k * L, b = bio(k), i = b.i, r = rnd(k * 7919 + 13), g = new Geo(s0), e = new Geo(s0), pp = [], pc = [], grp = new T.Group();
  const pt = (s, o, h, c, m = 1) => { pp.push(...g.P(s, o, h)); pc.push(c[0] * m, c[1] * m, c[2] * m) };
  const kk = ((k % LOOP) + LOOP) % LOOP - b.at, last = kk === b.n - 1, first = kk === 0;
  for (let j = 0; j < 6; j++) {
    const a = s0 + j * 10, z = a + 10; g.strip(a, z, -5.2, 5.2, 0, j % 2 ? COL.road : COL.road2);
    g.strip(a, z, -4.55, -4.4, .03, COL.line); g.strip(a, z, 4.4, 4.55, .03, COL.line); g.strip(a + 1, a + 5.5, -.09, .09, .03, COL.line);
  }
  if (i !== TUN) for (let j = 0; j < 6; j++) { const a = s0 + j * 10, z = a + 10;
    for (let q = 0; q < OFFS.length - 1; q++) { const o1 = OFFS[q], o2 = OFFS[q + 1]; if (o1 === -5.2) continue;
      const H = (s, o) => Math.abs(o) < 6 ? -.06 : height(s, o) - .1, h1 = H(a, o1), h2 = H(a, o2), h3 = H(z, o2), h4 = H(z, o1);
      const st = clamp((Math.abs(h2 - h1) / (o2 - o1) - .35) * 2.2), m = hash(k * 6 + j, q), v = .88 + .24 * hash(q, k * 6 + j), co = [0, 1, 2].map(x => lerp(lerp(b.a[x], b.b[x], m), b.r[x], st) * v);
      const snow = i === 1 && Math.max(h1, h3) > 52; g.quad(g.P(a, o1, h1), g.P(a, o2, h2), g.P(z, o2, h3), g.P(z, o1, h4), snow ? [.85 * v, .9 * v, v] : co) } }
  const wa = WATER[i]; if (wa) for (let j = 0; j < 3; j++) { const a = s0 + j * 20, n = 5; for (let q = 0; q < n; q++) { const o1 = lerp(wa[0], wa[1], q / n), o2 = lerp(wa[0], wa[1], (q + 1) / n); g.strip(a, a + 20, o1, o2, wa[2], (q + j) % 2 ? COL.water : COL.water2) } for (let q = 0; q < 3; q++) pt(a + r() * 20, lerp(wa[0], wa[1], r()), wa[2] + .4, COL.cool, .22) }
  // Leitpfosten, Leitplanken
  if (![TUN, BRI, 6, 3].includes(i)) for (const s of [s0 + 15, s0 + 45]) for (const o of [-6, 6]) { const f = g.F(s, o, -.1); g.box(f, 0, 0, 0, .14, 1, .14, COL.post); e.box(f, 0, .72, -.09, .1, .16, .03, COL.amb); pt(s, o, .7, COL.amb, .07) }
  const rail = o => { for (let j = 0; j < 4; j++) { const a = s0 + j * 15, z = a + 15; g.quad(g.P(a, o, .5), g.P(z, o, .5), g.P(z, o, .85), g.P(a, o, .85), COL.rail); g.box(g.F(a, o, -.1), .1, 0, 0, .12, .8, .12, COL.rail) } };
  if (i === 1 || i === 9) rail(5.6); if (i === 2) rail(-5.6);
  const many = (n, lo, hi, fn) => { for (let j = 0; j < n; j++) { const o = (r() < .5 ? -1 : 1) * lerp(lo, hi, r() ** 1.5); fn(s0 + r() * L, o) } };
  const wet = (s, o) => wa && height(s, o) < wa[2] + .3;
  if (i === 0) { many(44, 11, 120, (s, o) => tree(g, s, o, r)); many(3, 9, 20, (s, o) => rock(g, s, o, r, 1 + r())); many(3, 11, 30, (s, o) => pt(s, o, height(s, o) + 1.5, NEON[3], .12)) }
  if (i === 1) { many(20, 12, 100, (s, o) => { if (o > 0 || r() < .5) tree(g, s, o, r, .8) }); many(5, 9, 24, (s, o) => rock(g, s, o, r, 1 + r() * 2));
    if (k % 4 === 1) { const s = s0 + 30, top = height(s, -62); for (let j = 0; j < 7; j++) { const x = -5 + j * 1.6; for (const [o1, o2] of [[-62, -44], [-44, -28], [-28, -18]]) { const A = height(s + x, o1) + 1.5, B = height(s + x, o2) + 1.2; e.quad(e.P(s + x, o1, A), e.P(s + x + 1.3, o1, A), e.P(s + x + 1.3, o2, B), e.P(s + x, o2, B), j % 2 ? COL.fall : [.55, .74, .95]) } } for (let j = 0; j < 7; j++) pt(s + r() * 10 - 5, -19 - r() * 5, height(s, -20) + 1 + r() * 2, COL.cool, .2) } }
  if (i === 2) { many(18, 12, 110, (s, o) => { if (!wet(s, o)) (r() < .5 ? oak : tree)(g, s, o, r) }); if (k % 2) { const s = s0 + r() * L, o = -35 - r() * 90, f = g.F(s, o, -4.6); g.box(f, 0, 0, 0, 1.8, .9, 5, COL.wall2); g.tri(f(0, 1.2, -2), f(0, 1.2, 2), f(0, 9, .4), COL.sail); g.cone(f, 0, .8, 0, .1, 9, 4, COL.trunk, .1); pt(s, o, -2, COL.warm, .8) }
    if (kk === 15) lighthouse(g, e, pt, s0 + 30, -46, -5.5) }
  if (i === 3) { for (const sd of [-1, 1]) for (const ss of [14, 44]) { if (r() < .9) house(g, e, pt, s0 + ss + r() * 5, sd * (14 + r() * 4), r); if (r() < .7) house(g, e, pt, s0 + ss + r() * 9, sd * (34 + r() * 14), r) } many(7, 22, 90, (s, o) => oak(g, s, o, r)); lamps(g, e, pt, s0, 30, COL.warm);
    if (kk === 12) { const f = g.F(s0 + 30, 27, 0); g.box(f, 0, 0, 0, 7, 18, 7, COL.wall); g.cone(f, 0, 18, 0, 5.4, 13, 4, COL.roof2, 0, .785); e.box(f, -1.3, 13, -3.6, 2.6, 2.6, .1, COL.warm); pt(s0 + 26, 27, 14, COL.warm, .6) } }
  if (i === TUN) {
    const A = (s, t, R1 = 7.4) => g.P(s, Math.cos(t) * R1, Math.sin(t) * R1 * .92 + .05), N = 12;
    for (let j = 0; j < 6; j++) { const a = s0 + j * 10; for (let q = 0; q < N; q++) { const t1 = q / N * Math.PI, t2 = (q + 1) / N * Math.PI, v = (q < 2 || q > 9 ? 1.25 : .9) * (.92 + .16 * hash(q, j + k * 6)); g.quad(A(a, t1), A(a, t2), A(a + 10, t2), A(a + 10, t1), COL.tun.map(x => x * v)) } for (const o of [-7.3, 5.2]) g.strip(a, a + 10, o, o + 2.1, .15, COL.conc) }
    for (const s of [s0 + 10, s0 + 30, s0 + 50]) for (const o of [-2.6, 2.6]) { e.box(e.F(s, o, 6), 0, 0, 0, .5, .15, 5, COL.amb); pt(s, o, 5.9, COL.amb, .5) }
    for (const s of [s0 + 20, s0 + 50]) { e.box(e.F(s, 7, 1), 0, 0, 0, .15, .5, .9, NEON[4]); pt(s, 6.8, 1.2, NEON[4], .1) }
    if (first) { const M = 16; for (let q = 0; q < M; q++) { const t1 = q / M * Math.PI, t2 = (q + 1) / M * Math.PI; let p = A(s0, t1), p2 = A(s0, t2); for (const [R1, c] of [[9.5, COL.conc], [30, COL.rock], [75, COL.rock], [190, COL.rock]]) { const o = t => { const n = R1 > 10 ? .75 + .6 * noise(t * 5 + 3, R1) : 1; return g.P(s0 - (R1 > 10 ? 0 : .1) + (R1 > 40 ? R1 * .25 : 0), Math.cos(t) * R1, Math.sin(t) * R1 * (R1 > 10 ? .62 : .92) * n + .05) }, q1 = o(t1), q2 = o(t2), v = .7 + .4 * hash(q, R1 | 0); g.quad(p, q1, q2, p2, c.map(x => x * v)); p = q1; p2 = q2 } } for (let q = 1; q < 12; q++) pt(s0 - .6, Math.cos(q / 12 * Math.PI) * 8.5, Math.sin(q / 12 * Math.PI) * 7.8, COL.amb, .35) }
  }
  if (i === BRI) { for (let j = 0; j < 6; j++) { const a = s0 + j * 10, z = a + 10; for (const o of [-5.6, 5.6]) { g.quad(g.P(a, o, -1.6), g.P(z, o, -1.6), g.P(z, o, .1), g.P(a, o, .1), COL.conc); g.quad(g.P(a, o, .85), g.P(z, o, .85), g.P(z, o, 1.05), g.P(a, o, 1.05), COL.rail); g.box(g.F(a, o, 0), 0, 0, 0, .14, 1, .14, COL.rail); g.box(g.F(a + 5, o, 0), 0, 0, 0, .14, 1, .14, COL.rail) } }
    if (k % 2 === 0) { const s = s0 + 30, rd = C('#d8553f'); for (const o of [-6.6, 6.6]) { const f = g.F(s, o, 0); g.box(f, 0, -34, 0, 1.5, 72, 2, rd); pt(s, o, 38.6, COL.red, 1); for (let j = 1; j < 6; j++) for (const d of [-1, 1]) { const a = g.P(s, o, 37 - j * 2), q = g.P(s + d * j * 11, o * .87, .6); g.quad(a, [a[0], a[1] + .22, a[2]], [q[0], q[1] + .22, q[2]], q, COL.post); pt(s + d * j * 5.5, o * .94, 19 - j, COL.warm, .14) } } for (const y of [14, 32]) g.box(g.F(s, 0, y), 0, 0, 0, 13.2, 1.5, 1.6, rd) } }
  if (i === 6) { for (const sd of [-1, 1]) { for (const ss of [6, 24, 42]) tower(g, e, s0 + ss + r() * 5, sd * (21 + r() * 5), r); for (const ss of [0, 30]) tower(g, e, s0 + ss + r() * 9, sd * (56 + r() * 40), r); g.strip(s0, s0 + L, sd * 5.2, sd * 10.5, .14, COL.conc); g.strip(s0, s0 + L, sd * 10.5, sd * 60, .02, [.09, .1, .16]) } lamps(g, e, pt, s0, 30, COL.cool) }
  if (i === 7) { for (let j = 0; j < 2; j++) { const sd = r() < .5 ? -1 : 1, o = sd * (34 + r() * 100), s = s0 + 30 * j + r() * 20, h = height(s, o), f = g.F(s, o, h); g.cone(f, 0, 0, 0, 1.3, 46, 7, COL.white, .7); g.box(f, 0, 45, .5, 1.8, 1.8, 4, COL.white); pt(s, o, h + 48, COL.red, .9); const m = new T.Mesh(rotorGeo, mRotor), p = g.P(s, o, h + 46); m.position.set(p[0], p[1], p[2] + 2.4); m.rotation.z = r() * 6; m.userData.spin = 1; grp.add(m) } many(5, 12, 90, (s, o) => oak(g, s, o, r)); many(9, 8, 40, (s, o) => { const f = g.F(s, o, height(s, o)); g.cone(f, 0, 0, 0, 1.3, 1.5, 6, C('#d9bd62'), 1) }) }
  if (i === 8) { many(7, 9, 15, (s, o) => { if (r() < .55) { const f = g.F(s, o, height(s, o)), H = 2.5 + r() * 2; g.cone(f, 0, 0, 0, .4, H, 6, COL.cact, .34); g.box(f, .8, H * .4, 0, 1.2, .5, .5, COL.cact); g.box(f, 1.3, H * .4, 0, .5, H * .4, .5, COL.cact); g.box(f, -.7, H * .55, 0, 1, .45, .45, COL.cact); g.box(f, -1.1, H * .55, 0, .45, H * .3, .45, COL.cact) } else rock(g, s, o, r, 1 + r(), b.r) }); many(3, 30, 90, (s, o) => { const f = g.F(s, o, height(s, o) - 4), w = 6 + r() * 7, h = 14 + r() * 30; g.cone(f, 0, 0, 0, w, h, 7, b.r, w * .7); g.cone(f, 0, h, 0, w * .9, 3, 7, b.a, w * .8) });
    if (kk === 16) { const f = g.F(s0 + 30, 0, 0); for (let q = 0; q < 10; q++) { const a = q / 10 * Math.PI, z = (q + 1) / 10 * Math.PI, P = (t, R1, d) => f(Math.cos(t) * R1, Math.sin(t) * R1 * .9, d); for (const d of [-4, 4]) g.quad(P(a, 12, d), P(z, 12, d), P(z, 19, d), P(a, 19, d), b.r); g.quad(P(a, 12, -4), P(z, 12, -4), P(z, 12, 4), P(a, 12, 4), b.b) } } }
  if (i === 9) { many(13, 8.5, 60, (s, o) => { if (wet(s, o)) return; const f = g.F(s, o, height(s, o)), H = 6 + r() * 4, l = (r() - .5) * 2.4; g.quad(f(-.25, 0, 0), f(.25, 0, 0), f(l + .17, H, 0), f(l - .17, H, 0), COL.trunk); for (let q = 0; q < 7; q++) { const a = q * .9 + r(), c = Math.cos(a), z = Math.sin(a); g.tri(f(l, H, 0), f(l + c * 1.7 - z * .55, H + .7, z * 1.7 + c * .55), f(l + c * 4, H - 1.3, z * 4), COL.palm); g.tri(f(l, H, 0), f(l + c * 4, H - 1.3, z * 4), f(l + c * 1.7 + z * .55, H + .7, z * 1.7 - c * .55), COL.palm) } }); if (kk === 18) lighthouse(g, e, pt, s0 + 30, 40, -4); many(3, 20, 90, (s, o) => { if (wet(s, o)) { const f = g.F(s, o, -3.6); g.box(f, 0, 0, 0, 2, .8, 5, COL.sail); pt(s, o, -1, COL.warm, .5) } }); if (k % 3 === 0) { const s = s0 + 30, f = g.F(s, -15, height(s, -15)); g.box(f, 0, 0, 0, 5, 3, 5, COL.wall2); g.cone(f, 0, 3, 0, 4.5, 2.2, 6, C('#e9a04f')); e.box(f, 1.5, 1.2, -2.6, 1.6, 1.2, .1, COL.warm); for (let q = -3; q < 4; q++) pt(s + q, -11.5, 3.2 - .12 * (9 - q * q) / 3, NEON[(q + 9) % 5], .3) } }
  grp.add(new T.Mesh(g.geo(), mLit)); if (e.p.length) grp.add(new T.Mesh(e.geo(), mGlow));
  if (pp.length) { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); q.setAttribute('color', new T.Float32BufferAttribute(pc, 3)); grp.add(new T.Points(q, mPts)) }
  grp.children.forEach(m => m.frustumCulled = false); scene.add(grp);
  if (kk === 1 && i !== TUN) addSign(s0 + 20, b.name, 'route');
  return grp;
}
function lamps(g, e, pt, s0, step, col) { for (let s = s0 + 5; s < s0 + L; s += step) for (const o of [-6.4, 6.4]) { const f = g.F(s, o, 0), d = -Math.sign(o); g.cone(f, 0, 0, 0, .12, 6.4, 5, COL.roof2, .08); g.box(f, d * .9, 6.3, 0, 2, .12, .14, COL.roof2); e.box(f, d * 1.6, 6.1, 0, .8, .16, .35, col); pt(s, o + d * 1.6, 6, col, .75) } }
function lighthouse(g, e, pt, s, o, h) { const f = g.F(s, o, h); g.cone(f, 0, 0, 0, 9, 4, 8, COL.rock, 6); for (let j = 0; j < 5; j++) g.cone(f, 0, 3.5 + j * 4, 0, 3.1 - j * .25, 4, 9, j % 2 ? COL.red : COL.white, 2.85 - j * .25); e.cone(f, 0, 23.5, 0, 1.5, 2.2, 8, COL.warm, 1.5); g.cone(f, 0, 25.7, 0, 2.3, 2, 8, COL.red); for (let j = 0; j < 3; j++) pt(s, o, h + 24.6, COL.warm, 1) }

/* ---------- Schilder mit Namen ---------- */
const signs = []; let lastSign = 0;
function signTex(kind, a, b) {
  const c = document.createElement('canvas'), gift = kind === 'gift'; c.width = 1024; c.height = gift ? 224 : 448; const x = c.getContext('2d'), w = 1024, h = c.height;
  const bg = { gift: '#b3246b', follow: '#ffd21f', route: '#1a5fb4' }[kind], fg = kind === 'follow' ? '#16130a' : '#fff'; x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 44); x.fill(); x.strokeStyle = fg; x.lineWidth = 12; x.beginPath(); x.roundRect(22, 22, w - 44, h - 44, 32); x.stroke();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const put = (t, y, max) => { let z = max; do { x.font = `700 ${z}px Fredoka,system-ui,sans-serif`; z -= 6 } while (x.measureText(t).width > w - 110 && z > 30); x.fillText(t, w / 2, y) };
  if (gift) { put(a, 118, 130) } else { put(b, 112, 82); put(a, 272, 170) }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const mPole = new T.MeshLambertMaterial({ color: '#8f97ac' }), unit = new T.BoxGeometry(1, 1, 1);
function addSign(s, name, kind, sub) {
  const g = new T.Group(), gift = kind === 'gift', w = gift ? 11 : kind === 'route' ? 6 : 8.4, h = gift ? 2.4 : w * .4375, y = gift ? 6 : 1.3 + h / 2, o = gift ? 0 : kind === 'route' ? 9 : 10.2;
  const tex = signTex(kind, name, sub || { follow: 'Willkommen an Bord', route: 'Nächster Halt' }[kind]), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, fog: true })); m.position.set(0, y, .15); g.add(m);
  for (const x of gift ? [-6.2, 6.2] : [-w / 3, w / 3]) { const p = new T.Mesh(unit, mPole); p.scale.set(.2, y + h / 2, .2); p.position.set(x, (y + h / 2) / 2, 0); g.add(p) } if (gift) { const p = new T.Mesh(unit, mPole); p.scale.set(12.6, .25, .25); p.position.set(0, y + h / 2, 0); g.add(p) }
  const d = dX(s), n = Math.hypot(1, d); g.position.set(pX(s) + o / n, pY(s), 0); g.userData = { s, dz: o * d / n, tex, m }; g.rotation.y = -Math.atan(d) ; scene.add(g); signs.push(g);
}
function nameSign(name, kind, sub) { let s = Math.max(S + 120, lastSign + 48); if (s > S + 560) return; for (let j = 0; j < 20 && bio(Math.floor(s / L)).i === TUN && kind === 'follow'; j++) s += L; lastSign = s; addSign(s, name, kind, sub) }

/* ---------- Himmel ---------- */
const skyU = { top: { value: new T.Color() }, hor: { value: new T.Color() }, aur: { value: 0 }, t: { value: 0 } };
const sky = new T.Mesh(new T.SphereGeometry(1800, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;uniform vec3 top,hor;uniform float aur,t;void main(){float h=max(0.,p.y);vec3 c=mix(hor,top,pow(smoothstep(0.,.55,h),.6));
  float a=atan(p.x,-p.z);float w=.2+.05*sin(a*5.+t*.15)+.03*sin(a*13.-t*.3);float d=h-w;float q=smoothstep(0.,.03,d)*exp(-d*9.)*(.6+.4*sin(a*60.+sin(a*9.+t)*3.));
  c+=aur*q*mix(vec3(.15,1.,.6),vec3(.65,.3,1.),clamp(d*6.,0.,1.));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` })); sky.renderOrder = -10; scene.add(sky);
const stars = (() => { const p = [], r = rnd(5); for (let i = 0; i < 700; i++) { const a = r() * 6.283, y = .06 + r() * .94, q = Math.sqrt(1 - y * y); p.push(Math.cos(a) * q * 1500, y * 1500, Math.sin(a) * q * 1500) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return new T.Points(g, new T.PointsMaterial({ size: 3.4, sizeAttenuation: false, map: dotTex, transparent: true, depthWrite: false, fog: false, color: '#dfe6ff' })) })(); stars.renderOrder = -9; scene.add(stars);
const spr = (col, size, op, add = true) => { const s = new T.Sprite(new T.SpriteMaterial({ map: dotTex, color: col, opacity: op, transparent: true, depthWrite: false, fog: false, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.scale.setScalar(size); s.renderOrder = -8; scene.add(s); return s };
const moonTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff8e0'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#e4d9bd'; for (const [a, b, r] of [[44, 46, 13], [82, 74, 17], [56, 92, 9], [88, 38, 7]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t })();
const halo = spr('#aebcff', 520, .5), moon = spr('#fff', 105, 1, false); moon.material.map = moonTex; const sun = spr('#ffd9a0', 700, 1);
const hills = [[1150, 150, 3, .34], [900, 85, 8, .17]].map(([R1, H, sd, k]) => { const p = [], N = 90, y = i => H * (.25 + .9 * noise((i % N) / 3 + sd * 10, sd) + .25 * hash(i % N, sd)); for (let i = 0; i < N; i++) { const a = i / N * 6.283, b = (i + 1) / N * 6.283, A = [Math.cos(a) * R1, Math.sin(a) * R1], B = [Math.cos(b) * R1, Math.sin(b) * R1]; p.push(A[0], -90, A[1], B[0], -90, B[1], B[0], y(i + 1), B[1], A[0], -90, A[1], B[0], y(i + 1), B[1], A[0], y(i), A[1]) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false, depthWrite: false })); m.userData.k = k; m.renderOrder = -7; scene.add(m); return m });
const hemi = new T.HemisphereLight(), dir = new T.DirectionalLight(), spot = new T.SpotLight('#ffe7bd', 130, 130, .62, .75, 1.05); scene.add(hemi, dir, dir.target, spot, spot.target);
scene.fog = new T.Fog('#334', 60, 720);
// Zeit: 0 Nacht, .3 Morgen, .5 Tag, .8 Abend
const K = (t, ...c) => ({ t, c: c.slice(0, 5).map(x => new T.Color(x)), v: c.slice(5) });
const PAL = [ // top, horizont, nebel, hemi, licht | hemiI, lichtI, Nacht, innen
  K(0, '#0b1338', '#4d4a86', '#35386b', '#8c9cf0', '#a9b9ff', 2.2, 1.7, 1, .96), K(.36, '#0b1338', '#4d4a86', '#35386b', '#8c9cf0', '#a9b9ff', 2.2, 1.7, 1, .96),
  K(.46, '#4a63ad', '#ffb08c', '#c793a0', '#ffd0c8', '#ffb27d', 2.6, 2.8, .45, 1.05), K(.56, '#3c8ce0', '#c4e6f6', '#aed3e4', '#dff1ff', '#fff0d2', 2.9, 3.4, 0, 1.1),
  K(.76, '#3c8ce0', '#c4e6f6', '#aed3e4', '#dff1ff', '#fff0d2', 2.9, 3.4, 0, 1.1), K(.88, '#33307a', '#ff8a6b', '#a9668a', '#e5a9c4', '#ff9a68', 2.4, 2.6, .6, 1.04), K(1, '#0b1338', '#4d4a86', '#35386b', '#8c9cf0', '#a9b9ff', 2.2, 1.7, 1, .96)];
let day = store.get('day', .9), dayGoal = null, night = 1, inner = 1, rainK = 0; const cc = new T.Color(), grey = new T.Color('#59607c');
function sky_(dt) {
  if (dayGoal !== null) { const d = ((dayGoal - day) % 1 + 1) % 1; if (d < .01) dayGoal = null; else day += Math.min(d, dt * .09) } else day += dt / 900; day %= 1;
  let i = PAL.findLastIndex(p => p.t <= day); i = clamp(i, 0, PAL.length - 2); const a = PAL[i], b = PAL[i + 1], t = (day - a.t) / (b.t - a.t), v = a.v.map((x, j) => lerp(x, b.v[j], t)); night = v[2];
  const g = rainK * .45, mix = j => cc.copy(a.c[j]).lerp(b.c[j], t); const dim = lerp(1, .55, night);
  skyU.top.value.copy(mix(0)).lerp(cc.copy(grey).multiplyScalar(lerp(1, .3, night)), g); skyU.hor.value.copy(mix(1)).lerp(cc.copy(grey).multiplyScalar(lerp(1.2, .45, night)), g);
  const f = scene.fog.color.copy(mix(2)).lerp(cc.copy(grey).multiplyScalar(lerp(1.1, .4, night)), g); scene.fog.far = lerp(740, 420, rainK);
  hemi.color.copy(mix(3)); hemi.groundColor.copy(hemi.color).multiplyScalar(.42); hemi.intensity = v[0]; dir.color.copy(mix(4)); dir.intensity = v[1] * (1 - g);
  stars.material.opacity = clamp(night * 1.3 - .3) * (1 - rainK); spot.intensity = 130 * night; mPts.opacity = .25 + .75 * night; mGlow.color.setScalar(.55 + .6 * night); inner = v[3];
  hills.forEach((h, j) => h.material.color.copy(f).lerp(cc.copy(skyU.top.value), j ? .55 : .28));
  moon.material.opacity = clamp(night * 2 - .6) * (1 - rainK * .7); halo.material.opacity = .5 * moon.material.opacity; sun.material.opacity = (1 - night) * (1 - rainK) * .9; dim;
}

/* ---------- Wetter, Feuerwerk, Verkehr ---------- */
let weather = '', weatherT = 0; const WN = 420, wp = new Float32Array(WN * 6), ws = []; for (let i = 0; i < WN; i++) ws.push([Math.random() * 44 - 22, Math.random() * 20 - 4, -Math.random() * 60]);
const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(wp, 3)); const rainM = new T.LineSegments(wg, new T.LineBasicMaterial({ color: '#b9cdf5', transparent: true, opacity: .45, fog: false })); rainM.frustumCulled = false; scene.add(rainM);
const sp = new Float32Array(WN * 3), sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); const snowM = new T.Points(sg, new T.PointsMaterial({ size: .34, map: dotTex, color: '#fff', transparent: true, depthWrite: false, fog: false })); snowM.frustumCulled = false; scene.add(snowM);
const FN = 900, fp = new Float32Array(FN * 3).fill(-9999), fc = new Float32Array(FN * 3), fv = Array.from({ length: FN }, () => ({ l: 0 })), fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('color', new T.BufferAttribute(fc, 3));
const fw = new T.Points(fg, new T.PointsMaterial({ size: 7, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); fw.frustumCulled = false; scene.add(fw); let fi = 0; const shells = [];
function fireworks(n) { for (let i = 0; i < n; i++) shells.push(.2 + i * .42 + Math.random() * .3) }
function burst() { const a = Math.atan(dX(S + 150)) + (Math.random() - .5) * .75, d = 170 + Math.random() * 60, x = cam.position.x + Math.sin(a) * d, y = cam.position.y + 42 + Math.random() * 34, z = -Math.cos(a) * d, c = NEON[Math.random() * 5 | 0], c2 = NEON[Math.random() * 5 | 0]; for (let i = 0; i < 90; i++) { const u = Math.random() * 2 - 1, t = Math.random() * 6.283, q = Math.sqrt(1 - u * u), v = 24 + Math.random() * 5, k = fi++ % FN; Object.assign(fv[k], { x, y, z, vx: q * Math.cos(t) * v, vy: u * v, vz: q * Math.sin(t) * v, l: 1, c: i % 3 ? c : c2 }) } sound.boom() }
function carGeo(col) { const g = new Geo(0), f = (x, y, z) => [x, y, z], c = C(col), d = C('#1a1d2c'); g.box(f, 0, .35, 0, 1.85, .65, 4.3, c); g.box(f, 0, 1, -.2, 1.6, .62, 2.3, d, c); for (const x of [-.85, .85]) for (const z of [-1.35, 1.35]) g.box(f, x, 0, z, .25, .65, .65, d); return g.geo() }
const cars = ['#c94f4f', '#4f7fc9', '#e0b64c'].map((c, i) => { const g = new T.Group(); g.add(new T.Mesh(carGeo(c), mLit)); for (const x of [-.65, .65]) { const l = new T.Sprite(new T.SpriteMaterial({ map: dotTex, color: '#fff1cf', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); l.scale.setScalar(2.6); l.position.set(x, .75, 2.3); g.add(l) } g.userData = { s: 260 + i * 330, v: 17 + i * 3 }; scene.add(g); return g });

/* ---------- Fahrt ---------- */
let S = store.get('s', 20), trip = 0, v = 0, turbo = 0, aurora = 0, auroraT = 0, tm = 0, lat = 0; const chunks = new Map();
function world(dt) {
  tm += dt; const b = bio(Math.floor(S / L)), dx = dX(S); turbo = Math.max(0, turbo - dt); const goal = (turbo ? 165 : b.lim) / 3.6; v += clamp(goal - v, -dt * 7, dt * (turbo ? 13 : 5)); const ds = v * dt / Math.hypot(1, dx); S += ds; trip += v * dt;
  const k0 = Math.floor(S / L) - 1; let made = 0; for (let k = k0; k < k0 + VIEW; k++) if (!chunks.has(k) && (made < 1 || k < k0 + 4)) { chunks.set(k, makeChunk(k)); made++ }
  for (const [k, g] of chunks) { if (k < k0 || k > k0 + VIEW + 1) { g.children.forEach(m => m.geometry !== rotorGeo && m.geometry.dispose()); scene.remove(g); chunks.delete(k); continue } g.position.z = -(k * L - S); for (const m of g.children) if (m.userData.spin) m.rotation.z += dt * 1.1 }
  for (let i = signs.length; i--;) { const g = signs[i], u = g.userData; g.position.z = -(u.s - S) + u.dz; if (u.s < S - 5) { scene.remove(g); u.tex.dispose(); u.m.geometry.dispose(); u.m.material.dispose(); signs.splice(i, 1) } }
  for (const c of cars) { const u = c.userData; u.s -= u.v * dt; if (u.s < S - 15 || u.s > S + 1500) u.s = S + 620 + Math.random() * 600; const d = dX(u.s), n = Math.hypot(1, d), o = -2.3; c.position.set(pX(u.s) + o / n, pY(u.s), -(u.s - S) + o * d / n); c.rotation.y = -Math.atan(d); c.children[1].material.opacity = c.children[2].material.opacity = .3 + .7 * night }
  const m = Math.hypot(1, dx), o = 2.1, bump = Math.sin(tm * 9) * .008 + Math.sin(tm * 5.3) * .012; cam.position.set(pX(S) + o / m, pY(S) + 1.75 + bump * v / 22, o * dx / m);
  const A = S + 34, da = dX(A), ma = Math.hypot(1, da), ax = pX(A) + o / ma, ay = pY(A) + 1.75, az = -34 + o * da / ma; cam.up.set(Math.sin(lat * .03), 1, 0); cam.lookAt(ax, ay + 1.9, az); const turn = Math.atan(dX(S + 30)) - Math.atan(dx); lat = lerp(lat, turn * 6, dt * 2); cam.fov = lerp(cam.fov, turbo ? 60 : 47, dt * 1.5); cam.updateProjectionMatrix();
  spot.position.set(cam.position.x, cam.position.y - .6, cam.position.z - 2); spot.target.position.set(ax, ay - 2.1, az);
  const p = cam.position; sky.position.copy(p); stars.position.copy(p); hills.forEach(h => { h.position.set(p.x, p.y - 12, p.z); h.rotation.y = S * h.userData.k / 2600 }); moon.position.set(p.x + 290, p.y + 560, p.z - 1300); halo.position.copy(moon.position); sun.position.set(p.x - 420, p.y + 190, p.z - 1400); dir.position.set(p.x + (night > .5 ? 60 : -50), p.y + 90, p.z - 20); dir.target.position.copy(p);
  aurora = lerp(aurora, auroraT > 0 ? 1 : 0, dt); auroraT -= dt; skyU.aur.value = aurora * clamp(night * 1.6) * (1 - rainK); skyU.t.value = tm;
  // Wetter
  weatherT -= dt; if (weatherT <= 0) weather = ''; const inT = b.i === TUN; rainK = lerp(rainK, weather ? 1 : 0, dt * .7); rainM.visible = weather === 'regen' && !inT; snowM.visible = weather === 'schnee' && !inT;
  if (weather) for (let i = 0; i < WN; i++) { const w = ws[i], rn = weather === 'regen'; w[2] += (v + 4) * dt; w[1] -= (rn ? 17 : 2.4) * dt; if (!rn) w[0] += Math.sin(tm + i) * dt; if (w[2] > -1 || w[1] < -4) { w[0] = Math.random() * 44 - 22; w[1] = rn ? Math.random() * 20 : Math.random() * 20 - 3; w[2] = -2 - Math.random() * 58 } const c = Math.cos(Math.atan(dx)), s = Math.sin(Math.atan(dx)), x = w[0] * c - w[2] * s, z = w[0] * s + w[2] * c, X = p.x + x, Y = p.y + w[1], Z = p.z + z; if (rn) { wp.set([X, Y, Z, X, Y + .7, Z - v * .02], i * 6) } else sp.set([X, Y, Z], i * 3) } wg.attributes.position.needsUpdate = rainM.visible; sg.attributes.position.needsUpdate = snowM.visible;
  for (let i = shells.length; i--;) if ((shells[i] -= dt) <= 0) { shells.splice(i, 1); burst() }
  let act = false; for (let i = 0; i < FN; i++) { const f = fv[i]; if (f.l <= 0) continue; act = true; f.l -= dt * .55; const dr = 1 - dt * 1.1; f.vx *= dr; f.vy = f.vy * dr - dt * 5; f.vz *= dr; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.l <= 0) f.y = -9999; fp[i * 3] = f.x; fp[i * 3 + 1] = f.y; fp[i * 3 + 2] = f.z; const q = clamp(f.l * 1.6) * 1.4; fc[i * 3] = f.c[0] * q; fc[i * 3 + 1] = f.c[1] * q; fc[i * 3 + 2] = f.c[2] * q } fw.visible = act; if (act) { fg.attributes.position.needsUpdate = true; fg.attributes.color.needsUpdate = true }
  return b;
}

/* ---------- Die zwei aus den Videos + Navi (3D-Knetfiguren) ---------- */
// Einheiten = Pixel der Bühne, Figuren schauen nach +z (zur Kamera), Grundhaltung: weggedreht
const cs = new T.Scene(), cc2 = new T.OrthographicCamera(0, 390, -200, -530, 1, 900); cc2.position.z = 450;
const cHemi = new T.HemisphereLight('#aab4ff', '#8a6f86', 1.9), cKey = new T.DirectionalLight('#ffe2c0', 2.1), cRim = new T.DirectionalLight('#9db4ff', 2.2); cKey.position.set(-120, 160, 260); cRim.position.set(160, 220, -120); cs.add(cHemi, cKey, cRim);
const clay = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 });
function merge(list) { const P = [], N = [], Cc = [], v = new T.Vector3(); for (const [geo, col, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0] of list) { const g = geo.toNonIndexed(); g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz))); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); const c = typeof col === 'function' ? col(v.fromBufferAttribute(p, i)) : col; Cc.push(c[0], c[1], c[2]) } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); return new T.Mesh(g, clay) }
const ball = new T.SphereGeometry(1, 28, 20), blob = new T.SphereGeometry(1, 12, 9), mesh = (g, c, x, y, z, s) => { const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: .45 })); m.position.set(x, y, z); if (s) m.scale.set(...s); return m };
function limb(a, b, r, mat) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), m = new T.Mesh(new T.CapsuleGeometry(r, d.length(), 6, 14), mat); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m }
function knit(col) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 64, 64); x.lineCap = 'round'; for (let j = -1; j < 5; j++) for (let i = 0; i < 4; i++) for (const [st, o, w] of [['rgba(90,20,0,.26)', 2.5, 7], ['rgba(255,255,255,.22)', 0, 4]]) { x.strokeStyle = st; x.lineWidth = w; x.beginPath(); x.moveTo(i * 16 + 1, j * 16 + o); x.lineTo(i * 16 + 8, j * 16 + 9 + o); x.lineTo(i * 16 + 15, j * 16 + o); x.stroke() } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(7, 5); return new T.MeshStandardMaterial({ map: t, roughness: .9 }) }
function person(o) {
  const all = new T.Group(), head = new T.Group(), R1 = 38, skin = C(o.skin), hair = C(o.hair), hair2 = hair.map(x => x * .72), beard = skin.map((x, i) => x * [.6, .5, .48][i]), L1 = [];
  L1.push([ball, p => o.beard && p.y < -13 && p.z > -8 ? beard : skin, 0, 0, 0, 36, 43, 34], [blob, skin, 0, -46, 0, 13, 16, 13]);
  for (const s of [-1, 1]) { L1.push([blob, skin, s * 36, -2, -2, 6, 9.5, 5]); if (o.long) L1.push([blob, C('#ffc61a'), s * 38, -15, 3, 4]) }
  L1.push([ball, C(o.nose), 0, -5, 36, 8.5, 9, 8.5]);
  for (const s of [-1, 1]) L1.push([ball, C('#ffffff'), s * 14, 9, 25, 11.5, 12, 11.5]);
  // Haare: dicke Knetsträhnen vom Scheitel nach außen
  const n = 18; L1.push([ball, hair2, 0, 11, -4, 37, 36, 34]); for (let i = 0; i < n; i++) { const a = i / n * 6.283, z = Math.sin(a), front = z > .25, c = i % 2 ? hair : hair.map(x => x * .86), dn = front ? 21 : o.long ? 12 : -3; L1.push([blob, c, Math.cos(a) * 31, front ? 27 : dn + 8, z * 29 - 1, 8.5, front ? 11 : 31, 8.5, z * .3, 0, -Math.cos(a) * .3]); L1.push([blob, c, Math.cos(a) * 15, 41, z * 14 - 1, 19, 9, 7.5, 0, -a, -.42]) }
  if (!o.long) for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) / 9 * Math.PI; L1.push([blob, i % 2 ? hair : hair.map(x => x * .86), Math.cos(a) * 29, -14, Math.sin(a) * 27, 7.5, 17, 7.5]) }
  if (o.long) for (let i = 0; i < 15; i++) { const a = Math.PI * .93 + i / 14 * Math.PI * 1.14, c = [hair, hair2, hair.map(x => x * 1.12)][i % 3]; L1.push([blob, c, Math.cos(a) * 34, -27 - (i % 3) * 3, Math.sin(a) * 31, 8.5, 45, 8.5]) }
  head.add(merge(L1)); const iris = [], lids = [], brows = [];
  for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * 14, 9, 25); g.add(mesh(ball, o.eye, 0, 0, 8.2, [6.4, 6.4, 3.6]), mesh(ball, '#140c10', 0, 0, 10.2, [3.5, 3.5, 2.2]), mesh(blob, '#ffffff', 2, 2.2, 11.6, [1.3, 1.3, 1])); head.add(g); iris.push(g);
    const lid = new T.Mesh(new T.SphereGeometry(1, 20, 10, 0, 6.283, 0, 1.571), new T.MeshStandardMaterial({ color: o.lid, roughness: .6 })); lid.position.set(s * 14, 9, 25); lid.scale.set(12.6, 13, 13.4); head.add(lid); lids.push(lid);
    const b = new T.Mesh(new T.CapsuleGeometry(2.1, 13, 4, 8), new T.MeshStandardMaterial({ color: o.brow, roughness: .7 })); b.position.set(s * 14, 23.500, 34); b.rotation.z = 1.571 + s * o.frown; head.add(b); brows.push(b) }
  const smile = new T.Mesh(new T.TorusGeometry(11, 1.5, 7, 20, 1.9), new T.MeshStandardMaterial({ color: '#d8403f', roughness: .4 })); smile.rotation.z = -2.52; smile.position.set(0, -12, 30); smile.rotation.x = .1; head.add(smile);
  const mouth = mesh(ball, '#7c1620', 0, -21, 30, [8, 5, 3]); head.add(mouth); const tongue = mesh(ball, '#f07f86', 0, -23.5, 31.2, [4.500, 2.200, 2.500]); head.add(tongue);
  head.rotation.order = 'YXZ'; const wool = knit(o.wool), body = new T.Group(); body.add(new T.Mesh(new T.LatheGeometry([[0, 0], [17, 0], [19, -8], [19, -14], [32, -24], [42, -42], [48, -75], [52, -150], [0, -152]].map(p => new T.Vector2(...p)), 32), wool)); const col = new T.Mesh(new T.TorusGeometry(15.5, 6, 10, 28), wool); col.rotation.x = 1.571; col.position.y = -4; body.add(col); body.position.y = -42; all.add(body, head); all.position.set(o.x, o.y, 0); cs.add(all); head.scale.setScalar(.98);
  return { all, head, iris, lids, brows, smile, mouth, tongue, wool, o, yaw: Math.PI, goal: Math.PI, blink: 2, talk: 0, look: 0, skinM: new T.MeshStandardMaterial({ color: o.skin, roughness: .6 }) };
}
const HE = person({ x: 60, y: -322, skin: '#e0a07a', nose: '#ee8f60', hair: '#6a3e26', brow: '#3c2213', eye: '#5d8a45', lid: '#c98a66', wool: '#ffb321', beard: true, frown: .1 }), SHE = person({ x: 330, y: -322, skin: '#f0b595', nose: '#f79a70', hair: '#8a3f24', brow: '#5c2713', eye: '#3f6f9e', lid: '#dd9c7c', wool: '#ff5c8d', long: true, frown: -.02 });
// Arme: er lenkt, sie winkt
const hand = (p, x, y, z) => { const g = new T.Group(); g.add(new T.Mesh(ball, p.skinM)); g.children[0].scale.set(10, 11, 9); for (let i = -1; i < 2; i++) { const f = new T.Mesh(blob, p.skinM); f.scale.set(3.4, 7, 3.6); f.position.set(i * 5.5, 10, 0); f.rotation.z = -i * .25; g.add(f) } const th = new T.Mesh(blob, p.skinM); th.scale.set(3.4, 6.5, 3.6); th.position.set(-10, 1, 0); th.rotation.z = 1; g.add(th); g.position.set(x, y, z); return g };
HE.all.add(limb([34, -82, 30], [47, -62, 45], 11, HE.wool)); const grip = mesh(ball, HE.o.skin, 53, -50, 52, [11, 10, 10]); HE.all.add(grip);
const armS = new T.Group(); armS.position.set(-34, -84, 45); armS.add(limb([0, 0, 0], [-22, 42, 0], 11, SHE.wool), hand(SHE, -25, 64, 0)); SHE.all.add(armS);
// Navi: Handy mit Gesicht auf dem Armaturenbrett
const NAVI = (() => { const g = new T.Group(), sh = (w, h, r) => { const s = new T.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s }; const box = new T.Mesh(new T.ExtrudeGeometry(sh(18, 31, 5), { depth: 6, bevelSize: 1.2, bevelThickness: 1.2, bevelSegments: 3 }), new T.MeshStandardMaterial({ color: '#1b1c22', roughness: .35 })); box.position.z = -7; g.add(box); const scr = new T.Mesh(new T.ShapeGeometry(sh(15.5, 28, 3.5)), new T.MeshBasicMaterial({ color: '#62b8ee' })); scr.position.z = 1.3; g.add(scr); g.add(mesh(new T.BoxGeometry(11, 2.6, 1), '#1b1c22', 0, 25, 1.5)); const bat = new T.Mesh(new T.PlaneGeometry(6.5, 3.2), new T.MeshBasicMaterial({ color: '#ffffff' })); bat.position.set(10, 19.5, 1.5); const low = new T.Mesh(new T.PlaneGeometry(1.6, 2.4), new T.MeshBasicMaterial({ color: '#e62d2d' })); low.position.set(7.9, 19.5, 1.7); g.add(bat, low);
  const ir = [], br = []; for (const s of [-1, 1]) { g.add(mesh(ball, '#ffffff', s * 7, 5, 2, [6, 6.3, 4.5])); const i = new T.Group(); i.position.set(s * 7, 4, 5); i.add(mesh(ball, '#56508f', 0, 0, 0, [3.6, 3.6, 2.2]), mesh(ball, '#120c18', 0, 0, 1.4, [2, 2, 1.4]), mesh(blob, '#fff', 1, 1.2, 2.5, [.8, .8, .6])); g.add(i); ir.push(i); const b = new T.Mesh(new T.CapsuleGeometry(1.4, 8, 4, 8), new T.MeshStandardMaterial({ color: '#3a2016' })); b.position.set(s * 7, 12.5, 6); g.add(b); br.push(b) }
  const mo = new T.Mesh(new T.TorusGeometry(5.5, 1, 6, 16, 2), new T.MeshStandardMaterial({ color: '#d8403f' })); g.add(mo); const arms = []; for (const s of [-1, 1]) { const a = new T.Group(); a.position.set(s * 19, -4, -2); const m = new T.MeshStandardMaterial({ color: '#15161b', roughness: .4 }); a.add(limb([0, 0, 0], [s * 8, -9, 2], 2, m), limb([s * 8, -9, 2], [s * 5, -20, 6], 2, m), mesh(ball, '#fffaf2', s * 5, -23, 7, [4.8, 4, 4.500])); g.add(a); arms.push(a) } g.position.set(226, -354, 60); g.scale.setScalar(1.02); cs.add(g); return { g, ir, br, mo, arms, joy: 0, talk: 0 } })();
const NL = ['Bitte wenden.', 'Ich sagte LINKS!', 'Akku 2 %. Danke auch.', 'Falsch. Wieder mal.', 'Ich rede nicht mehr.', 'Route? Mir egal.', 'Frag doch die Karte!'], NE = ['Augen auf die Straße!', 'GUCK NACH VORN!', 'Der fährt ja blind!'];
let wave = 0, perk = 0, naviT = 9, chat = 6, castF = 0, turnHe = 0, turnShe = 0;
const naviSay = (t, ms) => { bubble('b3', t, ms); NAVI.talk = 1.6 };
function greet(big) { turnShe = big ? 3.4 : 2.6; wave = big ? 3 : 2.4; if (big) { turnHe = 2.2; NAVI.joy = 3.4; setTimeout(() => naviSay(NE[Math.random() * 3 | 0], 2200), 1500) } SHE.talk = 1.4; if (big) HE.talk = 1.2 }
function castMove(dt) {
  const t = tm; wave = Math.max(0, wave - dt); perk = Math.max(0, perk - dt); turnHe -= dt; turnShe -= dt; chat -= dt; naviT -= dt; NAVI.joy -= dt; NAVI.talk -= dt;
  if (chat < -2.4) chat = 9 + Math.random() * 8; if (naviT < 0) { naviT = 22 + Math.random() * 16; if (!cur) naviSay(NL[Math.random() * NL.length | 0], 2800) }
  HE.goal = turnHe > 0 ? .35 : chat < 0 ? Math.PI * .6 : Math.PI + clamp(lat * .35, -.3, .3); SHE.goal = turnShe > 0 ? -.3 : chat < 0 ? -Math.PI * .58 : -Math.PI + clamp(lat * .35, -.3, .3); if (SHE.yaw > 0) SHE.yaw -= 6.2832;
  const le = clamp(-lat * 2.4, -5, 5); for (const p of [HE, SHE]) { const s = p === HE ? 1 : -1; p.yaw += (p.goal - p.yaw) * Math.min(1, dt * 7); p.head.rotation.y = p.yaw; p.talk -= dt; const tk = p.talk > 0 || (chat < 0 && (Math.floor(t * .8) % 2 === 0) === (p === HE)) ? Math.abs(Math.sin(t * 13)) : 0; p.head.rotation.z = Math.sin(t * 1.1 + s) * .03 - le * .012 + (perk > 0 ? Math.sin(t * 14) * .09 * Math.min(1, perk) : 0); p.head.rotation.x = Math.sin(t * 1.7 + s) * .025 + tk * .05; p.head.position.y = Math.sin(t * 2.1 + s) * .8 + Math.sin(t * 7) * .25 + (perk > 0 ? Math.abs(Math.sin(t * 9)) * 4 * Math.min(1, perk) : 0); p.all.position.x = p.o.x + le * .5;
    p.blink -= dt; if (p.blink < -.13) p.blink = 1.6 + Math.random() * 3.5; const base = p === HE ? (turnHe > 0 ? -.55 : -.12) : -.72; for (const l of p.lids) l.rotation.x = p.blink < 0 ? 1.25 : base; p.smile.visible = tk < .25; p.mouth.visible = p.tongue.visible = !p.smile.visible; p.mouth.scale.y = 2 + tk * 5; for (const i of p.iris) i.rotation.y = Math.sin(t * .7 + s) * .22; p.brows.forEach((b, i) => b.position.y = 23.5 + ((p === HE ? turnHe : turnShe) > 0 ? 3.5 : 0)) }
  const wv = smooth(0, .4, wave); armS.position.y = -84 - (1 - wv) * 90; armS.rotation.z = wv * Math.sin(t * 11) * .28; armS.visible = wv > .01; grip.position.y = -50 + clamp(lat * 5, -5, 5);
  const joy = NAVI.joy > 0, nv = NAVI.talk > 0 ? Math.sin(t * 15) * .06 : 0; NAVI.br.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = 1.571 + s * (joy ? -.15 : .45); b.position.y = joy ? 15 : 12.5 }); NAVI.mo.rotation.z = joy ? -2.57 : .57; NAVI.mo.position.set(0, joy ? -5 : -14, 2.2); NAVI.mo.scale.y = NAVI.talk > 0 ? .6 + Math.abs(Math.sin(t * 13)) * .8 : 1; for (const i of NAVI.ir) i.position.x = (i === NAVI.ir[0] ? -7 : 7) + Math.sin(t * .55) * 1.8; NAVI.g.rotation.z = nv + clamp(-lat * .05, -.08, .08); NAVI.g.rotation.y = Math.sin(t * .55) * .2 - .12; NAVI.g.position.y = -354 + (joy ? Math.abs(Math.sin(t * 10)) * 5 : 0); NAVI.arms.forEach((a, i) => a.rotation.z = joy ? (i ? 1 : -1) * (2.1 + Math.sin(t * 12) * .3) : 0);
  const k = lerp(1, 1.35, 1 - night), sw = +el.sweep.style.opacity || 0; cHemi.intensity = 2.5 * k; cKey.intensity = 2.3 * k + sw * 4; if (++castF & 1) cast.render(cs, cc2);
}

/* ---------- Innenraum ---------- */
let blinkT = 3, lastInner = 0, tick = 0, wip = 0; const el = Object.fromEntries(['wheel', 'charm', 'w1', 'w2', 'eyes', 'sweep', 'kmh', 'lim', 'clk'].map(i => [i, $(i)]));
function cabin(dt, b) {
  castMove(dt); const t = tm; el.wheel.style.transform = `rotate(${clamp(lat * 30, -34, 34) + Math.sin(t) * 1.5}deg)`; el.charm.style.transform = `rotate(${clamp(-lat * 16, -24, 24) + Math.sin(t * 2.6) * 4}deg)`;
  const wr = weather && b.i !== TUN; wip = wr || wip % 1 > .02 ? wip + dt * .75 : 0; const a = (1 - Math.cos((wip % 1) * 6.283)) / 2 * 104; el.w1.style.transform = el.w2.style.transform = `rotate(${a}deg)`;
  blinkT -= dt; el.eyes.style.opacity = 1; if (blinkT < 0) { const y = blinkT > -.14; el.eyes.querySelectorAll('circle').forEach(x => x.style.visibility = y ? 'hidden' : ''); if (!y) blinkT = 2 + Math.random() * 4 }
  let sw = 0; if (night > .2 || b.i === TUN) { if (b.i === TUN) sw = Math.max(0, Math.cos((S - 10) / 20 * 6.283)) ** 3 * .5; else if (b.i === 6 || b.i === 3) sw = Math.max(0, Math.cos((S - 5) / 30 * 6.283)) ** 4 * .32 * night } el.sweep.style.opacity = sw.toFixed(2); el.sweep.style.transform = `translateY(${((S / 20 % 1) * 60 - 30).toFixed(0)}px)`;
  tick -= dt; if (tick <= 0) { tick = .25; el.kmh.textContent = Math.round(v * 3.6); el.lim.textContent = b.lim; const d = new Date(); el.clk.textContent = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); if (Math.abs(inner - lastInner) > .02) { lastInner = inner; for (const x of $('car').querySelectorAll(':scope>svg')) x.style.filter = Math.abs(inner - 1) < .045 ? '' : `brightness(${inner.toFixed(2)})` } $('foot') && foot() }
}

/* ---------- Herzen, Sterne, Tropfen ---------- */
const parts = [], drops = []; let dirty = false;
function spark(n, heart) { for (let i = 0; i < n && parts.length < 130; i++) parts.push({ x: 20 + Math.random() * 350, y: 560 - Math.random() * 130, vx: (Math.random() - .5) * 26, vy: -45 - Math.random() * 85, l: 1, r: (heart ? 5 : 3) + Math.random() * 6, h: heart, c: heart ? ['#ff6f91', '#ff9db1', '#ffc861'][i % 3] : ['#ffe7a6', '#b9c6ff', '#fff'][i % 3], a: Math.random() * .6 - .3 }) }
function fx2(dt) {
  const wet = weather === 'regen' && bio(Math.floor(S / L)).i !== TUN; if (!parts.length && !drops.length && !wet) { if (dirty) { g2.clearRect(0, 0, fx.width, fx.height); dirty = false } return } dirty = true;
  g2.setTransform(fxS, 0, 0, fxS, 0, 0); g2.clearRect(0, 0, 390, 844);
  if (wet && drops.length < 90) for (let i = 0; i < 2; i++) drops.push({ x: 35 + Math.random() * 320, y: 130 + Math.random() * 235, r: 1 + Math.random() * 2.2, l: 1 }); const ph = wip % 1;
  if (drops.length) { g2.fillStyle = 'rgba(205,222,255,.5)'; for (let i = drops.length; i--;) { const d = drops[i]; d.l -= dt * .35; d.y += dt * d.r * 5; if (d.l <= 0 || d.y > 378 || (d.y > 285 && ph > .2 && ph < .5 && Math.random() < .2)) { drops.splice(i, 1); continue } if (d.x < 112 && d.y > 250 || d.x > 290 && d.y > 215) continue; g2.beginPath(); g2.ellipse(d.x, d.y, d.r * .8, d.r, 0, 0, 7); g2.fill() } }
  for (let i = parts.length; i--;) { const p = parts[i]; p.l -= dt * .5; if (p.l <= 0) { parts.splice(i, 1); continue } p.x += (p.vx + Math.sin(tm * 3 + i) * 12) * dt; p.y += p.vy * dt; g2.save(); g2.globalAlpha = clamp(p.l * 2); g2.translate(p.x, p.y); g2.rotate(p.a); g2.fillStyle = p.c; const r = p.r; g2.beginPath(); if (p.h) { g2.moveTo(0, r); g2.bezierCurveTo(-r * 2, -r * .4, -r * .8, -r * 1.5, 0, -r * .5); g2.bezierCurveTo(r * .8, -r * 1.5, r * 2, -r * .4, 0, r) } else { g2.moveTo(0, -r * 1.3); g2.quadraticCurveTo(0, 0, r * 1.3, 0); g2.quadraticCurveTo(0, 0, 0, r * 1.3); g2.quadraticCurveTo(0, 0, -r * 1.3, 0); g2.quadraticCurveTo(0, 0, 0, -r * 1.3) } g2.fill(); g2.restore() }
}

/* ---------- Ton ---------- */
const sound = { ctx: null, on: true, music: true,
  start() { try { this.on = $('snd').checked; this.music = $('mus').checked; if (!this.ctx) { const A = this.ctx = new (window.AudioContext || webkitAudioContext)(); this.out = A.createGain(); this.out.connect(A.destination); const n = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = n.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5 } this.nb = n; const s = A.createBufferSource(); s.buffer = n; s.loop = true; this.lp = A.createBiquadFilter(); this.lp.type = 'lowpass'; this.ng = A.createGain(); this.ng.gain.value = .12; s.connect(this.lp).connect(this.ng).connect(this.out); s.start(); this.next = A.currentTime + .3; this.bar = 0 } this.ctx.resume(); this.out.gain.value = this.on ? 1 : 0 } catch {} },
  tone(f, t, d, vol, type = 'triangle') { const A = this.ctx; if (!A) return; const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + .05) },
  chime(n = 3) { if (this.ctx) [659, 784, 988, 1319, 1568].slice(0, n).forEach((f, i) => this.tone(f, this.ctx.currentTime + i * .09, .7, .13, 'sine')) }, horn() { if (this.ctx) for (const d of [0, .24]) for (const f of [392, 494]) this.tone(f, this.ctx.currentTime + d, .2, .07, 'sawtooth') },
  boom() { const A = this.ctx; if (!A) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = this.nb; g.gain.setValueAtTime(.3, A.currentTime); g.gain.exponentialRampToValueAtTime(.001, A.currentTime + .8); s.connect(g).connect(this.out); s.start(); s.stop(A.currentTime + .9) },
  tick() { const A = this.ctx; if (!A) return; this.lp.frequency.value = 180 + v * 11; if (A.currentTime > this.next + 2) this.next = A.currentTime; if (A.currentTime < this.next - .3) return; const t = this.next, ch = [[174.6, 220, 261.6, 329.6], [164.8, 196, 246.9, 293.7], [146.8, 174.6, 220, 261.6], [130.8, 164.8, 196, 246.9]][this.bar % 4]; if (this.music && this.on) { ch.forEach((f, i) => this.tone(f, t + i * .03, 2.8, .035)); this.tone(ch[0] / 2, t, 1.1, .09, 'sine'); this.tone(ch[0] / 2, t + 1.5, .9, .07, 'sine'); for (let i = 0; i < 4; i++) if (Math.random() < .6) this.tone(ch[Math.random() * 4 | 0] * 2, t + i * .75 + .375, .9, .03, 'sine') } this.next += 3; this.bar++ } };
const say = t => { if (!$('tts').checked || !window.speechSynthesis || speechSynthesis.pending) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; speechSynthesis.speak(u) };

/* ---------- Ereignisse ---------- */
const stat = { likes: 0, follows: 0, gifts: 0 }, top = new Map(), q = []; let cur = null, curT = 0, idle = 0, nextTurbo = 200; const TURBO = 200;
const nf = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' Mio' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.', ',') + 'k' : String(n);
const km = m => (m / 1000).toFixed(1).replace('.', ',') + ' km';
function clean(n) { n = String(n || 'Jemand').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, 22) || 'Jemand'; const l = n.toLowerCase(); return $('bad').value.toLowerCase().split(',').some(w => w.trim() && l.includes(w.trim())) ? 'Mitfahrer' : n }
const foot = () => { $('fL').textContent = nf(stat.likes); $('fF').textContent = nf(stat.follows); $('fG').textContent = nf(stat.gifts) };
const score = (n, p) => top.set(n, (top.get(n) || 0) + p);
function bubble(id, t, ms = 3200) { const b = $(id); b.textContent = t; b.classList.add('on'); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove('on'), ms) }
const SH = []; function shelf(pic) { const i = SH.length % 5, x = 130 + i * 16, NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'), c = ['#ff6f91', '#7fe7c4', '#ffc861', '#a78bff', '#6fc3ff'][Math.random() * 5 | 0]; g.innerHTML = pic % 2 ? `<path d="M${x} 387v-12" stroke="#3f9a5c" stroke-width="2"/><circle cx="${x}" cy="372" r="6" fill="${c}"/><circle cx="${x}" cy="372" r="2.500" fill="#fff" opacity=".6"/>` : `<rect x="${x - 6}" y="374" width="12" height="13" rx="2" fill="${c}"/><path d="M${x} 374v13M${x - 6} 380h14" stroke="#fff" stroke-width="2"/><path d="M${x} 374c-7-1-6-6-2-5 2 1 2 5 2 5s0-4 2-5c4-1 5 4-2 5z" fill="#fff"/>`; if (SH[i]) SH[i].remove(); SH[i] = g; if (SH.length > 5) SH.length = 5; $('shelf').append(g); shelfN++ } let shelfN = 0;
function shelfAdd() { const i = shelfN % 5, old = SH[i]; SH.length = Math.max(SH.length, i); if (old) { old.remove() } const keep = SH.slice(); SH.length = i; shelf(shelfN); const made = SH[i]; for (let j = 0; j < keep.length; j++) if (j !== i) SH[j] = keep[j]; SH[i] = made }
function push(e) { // gleiche Person + Art zusammenfassen
  const same = x => x && x.type === e.type && x.name === e.name && x.gift === e.gift; if (same(cur)) { cur.n = e.type === 'gift' ? e.n : cur.n + e.n; curT = cur.dur; show(cur, true); return } const o = q.find(same); if (o) { o.n = e.type === 'gift' ? e.n : o.n + e.n; return }
  const pr = { gift: 4, follow: 3, share: 2, chat: 1, like: 0 }[e.type]; e.pr = pr; if (q.length > 25 && pr < 3) return; const i = q.findIndex(x => x.pr < pr); i < 0 ? q.push(e) : q.splice(i, 0, e);
}
const ON = {
  like(name, n, pic) { stat.likes += n; score(name, n); spark(clamp(3 + n / 2, 4, 22), true); push({ type: 'like', name, n, pic }); while (stat.likes >= nextTurbo) { nextTurbo += TURBO; turbo = Math.min(20, turbo + 8); bubble('b1', 'Turbo!'); sound.chime(5); perk = 1 } },
  follow(name, pic) { stat.follows++; score(name, 50); nameSign(name, 'follow'); spark(16); push({ type: 'follow', name, n: 1, pic }); sound.chime(3) },
  gift(name, gift, n, coins, pic, add = n) { stat.gifts += add; score(name, add * (coins || 1) * 10); const val = add * (coins || 1); if (add && shelfN < 999) for (let i = 0; i < Math.min(add, 3); i++) shelfAdd(); fireworks(clamp(1 + Math.log2(val + 1), 2, 10) | 0); spark(26); nameSignGift(name); push({ type: 'gift', name, gift, n, pic }); sound.chime(5); if (val >= 20) sound.horn(); if (val >= 100) { auroraT = 60; turbo = Math.min(20, turbo + 10) } },
  share(name, pic) { score(name, 20); push({ type: 'share', name, n: 1, pic }); auroraT = Math.max(auroraT, 25); spark(10) },
  chat(name, text, pic) { const c = String(text || '').toLowerCase(); let w; if (/schnee|snow/.test(c)) { weather = 'schnee'; weatherT = 70; w = 'bringt Schnee' } else if (/regen|rain/.test(c)) { weather = 'regen'; weatherT = 70; w = 'lässt es regnen' } else if (/sonne|\btag\b/.test(c)) { weatherT = 0; dayGoal = .58; w = 'macht es hell' } else if (/nacht/.test(c)) { dayGoal = .04; w = 'macht es Nacht' } else if (/hup(e|en)\b|honk/.test(c)) { sound.horn(); perk = .8; bubble('b1', 'Tuuut!'); w = 'hupt' } else if (/polarlicht|aurora/.test(c)) { auroraT = 50; dayGoal = .04; w = 'malt Polarlichter' } if (w) push({ type: 'chat', name, gift: w, n: 1, pic }) }
};
const lastG = new Map(); function nameSignGift(n) { if (tm - (lastG.get(n) ?? -99) < 12) return; lastG.set(n, tm); nameSign('Danke, ' + n + '!', 'gift') }
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e };
function paint(cls, nodes, quiet) { const p = $('page'); p.className = cls; p.replaceChildren(...nodes); const nm = p.querySelector('.n'); if (nm) for (let z = parseFloat(getComputedStyle(nm).fontSize); nm.scrollWidth > nm.clientWidth && z > 13;) nm.style.fontSize = --z + 'px'; if (!quiet) { void p.offsetWidth; p.classList.add('in') } }
function bar(f, dur) { const b = mk('div', 'b'), i = mk('b'); if (dur) i.style.animationDuration = dur + 's'; else i.style.transform = `scaleX(${f})`; b.append(i); return b }
function show(e, quiet) {
  const K = { gift: ['Geschenk, danke!', `${e.n > 1 ? e.n + '× ' : ''}${e.gift}`], follow: ['Folgt jetzt', 'bekommt ein Schild!'], like: ['Likes von', `${nf(e.n)} ${e.n === 1 ? 'Herz' : 'Herzen'}`], share: ['Hat das LIVE geteilt', 'Polarlichter an!'], chat: ['Wunsch aus dem Chat', e.gift] }[e.type]; const d = mk('div'); d.append(mk('div', 'k', K[0]), mk('div', 'n', e.name), mk('div', 't', K[1])); let main = d;
  if (e.pic && /^https:/.test(e.pic)) { main = mk('div', 'row'); const i = mk('img'); i.referrerPolicy = 'no-referrer'; i.onerror = () => i.remove(); i.src = e.pic; main.append(i, d) } paint('ev ' + e.type, [main, bar(1, e.dur)], quiet);
  if (!quiet) { if (e.type === 'gift' || e.type === 'follow') { perk = 1.2; greet(e.type === 'gift'); bubble(e.type === 'gift' ? 'b2' : 'b1', e.type === 'gift' ? 'Danke, ' + e.name + '!' : 'Hallo ' + e.name + '!'); say(e.type === 'gift' ? `Danke ${e.name} für ${e.gift}` : `Willkommen ${e.name}`) } }
}
const PAGES = [
  () => { const k = Math.floor(S / L), b = bio(k), kk = ((k % LOOP) + LOOP) % LOOP, left = (b.at + b.n - kk) * L - S % L, nx = R[(b.i + 1) % R.length]; return [mk('div', 'k', 'Gerade: ' + b.name), mk('div', 'n', nx.name), mk('div', 't', `noch ${km(left)}`), bar(1 - left / (b.n * L))] },
  () => [mk('div', 'k', 'Mach mit'), mk('div', 'n', 'Folgen'), mk('div', 't', 'und du kriegst ein Schild')],
  () => [mk('div', 'k', 'Bis zum Turbo fehlen'), mk('div', 'n', `${nextTurbo - stat.likes} Likes`), mk('div', 't', 'Tippe auf den Bildschirm'), bar(1 - (nextTurbo - stat.likes) / TURBO)],
  () => [mk('div', 'k', 'Schreib in den Chat'), mk('div', 'n', ['Schnee', 'Regen', 'Hupe', 'Polarlicht', 'Sonne', 'Nacht'][Math.floor(tm / 20) % 6]), mk('div', 't', 'und es passiert')],
  () => { const t = [...top].sort((a, b) => b[1] - a[1]).slice(0, 3); if (!t.length) return PAGES[1](); const o = mk('ol'); t.forEach(([n, p], i) => { const l = mk('li'); l.append(mk('span', '', `${i + 1}. ${n}`), mk('b', '', nf(p))); o.append(l) }); return [mk('div', 'k', 'Beste Mitfahrer'), o] }];
function screen(dt) { curT -= dt; if (cur && curT > 0) return; if (q.length) { cur = q.shift(); const fast = q.length > 6 ? .5 : 1; cur.dur = curT = { gift: 6, follow: 4.5, share: 3.5, chat: 3.5, like: 2.6 }[cur.type] * fast; show(cur); return } const was = cur; cur = null; idle -= dt; if (was || idle <= 0) { idle = 5.5; pg = (pg + 1) % PAGES.length; paint('', PAGES[pg]()) } } let pg = -1;

/* ---------- TikTok-Verbindung ---------- */
let sock, retry, live = false, demoOn = false; const gifts = new Map(), seen = new Set(); const st = (t, c) => { $('st').textContent = t; if (c) $('dot').style.background = c };
const pic = u => { const p = u?.profilePicture || u?.profilePictureMedium; return (p?.urls || p?.url || p?.urlList || [])[0] };
function onMsg(m) {
  const d = m?.data, u = d?.user; if (!d) return; const id = d.common?.msgId || d.event?.msgId; if (id) { if (seen.has(id)) return; seen.add(id); if (seen.size > 3000) seen.delete(seen.values().next().value) } if (!u) return; const name = clean(u.nickname || u.uniqueId), who = u.uniqueId || u.userId || name;
  switch (m.type) {
    case 'WebcastLikeMessage': ON.like(name, Math.max(1, +d.likeCount || 1), pic(u)); break;
    case 'WebcastChatMessage': ON.chat(name, d.comment, pic(u)); break;
    case 'WebcastSocialMessage': { const key = String(d.common?.displayText?.key || d.event?.eventDetails?.displayType || '').toLowerCase(); if (key.includes('follow')) { const f = 'f' + who; if (!seen.has(f)) { seen.add(f); ON.follow(name, pic(u)) } } else if (key.includes('share')) ON.share(name, pic(u)); break }
    case 'WebcastGiftMessage': { const g = d.giftDetails || {}, k = who + '|' + d.giftId + '|' + (d.groupId || ''), n = Math.max(1, +d.repeatCount || 1), old = gifts.get(k) || 0, add = n - old; if (gifts.size > 500) gifts.clear(); gifts.set(k, Math.max(n, old)); if (add > 0) ON.gift(name, String(g.giftName || 'Geschenk').slice(0, 24), n, +g.diamondCount || 1, pic(u), add) }
  }
}
function connect(again) {
  clearTimeout(retry); const user = $('user').value.trim().replace(/^.*@/, '').replace(/\/.*$/, ''), key = $('key').value.trim(); if (sock) { sock.onclose = null; sock.close() } if (!user || !key) { st('Trag erst deinen TikTok-Namen und den API-Schlüssel ein.'); return false }
  st('Verbinde …', '#ffc861'); let opened = false; const later = (s, t) => { st(t, '#ffc861'); retry = setTimeout(() => connect(true), s * 1000) };
  try { sock = new WebSocket('wss://ws.eulerstream.com?' + new URLSearchParams({ uniqueId: user, apiKey: key, 'features.bundleEvents': 'true' })) } catch { st('Hier blockiert. Öffne das Spiel über deine eigene Internetadresse.', '#ff5a5a'); return false }
  sock.onopen = () => { opened = live = true; st('Verbunden mit @' + user, '#3ee08f') }; sock.onmessage = e => { try { const d = JSON.parse(e.data); for (const m of d.messages || [d]) { try { onMsg(m) } catch (x) { console.warn(x) } } } catch {} };
  sock.onclose = e => { live = false; const c = e.code; if (c === 4401 || c === 4403) st('Der API-Schlüssel wird nicht angenommen.', '#ff5a5a'); else if (c === 4404 || c === 4005) later(30, 'Du bist noch nicht LIVE. Ich versuche es alle 30 Sekunden.'); else if (c === 4429) later(90, 'Zu viele Verbindungen. Neuer Versuch in 90 Sekunden.'); else if (c === 4400) st('Der TikTok-Name stimmt nicht.', '#ff5a5a'); else later(opened ? 6 : 20, 'Verbindung weg. Neuer Versuch läuft.') }; return true;
}
const N = ['Lena.mp4', 'Tim', 'sofia_xo', 'Jonas', 'Mia', 'Ben_07', 'nachteule', 'Emre', 'Paula', 'Luca', 'Wolke7', 'Finn'], GI = [['Rose', 1], ['Herz', 5], ['Donut', 30], ['Konfetti', 100]], any = a => a[Math.random() * a.length | 0]; let demoT = 2, streak = null;
function demo(dt) { if (!demoOn) return; demoT -= dt; if (demoT > 0) return; demoT = 1.2 + Math.random() * 2.6; if (streak && streak.n < streak.m) { streak.n += 1 + (Math.random() * 3 | 0); ON.gift(streak.name, 'Rose', streak.n, 1, null, 1); demoT = .9; return } streak = null; const r = Math.random(), n = any(N); if (r < .5) ON.like(n, 1 + Math.random() * 15 | 0); else if (r < .68) ON.follow(n); else if (r < .8) { const g = any(GI); if (g[1] === 1) { streak = { name: n, n: 1, m: 8 } ; ON.gift(n, 'Rose', 1, 1, null, 1) } else ON.gift(n, g[0], 1, g[1]) } else if (r < .88) ON.share(n); else ON.chat(n, any(['schnee', 'regen', 'hupe', 'polarlicht'])) }

/* ---------- Menü ---------- */
let wl; const wake = async () => { try { wl = await navigator.wakeLock?.request('screen') } catch {} }; document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake(); last = performance.now(); sound.ctx?.resume() } });
for (const i of ['user', 'key', 'bad']) { $(i).value = store.get(i, ''); $(i).addEventListener('input', () => store.set(i, $(i).value)) } for (const i of ['snd', 'mus', 'tts']) { $(i).checked = store.get(i, $(i).checked); $(i).addEventListener('change', () => { store.set(i, $(i).checked); if (sound.ctx) sound.start() }) }
const preview = /claude/.test(location.hostname) || (self !== top && /claude/.test(document.referrer)); if (preview) { $('liveBox').hidden = true; $('go').hidden = true; $('demo').classList.remove('s'); st('Vorschau: hier läuft nur die Testfahrt. TikTok geht, sobald das Spiel auf deiner eigenen Adresse liegt.') }
const shut = () => { $('panel').hidden = true; $('tests').hidden = false; sound.start(); wake(); document.activeElement?.blur() };
$('form').addEventListener('submit', e => { e.preventDefault(); if (preview) return; demoOn = false; sound.start(); if (connect()) { stat.likes = stat.follows = stat.gifts = 0; nextTurbo = TURBO; top.clear(); q.length = 0; shut() } }); $('demo').onclick = () => { demoOn = true; shut() }; $('back').onclick = shut;
const TE = { Follower: () => ON.follow(any(N)), Likes: () => ON.like(any(N), 60), Rose: () => ON.gift(any(N), 'Rose', 1, 1), 'Großes Geschenk': () => ON.gift(any(N), 'Konfetti', 1, 300), Schnee: () => ON.chat(any(N), 'schnee'), Regen: () => ON.chat(any(N), 'regen'), Tag: () => ON.chat(any(N), 'sonne'), Nacht: () => ON.chat(any(N), 'nacht'), 'Nächster Ort': () => { const k = Math.floor(S / L), b = bio(k); S = (Math.floor(k / LOOP) * LOOP + b.at + b.n) * L - 90; lastSign = 0; for (const g of signs) g.userData.s = -1 } };
for (const t in TE) { const b = mk('button', 's', t); b.type = 'button'; b.onclick = () => { TE[t](); shut() }; $('tests').querySelector('.g').append(b) }
let hold; const stage = $('stage'); stage.addEventListener('pointerdown', () => { hold = setTimeout(() => $('panel').hidden = false, 900) }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) stage.addEventListener(e, () => clearTimeout(hold)); addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());

/* ---------- Schleife ---------- */
let last = performance.now(), saveT = 0, cool = 0; function step(dt) { const b = world(dt); sky_(dt); cabin(dt, b); demo(dt); screen(dt); fx2(dt); sound.tick(); saveT += dt; if (saveT > 5) { saveT = 0; store.set('s', S % (LOOP * L * 50)); store.set('day', day) } }
function loop(t) { requestAnimationFrame(loop); const el = t - last; if (el < 15) return; last = t; step(Math.min(.05, el / 1000)); renderer.render(scene, cam) }
window.NFT = () => cast.render(cs, cc2); v = 20; for (let i = 0; i < 12; i++) world(.001); requestAnimationFrame(loop);
window.NF = { ON, step: (n, d = .033) => { for (let i = 0; i < n; i++) step(d) }, go: (i, f = .5) => { S = (R[i].at + R[i].n * f) * L; chunks.forEach((g, k) => { scene.remove(g) }); chunks.clear(); for (let j = 0; j < 14; j++) world(.001) }, set: (d, w) => { day = d; dayGoal = null; if (w !== undefined) { weather = w; weatherT = 60; rainK = w ? 1 : 0 } }, onMsg, stat, info: () => ({ S, v, tri: renderer.info.render.triangles, calls: renderer.info.render.calls, geo: renderer.info.memory.geometries }), render: () => renderer.render(scene, cam) };
}
