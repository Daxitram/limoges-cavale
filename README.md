# Limoges Cavale

Jeu de conduite en monde ouvert, en 3D dans le navigateur, sur les 20 communes de Limoges Métropole : les rues, les immeubles et le relief viennent de données ouvertes.

Empruntez une voiture, faites des contrats, semez la police, ou prenez un métier : police, pompiers (avec lance à eau), ambulance, bus, taxi, livraison, collecte des déchets.

## Jouer en local

Il faut [Node.js](https://nodejs.org) et une connexion Internet (three.js et les polices sont chargés en ligne).

```
node raw/serve.mjs
```

Puis ouvrir http://localhost:8765. Ouvrir `index.html` directement ne marche pas : le navigateur bloque alors le chargement de la carte.

## Commandes

| Touche | Action |
|---|---|
| Z S Q D ou flèches | avancer, freiner, tourner |
| E | monter ou descendre d'un véhicule |
| Souris | diriger (Échap pour libérer) |
| Espace | frein à main |
| Maj | courir |
| V | changer de caméra |
| Tab | carte et GPS |
| N, R | histoire : liste des missions ; recommencer après un échec |
| J | métiers |
| G, F | en service : sirène, lance à eau |
| B, T | acheter ou revendre une voiture et garage, commander un taxi |
| P | sauvegarder (automatique toutes les 5 secondes) |
| H, M | klaxon, couper le son |

## Organisation

- `index.html` : le jeu. Il est **généré** : modifier `raw/metropole/facades.js` ou `raw/metropole/integre-routes.mjs`, puis lancer `node raw/metropole/integre-routes.mjs` depuis la racine.
- `metro/` : la carte, découpée en morceaux chargés au fil de la route.
- `raw/` : les scripts de fabrication, expliqués dans [raw/METHODE.md](raw/METHODE.md). Les données brutes de l'IGN ne sont pas dans le dépôt ; `raw/metropole/fetch.mjs` les télécharge.

## Données et crédits

- © IGN : BD TOPO, BD ORTHO, LiDAR HD, RGE ALTI, ADMIN EXPRESS (Licence Ouverte / Etalab).
- © CSTB : Base de données nationale des bâtiments, BDNB (Licence Ouverte / Etalab).
- Ciel : « Kloofendal 48d Partly Cloudy (Pure Sky) », Greg Zaal et Jarod Guest, Poly Haven (CC0).
- © les contributeurs d'[OpenStreetMap](https://www.openstreetmap.org/copyright) : données sous licence [ODbL](https://opendatacommons.org/licenses/odbl/).
- Moteur 3D : [three.js](https://threejs.org) (licence MIT).

Ces mentions doivent rester affichées dans le jeu. Les enseignes des magasins, les personnages et les missions sont inventés.
