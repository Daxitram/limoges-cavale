# Méthode : construire Limoges en 3D à partir des données ouvertes

La chaîne tient en quatre étages. Chacun peut être refait sans toucher aux autres.

```
données brutes  →  règles automatiques  →  recettes de monuments  →  jeu
(OSM, IGN)         (tous les bâtiments)     (monuments.json)          (index.html)
```

## 1. Récupérer les données (une fois)

| Script | Source | Produit |
|---|---|---|
| `node raw/fetch.mjs` | OpenStreetMap (Overpass) + IGN BD TOPO (WFS Géoplateforme) | `osm.json`, `ign_*.json` |
| `node raw/dem.mjs` | IGN RGE ALTI (API altimétrie), grille de 10 m | `dem.json` |

La zone est définie par la boîte S/W/N/E en tête des scripts. Pour agrandir la ville, il suffit de changer ces quatre nombres et de relancer.

## 2. Règles automatiques : chaque bâtiment, sans intervention

`raw/build.mjs` garde pour chaque bâtiment les attributs IGN qui comptent visuellement :

- **hauteur** à la gouttière ;
- **hauteur du toit**, calculée comme altitude max du toit moins altitude min du toit ;
- **nombre d'étages** ;
- **usage** : commerce, annexe… ;
- **matériau du toit** : tuiles, ardoises, zinc, béton ;
- **matériau des murs** : pierre, béton, brique…

Le jeu applique ensuite des règles simples :

