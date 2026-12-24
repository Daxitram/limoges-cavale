// Convertit les données IGN des 20 communes de Limoges Métropole (+ OSM du centre) en blocs de 1024 m pour le jeu.
// Sortie : ../../ville/base.json (réseau routier, lieux, relief grossier) et ../../ville/b_I_J.json (un fichier par bloc).
import { buildRails, Grid, widen } from './rails.mjs';
import { DALLE, onSlab, cutBridge } from './gare.mjs';
import { buildWater } from './eau.mjs';
import { passerelles } from './passerelles.mjs';
import fs from 'node:fs';
const meta = JSON.parse(fs.readFileSync('dem_meta.json'));
const { S, W, N, E } = meta, LAT0 = (S + N) / 2;
const KX = 111320 * Math.cos(LAT0 * Math.PI / 180), KY = 110574;
const px = (lon, lat) => [(lon - W) * KX, (N - lat) * KY];
const r1 = v => Math.round(v * 10) / 10;
const WM = r1((E - W) * KX), HM = r1((N - S) * KY);
const BS = 1024, NBX = Math.ceil(WM / BS), NBY = Math.ceil(HM / BS);
const OUT = '../../metro';
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.json')) fs.unlinkSync(OUT + '/' + f); // le dossier photo/ reste
const memo = {}, load1 = f => memo[f] || (memo[f] = load(f));
const load = f => JSON.parse(fs.readFileSync(f)).features;

// ---------- géométrie
function dp(pts, eps) {
  if (pts.length < 3) return pts;
  let md = 0, mi = 0; const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1]; const L = Math.hypot(bx - ax, by - ay);
  for (let i = 1; i < pts.length - 1; i++) { const d = L < 1e-6 ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay) : Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / L; if (d > md) { md = d; mi = i } }
  if (md > eps) return dp(pts.slice(0, mi + 1), eps).slice(0, -1).concat(dp(pts.slice(mi), eps));
  return [pts[0], pts[pts.length - 1]];
}
const flat = pts => pts.flatMap(p => [r1(p[0]), r1(p[1])]);
function ring(coords, eps) { let p = coords.map(c => px(c[0], c[1])); if (p.length > 1 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p.pop(); p = p.length > 4 ? dp(p.concat([p[0]]), eps).slice(0, -1) : p; return p.length >= 3 ? flat(p) : null }
const geoRings = g => !g ? [] : g.type === 'Polygon' ? [g.coordinates[0]] : g.type === 'MultiPolygon' ? g.coordinates.map(p => p[0]) : [];
const geoLines = g => !g ? [] : g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
function bbox(a) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y0 = Math.min(y0, a[i + 1]); y1 = Math.max(y1, a[i + 1]) } return [x0, y0, x1, y1] }
function inPoly(x, y, a) { let c = false; for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) { const xi = a[i], yi = a[i + 1], xj = a[j], yj = a[j + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c } return c }
const centroid = a => { let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1] } return [x / (a.length / 2), y / (a.length / 2)] };
const area = a => { let s = 0; for (let i = 0; i < a.length; i += 2) { const k = (i + 2) % a.length; s += a[i] * a[k + 1] - a[k] * a[i + 1] } return Math.abs(s) / 2 };

// ---------- commune (+ 250 m de marge) : grille de présence à 32 m
const coms = load('communes.json').map(f => ({ n: f.properties.nom_officiel, rings: geoRings(f.geometry).map(r => flat(r.map(c => px(c[0], c[1])))) }));
const comRings = coms.flatMap(c => c.rings);
const MG = 32, MNX = Math.ceil(WM / MG), MNY = Math.ceil(HM / MG), inside = new Uint8Array(MNX * MNY);
for (let j = 0; j < MNY; j++) for (let i = 0; i < MNX; i++) if (comRings.some(r => inPoly(i * MG + 16, j * MG + 16, r))) inside[j * MNX + i] = 1;
{ const R = 8; const src = inside.slice(); for (let j = 0; j < MNY; j++) for (let i = 0; i < MNX; i++) if (src[j * MNX + i]) for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < MNX && y < MNY && a * a + b * b <= R * R) inside[y * MNX + x] = 1 } }
const inCity = (x, y) => { const i = x / MG | 0, j = y / MG | 0; return i >= 0 && j >= 0 && i < MNX && j < MNY && inside[j * MNX + i] === 1 };
const touchesCity = a => { const c = centroid(a); if (inCity(c[0], c[1])) return true; for (let i = 0; i < a.length; i += 8) if (inCity(a[i], a[i + 1])) return true; return false };

// ---------- altitude IGN
const dem = new Float32Array(fs.readFileSync('dem.bin').buffer.slice(0));
let zmin = 1e9; for (const z of dem) if (z > -100) zmin = Math.min(zmin, z); zmin = Math.floor(zmin);
const demAt = (x, y) => { const fx = Math.max(0, Math.min(meta.nx - 1.001, x / meta.step)), fy = Math.max(0, Math.min(meta.ny - 1.001, y / meta.step)); const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, n = meta.nx; const v = k => dem[k] > -100 ? dem[k] : zmin;
  return (v(j * n + i) * (1 - tx) + v(j * n + i + 1) * tx) * (1 - ty) + (v((j + 1) * n + i) * (1 - tx) + v((j + 1) * n + i + 1) * tx) * ty };

// ---------- blocs
const blocks = new Map();
const blk = (i, j) => { const k = i + '_' + j; let b = blocks.get(k); if (!b) blocks.set(k, b = { i, j, roads: [], rails: [], water: [], parks: [], woods: [], pitches: [], plazas: [], parking: [], bld: [], bridges: [], tunnels: [], mon: [], hedge: [], urb: [] }); return b };
// marge M : un objet touchant un bloc à moins de M mètres y est recopié (24 m pour les routes, qui modèlent le terrain autour d'elles)
function spread(a, fn, M = 8) { const bb = bbox(a); for (let j = Math.max(0, Math.floor((bb[1] - M) / BS)); j <= Math.min(NBY - 1, Math.floor((bb[3] + M) / BS)); j++) for (let i = Math.max(0, Math.floor((bb[0] - M) / BS)); i <= Math.min(NBX - 1, Math.floor((bb[2] + M) / BS)); i++) fn(blk(i, j), i, j) }
// grands polygones (bois, eau) : découpés au bord du bloc, avec 24 m de marge pour que la coupe reste invisible
function clip(a, i, j) {
  const m = 24, B = [i * BS - m, j * BS - m, (i + 1) * BS + m, (j + 1) * BS + m];
  for (let e = 0; e < 4 && a.length; e++) {
    const ax = e % 2, lim = B[e], ok = (x, y) => e < 2 ? (ax ? y : x) >= lim : (ax ? y : x) <= lim, o = [];
    for (let k = 0, n = a.length; k < n; k += 2) {
      const x = a[k], y = a[k + 1], p = (k + n - 2) % n, X = a[p], Y = a[p + 1], A = ok(x, y), C = ok(X, Y);
      if (A !== C) { const t = ax ? (lim - Y) / (y - Y) : (lim - X) / (x - X); o.push(r1(X + (x - X) * t), r1(Y + (y - Y) * t)) }
      if (A) o.push(x, y);
    }
    a = o;
  }
  return a.length >= 6 ? a : null;
}
const spreadClip = (a, key) => spread(a, (b, i, j) => { const bb = bbox(a), c = a.length > 12 && (bb[0] < i * BS || bb[1] < j * BS || bb[2] > (i + 1) * BS || bb[3] > (j + 1) * BS) ? clip(a, i, j) : a; if (c) b[key].push(c) });
const ownerOf = a => { const c = centroid(a); return [clampI(Math.floor(c[0] / BS), NBX), clampI(Math.floor(c[1] / BS), NBY)] };
const clampI = (v, n) => Math.max(0, Math.min(n - 1, v));

