// ---- commerces : métier réel (OpenStreetMap, position et type seulement), nom toujours inventé, vitrine et store du même métier
// métier : vitrine | store (1 oui) | couleurs fond/texte | police | noms
const G_='Georgia',A_='Arial',B_='Arial Black',I_='Impact',S_='Brush Script MT';
const CATS={
 pain:[0,1,'#5b2d16/#f6dca4 #c98a2b/#ffffff #f3e6cc/#7a3d12 #274b3c/#f4dfae',G_,'Le Fournil du Kaolin,Boulangerie Mie d’Or,Aux Blés Dorés,La Mie Limousine,Le Pain Perché,Fournil Croustille,La Huche à Pain,Au Bon Levain,Pains & Miettes,Le Pétrin Joyeux,La Baguette Bavarde,Boulangerie Farinette,Les Deux Miches'],
 mode:[1,0,'#f7e3e6/#8f2149 #1c1c20/#f3e9dc #dfe6ea/#26394a #3a2440/#f5cfe0',G_,'Mode Capucine,Boutique Lin & Laine,La Penderie,Maille à Part,Chemise & Chiffon,L’Ourlet Chic,Friperie Zigzag,Le Grand Chic,Robe Pivoine,Tenue Correcte,Bouton d’Or,Le Dressing de Lou,Veste & Cie,Fil Blanc'],
 coif:[2,0,'#1a1a1d/#ff8fb4 #1f2a38/#f0c46a #e9e2f3/#5a2f86 #f4f1ea/#23242a',S_,'Coiff’Éclair,Salon Moustache,Tif & Tondeuse,Mèche Rebelle,L’Hair du Temps,La Boucle Folle,Ciseaux d’Argent,Barbier Poil Net,Chignon & Co,Frange Alors,Salon Ondulette,L’Épi Rebelle,Raie au Milieu'],
 resto:[3,1,'#6a1230/#f4d9a0 #12352b/#f3e3b6 #8c1d2b/#fff1dc #4a2f16/#f0cf8a #1d2f4a/#f1e2c0',G_,'Bistrot des Émaux,Chez Mamie Clafoutis,Le Châtaignier,La Table du Potier,Le Cèpe à la Une,L’Assiette Creuse,La Marmite Rouge,Auberge du Ragondin,Le Petit Fait-Tout,La Fourchette Bleue,Le Couvert de Trop,Au Coin du Fourneau,Le Four à Bois,La Cocotte Fêlée,Le Plat du Jour,La Cuillère d’Étain'],
 pizza:[3,1,'#1e6b34/#fff4d6 #b3261e/#fff3d8',I_,'Pizza Ragondin,Pizzeria Basilico,La Pâte Fine,Pizza Quatre Coins,Forno Limousin'],
 crepe:[3,1,'#14365e/#f7d774',G_,'Crêperie Krampouzig,La Galette Dorée,Crêpes & Bolées'],
 kebab:[3,0,'#d8410f/#fff3c9 #1b1b1f/#ffc21c #a3151c/#ffe9b0',I_,'Kebab de l’Étoile,Burger Bouboule,Frites & Compagnie,Tacos Moustique,Le Grill Pressé,Sandwich Express,Wrap Hop,Broche Dorée'],
 asie:[3,0,'#101418/#ff5c4a #7a1016/#f6d58a',A_,'Sushi Nénuphar,Le Bol de Jade,Wok Lotus,Nouilles du Dragon,Le Bambou d’Or'],
 bar:[4,1,'#12352b/#f3e3b6 #12408c/#ffffff #2b1a12/#f2c879 #7a1f14/#ffe6b8',G_,'Café de la Biscotte,Le Comptoir Bleu,Bar du Canard,Le Zinc Limougeaud,Café des Deux Ponts,La Mousse Tranquille,Le Verre à Pied,Café du Tramway,Le Perroquet Gris,Chez Dédé,L’Apéro du Coin,Bar des Sportifs,La Cafetière'],
 pharma:[5,0,'#0d7a43/#ffffff #ffffff/#0d7a43',A_,'Pharmacie du Tilleul,Pharmacie des Émaux,Pharmacie du Pont,Pharmacie des Halles,Pharmacie du Marronnier,Pharmacie Centrale,Pharmacie de la Fontaine,Pharmacie des Remparts,Pharmacie du Lavoir,Pharmacie du Parc'],
 banque:[6,0,'#0d4a3a/#e9f4d8 #17335f/#ffffff #a01c30/#ffffff #e8edf2/#1b3c66',A_,'Banque du Cèdre,Caisse de la Vienne,Banque Tirelire,Crédit du Potier,Banque des Trois Clés'],
 poste:[6,0,'#f3cf2f/#1b3b7a',B_,'Bureau de Poste'],
 assur:[6,0,'#274b8f/#ffffff #e8eef6/#244c86 #0f6f6a/#ffffff',A_,'Assurances Parapluie,Assur’Tranquille,Mutuelle du Hérisson,Cabinet Bonne Garde,Assurances du Phare'],
 interim:[6,0,'#5b2c83/#ffffff #e07b1a/#ffffff',A_,'Intérim Coup de Main,Emploi Tremplin,Agence Bras Droit'],
 immo:[7,0,'#e6522c/#ffffff #1f3a35/#e8d9b0 #f4f4f2/#b3261e #14365e/#ffffff',A_,'Immo Clés en Poche,Toits du Limousin,Agence Quatre Murs,Pierre & Perron,Immo Paillasson,Agence du Perron'],
 voyage:[7,0,'#1c8fc4/#ffffff',A_,'Voyages Grand Large,Agence Boussole'],
 epice:[8,1,'#e8e0cc/#8a2a12 #2c7a32/#ffffff #b3191f/#fff3d8',G_,'Épicerie Tartempoint,Le Panier du Coin,Alimentation du Quartier,Primeur Courgette,L’Épicerie de Zoé,Au Petit Cabas,Supérette du Pont'],
 viande:[9,1,'#a3151c/#ffffff #f4ece0/#a3151c',G_,'Boucherie Ducoteau,Boucherie du Limousin,L’Entrecôte d’Or,Boucherie Gigot,Aux Bons Morceaux'],
 trait:[9,1,'#2f6a3f/#fff6da #7a1f14/#ffd98a',G_,'Traiteur Persillade,Le Roi du Pâté,Traiteur Fin Bec'],
 poisson:[9,1,'#0f6f8f/#ffffff',B_,'Poissonnerie Goujon,La Marée Limousine'],
 fromage:[9,1,'#f1d36a/#4a2c0c',G_,'Fromagerie Trouvetou,La Cloche à Fromage'],
 garage:[10,0,'#23272e/#ffb02a #1a4d8f/#ffffff #c4161c/#ffffff',B_,'Garage du Piston,Auto Boulon,Garage Clé de 12,Carrosserie Tôle Lisse,Garage Bielle & Fils,Méca Limousin,Garage du Rond-Point'],
 moto:[10,0,'#17181b/#ff5a2a',I_,'Moto Pétarade,Deux Temps Moto'],
 hotel:[11,0,'#1d2f4a/#f0d58f #5a1626/#f5dfb5',G_,'Hôtel des Porcelainiers,Hôtel du Beffroi,Hôtel Bonne Nuit,Hôtel de la Vienne,Hôtel du Cerf'],
 optic:[12,0,'#0f3e86/#ffffff #f2f4f6/#1d2a38 #167a7a/#ffffff',A_,'Optique Clairdoeil,Lunettes Binocle,Optique Bon Oeil,La Vue Nette,Optique des Halles'],
 fleur:[13,1,'#e9f3e2/#5a7d2e #2f4f34/#f6d9e4',S_,'Les Fleurs d’Ondine,Pétales & Rosée,Au Bouton de Rose,Fleurs Coquelicot,La Jonquille'],
 bijou:[14,0,'#17122b/#e2c67a #f3eee4/#5d4520',G_,'Bijoux Saphira,L’Écrin d’Or,Horlogerie Tic-Tac,Bijouterie Perle Fine'],
 chauss:[15,0,'#c9463a/#ffffff #ede3d3/#5a3218',B_,'Chaussures Trottine,Au Bon Pied,Le Soulier Verni,Pointure & Cie'],
 lave:[16,0,'#1c8fc4/#ffffff #e7eef6/#244c86',B_,'Laverie Bulle,Pressing Plissé,Laverie du Tambour,Pressing Col Blanc'],
 livre:[17,0,'#24404f/#f2e7cf #3c5b2a/#f5eccb',G_,'Aux Mille Pages,Librairie du Hérisson,La Page Cornée,Librairie Marque-Page'],
 vin:[18,0,'#4b0f22/#f0d9a6 #2a2a24/#d9c07a',G_,'Cave du Limonadier,Le Tire-Bouchon,La Cave aux Fûts,Vins & Barriques'],
 doux:[19,1,'#3a1a10/#e8b980 #f6e4ea/#8a2a4a',S_,'Chocolats Maribel,Confiserie Berlingot,Pâtisserie Religieuse,Au Macaron Doré'],
 the:[19,0,'#dfe8d5/#34552f',G_,'Thé & Théière,La Feuille de Thé'],
 glace:[19,1,'#bfe6f5/#16457a',I_,'Glaces Pingouin,Glacier Trois Boules'],
 ecran:[20,0,'#0c1f3d/#58e0a8 #ffffff/#d8410f #222831/#7fd1e8',B_,'Informatique Octet,Téléphone Allô Quoi,Répar’Écran,Ordi Souris Verte,Mobile & Cie'],
 maison:[21,0,'#efe9dd/#4a3a28 #2d3f45/#f1e4c8',G_,'Maison Coussin,L’Atelier du Salon,Déco Tournesol,Lampes & Lubies,Cuisines Zeste'],
 porce:[21,0,'#f4f6fb/#1b4c9c #1b4c9c/#ffffff',G_,'Porcelaine & Cie,L’Assiette Blanche,Émaux du Potier'],
 velo:[22,0,'#f2b01e/#1c1c1c',I_,'Le Vélo Bavard,Cycles Dérailleur,La Roue Libre'],
 sport:[22,0,'#0a6fb8/#ffffff',I_,'Sport Mollet,Foulée Limousine'],
 jouet:[23,0,'#f6c31c/#b51f53 #35a0a0/#ffffff',I_,'Jouets Patatras,La Toupie,Le Dé Pipé'],
 cadeau:[23,0,'#e9d7ee/#5c2b78 #c0392b/#ffffff',S_,'Cadeaux Surprise,Bazar Bric & Broc,La Boîte à Malices'],
 beaute:[24,0,'#f3dfe2/#7a2a4a #2a2a30/#e9c9b0',S_,'Institut Belle Mine,Beauté Camomille,Parfums Violette,L’Ongle Verni,Institut Pomme d’Api'],
 tabac:[25,0,'#b3191f/#ffffff #f2d21b/#1a1a1a',B_,'Tabac Le Pipelet,Presse du Coin,Tabac des Halles,Tabac de la Gare,Presse Gros Titre,Le Kiosque à Papier'],
 vape:[25,0,'#20303a/#9ff0d8',A_,'Vapo Nuage,La Petite Vapeur'],
 atelier:[26,0,'#43311f/#ead9b4 #34424c/#ffffff',G_,'Cordonnerie Semelle,Serrurerie Trois Tours,Atelier Copeaux,Artisan Règle d’Or,Vitrerie Clair & Net,Clés Minute'],
 coutur:[1,0,'#efe6f2/#5c2b78',S_,'Retouches Fil d’Ariane,Mercerie Dé à Coudre'],
 funer:[27,0,'#2c3038/#e6e2d8',G_,'Pompes Funèbres du Saule,Marbrerie de l’If'],
 medic:[27,0,'#e7f1f4/#17627a',A_,'Audition Fine Oreille,Matériel Médical Béquille,Audition Colimaçon'],
 veto:[27,0,'#3b7d6b/#ffffff',A_,'Clinique Vétérinaire du Chat'],
 animal:[23,0,'#f26a1b/#ffffff',B_,'Animo Croquette,Toilettage Patte Douce'],
 encre:[28,0,'#17181b/#e0503c',I_,'Tatouage Encre Noire,Encre & Aiguille'],
 disque:[28,0,'#191919/#ffb42a',I_,'Disques Microsillon,La Boîte à Musique'],
 broc:[28,0,'#5c4a33/#f2e2bd',G_,'Brocante Grenier,Antiquités Guéridon,Dépôt Seconde Vie'],
 photo:[20,0,'#222831/#7fd1e8',A_,'Photo Minute Papillon,Copies Conformes'],
 ecole:[7,0,'#ffffff/#c01822 #c01822/#ffffff',B_,'Auto-École du Virage,Auto-École Créneau,Auto-École Feu Vert,Auto-École du Stop'],
 cine:[4,0,'#1a1020/#ffd34a',I_,'Cinéma Strapontin'],
 divers:[31,0,'#e6e2d8/#3a4048 #3a4a55/#f1ede2',G_,'Boutique du Coin,Au Petit Commerce,L’Échoppe,Chez Lucienne,Le Magasin Général']};
