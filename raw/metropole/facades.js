// ---- terrain fin (2 m) taillé sur les routes : chaussée et trottoirs à plat en travers, raccord en pente douce au relief
const FS=2;let HB=null;
const CV={d:null,z:null,c:null,id:null};
function carve(b){const s=M.DS,n=BS/s+1,N=BS/FS+1,q=s/FS,dz=b.d.dem,F=b.fz=new Float32Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=Math.min(n-2,i/q|0),c=Math.min(n-2,j/q|0),tx=i/q-a,ty=j/q-c,k=c*n+a;F[j*N+i]=((dz[k]*(1-tx)+dz[k+1]*tx)*(1-ty)+(dz[k+n]*(1-tx)+dz[k+n+1]*tx)*ty)/10}
 if(!CV.d){CV.d=new Float32Array(N*N);CV.z=new Float32Array(N*N);CV.id=new Int32Array(N*N)}
 const ZS=new Float32Array(N*N),WS=new Float32Array(N*N),MX=new Float32Array(N*N),FALL=9;CV.id.fill(-1);
 b.d.roads.forEach((r,ri)=>{if(!r[7]||r[5]||r[0]>5)return;const prof=[];let v=0;for(const d of r[7])prof.push((v+=d)/100);
  const p=resamp(r[4],12),m=p.length/2;let L=0;for(let i=1;i<m;i++)L+=hyp(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]);if(L<.1)return;
  const zAt=d=>{const f=clamp(d/L,0,1)*(prof.length-1),i=Math.min(prof.length-2,f|0);return prof[i]+(prof[i+1]-prof[i])*(f-i)};
  const core=r[1]/2+(r[0]<=4?4:1),R=core+FALL,T=[];let ac=0;
  for(let k=1;k<m;k++){const ax=p[k*2-2]-b.x0,ay=p[k*2-1]-b.y0,dx=p[k*2]-b.x0-ax,dy=p[k*2+1]-b.y0-ay,l2=dx*dx+dy*dy,l=Math.sqrt(l2);
   const i0=Math.max(0,Math.ceil((Math.min(ax,ax+dx)-R)/FS)),i1=Math.min(N-1,Math.floor((Math.max(ax,ax+dx)+R)/FS)),j0=Math.max(0,Math.ceil((Math.min(ay,ay+dy)-R)/FS)),j1=Math.min(N-1,Math.floor((Math.max(ay,ay+dy)+R)/FS));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=i*FS-ax,Y=j*FS-ay,t=l2?clamp((X*dx+Y*dy)/l2,0,1):0,ex=X-dx*t,ey=Y-dy*t,d=Math.sqrt(ex*ex+ey*ey);if(d>=R)continue;const c=j*N+i;
    if(CV.id[c]!==ri){CV.id[c]=ri;CV.d[c]=1e9;T.push(c)}if(d<CV.d[c]){CV.d[c]=d;CV.z[c]=zAt(ac+l*t)}}
   ac+=l}
  for(const c of T){const d=CV.d[c],u=clamp((d-core)/FALL,0,1),f=1-u*u*(3-2*u),w=f/((d/(r[1]/2+.3))**6+.002);ZS[c]+=w*CV.z[c];WS[c]+=w;if(f>MX[c])MX[c]=f}});
 for(let c=0;c<N*N;c++)if(WS[c]>0)F[c]+=(ZS[c]/WS[c]-F[c])*MX[c]}
// relief de loin (8 m) : toujours sous le terrain fin ; au bord du quartier, seuls les points communs aux deux voisins comptent
function coarse(b,i,j){const n=BS/M.DS+1,N=BS/FS+1,q=M.DS/FS,F=b.fz,bi=i===0||i===n-1,bj=j===0||j===n-1;let z=1e9;
 for(let v=bj?0:-q;v<=(bj?0:q);v++)for(let u=bi?0:-q;u<=(bi?0:q);u++){const x=i*q+u,y=j*q+v;if(x>=0&&y>=0&&x<N&&y<N)z=Math.min(z,F[y*N+x])}return z-(bi||bj?.7:.25)}

