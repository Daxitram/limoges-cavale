// Toits réels du centre : relevé laser LiDAR HD (IGN) -> pans plans, arêtes, cheminées ; couleur du toit d'après la BD ORTHO ;
// matériaux et année de construction d'après la BDNB (CSTB). Sortie : toits_laser.json, lu par build.mjs.
// À lancer depuis raw/metropole : node toits-laser.mjs   (tuiles gardées dans laser/, tables BDNB du département 87 dans bdnb/)
import fs from 'node:fs'; import rl from 'node:readline';
const meta = JSON.parse(fs.readFileSync('dem_meta.json')), { S, W, N, E } = meta, LAT0 = (S + N) / 2;
const KX = 111320 * Math.cos(LAT0 * Math.PI / 180), KY = 110574, px = (lon, lat) => [(lon - W) * KX, (N - lat) * KY], r1 = v => Math.round(v * 10) / 10;
export const CENTRE = [45.8315, 1.2600], DEMI = 1280, PAS = .5, T = 512, NP = T / PAS;
const C0 = px(CENTRE[1], CENTRE[0]), BX = [C0[0] - DEMI, C0[1] - DEMI, C0[0] + DEMI, C0[1] + DEMI].map(v => Math.round(v));
// ---------- tuiles : hauteur (laser) et couleur (photo aérienne), même grille que le jeu
const wms = (l, x, y, f) => `https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${l}&STYLES=&CRS=EPSG:4326&BBOX=${N - (y + T) / KY},${W + x / KX},${N - y / KY},${W + (x + T) / KX}&WIDTH=${NP}&HEIGHT=${NP}&FORMAT=${f}`;
async function tuile(nom, l, x, y, f, len) { const fn = `laser/${nom}_${x}_${y}.bin`; if (fs.existsSync(fn)) return fs.readFileSync(fn);
  for (let t = 0; t < 10; t++) { const r = await fetch(wms(l, x, y, f)).catch(() => null); if (r) { const b = Buffer.from(await r.arrayBuffer()); if (r.ok && (len ? b.length === len : b.length > len)) { fs.writeFileSync(fn, b); return b } } await new Promise(z => setTimeout(z, 1500 * (t + 1))) } throw Error('tuile ' + fn) }
const NT = Math.ceil(2 * DEMI / T), WN = NT * NP, Z = new Float32Array(WN * WN), RGB = new Uint8Array(WN * WN * 3);
for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) { const x = BX[0] + i * T, y = BX[1] + j * T;
  const b = await tuile('mns', 'IGNF_LIDAR-HD_MNS_ELEVATION.ELEVATIONGRIDCOVERAGE.LAMB93', x, y, 'image/x-bil;bits=32', NP * NP * 4), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const o = await tuile('ortho', 'HR.ORTHOIMAGERY.ORTHOPHOTOS', x, y, 'image/geotiff', 0), off = o.length - NP * NP * 3; // vérifié plus bas
  if (off < 0 || off > 4000) throw Error('ortho compressée ' + o.length);
  const le = o[0] === 73, u16 = p => le ? o.readUInt16LE(p) : o.readUInt16BE(p), u32 = p => le ? o.readUInt32LE(p) : o.readUInt32BE(p); let ifd = u32(4), n = u16(ifd), tag = {}; for (let k = 0; k < n; k++) { const p = ifd + 2 + k * 12; tag[u16(p)] = [u16(p + 2), u32(p + 4), u32(p + 8), u16(p + 8)] }
  const so = tag[273], d0 = so[1] === 1 ? so[2] : u32(so[2]);
  for (let r = 0; r < NP; r++) { Z.set(f.subarray(r * NP, r * NP + NP), (j * NP + r) * WN + i * NP); o.copy(RGB, ((j * NP + r) * WN + i * NP) * 3, d0 + r * NP * 3, d0 + (r + 1) * NP * 3) } }
