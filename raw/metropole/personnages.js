// ---------- PERSONNAGES : un seul maillage souple par personne, 13 os (images seulement : aucun comportement) ----------
// repère : regard vers +x, hauteur y, côtés z ; 1,80 m
const AVB=[[-1,0,.93,0],[0,0,1.10,0],[1,0,1.50,0],[1,0,1.42,-.19],[1,0,1.42,.19],[3,0,1.15,-.25],[4,0,1.15,.25],[0,0,.90,-.09],[0,0,.90,.09],[7,0,.49,-.095],[8,0,.49,.095],[9,-.01,.09,-.095],[10,-.01,.09,.095]];
const AVS=['top','top2','pants','skin','hair','shoe','sole','white','dark','lip','acc'],AVG={},AVP={};
const lerpT=(T,y)=>{let i=0;while(i<T.length-2&&y>T[i+1][0])i++;const a=T[i],b=T[i+1],k=clamp((y-a[0])/(b[0]-a[0]),0,1);return a.map((v,j)=>v+(b[j]-v)*k)};
// profils : hauteur, centre x, demi-profondeur, demi-largeur
const THEAD=[[1.522,.030,.040,.034],[1.545,.028,.078,.058],[1.585,.018,.103,.080],[1.64,.008,.116,.093],[1.70,0,.121,.097],[1.755,-.006,.114,.090],[1.80,-.010,.090,.072],[1.832,-.012,.052,.042],[1.845,-.012,.004,.004]];
const TMEN=[[.90,0,.120,.170],[1.0,0,.118,.160],[1.12,0,.114,.155],[1.25,.006,.126,.176],[1.36,.004,.124,.192],[1.42,-.004,.108,.182],[1.465,-.012,.080,.125],[1.50,-.010,.060,.068]];
const TWOM=[[.90,0,.126,.176],[1.0,0,.114,.156],[1.11,.002,.098,.132],[1.21,.012,.116,.150],[1.29,.018,.128,.162],[1.37,.004,.110,.168],[1.42,-.004,.096,.158],[1.465,-.012,.072,.108],[1.50,-.010,.055,.058]];
// L : sexe w, haut (tee, pull, veste), bas (long, short, jupe), cheveux, barbe, lunettes, sac, casquette, etc.
function avGeo(L){const p=[],id=[],si=[],sw=[],sl=[],ao=[],D=1.0;
 const V=(x,y,z,s,W,k)=>{p.push(x,y,z);sl.push(s);ao.push(k);const a=W[0],b=W[1]||[0,0];si.push(a[0],b[0],0,0);sw.push(a[1],b[1],0,0);return p.length/3-1};
 // anneaux successifs du haut vers le bas ou l'inverse ; R=[y,x,rx,rz,z] ; arc : portion de tour ; tw : déformation
 const loft=(R,s,W,o={})=>{const n=o.n||10,a0=o.arc?o.arc[0]:0,a1=o.arc?o.arc[1]:6.28319,m=o.arc?n+1:n,up=R[R.length-1][0]>R[0][0],B=[];
  R.forEach((q,r)=>{const b=[];for(let i=0;i<m;i++){const t=a0+(a1-a0)*i/n;let P=[q[1]+Math.cos(t)*q[2],q[0],(q[4]||0)+Math.sin(t)*q[3]];if(o.tw)P=o.tw(P,t,r/(R.length-1));b.push(V(P[0],P[1],P[2],s,typeof W==='function'?W(P[1],P[2]):W,o.ao?o.ao(P[1],r):1))}B.push(b)});
  const f=(a,b,c)=>up?id.push(a,b,c):id.push(a,c,b);
  for(let r=0;r<B.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%m,a=B[r][i],b=B[r][j],c=B[r+1][i],d=B[r+1][j];f(a,c,b);f(b,c,d)}
  const cap=(b,e)=>{let x=0,y=0,z=0;for(const i of b){x+=p[i*3];y+=p[i*3+1];z+=p[i*3+2]}const q=R[e?R.length-1:0],c=V(x/m,y/m,z/m,s,typeof W==='function'?W(y/m,z/m):W,1);for(let i=0;i<n;i++){const j=(i+1)%m;e?f(b[i],c,b[j]):f(b[j],c,b[i])}};
  if(!o.arc){if(o.c0)cap(B[0],0);if(o.c1)cap(B[B.length-1],1)}};
 const ell=(x,y,z,a,b,c,s,W,n=6,m=4)=>{const R=[];for(let i=0;i<=m;i++){const t=-1.5708+3.14159*i/m,k=Math.max(.02,Math.cos(t));R.push([y+Math.sin(t)*b,x,a*k,c*k,z])}loft(R,s,W,{n})};
 const w=L.w,T=w?TWOM:TMEN,HB=[[2,1]],hy=L.leg==='jupe'?.985:L.hem||.90;
 const WT=(y,z)=>{if(y<1){const k=clamp((1-y)/.09,0,1)*.62*Math.min(1,Math.abs(z)*9);return[[z>0?8:7,k],[0,1-k]]}const k=clamp((y-1.0)/.14,0,1);return[[1,k],[0,1-k]]};
 const tor=(ys,off,s,o={})=>loft(ys.map(y=>{const q=lerpT(T,y);const e=off+Math.max(0,1-y)*.16;return[y,q[1],q[2]+e+(y<1?.006:0),q[3]+e]}),s,WT,{n:14,...o});
 // jambes
 const fl=L.flare||0,LEG=[[.945,0,.090,.086,.086],[.90,0,.090,.086,.090],[.80,.002,.088,.082,.093],[.66,.004,.077,.071,.095],[.55,.004,.066,.061,.095],[.49,.004,.062,.058,.095],[.43,-.002,.060,.056,.095],[.33,-.010,.060,.055,.095],[.20,-.010,.052+fl,.048+fl,.095],[.075,-.008,.054+fl*1.6,.049+fl*1.4,.095]];
 for(const S of[0,1]){const sg=S?1:-1,WL=y=>y>.86?[[7+S,.6],[0,.4]]:y>.6?[[7+S,1]]:(k=>[[9+S,k],[7+S,1-k]])(clamp((.565-y)/.15,0,1)),R=LEG.map(q=>[q[0],q[1],q[2]*(w?.95:1),q[3]*(w?.95:1),q[4]*sg]);
  const thin=(q,k)=>[q[0],q[1],q[2]*k,q[3]*k,q[4]];const la=y=>y>.84?.80:1;
  if(L.leg==='long')loft(R,2,WL,{ao:la,c1:1});
  else{const cut=L.leg==='short'?.52:.95;loft(R.filter(q=>q[0]<=cut+.04).map(q=>thin(q,.86)),L.tights?8:3,WL,{});if(L.leg==='short')loft([...R.filter(q=>q[0]>.54).map(q=>thin(q,1.08)),[.50,.004,.078,.074,.095*sg],[.498,.004,.050,.048,.095*sg]],2,WL,{ao:la})}
  // chaussures : semelle claire puis dessus
  const z=.095*sg,FW=[[11+S,1]],b=L.boot;loft([[0,.045,.128,.046,z],[.012,.045,.136,.051,z],[.034,.045,.136,.051,z]],b?8:6,FW,{n:12,c0:1});
  loft([[.034,.045,.133,.049,z],[.058,.040,.126,.047,z],[.082,.018,.092,.045,z],[.105,-.004,.062,.044,z],[b?.21:.125,-.008,.056,.045,z]],5,b?y=>y>.12?[[9+S,1]]:FW:FW,{n:12,c1:1});
  // bras
  const aw=w?.88:1,zz=w?-.024:0,WA=y=>y>1.36?(k=>[[3+S,1-k],[1,k]])(clamp((y-1.36)/.13,0,.65)):(k=>[[5+S,k],[3+S,1-k]])(clamp((1.215-y)/.13,0,1)),A=[[1.475,-.008,.030,.026,.150],[1.455,-.006,.052,.044,.168],[1.42,-.002,.062,.055,.194],[1.35,0,.058,.053,.216],[1.25,0,.050,.047,.233],[1.18,0,.045,.043,.244],[1.12,.003,.044,.041,.251],[1.03,.008,.040,.037,.257],[.925,.014,.031,.029,.262]].map(q=>[q[0],q[1],q[2]*aw,q[3]*aw,(q[4]+zz)*sg]);
  const ro=L.top==='tee'?1.0:1.08,sk=[...A.slice(3).map(q=>thin(q,.90))];
  if(L.top==='tee'){loft(sk,3,WA,{n:8});loft([...A.slice(0,5).map(q=>thin(q,1.06)),[1.215,0,.053*aw,.050*aw,(.238+zz)*sg],[1.214,0,.036*aw,.034*aw,(.238+zz)*sg]],0,WA,{n:8})}
  else{loft([...A.map(q=>thin(q,ro)),[.924,.014,.020,.019,(.262+zz)*sg]],0,WA,{n:8})}
  const hz=(.264+zz)*sg,WH=[[5+S,1]];loft([[.935,.015,.024,.022,hz],[.905,.018,.031,.019,hz],[.865,.022,.040,.018,hz],[.825,.022,.038,.017,hz],[.775,.020,.027,.014,hz],[.757,.018,.012,.009,hz]],3,WH,{n:8,c1:1});ell(.058,.865,hz-sg*.004,.013,.034,.011,3,WH,5,3)}
 // bassin, buste, cou
 loft([[.835,0,.050,.050],[.87,0,.100,w?.150:.140],[.93,0,.108,w?.168:.158],[1.02,0,.106,.148]],2,[[0,1]],{n:12,c0:1,ao:y=>y<.86?.75:1});
 const ys=[hy,hy+.015,1.0,1.06,1.12,1.18,1.24,1.30,1.36,1.40,1.435,1.465,1.488],of=L.top==='tee'?.006:.013;tor(ys,of,0,{ao:(y,r)=>r?1:.7});
 loft([[1.455,-.010,.058,.060],[1.50,-.004,.050,.050],[1.56,.004,.050,.050]],3,y=>{const k=clamp((y-1.47)/.07,0,1);return[[2,k],[1,1-k]]},{ao:y=>y>1.52?.72:.92});
 if(L.leg==='jupe'){const W=(y,z)=>{const k=clamp((.95-y)/.4,0,.8),S=z>0?1:0;return[[7+S,k*(.5+Math.min(.5,Math.abs(z)*5))],[0,1-k*(.5+Math.min(.5,Math.abs(z)*5))]]};loft([[1.03,0,.118,.160],[.93,0,.134,.186],[.80,0,.146,.200],[.66,0,.156,.208],[.56,0,.162,.212],[.555,0,.120,.170]],L.robe?0:2,W,{n:14})}
 const F=Math.PI*2;
 if(L.top==='veste'){// chemise visible dans l'ouverture, col, bas de veste
  tor([hy+.004,hy+.03,1.0,1.06,1.12,1.18,1.24,1.30,1.36,1.40,1.435,1.46],of+.009,1,{n:2,arc:[-.30,.30],tw:(P,t,k)=>[P[0],P[1],P[2]*(.55+.75*k)]});
  loft([[1.452,-.012,.088,.108],[1.50,-.010,.072,.078],[1.505,-.010,.060,.066]],0,[[1,1]],{n:10,arc:[.55,5.73]})}
 else if(L.top==='pull'){loft([[1.462,-.012,.078,.098],[1.488,-.008,.066,.070],[1.505,-.006,.060,.062],[1.503,-.006,.052,.052]],0,[[1,1]],{n:12});if(L.hood)ell(-.105,1.445,0,.055,.050,.095,0,[[1,1]],8,4);tor([hy,hy+.05],of+.004,0,{ao:()=>.82})}
 else loft([[1.470,-.012,.074,.092],[1.492,-.009,.062,.066],[1.490,-.009,.054,.055]],0,[[1,1]],{n:12,ao:()=>.9});
 if(L.band)tor([1.262,1.268,1.340,1.346],.019,1,{});
 if(L.zip)tor([hy+.004,hy+.03,1.0,1.06,1.12,1.18,1.24,1.30,1.36,1.40,1.435,1.465],of+.007,8,{n:1,arc:[-.035,.035]});
 if(L.tie)tor([1.0,1.06,1.12,1.18,1.24,1.30,1.36,1.40,1.435,1.46],of+.017,10,{n:1,arc:[-.10,.10],tw:(P,t,k)=>[P[0],P[1],P[2]*(1.15-k*.6)]});
 // tête
 loft(THEAD,3,HB,{n:14,c0:1});
 const face=(y,z)=>{const q=lerpT(THEAD,y);return q[1]+q[2]*Math.sqrt(Math.max(0,1-(z/q[3])**2))};
 for(const g of[-1,1]){const ex=face(1.680,.040);ell(ex-.006,1.680,g*.040,.011,.0125,.0185,7,HB,6,4);ell(ex+.0015,1.679,g*.039,.0065,.0100,.0095,8,HB,6,3);
  ell(face(1.706,.041)-.001,1.707,g*.042,.006,w?.0035:.0055,.023,4,HB,6,2);ell(.006,1.668,g*.096,.020,.030,.011,3,HB,6,4);
  if(L.gl)ell(ex+.012,1.678,g*.041,.005,.019,.027,8,HB,10,6)}
 if(L.gl)ell(face(1.68,0)+.008,1.684,0,.004,.004,.02,8,HB,4,2);
 ell(face(1.65,0)+.002,1.648,0,.021,.012,.016,3,HB,6,4);ell(face(1.668,0)-.002,1.668,0,.013,.028,.011,3,HB,6,4);
 ell(face(1.603,0)-.002,1.603,0,.006,w?.0075:.0055,.027,9,HB,6,4);
 // chevelure : coque posée sur le crâne, bord bas réglé selon la direction
 const hair=(yb,off,s,o={})=>{const N=o.r||6,R=[];for(let i=0;i<=N;i++)R.push([1.6+i*.04,0,1,1]);loft(R,s,HB,{n:16,ao:(y,r)=>r?1:.75,tw:(P,t,k)=>{const f=(1+Math.cos(t))/2,b=yb(f,t),top=1.845+off,y=b+(top-b)*Math.sin(k*1.5708),q=lerpT(THEAD,Math.min(y-off*.8,1.8449));let rx=q[2],rz=q[3];if(o.min&&y<1.70){rx=Math.max(rx,.112);rz=Math.max(rz,.092)}const e=k===0?.001:off*(1+(o.vol||0)*(1-f))*(k<1?1:0);return[q[1]+Math.cos(t)*(rx+e)-(o.dx||0),y,Math.sin(t)*(rz+e)]}})};
 const fr=(a,b,c)=>f=>f>.72?a+(b-a)*0+((f-.72)/.28)*0:f>.45?b+(a-b)*(f-.45)/.27:c+(b-c)*f/.45;// front, tempes, nuque
 const H=L.hair;
 if(H==='court')hair(fr(1.765,1.695,1.605),.016,4,{vol:.3});
 else if(H==='ras')hair(fr(1.770,1.70,1.62),.006,4);
 else if(H==='volume'){hair(fr(1.760,1.68,1.60),.038,4,{vol:.2});}
 else if(H==='carre')hair(fr(1.772,1.560,1.525),.022,4,{min:1,vol:.4,r:8});
 else if(H==='long')hair(fr(1.775,1.440,1.36),.022,4,{min:1,vol:.5,r:10});
 else if(H==='chignon'){hair(fr(1.772,1.70,1.60),.013,4);ell(-.115,1.775,0,.045,.045,.045,4,HB,8,5)}
 else if(H==='queue'){hair(fr(1.772,1.70,1.60),.013,4);ell(-.140,1.74,0,.034,.030,.028,10,HB,6,4);ell(-.165,1.63,0,.034,.120,.032,4,HB,8,5)}
 else if(H==='couronne')hair(f=>f>.6?1.70:1.60,.008,4,{});
 if(L.cap){hair(f=>f>.7?1.742:1.722,.024,10,{});loft([[1.738,.105,.095,.080],[1.746,.105,.097,.082],[1.752,.100,.080,.070]],10,HB,{n:12,c0:1,c1:1})}
 if(L.bonnet){hair(f=>f>.7?1.735:1.690,.026,10,{});ell(-.012,1.885,0,.026,.026,.026,7,HB,6,4)}
 if(L.beard)loft([[1.512,.030,.030,.030],[1.530,.030,.075,.056],[1.560,.027,.097,.076],[1.590,.022,.106,.086],[1.625,.010,.100,.096],[1.66,-.004,.085,.0965]],4,HB,{n:10,arc:[-1.75,1.75],tw:(P,t)=>[P[0],P[1]-(P[1]>1.58?Math.max(0,.9-Math.abs(t))*.045:0),P[2]]});
 // sac à dos
 if(L.bag){loft([[1.03,-.185,.062,.120],[1.06,-.190,.078,.138],[1.25,-.190,.080,.138],[1.38,-.180,.066,.120],[1.41,-.170,.030,.080]],10,[[1,1]],{n:10,c0:1,c1:1});for(const g of[-1,1])loft([[1.08,0,.140,.02,g*.150],[1.25,0,.148,.018,g*.140],[1.38,0,.142,.018,g*.115],[1.47,-.02,.100,.018,g*.100]],10,[[1,1]],{n:6})}
 const g=new THREE.BufferGeometry(),n=p.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));g.setIndex(id);g.computeVertexNormals();
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.95,0),1.9);g.userData={keep:1,sl:Uint8Array.from(sl),ao:Float32Array.from(ao)};return g}
const AVMAT=new THREE.MeshLambertMaterial({vertexColors:true,skinning:true});
const rndOf=a=>a[Math.random()*a.length|0];
// tenue tirée au sort une fois pour toutes ; le joueur et la police ont la leur
function avLook(p,me){if(me)return{hair:'court',top:'pull',leg:'long',band:1,k:{top2:'#f2c230',shoe:'#e9e6df',sole:'#ffffff'}};
 if(p.col==='#1c2b5a')return{hair:'ras',top:'pull',leg:'long',cap:1,band:1,boot:1,k:{pants:'#1b2238',top2:'#e8edf4',acc:'#161f3d',shoe:'#15161a'}};
 const w=Math.random()<.5?1:0,r=Math.random(),L={w,h:w?rnd(.90,.97):rnd(.955,1.05),g:rnd(.94,w?1.06:1.12),k:{}};
 L.top=r<.36?'tee':r<.68?'pull':'veste';if(L.top==='pull'){L.hood=Math.random()<.5?1:0;L.zip=Math.random()<.4?1:0}
 const q=Math.random();L.leg=w?(q<.24?'jupe':q<.32?'short':'long'):(q<.16&&L.top!=='veste'?'short':'long');if(L.leg==='jupe'){L.robe=L.top==='tee'&&Math.random()<.6?1:0;L.tights=Math.random()<.4?1:0}
 if(w&&L.leg==='long'&&Math.random()<.3)L.flare=.012;if(L.top==='veste'){L.hem=.84;if(!w&&Math.random()<.3)L.tie=1}
 L.hair=w?rndOf(['long','long','carre','carre','chignon','queue','queue']):rndOf(['court','court','court','ras','volume','couronne','chauve']);
 if(!w&&Math.random()<.28)L.beard=1;if(Math.random()<.13)L.gl=1;const c=Math.random();if(c<.09&&!['chignon','queue','volume'].includes(L.hair))L.cap=1;else if(c<.14&&!['chignon','queue','volume'].includes(L.hair))L.bonnet=1;if(Math.random()<.2&&L.hair!=='long')L.bag=1;
 L.k={top2:rndOf(['#f2efe8','#dfe6ee','#2a2c33','#b9c7d6','#d8c9ae']),shoe:rndOf(['#1d1d1f','#e8e5de','#6a4a33','#2f3b55','#8a2f2f']),acc:rndOf(['#27324a','#7a2e2a','#3d4a34','#202124','#8c6a3f'])};if(p.hair==='#888'&&w)L.hair=rndOf(['carre','chignon']);return L}
