// Photos aériennes BD ORTHO de l'IGN (Licence Ouverte), une image JPEG par quartier de 1024 m, calée sur la grille du jeu.
// À lancer depuis ce dossier : node ortho.mjs [taille en pixels] [i_j ...]   (les images déjà là sont gardées)
import fs from 'node:fs';
const { S, W, N, E } = JSON.parse(fs.readFileSync('dem_meta.json')), KX = 111320 * Math.cos((S + N) / 2 * Math.PI / 180), KY = 110574, BS = 1024;
const PX = +process.argv[2] || 1024, OUT = '../../metro/photo', only = process.argv.slice(3);
const list = only.length ? only.map(k => k.split('_').map(Number)) : JSON.parse(fs.readFileSync('../../metro/base.json')).blocks;
fs.mkdirSync(OUT, { recursive: true }); const sleep = ms => new Promise(r => setTimeout(r, ms)); let done = 0, bytes = 0, fail = 0;
async function one([i, j]) {
  const f = `${OUT}/p_${i}_${j}.jpg`; if (fs.existsSync(f)) return done++;
  const w = W + i * BS / KX, e = W + (i + 1) * BS / KX, n = N - j * BS / KY, s = N - (j + 1) * BS / KY;
  const u = `https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=HR.ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=CRS:84&BBOX=${w},${s},${e},${n}&WIDTH=${PX}&HEIGHT=${PX}&FORMAT=image/jpeg`;
  for (let t = 0; t < 7; t++) {
    try { const r = await fetch(u, { headers: { 'User-Agent': 'game-map-builder/1.0' }, signal: AbortSignal.timeout(90000) }), b = Buffer.from(await r.arrayBuffer());
      if (r.ok && b[0] === 0xff && b[1] === 0xd8) { fs.writeFileSync(f, b); bytes += b.length; if (++done % 50 === 0) console.log(done, '/', list.length, (bytes / 1e6).toFixed(1) + ' Mo'); return }
      console.log(i, j, r.status, b.toString('utf8', 0, 160)) } catch (x) { console.log(i, j, x.message) }
    await sleep(2500 * (t + 1));
  }
  fail++;
}
let k = 0; await Promise.all(Array.from({ length: 5 }, async () => { while (k < list.length) await one(list[k++]) }));
console.log('fini', done, 'images,', (bytes / 1e6).toFixed(1), 'Mo,', fail, 'échecs');