console.log('tuiles', NT * NT);
// ---------- contours, identiques à build.mjs
function dp(pts, eps) { if (pts.length < 3) return pts; let md = 0, mi = 0; const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1], L = Math.hypot(bx - ax, by - ay); for (let i = 1; i < pts.length - 1; i++) { const d = L < 1e-6 ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay) : Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / L; if (d > md) { md = d; mi = i } } if (md > eps) return dp(pts.slice(0, mi + 1), eps).slice(0, -1).concat(dp(pts.slice(mi), eps)); return [pts[0], pts[pts.length - 1]] }
function ring(co, eps) { let p = co.map(c => px(c[0], c[1])); if (p.length > 1 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p.pop(); p = p.length > 4 ? dp(p.concat([p[0]]), eps).slice(0, -1) : p; return p.length >= 3 ? p.map(q => [r1(q[0]), r1(q[1])]) : null }
const rings = g => g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0]);
const area2 = p => { let s = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1] } return s / 2 };
const inP = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c };
const dem = new Float32Array(fs.readFileSync('dem.bin').buffer.slice(0));
const demAt = (x, y) => { const fx = x / meta.step, fy = y / meta.step, i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, n = meta.nx, v = k => dem[k]; return (v(j * n + i) * (1 - a) + v(j * n + i + 1) * a) * (1 - b) + (v((j + 1) * n + i) * (1 - a) + v((j + 1) * n + i + 1) * a) * b };
// ---------- découpe d'un polygone simple par une droite a·x+b·y=c
function split(p, a, b, c) { const n = p.length, d = p.map(q => { const v = a * q[0] + b * q[1] - c; return Math.abs(v) < .03 ? 0 : v }), V = [], X = [];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; V.push({ q: p[i], d: d[i] }); if (d[i] * d[j] < 0) { const t = d[i] / (d[i] - d[j]); V.push({ q: [p[i][0] + (p[j][0] - p[i][0]) * t, p[i][1] + (p[j][1] - p[i][1]) * t], d: 0 }) } }
  // convexe ou coupé en deux points francs : cas courant
  const zero = V.map((v, i) => v.d === 0 ? i : -1).filter(i => i >= 0), m = V.length, cross = zero.filter(i => { let a = i, b = i; do a = (a + m - 1) % m; while (V[a].d === 0 && a !== i); do b = (b + 1) % m; while (V[b].d === 0 && b !== i); return V[a].d * V[b].d < 0 && V[(i + m - 1) % m].d !== 0 });
  if (cross.length < 2 || cross.length % 2) return null;
  const key = i => -b * V[i].q[0] + a * V[i].q[1], so = cross.slice().sort((u, v) => key(u) - key(v)), pair = new Map(); for (let i = 0; i < so.length; i += 2) { pair.set(so[i], so[i + 1]); pair.set(so[i + 1], so[i]) }
  const out = [], used = new Set(); for (const s of cross) for (const side of [1, -1]) { const k0 = s + '_' + side; if (used.has(k0)) continue;
    const P = []; let i = s, g = 0, ok = true; // part vers le côté voulu, en suivant le sens du contour
    let nx = i; do nx = (nx + 1) % m; while (V[nx].d === 0 && nx !== i); if (Math.sign(V[nx].d) !== side) continue;
    do { used.add(i + '_' + side); P.push(V[i].q); let j = (i + 1) % m; while (!pair.has(j) && g++ < 999) { P.push(V[j].q); j = (j + 1) % m } if (g > 990) { ok = false; break } P.push(V[j].q); i = pair.get(j) } while (i !== s && g++ < 999);
    const Q = P.filter((q, k) => { const o = P[(k + 1) % P.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > .02 }); if (ok && Q.length > 2 && Math.abs(area2(Q)) > .3) out.push(Q) }
  const A = Math.abs(area2(p)), B = out.reduce((s, q) => s + Math.abs(area2(q)), 0); return out.length > 1 && Math.abs(A - B) < .02 * A + .7 ? out : null }