const AVC=new THREE.Color();
const avKey=L=>[L.w,L.top,L.leg,L.hair,L.hem,L.flare,L.hood,L.zip,L.band,L.tie,L.beard,L.gl,L.cap,L.bonnet,L.bag,L.boot,L.robe,L.tights].join();
// 40 silhouettes au plus pour les passants : ensuite on reprend une forme libre, avec d'autres couleurs et une autre taille
const AVL=[];function avPick(p,me){const L=avLook(p,me);if(me||L.boot)return L;if(AVL.length<40){AVL.push(L);return L}const F=AVL.filter(q=>(AVP[avKey(q)]||[]).length),q=rndOf(F.length?F:AVL);return{...q,h:q.w?rnd(.90,.97):rnd(.955,1.05),g:L.g>1.06&&q.w?1:L.g,k:L.k}}
function avMesh(p,me){if(!p.look)p.look=avPick(p,me);const L=p.look,key=avKey(L);let m=(AVP[key]||(AVP[key]=[])).pop();
 if(!m){const G=AVG[key]||(AVG[key]=avGeo(L)),g=new THREE.BufferGeometry();for(const k in G.attributes)g.setAttribute(k,G.attributes[k]);g.setIndex(G.index);g.boundingSphere=G.boundingSphere;g.userData=G.userData;g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(G.userData.sl.length*3),3,true));
  m=new THREE.SkinnedMesh(g,AVMAT);const B=AVB.map(b=>{const o=new THREE.Bone();const q=b[0]<0?[0,0,0,0]:AVB[b[0]];o.position.set(b[1]-q[1],b[2]-q[2],b[3]-q[3]);return o});AVB.forEach((b,i)=>(b[0]<0?m:B[b[0]]).add(B[i]));m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(B));m.castShadow=true;m.userData={B,key,av:1}}
 const K=L.k||{},sk=p.sk,cl=[p.col,K.top2||'#f2c230',K.pants||p.pants,sk,p.hair,K.shoe||'#1d1d1f',K.sole||'#d9d6cf','#f6f4ef','#16161a',null,K.acc||'#27324a'].map(c=>c&&new THREE.Color(c));cl[9]=new THREE.Color(sk).multiply(AVC.setRGB(.80,.52,.50));
 const C=m.geometry.attributes.color,a=C.array,{sl,ao}=m.geometry.userData;for(let i=0;i<sl.length;i++){const c=cl[sl[i]],k=255*ao[i];a[i*3]=c.r*k;a[i*3+1]=c.g*k;a[i*3+2]=c.b*k}C.needsUpdate=true;
 const h=(L.h||1),q=(L.g||1);m.scale.set(h*q,h,h*q);Object.assign(m.userData,{ph:Math.random(),mv:0,run:0,v:0,x:undefined,t0:Math.random()*20});return m}