// ---- textures de façade (claires : la couleur vient de chaque bâtiment)
function texN(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;return t}
const speck=(o,w,h,n,lo,hi,a)=>{for(let i=0;i<n;i++){const v=lo+Math.random()*(hi-lo)|0;o.fillStyle=`rgba(${v},${v},${v},${a})`;o.fillRect(Math.random()*w|0,Math.random()*h|0,1+Math.random()*2|0,1)}};
// enduit et pierre de taille
const plasTex=texN(128,128,o=>{o.fillStyle='#f3f1ec';o.fillRect(0,0,128,128);speck(o,128,128,2600,190,255,.35);
 for(let r=0;r<4;r++)for(let k=0;k<3;k++){const v=Math.random();o.fillStyle=v<.5?'rgba(120,105,85,.07)':'rgba(255,255,255,.12)';o.fillRect(k*43+(r%2)*21,r*32,42,31)}
 o.strokeStyle='rgba(110,98,80,.30)';o.lineWidth=1;for(let r=0;r<4;r++){o.beginPath();o.moveTo(0,r*32+.5);o.lineTo(128,r*32+.5);o.stroke();for(let k=0;k<3;k++){const x=(k*43+(r%2)*21)%128+.5;o.beginPath();o.moveTo(x,r*32);o.lineTo(x,r*32+32);o.stroke()}}});