- **Sol** : le bâtiment s'appuie sur le relief réel. Les murs descendent jusqu'au point le plus bas de l'emprise, donc aucun bâtiment ne flotte dans une pente.
- **Façade** : les rangées de fenêtres suivent les étages (hauteur divisée par le nombre d'étages). Un bâtiment commercial reçoit une vitrine avec un auvent au rez-de-chaussée. Les annexes et les bâtiments industriels ont des murs pleins.
- **Toit** :
  - moins de 1 m de toit : toit plat avec acrotère et édicule ;
  - emprise rectangulaire : toit à deux pans si le bâtiment est allongé, à quatre pans sinon ;
  - autre forme : toit en croupe, construit par rétrécissement du contour.

  Des cheminées sont ajoutées sur les maisons et les immeubles.
- **Couleurs** : celle du toit vient du matériau IGN (ardoise grise, tuile rouge, zinc). Quand il manque, l'ardoise domine, comme à Limoges. La couleur des murs vient aussi du matériau. Une petite variation tirée de l'identifiant évite l'effet copier-coller.

## 3. Recettes : les bâtiments importants

On ne dessine pas un monument à la main dans un logiciel 3D. On écrit une **recette** dans `raw/monuments.json` :

```json
{
  "id": "saint-michel",
  "nom": "Saint-Michel-des-Lions (clocher)",
  "ancre": { "lat": 45.8306, "lon": 1.2582, "hmin": 20 },
  "mode": "remplace",
  "orient": "ouest",
  "parts": [
    { "t": "boite",    "u": 0.5, "v": 0.5, "l": 9, "w": 9, "z0": 0, "h": 30, "col": "#b8b0a2" },
    { "t": "prisme",   "u": 0.5, "v": 0.5, "r": 4.6, "n": 8, "z0": 30, "h": 8, "col": "#b8b0a2" },
    { "t": "pyramide", "u": 0.5, "v": 0.5, "r": 4.4, "n": 8, "z0": 38, "h": 22, "col": "#4a525e" },
    { "t": "boule",    "u": 0.5, "v": 0.5, "r": 1.2, "z0": 60, "col": "#b87333" }
  ]
}
```

- **ancre** : le nom d'un lieu OSM, ou une latitude et une longitude. Le script prend le bâtiment IGN le plus proche, éventuellement filtré par nature ou par hauteur.
- Le script calcule le **rectangle orienté** du bâtiment. Les pièces se placent dans ce repère :
  - `u` va de 0 à 1 le long du bâtiment, avec u = 0 du côté `orient` ;
  - `v` va de 0 à 1 dans sa largeur ;
  - les tailles s'écrivent en mètres (`l`, `w`, `h`, `r`) ou en fraction du bâtiment (`lf`, `wf`) ;
  - `z0` vaut un nombre de mètres au-dessus du sol, `"gouttiere"` ou `"toit"`.
- **Pièces disponibles** :
  - `boite` (avec `"win": true` pour des fenêtres) ;
  - `prisme` à n côtés ;
  - `pyramide` ou flèche ;
  - `dome` ;
  - `boule` ;
  - `pignon`, un toit à deux pans ;
  - `horloge`, quatre cadrans ;
  - `contreforts`, une rangée répétée.
- **mode** :
  - `ajout` : la recette s'ajoute au bâtiment généré ;
  - `murs` : garde les murs IGN mais remplace le toit ;
  - `remplace` : seule la recette est affichée.

### Ajouter un monument en 5 minutes

1. Trouver son nom dans OSM, ou noter sa position.
2. Lancer `node raw/probe.mjs` pour voir les bâtiments IGN voisins, leurs dimensions et leurs attributs.
3. Écrire la recette en partant d'une photo : d'abord les volumes (boîtes, prismes), puis le toit, puis les détails.
4. Lancer `node raw/build.mjs`. Il affiche le bâtiment retenu et ses dimensions.
5. Recharger le jeu (`node raw/serve.mjs`, puis http://localhost:8765) et ajuster les hauteurs.

Recettes déjà écrites :

- la cathédrale Saint-Étienne (nef et clocher) ;
- la gare des Bénédictins (campanile et hall à dôme) ;
- Saint-Michel-des-Lions ;
- Saint-Pierre-du-Queyroix ;
- l'hôtel de ville ;
- l'Opéra (cage de scène et foyer vitré) ;
- les Halles centrales.

## 4. Le jeu

`index.html` lit `map.json` et fait le reste :

- **Relief** : interpolation de la grille IGN à 10 m. Le sol proche est découpé en dalles de 64 m posées sur le relief.
- **Véhicules** : ils prennent le tangage et le roulis de la pente. La gravité ralentit en montée et accélère en descente.
- **Ponts** : le tablier va en ligne droite d'une rive à l'autre avec un léger arc, et des piles descendent jusqu'à la Vienne.

## Pistes pour aller plus loin

- Ajouter des recettes : chapelle des Pénitents (absente des données OSM et IGN : il faut une position), Musée des Beaux-Arts (ancien Évêché), pont Saint-Étienne.
- Ajouter une famille de règles par type d'usage (écoles, parkings à étages).
- Agrandir la zone : il suffit de changer la boîte, puis de relancer `fetch`, `dem` et `build`.

Données : © contributeurs OpenStreetMap (ODbL), © IGN BD TOPO et RGE ALTI (Licence Ouverte).

## 5. Passer à toute la ville (chargement par blocs)

Le centre tenait dans un seul fichier. La commune entière (13 × 15 km, environ 80 000 bâtiments) ne tient pas en mémoire d'un coup, donc la carte est découpée en **blocs de 1 024 m**.

| Script | Rôle |
|---|---|
| `node raw/ville/fetch.mjs` | télécharge, pour toute la commune, les couches IGN BD TOPO (bâtiments, routes, eau, végétation, voies ferrées, terrains de sport, parkings, cimetières, lieux nommés), le contour ADMIN EXPRESS et le relief RGE ALTI à 10 m en une seule image flottante (WMS `image/x-bil;bits=32`) |
| `node raw/ville/build.mjs` | écrit `ville/base.json` et un fichier `ville/b_I_J.json` par bloc |

- **`base.json`**, chargé au démarrage, contient ce qu'il faut connaître partout :
  - le réseau routier praticable, pour la circulation et les poursuites ;
  - les lieux nommés, pour les contrats ;
  - un relief grossier à 32 m ;
  - le contour de la commune.
- **Un bloc** contient ses bâtiments, ses rues, l'eau, la végétation, les terrains et son relief à 8 m. Un objet à cheval sur deux blocs est recopié dans les deux, mais un bâtiment n'est dessiné que par le bloc qui contient son centre.
- **Dans le jeu**, les blocs à moins de 640 m du joueur sont chargés et ceux au-delà de 1,1 km sont libérés. La construction (grille de collision, images, bâtiments en tranches de 256 m) est découpée en petites tâches de quelques millisecondes par image.
- **Les routes viennent maintenant de l'IGN** (tronçons de route), parce que le service Overpass d'OpenStreetMap refuse les requêtes de cette machine. Les noms de rue viennent de la Base Adresse Nationale (champ `nom_voie_ban_gauche`).
- **OpenStreetMap ne sert plus que pour le centre** : les places piétonnes, les noms des lieux connus et les ancres des monuments.

## 6. Bâtiments notables de toute la ville

Les recettes peuvent maintenant viser n'importe quel quartier.

- **Ancre `ign`** : le nom d'une zone IGN (« Cour d'Appel de Limoges », « le Zénith »…). Le script prend le plus grand bâtiment de la zone, ou le plus haut avec `"choix": "plus haut"`.
- **`facade`** : `{ "vers": "Place d'Aine", "cote": "long" }` ou `{ "vers": "rue", "cote": "court" }` tourne le repère pour que la façade soit du côté v = 0 (côté long) ou u = 0 (côté court). Une valeur de `v` négative place la pièce devant la façade, par exemple un portique.
- **`colonnade`** : `n` colonnes réparties sur `l` mètres le long de la façade.
- **`axe: "v"`** : sur un `pignon`, en fait un fronton tourné vers la rue.
- **`plein: true`** : des murs sans fenêtres (Zénith, halles).
- **Règle automatique** : toute église ou chapelle IGN sans recette reçoit un toit à deux pans en ardoise. Selon sa taille, elle reçoit aussi un clocher carré à flèche, ou un clocheton tourné vers la rue (30 bâtiments).

Recettes ajoutées : le palais de justice (voir section 45), le musée Adrien-Dubouché, le musée des Beaux-Arts (Évêché), le pavillon du Verdurier, l'église du Sacré-Cœur, le Zénith, la chapelle Saint-Aurélien et le CHU Dupuytren.

## 7. Exemple détaillé : l'hôtel de ville

La recette `hotel-de-ville` de `raw/monuments.json` (40 pièces) montre comment décrire un grand bâtiment :

1. **Repère** : `facade: { vers: "Place Léon Betoulle", cote: "court" }` place u = 0 sur la façade principale. `vers` accepte maintenant le nom d'une rue ou d'une place.
2. **Corps** : `mode: "murs"` garde les murs IGN. On ajoute un grand toit d'ardoise (`pignon`), un soubassement et deux bandeaux clairs.
3. **Pavillons d'angle** : quatre `boite` avec fenêtres, une corniche et un haut toit en `pyramide`.
4. **Beffroi** : un fût de 28 m, une horloge à 4 cadrans, un étage des cloches (4 piliers autour d'un vide sombre), une corniche, un toit, une lanterne, une boule et un mât.
5. **Abords** : la fontaine en porcelaine, placée avec un `u` négatif, donc devant la façade.

Astuce : les positions en mètres se convertissent en fractions avec u = mètres / longueur et v = mètres / largeur. Le script affiche ces deux dimensions pour chaque monument.

## 8. Rues, trottoirs et véhicules (dans index.html)

- **Rue « en ville »** : une route dont au moins la moitié du tracé a 3 bâtiments ou plus à moins de 45 m (flag `r.u`, calculé au chargement du bloc). Seules ces rues ont des trottoirs, des bordures, des lampadaires et des passages piétons.
- **Carrefours** : les extrémités communes à 3 tronçons ou plus. Les marquages et les bordures s'arrêtent avant le carrefour (`r.t0`, `r.t1`). Un passage piéton est posé sur chaque branche en ville, s'il s'agit d'une route principale ou d'un carrefour avec un grand axe.
- **Marquages** : la ligne d'axe est en tirets (3 m / 3,5 m en ville, 3 m / 10 m hors agglomération) et continue sur les voies rapides. Les boulevards de plus de 12 m ont une ligne d'axe continue et des lignes de voies. Hors agglomération, les routes ont des lignes de rive.
- **Trottoirs en relief** (14 cm) : bordure grise et dalles d'un mètre. Ils ne sont pas posés là où la grille indique une autre chaussée, l'eau ou un bâtiment.
- **Mobilier urbain** : un lampadaire tous les 30 m, en changeant de côté à chaque fois. Les axes de 10 m et plus ont des platanes tous les 10 m.
- **Véhicules** : la silhouette est extrudée (passages de roue, capot, pavillon), avec des vitres teintées, des montants, des optiques et des roues à jantes. Les roues tournent en roulant.
- **Sauts** : la voiture garde sa vitesse verticale. Si le sol redescend plus vite que la gravité, elle décolle, avec un petit rebond de suspension. En l'air, on ne peut ni accélérer ni tourner. Un atterrissage brutal secoue la caméra et peut abîmer la voiture.

## 9. Stationnement, trafic et marquage des carrefours

- **Bandes de stationnement** : sur les rues de ville hors voies rapides (classes 1 à 4, largeur ≥ 3,5 m), un côté sur deux environ. Le tirage dépend de la position (`hr()`), donc il est stable d'une partie à l'autre.
  - La bande fait 2,1 m de bitume entre la chaussée et le trottoir, qui est décalé d'autant.
  - Elle n'est posée que si la grille montre assez de place (ni bâtiment, ni eau, ni route) et à plus de 5 m des carrefours.
  - Il y a une place tous les 5,5 m, avec un trait blanc entre les places. Environ 74 % des places sont occupées, dans le sens de la circulation.
- **Parkings OSM** : rangées de places perpendiculaires à l'axe le plus long du terrain, par paires dos à dos avec une allée de 6 m. Environ 60 % des places sont occupées. Une place n'est gardée que si ses 4 coins sont dans le polygone, sur une case PAVE.
- **Dessin des voitures garées** : un seul réservoir d'instances par type (340 citadines, 60 camionnettes, 40 sportives), rempli avec les places les plus proches du joueur, dans un rayon de 170 m. Il est remis à jour tous les 12 m parcourus.
  - À moins de 30 m, une vraie voiture sans conducteur remplace l'instance : on peut la percuter ou la voler.
  - Si on la déplace, la place reste vide ; sinon, elle redevient une instance au-delà de 45 m.
  - Le frein à main tient une voiture à l'arrêt dans les pentes.
- **Circulation** : jusqu'à 58 voitures (contre 34 avant), dessinées elles aussi en instances partagées. Seules la voiture du joueur et la police gardent leur propre maillage. Cela donne environ 4 appels de dessin par type au lieu de 7 par voiture.
  - 55 % des citadines ont une teinte neutre (blanc, gris, noir, bleu foncé).
- **Carrefours** :
  - ligne d'arrêt sur la voie qui arrive, avant le passage piéton ;
  - feux tricolores quand une grande voie se croise : les branches parallèles sont au vert, les autres au rouge.
- **Chaussée** : caniveaux clairs le long des bordures en ville, traces d'usure des roues, plaques d'égout tous les 26 à 56 m.
- **Instances et visibilité** : three.js r128 juge la visibilité d'une instance d'après la boîte de sa géométrie à l'origine.
  - `instGeo()` donne une géométrie partagée avec une boîte propre au bloc (arbres, lampadaires, feux).
  - Les réservoirs de voitures, qui suivent le joueur, ne sont jamais écartés du dessin.

## 10. Routes élargies, conduite hors route, ciel

- Les largeurs IGN (`largeur_de_chaussee`) sont étroites pour un jeu de conduite : 4 m pour la plupart des rues à double sens. `widen(w, sens_unique)` les élargit au chargement, avec la même règle pour le graphe de circulation, les rues des blocs et les ponts :
  - double sens : ×1,35 jusqu'à 8 m, puis +2,8 m ;
  - sens unique : ×1,2.
  Là où les bâtiments sont trop près, ils gardent la priorité dans la grille de collision, et le trottoir est simplement omis.
- Hors de la chaussée, on ne ralentit plus sur les places et les terrains nus. Sur l'herbe, le freinage est léger (vitesse maximale à 94 %).
- Ciel : dôme en dégradé qui suit la caméra (horizon brumeux, zénith bleu, halo du côté du soleil), avec un brouillard de la couleur de l'horizon. Le soleil est plus fort et plus chaud.
- Sol : texture de terre et gravier pour les terrains nus, et d'herbe pour les parcs, au lieu d'aplats de couleur.

## 11. Code de la route : limitations, feux, panneaux

- **Limitations** : calculées dans `build.mjs` (`limitOf`), et rangées dans le 7e champ des routes et des arêtes du graphe. Elles reprennent le plan de la Ville de Limoges de 2021 (30 km/h comme règle en ville), que je n'ai pas pu confirmer comme étant appliqué aujourd'hui.
  - A20 (tronçons autoroutiers) : 90 km/h ; bretelles : 50.
  - Hors agglomération (`urbain` faux dans l'IGN) : 80 sur les routes importantes, 50 sur les autres.
  - Hyper-centre (cercle de 250 m autour de la place de la République et de la Motte) et quartier de la Cathédrale (200 m) : 20 km/h.
  - Grand centre-ville : 30 km/h. C'est approximé par un cercle de 760 m qui englobe la gare, la place Jourdan, l'hôtel de ville, la Préfecture et la place Carnot.
  - Ailleurs en ville : 50 km/h sur les grands axes (importance IGN 1 à 3), 30 sur les voies secondaires.
- **Panneaux** (posés en préparant chaque bloc, trottoir de droite) :
  - limitation à l'entrée d'une rue quand elle diffère des rues qu'on quitte ;
  - sens interdit à la sortie des sens uniques ;
  - cédez-le-passage (un sur trois en stop) sur une voie secondaire qui débouche sur un grand axe sans feux.
  Les faces sont dessinées dans un atlas de textures : une plaque par type, et un poteau commun en instances.
- **Feux** : un cycle de 30 s par carrefour (12 s de vert, 3 s d'orange, 15 s de rouge), décalé d'un carrefour à l'autre. Les branches parallèles sont en phase, et le feu piéton passe au vert quand les voitures sont au rouge.
- **Trafic** :
  - les voitures roulent à la limitation de leur rue, à ±10 % ;
  - elles s'arrêtent au rouge, et à l'orange si elles peuvent encore freiner ;
  - les voitures derrière font la queue sans s'impatienter.
- **Joueur** : aucune sanction pour la vitesse ou les feux (c'est un jeu). La limitation s'affiche seulement à côté du nom de la rue.

## 12. Priorités pour les véhicules non contrôlés

- `ahead()` cherche, devant le pare-chocs et sur la voie, un feu ou un panneau tourné vers la voiture. Elle cherche aussi dans les blocs voisins.
- **Feux** : on freine progressivement pour s'arrêter à environ 1 m de la ligne. On prend l'orange seulement si on ne peut plus s'arrêter.
- **Stop** : arrêt complet. Après 1,2 s, on passe si aucun véhicule n'arrive par une autre branche à moins de 30 m. Au bout de 8 s, on passe quand même, pour éviter les blocages.
- **Cédez-le-passage** : on ralentit à 15 km/h environ et on ne s'arrête que si quelqu'un arrive. Au bout de 7 s, on passe.
- **Files d'attente** : une voiture derrière une autre qui attend (feu, stop) s'impatiente cinq fois moins vite. Elle ne force plus le passage en la percutant.
- Les polices en patrouille suivent les mêmes règles. En poursuite, elles les ignorent.

## 13. Carte interactive et GPS

- **Ouverture** : touche Tab, ou bouton « Carte » sur écran tactile. Le jeu est en pause pendant que la carte est ouverte.
- **Fond de carte** : dessiné une seule fois à 0,2 px/m à partir de `base.json`. Il contient :
  - la commune ;
  - l'eau simplifiée (`mapW`) et les espaces verts de plus de 1,5 ha (`mapG`), ajoutés par `build.mjs` ;
  - tout le réseau routier, en jaune pour les grands axes.
  Quand on zoome, le détail des quartiers déjà chargés (`b.mini`) se superpose au fond.
- **Interactions** :
  - glisser pour déplacer ;
  - molette ou boutons +/− pour zoomer autour du curseur ;
  - clic pour poser une destination (aimantée à la route la plus proche) ;
  - clic droit pour l'effacer ;
  - recherche des lieux par nom, sans tenir compte des accents.
- **Itinéraire** : `findRoute()` est un A* sur le graphe, au temps de parcours (longueur divisée par la limitation), avec les sens uniques respectés.
  - Le départ se fait depuis l'arête la plus proche, en pénalisant le demi-tour. L'arrivée se fait sur l'arête de la destination.
  - Sans destination posée, le GPS guide vers le contrat en cours.
  - L'itinéraire est recalculé si l'on s'en écarte de plus de 30 m. Arrivée annoncée à moins de 22 m.
- **Affichage** :
  - tracé violet sur la grande carte et la minicarte ;
  - ruban violet au sol sur les 220 m à venir ;
  - bandeau en haut de l'écran avec la prochaine manœuvre (premier virage de plus de 43°), sa distance et la distance restante.

## 14. Ponts, sol et solidité des voitures

- **Ponts réunis** : `build.mjs` réunit les morceaux de pont qui se suivent bout à bout. Avant, chaque jonction retombait au niveau de l'eau.
- **Hauteur du tablier** : le relief IGN (sol nu) plonge vers la rivière juste avant les culées. Ce creux faisait 9 m sur le Pont Neuf, d'où un tremplin.
  - `bankEnd()` cherche le haut de la berge jusqu'à 26 m au-delà de chaque bout.
  - Le tablier est prolongé à plat jusque-là, avec murs et parapets.
  - Entre les berges : pente régulière et léger arc.
- **Hauteur lissée** : `hAt()` interpole la hauteur des ponts (grille de 1 m) au lieu de renvoyer des marches.
- **Décollage** : il faut une cassure plus marquée à haute vitesse (`.6 + v × 0,02` m/s).
- **Taches vertes sur la route** :
  - `hG` interpole maintenant par triangles, comme les maillages, et le sol détaillé coïncide exactement avec le relief du quartier.
  - Le relief grossier de secours (vert-gris, maille de 32 m) est enfoncé de 40 m sous les quartiers chargés (`farHide`). Avant, il perçait la route dans les creux.
- **Dégâts** :
  - chocs : (choc − 8) × 1,5 au lieu de (choc − 5) × 3,2 ;
  - entre voitures : (choc − 9) × 1,2 ;
  - réceptions de saut : (choc − 16) × 2.

## 15. Conduite à la souris

- **Activation** : un clic dans le jeu capture le curseur (Pointer Lock). Échap le libère, et l'ouverture de la carte aussi.
- **Visée** : le mouvement horizontal de la souris tourne un cap visé, `MS3.aim`, et la caméra le suit rapidement.
  - En voiture, le volant braque proportionnellement à l'écart entre le cap de la voiture et le cap visé.
  - En marche arrière, pas de braquage automatique.
  - À pied, le personnage se tourne directement vers le cap visé.
- **Boutons** : clic gauche pour accélérer, clic droit pour freiner ou reculer. Le clavier reste prioritaire : Q/D recalent le cap visé sur la voiture.

## 16. Toute la métropole (20 communes, 522 km²)

- **Scripts** : dans `raw/metropole/`, lancer `node fetch.mjs` puis `node --max-old-space-size=8000 build.mjs`. Ils remplacent ceux de `raw/ville/`. Les contours (`communes.json`) viennent d'ADMIN EXPRESS, filtrés sur le SIREN de l'intercommunalité (248719312).
- **Sortie** : `metro/base.json` et un fichier `metro/r_I_J.json` par carré de 4 × 4 blocs. La 1re ligne donne la liste des blocs, puis il y a un bloc par ligne. `blockData()` ne décode que la ligne demandée et garde 6 carrés en mémoire.
- **Allègement** :
  - relief des blocs en différences successives (`ddem`) ;
  - bois et eau découpés au bord du bloc, avec 24 m de marge ;
  - relief lointain à 64 m au lieu de 32.
- **Campagne** :
  - `urb` : cases de 16 m autour des bâtiments groupés. Le sol n'est minéral que là, ailleurs c'est de la prairie ;
  - `hedge` : arbustes le long des haies IGN ;
  - les piétons apparaissent presque uniquement en zone bâtie (`built()`).
- **Vitesses** : voies autoroutières à 90 km/h à moins de 5 km du centre, 110 jusqu'à 9 km, 130 au-delà. C'est une approximation par distance, pas la signalisation réelle.
- **Contrats** : à la campagne, les lieux les plus proches sont proposés. Un contrat non accepté est remplacé si l'on s'en éloigne de plus de 3 km.
- **Retour en arrière** : `raw/index-avant-metropole.html` avec `raw/ville-limoges/` (à recopier en `ville/`).

## 17. Métiers (15/12/2026)
- Menu J : policier, pompier, ambulancier, bus, taxi, livreur, éboueur. Code : `raw/metropole/metiers.js`, inséré dans `index.html` par `node raw/metropole/integre-metiers.mjs` (à lancer depuis `limoges/`, repart de `raw/index-avant-metiers.html` : toute retouche directe de `index.html` serait écrasée).
- `SV` = service en cours (véhicule, mission `SV.step`, objectif `SV.tgt`). `goal()` donne l'objectif commun aux contrats et aux métiers (GPS, faisceau, mini-carte).
- Véhicules ajoutés dans `TY` et `carGeo` : taxi, ambulance, pompier, benne.
- Bases réelles (casernes, police, hôpitaux) : champ `bases` de `metro/base.json`, issu des zones IGN.
- Eau : gouttes balistiques (`WAT`), foyers (`FL`) posés sur la façade visible depuis la rue. Progression gardée dans `localStorage` (`lc_metiers`).
- `c.gyro` : la circulation se range à droite (`c.yl`).

## 18. Routes planes, façades, enseignes (15/12/2026)
- `node raw/metropole/integre-routes.mjs` (depuis `limoges/`) repart de `raw/index-avant-routes.html` et y insère `raw/metropole/facades.js`. À utiliser pour toute retouche (il remplace `integre-metiers.mjs`, dont le résultat est déjà dans cette base).
- `build.mjs` ajoute à chaque route un profil lissé `r[7]` (altitudes en cm, en différences, réparties régulièrement sur la longueur) ; marge de recopie des routes : 24 m.
- `carve(b)` taille un terrain à 2 m par quartier : chaussée et trottoirs à plat en travers, raccord sur 6 m. Mesuré au centre : dévers au 95e centile 18,8 % -> 1,4 %.
- Façades : fenêtres ajustées au nombre d'étages, garages, bardage industriel, églises, toits en tuiles. Commerces IGN : vitrine, store et enseigne aux noms inventés (listes `SHOPS` et `BIGS`).
- **Sauts (voulus par l'utilisateur, sauf sur les ponts)** : la route étant lissée, l'envol est déclenché au sommet des côtes par `crest()` au-dessus de 54 km/h, pour le joueur, la police en chasse et les fuyards. Réglages dans `JMP` ; environ 5 sauts par km à 90 km/h, 0,7 s en l'air. Aucun envol à moins de 26 m d'un pont.
- **Vitesses (après la V1)** : réglées à la fin de `integre-routes.mjs`. Sportive 230 km/h, police 194, voiture de ville 151, camion de pompiers 144, bus 90. Le trafic garde son allure. À haute vitesse : direction moins vive, moins de frottement pour le joueur et la police, quartiers et sol détaillé chargés vers l'avant, dégâts plafonnés à 45 par choc.
- **Sensations** (`raw/metropole/sensations.js`) : traces de pneus (900 segments réutilisés), fumée, poussière dans l'herbe, filets de vitesse au-dessus de 130 km/h (coupés si le système demande moins d'animations), son de moteur à six rapports, crissement et vent.
- **Souris sans capture** : si le navigateur refuse de capturer le curseur, sa position dans l'écran sert de volant (`freeMouse`, `freeAim`).
- **Sols** : pelouse dans un rayon de 19 m autour des maisons (45 à 240 m², moins de 7 m de haut), gravier plus sombre ailleurs. Grande enseigne : une seule par façade et par tranche de 70 m.

## 19. Photos aériennes (BD ORTHO IGN, Licence Ouverte)
- `node ortho.mjs` (dans `raw/metropole/`) télécharge une image de 1024 px par quartier dans `metro/photo/` (662 images, environ 127 Mo, 1 m par pixel). Attention : `build.mjs` vide `metro/` de ses fichiers ; ne pas y laisser le dossier `photo` avant de le relancer.
- `raw/metropole/photo.js` s'en sert de quatre façons : texture du sol au loin, répartition herbe/gravier et teinte près du joueur, couleur de chaque toit (médiane, écartée si un arbre ou une ombre le couvre), arbres là où le feuillage est sombre (1 100 par quartier au plus).
- Sans photo, le quartier garde l'ancien rendu.
- Google Maps et Street View ne sont pas utilisés : leurs conditions interdisent d'en extraire ou d'en dériver un décor.

## 20. Clôtures (`raw/metropole/clotures.js`)
- Placement par règles, pas d'après un relevé : derrière le trottoir devant les maisons (haie, palissade ou muret à grille, un style et une entrée par maison, environ une maison sur six sans rien), autour des terrains de sport (grillage haut, deux entrées), de chaque côté des voies ferrées en ville (interrompu aux rues).
- Panneaux instanciés, cherchés dans `b.fh` (cases de 4 m). Au-dessus de 3,2 m/s (11 km/h) une voiture les casse et ils s'envolent ; en dessous, et à pied, ils bloquent. Vitesse gardée et dégâts : table `FTY`. Le trafic ordinaire les ignore.

## 21. Dessus, dessous et tunnels (`raw/metropole/tunnels.js`)
- `hAt(x,y,z)` : la hauteur du sol dépend de l'altitude `z` de celui qui demande. Sous un tablier on garde le sol du bas, dans un tunnel son plancher. Même règle pour les collisions (`cSol`), les chocs entre voitures (`apart`), la caméra (`camRoof`) et les sauts (`roofAt`, plafond).
- `build.mjs` : les routes IGN de position négative sont classées par la couverture de terrain. Au moins 3,9 m au-dessus : tunnel (5 au total, dont les deux tubes de l'A20). Moins de 3 m : route normale. Entre les deux : ignorée.
- `build.mjs` abaisse les routes qui passent sous un pont pour laisser 5,1 m sous le dessus du tablier (62 cas, pente de 7 %), et relève les bouts de pont à hauteur de berge.
- Le terrain est ouvert à l'entrée des tunnels (`TCUT`), y compris dans le relief de loin (`coarseCut`). Les piles évitent routes et voies (`pierFree`) et sont solides.
- Reste connu : une bretelle de service de l'A20 (19995, 14330) croise un pont à son extrémité, les voitures peuvent y changer de niveau.

## 22. Toits (`raw/metropole/toits.js`)
- Le contour avance vers l'intérieur par étapes ; un côté qui se referme devient un faîtage, deux pans qui se rencontrent séparent le toit en deux ailes. Contrôle sur 44 445 toits complexes : 44 405 couvrent leur bâtiment à 5 % près.

## 23. Trafic et solidité (`raw/metropole/trafic.js`)
- Une voiture suit le segment où elle se trouve (`follow`), même long. Avant, un point de passage à plus de 30 m la faisait se raccrocher au sommet le plus proche, parfois sur la chaussée d'en face.
- `snap` cherche le segment le plus proche dans le bon sens et au bon niveau ; `nextEdge` refuse les virages de plus de 120°, sauf au fond d'une impasse. Au bout d'un sens unique sans suite, la voiture s'arrête et disparaît hors de vue.
- `damage` : choc réduit à 30 % et plafonné à 12 points sur 100 pour le joueur (45 % et 20 points pour les autres) ; les contacts à moins de 0,7 s comptent pour un seul accident. Les explosions (60) ne sont pas réduites.

## 24. Voies ferrées (`raw/metropole/rails.mjs`, `raw/metropole/rails.js`)
- `rails.mjs` réunit les 331 tronçons IGN en 116 lignes et leur calcule une altitude : une membrane tendue, attirée par le relief là où la voie est au sol, libre à moins de 35 m d'un pont ou d'un tunnel (la donnée à 10 m y mélange le haut et le bas). Elle passe 6,2 m sous le dessus des ponts-routes et 6,9 m sous le terrain dans les tunnels.
- 63 ponts-rails et 8 tunnels (9 tronçons IGN). Un pont plus court que la route élargie du jeu est allongé. Les routes sous un pont-rail descendent comme sous un pont-route : 5 m libres au moins sur 49 croisements.
- 41 croisements au même niveau : la route rejoint la hauteur des rails, l'écart s'éteint de 6 cm par mètre (même règle désormais pour les routes abaissées sous les ponts : avant, l'abaissement se propageait sans fin dans les rues raides).
- `rails.js` : terrassement (remblais, tranchées) par `carve` comme pour une route, rails, caténaires des lignes électrifiées, viaducs à arches dès 40 m, culées, croix de Saint-André et barrières levées. `buildTunnels` dessine les tunnels bloc par bloc.

## 25. Zones de mission dégagées
- `build.mjs` note chaque segment de rue de 0 à 9 m de place libre (distance aux murs ; 0 près des voies et des ponts, 1 au fond d'une impasse) et place les 386 lieux sur le meilleur point proche : 141 avaient moins de 6 m, plus aucun. Champs `pois[4..5]`, `bases[4..5]`, `graph.e[8]`.
- `spot` (métiers) cherche d'abord 8 m de place, puis 6, puis 4. Cercles de validation élargis de 2 à 3 m.

## 26. Sauvegarde (`raw/metropole/sauvegarde.js`)
- `localStorage` clé `lc_partie` : argent, santé, place, véhicule, étoiles, contrat, métier en cours, GPS, vue, son. Toutes les 5 s, à la fermeture et avec P. « Nouvelle partie » l'efface avec la progression des métiers (`lc_metiers`).
- Propre à chaque navigateur et à chaque adresse : la version locale et la version en ligne ont chacune la leur.

## 27. Carrosseries (`raw/metropole/carrosserie.js`)
- `roundGeo` calcule une coque par superellipses le long de la voiture ; toit, vitres, feux, joints et bandes sont des morceaux de la même surface décalés de quelques millimètres. `SHP` décrit chaque modèle en une ligne. Deux finesses : fine pour les voitures à maillage propre et le catalogue, légère pour la circulation et le stationnement.
- Les modèles d'origine, anguleux, restent (`city`, `sport`, `van`, `bus`, `taxi`, `police`, `ambulance`). Leur version ronde porte un `r` (`cityr`…) : même véhicule, même `c.type`, dessin choisi par `gk(c)`, tirage à pile ou face par `vary`.
- Mesuré rue de Brettes, 1280 × 800 : 15,9 ms par image contre 13,3 avant.

## 28. Concessions, garage, taxi à commander (`raw/metropole/garage.js`)
- 7 concessions, 16 modèles aux noms inventés (`CAT`), de 1 500 à 85 000 €. Achat sur place, catalogue consultable partout (B). Garage : livraison gratuite, réparation, revente à 70 %. Enregistré dans `lc_partie.gar`.
- Taxi (T) : il suit l'itinéraire de `findRoute` tronçon par tronçon (`navTo`, `navNext`) avec la conduite de la circulation ; s'il attend trop à un feu libre il passe, s'il reste coincé il avance sur sa file (`cabJump`). Prix 8 € + 6 €/km, au prorata si on descend avant. Espace : arrivée immédiate, le temps du trajet est retiré du contrat en cours.

## 29. Gare des Bénédictins (`raw/metropole/gare.mjs`, `raw/metropole/gare.js`)
- Le relief IGN donne ici la hauteur des voies (74 m dans le repère du jeu) ; la ville, la gare et le parvis sont 5,5 m plus haut. `gare.mjs` décrit la dalle (`DALLE` : contour, altitude 79,7 m, hauteur libre 5 m, point où la rampe la quitte), d'après le contour du parvis dans OpenStreetMap.
- `rails.mjs` : sous la dalle, les voies sont en souterrain, donc aucun passage à niveau. `build.mjs` : les rues de la dalle sont à plat, la partie du pont posée dessus devient une rue ordinaire.
- `gare.js` : `dalCarve` (terrain), `dalPrep` (niveaux et murs solides), `buildGare` (murs, garde-corps, ouvertures, mur de soutènement de l'avenue Général de Gaulle).
- Piles : `pierSolid` bloque jusqu'à 3 m au-dessus de son niveau ; ce niveau est `min(sol, tablier - 5 m)`, donc une pile s'arrête toujours 2 m sous le tablier. Avant, 9 ponts bas avaient un mur invisible ; contrôle des 335 ponts routiers : plus aucun.

## 30. Eau

- `raw/metropole/eau.mjs` (appelé par `build.mjs`) : niveau et profondeur de l'eau sur une grille de 4 m, champ `eau` de chaque bloc. Étang : niveau plat ; cours d'eau (ou tracé IGN long, étroit et en pente) : niveau lissé le long du cours. Profondeur = 18 % de la distance à la berge, 2,8 m au plus, 50 cm au moins dans un ruisseau.
- `raw/metropole/eau.js` (injecté dans `index.html`) : fond creusé dans le terrain sauf sous les rues, surface animée, éclaboussures, frein de l'eau, dégâts au-delà de la profondeur admise par le véhicule (`FORD`), flottaison puis naufrage, moteur noyé, nage du joueur.
- Seuls les bâtiments arrêtent encore les voitures ; circulation et passants évitent toujours l'eau.
- Sentiers à pied : quelques-uns passent à gué. Aucune rue ouverte aux voitures n'est sous l'eau dans les secteurs contrôlés.

## 31. Pont Saint-Étienne et viaducs

- Pont Saint-Étienne : `bankEnd` prolongeait le tablier de 24 m de chaque côté, au-dessus des carrefours. Ce pont s'arrête maintenant au bout de son tracé, au niveau du sol (`be` dans `buildBridges`).
- Viaducs ferroviaires (`railDecks`) : une pile gênée par une route se décale de 6 m au plus ; sinon l'arche s'élargit et enjambe la route, avec 4,6 m libres au-dessus de la chaussée. Avant, les deux arches voisines disparaissaient.

## 32. Revente des voitures volées

- `garage.js` : `stolen()` donne le prix ou le motif du refus, `sellStolen()` vend. Prix = 70 % du prix neuf × état de la voiture. Une seule vente toutes les 5 minutes de jeu, volées et achetées confondues (`GAR.wait`, sauvegardé). Uniquement dans une concession, sans police aux trousses ni service en cours. Police, bus, taxis et autres véhicules hors catalogue sont refusés, ainsi que les épaves et les voitures noyées.

## 33. Conducteur visible

- `carrosserie.js` : `SEAT` donne la place du conducteur dans les voitures ouvertes (Barcarolle) ; `drvMesh` l'assoit, `drvUpd` tourne sa tête et ses bras selon le virage. Seulement pour la voiture du joueur : la circulation n'a pas de décapotable.

## 34. Histoire

- `histoire.js` (et `histoire.css`) : dix missions dans l'ordre (`HIS`), chacune est une suite d'étapes prises dans `HS` (aller, voler, livrer, suivre, percuter, rattraper à pied, course, escorte, choix). `run` renvoie vrai quand l'étape est finie ; `stFail` arrête tout.
- Voitures de l'histoire : `c.hist`, conduites par `c.ai` ; `aiRoute` recalcule le chemin dès que la voiture quitte son itinéraire. `stStuck` avance une voiture coincée.
- Les contrats s'arrêtent pendant une mission. Seul le numéro de mission atteint est sauvegardé (`hist.n`) : une mission interrompue reprend au début.
- Les dix missions ont été jouées jusqu'au bout par un pilote automatique, avec les deux fins.
- Livraison (`HS.bring`) : à l'arrivée, `stPark` freine la voiture jusqu'à l'arrêt et dépose le joueur hors de la chaussée. `P.safe` : aucune voiture ne le blesse pendant 3 s ; `c.outT` : une voiture qu'on vient de quitter non plus, dans tout le jeu.

## 35. Passerelles couvertes

- L'IGN décrit la passerelle du boulevard de la Borie (collège André Maurois) comme un bâtiment posé au sol. `passerelles.mjs` (appelé par `build.mjs`) retire la partie en l'air, garde au sol celle qui touche le collège et ajoute le champ `pas` au bloc ; `passerelles.js` la dessine. Le pied fermé et les piles sont dans `d.bld` avec le drapeau « non dessiné » : ils arrêtent les voitures.
- Tracé, longueur et hauteur du faîte : IGN. Couleur et forme du toit : photo aérienne IGN. Hauteur libre (environ 6 m), vitrage, piles et escalier fermé : estimés.
- Contrôle sur toute la métropole : c'était le seul bâtiment IGN à couper une route d'importance 1 à 4.

## 36. Police progressive

- `police.js` : `heatUp` limite un délit à une étoile (deux pour un vol de voiture de police), puis 10 s de répit. `COPN` donne le nombre de poursuivants par étoile (1, 2, 3, 4, 6) ; `copsUpd` envoie un renfort toutes les 7 s.
- `copRam` : un choc avec la police ne compte que si le joueur fonce dedans. Avant, chaque choc donné par la police ajoutait des étoiles : un piéton renversé menait à 5 étoiles en moins d'une minute.
- `pedHit` : premier piéton renversé sans police à moins de 120 m, simple avertissement, oublié au bout de 30 s.

## 37. Rendu (lumière, matières, arbres, personnages)

- `raw/metropole/rendu.js`, injecté par `integre-routes.mjs` (bloc « rendu ») : images seulement, aucune donnée, collision ni conduite.
- Ciel calculé (soleil, nuages qui avancent), brume teintée par le soleil, étalonnage commun ajouté à la fin des shaders de three.js r128.
- `detail(matière, genre)` : grain du bitume et de l'herbe, pierre des murs, reflets et rideaux des vitres (repérées par l'alpha 0,5 de la texture), feuillage découpé qui bouge un peu.
- Arbres : 7 touffes (`CROWN2`), tronc prolongé dans le feuillage. Les troncs et la collision n'ont pas bougé.
- Coût : les arbres sont regroupés par zones de 171 m et ne sont plus dessinés hors écran ; même règle pour le mobilier urbain. Mesure à 1920×1080, blocs tous chargés, sans circulation, moyenne de 4 directions : place Denis-Dussoubs 19,3 → 15,5 ms ; pont Saint-Étienne 15,9 → 13,6 ms.
- Piège : `InstancedMesh` a `frustumCulled=false` par défaut en r128 ; il faut le remettre à `true`, avec une sphère englobante juste (`instGeo`).

## 38. Personnages

- `raw/metropole/personnages.js` remplace les pièces assemblées par un seul maillage souple par personne (`SkinnedMesh`, 13 os, 2 500 à 3 400 triangles). Images seulement : déplacements, vitesses et collisions sont les mêmes.
- `avLook` tire une tenue au sort (haut, bas, coiffure, barbe, lunettes, casquette, sac), gardée dans `p.look`. Le joueur, la police et les personnages de l'histoire (`WHO` dans `histoire.js`) ont la leur.
- `avPose` : trajectoire de chaque pied (appui posé au sol, déroulé talon-pointe, retour), puis hanche et genou calculés. Marche sous 3,6 m/s, course au-dessus de 4,3 m/s (joueur : 3,3 sans Maj, 6 avec) ou pour un passant qui fuit. Glissement du pied d'appui en marche : 0,4 m/s à 3,3 m/s. Attente, nage et chute à part.
- 40 silhouettes au plus pour les passants (`AVL`), maillages repris par `avFree` : la mémoire ne grimpe pas. Ne pas appeler `dispose` sur ces géométries, leurs attributs sont partagés.
- Coût avec 55 passants à 1920×1080 : 12,9 à 15,9 ms par image, contre 14,1 à 15,1 avant.

## 39. Voiture en l'air

- `raw/metropole/vol.js` : `above(a,b)` compare les vraies hauteurs (voiture 1,45 m, bus 3,1 m, piéton 1,75 m, table `CARH`) ; au sol, l'ancienne règle des niveaux (`apart`) reste. `onRoof` : retomber sur un toit fait rebondir. Les clôtures tenaient déjà compte de la hauteur.
- L'herbe ne limite plus la vitesse en vol ; à plus de 8 m du sol la voiture n'est plus reposée d'un coup.
- Affichage : `#alt` (« Hauteur », puis « Saut » pendant 2 s) et repère `ALTM` au sol, sous la voiture, dès 0,4 m.
- Les bâtiments restent pleins sur toute leur hauteur : pas d'atterrissage sur les toits.
- Essais : laisser la page de test sans souris ni clavier, sinon la voiture freine ou tourne.

## 40. Distance d'affichage et circulation

- Portée de vue 470 → 380 m, brume de 150 à 365 m (avant : 170 à 450). Voitures garées, part des places occupées : `hr(x,y,7)` pour les rues (0,74 → 0,44) et `hr(x,y,13)` pour les parkings (0,6 → 0,36). Circulation : 58 → 70 véhicules au plus.
- Réduire la portée seule ne gagnait rien (mesuré) : les quartiers de 1 km partaient entiers à la carte graphique. `raw/metropole/distance.js` : `visUpd` masque les quartiers hors de portée et ne dessine que les mailles proches du relief lointain (environ 650 triangles au lieu de 545 000) ; `farSend` n'envoie que les lignes modifiées. Image identique au pixel près avec et sans ce tri (4 lieux, 4 directions).
- Mesure à 1920×1080, circulation comprise, médiane par image, deux passages : République 18,2 → 15,8 à 16,5 ms ; cathédrale 16,6 → 14,6 à 15,3 ms ; trajet à 40 m/s 17,4 → 15,7 ms.
- Le dôme du ciel (rayon 360) doit rester plus petit que la portée de la caméra.

## 41. Enseignes et vitrines par métier

- `node commerces.mjs` (dans `raw/metropole/`) télécharge les commerces d'OpenStreetMap (ODbL) dans `osm_commerces.json` : position et type seulement, jamais les noms. 2 533 relevés, 2 407 utilisables. `integre-routes.mjs` les convertit en coordonnées du jeu et les inscrit dans `index.html` ; `build.mjs` n'est pas à relancer.
- `raw/metropole/enseignes.js` : `CATS` (métier -> vitrine, store, couleurs, police, noms inventés), `BIGC` (grandes surfaces), `TYPC` et `TYPB` (type OSM -> métier ou grande surface). Pour ajouter un nom, compléter la liste du métier ; l'image des enseignes s'agrandit seule (8 colonnes, rester sous 4 096 px de haut).
- `shopAssign` rattache chaque commerce au bâtiment qui le contient, sinon au plus proche à moins de 12 m (913 sur 915 autour du centre). `shopPlan` découpe la façade en travées et y place les commerces ; un commerce occupe jusqu'à 2 travées, 4 s'il est seul.
- `nameFor` prend dans le métier le nom dont le plus proche porteur est le plus loin. Sans donnée OSM, `filler` choisit un métier de centre-ville ou de quartier selon la densité de commerces (8 autour), sans nom identique à moins de 260 m d'un vrai commerce.
- Vitrines : 32 dessins dans une seule image (`frontTex`, 8 x 4). Store à la couleur de l'enseigne. Croix verte pour les pharmacies, carotte rouge pour les tabacs.
- Grande surface seulement si le bâtiment fait plus de 650 m² et 13 m de haut au plus, hors zone dense sauf type connu. S'il y a des logements au-dessus, l'enseigne reste sur le bandeau.
- Coût : aucun écart mesurable (13,3 et 13,0 ms contre 15,0 et 13,8 avant, mesures bruitées).

## 42. Toits réels, matériaux et époques du centre (`raw/metropole/toits-laser.mjs`)

Zone : carré de 2,56 km autour de 45,8315 N / 1,2600 E. Le reste de la métropole garde les toits déduits du contour.

- **Sources** : MNS LiDAR HD de l'IGN (0,5 m, tuiles gardées dans `laser/`), BD ORTHO pour la couleur, BDNB du CSTB (Licence Ouverte) pour matériaux et année. Tables à placer dans `raw/metropole/bdnb/` : `batiment_construction.csv` et `batiment_groupe_ffo_bat.csv`, extraites de `https://open-data.s3.fr-par.scw.cloud/bdnb_millesime_2026-02-b/millesime_2026-02-b_dep87/open_data_millesime_2026-02-b_dep87_csv.zip` (323 Mo). Ne pas utiliser les tables de propriétaires.
- **Pans** : plan local de chaque point, recherche des plans dominants, pente alignée sur un mur pour une gouttière horizontale, puis découpe du contour par les arêtes, noues et décrochements (arbre de découpe). Les petits groupes de points au-dessus d'un pan deviennent des cheminées.
- **Rejets** : écart trop grand au laser (arbres), pan démesuré, bâtiment trop bas ; l'ancien toit reste. Environ 11 600 toits réels sur 13 644 contours, écart médian de 4 à 5 cm.
- **Ordre** : `node toits-laser.mjs` (3 min, produit `toits_laser.json`, non versionné), puis `build.mjs`, puis `integre-routes.mjs`. Sans ce fichier, `build.mjs` revient aux anciens toits (« toits réels 0 »).
- **Couleurs** : toit d'après la photo aérienne, qui tranche aussi quand le matériau est inconnu. Murs : palette par époque (`WALLE`, `facades.js`), choisie à la main ; la brique apparente est réservée à 1850-1945, la BDNB comptant aussi les briques creuses enduites.
- Églises, monuments à recette et gare : inchangés.

## 43. Façades par époque (`raw/metropole/epoques.js`)

Dans le centre, l'époque, le matériau (BDNB) et la hauteur choisissent un des douze modèles de façade : pan de bois, enduit à la chaux et granit, pierre du XIXe avec garde-corps, brique à frise de céramique, années 30, panneaux de béton 1946-1974, pavillon, immeuble 1975-2000, après 2000, et trois variantes de volets. Un bâtiment sans date garde l'ancienne façade. Les modèles sont dessinés au démarrage dans une texture à couches (trois états : ouvert, volets fermés, porte), avec une seconde texture à couches calculée à partir du dessin : relief, rugosité, occlusion. Le modèle est codé dans `uv.x` = (modèle + 2) × 64 : même matériau, aucun appel de dessin de plus. Corniches et balcons sont en vraie géométrie. Les façades sont des modèles d'époque, pas les vraies façades de Limoges.

## 44. Rendu (`rendu.js`, `image.js`, `ciel.mjs`)

- **Ciel HDRI** : « Kloofendal 48d Partly Cloudy (Pure Sky) », Greg Zaal et Jarod Guest, Poly Haven, CC0. Fichier 4k à placer dans `raw/metropole/hdri/ciel.hdr` ; `node ciel.mjs 2.4` aligne le soleil sur celui du jeu et écrit `hdri/ciel.png` (converti en `metro/ciel.jpg`, qualité 86) et `ciel-sh.json` (lumière ambiante). Il éclaire, se reflète dans les vitres, l'eau et les carrosseries.
- **Matières** : relief par bruit procédural et par la texture, soleil recalculé au pixel, rugosité, feuillage translucide à contre-jour.
- **Ombres** : pénombre plus large quand l'objet est loin du sol. Les ombres du décor fixe sont gardées en mémoire et refaites tous les 14 m ; seuls véhicules et personnages sont redessinés à chaque image. Gain mesuré : environ 8 ms par image dans le centre.
- **Image finale** : occlusion et lumière volumétrique à définition réduite, flou de mouvement d'après le déplacement de la caméra (voiture du joueur nette, coupé si le système demande moins d'animations), étalonnage, léger vignettage.
- **Eau** : reflet planaire, une image sur deux, seulement si une rivière est devant et proche.
- **Niveaux** : touche O (complets, moyens, légers), mémorisé. Sans choix du joueur, le jeu essaie un cran de moins s’il reste sous 32 images par seconde, et revient en arrière si cela n’accélère pas au moins de 10 % (processeur limitant).

## 45. Palais de justice, place d'Aine (`raw/metropole/palais.js`)

- **Bon bâtiment** : zone IGN « Cour d'Appel de Limoges ». L'ancienne recette était posée par erreur sur le tribunal judiciaire moderne, 300 m plus loin, qui redevient un bâtiment ordinaire.
- **Sources** : cotes (façade 46,7 m, corniche, faîtage, saillie du portique, perron de 3,3 m, cour) tirées du LiDAR HD et de la BD TOPO de l'IGN ; dessin d'après deux photos de l'agence Meurisse, 1929, BnF, domaine public (« Limoges, procès Barataud », Wikimedia Commons).
- **Recette** `"mode": "palais"` dans `raw/monuments.json` : le jeu appelle `palais()` à la place des murs et du toit habituels.
- **Suppositions** : portes de la loggia, façades latérales et arrière, motif exact du fronton et nombre de marches.
- **Perron** : hauteurs dans `bridgeH`, obstacles (murs d'échiffre, socle, colonnes) dans `tunW`.
- `build.mjs` échoue avec EPERM si le serveur local tient un fichier de `metro/` ouvert : arrêter le serveur, puis relancer.

## 46. Niveau d'image « ultra » (`image.js`, `rendu.js`)

- Quatrième niveau, choisi par la touche O (ordre : légers, moyens, complets, ultra) et mémorisé. Jamais activé tout seul ; les trois autres niveaux gardent leur rendu.
- **Ombres** : carte de 5120 sur 300 m au lieu de 2048 sur 240 m (deux fois plus fine), 20 échantillons au lieu de 12.
- **Occlusion et lumière volumétrique** : pleine définition (1920 de large au plus), 16 et 20 pas.
- **Reflets** : la rue autour du joueur est filmée dans un cube de 256 px, une face par image, sur 115 m. Deux cubes en alternance (jamais lire celui qu'on dessine). Toute matière créée par `shiny()` et les vitres des façades l'utilisent ; la boutique, qui a son propre moteur 3D, garde le décor fixe `ENV`.
- **Fluidité** : sous environ 47 images par seconde pendant plusieurs secondes, essai du niveau « complets », conservé seulement s'il fait gagner 10 %.
- Mesuré sur RTX 3050 et Ryzen 5 5600G en 1920 x 1080, au volant dans le centre : environ 10 ms par image, contre 7 en « complets ».