// ---------- bâtiments IGN
// [hauteur gouttière, nature, contour, hauteur toit (-1 inconnue), étages, drapeaux (1 commerce, 2 annexe), mat. toit, mat. murs, propriétaire (1 = dessiné par ce bloc)]
const bldAll = []; // {a, p, rec}
let nb = 0;
const PAS = passerelles(px, zmin);
for (const f of load('ign_batiment.json')) {
  const p = f.properties; let h = p.hauteur;
  if (!h) h = p.nombre_d_etages ? p.nombre_d_etages * 3 + 1 : 6;
  const nat = /glise|Chapelle/.test(p.nature) ? 1 : /Tour/.test(p.nature) ? 2 : /Industriel|agricole|Serre|Silo/.test(p.nature) ? 3 : 0;
  let rh = -1;
  if (p.altitude_maximale_toit && p.altitude_minimale_toit) rh = p.altitude_maximale_toit - p.altitude_minimale_toit;
  else if (p.altitude_maximale_toit && p.altitude_minimale_sol) rh = Math.max(0, p.altitude_maximale_toit - (p.altitude_minimale_sol + h));
  rh = rh < 0 ? -1 : Math.min(16, r1(rh));
  const use = (p.usage_1 || '') + (p.usage_2 || '');
  const flags = (/Commercial/.test(use) ? 1 : 0) | (/Annexe/.test(p.usage_1 || '') ? 2 : 0);
  const rm = +(String(p.materiaux_de_la_toiture || '0')[0]) || 0, wm = +(String(p.materiaux_des_murs || '0')[0]) || 0;
  for (const rg of geoRings(f.geometry)) {
    let a = ring(rg, .35); if (!a || !touchesCity(a)) continue;
    const ps = PAS.find(q => inPoly(q.in[0], q.in[1], a)); if (ps) { a = ps.reste.a; h = ps.reste.h; ps.ok = 1; console.log('passerelle mise en l’air', ps.axe.map(Math.round).join()) }
    const rec = [r1(Math.max(2.5, h)), nat, a, rh, p.nombre_d_etages || 0, flags, rm, wm];
    bldAll.push({ a, p, rec }); nb++;
  }
}

// ---------- OSM du centre (lieux nommés, places, parkings, terrains)
const osm = JSON.parse(fs.readFileSync('../osm.json')).elements;
const osmPois = new Map();
const centreOf = el => el.type === 'node' ? px(el.lon, el.lat) : el.bounds ? px((el.bounds.minlon + el.bounds.maxlon) / 2, (el.bounds.minlat + el.bounds.maxlat) / 2) : null;
const extra = { plazas: [], parking: [], pitches: [] };
for (const el of osm) {
  const t = el.tags || {};
  if (el.type === 'way' && el.geometry) {
    const pts = el.geometry.map(g => px(g.lon, g.lat));
    if (t.highway === 'pedestrian' && t.area === 'yes' || t.place === 'square') { const a = flat(pts); if (a.length >= 6) extra.plazas.push(a) }
    if (t.leisure === 'pitch' || t.leisure === 'stadium') extra.pitches.push(flat(pts));
    if (t.amenity === 'parking' && t.parking !== 'underground' && t.parking !== 'multi-storey') extra.parking.push(flat(pts));
  }
  if (t.name) { const c = centreOf(el); if (c && !osmPois.has(t.name)) osmPois.set(t.name, c) }
}