// tuiles et ardoises : rangs décalés
const roofTex=texN(128,128,o=>{o.fillStyle='#ecebe8';o.fillRect(0,0,128,128);for(let r=0;r<8;r++)for(let k=-1;k<8;k++){const x=k*16+(r%2)*8,y=r*16,v=205+Math.random()*50|0;o.fillStyle=`rgb(${v},${v},${v})`;o.fillRect(x,y,16,16);o.fillStyle='rgba(20,16,14,.42)';o.fillRect(x,y+14,16,2);o.fillStyle='rgba(20,16,14,.25)';o.fillRect(x,y,1,16);o.fillStyle='rgba(255,255,255,.22)';o.fillRect(x+1,y,15,2)}});
// bardage métallique nervuré
const metTex=texN(128,64,o=>{o.fillStyle='#e9ebec';o.fillRect(0,0,128,64);for(let k=0;k<16;k++){const x=k*8;o.fillStyle='rgba(40,48,56,.30)';o.fillRect(x,0,2,64);o.fillStyle='rgba(40,48,56,.12)';o.fillRect(x+2,0,2,64);o.fillStyle='rgba(255,255,255,.5)';o.fillRect(x+5,0,1,64)}o.fillStyle='rgba(40,48,56,.28)';o.fillRect(0,62,128,2);speck(o,128,64,500,150,240,.25)});
// devanture : bandeau, vitrine garnie, porte vitrée
const frontTex=texN(256,256,o=>{o.fillStyle='#f4f2ee';o.fillRect(0,0,256,256);o.fillStyle='rgba(0,0,0,.10)';o.fillRect(0,0,256,4);o.fillRect(0,56,256,5);
 const gl=(x,y,w,h)=>{const q=o.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#31404f');q.addColorStop(.55,'#52616c');q.addColorStop(1,'#8a7a5c');o.fillStyle='#2a2c30';o.fillRect(x-4,y-4,w+8,h+8);o.fillStyle=q;o.fillRect(x,y,w,h)};
 gl(14,70,146,146);for(let i=0;i<11;i++){const w=9+Math.random()*10,h=14+Math.random()*34;o.fillStyle=['#d9b04a','#c9583f','#e9e2cf','#5e8f74','#6f86b8'][i%5];o.fillRect(20+i*12.4,216-h,w,h)}
 o.fillStyle='rgba(255,236,180,.55)';for(let i=0;i<4;i++)o.fillRect(28+i*34,76,16,5);o.fillStyle='rgba(255,255,255,.13)';o.beginPath();o.moveTo(40,70);o.lineTo(84,70);o.lineTo(36,216);o.lineTo(14,216);o.lineTo(14,150);o.fill();
 o.fillStyle='#2a2c30';o.fillRect(85,70,4,146);gl(184,70,52,180);o.fillStyle='#d8c27a';o.fillRect(188,150,4,26);o.fillStyle='rgba(0,0,0,.18)';o.fillRect(0,240,180,16)});

// ---- enseignes : noms inventés, dessinés dans une seule image
const SHOPS=['Le Fournil du Kaolin|#5b2d16|#f6dca4|Georgia','Café de la Biscotte|#12352b|#f3e3b6|Georgia','Chez Mamie Clafoutis|#8c1d2b|#fff1dc|Brush Script MT','Porcelaine & Cie|#f4f6fb|#1b4c9c|Georgia','Aux Mille Pages|#24404f|#f2e7cf|Georgia','Pharmacie du Tilleul|#0d7a43|#ffffff|Arial','Tabac Le Pipelet|#b3191f|#ffffff|Arial Black','Pizza Ragondin|#1e6b34|#fff4d6|Impact',
 'Coiff’Éclair|#1a1a1d|#ff8fb4|Brush Script MT','Le Châtaignier|#4a2f16|#f0cf8a|Georgia','Boucherie Ducoteau|#a3151c|#ffffff|Georgia','Fromagerie Trouvetou|#f1d36a|#4a2c0c|Georgia','Les Fleurs d’Ondine|#e9f3e2|#5a7d2e|Brush Script MT','Optique Clairdoeil|#0f3e86|#ffffff|Arial','Kebab de l’Étoile|#d8410f|#fff3c9|Impact','Crêperie Krampouzig|#14365e|#f7d774|Georgia',
 'Le Vélo Bavard|#f2b01e|#1c1c1c|Impact','Bijoux Saphira|#17122b|#e2c67a|Georgia','Laverie Bulle|#1c8fc4|#ffffff|Arial Black','Librairie du Hérisson|#3c5b2a|#f5eccb|Georgia','Bistrot des Émaux|#6a1230|#f4d9a0|Georgia','Épicerie Tartempoint|#e8e0cc|#8a2a12|Georgia','Photo Minute Papillon|#222831|#7fd1e8|Arial','Le Roi du Pâté|#7a1f14|#ffd98a|Impact',
 'Chaussures Trottine|#c9463a|#fff|Arial Black','Sushi Nénuphar|#101418|#ff5c4a|Arial','Auto-École du Virage|#ffffff|#c01822|Arial Black','Banque du Cèdre|#0d4a3a|#e9f4d8|Arial','Chocolats Maribel|#3a1a10|#e8b980|Brush Script MT','Jouets Patatras|#f6c31c|#b51f53|Impact','Cordonnerie Semelle|#43311f|#ead9b4|Georgia','Assurances Parapluie|#274b8f|#ffffff|Arial',
 'Mode Capucine|#f7e3e6|#8f2149|Brush Script MT','Thé & Théière|#dfe8d5|#34552f|Georgia','Presse du Coin|#f2d21b|#1a1a1a|Arial Black','Brocante Grenier|#5c4a33|#f2e2bd|Georgia','Boulangerie Mie d’Or|#c98a2b|#ffffff|Georgia','Immo Clés en Poche|#e6522c|#ffffff|Arial','Salon Moustache|#1f2a38|#f0c46a|Georgia','Le Comptoir Bleu|#12408c|#ffffff|Georgia',
 'Poissonnerie Goujon|#0f6f8f|#ffffff|Arial Black','Disques Microsillon|#191919|#ffb42a|Impact','Retouches Fil d’Ariane|#efe6f2|#5c2b78|Brush Script MT','Cave du Limonadier|#4b0f22|#f0d9a6|Georgia','Glaces Pingouin|#bfe6f5|#16457a|Impact','Informatique Octet|#0c1f3d|#58e0a8|Arial Black','Traiteur Persillade|#2f6a3f|#fff6da|Georgia','Pressing Plissé|#e7eef6|#244c86|Arial'],
 BIGS=['SUPERPANIER|#c4161c|#ffffff','MAXI BRICOLO|#f29400|#17324d','GIGAMEUBLE|#12479a|#ffd400','JARDI TOUFFU|#2c7a32|#ffffff','SPORTORAMA|#0a6fb8|#ffffff','ÉLECTROPLOUF|#1b1b1f|#ffd21c','MONDO CHAUSSE|#e2007a|#ffffff','PNEUS RONDO|#ffe000|#1a1a1a','BUT ET BUTTE|#d7261e|#ffffff','CUISINES ZESTE|#6fae2c|#ffffff','TISSUS BOBINE|#7a2a86|#ffffff','HYPER LIMO|#004f9e|#ff9d1e','LITERIE DODO|#1a2c66|#cfe3ff','ANIMO RAMA|#f26a1b|#ffffff','CARRELAGE CARRÉ|#e8e6e0|#b3261e','AUTO BOULON|#23272e|#ff5a2a'];
const NSG=SHOPS.length,signTex=(()=>{const c=document.createElement('canvas');c.width=2048;c.height=1632;const o=c.getContext('2d');o.textAlign='center';o.textBaseline='middle';
 SHOPS.concat(BIGS).forEach((s,k)=>{const[n,bg,fg,ft]=s.split('|'),x=(k&3)*512,y=(k>>2)*102;o.fillStyle=bg;o.fillRect(x,y,512,102);o.strokeStyle=fg;o.globalAlpha=.55;o.lineWidth=3;o.strokeRect(x+7,y+7,498,88);o.globalAlpha=1;o.fillStyle=fg;let z=ft?58:66;const f=ft||'Arial Black';do{o.font=(ft?'bold ':'900 ')+z+'px "'+f+'", Arial, sans-serif';z-=2}while(o.measureText(n).width>460&&z>18);o.fillText(n,x+256,y+53)});
 const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;return t})();
Object.assign(MAT,{p:new THREE.MeshLambertMaterial({vertexColors:true,map:plasTex,side:THREE.DoubleSide}),t:new THREE.MeshLambertMaterial({vertexColors:true,map:roofTex,side:THREE.DoubleSide}),i:new THREE.MeshLambertMaterial({vertexColors:true,map:metTex,side:THREE.DoubleSide}),
 s:new THREE.MeshLambertMaterial({vertexColors:true,map:frontTex,side:THREE.DoubleSide}),e:new THREE.MeshLambertMaterial({vertexColors:true,map:signTex,emissive:'#ffffff',emissiveMap:signTex,emissiveIntensity:.22})});
const GKEYS=['w','r','p','t','i','s','e'],newG=()=>({w:acc(),r:acc(),p:acc(3),t:acc(2.4),i:acc(2.4),s:acc(),e:acc()});

// ---- bâtiment : attributs IGN -> façade, type de toit, détails
const ROOFC={1:['#b4634a','#c0705a','#a4583f'],2:['#59616d','#646c78','#525965'],3:['#9aa1a8','#a6adb4'],4:['#a2a29b']};
const WALLC={1:[[208,200,186],[198,192,180],[216,207,190]],3:[[198,198,192],[210,208,202]],4:[[166,94,72],[152,86,66]],0:[[228,216,196],[234,226,210],[216,202,180],[224,208,190],[238,232,220],[212,204,192]]};
const METC=[[196,203,208],[168,186,198],[206,198,180],[150,172,160],[186,190,194],[178,140,122]],DOORC=['#f2f2ee','#8a9aa5','#6d4a35','#39566b','#b9b2a2'],FRONTC=['#ffffff','#f3dfb9','#cfe0d3','#d9dff0','#f0d2cc','#e6e0d4'],AWNC=['#b8322a','#2f6a3f','#1f4e8a','#d99a1e','#6b2a4a'];
function addBuilding(G,b,i,mode){const p=b.p,n=p.length/2,hsh=(i*2654435761>>>0)%997;
 if(!b.tri){b.tri=[];try{const v=[];for(let j=0;j<p.length;j+=2)v.push(new THREE.Vector2(p[j],p[j+1]));b.tri=THREE.ShapeUtils.triangulateShape(v,[]).flat()}catch(e){}}
 const zs=[];let gmin=1e9,gs=0;for(let k=0;k<n;k++){const z=hG(p[k*2],p[k*2+1]);zs.push(z);gmin=Math.min(gmin,z);gs+=z}const gav=gs/n;b.g=gav;
 const base=gmin-.8,E=gav+b.h,church=b.nat===1,indus=b.nat===3&&!b.plein,annex=!b.plein&&!church&&!indus&&((b.fla&2)||b.area<30||b.h<2.7);
 const wallC=b.mur?hex(b.mur):church||b.nat===2?rgb([194,188,176]):indus?rgb(METC[hsh%METC.length]):rgb((WALLC[b.wm]||WALLC[0])[hsh%(WALLC[b.wm]||WALLC[0]).length]);
 const roofC=hex(church?'#59616d':b.nat===4?'#6fae98':(ROOFC[b.rm]||(hsh%100<74?ROOFC[2]:ROOFC[1]))[hsh%3%(ROOFC[b.rm]||ROOFC[2]).length]);
 const rows=Math.max(1,Math.min(b.fl||99,Math.round(b.h/2.6)||1,b.fl?99:Math.round(b.h/3)||1)),fh=b.h/rows;
 // côtés : normale vers l'extérieur, libre ou mitoyen, tourné vers une rue
 const S=[];let long=null;for(let k=0;k<n;k++){const j=(k+1)%n,ax=p[k*2],ay=p[k*2+1],bx=p[j*2],by=p[j*2+1],L=hyp(bx-ax,by-ay);if(L<.05)continue;const nx=b.s*(by-ay)/L,ny=-b.s*(bx-ax)/L,mx=(ax+bx)/2,my=(ay+by)/2;
  const s={ax,ay,bx,by,L,nx,ny,mx,my,gz:Math.max(zs[k],zs[j]),free:g(mx+nx*1.3,my+ny*1.3)!==BLD,face:false};if(s.free)for(let d=3;d<=15;d+=3){const v=g(mx+nx*d,my+ny*d);if(v===BLD)break;if(v===ROAD){s.face=true;break}}S.push(s);if(s.free&&(!long||L>long.L))long=s}
 const com=(b.fla&1)&&!mode&&!b.plein&&!church&&b.nat!==2&&b.h>=3&&long;
 if((com||indus||annex)&&long&&!S.some(s=>s.face&&s.L>3))long.face=true;
 // panneau posé sur un mur : u0..u1 en mètres le long du côté, vu de l'extérieur de gauche à droite
 const panel=(A,s,u0,u1,z0,z1,off,col,uv)=>{const flip=b.s>0;const q=u=>{const t=(flip?s.L-u:u)/s.L;return[s.ax+(s.bx-s.ax)*t+s.nx*off,s.ay+(s.by-s.ay)*t+s.ny*off]};const a=q(u0),c=q(u1);quad(A,[a[0],z0,a[1]],[c[0],z0,c[1]],[c[0],z1,c[1]],[a[0],z1,a[1]],col,uv)};
 const wall=(A,s,z0,z1,col,uv)=>{if(z1-z0>.02)quad(A,[s.ax,z0,s.ay],[s.bx,z0,s.by],[s.bx,z1,s.by],[s.ax,z1,s.ay],col,uv)};
 const windows=(s,z0,z1,r,v0)=>{if(s.L<1.7)return wall(G.p,s,z0,z1,wallC);const nb=Math.max(1,Math.round(s.L/3.2));wall(G.w,s,z0,z1,wallC,[0,v0,nb,v0,nb,r,0,r])};
 const sign=(s,u0,u1,z0,z1,off,k)=>{const x=(k&3)/4,y=1-(k>>2)*102/1632,h=102/1632,e=.001;panel(G.e,s,u0,u1,z0,z1,off,[1,1,1],[x+e,y-h+e,x+.25-e,y-h+e,x+.25-e,y-e,x+e,y-e])};
 const dark=wallC.map(v=>v*.8),big=com&&b.area>650;let vit=0;const sgB=[];
 for(const s of S){
  if(com&&s.face&&s.L>3&&E-s.gz>2.9&&vit<6){vit++;const nu=Math.max(1,Math.round(s.L/7.5)),uw=s.L/nu,at=u=>{const t=(b.s>0?s.L-u:u)/s.L;return hG(s.ax+(s.bx-s.ax)*t+s.nx*.6,s.ay+(s.by-s.ay)*t+s.ny*.6)},Y0=[];for(let k=0;k<nu;k++)Y0.push(Math.min(E-2.6,Math.max(at(k*uw+.1),at((k+.5)*uw),at((k+1)*uw-.1))));
   const hs=Math.min(3.6,E-Math.max(...Y0)),ys=Math.max(...Y0)+hs;wall(G.p,s,base,ys,dark);
   for(let k=0;k<nu;k++){const y0=Y0[k],h2=hsh+k*13+vit*5,nb=Math.max(1,Math.round(uw/3.8));panel(G.s,s,k*uw,(k+1)*uw,y0,y0+hs,.04,hex(FRONTC[h2%FRONTC.length]),[0,0,nb,0,nb,1,0,1]);
    if(!big){const sw=Math.min(uw*.88,5.2),sh=Math.min(sw*.2,.95),c=(k+.5)*uw,zc=y0+hs*.885;sign(s,c-sw/2,c+sw/2,zc-sh/2,zc+sh/2,.1,h2%NSG);
     if(h2%3&&uw>3.5){const z1=y0+hs*.76,q=u=>{const t=(b.s>0?s.L-u:u)/s.L;return[s.ax+(s.bx-s.ax)*t,s.ay+(s.by-s.ay)*t]},a=q(k*uw+.35),c2=q((k+1)*uw-.35),ac=hex(AWNC[h2%AWNC.length]),o=1.05;
      quad(G.p,[a[0]+s.nx*o,z1-.42,a[1]+s.ny*o],[c2[0]+s.nx*o,z1-.42,c2[1]+s.ny*o],[c2[0]+s.nx*.03,z1,c2[1]+s.ny*.03],[a[0]+s.nx*.03,z1,a[1]+s.ny*.03],ac);quad(G.p,[a[0]+s.nx*o,z1-.64,a[1]+s.ny*o],[c2[0]+s.nx*o,z1-.64,c2[1]+s.ny*o],[c2[0]+s.nx*o,z1-.42,c2[1]+s.ny*o],[a[0]+s.nx*o,z1-.42,a[1]+s.ny*o],ac)}}}
   const up=E-ys;if(up>2.2&&(!big||b.h>9)){const r=Math.max(1,Math.round(up/3));windows(s,ys,E,r,0)}else wall(indus||big?G.i:G.p,s,ys,E,wallC);
   if(big&&s.L>8&&sgB.every(q=>hyp(q[0]-s.mx,q[1]-s.my)>70||q[2]*s.nx+q[3]*s.ny<.3)){sgB.push([s.mx,s.my,s.nx,s.ny]);const sw=Math.min(s.L*.7,15),sh=sw*.2,z0=up>sh+.5?ys+(up-sh)/2:E-.35;sign(s,(s.L-sw)/2,(s.L+sw)/2,z0,z0+sh,.16,NSG+hsh%BIGS.length)}
   continue}
  if(church){wall(G.p,s,base,E,wallC);if(s.free&&b.h>4.5&&s.L>3.5&&!b.plein){const nb=Math.max(1,Math.round(s.L/5)),w=s.L/nb,z0=gav+b.h*.3,z1=gav+b.h*.72,gc=[.17,.21,.32];for(let k=0;k<nb;k++){const c=(k+.5)*w;panel(G.p,s,c-.62,c+.62,z0-.12,z1,.05,[.86,.83,.76]);panel(G.p,s,c-.45,c+.45,z0,z1,.09,gc);
     const t=(b.s>0?s.L-c:c)/s.L,X=s.ax+(s.bx-s.ax)*t+s.nx*.09,Y=s.ay+(s.by-s.ay)*t+s.ny*.09,tx=(s.bx-s.ax)/s.L*.45,ty=(s.by-s.ay)/s.L*.45;tri(G.p,[X-tx,z1,Y-ty],[X+tx,z1,Y+ty],[X,z1+.8,Y],gc)}}continue}
  if(b.plein){wall(G.p,s,base,E,wallC);continue}
  if(indus){wall(G.p,s,base,gav+.5,rgb([168,166,160]));wall(G.i,s,gav+.5,E,wallC);if(!s.free)continue;
   if(b.h>4.2&&s.L>6){const nb=Math.max(1,Math.round(s.L/6)),w=s.L/nb;for(let k=0;k<nb;k++)panel(G.p,s,k*w+.7,(k+1)*w-.7,E-1.5,E-.6,.05,[.25,.33,.42])}
   if(s.face&&s.L>6){const nb=Math.max(1,Math.floor(s.L/11)),w=s.L/nb,h=Math.min(3.8,b.h*.62),dc=hex(DOORC[hsh%DOORC.length]);for(let k=0;k<nb;k++){const c=(k+.5)*w;panel(G.p,s,c-1.95,c+1.95,s.gz,s.gz+h+.2,.05,[.2,.22,.25]);panel(G.i,s,c-1.75,c+1.75,s.gz,s.gz+h,.08,dc)}}continue}
  if(annex){wall(G.p,s,base,E,wallC);if(s.face&&s.L>2.6&&E-s.gz>1.7){const w=Math.min(2.5,s.L-.5),h=Math.min(2.1,(E-s.gz)*.86),c=s.L/2;panel(G.p,s,c-w/2-.12,c+w/2+.12,s.gz,s.gz+h+.1,.04,dark);panel(G.i,s,c-w/2,c+w/2,s.gz,s.gz+h,.07,hex(DOORC[hsh%DOORC.length]))}else if(s.free&&s.L>3)panel(G.p,s,s.L/2-.45,s.L/2+.45,gav+b.h*.42,gav+b.h*.72,.05,[.24,.3,.38]);continue}
  const yp=gav+Math.min(.6,fh*.2);wall(G.p,s,base,yp,dark);windows(s,yp,E,rows,(yp-gav)/fh)}
 if(mode==='murs'){roofFlat(G,b,E,roofC);return}
 let R=b.rh>=0?b.rh:church?8:b.nat===3?1.2:b.h>=6||!annex&&b.area<260?2.4:.4;if(big)R=.4;R=Math.min(R,Math.max(1,.55*Math.sqrt(b.area)));
 if(R<1){ // toit plat avec acrotère et édicules
  for(const s of S)wall(G.p,s,E,E+(annex?.2:.7),wallC);
  roofFlat(G,b,E,hex(hsh%2?'#9a9c97':'#888b88'));if(b.area>160){const c=lerpPt(b,.3,hsh);box(G.i,c[0],c[1],b.ang,2.5+hsh%3,2.2,E,E+2.3,hex('#b4b6b1'))}return}
 if(n===4&&convex(p))roofQuad(G,b,E,R,roofC,wallC,hsh);else roofFrustum(G,b,E,R,roofC);
 // cheminées
 if(b.area>45&&b.nat===0&&!annex){const nc=1+hsh%3;for(let k=0;k<nc;k++){const c=lerpPt(b,.35+.1*k,hsh+k*7);box(G.p,c[0],c[1],b.ang,.8,.7,E,E+R+1.1,hex(hsh%2?'#9c7c68':'#cfc6b8'))}}}