// grandes surfaces : famille -> vitrine | noms|fond|texte
const BIGC={super:[29,'SUPERPANIER|#c4161c|#ffffff;HYPER LIMO|#004f9e|#ff9d1e;CABAS PLUS|#2c7a32|#ffffff;MARCHÉ MALIN|#f2c21b|#1b3b7a;FRIGO CONTENT|#0a6fb8|#ffffff'],brico:[30,'MAXI BRICOLO|#f29400|#17324d;CARRELAGE CARRÉ|#e8e6e0|#b3261e;VIS & PERCEUSE|#1d3f2c|#ffd21c'],
 meuble:[21,'GIGAMEUBLE|#12479a|#ffd400;BUT ET BUTTE|#d7261e|#ffffff;LITERIE DODO|#1a2c66|#cfe3ff;CUISINES ZESTE|#6fae2c|#ffffff'],jardin:[13,'JARDI TOUFFU|#2c7a32|#ffffff;LA SERRE FOLLE|#e9f3e2|#2f6a3f'],sport:[22,'SPORTORAMA|#0a6fb8|#ffffff;TERRAIN DE JEU|#17181b|#7ee04a'],
 electro:[20,'ÉLECTROPLOUF|#1b1b1f|#ffd21c;WATT & CO|#c4161c|#ffffff'],vetem:[1,'TISSUS BOBINE|#7a2a86|#ffffff;MONDO CHAUSSE|#e2007a|#ffffff;FRINGUE CITY|#1b1b1f|#ffffff'],auto:[10,'PNEUS RONDO|#ffe000|#1a1a1a;AUTO BOULON|#23272e|#ff5a2a;MOTEUR CITY|#1a4d8f|#ffffff'],
 bazar:[30,'BAZAR GÉANT|#e2007a|#ffffff;TOUT À TROUVER|#f29400|#ffffff;ANIMO RAMA|#f26a1b|#ffffff']};