// ---------- routes IGN
const ABR = { R: 'Rue', AV: 'Avenue', BD: 'Boulevard', PL: 'Place', IMP: 'Impasse', ALL: 'Allée', CHE: 'Chemin', RTE: 'Route', QU: 'Quai', QUAI: 'Quai', SQ: 'Square', CRS: 'Cours', PAS: 'Passage', RPT: 'Rond-point', VC: 'Voie', CITE: 'Cité', CHEM: 'Chemin', SEN: 'Sentier', PONT: 'Pont', RLE: 'Ruelle', VOIE: 'Voie', ESP: 'Esplanade', PRV: 'Parvis', CTRE: 'Centre', LOT: 'Lotissement', HAM: 'Hameau', RES: 'Résidence', DOM: 'Domaine', PARC: 'Parc', PROM: 'Promenade', TSSE: 'Terrasse', TRA: 'Traverse', CAR: 'Carrefour', ZA: 'ZA', ZI: 'ZI', ZAC: 'ZAC' };
const LOW = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'et', 'à', 'au', 'aux', "d'", "l'", 'sur', 'en']);
function nameOf(p) {
  let n = p.nom_voie_ban_gauche || p.nom_voie_ban_droite;
  if (n) return n[0].toUpperCase() + n.slice(1);
  n = p.nom_collaboratif_gauche || p.nom_collaboratif_droite || '';
  if (!n) return '';
  const w = n.toLowerCase().split(' ');
  return w.map((x, i) => i === 0 && ABR[x.toUpperCase()] ? ABR[x.toUpperCase()] : LOW.has(x) && i > 0 ? x : x.replace(/(^|[-'])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())).join(' ');
}
const DEFW = [11, 9, 7.5, 6, 5, 3.5, 6, 2.4];
const drive = [], roadsByName = new Map();
// limitations de vitesse (km/h), d'après le plan de la Ville de Limoges (2021) : grand centre-ville à 30,
// hyper-centre et quartier de la Cathédrale à 20, voies secondaires à 30, grands axes à 50 ; A20 à 90 dans la traversée ; hors agglomération 80
// (centres notés dans l'ancien repère de la commune, boîte S 45.788 / N 45.929 / W 1.146, puis convertis)
const oldPx = ([x, y, r]) => [...px(1.146 + x / (111320 * Math.cos(45.8585 * Math.PI / 180)), 45.929 - y / 110574), r];
const ZONE30 = oldPx([8950, 10800, 760]), ZONE20 = [[8830, 10800, 250], [9350, 11067, 200]].map(oldPx);
const inC = (x, y, z) => Math.hypot(x - z[0], y - z[1]) < z[2];
function limitOf(c, imp, urb, a, nat) { let sx = 0, sy = 0; const n = a.length / 2; for (let i = 0; i < a.length; i += 2) { sx += a[i]; sy += a[i + 1] } const x = sx / n, y = sy / n;
  if (/autoroutier/.test(nat)) { const d = Math.hypot(x - ZONE30[0], y - ZONE30[1]); return d < 5000 ? 90 : d < 9000 ? 110 : 130 } if (/Bretelle/.test(nat)) return 50;
  if (!urb) return imp <= 3 ? 80 : 50;
  if (ZONE20.some(z => inC(x, y, z))) return 20;
  if (inC(x, y, ZONE30)) return 30;
  return imp <= 3 ? 50 : 30 }
let nr = 0;
const bridgePieces = [], profs = [], tunnels = [];
// passage souterrain : vrai tunnel si le terrain passe au moins 3,9 m au-dessus de la ligne tirée entre ses deux bouts
const lowZ = (x, y) => { let m = 1e9; for (let a = 0; a < 16; a++) m = Math.min(m, demAt(x + Math.cos(a * Math.PI / 8) * 14, y + Math.sin(a * Math.PI / 8) * 14)); return m };
function tunnelKind(P) { const n = P.length, A = P[0], B = P[n - 1]; let L = 0; const c = [0]; for (let i = 1; i < n; i++) c.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  if (L < 20) return 0; const za = Math.min(demAt(...A), lowZ(...A)), zb = Math.min(demAt(...B), lowZ(...B)); let cov = -9;
  for (let i = 1; i < n; i++) for (let k = 0; k <= 10; k++) { const t = k / 10, x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t, d = c[i - 1] + (c[i] - c[i - 1]) * t; cov = Math.max(cov, demAt(x, y) - za - (zb - za) * d / L) } return cov }
for (const f of load('ign_troncon_de_route.json')) {
  const p = f.properties;
  if (p.fictif === true || p.fictif === 'true') continue;
  const pos0 = +p.position_par_rapport_au_sol || 0;
    const imp = +p.importance || 6, nat = p.nature || '';
  let c;
  if (/autoroutier/.test(nat)) c = 0;
  else if (/Sentier|Chemin|Escalier|Piste cyclable/.test(nat)) c = 7;
  else if (/empierrée/.test(nat)) c = 5;
  else c = [0, 0, 0, 1, 2, 3, 4][Math.min(6, imp)];
  if (c < 7 && p.acces_vehicule_leger === 'Physiquement impossible') c = 6;
  if (/Bretelle/.test(nat)) c = Math.max(c, 1);
  if (pos0 < 0 && c > 4) continue; // chemins et sentiers souterrains
  let w = +p.largeur_de_chaussee || (+p.nombre_de_voies > 0 ? +p.nombre_de_voies * 3.1 : DEFW[c]);
  if (c <= 4) w = Math.max(3.5, Math.min(w, /2 chaussées/.test(nat) ? 9 : 16)); else if (c === 6) w = Math.max(w, 4); else w = Math.min(w, 3);
  const sens = p.sens_de_circulation || '';
  for (const [P0, pos] of geoLines(f.geometry).flatMap(ln => cutBridge(ln.map(q => px(q[0], q[1])), pos0))) {
    let P = P0;
    let ow = /direct/.test(sens) ? 1 : /inverse/.test(sens) ? -1 : 0;
    if (ow === -1) { P = P.slice().reverse(); ow = 1 }
    if (/Rond-point/.test(nat)) ow = ow || 0;
    const a = flat(dp(P, .25));
    if (!touchesCity(a)) continue;
    let tn = 0; if (pos < 0) { const cov = tunnelKind(P); tn = cov >= 3.9 ? 1 : 0; console.log(tn ? 'TUNNEL' : 'au sol', nat, nameOf(p), P[0].map(Math.round).join(), 'couverture', cov.toFixed(1)); if (!tn && cov >= 3) continue }
    const lim = c <= 5 ? limitOf(c, imp, p.urbain === true || p.urbain === 'true', a, nat) : 0;
    const rec = [c, r1(w), ow, nameOf(p), a, pos > 0 ? 1 : 0, lim];
    if (tn) { tunnels.push(rec); profs.push(rec); drive.push({ P: dp(P, .3), ow, w: r1(w), lim, c, lv: -1 }); continue }
    spread(a, b => b.roads.push(rec), 24); nr++; if (c <= 5 && !rec[5]) profs.push(rec);
    if (rec[3]) { if (!roadsByName.has(rec[3])) roadsByName.set(rec[3], []); roadsByName.get(rec[3]).push(a) }
    if (pos > 0 && c <= 6) bridgePieces.push([r1(w), a, rec[3]])
    if (c <= 4 && p.acces_vehicule_leger !== 'Physiquement impossible') drive.push({ P: dp(P, .3), ow, w: r1(w), lim, c, lv: pos > 0 ? 1 : 0 });
  }
}
// ponts : les morceaux qui se suivent (bout à bout, sans autre embranchement) sont réunis en un seul tablier
{
  const K = (x, y) => Math.round(x * 2) + ',' + Math.round(y * 2), ends = new Map();
  const reg = (q, k) => { if (!ends.has(k)) ends.set(k, []); ends.get(k).push(q) };
  for (const q of bridgePieces) { const a = q[1]; reg(q, K(a[0], a[1])); reg(q, K(a[a.length - 2], a[a.length - 1])) }
  const used = new Set(); let merged = 0;
  const rev = a => { const o = []; for (let i = a.length - 2; i >= 0; i -= 2) o.push(a[i], a[i + 1]); return o };
  for (const q0 of bridgePieces) {
    if (used.has(q0)) continue; used.add(q0); let pts = q0[1].slice(), w = q0[0], name = q0[2];
    for (const fwd of [1, 0]) for (;;) {
      const x = fwd ? pts[pts.length - 2] : pts[0], y = fwd ? pts[pts.length - 1] : pts[1], L = ends.get(K(x, y)).filter(q => !used.has(q));
      if (ends.get(K(x, y)).length !== 2 || L.length !== 1) break;
      const q = L[0]; used.add(q); merged++; let a = q[1];
      const startsHere = K(a[0], a[1]) === K(x, y);
      if (fwd) { if (!startsHere) a = rev(a); pts = pts.concat(a.slice(2)) } else { if (startsHere) a = rev(a); pts = a.slice(0, -2).concat(pts) }
      w = Math.max(w, q[0]); name = name || q[2];
    }
    const o = ownerOf(pts); blk(o[0], o[1]).bridges.push([w, pts, name]);
  }
  console.log('ponts', bridgePieces.length, 'morceaux réunis', merged);
}
// ---------- voies ferrées, eau, végétation, sport, parkings, cimetières
// au sol : [tracé, altitudes cm, largeur, nb de voies, caténaire, bout 0, bout 1] (bout : 1 pont, -1 tunnel : le remblai s'arrête net) ; ponts-rails et tunnels rejoignent ceux des routes
const demZ = (x, y) => demAt(x, y) - zmin, RAIL = buildRails(load('ign_troncon_de_voie_ferree.json'), { px, geoLines, dp, demZ, roads: profs.filter(r => !tunnels.includes(r)), bridges: [...blocks.values()].flatMap(b => b.bridges), inside: p => inCity(p[0], p[1]) });
const abs = z => { let v = 0; return z.map(d => v += d) };
for (const r of RAIL.ground) spread(flat(r.P), b => b.rails.push([flat(r.P), r.z, r.w, r.n, r.el, r.e0, r.e1]), 24);
for (const r of RAIL.decks) { const a = flat(r.P), o = ownerOf(a); blk(o[0], o[1]).bridges.push([r.w, a, '', abs(r.z), [r.n, r.hl, r.hr, r.el]]) }
for (const r of RAIL.tunnels) { const a = flat(r.P); spread(a, b => b.tunnels.push([r.w, a, '', abs(r.z), r.H || 5.8, 1, r.n].concat(r.H ? [1] : [])), 40); console.log('tunnel ferroviaire', r.L.toFixed(0) + ' m', a[0], a[1]) }
// carte générale : eau et grands espaces verts simplifiés, pour la grande carte du jeu
const mapW = [], mapG = [];const areaOf = a => { let s = 0; for (let i = 0; i < a.length; i += 2) { const k = (i + 2) % a.length; s += a[i] * a[k + 1] - a[k] * a[i + 1] } return Math.abs(s) / 2 };
const EAU = [];
for (const f of load('ign_surface_hydrographique.json')) for (const rg of geoRings(f.geometry)) { const a = ring(rg, .5); if (a && touchesCity(a)) { EAU.push([a, /Ecoulement/.test(f.properties.nature || '')]); spreadClip(a, 'water'); const m = ring(rg, 4); if (m && areaOf(m) > 600) mapW.push(m) } }
for (const f of load('ign_zone_de_vegetation.json')) {
  const n = f.properties.nature || '';
  if (n === 'Haie') { // haies du bocage : un arbuste tous les 14 m de contour (les deux côtés alternent)
    for (const rg of geoRings(f.geometry)) { const a = ring(rg, 1); if (!a) continue; let d = 7;
      for (let i = 0; i < a.length; i += 2) { const k = (i + 2) % a.length, L = Math.hypot(a[k] - a[i], a[k + 1] - a[i + 1]);
        for (; d < L; d += 14) { const x = a[i] + (a[k] - a[i]) * d / L, y = a[i + 1] + (a[k + 1] - a[i + 1]) * d / L; if (!inCity(x, y)) continue; const bi = Math.floor(x / BS), bj = Math.floor(y / BS); if (bi >= 0 && bj >= 0 && bi < NBX && bj < NBY) blk(bi, bj).hedge.push(Math.round(x - bi * BS), Math.round(y - bj * BS)) }
        d -= L } }
    continue }
  const wood = /Forêt|Bois|Peupleraie|Lande ligneuse/.test(n);
  for (const rg of geoRings(f.geometry)) { const a = ring(rg, wood ? 1.5 : .8); if (a && touchesCity(a)) { spreadClip(a, wood ? 'woods' : 'parks'); const m = ring(rg, 6); if (m && areaOf(m) > 15000) mapG.push(m) } }
}
for (const f of load('ign_terrain_de_sport.json')) for (const rg of geoRings(f.geometry)) { const a = ring(rg, .4); if (a && touchesCity(a)) spread(a, b => b.pitches.push(a)) }
for (const f of load('ign_cimetiere.json')) for (const rg of geoRings(f.geometry)) { const a = ring(rg, .5); if (a && touchesCity(a)) spread(a, b => b.plazas.push(a)) }
for (const f of load('ign_equipement_de_transport.json')) { if (!/Parking/.test(f.properties.nature || '')) continue; for (const rg of geoRings(f.geometry)) { const a = ring(rg, .4); if (a && touchesCity(a)) spread(a, b => b.parking.push(a)) } }
for (const k in extra) for (const a of extra[k]) if (a.length >= 6) spread(a, b => b[k].push(a));

// ---------- lieux nommés (contrats, étiquettes, réapparition)
const pois = [];
const WANT = [['Gare des bénédictins', 'Gare des Bénédictins'], ['Cathédrale Saint-Étienne'], ['Mairie de Limoges', 'Hôtel de Ville'], ['Halles centrales'],
  ['Place de la République'], ['Musée national Adrien Dubouché', 'Musée Adrien Dubouché'], ["Jardin de l'Évêché"], ['Champ de Juillet'], ["Jardin d'Orsay"],
  ['Pont Saint-Étienne'], ['Village de la Boucherie', 'Rue de la Boucherie'], ['Place Denis-Dussoubs'], ['Place Jourdan'],
  ['Basilique Saint-Michel-des-Lions', 'Saint-Michel-des-Lions'], ['Église Saint-Pierre-du-Queyroix', 'Saint-Pierre-du-Queyroix'], ['Opéra', 'Opéra de Limoges'],
  ['Musée des Beaux-Arts - Palais de l’Évêché', 'Musée des Beaux-Arts'], ['Crypte Saint-Martial'], ['Aquarium du Limousin'],
  ['Jardin du port du Naveix', 'Port du Naveix'], ['Place Fontaine des Barres'], ['Campus Centre-Ville', 'Université (campus centre)'], ['Place Saint-Pierre']];
for (const [k, label] of WANT) { const c = osmPois.get(k); if (c) pois.push([label || k, r1(c[0]), r1(c[1]), 1]) }
// mairies des autres communes : lieux importants, et position du nom de la commune sur la carte
for (const c of coms) {
  if (c.n === 'Limoges') { const h = osmPois.get('Mairie de Limoges'); if (h) c.m = h; continue }
  for (const f of load1('ign_zone_d_activite_ou_d_interet.json')) { const p = f.properties; if (p.nature !== 'Mairie' || /Annexe|Antenne/.test(p.toponyme || '')) continue; const rg = geoRings(f.geometry)[0]; if (!rg) continue; const q = centroid(flat(rg.map(z => px(z[0], z[1]))));
    if (c.rings.some(r => inPoly(q[0], q[1], r))) { c.m = q; pois.push(['Mairie ' + (/^Le /.test(c.n) ? 'du ' + c.n.slice(3) : /^[AEIOUÉ]/.test(c.n) ? "d'" + c.n : 'de ' + c.n), r1(q[0]), r1(q[1]), 1]); break } }
  if (!c.m) console.log('mairie introuvable', c.n);
}
const SKIPCAT = /Administratif|Gestion des eaux|Industriel|Infrastructure/;
for (const f of load('ign_zone_d_activite_ou_d_interet.json')) {
  const p = f.properties, n = p.toponyme; if (!n || SKIPCAT.test(p.categorie || '')) continue;
  const rg = geoRings(f.geometry)[0]; if (!rg) continue; const a = flat(rg.map(c => px(c[0], c[1]))); const c = centroid(a);
  if (!inCity(c[0], c[1]) || pois.some(q => q[0] === n || Math.hypot(q[1] - c[0], q[2] - c[1]) < 120)) continue;
  pois.push([n, r1(c[0]), r1(c[1]), 0]);
}

// bases des services (métiers du jeu) : casernes, commissariats et gendarmeries, hôpitaux
const bases = [];
for (const f of load1('ign_zone_d_activite_ou_d_interet.json')) {
  const p = f.properties, n = p.toponyme || ''; const rg = geoRings(f.geometry)[0]; if (!rg) continue;
  const k = p.nature === 'Caserne de pompiers' && n !== 'SDIS 87' ? 'pompier' : p.nature === 'Hôpital' && !/Esquirol/.test(n) ? 'hopital' : /^(Police|Gendarmerie)$/.test(p.nature) && /^(Commissariat|Gendarmerie d|Brigade|Bureau)/.test(n) ? 'police' : null; if (!k) continue;
  const c = centroid(flat(rg.map(z => px(z[0], z[1])))); if (!inCity(c[0], c[1])) continue;
  bases.push([k, n, r1(c[0]), r1(c[1])]); if (!pois.some(q => q[0] === n)) pois.push([n, r1(c[0]), r1(c[1]), 0]);
}
console.log('bases', bases.map(b => b[0] + ' ' + b[1]).join(' | '));

// ---------- réseau routier praticable : extrémités partagées = carrefours
const nkey = new Map(), gn = [], ge = [];
const node = q => { const k = Math.round(q[0] * 2) + ',' + Math.round(q[1] * 2); let id = nkey.get(k); if (id === undefined) { id = gn.length / 2; nkey.set(k, id); gn.push(r1(q[0]), r1(q[1])) } return id };
for (const d of drive) { const a = node(d.P[0]), b = node(d.P[d.P.length - 1]); if (a !== b || d.P.length > 2) ge.push([a, b, d.ow, d.w, flat(d.P), d.lim, d.c, d.lv]) }
// garder la plus grande composante connexe
{ const n = gn.length / 2, adj = Array.from({ length: n }, () => []); ge.forEach((e, i) => { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]) });
  const comp = new Int32Array(n).fill(-1); let best = -1, bestN = 0, cid = 0;
  for (let s = 0; s < n; s++) { if (comp[s] >= 0) continue; const st = [s]; comp[s] = cid; let cnt = 0; while (st.length) { const u = st.pop(); cnt++; for (const v of adj[u]) if (comp[v] < 0) { comp[v] = cid; st.push(v) } } if (cnt > bestN) { bestN = cnt; best = cid } cid++ }
  const remap = new Int32Array(n).fill(-1), nn = []; for (let i = 0; i < n; i++) if (comp[i] === best) { remap[i] = nn.length / 2; nn.push(gn[i * 2], gn[i * 2 + 1]) }
  const ne = ge.filter(e => comp[e[0]] === best).map(e => [remap[e[0]], remap[e[1]], e[2], e[3], e[4], e[5], e[6]].concat(e[7] ? [e[7]] : []));
  gn.length = 0; gn.push(...nn); ge.length = 0; ge.push(...ne);
}

// ---------- relief
const DS = 8, DN = BS / DS + 1; // relief des blocs : pas de 8 m, 129 x 129 points
const CS = 64, cnx = Math.ceil(WM / CS) + 1, cny = Math.ceil(HM / CS) + 1, cz = [];
for (let j = 0; j < cny; j++) for (let i = 0; i < cnx; i++) cz.push(Math.round((demAt(i * CS, j * CS) - zmin) * 10));

// ---------- monuments (repères dans le bloc propriétaire)
function obbOf(a) {
  const P = []; for (let i = 0; i < a.length; i += 2) P.push([a[i], a[i + 1]]);
  let best = null;
  for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length], an = Math.atan2(q[1] - P[i][1], q[0] - P[i][0]), c = Math.cos(an), s = Math.sin(an); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of P) { const u = p[0] * c + p[1] * s, v = -p[0] * s + p[1] * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v) } const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) best = { A, a: an, u0, u1, v0, v1 } }
  let { a: an, u0, u1, v0, v1 } = best;
  if (v1 - v0 > u1 - u0) { an += Math.PI / 2; [u0, u1, v0, v1] = [v0, v1, -u1, -u0] }
  const c = Math.cos(best.a), s = Math.sin(best.a), bc = [(best.u0 + best.u1) / 2, (best.v0 + best.v1) / 2];
  return { a: an, L: u1 - u0, W: v1 - v0, cx: bc[0] * c - bc[1] * s, cy: bc[0] * s + bc[1] * c };
}
const monOf = new Map();
// zones nommées IGN (pour les ancres « ign »)
const zonesIGN = new Map();
for (const f of load('ign_zone_d_activite_ou_d_interet.json')) { const n = f.properties.toponyme; const rg = geoRings(f.geometry)[0]; if (n && rg && !zonesIGN.has(n)) zonesIGN.set(n, flat(rg.map(c => px(c[0], c[1])))) }
const segDist = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)); return Math.hypot(ax + dx * t - x, ay + dy * t - y) };
function nearestRoadPoint(x, y) { let best = null, bd = 150; for (const d of drive) { const P = d.P; if (Math.abs(P[0][0] - x) > 600 || Math.abs(P[0][1] - y) > 600) continue; for (let i = 1; i < P.length; i++) { const dd = segDist(x, y, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]); if (dd < bd) { bd = dd; const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - P[i - 1][0]) * dx + (y - P[i - 1][1]) * dy) / L)); best = [P[i - 1][0] + dx * t, P[i - 1][1] + dy * t] } } } return best }
const recipesAll = JSON.parse(fs.readFileSync('../monuments.json')).monuments;
const used = new Set();
function resolve(m, forced) {
  const an = m.ancre || {};
  let cands = bldAll, pt = null, zone = null;
  if (forced) { cands = [forced]; pt = centroid(forced.a) }
  else if (an.ign) { zone = zonesIGN.get(an.ign); if (!zone) { console.log('zone IGN introuvable', m.id, an.ign); return } pt = centroid(zone) }
  else pt = an.poi ? osmPois.get(an.poi) : px(an.lon, an.lat);
  if (!pt) { console.log('monument sans ancre', m.id); return }
  let best = null, bd = 1e9;
  for (const o of cands) {
    if (an.nature && !(o.p.nature || '').includes(an.nature)) continue;
    if (an.hmin && !(o.p.hauteur >= an.hmin)) continue;
    if (an.hmax && !(o.p.hauteur <= an.hmax)) continue;
    const c = centroid(o.a); if (!forced && (Math.abs(c[0] - pt[0]) > 400 || Math.abs(c[1] - pt[1]) > 400)) continue;
    let d;
    if (zone) { if (!inPoly(c[0], c[1], zone)) continue; d = an.choix === 'plus haut' ? -o.p.hauteur : -area(o.a) } // le plus grand (ou le plus haut) de la zone
    else d = inPoly(pt[0], pt[1], o.a) ? 0 : Math.hypot(c[0] - pt[0], c[1] - pt[1]);
    if (d < bd) { bd = d; best = o }
  }
  if (!best || (!zone && bd > 80)) { console.log('monument non trouvé', m.id, bd); return }
  if (used.has(best) && !m.partage) { console.log('bâtiment déjà pris', m.id); return }
  used.add(best);
  const o = obbOf(best.a);
  if (m.orient === 'ouest' && Math.cos(o.a) < 0) o.a += Math.PI;
  let ux = Math.cos(o.a), uy = Math.sin(o.a), vx = -uy, vy = ux;
  let at = (u, v) => [o.cx + ux * (u - .5) * o.L + vx * (v - .5) * o.W, o.cy + uy * (u - .5) * o.L + vy * (v - .5) * o.W];
  // façade : le côté v = 0 (long) ou u = 0 (court) est tourné vers la rue la plus proche ou vers un lieu nommé
  if (m.facade) {
    const f = typeof m.facade === 'string' ? { vers: m.facade } : m.facade;
    let T = f.vers === 'rue' ? nearestRoadPoint(o.cx, o.cy) : (osmPois.get(f.vers) || (zonesIGN.get(f.vers) && centroid(zonesIGN.get(f.vers))));
    if (!T && roadsByName.has(f.vers)) { let bd = 1e9; for (const a of roadsByName.get(f.vers)) for (let i = 0; i < a.length; i += 2) { const d = Math.hypot(a[i] - o.cx, a[i + 1] - o.cy); if (d < bd) { bd = d; T = [a[i], a[i + 1]] } } } // une rue ou une place nommée
    if (T) { const court = f.cote === 'court'; const A = court ? at(0, .5) : at(.5, 0), B = court ? at(1, .5) : at(.5, 1);
      if (Math.hypot(B[0] - T[0], B[1] - T[1]) < Math.hypot(A[0] - T[0], A[1] - T[1])) { o.a += Math.PI; ux = -ux; uy = -uy; vx = -vx; vy = -vy } }
    else console.log('façade : repère introuvable', m.id, f.vers);
  }
  const z0 = z => z === 'gouttiere' ? 'g' : z === 'toit' ? 't' : z;
  const parts = [];
  for (const p of m.parts) {
    const l = p.lf != null ? p.lf * o.L : p.l, w = p.wf != null ? p.wf * o.W : p.w;
    if (p.t === 'contreforts') { const n = Math.max(1, Math.floor(l / p.ecart)); for (let k = 0; k <= n; k++) for (const side of [-1, 1]) { const u = p.u + (k / n - .5) * l / o.L, v = p.v + side * (w / 2 + p.saillie / 2) / o.W; const c = at(u, v); parts.push({ t: 'boite', x: r1(c[0]), y: r1(c[1]), a: o.a, l: p.l, w: p.saillie, z0: p.z0, h: p.h, col: p.col }) } continue }
    if (p.t === 'colonnade') { const n = p.n || 6; for (let k = 0; k < n; k++) { const u = n > 1 ? p.u + (k / (n - 1) - .5) * l / o.L : p.u; const c = at(u, p.v); parts.push({ t: 'prisme', x: r1(c[0]), y: r1(c[1]), a: 0, r: p.r || .45, n: 10, z0: z0(p.z0 ?? 0), h: p.h, col: p.col }) } continue }
    const c = at(p.u, p.v);
    parts.push({ t: p.t, x: r1(c[0]), y: r1(c[1]), a: +(o.a + (p.axe === 'v' ? Math.PI / 2 : 0)).toFixed(4), l: l && r1(l), w: w && r1(w), r: p.r, n: p.n, z0: z0(p.z0), h: p.h, col: p.col, win: p.fenetres ? 1 : 0 });
  }
  monOf.set(best, { id: m.id, mode: m.mode, mur: m.mur || null, plein: m.plein ? 1 : 0, parts });
  if (!forced) console.log('monument', m.id, 'L', o.L.toFixed(1), 'W', o.W.toFixed(1), zone ? 'zone' : 'dist ' + bd.toFixed(1));
}
for (const m of recipesAll) resolve(m);
// recettes automatiques : toute église ou chapelle sans recette reçoit toit à deux pans et clocher
let auto = 0;
for (const o of bldAll) {
  if (used.has(o) || !/glise|Chapelle/.test(o.p.nature || '')) continue;
  const ob = obbOf(o.a); if (ob.L < 12 || ob.W < 5) continue;
  const big = /glise/.test(o.p.nature) && ob.L > 25, W = ob.W, H = o.rec[0];
  const t = Math.min(big ? 9 : 4, W * .35), tu = (t / 2 + .5) / ob.L;
  const parts = [{ t: 'pignon', u: .5 + (big ? tu : 0), v: .5, l: ob.L * (big ? 1 - 2 * tu : 1) + .4, w: W + .6, z0: 'gouttiere', h: Math.min(12, W * .45), col: '#4a525e' }];
  if (big) parts.push({ t: 'boite', u: tu, v: .5, l: t, w: t, z0: 0, h: H + W * .45 + 6, col: '#c9bfae', fenetres: false },
    { t: 'pyramide', u: tu, v: .5, r: t * .72, n: 4, z0: H + W * .45 + 6, h: t * 1.6, col: '#4a525e' });
  else parts.push({ t: 'boite', u: .04, v: .5, l: 1.6, w: 1.6, z0: 'gouttiere', h: Math.min(12, W * .45) + 1.5, col: '#c9bfae' }, { t: 'pyramide', u: .04, v: .5, r: 1.2, n: 4, z0: H + Math.min(12, W * .45) + 1.5, h: 3, col: '#4a525e' });
  resolve({ id: 'auto-' + auto, mode: 'murs', facade: { vers: 'rue', cote: 'court' }, parts }, o); auto++;
}
console.log('églises et chapelles sans recette, traitées automatiquement :', auto);
// toits réels du centre (toits-laser.mjs) : ajoutés à la fin de l'enregistrement ; monuments, églises et gare gardent leur recette
// [gouttière, couleur, plat, pans, murs extérieurs, murs intérieurs, cheminées] et époque (1 avant 1850, 2 avant 1915, 3 avant 1946, 4 avant 1975, 5 avant 2000, 6 ensuite)
const LASER = fs.existsSync('toits_laser.json') ? JSON.parse(fs.readFileSync('toits_laser.json')) : {}; let nLas = 0, nEp = 0;
const PALT = { 1: [176, 100, 76], 2: [92, 100, 112], 3: [160, 167, 174], 4: [162, 162, 155] };
function reel(o) {
  if (monOf.has(o) || o.rec[1] === 1 || o.rec[1] === 4) return [];
  const a = o.a, q = LASER[a[0] + '_' + a[1] + '_' + a[2] + '_' + a[3] + '_' + a.length / 2]; if (!q) return [];
  const era = !q.an ? 0 : q.an < 1850 ? 1 : q.an < 1915 ? 2 : q.an < 1946 ? 3 : q.an < 1975 ? 4 : q.an < 2000 ? 5 : 6; if (era) nEp++;
  if (q.wm) o.rec[7] = q.wm; let rm = q.rm || o.rec[6]; if (!q.t) { if (rm) o.rec[6] = rm; return era ? [0, era] : [] }
  // la photo aérienne tranche quand le matériau est inconnu ou visiblement faux
  const [r, g, b] = q.c, rb = r - b, lum = (r + g + b) / 3; if (rm < 1 || rm > 4) rm = q.plat ? 4 : rb > 12 ? 1 : lum > 165 ? 3 : 2; else if (rm === 1 && rb < -4) rm = lum > 165 ? 3 : 2; else if (rm === 2 && rb > 28) rm = 1;
  o.rec[6] = rm; const k = q.plat ? .8 : .72, sat = rm === 1 ? 1.7 : 1.15, c = PALT[rm].map((v, i) => Math.max(40, Math.min(215, Math.round(v * (1 - k) + (lum + (q.c[i] - lum) * sat) * k)))); nLas++;
  return [[q.h, c[0] * 65536 + c[1] * 256 + c[2], q.plat, q.t, q.w, q.wi, q.ch], era];
}
// la gare : marquée pour son toit vert
const gare = osmPois.get('Limoges-Bénédictins') || osmPois.get('Gare des bénédictins');
for (const o of bldAll) {
  if (gare && Math.abs(o.a[0] - gare[0]) < 150 && inPoly(gare[0], gare[1], o.a)) o.rec[1] = 4;
  const ow = ownerOf(o.a), re = reel(o);
  spread(o.a, (b, i, j) => { const own = i === ow[0] && j === ow[1]; const idx = b.bld.length; b.bld.push(own ? o.rec.concat(1, re) : o.rec.concat(0, re.length && re[0] ? [[re[0][0]]] : [])); if (own && monOf.has(o)) b.mon.push({ ...monOf.get(o), b: idx }) });
}

