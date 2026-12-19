// Voies ferrées : tronçons IGN réunis en lignes, altitude de la voie (pentes douces), ponts, tunnels.
// rampes : les bouts de pont et de tunnel ne suivent pas le relief (la donnée à 10 m y mélange le haut et le bas), la voie file droit.
import { DALLE, under } from './gare.mjs';
const D2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const widen = (w, ow) => ow ? w * 1.2 : w <= 8 ? w * 1.35 : w + 2.8;
export function cross(a, b, c, d) { const D = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (Math.abs(D) < 1e-9) return null; const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / D, v = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / D; return t >= 0 && t <= 1 && v >= 0 && v <= 1 ? [t, v, Math.abs(D) / (D2(a, b) * D2(c, d) || 1)] : null }
// grille de segments : add(objet, points), hits(a, b) → [objet, k]
export class Grid { constructor(c = 60) { this.c = c; this.m = new Map() }
  cells(a, b, f, m = 0) { const c = this.c; for (let x = Math.floor((Math.min(a[0], b[0]) - m) / c); x <= Math.floor((Math.max(a[0], b[0]) + m) / c); x++) for (let y = Math.floor((Math.min(a[1], b[1]) - m) / c); y <= Math.floor((Math.max(a[1], b[1]) + m) / c); y++) f(x * 100003 + y) }
  add(o, P) { for (let k = 1; k < P.length; k++) { const e = [o, k, P[k - 1], P[k]]; this.cells(P[k - 1], P[k], q => { let L = this.m.get(q); if (!L) this.m.set(q, L = []); L.push(e) }) } }
  near(a, b, m = 0) { const S = new Set(); this.cells(a, b, q => { for (const e of this.m.get(q) || []) S.add(e) }, m); return S } }
const pairs = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o };