const TYPC={bakery:'pain',pastry:'doux',confectionery:'doux',chocolate:'doux',ice_cream:'glace',tea:'the',coffee:'the',clothes:'mode',boutique:'mode',fashion_accessories:'mode',bag:'mode',leather:'mode',baby_goods:'mode',charity:'broc',hairdresser:'coif',hairdresser_supply:'coif',restaurant:'resto',fast_food:'kebab',cafe:'bar',bar:'bar',pub:'bar',pharmacy:'pharma',chemist:'beaute',bank:'banque',gold_buyer:'bijou',post_office:'poste',insurance:'assur',employment_agency:'interim',estate_agent:'immo',travel_agent:'voyage',travel_agency:'voyage',outpost:'divers',convenience:'epice','convenience;gas':'epice',greengrocer:'epice',farm:'epice',general:'epice',frozen_food:'epice',supermarket:'epice',dairy:'fromage',cheese:'fromage',butcher:'viande',deli:'trait',caterer:'trait',seafood:'poisson',
 car_repair:'garage',car:'garage',car_parts:'garage',tyres:'garage',caravan:'garage',motorcycle:'moto',motorcycle_repair:'moto',hotel:'hotel',optician:'optic',florist:'fleur',garden_centre:'fleur',jewelry:'bijou',watches:'bijou',shoes:'chauss',laundry:'lave',dry_cleaning:'lave',ironing:'lave',books:'livre',stationery:'livre',alcohol:'vin',wine:'vin',beverages:'vin',winery:'vin',distillery:'vin',brewery:'vin',mobile_phone:'ecran',computer:'ecran',electronics:'ecran',electronics_repair:'ecran',appliance:'ecran',electrical:'ecran',furniture:'maison',interior_decoration:'maison',houseware:'maison',kitchen:'maison',bed:'maison',carpet:'maison',household_linen:'maison',fireplace:'maison',flooring:'maison',window_blind:'maison',frame:'maison',pottery:'porce',enamel:'porce',bicycle:'velo',sports:'sport',water_sports:'sport',fishing:'sport',
 toys:'jouet',games:'jouet',gift:'cadeau',variety_store:'cadeau',craft:'cadeau',beauty:'beaute',cosmetics:'beaute',perfumery:'beaute',massage:'beaute',tobacco:'tabac',newsagent:'tabac','e-cigarette':'vape',cannabis:'vape',shoemaker:'atelier',shoe_repair:'atelier',locksmith:'atelier',carpenter:'atelier',joiner:'atelier',plumber:'atelier',electrician:'atelier',glaziery:'atelier',hardware:'atelier',doityourself:'atelier',paint:'atelier',tool_hire:'atelier',rental:'atelier',upholsterer:'atelier',cabinet_maker:'atelier',dressmaker:'coutur',tailor:'coutur',fabric:'coutur',funeral_directors:'funer',hearing_aids:'medic',medical_supply:'medic',veterinary:'veto',pet:'animal',pet_grooming:'animal',tattoo:'encre',tatoo:'encre',music:'disque',musical_instrument:'disque',luthier:'disque',second_hand:'broc',antiques:'broc',collector:'broc',photo:'photo',copyshop:'photo',photographer:'photo',printer:'photo',driving_school:'ecole',cinema:'cine',yes:'divers'};