console.log('toits réels', nLas, 'époques', nEp);
for (const q of PAS) { if (!q.ok) throw Error('passerelle : bâtiment introuvable'); spread(flat([[q.axe[0], q.axe[1]], [q.axe[2], q.axe[3]]]), b => (b.pas ||= []).push(q.rec)); for (const a of q.sol) spread(a, b => b.bld.push([4, 0, a, -1, 0, 0, 0, 0, 0])) }
// zones bâties : cases de 16 m autour des bâtiments groupés ; le sol y reste minéral, ailleurs c'est de la prairie
{
  const H = new Map(), hk = (x, y) => Math.floor(x / 45) * 4096 + Math.floor(y / 45), cell = new Set();
  const C = bldAll.map(o => centroid(o.a)); C.forEach((c, i) => { const k = hk(c[0], c[1]); if (!H.has(k)) H.set(k, []); H.get(k).push(i) });
  bldAll.forEach((o, i) => { const c = C[i], A = area(o.a); let n = 0;
    for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) for (const k of H.get(hk(c[0] + q * 45, c[1] + r * 45)) || []) if (Math.hypot(C[k][0] - c[0], C[k][1] - c[1]) < 45) n++;
    if (n < 5 && A < 500) return;
    const bb = bbox(o.a); for (let x = Math.floor(bb[0] / 16); x <= Math.floor(bb[2] / 16); x++) for (let y = Math.floor(bb[1] / 16); y <= Math.floor(bb[3] / 16); y++) cell.add(x + ',' + y) });
  for (const k of cell) { const [x, y] = k.split(',').map(Number), X = x * 16 + 8, Y = y * 16 + 8;
    for (let j = Math.floor((Y - 34) / BS); j <= Math.floor((Y + 34) / BS); j++) for (let i = Math.floor((X - 34) / BS); i <= Math.floor((X + 34) / BS); i++) if (blocks.has(i + '_' + j)) blk(i, j).urb.push(x - i * 64, y - j * 64) }
  console.log('cases bâties', cell.size);
}