export function buildRails(feats, { px, geoLines, dp, demZ, roads, bridges, inside }) {
  // 1. réunion bout à bout des tronçons semblables
  const K = p => Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2), segs = [], ends = new Map();
  for (const f of feats) for (const ln of geoLines(f.geometry)) { const p = f.properties, P = dp(ln.map(q => px(q[0], q[1])), .25); if (P.length < 2 || !P.some(q => inside(q))) continue; const s = { P, lv: Math.sign(+p.position_par_rapport_au_sol || 0), n: Math.min(2, +p.nombre_de_voies || 1), el: p.electrifie ? 1 : 0 }; segs.push(s); for (const e of [P[0], P[P.length - 1]]) { const k = K(e); if (!ends.has(k)) ends.set(k, []); ends.get(k).push(s) } }
  const used = new Set(), lines = [];
  for (const s0 of segs) { if (used.has(s0)) continue; used.add(s0); let parts = [[s0.P, s0.lv]];
    for (const fwd of [1, 0]) for (;;) { const last = fwd ? parts[parts.length - 1][0] : parts[0][0], e = fwd ? last[last.length - 1] : last[0], L = ends.get(K(e)); if (L.length !== 2) break; const q = L.find(s => !used.has(s)); if (!q || q.n !== s0.n || q.el !== s0.el) break; used.add(q);
      const starts = K(q.P[0]) === K(e), P = starts === !!fwd ? q.P : q.P.slice().reverse(); if (fwd) parts.push([P, q.lv]); else parts.unshift([P, q.lv]) }
    const l = { P: [], c: [0], iv: [], n: s0.n, el: s0.el, w: s0.n * 3.9 + 1.8 }; let S = 0;
    for (const [P, lv] of parts) { const a = S; P.forEach((p, i) => { if (!l.P.length) { l.P.push(p); return } const d = D2(p, l.P[l.P.length - 1]); if (d < .05) return; S += d; l.P.push(p); l.c.push(S) }); const v = l.iv[l.iv.length - 1]; if (v && v[2] === lv) v[1] = S; else l.iv.push([a, S, lv]) }
    l.L = S; if (S > 3) lines.push(l) }
  const at = (l, s) => { s = Math.max(0, Math.min(l.L, s)); let a = 0, b = l.c.length - 1; while (b - a > 1) { const m = a + b >> 1; if (l.c[m] <= s) a = m; else b = m } const t = (s - l.c[a]) / (l.c[b] - l.c[a] || 1); return [l.P[a][0] + (l.P[b][0] - l.P[a][0]) * t, l.P[a][1] + (l.P[b][1] - l.P[a][1]) * t] };
  const lvAt = (l, s) => { for (const v of l.iv) if (s <= v[1]) return v[2]; return 0 };
  // gare des Bénédictins : les voies passent sous la dalle
  for (const l of lines) for (const [a, b] of under(l)) { l.dalle = 1; const o = []; for (const v of l.iv) { if (v[0] < a) o.push([v[0], Math.min(v[1], a), v[2]]); if (v[1] > b) o.push([Math.max(v[0], b), v[1], v[2]]) } o.push([a, b, -1]); l.iv = o.sort((p, q) => p[0] - q[0]) }
  // 2. croisements avec les routes au sol ; un pont-rail est allongé s'il est plus court que la route élargie du jeu
  const G = new Grid(); for (const r of roads) if (r[0] <= 5) G.add(r, pairs(r[4])); const GB = new Grid(); for (const b of bridges) GB.add(b, pairs(b[1]));
  const lc = []; let ext = 0;
  for (const l of lines) { const up = [], hi = l.hi = [];
    for (let k = 1; k < l.P.length; k++) { const a = l.P[k - 1], b = l.P[k], sl = l.c[k] - l.c[k - 1];
      for (const [r, j, c, d] of G.near(a, b)) { const x = cross(a, b, c, d); if (!x) continue; const s = l.c[k - 1] + sl * x[0], lv = lvAt(l, s), W = widen(r[1], r[2]);
        if (lv > 0) up.push([s, Math.min(22, (W / 2 + 2.5 + l.w / 2 * Math.sqrt(1 - x[2] * x[2])) / Math.max(.35, x[2]))]);
        else if (!lv) { const L = D2(c, d) || 1; lc.push({ l, s, r, j, v: x[1], x: a[0] + (b[0] - a[0]) * x[0], y: a[1] + (b[1] - a[1]) * x[0], ux: (d[0] - c[0]) / L, uy: (d[1] - c[1]) / L, rx: (b[0] - a[0]) / sl, ry: (b[1] - a[1]) / sl, W }) } }
      // sous un pont-route : 6,2 m sous le dessus du tablier
      for (const [q, j, c, d] of GB.near(a, b)) { const x = cross(a, b, c, d); if (!x) continue; const s = l.c[k - 1] + sl * x[0]; if (lvAt(l, s)) continue; const Q = pairs(q[1]), m = Q.length; let L = 0, S = 0; for (let i = 1; i < m; i++) { const e = D2(Q[i], Q[i - 1]); if (i < j) S += e; L += e } S += D2(c, d) * x[1];
        const bank = (p, o) => { const e = D2(p, o) || 1; let h = -1e9; for (let t = 0; t <= 26; t += 1.5) h = Math.max(h, demZ(p[0] + (p[0] - o[0]) / e * t, p[1] + (p[1] - o[1]) / e * t)); return h }; const h0 = bank(Q[0], Q[1]), h1 = bank(Q[m - 1], Q[m - 2]); hi.push([s, (q[0] + 4) / 2 / Math.max(.35, x[2]), h0 + (h1 - h0) * S / L - 6.2]) } }
    for (const [s, h] of up) { const v = l.iv.find(v => s <= v[1]); if (v[2] === 1) { if (s - h < v[0] || s + h > v[1]) ext++; v[0] = Math.max(0, Math.min(v[0], s - h)); v[1] = Math.min(l.L, Math.max(v[1], s + h)) } }
    // intervalles remis bout à bout : ponts et tunnels d'abord, le sol remplit le reste ; moins de 12 m entre deux ponts : un seul pont
    const U = l.iv.filter(v => v[2]).sort((a, b) => a[0] - b[0]), M = []; for (const v of U) { const p = M[M.length - 1]; if (p && p[2] === v[2] && v[0] - p[1] < 12) p[1] = Math.max(p[1], v[1]); else if (p && v[0] < p[1]) { if (v[1] > p[1] + 2) M.push([p[1], v[1], v[2]]) } else M.push(v.slice()) }
    l.iv = []; let s = 0; for (const v of M) { if (v[0] - s > 1) l.iv.push([s, v[0], 0]); else v[0] = s; l.iv.push(v); s = v[1] } if (l.L - s > 1) l.iv.push([s, l.L, 0]); else if (l.iv.length) l.iv[l.iv.length - 1][1] = l.L }
  // 3. altitude : membrane tendue, attirée par le relief là où la voie est au sol
  const key = new Map(), N = []; const node = (p, sh) => { const k = sh && K(p); if (sh && key.has(k)) return key.get(k); const n = { x: p[0], y: p[1], z: demZ(...p), d: demZ(...p), w: .012, hi: 1e9, nb: [], lv: 0 }; N.push(n); if (sh) key.set(k, n); return n };
  for (const l of lines) { const m = Math.max(1, Math.round(l.L / 10)); l.n10 = []; for (let i = 0; i <= m; i++) { const s = l.L * i / m, n = node(at(l, s), i === 0 || i === m), lv = lvAt(l, s); n.lv = lv; l.n10.push(n); if (lv) n.w = 0; for (const v of l.iv) if (v[2] && s > v[0] - 35 && s < v[1] + 35) n.w = 0;
      if (lv < 0) { const v = l.iv.find(v => s <= v[1]); if (s - v[0] > 18 && v[1] - s > 18) n.hi = Math.min(n.hi, l.dalle ? DALLE.z - DALLE.H - .5 : n.d - 6.9) } for (const [c, h, z] of l.hi) if (Math.abs(s - c) < h + 8) n.hi = Math.min(n.hi, Math.max(z, n.d - 5)) }
    const d = l.L / m; for (let i = 1; i <= m; i++) { const a = l.n10[i - 1], b = l.n10[i]; a.nb.push([b, 10 / d]); b.nb.push([a, 10 / d]) } }
  // voies voisines à la même hauteur
  const H = new Map(); for (const n of N) { const k = (n.x / 13 | 0) * 100003 + (n.y / 13 | 0); if (!H.has(k)) H.set(k, []); H.get(k).push(n) }
  for (const n of N) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of H.get(((n.x / 13 | 0) + i) * 100003 + (n.y / 13 | 0) + j) || []) if (q !== n && q.lv === n.lv && Math.hypot(q.x - n.x, q.y - n.y) < 13 && !n.nb.some(e => e[0] === q)) n.nb.push([q, .8]);
  for (let it = 0; it < 4000; it++) for (const n of N) { let s = n.w * n.d, w = n.w; for (const [q, k] of n.nb) { s += q.z * k; w += k } if (w) n.z = Math.min(n.hi, s / w) }
  // de part et d'autre d'un creux sous un pont : 4,5 % au plus
  { const q = N.filter(n => n.hi < 1e8); while (q.length) { const a = q.shift(); for (const [b, k] of a.nb) { const t = a.z + (k === .8 ? Math.hypot(a.x - b.x, a.y - b.y) : 10 / k) * .045; if (b.z > t + .01) { b.z = t; q.push(b) } } } }
  const zAt = (l, s) => { const f = Math.max(0, Math.min(1, s / l.L)) * (l.n10.length - 1), i = Math.min(l.n10.length - 2, f | 0); return l.n10[i].z + (l.n10[i + 1].z - l.n10[i].z) * (f - i) };
  const cut = (l, a, b) => { const o = [at(l, a)]; for (let i = 0; i < l.P.length; i++) if (l.c[i] > a + .3 && l.c[i] < b - .3) o.push(l.P[i]); o.push(at(l, b)); return o };
  const prof = (l, a, b) => { const m = Math.max(1, Math.ceil((b - a) / 10)), o = []; let p = 0; for (let i = 0; i <= m; i++) { const z = Math.round(zAt(l, a + (b - a) * i / m) * 100); o.push(z - p); p = z } return o };
  // 4. morceaux
  const out = { ground: [], decks: [], tunnels: [], lc: [], lines }; let gmax = 0; for (const l of lines) for (let i = 1; i < l.n10.length; i++) gmax = Math.max(gmax, Math.abs(l.n10[i].z - l.n10[i - 1].z) / (l.L / (l.n10.length - 1)));
  const GD = new Grid(30); for (const l of lines) for (const v of l.iv) if (v[2] > 0) GD.add(l, cut(l, v[0], v[1]));
  for (const l of lines) l.iv.forEach(([a, b, lv], i) => { if (!lv) { const m = Math.max(1, Math.ceil((b - a) / 300)); for (let k = 0; k < m; k++) { const s0 = a + (b - a) * k / m, s1 = a + (b - a) * (k + 1) / m; out.ground.push({ P: cut(l, s0, s1), z: prof(l, s0, s1), w: l.w, n: l.n, el: l.el, e0: k === 0 && i > 0 ? l.iv[i - 1][2] : 0, e1: k === m - 1 && i < l.iv.length - 1 ? l.iv[i + 1][2] : 0 }) } return }
    const P = cut(l, a, b), z = prof(l, a, b); if (lv < 0) { out.tunnels.push({ P, z, w: l.w, n: l.n, L: b - a, H: l.dalle ? DALLE.H : 0 }); return }
    const m = at(l, (a + b) / 2), q = at(l, (a + b) / 2 + 1), dx = q[0] - m[0], dy = q[1] - m[1], side = s => { for (const o of [3, 5, 7]) { const A = [m[0] - dy * s * .6, m[1] + dx * s * .6], B = [m[0] - dy * s * (l.w / 2 + o - 2), m[1] + dx * s * (l.w / 2 + o - 2)]; for (const [e, , c, d] of GD.near(A, B)) if (e !== l && cross(A, B, c, d)) return 1 } return 0 };
    out.decks.push({ P, z, w: l.w, n: l.n, el: l.el, hl: side(-1), hr: side(1), L: b - a }) });
  for (const c of lc) { if (lvAt(c.l, c.s)) continue; c.z = zAt(c.l, c.s); out.lc.push(c) }
  console.log('voies ferrées : lignes', lines.length, 'au sol', out.ground.length, 'ponts', out.decks.length, 'allongés', ext, 'tunnels', out.tunnels.length, 'passages à niveau', out.lc.length, 'pente max %', (gmax * 100).toFixed(1));
  let dmx = 0, nd = 0; for (const n of N) if (!n.lv && n.w) { const e = Math.abs(n.z - n.d); dmx = Math.max(dmx, e); if (e > 4) nd++ } console.log('voie au sol, écart au relief : max', dmx.toFixed(1), 'points > 4 m', nd, '/', N.length);
  return out;
}