function lsq(P) { let n = 0, sx = 0, sy = 0, sz = 0; for (const q of P) { n++; sx += q[0]; sy += q[1]; sz += q[2] } const mx = sx / n, my = sy / n, mz = sz / n; let a = 0, b = 0, c = 0, d = 0, e = 0; for (const q of P) { const x = q[0] - mx, y = q[1] - my, z = q[2] - mz; a += x * x; b += x * y; c += y * y; d += x * z; e += y * z } const D = a * c - b * b; if (D < 1e-6) return [0, 0, mz]; const u = (d * c - e * b) / D, v = (a * e - b * d) / D; return [u, v, mz - u * mx - v * my] }
const at = (f, x, y) => f[0] * x + f[1] * y + f[2];
// ---------- un bâtiment
function toit(p, hIgn) {
  const ox = p[0][0], oy = p[0][1], P = p.map(q => [q[0] - ox, q[1] - oy]), A = Math.abs(area2(P)), xs = P.map(q => q[0]), ys = P.map(q => q[1]);
  const x0 = Math.min(...xs) - 1, y0 = Math.min(...ys) - 1, nx = Math.ceil((Math.max(...xs) + 1 - x0) / PAS), ny = Math.ceil((Math.max(...ys) + 1 - y0) / PAS); if (nx * ny > 4e5) return { non: 'grand' };
  const z = new Float32Array(nx * ny).fill(NaN), IN = [], TOUS = []; const zAbs = (x, y) => { const i = Math.floor((x + ox - BX[0]) / PAS), j = Math.floor((y + oy - BX[1]) / PAS); return Z[j * WN + i] };
  const edge = (x, y) => { let d = 1e9; for (let i = 0; i < P.length; i++) { const q = P[i], r = P[(i + 1) % P.length], ex = r[0] - q[0], ey = r[1] - q[1], t = Math.max(0, Math.min(1, ((x - q[0]) * ex + (y - q[1]) * ey) / (ex * ex + ey * ey || 1))); d = Math.min(d, Math.hypot(q[0] + ex * t - x, q[1] + ey * t - y)) } return d };
  const sol = p.reduce((s, q) => s + demAt(q[0], q[1]), 0) / p.length;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + .5) * PAS, y = y0 + (j + .5) * PAS; if (!inP(x, y, P)) continue; const v = zAbs(x, y) - sol; if (!(v > -20 && v < 120)) continue; z[j * nx + i] = v; const q = [x, y, v, j * nx + i]; TOUS.push(q); if (edge(x, y) > .6) IN.push(q) }
  const seul = non => { let Q = IN.length >= 24 ? IN : TOUS; if (Q.length < 8) return { non }; Q = Q.slice().sort((a, b) => a[2] - b[2]); const zm = Q[Q.length >> 1][2]; Q = Q.filter(q => Math.abs(q[2] - zm) < 1.6); let f = lsq(Q); for (let t = 0; t < 3; t++) { const G = Q.filter(q => Math.abs(at(f, q[0], q[1]) - q[2]) < .4); if (G.length < 6 || G.length < Q.length * .4) break; f = lsq(G) } if (Math.hypot(f[0], f[1]) > .9 || Math.hypot(f[0], f[1]) < .09 || A < 8) f = [0, 0, zm]; return { f, Q } };
  let F = [], unique = null; if (IN.length < 24) { const u = seul('petit'); if (u.non) return u; F = [u.f]; unique = 1; for (const q of TOUS) if (!IN.includes(q)) IN.push(q) }
  // plan local de chaque point (5 x 5)
  const loc = new Map(); for (const q of IN) { const V = [], k = q[3]; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const v = z[k + b * nx + a]; if (v === v && v !== undefined) V.push([q[0] + a * PAS, q[1] + b * PAS, v]) } if (V.length < 12) continue; const f = lsq(V); let e = 0; for (const w of V) e += Math.abs(at(f, w[0], w[1]) - w[2]); e /= V.length; if (e < .13 && Math.hypot(f[0], f[1]) < 2.2) loc.set(k, f) }
  const D = []; let best = null; for (let i = 0; i < P.length; i++) { const q = P[i], r = P[(i + 1) % P.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l > 3) D.push([(r[1] - q[1]) / l, -(r[0] - q[0]) / l, l]) }
  const near = (f, q) => { if (Math.abs(at(f, q[0], q[1]) - q[2]) > .22) return false; const g = loc.get(q[3]); return !!g && Math.hypot(g[0] - f[0], g[1] - f[1]) < .3 };
  let free = unique ? [] : IN.slice(); const smin = Math.max(20, IN.length * .035);
  while (F.length < 14 && free.length > smin) { const cand = free.filter(q => loc.has(q[3])); if (cand.length < smin) break; let bf = null, bn = 0; const st = Math.max(1, cand.length / 70 | 0), ss = Math.max(1, cand.length / 600 | 0);
    for (let k = 0; k < cand.length; k += st) { const f = loc.get(cand[k][3]); let n = 0; for (let m = 0; m < cand.length; m += ss) if (near(f, cand[m])) n++; if (n > bn) { bn = n; bf = f } }
    if (!bf) break; let I = []; for (let t = 0; t < 3; t++) { I = cand.filter(q => near(bf, q)); if (I.length < 8) break; bf = lsq(I) }
    // plus grand morceau d'un seul tenant
    const set = new Map(I.map(q => [q[3], q])); let big = []; while (set.size) { const [k0] = set.keys(), c = [], sk = [k0]; c.push(set.get(k0)); set.delete(k0); while (sk.length) { const k = sk.pop(); for (const d of [1, -1, nx, -nx, 2, -2, 2 * nx, -2 * nx]) if (set.has(k + d)) { c.push(set.get(k + d)); set.delete(k + d); sk.push(k + d) } } if (c.length > big.length) big = c }
    if (big.length < smin) { const rm = new Set((I.length ? I : cand.slice(0, 1)).map(q => q[3])); const m = free.length; free = free.filter(q => !rm.has(q[3])); if (free.length === m) break; continue }
    let f = lsq(big), sl = Math.hypot(f[0], f[1]);
    if (sl < .09) f = [0, 0, big.reduce((s, q) => s + q[2], 0) / big.length]; // plat
    else { let bd = .985, bu = null; for (const d of D) for (const s of [1, -1]) { const c = s * (f[0] * d[0] + f[1] * d[1]) / sl; if (c > bd) { bd = c; bu = [s * d[0], s * d[1]] } } // gouttière horizontale : pente perpendiculaire à un mur
      if (bu) { let n = 0, su = 0, sz = 0; for (const q of big) { n++; su += q[0] * bu[0] + q[1] * bu[1]; sz += q[2] } su /= n; sz /= n; let a = 0, b = 0; for (const q of big) { const u = q[0] * bu[0] + q[1] * bu[1] - su; a += u * u; b += u * (q[2] - sz) } const k = b / a; f = [bu[0] * k, bu[1] * k, sz - k * su] } }
    F.push(f); const rm = new Set(big.map(q => q[3])); free = free.filter(q => !(rm.has(q[3]) || Math.abs(at(f, q[0], q[1]) - q[2]) < .3 && big.some(w => Math.abs(w[0] - q[0]) < 1.1 && Math.abs(w[1] - q[1]) < 1.1))) }
  if (!F.length) { const u = seul('pans'); if (u.non) return u; F = [u.f]; unique = 1 }
  // étiquette de chaque point : le pan le plus proche en hauteur, puis lissage par vote
  let lab = new Int8Array(nx * ny).fill(-1); for (const q of IN) { let b = -1, bd = 1.2; F.forEach((f, i) => { const d = Math.abs(at(f, q[0], q[1]) - q[2]); if (d < bd) { bd = d; b = i } }); lab[q[3]] = b }
  for (let t = 0; t < 3; t++) { const L2 = lab.slice(); for (const q of IN) { const c = new Map(); for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const l = lab[q[3] + b * nx + a]; if (l >= 0) c.set(l, (c.get(l) || 0) + 1) } let b = lab[q[3]], m = 0; for (const [l, n] of c) if (n > m) { m = n; b = l } L2[q[3]] = b } lab = L2 }
  // droites candidates : arêtes et noues (intersection de deux pans), décrochements (droite ajustée sur la limite)
  const lim = new Map(); for (const q of IN) for (const [d, a, b] of [[1, .5, 0], [nx, 0, .5]]) { const l = lab[q[3]], m = lab[q[3] + d]; if (l < 0 || m === undefined || m < 0 || l === m) continue; const k = l < m ? l * 32 + m : m * 32 + l; if (!lim.has(k)) lim.set(k, []); lim.get(k).push([q[0] + a * PAS, q[1] + b * PAS]) }
  const L = []; for (const [k, B] of lim) { if (B.length < 4) continue; const f = F[k >> 5], g = F[k & 31], a = f[0] - g[0], b = f[1] - g[1], c = g[2] - f[2], h = Math.hypot(a, b); if (h > .08) { const l = [a / h, b / h, c / h]; if (B.reduce((s, q) => s + Math.abs(l[0] * q[0] + l[1] * q[1] - l[2]), 0) / B.length < 1.1) { L.push(l); continue } }
    let mx = 0, my = 0; for (const q of B) { mx += q[0]; my += q[1] } mx /= B.length; my /= B.length; let u = 0, v = 0, w = 0; for (const q of B) { const x = q[0] - mx, y = q[1] - my; u += x * x; v += x * y; w += y * y } let t = .5 * Math.atan2(2 * v, u - w) + Math.PI / 2, n = [Math.cos(t), Math.sin(t)]; for (const d of D) for (const e of [[d[0], d[1]], [-d[1], d[0]]]) if (Math.abs(e[0] * n[0] + e[1] * n[1]) > .97) { n = e; break } L.push([n[0], n[1], n[0] * mx + n[1] * my])
    for (const d of D.slice().sort((a, b) => b[2] - a[2]).slice(0, 1)) for (const e of [[d[0], d[1]], [-d[1], d[0]]]) { const s = B.map(q => q[0] * e[0] + q[1] * e[1]).sort((a, b) => a - b); for (const t of [.15, .5, .85]) L.push([e[0], e[1], s[s.length * t | 0]]) } }
  // arbre de découpe : chaque coupe doit mieux séparer les pans
  const cells = [], gini = C => { let n = 0, s = 0; for (const v of C) { n += v; s += v * v } return n ? n - s / n : 0 }, count = I => { const c = new Array(F.length).fill(0); for (const q of I) if (lab[q[3]] >= 0) c[lab[q[3]]]++; return c };
  (function rec(poly, I, par, depth) { const c = count(I); let m = -1, mv = 0, n = 0; c.forEach((v, i) => { n += v; if (v > mv) { mv = v; m = i } }); if (m < 0) m = par; const g0 = gini(c); let bg = Math.max(3, g0 * .06), bl = null;
    if (depth < 9 && n > 12 && mv < n * .97) for (const l of L) { const a = [], b = []; for (const q of I) (l[0] * q[0] + l[1] * q[1] > l[2] ? a : b).push(q); if (a.length < 6 || b.length < 6) continue; const g = g0 - gini(count(a)) - gini(count(b)); if (g > bg) { const s = split(poly, ...l); if (s) { bg = g; bl = s } } }
    if (!bl) { cells.push([poly, m, n]); return } for (const s of bl) rec(s, I.filter(q => inP(q[0], q[1], s)), m, depth + 1) })(P, IN, 0, 0);
  const lims = cells.map(([poly, m]) => { const v = IN.filter(q => lab[q[3]] === m && inP(q[0], q[1], poly)).map(q => at(F[m], q[0], q[1])).sort((a, b) => a - b), k = .9 * Math.hypot(F[m][0], F[m][1]) + .1; return v.length ? [v[0] - k, v[v.length - 1] + k] : null }); { const g0 = Math.min(...lims.filter(v => v).map(v => v[0])), g1 = Math.max(...lims.filter(v => v).map(v => v[1])); lims.forEach((v, i) => { if (!v) lims[i] = [g0, g1] }) }
  let bas = -1e9; const zc = (i, x, y) => Math.max(bas, lims[i][0], Math.min(lims[i][1], at(F[cells[i][1]], x, y)));
  // contrôle : écart entre le toit obtenu et le laser
  const E1 = [], res = new Map(); for (const [ci, [poly, m]] of cells.entries()) for (const q of IN) if (!res.has(q[3]) && inP(q[0], q[1], poly)) { const d = q[2] - zc(ci, q[0], q[1]); res.set(q[3], d); E1.push(Math.abs(d)) } E1.sort((a, b) => a - b);
  const med = E1[E1.length >> 1], q80 = E1[E1.length * .8 | 0];
  const bord = []; cells.forEach(([poly], i) => poly.forEach((q, k) => { const r = poly[(k + 1) % poly.length], x = (q[0] + r[0]) / 2, y = (q[1] + r[1]) / 2; if (edge(x, y) < .1) { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); bord.push([zc(i, ...q), l / 2], [zc(i, ...r), l / 2]) } })); bord.sort((a, b) => a[0] - b[0]); const LT = bord.reduce((s, v) => s + v[1], 0); let e = 0, ac = 0; for (const [v, l] of bord) { e = v; ac += l; if (ac > LT * .06 && v >= 2) break } bas = e;
  if (e < 1.9) return { non: 'bas', med, q80 }; { const zs = IN.map(q => q[2]).sort((a, b) => a - b)[IN.length >> 1]; if (med > .7 || med > .35 && q80 > 2.2 || med > .3 && Math.abs(zs - hIgn) > 4.5) return { non: 'ecart', med, q80 } }
  // pan démesuré : une façade prise pour un toit
  if (cells.some(([p], i) => { const v = p.map(q => zc(i, q[0], q[1])); return Math.max(...v) - Math.min(...v) > Math.max(6.5, Math.min(9, .3 * Math.sqrt(A))) })) return { non: 'pointe', med, q80 };
  // cheminées : petits groupes de points nettement au-dessus du pan
  const up = new Map(); for (const q of IN) if (res.get(q[3]) > .55 && res.get(q[3]) < 4.5) up.set(q[3], q); const ch = []; while (up.size) { const [k0] = up.keys(), c = [up.get(k0)], sk = [k0]; up.delete(k0); while (sk.length) { const k = sk.pop(); for (const d of [1, -1, nx, -nx, nx + 1, nx - 1, 1 - nx, -1 - nx]) if (up.has(k + d)) { c.push(up.get(k + d)); up.delete(k + d); sk.push(k + d) } }
    if (c.length < 2 || c.length > 22) continue; let mx = 0, my = 0, t = 0; for (const q of c) { mx += q[0]; my += q[1]; t = Math.max(t, q[2]) } ch.push([mx / c.length, my / c.length, t, c.length]) } ch.sort((a, b) => b[3] - a[3]);
  const walls = [], cellAt = (x, y) => { for (let i = 0; i < cells.length; i++) if (inP(x, y, cells[i][0])) return [i]; return null };
  for (const [ci, c] of cells.entries()) { const [poly] = c, s = Math.sign(area2(poly)); for (let i = 0; i < poly.length; i++) { const q = poly[i], r = poly[(i + 1) % poly.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l < .1) continue; const nxx = s * (r[1] - q[1]) / l, nyy = -s * (r[0] - q[0]) / l, za = zc(ci, q[0], q[1]), zb = zc(ci, r[0], r[1]); const N3 = [.2, .5, .8].map(t => cellAt(q[0] + (r[0] - q[0]) * t + nxx * .12, q[1] + (r[1] - q[1]) * t + nyy * .12));
      if (N3.every(v => !v)) { if (Math.max(za, zb) > e + .06) walls.push([q, r, za, zb, e, e, 1]); continue } let lo = [za, zb]; for (const v of N3) if (v) { lo[0] = Math.min(lo[0], zc(v[0], q[0], q[1])); lo[1] = Math.min(lo[1], zc(v[0], r[0], r[1])) } else lo = [Math.min(lo[0], e), Math.min(lo[1], e)]; if (Math.max(za - lo[0], zb - lo[1]) > .15) walls.push([q, r, za, zb, lo[0], lo[1], 0]) } }
  // couleur : points éclairés du toit
  const col = IN.map(q => { const i = Math.floor((q[0] + ox - BX[0]) / PAS), j = Math.floor((q[1] + oy - BX[1]) / PAS), k = (j * WN + i) * 3; return [RGB[k], RGB[k + 1], RGB[k + 2]] }).sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]).slice(IN.length * .4 | 0, IN.length * .9 | 0), mc = i => { const v = col.map(c => c[i]).sort((a, b) => a - b); return v[v.length >> 1] };
  return { ox, oy, P, F, cells, walls, Zc: cells.map(([p], i) => p.map(q => zc(i, q[0], q[1]))), ch: ch.slice(0, 7), e, med, q80, c: [mc(0), mc(1), mc(2)], plat: cells.every(c => F[c[1]][0] === 0 && F[c[1]][1] === 0), sol }
}
// ---------- BDNB : contours en Lambert 93 -> repère du jeu
const LN = .7256077650, LC = 11754255.426, XS = 700000, YS = 12655612.050, EX = .08181919106;
const l93 = (X, Y) => { const R = Math.hypot(X - XS, Y - YS), g = Math.atan((X - XS) / (YS - Y)), lon = 3 + g / LN * 180 / Math.PI, iso = -Math.log(R / LC) / LN; let f = 2 * Math.atan(Math.exp(iso)) - Math.PI / 2; for (let i = 0; i < 8; i++) f = 2 * Math.atan(((1 + EX * Math.sin(f)) / (1 - EX * Math.sin(f))) ** (EX / 2) * Math.exp(iso)) - Math.PI / 2; return px(lon, f * 180 / Math.PI) };
const lignes = f => rl.createInterface({ input: fs.createReadStream(f) }), FF = new Map(); let H = null;
for await (const l of lignes('bdnb/batiment_groupe_ffo_bat.csv')) { const q = l.split(';'); if (!H) { H = q; continue } FF.set(q[0], { an: +q[H.indexOf('annee_construction')] || 0, mur: q[H.indexOf('mat_mur_txt')], toit: q[H.indexOf('mat_toit_txt')] }) }
const GR = new Map(); let nB = 0; for await (const l of lignes('bdnb/batiment_construction.csv')) { const m = l.match(/^"MULTIPOLYGON \(\(\(([^)]*)\).*?";([^;]*);([^;]*);/); if (!m || !FF.has(m[3])) continue; const p = m[1].split(',').map(q => l93(...q.trim().split(' ').map(Number))); if (p[0][0] < BX[0] - 100 || p[0][0] > BX[2] + 100 || p[0][1] < BX[1] - 100 || p[0][1] > BX[3] + 100) continue; nB++; const xs = p.map(q => q[0]), ys = p.map(q => q[1]), o = { p, f: FF.get(m[3]) }; for (let j = Math.floor(Math.min(...ys) / 32); j <= Math.max(...ys) / 32; j++) for (let i = Math.floor(Math.min(...xs) / 32); i <= Math.max(...xs) / 32; i++) { const k = i + '_' + j; if (!GR.has(k)) GR.set(k, []); GR.get(k).push(o) } }
console.log('BDNB dans le centre', nB);
const code = (t, M) => { for (const w of (t || '').split(' - ')) for (const k in M) if (w.startsWith(k)) return M[k]; return 0 }, MT = { TUILE: 1, ARDOISE: 2, ZINC: 3, BETON: 4 }, MM = { PIERRE: 1, MEULIERE: 2, BETON: 3, BRIQUE: 4, AGGLO: 5, BOIS: 6 };
// ---------- tout le centre
const OUT = {}, stat = {}, dbg = []; let n = 0, joint = 0; const errs = [];
for (const f of JSON.parse(fs.readFileSync('ign_batiment.json')).features) for (const g of rings(f.geometry)) { const c0 = px(g[0][0], g[0][1]); if (c0[0] < BX[0] || c0[0] > BX[2] || c0[1] < BX[1] || c0[1] > BX[3]) continue; const p = ring(g, .35); if (!p || p.some(q => q[0] < BX[0] + 3 || q[0] > BX[2] - 3 || q[1] < BX[1] + 3 || q[1] > BX[3] - 3)) continue; n++;
  let pt = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; if (!inP(...pt, p)) { const u = [(p[0][0] + p[2 % p.length][0]) / 2, (p[0][1] + p[2 % p.length][1]) / 2]; if (inP(...u, p)) pt = u }
  const bd = (GR.get(Math.floor(pt[0] / 32) + '_' + Math.floor(pt[1] / 32)) || []).find(o => inP(...pt, o.p)); if (bd) joint++;
  const t = toit(p, (f.properties.hauteur || 6) + 1); stat[t.non || 'ok'] = (stat[t.non || 'ok'] || 0) + 1; const rm = bd ? code(bd.f.toit, MT) : 0, wm = bd ? code(bd.f.mur, MM) : 0, an = bd ? bd.f.an : 0;
  const rec = { rm, wm, an }; if (!t.non) { errs.push(t.med); const d = v => Math.round(v * 10), X = v => d(v); rec.h = r1(t.e); rec.c = t.c; rec.plat = t.plat ? 1 : 0;
    rec.t = t.cells.map(([q], i) => q.flatMap((v, k) => [X(v[0]), X(v[1]), d(t.Zc[i][k] - t.e)])); for (const [cle, ext] of [['w', 1], ['wi', 0]]) rec[cle] = t.walls.filter(v => v[6] === ext).flatMap(([a, b, za, zb, la, lb, o]) => [X(a[0]), X(a[1]), d(za - t.e), d(la - t.e), X(b[0]), X(b[1]), d(zb - t.e), d(lb - t.e)]); rec.ch = t.ch.flatMap(c => [X(c[0]), X(c[1]), d(c[2] - t.e)]) }
  OUT[p[0].join('_') + '_' + p[1].join('_') + '_' + p.length] = rec; dbg.push({ p, t, h: f.properties.hauteur, m: rm || +(String(f.properties.materiaux_de_la_toiture || '0')[0]) }) }
