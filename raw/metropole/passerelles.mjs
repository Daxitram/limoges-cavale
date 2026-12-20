// Passerelles couvertes que l'IGN décrit comme un bâtiment posé au sol : la partie en l'air est retirée des bâtiments et dessinée à part (passerelles.js).
// a, b : bouts de l'axe (lon, lat) ; w : largeur ; z : dessous, gouttière et faîte (altitudes IGN) ; pied : longueur fermée jusqu'au sol au bout a ; piles : distances depuis a
// reste : ce que le bâtiment garde au sol (contour et hauteur)
const L = [{
  // boulevard de la Borie, collège André Maurois : faîte = sol 268 m + 11,8 m (IGN) ; hauteur libre estimée, environ 6 m au-dessus de la chaussée
  dans: [1.2290185, 45.836632], a: [1.2290185, 45.8366325], b: [1.228917, 45.836087], w: 5.6, z: [275.3, 278, 279.8], pied: 3.6, piles: [40, 50.5],
  reste: { h: 8.4, P: [[1.228817, 45.8359029], [1.2289359, 45.8359741], [1.2289557, 45.8359978], [1.2289808, 45.836018], [1.2289918, 45.8360777], [1.2289505, 45.8360806], [1.2288831, 45.836094], [1.2288456, 45.836097]] }
}];
export const passerelles = (px, zmin) => L.map(q => { const [x0, y0] = px(...q.a), [x1, y1] = px(...q.b), n = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / n, (y1 - y0) / n];
  const rect = (d0, d1, w) => [[d0, -w / 2], [d1, -w / 2], [d1, w / 2], [d0, w / 2]].flatMap(([d, o]) => [x0 + u[0] * d - u[1] * o, y0 + u[1] * d + u[0] * o].map(v => Math.round(v * 10) / 10));
  return { reste: { h: q.reste.h, a: q.reste.P.flatMap(c => px(...c).map(v => Math.round(v * 10) / 10)) }, in: px(...q.dans), axe: [x0, y0, x1, y1],
    // obstacles au sol : le pied fermé et les piles
    sol: [rect(0, q.pied, q.w)].concat(q.piles.map(d => rect(d - .6, d + .6, 3.4))),
    rec: [...[x0, y0, x1, y1].map(v => Math.round(v * 100) / 100), q.w, ...q.z.map(z => +(z - zmin).toFixed(2)), q.pied, q.piles] } });