const TYPB={supermarket:'super',frozen_food:'super',wholesale:'super',doityourself:'brico',hardware:'brico',trade:'brico',paint:'brico',flooring:'brico',furniture:'meuble',kitchen:'meuble',bed:'meuble',interior_decoration:'meuble',carpet:'meuble',garden_centre:'jardin',agrarian:'jardin',garden_machinery:'jardin',sports:'sport',bicycle:'sport',electronics:'electro',appliance:'electro',computer:'electro',clothes:'vetem',shoes:'vetem',fabric:'vetem',car:'auto',car_parts:'auto',car_repair:'auto',tyres:'auto',caravan:'auto',motorcycle:'auto',variety_store:'bazar',department_store:'bazar',houseware:'bazar',toys:'bazar',pet:'bazar'};
// une seule image pour toutes les enseignes : 8 colonnes de 408 x 80
const SGC=8,SGW=SGC*408,SGL=[];const CATN={},BIGN={};
for(const c in CATS){const[w,aw,pal,f,nm]=CATS[c],P=pal.split(' ');CATN[c]=nm.split(',').map((n,i)=>{const[bg,fg]=P[i%P.length].split('/');SGL.push([n,bg,fg,f]);return SGL.length-1})}
for(const c in BIGC)BIGN[c]=BIGC[c][1].split(';').map(q=>{const[n,bg,fg]=q.split('|');SGL.push([n,bg,fg,'']);return SGL.length-1});
const SGH=Math.ceil(SGL.length/SGC)*80;
const signTex=(()=>{const c=document.createElement('canvas');c.width=SGW;c.height=SGH;const o=c.getContext('2d');o.textAlign='center';o.textBaseline='middle';
 SGL.forEach(([n,bg,fg,ft],k)=>{const x=k%SGC*408,y=(k/SGC|0)*80;o.fillStyle=bg;o.fillRect(x,y,408,80);o.strokeStyle=fg;o.globalAlpha=.55;o.lineWidth=2.5;o.strokeRect(x+6,y+6,396,68);o.globalAlpha=1;o.fillStyle=fg;let z=ft?48:54;const f=ft||B_;do{o.font=(ft?'bold ':'900 ')+z+'px "'+f+'", Arial, sans-serif';z-=2}while(o.measureText(n).width>370&&z>16);o.fillText(n,x+204,y+42)});
 const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;return t})();