// ---------- profil en long des routes : altitude tous les 10 m environ, lissée sur tout le réseau
// (filtre de Taubin : les bosses de moins de 100 m disparaissent, les vraies côtes restent ; carrefours partagés)
{
  const key = new Map(), Z = [], A = [], B = [], chains = [], slab = [];
  const pt = (x, y, shared) => { const k = shared && Math.round(x * 2) + ',' + Math.round(y * 2); if (shared && key.has(k)) return key.get(k); const id = Z.length; Z.push(demAt(x, y) - zmin); if (onSlab(x, y)) slab.push(id); if (shared) key.set(k, id); return id };
  for (const r of profs) { const a = r[4], n = a.length / 2, cum = [0]; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(a[i * 2] - a[i * 2 - 2], a[i * 2 + 1] - a[i * 2 - 1]));
    const L = cum[n - 1], N = Math.max(1, Math.ceil(L / 10)), ids = []; let i = 1;
    for (let k = 0; k <= N; k++) { const d = L * k / N; while (i < n - 1 && cum[i] < d) i++; const t = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); ids.push(pt(a[i * 2 - 2] + (a[i * 2] - a[i * 2 - 2]) * t, a[i * 2 - 1] + (a[i * 2 + 1] - a[i * 2 - 1]) * t, k === 0 || k === N)) }
    for (let k = 0; k < N; k++) if (ids[k] !== ids[k + 1]) { A.push(ids[k]); B.push(ids[k + 1]) } chains.push([r, ids]) }
  // abords des tunnels : le relief à 10 m mélange la tranchée et le dessus ; on repart du point bas voisin, puis pente douce ; plancher droit entre les deux bouts
  { const nb = Z.map(() => []), tset = new Set(tunnels); for (const [r, ids] of chains) { const a = r[4]; let L = 0; for (let i = 2; i < a.length; i += 2) L += Math.hypot(a[i] - a[i - 2], a[i + 1] - a[i - 1]); r.L = L; if (!tset.has(r)) for (let k = 1; k < ids.length; k++) { const d = L / (ids.length - 1); nb[ids[k]].push([ids[k - 1], d]); nb[ids[k - 1]].push([ids[k], d]) } }
    const fixed = new Map(); for (const [r, ids] of chains) if (tset.has(r)) for (const m of [ids[0], ids[ids.length - 1]]) { const D = new Map([[m, 0]]), q = [m]; while (q.length) { const u = q.shift(); for (const [v, d] of nb[u]) { const e = D.get(u) + d; if (e <= 32 && !(D.get(v) <= e)) { D.set(v, e); q.push(v) } } }
      let zc = 1e9; for (const v of D.keys()) zc = Math.min(zc, Z[v]); for (const [v, d] of D) { const t = zc + d * .03; if (Z[v] > t) fixed.set(v, Math.min(fixed.get(v) ?? 1e9, t)) } }
    for (const [v, z] of fixed) Z[v] = z; for (const [r, ids] of chains) if (tset.has(r)) { const N = ids.length - 1; /* routes au-dessus : au moins 4,6 m de couverture au milieu */ for (let k = 1; k < N; k++) Z[ids[k]] = Z[ids[0]] + (Z[ids[N]] - Z[ids[0]]) * k / N } }
  const n = Z.length, z0 = Float64Array.from(Z), z = Float64Array.from(Z), deg = new Float64Array(n), s = new Float64Array(n); for (let e = 0; e < A.length; e++) { deg[A[e]]++; deg[B[e]]++ }
  for (let it = 0; it < 120; it++) { s.fill(0); for (let e = 0; e < A.length; e++) { const a = A[e], b = B[e]; s[a] += z[b]; s[b] += z[a] } const f = it % 2 ? -.53 : .5; for (let i = 0; i < n; i++) if (deg[i]) z[i] += f * (s[i] / deg[i] - z[i]) }
  // passages sous les ponts : la route du dessous descend (pente de 7 % au plus) pour laisser 5,1 m sous le dessus du tablier
  { const seg = new Map(), tset = new Set(tunnels), nb = Z.map(() => []); for (const [r, ids] of chains) { if (tset.has(r)) continue; const p = r[4], d = r.L / (ids.length - 1); for (let k = 1; k < ids.length; k++) { nb[ids[k]].push([ids[k - 1], d]); nb[ids[k - 1]].push([ids[k], d]) }
      let S = 0; for (let k = 2; k < p.length; k += 2) { const l = Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]), e = [r, ids, k, S]; S += l; for (let x = Math.min(p[k], p[k - 2]) / 60 | 0; x <= (Math.max(p[k], p[k - 2]) / 60 | 0); x++) for (let y = Math.min(p[k + 1], p[k - 1]) / 60 | 0; y <= (Math.max(p[k + 1], p[k - 1]) / 60 | 0); y++) { const q = x + '_' + y; if (!seg.has(q)) seg.set(q, []); seg.get(q).push(e) } } }
    // dalle de la gare : ses rues sont à plat, les rues voisines la rejoignent (6 cm par mètre)
    { const dv = new Map(slab.map(i => [i, DALLE.z - z[i]])), q = [...slab], S = new Set(slab); while (q.length) { const a = q.shift(), da = dv.get(a); for (const [b, d] of nb[a]) { if (S.has(b)) continue; const e = Math.abs(da) - d * .06; if (e > .02 && e > Math.abs(dv.get(b) ?? 0) + .01) { dv.set(b, Math.sign(da) * e); q.push(b) } } } for (const [i, v] of dv) z[i] += v; console.log('gare : points sur la dalle', slab.length, 'raccordés', dv.size - slab.length) }
    const bank = (x, y, dx, dy) => { let h = -1e9; for (let k = 0; k <= 26; k += 1.5) { const v = onSlab(x + dx * k, y + dy * k) ? DALLE.z : demAt(x + dx * k, y + dy * k) - zmin; if (v > h + .05) h = v } return h };
    const low = new Map(), up = new Map(), endId = (P, i) => key.get(Math.round(P[i] * 2) + ',' + Math.round(P[i + 1] * 2)); let nc = 0, worst = 0;
    for (const b of blocks.values()) for (const [w, P, , RZ] of b.bridges) { const M = P.length; let L = 0; const c = [0]; for (let i = 2; i < M; i += 2) c.push(L += Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1])); const u = (i, j) => { const l = Math.hypot(P[i] - P[j], P[i + 1] - P[j + 1]) || 1; return [(P[i] - P[j]) / l, (P[i + 1] - P[j + 1]) / l] }; const h0 = RZ ? RZ[0] / 100 : bank(P[0], P[1], ...u(0, 2)), h1 = RZ ? RZ[RZ.length - 1] / 100 : bank(P[M - 2], P[M - 1], ...u(M - 2, M - 4));
      for (let i = 2; i < M; i += 2) { const ax = P[i - 2], ay = P[i - 1], bx = P[i], by = P[i + 1], C = new Set(); for (let x = Math.min(ax, bx) / 60 | 0; x <= (Math.max(ax, bx) / 60 | 0); x++) for (let y = Math.min(ay, by) / 60 | 0; y <= (Math.max(ay, by) / 60 | 0); y++) for (const e of seg.get(x + '_' + y) || []) C.add(e);
        for (const [r, ids, k, S] of C) { const p = r[4], cx = p[k - 2], cy = p[k - 1], dx = p[k], dy = p[k + 1], D = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (Math.abs(D) < 1e-6) continue; const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / D, v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / D; if (t < 0 || t > 1 || v < 0 || v > 1) continue; const s = c[i / 2 - 1] + (c[i / 2] - c[i / 2 - 1]) * t; if (s < Math.min(5, L * .3) || s > L - Math.min(5, L * .3)) continue;
          if (!RZ) for (const [i, h] of [[0, h0], [M - 2, h1]]) { const id = endId(P, i); if (id !== undefined && z[id] < h - .3 && z[id] > h - 6) up.set(id, h - .3) }
          const at = S + Math.hypot(dx - cx, dy - cy) * v, dd = r.L / (ids.length - 1), want = (RZ ? RZ[Math.round(s / L * (RZ.length - 1))] / 100 : h0 + (h1 - h0) * s / L + Math.min(1.6, L * .02) * Math.sin(Math.PI * s / L)) - 5.1, sn = Math.abs(D) / (Math.hypot(bx - ax, by - ay) * Math.hypot(dx - cx, dy - cy) || 1), half = Math.min(25, (w * .8 + 2) / Math.max(.3, sn)) + dd; let hit = 0;
          for (let q = 0; q < ids.length; q++) if (Math.abs(q * dd - at) <= half && z[ids[q]] > want) { const g = z[ids[q]] - want; worst = Math.max(worst, g); low.set(ids[q], Math.min(low.get(ids[q]) ?? 1e9, Math.max(want, z[ids[q]] - 6.5))); hit = 1 } nc += hit } } }
    // tunnels : plancher assez bas pour que la voûte passe sous les routes du dessus
    for (const [r, ids] of chains) { if (!tset.has(r)) continue; const P = r[4], M = P.length, hh = (r[0] === 0 ? 5.2 : 3.7) + .7; let need = 0, S0 = 0;
      for (let i = 2; i < M; i += 2) { const ax = P[i - 2], ay = P[i - 1], bx = P[i], by = P[i + 1], l = Math.hypot(bx - ax, by - ay), C = new Set(); for (let x = Math.min(ax, bx) / 60 | 0; x <= (Math.max(ax, bx) / 60 | 0); x++) for (let y = Math.min(ay, by) / 60 | 0; y <= (Math.max(ay, by) / 60 | 0); y++) for (const e of seg.get(x + '_' + y) || []) C.add(e);
        for (const [o, oi, k, S] of C) { const p = o[4], cx = p[k - 2], cy = p[k - 1], dx = p[k], dy = p[k + 1], D = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (Math.abs(D) < 1e-6) continue; const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / D, v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / D; if (t < 0 || t > 1 || v < 0 || v > 1) continue; const s = S0 + l * t; if (s < 3 || s > r.L - 3) continue;
          const at = (ids, f) => { const q = Math.min(ids.length - 2, f | 0); return z[ids[q]] + (z[ids[q + 1]] - z[ids[q]]) * (f - q) }; need = Math.max(need, at(ids, s / r.L * (ids.length - 1)) + hh - at(oi, (S + Math.hypot(dx - cx, dy - cy) * v) / o.L * (oi.length - 1))) } S0 += l }
      if (need > 0) { console.log('tunnel abaissé de', need.toFixed(1), r[3]); for (const i of ids) { z[i] -= need } for (const i of [ids[0], ids[ids.length - 1]]) low.set(i, Math.min(low.get(i) ?? 1e9, z[i])) } }
    const q = [...low.keys()]; let nd = 0; const ref = Float64Array.from(z); for (const [i, v] of low) z[i] = v; // l'écart s'éteint avec la distance, même dans une côte déjà raide
   
    // les bouts de pont gardent leur altitude ; la pente se raidit jusqu'à 13 % entre les deux s'il le faut
    const lock = new Map(slab.map(i => [i, DALLE.z])); for (const b of blocks.values()) for (const [, P, , RZ] of b.bridges) for (const i of RZ ? [] : [0, P.length - 2]) { const id = endId(P, i); if (id !== undefined && (!low.has(id) || up.has(id))) { low.delete(id); if (up.has(id)) z[id] = up.get(id); lock.set(id, z[id]) } }
    while (q.length) { const a = q.shift(); for (const [b, d] of nb[a]) { const t = Math.max(z[a] + d * .07, ref[b] + z[a] - ref[a] + d * .06); if (z[b] > t + .01 && !lock.has(b)) { z[b] = t; q.push(b); nd++ } } }
    { const q = [...lock.keys()]; while (q.length) { const a = q.shift(); for (const [b, d] of nb[a]) { const t = Math.min(z[a] - d * .08, ref[b] + z[a] - ref[a] - d * .06); if (z[b] < t - .01 && !low.has(b)) { z[b] = t; q.push(b) } } } } // passages à niveau : la route rejoint la hauteur des rails, l'écart s'éteint de 6 cm par mètre
    { const ch = new Map(chains), fx = new Map(); let mx = 0, no = 0; for (const c of RAIL.lc) { const ids = ch.get(c.r); if (!ids) continue; const p = c.r[4]; let S = 0; for (let k = 1; k < c.j; k++) S += Math.hypot(p[k * 2] - p[k * 2 - 2], p[k * 2 + 1] - p[k * 2 - 1]); S += Math.hypot(p[c.j * 2] - p[c.j * 2 - 2], p[c.j * 2 + 1] - p[c.j * 2 - 1]) * c.v; const f = S / c.r.L * (ids.length - 1), dd = c.r.L / (ids.length - 1), g = Math.abs(z[ids[Math.round(f)]] - c.z); mx = Math.max(mx, g); if (g > 7) { no++; c.no = 1; console.log('  passage écarté', c.x | 0, c.y | 0, g.toFixed(1)); continue }
        for (let q = 0; q < ids.length; q++) if (Math.abs(q - f) * dd < Math.max(6, dd * .99)) fx.set(ids[q], c.z) }
      const dv = new Map(), q = []; for (const [i, v] of fx) { dv.set(i, v - z[i]); q.push(i) } while (q.length) { const a = q.shift(), da = dv.get(a); for (const [b, d] of nb[a]) { if (fx.has(b) || lock.has(b) || low.has(b)) continue; const e = Math.abs(da) - d * .06; if (e > .02 && e > Math.abs(dv.get(b) ?? 0) + .01) { dv.set(b, Math.sign(da) * e); q.push(b) } } } for (const [i, v] of dv) z[i] += v; console.log('passages à niveau raccordés', fx.size, 'plus grand écart', mx.toFixed(1), 'écartés', no) }
    console.log('routes abaissées sous des ponts', nc, 'bouts de pont relevés', up.size, 'pire', worst.toFixed(1), 'points adoucis', nd) }
  let m = 0, mx = 0, n2 = 0; for (let i = 0; i < n; i++) { const d = Math.abs(z[i] - z0[i]); m += d; mx = Math.max(mx, d); if (d > 1.5) n2++ } console.log('écarts > 1,5 m :', n2);
  for (const [r, ids] of chains) { let p = 0; r[7] = ids.map(i => { const c = Math.round(z[i] * 100), d = c - p; p = c; return d }) }
  console.log('profils', chains.length, 'points', n, 'écart moyen', (m / n).toFixed(2), 'max', mx.toFixed(1));
}