function avFree(m){AVP[m.userData.key].push(m)}
// attitude : le pied porteur reste posé pendant que le corps avance ; hanche et genou s'en déduisent (deux segments)
function avPose(m,p,dt,swim){const u=m.userData,B=u.B,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 if(u.x!==undefined&&dt>0){const d=hyp(p.x-u.x,p.y-u.y),f=(p.x-u.x)*Math.cos(p.a)+(p.y-u.y)*Math.sin(p.a),v=Math.min(8,d/dt)*(f<-.3*d?-1:1);u.v+=(v-u.v)*Math.min(1,dt*10)}u.x=p.x;u.y=p.y;
 const v=Math.abs(u.v),mv=ss(.05,.8,v),t=time+u.t0,fst=ss(1.3,3.3,v);
 // course : au-dessus de 4 m/s (touche Maj), ou passant qui fuit ; sinon on marche, à grands pas s'il le faut
 u.run+=((p.st==='run'||p.st==='flee'?ss(1.8,2.6,v):ss(3.6,4.3,v))-u.run)*Math.min(1,dt*9);const r=u.run,mix=(a,b)=>a+(b-a)*r;
 const C=mix(.78+.44*Math.min(v,1.3)+.70*fst,1.5+.32*v);u.ph=(u.ph+u.v*dt/C)%1;if(u.ph<0)u.ph++;
 const R=(i,z,y=0,x=0)=>B[i].rotation.set(x,y,z);
 if(p.st==='ko'){R(0,0);B[0].position.y=.93;R(1,.05,0,.1);R(2,.1,.5);R(3,.3,0,.9);R(4,-.2,0,-1.1);R(5,.7);R(6,.4);R(7,.10,0,.12);R(8,.35,0,-.16);R(9,-.12);R(10,-.75);R(11,-.3);R(12,-.3);return}
 if(swim){const s=t*2.4,c=Math.cos(s);R(0,-.55);B[0].position.y=.93;R(1,-.15);R(2,.55);for(const S of[0,1]){const g=S?1:-1;R(3+S,2.1+c*.55,0,-g*(.35+.45*Math.sin(s)));R(5+S,.5-c*.4);R(7+S,.1+Math.sin(s*2+S*3.14)*.35);R(9+S,-.35-.2*Math.cos(s*2+S*3.14));R(11+S,-.5)}return}
 const br=Math.sin(t*1.7)*(1-mv),D=mix(.60-.05*fst,.34),ld=mix(.25+.11*fst,.30)*mv,tr=mix(.36+.16*fst,.54)*mv,hl=mix(.10+.05*fst,.16)*mv,T2=6.28319,c=Math.cos(T2*u.ph),s=Math.sin(T2*u.ph);
 // bassin : au plus haut jambe d'appui tendue en marchant ; au plus haut entre deux appuis en courant
 const H=.897-mv*mix(.022+.014*fst,.050)+mv*((1-r)*(.013+.007*fst)*Math.cos(2*T2*(u.ph-D/2))-r*.040*Math.cos(2*T2*(u.ph-.17)));
 for(const S of[0,1]){const q=(u.ph+S*.5)%1;let x,y,a;
  if(q<D){const k=q/D,e=Math.max(0,(k-.55)/.45);x=ld-(ld+tr)*k*(1.3-.3*k);y=.09+hl*e*e+mv*(1-r)*.018*Math.max(0,1-k*6);a=mv*((1-r)*.34*Math.max(0,1-k*6)-(.75+.15*r)*e*e)}
  else{const k=(q-D)/(1-D),e=k*k*(3-2*k),f=Math.sin(3.14159*Math.pow(k,.72));x=-tr+(ld+tr)*(e+mix(.02,.06)*Math.sin(3.14159*k));y=.09+hl*(1-e)+mv*(1-r)*.018*e+f*mv*mix(.045+.035*fst,.34);a=mv*(-(.75+.15*r)*(1-e)*(1+.35*r*f)+(1-r)*.34*e)}
  const dy=y-H,d=clamp(Math.hypot(x,dy),.30,.8085),fl=3.14159-Math.acos(clamp((.3281-d*d)/.328,-1,1)),h=Math.atan2(x,-dy)+Math.acos(clamp((d*d+.0081)/(.82*d),-1,1));
  B[7+S].rotation.set(0,c*mv*mix(.10,.13),h);B[9+S].rotation.set(0,0,-fl);B[11+S].rotation.set(0,0,clamp(a-h+fl,-.9,.75));
  // bras opposé à la jambe du même côté ; coudes pliés en courant
  const w=Math.cos(T2*q),g=S?1:-1;R(3+S,-mv*mix(.34+.16*fst,.72)*w+mix(.04,-.10)*mv+br*.015,0,-g*(.02+.05*(1-mv)+r*.05));R(5+S,.14+mv*(mix(.12+.10*fst,1.40)+mix(.16+.14*fst,.25)*Math.max(0,-w)),g*r*-.25)}
 B[0].position.set(0,H+.03,-.016*s*mv*(1-r*.5));R(0,0,-c*mv*mix(.10,.13),-s*.03*mv);R(1,-mv*mix(.03+.05*fst,.17)-br*.008,c*mv*mix(.20+.06*fst,.30),s*.035*mv);R(2,mv*mix(.02+.03*fst,.12),-c*mv*mix(.10,.15)+(1-mv)*Math.sin(t*.43)*Math.sin(t*.19)*.45,0)}
function pedMesh(p,me){if(!p.pants)p.pants=me?'#2b3a55':pick(PANTS);const m=avMesh(p,me);scene.add(m);p.mesh=m}
// conducteur d'une voiture ouverte : le même personnage, assis
function drvMesh(c,gr){const q=SEAT[c.type],d=new THREE.Group();d.position.set(q[0],q[1],q[2]);gr.add(d);if(!P.pants)P.pants='#2b3a55';const m=avMesh(P,true);m.scale.setScalar(.86);m.position.set(-.07,-.93*.86+.06,0);d.add(m);const B=m.userData.B;B[0].position.y=.93;B[1].rotation.z=.10;for(const S of[0,1]){B[7+S].rotation.set(0,0,1.50);B[9+S].rotation.z=-.35;B[11+S].rotation.z=.2}return gr.userData.drv={d,B,m,s:0}}
function drvPose(v){v.B[2].rotation.set(0,-v.s*.45,-.08);for(const S of[0,1]){const g=S?1:-1;v.B[3+S].rotation.set(g*.16,0,.50-g*v.s*.20);v.B[5+S].rotation.set(g*.10,0,.95+g*v.s*.12)}}