const sgUV=k=>{const x=k%SGC*408,y=(k/SGC|0)*80,e=1.5;return[(x+e)/SGW,1-(y+80-e)/SGH,(x+408-e)/SGW,1-(y+e)/SGH]};
// ---- vitrines : une case de 256 px par métier, 8 x 4
const frontTex=(()=>{const c=document.createElement('canvas');c.width=2048;c.height=1024;const o=c.getContext('2d');let sd=7;const R=(a=1,b=0)=>{sd=(sd*16807)%2147483647;return b+(a-b)*sd/2147483647};const pk=a=>a[Math.min(a.length-1,R(a.length)|0)];
 const r=(x,y,w,h,f)=>{o.fillStyle=f;o.fillRect(x,y,w,h)},ci=(x,y,q,f,s)=>{o.beginPath();o.arc(x,y,q,0,7);if(f){o.fillStyle=f;o.fill()}if(s){o.strokeStyle=s;o.stroke()}},el=(x,y,a,b,f,t=0)=>{o.beginPath();o.ellipse(x,y,a,b,t,0,7);o.fillStyle=f;o.fill()},ln=(x,y,u,v,s,w=2)=>{o.strokeStyle=s;o.lineWidth=w;o.beginPath();o.moveTo(x,y);o.lineTo(u,v);o.stroke()},po=(f,...p)=>{o.beginPath();for(let i=0;i<p.length;i+=2)o.lineTo(p[i],p[i+1]);o.closePath();o.fillStyle=f;o.fill()};
 const sh=(ys,f='#c9b48c')=>ys.forEach(y=>r(14,y,146,4,f)),lamp=x=>{ln(x,70,x,92,'#1c1c1c',2);po('#e8b94a',x-9,102,x+9,102,x+4,92,x-4,92);el(x,104,7,3,'#fff3c4')};
 const bot=(x,y,f,h=30)=>{r(x-4,y-h*.66,8,h*.66,f);r(x-1.6,y-h,3.2,h*.4,f);r(x-3.5,y-h*.45,7,h*.22,'#efe4c8')};
 const tableau=(x,y,w,h,f)=>{r(x,y,w,h,'#f6f4ee');r(x+3,y+3,w-6,h*.55,f);r(x+3,y+h*.7,w-10,2,'#666');r(x+3,y+h*.82,w-14,2,'#999')};
 const D=[
 ()=>{sh([128,168]);for(let i=0;i<9;i++){o.save();o.translate(24+i*15,127);o.rotate(-.12);r(-3,-38,7,38,pk(['#d79a4a','#c98436','#e0ab5c']));o.restore()}for(let i=0;i<6;i++)el(28+i*23,160,11,8,pk(['#c98436','#b8722c','#dba452']));for(let i=0;i<8;i++){el(24+i*18,207,8,6,'#d9983f');el(24+i*18,204,5,3,'#efc479')}},
 ()=>{for(let i=0;i<4;i++){const x=34+i*34,f=pk(['#c0392b','#2c5f8a','#e0c9a0','#3f6b4a','#8a4a7a','#26262c']);ci(x,102,6,'#e9dccb');po(f,x-12,112,x+12,112,x+9,146,x-9,146);if(i%2)po(f,x-9,146,x+9,146,x+16,186,x-16,186);else{r(x-9,146,7,44,'#2d3440');r(x+2,146,7,44,'#2d3440')}ln(x,186,x,210,'#777',2);el(x,211,10,3,'#777')}},
 ()=>{for(let i=0;i<3;i++){const x=40+i*46;r(x-15,88,30,54,'#e9eef0');r(x-13,90,26,50,'#a9c3cf');ln(x-8,132,x+6,94,'rgba(255,255,255,.7)',3);r(x-13,168,26,9,'#26262b');r(x-10,146,20,24,pk(['#a3202c','#26262b','#5c3a7a']));ln(x,177,x,206,'#b9bec2',4);el(x,208,13,4,'#b9bec2')}},
 ()=>{for(const x of[42,88,134])lamp(x);for(let i=0;i<3;i++){const x=40+i*47;po('#f3efe6',x-19,170,x+19,170,x+15,186,x-15,186);r(x-2,186,4,26,'#4a3220');el(x,169,7,2.5,'#ffffff');bot(x+11,170,'#3f5a2a',22);r(x-24,176,4,36,'#6d4326');r(x-24,160,4,18,'#6d4326');r(x+20,160,4,52,'#6d4326')}},
 ()=>{sh([112,142],'#6d4326');for(let i=0;i<12;i++){bot(22+i*12,112,pk(['#2f5a34','#8a4a1c','#c9a04a','#6a1b2a']));bot(22+i*12,142,pk(['#2f5a34','#d8d2c0','#8a4a1c','#274f7a']),26)}r(14,172,146,10,'#8a5a30');r(20,182,134,34,'#5c3a1e');for(let i=0;i<4;i++){const x=34+i*36;el(x,190,10,4,'#b3261e');ln(x,192,x,216,'#c9ccd0',3)}},
 ()=>{sh([118,150,182],'#eef4f2');for(const y of[118,150,182,214])for(let i=0;i<10;i++){const h=R(24,12);r(20+i*14,y-h,11,h,pk(['#ffffff','#bfe3cf','#8fc7dc','#f2d7a0','#e6eef2']));r(20+i*14,y-h*.5,11,3,'#0d7a43')}r(74,78,26,8,'#19b35c');r(83,69+1,8,24,'#19b35c')},
 ()=>{r(14,150,146,66,'#7d8890');r(22,160,60,6,'#c9a56a');r(26,166,4,50,'#8b6a3c');r(74,166,4,50,'#8b6a3c');r(38,140,26,18,'#22262b');r(41,143,20,12,'#8fd0ee');for(const x of[104,132]){r(x,168,20,22,'#33507a');ln(x+10,190,x+10,212,'#888',3)}tableau(98,84,24,40,'#4f8fc9');tableau(128,84,24,40,'#e0a23c');tableau(24,84,40,30,'#5aa57a')},
 ()=>{for(let j=0;j<4;j++)for(let i=0;i<5;i++)tableau(20+i*28,78+j*33,23,29,pk(['#7fb2dc','#8fbf7a','#d9b37a','#c98a6a','#9aa8b8']))},
 ()=>{for(let j=0;j<2;j++)for(let i=0;i<3;i++){const x=18+i*47,y=164+j*28,f=pk(['#d8362a','#e89a24','#5f9e3a','#e9d23c','#7a3f86']);for(let k=0;k<8;k++)ci(x+5+k*4.6,y-1-(k%2)*4,4.6,f);r(x,y,42,18,'#a8794a');r(x,y+8,42,2,'#7a532e')}sh([110,140]);for(const y of[110,140])for(let i=0;i<11;i++)r(20+i*13,y-R(24,14),10,24,pk(['#c4452f','#e3c04a','#4a7fb0','#e9e2cf','#5e8f74']))},
 ()=>{r(14,70,146,40,'#eef1f0');for(let i=0;i<5;i++){const x=30+i*29;ln(x,74,x,84,'#888',2);el(x,98,7,14,pk(['#a3352c','#8a2a22','#c26a4a']))}r(14,150,146,40,'#cfe3ea');for(let i=0;i<7;i++){r(18+i*20,170,17,14,'#f4f4f2');el(26+i*20,172,7,5,pk(['#c4453a','#d9786a','#e6c06a','#f0d9b0']))}r(14,190,146,26,'#e9ecec');r(14,150,146,3,'#fff')},
 ()=>{r(14,70,146,146,'#4a5058');for(let i=0;i<9;i++)r(14,72+i*7,146,2,'#6b737c');r(22,138,130,78,'#23272d');po('#c0392b',30,196,36,176,56,172,70,158,108,158,122,174,144,178,146,196);po('#9fc4d8',62,172,74,161,88,161,88,172);po('#9fc4d8',92,172,92,161,106,161,115,172);for(const x of[56,122]){ci(x,196,11,'#111');ci(x,196,5,'#aab')}ln(20,206,156,206,'#d9b23a',4)},
 ()=>{lamp(50);lamp(124);r(40,166,94,8,'#caa15a');r(44,174,86,42,'#6b4022');for(let i=0;i<6;i++){r(60+i*10,120,6,8,'#d8b45a');ci(63+i*10,133,2.4,'#d8b45a')}r(54,114,66,30,'rgba(90,50,24,.5)');el(146,190,9,18,'#3c7a42');r(140,204,12,12,'#b5613a');r(18,186,18,30,'#8a2433');r(18,166,18,22,'#8a2433')},
 ()=>{sh([112,146,180],'#e9eef2');o.lineWidth=2.5;for(const y of[104,138,172,206])for(let i=0;i<5;i++){const x=28+i*29,f=pk(['#1b1b1f','#8a4a1c','#1f4e8a','#b3261e']);ci(x-5.5,y,5,'rgba(190,225,240,.8)',f);ci(x+6.5,y,5,'rgba(190,225,240,.8)',f)}},
 ()=>{for(let i=0;i<7;i++){const x=26+i*21,y=i%2?208:190;po('#a7adb0',x-9,y-16,x+9,y-16,x+6,y+6,x-6,y+6);for(let k=0;k<9;k++){const a=R(6.3),d=R(13);ln(x,y-14,x+Math.cos(a)*d,y-34+Math.sin(a)*d*.8,'#3f7a3a',1.5);ci(x+Math.cos(a)*d,y-34+Math.sin(a)*d*.8,4.6,pk(['#e0455e','#f2c12e','#f4f0ea','#d97ad0','#f0803c']))}}for(let i=0;i<4;i++){el(34+i*36,92,16,11,'#3f7f3c');ci(30+i*36,94,3,'#f3a0c0')}},
 ()=>{r(14,150,146,66,'#2a2440');for(let i=0;i<4;i++){const x=34+i*36;po('#efe9dc',x-11,150,x+11,150,x+7,112,x-7,112);o.lineWidth=2;o.beginPath();o.arc(x,114,9,.2,2.94);o.strokeStyle='#e2b94a';o.stroke();ci(x,125,3,'#7fe0ff')}for(let i=0;i<8;i++){r(20+i*17,180,13,12,'#f3eee4');o.lineWidth=2;ci(26+i*17,182,4,0,'#e2b94a');ci(26+i*17,178,1.8,pk(['#ff6a7a','#8fe0ff','#a0f0b0']))}},
 ()=>{sh([112,146,180,212]);for(const y of[112,146,180,212])for(let i=0;i<5;i++){const x=20+i*28,f=pk(['#8a4a1c','#1b1b1f','#b3261e','#e9e2cf','#2c5f8a']);po(f,x,y-14,x+7,y-14,x+12,y-7,x+22,y-4,x+22,y,x,y);r(x,y-2,22,2,'#f4f0ea')}},
 ()=>{for(let j=0;j<2;j++)for(let i=0;i<3;i++){const x=18+i*47,y=84+j*66;r(x,y,42,60,'#eef1f3');r(x+3,y+4,36,7,'#b9c4cc');ci(x+34,y+7.5,2.5,'#d8410f');ci(x+21,y+35,16,'#8f9aa3');ci(x+21,y+35,12,'#2a4a63');el(x+20,y+40,9,5,pk(['#d9534a','#f0e6d0','#6aa0d0']))}},
 ()=>{sh([106,142,178,212],'#7a532e');for(const y of[106,142,178,212]){let x=18;while(x<152){const w=R(9,4),h=R(29,19);r(x,y-h,w,h,pk(['#a3352c','#24506e','#d9b04a','#3f6b4a','#5c3a6a','#e9e2cf','#8a4a1c']));x+=w+1}}},
 ()=>{sh([112,150],'#7a532e');for(const y of[112,150])for(let i=0;i<11;i++)bot(23+i*12.6,y,pk(['#2a4a2a','#4b0f22','#1f3320','#b99a4a']),36);for(let i=0;i<3;i++){const x=38+i*46;el(x,192,20,22,'#8a5a30');for(const d of[-12,0,12]){ln(x-19,192+d,x+19,192+d,'#4a3018',2)}ci(x,192,3,'#e9d9b0')}},
 ()=>{sh([118,160]);for(let i=0;i<5;i++){const x=30+i*29;po('#f4f0ea',x-10,117,x+10,117,x+3,108,x-3,108);el(x,100,11,9,pk(['#f3b6c6','#6a3a1c','#f6e3a0','#b7dcc0']));ci(x,90,3,'#c4263a')}for(let j=0;j<3;j++)for(let i=0;i<11;i++)ci(24+i*12.6,154-j*8,4.4,pk(['#5a2c14','#8a4a24','#e9d3b0','#d97a90','#9fcf9f']));for(let i=0;i<4;i++){r(20+i*36,184,28,28,pk(['#b3263a','#e2b94a','#5a2c14']));r(32+i*36,184,4,28,'#f4e6c0');r(20+i*36,196,28,4,'#f4e6c0')}},
 ()=>{sh([124,170,212],'#dfe6ea');for(let i=0;i<3;i++){const x=20+i*47;r(x,88,40,28,'#111418');r(x+2,90,36,24,pk(['#3aa0e0','#54c08a','#8a6ae0']));po('rgba(255,255,255,.35)',x+2,90,x+20,90,x+8,114,x+2,114);r(x+17,116,6,8,'#111418')}for(const y of[170,212])for(let i=0;i<7;i++){r(21+i*20,y-28,14,26,'#14171b');r(23+i*20,y-26,10,20,pk(['#58c0f0','#f0a040','#70d0a0','#e06a90']))}},
 ()=>{lamp(38);lamp(136);r(26,168,84,26,'#4f7f86');r(26,148,84,24,'#5f939a');r(20,162,12,34,'#4f7f86');r(104,162,12,34,'#4f7f86');r(40,156,20,16,'#e8b94a');r(76,156,20,16,'#e9e2d4');r(30,196,5,12,'#5a3a20');r(100,196,5,12,'#5a3a20');r(124,184,30,4,'#8a5a30');r(137,188,4,24,'#8a5a30');el(139,182,8,3,'#fff');el(139,170,6,12,'#f3f6fa');ci(139,168,3,'#2f62b0');for(let i=0;i<4;i++){ci(62+i*15,112,7,'#ffffff');ci(62+i*15,112,4,'#dfe9f6','#2f62b0')}},
 ()=>{o.lineWidth=3;for(let i=0;i<2;i++){const x=34+i*66,y=196,f=['#c0392b','#1f6fa8'][i];for(const d of[0,38]){ci(x+d,y,15,0,'#16181b');ci(x+d,y,2,'#999')}ln(x,y,x+10,y-24,f,3);ln(x+10,y-24,x+32,y-24,f,3);ln(x+32,y-24,x+16,y,f,3);ln(x+16,y,x,y,f,3);ln(x+16,y,x+8,y-30,f,3);ln(x+38,y,x+31,y-32,f,3);ln(x+27,y-33,x+37,y-33,'#16181b',3);ln(x+4,y-31,x+13,y-31,'#16181b',4)}o.lineWidth=3;for(let i=0;i<4;i++)ci(34+i*36,102,13,0,'#3a3f45');sh([140]);for(let i=0;i<4;i++){el(34+i*36,134,12,7,pk(['#e0b020','#c0392b','#2c7a9a']))}},
 ()=>{sh([128,172]);for(let i=0;i<4;i++){const x=34+i*36;ci(x-7,102,4,'#a8703c');ci(x+7,102,4,'#a8703c');ci(x,107,9,'#b8804a');el(x,121,9,8,'#b8804a');ci(x-3,106,1.4,'#111');ci(x+3,106,1.4,'#111')}for(let i=0;i<9;i++)r(20+i*15.4,172-(i%3?14:28),13,(i%3?14:28),['#d8362a','#f2c12e','#2f7fc0','#4fa050'][i%4]);for(let i=0;i<4;i++){const x=36+i*36;ci(x,201,12,['#e0455e','#2f7fc0','#f2c12e','#4fa050'][i]);el(x,201,4,12,'#f6f4ee')}},
 ()=>{sh([116,152,188],'#f3e6ea');for(const y of[116,152,188,214])for(let i=0;i<8;i++){const x=26+i*17.4,f=pk(['#e9a8bc','#f3e2c0','#b9a0d0','#8fc0c0','#f4f0ea']),h=R(20,11);r(x-5,y-h,10,h,f);r(x-2,y-h-6,4,6,'#c9a04a')}},
 ()=>{for(let j=0;j<4;j++){for(let i=0;i<7;i++){const x=18+i*20,y=78+j*34;r(x,y,17,25,pk(['#f4f0ea','#d8362a','#f2c12e','#3a7fc0','#59a070','#e07ab0']));r(x+2,y+3,13,5,pk(['#1a1a1a','#ffffff','#b3191f']));r(x+4,y+11,9,9,'rgba(0,0,0,.25)')}r(14,105+j*34,146,3,'#8a8f94')}},
 ()=>{r(14,70,146,90,'#8a6a44');for(let i=0;i<6;i++)for(let j=0;j<2;j++){const x=28+i*24,y=84+j*36;if((i+j)%3===0){ln(x,y,x,y+22,'#6a3f1c',4);r(x-8,y,16,7,'#8f979e')}else if((i+j)%3===1){ln(x,y+8,x,y+24,'#aab2b8',4);ci(x,y+5,6,'#aab2b8');ci(x,y+3,3,'#8a6a44')}else{ci(x,y+6,5,0,'#e2c04a');ln(x,y+11,x,y+25,'#e2c04a',3)}}r(14,176,146,9,'#b98a52');r(22,185,8,31,'#6b4a28');r(144,185,8,31,'#6b4a28');r(50,160,40,16,'#c0392b');r(106,166,26,10,'#3a6f8a')},
 ()=>{r(14,70,146,146,'#dfe6e6');for(let i=0;i<9;i++)r(14+i*16.5,70,8,120,'rgba(255,255,255,.65)');r(14,186,146,30,'#b9c2c2');for(const x of[36,138]){r(x-8,196,16,18,'#8a9a9a');el(x,184,14,17,'#4f8a58')}r(66,176,42,30,'#f6f6f2');el(87,170,8,6,'#a9c7cf')},
 ()=>{for(let i=0;i<4;i++){const x=34+i*36;ci(x,100,14,'#141414');ci(x,100,5,pk(['#d8362a','#f2c12e','#3a9fc0']));ci(x,100,1.5,'#fff')}r(20,150,44,6,'#8a5a30');r(24,156,4,58,'#8a5a30');r(56,156,4,58,'#8a5a30');el(42,142,10,8,'#c9a04a');el(98,196,14,16,'#b5642c');el(98,174,10,12,'#b5642c');r(96,122,4,52,'#3a2414');ci(98,188,4,'#241608');r(126,140,26,34,'#c9a04a');r(130,144,18,26,'#5a7a8a');r(124,190,32,24,'#7a4a2a')},
 ()=>{r(14,70,146,146,'#dfe8ea');for(let i=0;i<6;i++)r(18+i*24,74,16,4,'#fffbe0');for(let j=0;j<3;j++){r(14,126+j*30,146,4,'#9aa4aa');for(let i=0;i<14;i++)r(17+i*10.2,126+j*30-R(20,10),8,20,pk(['#d8362a','#f2c12e','#2f7fc0','#4fa050','#f4f4f2','#e07a2a']))}r(20,88,56,14,'#c4161c');r(96,88,56,14,'#f2c12e')},
 ()=>{r(14,70,146,146,'#cfd8dc');for(let i=0;i<6;i++)r(18+i*24,74,16,4,'#fffbe0');for(let i=0;i<4;i++){const x=20+i*35;r(x,104,30,108,'#8c979e');for(let j=0;j<4;j++)r(x+2,108+j*26,26,20,pk(['#c08a4a','#e0a23c','#3a6f9a','#b3261e','#d9cbb0','#5a8a5a']))}},
 ()=>{r(14,70,146,146,'#8b979d');for(let i=0;i<13;i++)r(14,74+i*8,146,4,'#d3d8d8');r(14,178,146,38,'#5a666c');el(36,186,11,15,'#4f8a58');r(28,196,16,18,'#d9d4c8')}];
 D.forEach((draw,k)=>{o.save();o.translate(k%8*256,(k>>3)*256);o.beginPath();o.rect(0,0,256,256);o.clip();r(0,0,256,256,'#f4f2ee');r(0,0,256,4,'rgba(0,0,0,.10)');r(0,56,256,5,'rgba(0,0,0,.10)');
  const gl=(x,y,w,h)=>{const q=o.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#46525d');q.addColorStop(.55,'#66727a');q.addColorStop(1,'#8a7a5c');r(x-4,y-4,w+8,h+8,'#2a2c30');r(x,y,w,h,q)};
  gl(14,70,146,146);o.save();o.beginPath();o.rect(14,70,146,146);o.clip();draw();po('rgba(255,255,255,.14)',40,70,84,70,36,216,14,216,14,150);o.restore();r(85,70,3,146,'#2a2c30');gl(184,70,52,180);po('rgba(255,255,255,.12)',200,70,226,70,196,250,184,250,184,160);r(188,150,4,26,'#d8c27a');r(0,240,180,16,'rgba(0,0,0,.18)');o.restore()});
 const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;return t})();
const wkUV=k=>{const x=k%8/8,y=1-(k>>3)/4,e=1.2/2048,f=1.2/1024;return[x+e,y-.25+f,x+.125-e,y-f]};
// ---- quel commerce où ? OSMT : types, OSMS : x,y (décimètres) et type
const OSMT=/*OSMT*/[],OSMS=/*OSMS*/[];
const COMR=[],SHD=new Map(),SHN=new Map();// commerces réels, densité par maille de 100 m, noms déjà posés
for(let i=0;i<OSMS.length;i+=3){const s={x:OSMS[i]/10,y:OSMS[i+1]/10,t:OSMT[OSMS[i+2]]};const[a,cu]=s.t.split('/');s.art=a[0]==='*';s.c=a.slice(s.art?1:0);s.big=TYPB[s.c]||'';s.c=TYPC[s.c]||'divers';
 if(cu)s.c=({pizza:'pizza',italian:'pizza',crepe:'crepe',kebab:'kebab',burger:'kebab',sandwich:'kebab',chinese:'asie',japanese:'asie',sushi:'asie',asian:'asie',vietnamese:'asie',thai:'asie',ice_cream:'glace'})[cu]||s.c;COMR.push(s);const k=(s.x/100|0)*4096+(s.y/100|0);SHD.set(k,(SHD.get(k)||0)+1)}
// nom inventé : parmi ceux du métier, celui dont le plus proche porteur est le plus loin
const nameFor=(L,x,y)=>{let b=L[0],bd=-1;for(const k of L){let d=1e9;for(const q of SHN.get(k)||[])d=Math.min(d,hyp(q[0]-x,q[1]-y));if(d>bd){bd=d;b=k}}(SHN.get(b)||SHN.set(b,[]).get(b)).push([x,y]);return b};
for(const s of COMR){s.n=nameFor(CATN[s.c],s.x,s.y);if(s.big)s.bn=nameFor(BIGN[s.big],s.x,s.y)}
const dense=(x,y)=>{let n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)n+=SHD.get(((x/100|0)+i)*4096+(y/100|0)+j)||0;return n};
// là où la carte ne dit rien : métiers de centre-ville ou de quartier, sans voisin identique
const CENT='mode resto coif bar pain optic immo bijou chauss fleur livre beaute doux banque cadeau vin the maison assur epice porce kebab broc lave coutur'.split(' '),QUAR='pain coif garage pizza assur tabac fleur atelier epice immo bar beaute interim ecran ecole viande divers lave resto medic'.split(' ');
const mixL=L=>{const o=[];for(let i=0;o.length<97;i++){const c=L[i%L.length];o.push([c,CATN[c][(i/L.length|0)*3%CATN[c].length]])}return o},FILL=[mixL(QUAR),mixL(CENT)],FBIG=Object.keys(BIGC).flatMap(c=>BIGN[c].map(k=>[c,k]));
function filler(x,y,used){const L=FILL[dense(x,y)>=8?1:0];let i=(Math.round(x/9)*7+Math.round(y/9)*23)%97;for(let t=0;t<40;t++,i=(i+1)%97){const[c,k]=L[i];if(used.has(c)||(SHN.get(k)||[]).some(q=>hyp(q[0]-x,q[1]-y)<260))continue;used.add(c);return{c,n:k}}return{c:'divers',n:CATN.divers[i%5]}}
// rattache chaque commerce au bâtiment qui le contient, sinon au plus proche à moins de 12 m
function shopAssign(b){if(b.shA)return;b.shA=1;for(const s of COMR){if(s.x<b.x0-15||s.y<b.y0-15||s.x>b.x0+BS+15||s.y>b.y0+BS+15)continue;let bq=null,bd=12;
  for(const q of b.B){const B=q.bb;if(s.x<B[0]-12||s.y<B[1]-12||s.x>B[2]+12||s.y>B[3]+12||q.h<3||q.nat===1||q.nat===2||q.area<25||s.art&&!(q.fla&1))continue;let d=1e9;if(inPoly(s.x,s.y,q.p))d=0;else for(let i=0;i<q.p.length;i+=2){const j=(i+2)%q.p.length,ax=q.p[i],ay=q.p[i+1],dx=q.p[j]-ax,dy=q.p[j+1]-ay,t=clamp(((s.x-ax)*dx+(s.y-ay)*dy)/(dx*dx+dy*dy||1),0,1);d=Math.min(d,hyp(ax+dx*t-s.x,ay+dy*t-s.y))}
   if(d<bd){bd=d;bq=q}}
  if(bq&&bq.own)(bq.sh||(bq.sh=[])).push(s)}}