// tunnels : [largeur, tracé, nom, altitudes du plancher en cm, hauteur libre]
for (const r of tunnels) { let z = 0; const pr = r[7].map(d => z += d); spread(r[4], b => b.tunnels.push([r[1], r[4], r[3], pr, r[0] === 0 ? 5.2 : 3.7, r[2]]), 40); console.log('tunnel', r[3], r[1], 'plancher', pr[0] / 100, pr[pr.length - 1] / 100) }

// ---------- points de mission : sur une rue large, loin des murs, des impasses, des voies et des ponts
{
  const W = new Grid(16), RG = new Grid(30), EG = new Grid(60), deg = new Uint8Array(gn.length / 2), pr = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o };
  for (const o of bldAll) { const p = pr(o.a); p.push(p[0]); W.add(o, p) } for (const l of RAIL.lines) RG.add(l, l.P); for (const b of blocks.values()) for (const q of b.bridges) RG.add(q, pr(q[1]));
  for (const e of ge) { deg[e[0]]++; deg[e[1]]++ }
  const near = (G, x, y, R) => { let d = R; for (const [, , a, b] of G.near([x, y], [x, y], R)) d = Math.min(d, segDist(x, y, a[0], a[1], b[0], b[1])); return d };
  // place libre au milieu de chaque segment, de 0 à 9 m
  const open = (e, x, y) => { if (e[7] || e[6] <= 0 || near(RG, x, y, 14) < 14) return 0; for (const n of [e[0], e[1]]) if (deg[n] < 2 && Math.hypot(gn[n * 2] - x, gn[n * 2 + 1] - y) < 25) return 1; return Math.min(9, near(W, x, y, 9.9) | 0) };
  const hist = new Array(10).fill(0); for (const e of ge) { const p = e[4]; let t = ''; for (let k = 2; k < p.length; k += 2) { const o = open(e, (p[k] + p[k - 2]) / 2, (p[k + 1] + p[k - 1]) / 2); hist[o]++; t += o } if (e.length < 8) e.push(0); e.push(t); EG.add(e, pr(p)) } console.log('segments par place libre (m)', hist.join(' '));
  let moved = 0, worst = 99, tight = 0; for (const [L, i0] of [[pois, 1], [bases, 2]]) for (const q of L) { const x = q[i0], y = q[i0 + 1]; let best = null, bs = 1e9, d0 = 1e9, w0 = null;
    for (const R of [160, 320]) { if (best) break; for (const [e, , a, b] of EG.near([x, y], [x, y], R)) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(l / 5)); for (let k = 0; k < m; k++) { const t = (k + .5) / m, X = a[0] + (b[0] - a[0]) * t, Y = a[1] + (b[1] - a[1]) * t, d = Math.hypot(X - x, Y - y); if (d > R || e[6] <= 0 || e[7]) continue; const o = open(e, X, Y), w = widen(e[3], e[2]); if (d < d0) { d0 = d; w0 = [X, Y, o] } const s = d + Math.max(0, 8 - o) * 14 + Math.max(0, 6.7 - w) * 16; if (s < bs) { bs = s; best = [X, Y, o] } } } }
    if (!best) { console.log('lieu sans rue', q[i0 - 1]); continue } q[i0 + 2 + (i0 === 1 ? 1 : 0)] = r1(best[0]); q[i0 + 3 + (i0 === 1 ? 1 : 0)] = r1(best[1]); if (w0 && w0[2] < 6) tight++; if (Math.hypot(best[0] - w0[0], best[1] - w0[1]) > 8) moved++; worst = Math.min(worst, best[2]); if (best[2] < 6) console.log('  encore étroit', q[i0 - 1], best[2]) }
  console.log('lieux', pois.length, 'étroits avant', tight, 'déplacés', moved, 'place mini', worst);
}
// passages à niveau : [x, y, sens de la route, distance des panneaux, largeur]
{ const S = []; for (const c of RAIL.lc) { if (c.no) continue; const q = S.find(q => Math.hypot(q.x - c.x, q.y - c.y) < 22); const h = (c.l.w / 2 + 3.2) / Math.max(.4, Math.abs(c.ux * c.ry - c.uy * c.rx)); if (q) { const f = (c.x - q.x) * q.ux + (c.y - q.y) * q.uy; q.a = Math.min(q.a, f - h); q.b = Math.max(q.b, f + h) } else S.push({ ...c, a: -h, b: h }) }
  for (const q of S) { const i = Math.floor(q.x / BS), j = Math.floor(q.y / BS); if (blocks.has(i + '_' + j)) (blk(i, j).pn ||= []).push([r1(q.x), r1(q.y), +q.ux.toFixed(3), +q.uy.toFixed(3), r1(q.a), r1(q.b), r1(q.W)]) } console.log('passages à niveau équipés', S.length) }

