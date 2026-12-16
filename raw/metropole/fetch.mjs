// Télécharge BD TOPO V3 et RGE ALTI pour les 20 communes de Limoges Métropole (contours : communes.json, ADMIN EXPRESS).
// Par tuiles (seulement celles qui touchent la métropole), attributs utiles seulement. Relance sans risque : les tuiles déjà là sont gardées.
import fs from 'node:fs';
const S = 45.688, W = 1.030, N = 46.003, E = 1.442, NT = 8;
const LAT0 = (S + N) / 2, KX = 111320 * Math.cos(LAT0 * Math.PI / 180), KY = 110574;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, conv, tries = 8) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url, { headers: { 'User-Agent': 'game-map-builder/1.0' }, signal: AbortSignal.timeout(150000) }); if (r.ok) return await conv(r); console.log('http', r.status) }
    catch (e) { console.log('err', e.message) }
    await sleep(4000 * (i + 1));
  }
  throw new Error('échec ' + url.slice(0, 160));
}
async function pool(tasks, n) { let k = 0; await Promise.all(Array.from({ length: n }, async () => { while (k < tasks.length) await tasks[k++]() })) }

const polys = JSON.parse(fs.readFileSync('communes.json')).features.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map(p => p[0]));
const inP = (x, y, a) => { let c = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) c = !c; return c };
const tiles = [];
for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) {
  const w = W + (E - W) * i / NT, e = W + (E - W) * (i + 1) / NT, s = S + (N - S) * j / NT, n = S + (N - S) * (j + 1) / NT, m = .004;
  let hit = false; for (let a = 0; a <= 12 && !hit; a++) for (let b = 0; b <= 12 && !hit; b++) { const x = w - m + (e - w + 2 * m) * a / 12, y = s - m + (n - s + 2 * m) * b / 12; hit = polys.some(p => inP(x, y, p)) }
  if (!hit) hit = polys.some(p => p.some(q => q[0] > w - m && q[0] < e + m && q[1] > s - m && q[1] < n + m));
  if (hit) tiles.push([i, j, s, w, n, e]);
}
console.log('tuiles', tiles.length, '/', NT * NT);

const LAYERS = {
  troncon_de_route: 'fictif position_par_rapport_au_sol importance nature acces_vehicule_leger largeur_de_chaussee nombre_de_voies sens_de_circulation nom_voie_ban_gauche nom_voie_ban_droite nom_collaboratif_gauche nom_collaboratif_droite urbain',
  surface_hydrographique: 'nature', troncon_de_voie_ferree: 'position_par_rapport_au_sol nature nombre_de_voies electrifie usage etat_de_l_objet largeur toponyme', terrain_de_sport: 'nature',
  zone_d_activite_ou_d_interet: 'toponyme categorie nature', equipement_de_transport: 'nature', cimetiere: 'nature', zone_de_vegetation: 'nature',
  batiment: 'hauteur nombre_d_etages nature altitude_maximale_toit altitude_minimale_toit altitude_minimale_sol usage_1 usage_2 materiaux_de_la_toiture materiaux_des_murs',
};
fs.mkdirSync('tuiles', { recursive: true });
const rd = c => typeof c[0] === 'number' ? [+c[0].toFixed(7), +c[1].toFixed(7)] : c.map(rd);
async function tile(name, t) {
  const file = `tuiles/${name}_${t[0]}_${t[1]}.json`; if (fs.existsSync(file)) return;
  const keep = LAYERS[name].split(' '), out = []; let start = 0;
  for (;;) {
    const url = `https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:${name}&BBOX=${t.slice(2).join(',')},urn:ogc:def:crs:EPSG::4326&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&COUNT=5000&STARTINDEX=${start}&SORTBY=cleabs`;
    const j = await get(url, r => r.json());
    for (const f of j.features) { const p = {}; for (const k of keep) if (f.properties[k] != null) p[k] = f.properties[k]; out.push({ id: f.properties.cleabs || f.id, properties: p, geometry: f.geometry && { type: f.geometry.type, coordinates: rd(f.geometry.coordinates) } }) }
    if (j.features.length < 5000) break; start += 5000;
  }
  fs.writeFileSync(file, JSON.stringify(out));
}
async function dem() {
  if (fs.existsSync('dem.bin')) return;
  const step = 10, nx = Math.ceil((E - W) * KX / step) + 1, ny = Math.ceil((N - S) * KY / step) + 1, out = new Float32Array(nx * ny), P = 8, dLon = step / KX, dLat = step / KY, T = [];
  for (let by = 0; by < P; by++) for (let bx = 0; bx < P; bx++) T.push(async () => {
    const i0 = Math.floor(bx * nx / P), i1 = Math.floor((bx + 1) * nx / P), j0 = Math.floor(by * ny / P), j1 = Math.floor((by + 1) * ny / P), w = i1 - i0, h = j1 - j0;
    const lon0 = W + i0 * dLon - dLon / 2, lon1 = W + (i1 - 1) * dLon + dLon / 2, lat1 = N - j0 * dLat + dLat / 2, lat0 = N - (j1 - 1) * dLat - dLat / 2;
    const b = await get(`https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&CRS=EPSG:4326&BBOX=${lat0},${lon0},${lat1},${lon1}&WIDTH=${w}&HEIGHT=${h}&FORMAT=image/x-bil;bits=32&STYLES=`,
      async r => { const b = Buffer.from(await r.arrayBuffer()); if (b.length !== w * h * 4) throw new Error('taille relief ' + b.length); return b });
    const f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out[(j0 + j) * nx + i0 + i] = f[j * w + i];
  });
  await pool(T, 4);
  fs.writeFileSync('dem.bin', Buffer.from(out.buffer)); fs.writeFileSync('dem_meta.json', JSON.stringify({ S, W, N, E, step, nx, ny })); console.log('relief ok', nx, ny);
}
await dem();
for (const name in LAYERS) {
  await pool(tiles.map(t => () => tile(name, t)), 4);
  const seen = new Set(), feats = [];
  for (const t of tiles) for (const f of JSON.parse(fs.readFileSync(`tuiles/${name}_${t[0]}_${t[1]}.json`))) if (!seen.has(f.id)) { seen.add(f.id); delete f.id; feats.push(f) }
  const fd = fs.openSync(`ign_${name}.json`, 'w'); fs.writeSync(fd, '{"type":"FeatureCollection","features":[\n');
  for (let i = 0; i < feats.length; i += 2000) fs.writeSync(fd, (i ? ',\n' : '') + feats.slice(i, i + 2000).map(f => JSON.stringify(f)).join(',\n'));
  fs.writeSync(fd, '\n]}'); fs.closeSync(fd); console.log('ok', name, feats.length);
}
console.log('TERMINÉ');