// plan des devantures d'un bâtiment : F = côtés vitrés, chacun découpé en travées ; rend, par côté, des groupes [début, fin, commerce ou null]
function shopPlan(b,F,big){const SL=[];F.forEach((s,f)=>{for(let k=0;k<s.nu;k++){const t=(b.s>0?s.nu-1-k+.5:k+.5)/s.nu;SL.push({f,k,x:s.ax+(s.bx-s.ax)*t,y:s.ay+(s.by-s.ay)*t,o:null})}});
 for(const q of b.sh||[]){let m=null,md=1e9;for(const v of SL){if(v.o)continue;const d=hyp(v.x-q.x,v.y-q.y);if(d<md){md=d;m=v}}if(m)m.o=q}
 const used=new Set((b.sh||[]).map(q=>q.c)),com=b.fla&1;return F.map((s,f)=>{const L=SL.filter(v=>v.f===f),G=[];
  for(const v of L)if(v.o)G.push([v.k,v.k,v.o]);
  // un commerce connu s'étale sur la travée libre voisine (deux au plus, quatre s'il est seul sur le bâtiment)
  const mx=(b.sh||[]).length===1&&L.length<=4?4:2;for(let r=0;r<3;r++)for(const g of G){if(g[1]-g[0]+1>=mx)continue;if(g[1]+1<L.length&&!L[g[1]+1].o){g[1]++;L[g[1]].o=g[2]}else if(g[0]>0&&!L[g[0]-1].o){g[0]--;L[g[0]].o=g[2]}}
  const n=dense(L[0].x,L[0].y)>=8?2:4;for(let k=0;k<L.length;k++)if(!L[k].o){let e=k;while(e+1<L.length&&!L[e+1].o&&e-k+1<n)e++;const o=com?filler((L[k].x+L[e].x)/2,(L[k].y+L[e].y)/2,used):null;for(let i=k;i<=e;i++)L[i].o=o||1;G.push([k,e,o]);k=e}
  return G.sort((a,c)=>a[0]-c[0])})}
const lin3=(h,w)=>hex(h).map(v=>1+(v-1)*w),lum=h=>{const c=hex(h);return c[0]*.3+c[1]*.6+c[2]*.1};
const AWNK=k=>{const[,bg,fg]=SGL[k];return hex(lum(bg)>.72?fg:bg)};