// ---------- écriture
const LAC = buildWater(EAU, (x, y) => demAt(x, y) - zmin, BS);
const list = [], packs = new Map();
let total = 0;
for (const b of blocks.values()) {
  if (!b.bld.length && !b.roads.length && !b.water.length) continue;
  const dz = []; let pz = 0; for (let j = 0; j < DN; j++) for (let i = 0; i < DN; i++) { const z = Math.round((demAt(b.i * BS + i * DS, b.j * BS + j * DS) - zmin) * 10); dz.push(z - pz); pz = z }
  { const p = DALLE.P, X = p.filter((v, i) => !(i % 2)), Y = p.filter((v, i) => i % 2); if (Math.max(...X) + 20 > b.i * BS && Math.min(...X) - 20 < (b.i + 1) * BS && Math.max(...Y) + 20 > b.j * BS && Math.min(...Y) - 20 < (b.j + 1) * BS) b.dalle = [p, DALLE.z, DALLE.H] } // différences successives : deux fois plus court
  if (LAC.has(b.i + '_' + b.j)) b.eau = LAC.get(b.i + '_' + b.j);
  const o = { i: b.i, j: b.j, ddem: dz, ...b }; delete o.i; delete o.j; o.i = b.i; o.j = b.j;
  const k = (b.i >> 2) + '_' + (b.j >> 2); if (!packs.has(k)) packs.set(k, []); packs.get(k).push([b.i + '_' + b.j, JSON.stringify(o)]); list.push([b.i, b.j]);
}
// un fichier par carré de 4 x 4 blocs : 1re ligne = liste des blocs, puis un bloc par ligne (le jeu ne décode que la ligne voulue)
for (const [k, L] of packs) { const f = `${OUT}/r_${k}.json`; fs.writeFileSync(f, '[' + JSON.stringify(L.map(q => q[0])) + ',\n' + L.map(q => q[1]).join(',\n') + '\n]'); total += fs.statSync(f).size }
console.log('fichiers', packs.size);
const base = { W: WM, H: HM, BS, NBX, NBY, DS, z0: zmin, blocks: list, bases, cdem: { step: CS, nx: cnx, ny: cny, z: cz }, graph: { n: gn, e: ge }, pois, mapW, mapG, mapR: RAIL.lines.filter(l => l.L > 250).map(l => flat(dp(l.P, 3))), communes: coms.map(c => ({ n: c.n, c: (c.m || centroid(c.rings[0])).map(r1), r: c.rings.map(r => { const P = []; for (let i = 0; i < r.length; i += 2) P.push([r[i], r[i + 1]]); return flat(dp(P, 15)) }) })) };
fs.writeFileSync(`${OUT}/base.json`, JSON.stringify(base));
console.log('bâtiments', nb, 'routes', nr, 'blocs', list.length, 'noeuds', gn.length / 2, 'arêtes', ge.length, 'lieux', pois.length, 'base', fs.statSync(`${OUT}/base.json`).size, 'blocs total', total);
