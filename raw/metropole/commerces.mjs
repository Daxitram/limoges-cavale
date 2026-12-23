// commerces OpenStreetMap (ODbL) : position et type seulement, jamais les noms
// node commerces.mjs -> osm_commerces.json
import fs from 'node:fs';
const polys = JSON.parse(fs.readFileSync('communes.json')).features.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map(p => p[0]));
let a = 99, b = 99, c = -99, d = -99; for (const p of polys) for (const [x, y] of p) { a = Math.min(a, y); b = Math.min(b, x); c = Math.max(c, y); d = Math.max(d, x) }
const bb = [a, b, c, d].map(v => v.toFixed(4)).join(','), AM = 'restaurant|fast_food|cafe|bar|pub|pharmacy|bank|driving_school|cinema|ice_cream|post_office|veterinary|car_wash|fuel';
const q = `[out:json][timeout:90];(nwr["shop"](${bb});nwr["amenity"~"^(${AM})$"](${bb});nwr["craft"](${bb});nwr["office"~"^(insurance|estate_agent|employment_agency|travel_agent)$"](${bb});nwr["tourism"="hotel"](${bb}););out center tags;`;
const urls = ['https://overpass-api.de/api/interpreter', 'https://lz4.overpass-api.de/api/interpreter', 'https://z.overpass-api.de/api/interpreter'];
for (const u of urls) try {
  const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'osm-shops-script/1.0', Accept: '*/*' }, body: 'data=' + encodeURIComponent(q), signal: AbortSignal.timeout(100000) });
  if (!r.ok) { console.log(u, r.status); continue }
  const L = []; for (const e of (await r.json()).elements) { const t = e.tags || {}, x = e.lon ?? e.center?.lon, y = e.lat ?? e.center?.lat; if (x === undefined) continue; if (t.shop === 'vacant' || t.shop === 'no') continue;
    L.push([x, y, t.shop ? 'shop=' + t.shop : t.amenity && new RegExp('^(' + AM + ')$').test(t.amenity) ? 'amenity=' + t.amenity : t.craft ? 'craft=' + t.craft : t.office ? 'office=' + t.office : 'tourism=hotel', (t.cuisine || '').split(';')[0]]) }
  fs.writeFileSync('osm_commerces.json', '[' + L.map(v => JSON.stringify(v)).join(',\n') + ']'); const n = {}; for (const v of L) n[v[2]] = (n[v[2]] || 0) + 1;
  console.log(u, L.length, fs.statSync('osm_commerces.json').size, Object.entries(n).sort((p, q) => q[1] - p[1]).map(v => v.join(':')).join(' ')); break
} catch (e) { console.log(u, e.message) }