errs.sort((a, b) => a - b); console.log({ n, joint, stat, ecartMedian: errs[errs.length >> 1]?.toFixed(3), cellules: (Object.values(OUT).reduce((s, r) => s + (r.t?.length || 0), 0) / errs.length).toFixed(1) });
fs.writeFileSync('toits_laser.json', JSON.stringify(OUT)); console.log('octets', fs.statSync('toits_laser.json').size);
// couleur mesurée selon le matériau connu
{ const G = {}; for (const o of dbg) if (!o.t.non && o.m) (G[o.m] ??= []).push(o.t.c); for (const k in G) { const q = (i, u) => { const v = G[k].map(c => i < 3 ? c[i] : c[0] - c[2]).sort((a, b) => a - b); return v[v.length * u | 0] }; console.log('matériau', k, G[k].length, 'médiane', q(0, .5), q(1, .5), q(2, .5), 'rouge-bleu 10/50/90 %', q(3, .1), q(3, .5), q(3, .9)) } }
if (process.argv[2]) { const D = dbg.map(({ p, t, h }) => ({ p, h, non: t.non, med: t.med, cells: t.cells?.map(([q, m]) => [q.map(v => [v[0] + t.ox, v[1] + t.oy]), t.F[m]]), ch: t.ch?.map(c => [c[0] + t.ox, c[1] + t.oy]) })); fs.writeFileSync('laser/debug.json', JSON.stringify({ BX, WN, D })); fs.writeFileSync('laser/z.bin', Buffer.from(Z.buffer)) }
