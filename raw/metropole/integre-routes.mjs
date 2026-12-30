// routes planes, façades texturées, enseignes : à lancer depuis limoges/ ; repart de raw/index-avant-routes.html
import fs from 'node:fs';
let s=fs.readFileSync('raw/index-avant-routes.html','utf8');
const R=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(n+' × '+a.slice(0,90));s=s.split(a).join(b)};
const cut=(a,z,b)=>{const i=s.indexOf(a),j=s.indexOf(z,i);if(i<0||j<0)throw new Error('coupe '+a);s=s.slice(0,i)+b+s.slice(j)};
// terrain fin
R("if(!b||!b.d)return hC(x,y);const s=M.DS,n=BS/s+1,z=b.d.dem;","let q=b;if(!q||!q.fz)q=HB&&HB.fz&&x>HB.x0-60&&y>HB.y0-60&&x<HB.x0+BS+60&&y<HB.y0+BS+60?HB:q;\n if(q&&q.fz){const n=BS/FS+1,z=q.fz,fx=clamp((x-q.x0)/FS,0,n-1.001),fy=clamp((y-q.y0)/FS,0,n-1.001),i=fx|0,j=fy|0;return triZ(z[j*n+i],z[j*n+i+1],z[(j+1)*n+i],z[(j+1)*n+i+1],fx-i,fy-j)}\n if(!b||!b.d)return hC(x,y);const s=M.DS,n=BS/s+1,z=b.d.dem;");
R("f:[()=>prepareBlock(b),...gridPasses(b),()=>blockImages(b),...blockTasks(b),","f:[()=>prepareBlock(b),...gridPasses(b),()=>carve(b),()=>blockImages(b),...blockTasks(b).map(t=>()=>{HB=b;try{t()}finally{HB=null}}),");
R("b.grid=null;b.d=null;","b.grid=null;b.fz=null;b.d=null;");
R("new THREE.PlaneGeometry(CH,CH,16,16)","new THREE.PlaneGeometry(CH,CH,32,32)");
R("ge.rotateX(-Math.PI/2);const ps=ge.attributes.position;for(let i=0;i<ps.count;i++)ps.setY(","ge.rotateX(-Math.PI/2);HB=BLK[(y>>4)*NBX+(x>>4)];const ps=ge.attributes.position;for(let i=0;i<ps.count;i++)ps.setY(");
R("y*CH+CH/2+ps.getZ(i)));ge.computeVertexNormals();","y*CH+CH/2+ps.getZ(i)));HB=null;ge.computeVertexNormals();");
R("new THREE.HemisphereLight('#dcecff','#6a5f4c',.55)","new THREE.HemisphereLight('#dcecff','#c9bda6',.6)");
R("T.push(()=>{const s=M.DS,n=BS/s+1,z=b.d.dem;","T.push(()=>{const s=M.DS,n=BS/s+1;");
R("P.push(b.x0+i*s,z[j*n+i]/10-.4,b.y0+j*s)","P.push(b.x0+i*s,coarse(b,i,j),b.y0+j*s)");
// coordonnées de texture automatiques (en mètres) pour les accumulateurs qui ont une échelle
R("const acc=()=>({p:[],n:[],c:[],u:[]});","const acc=m=>({p:[],n:[],c:[],u:[],m});");
R("A.u.push(...(uv||UV0))}",`if(!uv&&A.m){const hx=nz/l,hz=-nx/l,hl=Math.hypot(hx,hz),m=A.m;let o0,o1;for(const q of[a,b,c]){let u,v;if(hl<.12){u=q[0]/m;v=q[2]/m}else{u=(q[0]*hx+q[2]*hz)/hl/m;v=q[1]/hl/m}if(o0===undefined){o0=Math.floor(u);o1=Math.floor(v)}A.u.push(u-o0,v-o1)}}
 else A.u.push(...(uv||UV0))}`);
// matériaux et bâtiments
cut("const shopTex=","const MAT={","");
R(",\n s:shopTex.map(t=>new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}))};","};");
// commerces : positions OpenStreetMap ramenées aux coordonnées du jeu (décimètres), types d'activité, aucun nom réel
function enseignes(){const m=JSON.parse(fs.readFileSync('raw/metropole/dem_meta.json')),KX=111320*Math.cos((m.S+m.N)/2*Math.PI/180),KY=110574,T=[],O=[];
 const src=fs.readFileSync('raw/metropole/enseignes.js','utf8'),known=new Set([...src.match(/const TYPC=\{([\s\S]*?)\};/)[1].matchAll(/(?:^|,)\s*'?([\w;-]+)'?:/g)].map(q=>q[1])),big=src.match(/const TYPB=\{([\s\S]*?)\};/)[1];
 for(const[x,y,t,cu]of JSON.parse(fs.readFileSync('raw/metropole/osm_commerces.json'))){const[k,v]=t.split('=');if(!known.has(v)&&!big.includes(v+':'))continue;const n=(k==='craft'?'*':'')+v+(cu?'/'+cu:'');let i=T.indexOf(n);if(i<0)i=T.push(n)-1;O.push(Math.round((x-m.W)*KX*10),Math.round((m.N-y)*KY*10),i)}
 return src.replace('/*OSMT*/[]',()=>JSON.stringify(T)).replace('/*OSMS*/[]',()=>JSON.stringify(O))}
cut("// ---- building method","function lerpPt(",fs.readFileSync('raw/metropole/facades.js','utf8').replace('/*@enseignes*/',()=>enseignes()).replace('/*@epoques*/',()=>fs.readFileSync('raw/metropole/epoques.js','utf8')));
R("for(const m of[MAT.w,MAT.side,MAT.pk,...MAT.s])m.userData.keep=1;","for(const m of[MAT.w,MAT.side,MAT.pk])m.userData.keep=1;");
R("const GKEYS=","for(const k of['p','t','i','s','e'])MAT[k].userData.keep=1;\nconst GKEYS=");
R("function roofFlat(G,b,z,col){const t=b.tri;for(let k=0;k<t.length;k+=3)tri(G.r,","function roofFlat(G,b,z,col){const t=b.tri;for(let k=0;k<t.length;k+=3)tri(G.p,");
R(" quad(G.r,P(q[0],E),P(q[1],E),P(r1,T),P(r0,T),rc);quad(G.r,P(q[2],E)"," quad(G.t,P(q[0],E),P(q[1],E),P(r1,T),P(r0,T),rc);quad(G.t,P(q[2],E)");
R("tri(hip?G.r:G.w,P(q[1],E)","tri(hip?G.t:G.p,P(q[1],E)");R("tri(hip?G.r:G.w,P(q[3],E)","tri(hip?G.t:G.p,P(q[3],E)");
R("const j=(k+1)%n;quad(G.r,[p[k*2],E,p[k*2+1]]","const j=(k+1)%n;quad(G.t,[p[k*2],E,p[k*2+1]]");
R("k+=3)tri(G.r,[q[t[k]][0]","k+=3)tri(G.t,[q[t[k]][0]");
R("A=q.win?G.w:G.r;","A=q.win?G.w:G.p;");
R("pyramid(G.r,q.x","pyramid(G.t,q.x");R("gable(G.r,q.x,q.y,q.a,q.l,q.w,z0,q.h,col,wc)","gable(G.t,q.x,q.y,q.a,q.l,q.w,z0,q.h,col,wc,G.p)");
R("function gable(A,x,y,a,l,w,z0,h,col,wc){","function gable(A,x,y,a,l,w,z0,h,col,wc,W){");
R("tri(A,P(q[1],z0),P(q[2],z0),P(m1,z0+h),wc);tri(A,P(q[3],z0),P(q[0],z0),P(m0,z0+h),wc)","tri(W,P(q[1],z0),P(q[2],z0),P(m1,z0+h),wc);tri(W,P(q[3],z0),P(q[0],z0),P(m0,z0+h),wc)");
R("const G={w:acc(),r:acc(),s:[acc(),acc(),acc()]};","const G=newG();");
R("add(mkMesh(G.w,MAT.w));add(mkMesh(G.r,MAT.r));G.s.forEach((s,k)=>add(mkMesh(s,MAT.s[k])))});","for(const k of GKEYS)add(mkMesh(G[k],MAT[k]))});");
// sauts : la route est lisse, l'envol se fait au sommet des côtes (joueur, police en chasse, fuyards), jamais près d'un pont
R("const GRAV=9.81;\nfunction vert(c,dt){","const GRAV=9.81;\nconst onBridge=(x,y)=>bridgeH.has((y|0)*GW+(x|0));\nfunction crest(c,v){const ux=c.vx/v,uy=c.vy/v,x=c.x,y=c.y,h=hAt(x,y),s0=(h-hAt(x-ux*9,y-uy*9))/9,s1=(hAt(x+ux*13,y+uy*13)-h)/13,k=s0-s1;\n if(k<JMP.k||s0<JMP.s)return 0;for(const d of[-9,0,13,26])if(onBridge(x+ux*d,y+uy*d))return 0;return Math.min(7.5,v*(Math.max(0,s0)+k*JMP.b)+JMP.v)}\nconst JMP={v0:15,k:.018,s:-.03,b:1.3,v:2.2};\nfunction vert(c,dt){");
R(" if(c.air){c.vz-=GRAV*dt;c.z+=c.vz*dt;"," c.jt=(c.jt||0)-dt;if(!c.air&&c.jt<0&&fvn>JMP.v0&&(c.driver==='player'||c.mode==='chase'||c.mode==='flee')){c.jt=.05;const j=crest(c,hyp(c.vx,c.vy));if(j){c.jt=1.1;c.air=1;c.z=gh;c.vz=j}}\n if(c.air){c.vz-=GRAV*dt;c.z+=c.vz*dt;");
// vitesses : [ancien max, ancienne accélération, nouveau max, nouvelle accélération] en m/s et m/s²
for(const[a,b,c,d]of[[27,9,42,12],[38,13,64,19],[23,7,35,9.5],[15,4,25,5.5],[30,10,46,13],[31,9,47,12],[27,7.5,40,10],[21,6,30,8],[33,12,54,17]])R('max:'+a+',acc:'+b+',','max:'+c+',acc:'+d+',');
R("else fv-=fv*(rough?.3:.22)*dt;","else fv-=fv*(c.driver==='player'||c.mode==='chase'?(rough?.22:.13):(rough?.3:.22))*dt;");
R("(1-Math.min(.45,Math.abs(fv)/90))","(1-Math.min(.72,Math.abs(fv)/85))");
R("damage(c,Math.max(0,imp-8)*1.5)","damage(c,Math.min(45,Math.max(0,imp-8)*1.5))");
R("return Math.min(c.t.max*.95,l/3.6","return Math.min(c.t.max*.95,c.type==='bus'?14.2:25.6,l/3.6");
R("follow(c,dt,c.t.max,false)}","follow(c,dt,Math.min(c.t.max,42),false)}");
R("const j=crest(c,hyp(c.vx,c.vy));","const w=hyp(c.vx,c.vy),j=crest(c,w);");
R("return Math.min(7.5,v*(Math.max(0,s0)","v=Math.min(v,34+(v-34)*.3);return Math.min(7.5,v*(Math.max(0,s0)");
R("wantBlocks(T.x,T.y)}runJobs(started?6:14)","const lk=P.car?Math.min(4.5,300/(spd(P.car)+1)):0;wantBlocks(T.x+(P.car?P.car.vx:0)*lk,T.y+(P.car?P.car.vy:0)*lk)}runJobs(started?(P.car&&spd(P.car)>30?9:6):14)");
R("camUpd(dt);groundUpd(T.x,T.y);","camUpd(dt);groundUpd(T.x+(P.car?P.car.vx*1.3:0),T.y+(P.car?P.car.vy*1.3:0));");
R("camera.fov=clamp(62+s*.45,62,80)","camera.fov=clamp(62+s*.42,62,87)");
// sensations : traces, fumée, sons
R("// ---------- AUDIO ----------",fs.readFileSync('raw/metropole/sensations.js','utf8')+"// ---------- AUDIO ----------");
R(" c.vx=ca*fv-sa*lv;c.vy=sa*fv+ca*lv;\n"," c.sk=c.driver==='player'||c.mode==='chase'||c.mode==='flee'?slip(c,lv,hb,thr,fv):0;c.vx=ca*fv-sa*lv;c.vy=sa*fv+ca*lv;\n");
R("if(started)jobUpd(dt);","skidUpd(dt);if(started)jobUpd(dt);");
R("else if(p.k==='smoke'){","else if(p.k==='tyre'){pCol[n*3]=pCol[n*3+1]=pCol[n*3+2]=.82}else if(p.k==='dust'){pCol[n*3]=.5;pCol[n*3+1]=.43;pCol[n*3+2]=.3}else if(p.k==='smoke'){");
R("(p.k==='smoke'?1.6:","(p.k==='smoke'?1.6:p.k==='tyre'||p.k==='dust'?1:");
R("if(!started)return;\n hc.font=","if(!started)return;streaks();\n hc.font=");
R("let AC=null,watG=null,","let AC=null,watG=null,scrG=null,winG=null,");
R(".connect(watG).connect(AC.destination);ns.start()}",".connect(watG).connect(AC.destination);const sf=AC.createBiquadFilter();sf.type='bandpass';sf.frequency.value=2300;sf.Q.value=5;scrG=AC.createGain();scrG.gain.value=0;ns.connect(sf).connect(scrG).connect(AC.destination);const wf=AC.createBiquadFilter();wf.type='lowpass';wf.frequency.value=650;winG=AC.createGain();winG.gain.value=0;ns.connect(wf).connect(winG).connect(AC.destination);ns.start()}");
R("eng.frequency.setTargetAtTime(38+s*4.2,t,.08);","eng.frequency.setTargetAtTime(engHz(s),t,.07);const on=!muted&&P.car&&freeze<=0;scrG.gain.setTargetAtTime(on&&slipS>.2?slipS*.16:0,t,.05);winG.gain.setTargetAtTime(on&&s>14?Math.min(.14,(s-14)*.0032):0,t,.15);");
R("for(const q of[engG,sirG,watG])","for(const q of[engG,sirG,watG,scrG,winG])");
// souris : si le navigateur refuse de capturer le curseur, on dirige avec sa position dans l'écran
R("try{$('c').requestPointerLock()}catch(_){}return}","askLock();return}");
R("function mouseSync(){","function freeMouse(on){if(on&&(MS3.lock||!started||mapOpen||jobsOpen))return;if(!on&&!MS3.free)return;MS3.free=MS3.lock=on;MS3.lb=MS3.rb=false;MS3.nx=0;if(on){mouseSync();toast('Souris active : placez le curseur à gauche ou à droite pour tourner · clic gauche accélérer, clic droit freiner · Échap pour arrêter')}}\nfunction askLock(){try{const p=$('c').requestPointerLock();if(p&&p.catch)p.catch(()=>freeMouse(true))}catch(_){freeMouse(true)}}\ndocument.addEventListener('pointerlockerror',()=>freeMouse(true));document.documentElement.addEventListener('mouseleave',()=>{if(MS3.free){MS3.nx=0;MS3.lb=MS3.rb=false}});\naddEventListener('keydown',e=>{if(e.key==='Escape')freeMouse(false)});\nfunction freeAim(dt){const n=Math.abs(MS3.nx)<.06?0:MS3.nx-Math.sign(MS3.nx)*.06;if(P.car)MS3.aim=P.car.a+n*.75;else MS3.aim+=n*2.6*dt}\nfunction mouseSync(){");
R("addEventListener('mousemove',e=>{if(MS3.lock){","addEventListener('mousemove',e=>{if(MS3.free){MS3.nx=clamp(e.clientX/innerWidth*2-1,-1,1);MS3.pitch=clamp(.6-e.clientY/innerHeight,-.25,.95)}else if(MS3.lock){");
R("MS3.lock=document.pointerLockElement===$('c');","MS3.free=false;MS3.lock=document.pointerLockElement===$('c');");
R(" if(MS3.lock&&!joy.on){const H="," if(MS3.free)freeAim(dt);if(MS3.lock&&!joy.on){const H=");
R("if(on&&document.pointerLockElement)document.exitPointerLock();","if(on)freeMouse(false);if(on&&document.pointerLockElement)document.exitPointerLock();");
R("if(mapOpen&&document.pointerLockElement)document.exitPointerLock();","if(mapOpen)freeMouse(false);if(mapOpen&&document.pointerLockElement)document.exitPointerLock();");
// sols : gravier moins blanc, pelouse autour des maisons
R("COL={base:'#c3bba9'","COL={base:'#a8a194',yard:'#86a065'");R("o.fillStyle='#c6beac'","o.fillStyle='#aaa396'");R("grain(1400,165,215,.45)","grain(1400,140,190,.45)");
R("man:[],urb:[]}","man:[],urb:[],yard:[]}");R("b.B=[];b.shash=new Map();","b.B=[];b.yl=[];b.shash=new Map();");
R("b.B.push(o);toCh(bb,'bld',o)});","b.B.push(o);toCh(bb,'bld',o);if(o.area>45&&o.area<240&&o.h<7&&!(o.fla&3)&&o.nat!==1){const q=[o.cx,o.cy],R=19;b.yl.push(q);toCh([o.cx-R,o.cy-R,o.cx+R,o.cy+R],'yard',q)}});");
R("function urbPath(o,L){","function yardPath(o,L){o.beginPath();for(const[x,y]of L){o.moveTo(x+19,y);o.arc(x,y,19,0,7)}}\nfunction urbPath(o,L){");
R("urbPath(o,f.urb);o.fill();","urbPath(o,f.urb);o.fill();o.fillStyle=pat(o,'grass');yardPath(o,f.yard);o.fill();");
R("urbPath(t,b.ul);t.fill();","urbPath(t,b.ul);t.fill();t.fillStyle=COL.yard;yardPath(t,b.yl);t.fill();");
R("b.us=b.ul=null;","b.us=b.ul=b.yl=null;");
R("const wPts=new THREE.Points(","{const m=pts3.material;m.map=puffTex;m.size=1.9;m.opacity=.7}\nconst wPts=new THREE.Points(");
// photos aériennes de l'IGN
R("// ---------- MINIMAP",fs.readFileSync('raw/metropole/photo.js','utf8')+"\n// ---------- MINIMAP");
R("blockData(i,j).then(d=>{fetching--;if(BLK[k]!==b)return;","Promise.all([blockData(i,j),loadPhoto(i,j)]).then(([d,ph])=>{fetching--;if(BLK[k]!==b)return;b.photo=ph;");
R("()=>carve(b),()=>blockImages(b),","()=>carve(b),()=>photoRead(b),()=>photoMask(b),()=>photoUse(b),()=>blockImages(b),");
R("return b&&b.ch?b.ch[","return b&&b.ch&&b.pr?b.ch[");
R(" o.fillStyle=pat(o,'mead');o.fillRect(cx*CH,cy*CH,CH,CH);o.fillStyle=pat(o,'base');"," const B0=BLK[(cy>>4)*NBX+(cx>>4)],ph=B0&&B0.pmask;if(ph){photoGround(o,B0,cx,cy);photoTint(o,B0,cx,cy)}else{o.fillStyle=pat(o,'mead');o.fillRect(cx*CH,cy*CH,CH,CH);o.fillStyle=pat(o,'base');");
R("yardPath(o,f.yard);o.fill();","yardPath(o,f.yard);o.fill()}");
R(" fill(f.park,pat(o,'grass'));"," if(!ph)fill(f.park,pat(o,'grass'));");
R("path(t,q[2],1);t.fill()}b.far=tc}","path(t,q[2],1);t.fill()}b.far=tc;\n if(b.pmask){const c=document.createElement('canvas');c.width=c.height=BS;const q=c.getContext('2d');q.filter='brightness(1.22) saturate(1.12)';q.drawImage(b.photo,0,0);q.filter='none';q.setTransform(1,0,0,1,-b.x0,-b.y0);q.lineCap=q.lineJoin='round';q.globalAlpha=.55;q.fillStyle=COL.water;for(const a of d.water){path(q,a,1);q.fill()}q.globalAlpha=.8;q.strokeStyle=COL.asph;for(const r of d.roads)if(r[0]<=5){q.lineWidth=r[1];path(q,r[4]);q.stroke()}b.far=c}}");
R("b.lz[1]&255]):hex(church?","b.lz[1]&255]):b.rc&&b.nat!==4?b.rc:hex(church?");
R("b.grid=null;b.fz=null;b.d=null;","b.grid=null;b.photo=b.pmask=b.ppx=null;b.fz=null;b.d=null;");
R("© IGN BD TOPO, RGE ALTI, ADMIN EXPRESS ·","© IGN BD TOPO, BD ORTHO, RGE ALTI, ADMIN EXPRESS ·");R("© IGN BD TOPO, RGE ALTI et ADMIN EXPRESS (","© IGN BD TOPO, BD ORTHO, RGE ALTI et ADMIN EXPRESS (");
// clôtures
R("// ---------- SENSATIONS",fs.readFileSync('raw/metropole/clotures.js','utf8')+"// ---------- SENSATIONS");
R("[1,1,1],[a[0]/2,a[2]/2,c[0]/2,c[2]/2,e[0]/2,e[2]/2,f[0]/2,f[2]/2])}","[1,1,1],[a[0]/2,a[2]/2,c[0]/2,c[2]/2,e[0]/2,e[2]/2,f[0]/2,f[2]/2]);{const dx=p[j*2]-p[i*2],dy=p[j*2+1]-p[i*2+1],l=hyp(dx,dy)||1;b.fs.push([O[i*2],O[i*2+1],O[j*2],O[j*2+1],-dy/l*s,dx/l*s])}}");
R("T.push(()=>streets(b,add));","T.push(()=>{b.fs=[];streets(b,add)});T.push(()=>fences(b,add));");
R("b.photo=b.pmask=b.ppx=null;","b.photo=b.pmask=b.ppx=b.fs=b.fh=null;");
R("imp=Math.max(imp,collideCar(c))}\n vert(c,dt);","imp=Math.max(imp,collideCar(c))}\n if(c.driver&&c.driver!=='npc'||hyp(c.vx,c.vy)>1&&!c.driver)fenceCar(c);vert(c,dt);");
R("P.y+=P.vy*dt;collideBody(P,.35)}}","P.y+=P.vy*dt;collideBody(P,.35);fenceBody(P,.35)}}");
R(" if(ok){p.x=nx;p.y=ny;"," if(ok&&!fenceNear(nx,ny,.25)){p.x=nx;p.y=ny;");
R("skidUpd(dt);if(started)","skidUpd(dt);fenceUpd(dt);if(started)");
// niveaux : passer sous les ponts, tunnels
{const a=s.indexOf('function hAt(x,y){'),e=s.indexOf('const ANISO=',a);if(a<0||e<0)throw new Error('hAt');s=s.slice(0,a)+fs.readFileSync('raw/metropole/tunnels.js','utf8')+s.slice(e)}
R("if(prev===undefined||z>prev)bridgeH.set(key,z)}}","lvMark(X,Y);if(prev===undefined||z>prev){bridgeH.set(key,z);if(rp)rampS.add(key);else rampS.delete(key)}}}");
R("if(deck(s)-gz>2.5)box(","if(deck(s)-gz>2.5&&pierFree(x,y,Math.atan2(by-ay,bx-ax),w+1.6)){pierSolid(x,y,Math.atan2(by-ay,bx-ax),w+1.6,gz);box(");
R("gz-2,deck(s)-1.4,[.68,.63,.55])}}}","gz-2,deck(s)-1.4,[.68,.63,.55])}}}}");
R("cls:e[6],lp:","cls:e[6],lv:e[7]||0,lp:");
R("for(const q of d.bridges)q[0]=widen(q[0],0);","for(const q of d.bridges)q[0]=widen(q[0],0);for(const q of d.tunnels||[])q[0]=widen(q[0],q[5]);");
R("MX=new Float32Array(N*N),FALL=9;","MX=new Float32Array(N*N),FALL=9,TM=tunMouths(b);");
R("const core=r[1]/2+(r[0]<=4?4:1),R=","const tm=TM.filter(m=>[0,r[4].length-2].some(k=>hyp(r[4][k]-m[0],r[4][k+1]-m[1])<.7));const core=r[1]/2+(r[0]<=4?4:1),R=");
R("if(d>=R)continue;const c=j*N+i;","if(d>=R)continue;const c=j*N+i;if(tm.length&&tm.some(q=>{const u=i*FS+b.x0-q[0],v=j*FS+b.y0-q[1],f=u*q[2]+v*q[3];return f>.2&&f<34&&Math.abs(-u*q[3]+v*q[2])<30}))continue;");
R("()=>carve(b),","()=>carve(b),()=>tunPrep(b),");
R("const a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}\n  ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv'","if(coarseCut(b,i,j,P,U,I))continue;const a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}\n  ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv'");
R("HB=null;ge.computeVertexNormals();","HB=null;ge.computeVertexNormals();cutIndex(ge,x,y);");
R("T.push(()=>{const A=acc();buildBridges(","T.push(()=>buildTunnels(b,add));T.push(()=>{const A=acc();buildBridges(");
R(" o.strokeStyle=AS;for(const r of f.road)if(r[0]<=5){"," o.strokeStyle=AS;for(const r of f.road)if(r[0]<=5&&!r[5]){");
R("if(r[0]<=5){if(r[5]){o.strokeStyle='#b7ab97';o.lineWidth=r[1]+1.6}else if","if(r[0]<=5&&!r[5]){if");
// physique
R("function gridPush(x,y,r){","function gridPush(x,y,r,z){");R("if(!solid(g(i,j)))continue;const nx=clamp","if(!cSol(i,j,z))continue;const nx=clamp");
R("function collideCar(c){let imp=0;","function collideCar(c){let imp=0;const z=zr(c);");R("c.y+sa*o,c.t.r);if(p&&","c.y+sa*o,c.t.r,z);if(p&&");
R("const p=gridPush(o.x,o.y,r);","const p=gridPush(o.x,o.y,r,o.z);");
R("const sl=(hAt(c.x+ca*1.2,c.y+sa*1.2)-hAt(c.x-ca*1.2,c.y-sa*1.2))/2.4;","const z0=zr(c),sl=(hAt(c.x+ca*1.2,c.y+sa*1.2,z0)-hAt(c.x-ca*1.2,c.y-sa*1.2,z0))/2.4;");
R("h=hAt(x,y),s0=(h-hAt(x-ux*9,y-uy*9))/9,s1=(hAt(x+ux*13,y+uy*13)-h)/13","z=zr(c),h=hAt(x,y,z),s0=(h-hAt(x-ux*9,y-uy*9,z))/9,s1=(hAt(x+ux*13,y+uy*13,z)-h)/13");
R("if(onBridge(x+ux*d,y+uy*d))return 0;","if(onBridge(x+ux*d,y+uy*d)||inTun(x+ux*d,y+uy*d,z))return 0;");
R("function vert(c,dt){const gh=hAt(c.x,c.y);","function vert(c,dt){const gh=hAt(c.x,c.y,zr(c));");
R("if(o!==c&&!o.parked&&Math.abs(o.x-c.x)<25","if(o!==c&&!o.parked&&!apart(o,c)&&Math.abs(o.x-c.x)<25");
R("if(o===c||spd(o)<1.5)continue;","if(o===c||spd(o)<1.5||apart(o,c))continue;");
R("if(Math.abs(a.x-b.x)>R||Math.abs(a.y-b.y)>R)continue;","if(Math.abs(a.x-b.x)>R||Math.abs(a.y-b.y)>R||apart(a,b))continue;");
R("const hit=o=>{for(","const hit=o=>{if(apart(c,o))return false;for(");
R("if((c.hgt||0)>T[0])break;","if((c.hgt||0)>T[0]||c.gh0!==undefined&&Math.abs(c.gh0-q.z)>3)break;");
R("function fenceBody(o,r){const h=fenceNear(o.x,o.y,r);if(h){","function fenceBody(o,r){const h=fenceNear(o.x,o.y,r);if(h&&!(o.z!==undefined&&Math.abs(o.z-h[0].z)>3)){");
R("const gz=hAt(f.x,f.y);let end","const gz=hAt(f.x,f.y,f.z);let end");
R("P.x=c.x;P.y=c.y;P.vx=c.vx;P.vy=c.vy}","P.x=c.x;P.y=c.y;P.z=c.gh0;P.vx=c.vx;P.vy=c.vy}");
R("collideBody(P,.35);fenceBody(P,.35)}}","collideBody(P,.35);fenceBody(P,.35);P.z=hAt(P.x,P.y,pz(P))}}");
R("if(!solid(g(x,y))){put=[x,y];break}}","if(!cSol(x|0,y|0,c.gh0)){put=[x,y];break}}");
R("P.x=q.ex;P.y=q.ey;camT=0}","P.x=q.ex;P.y=q.ey;P.z=undefined;camT=0}");
// image
R("const hf=hAt(s.x+ca*hl,s.y+sa*hl),hb=hAt(s.x-ca*hl,s.y-sa*hl),hr2=hAt(s.x-sa*hw,s.y+ca*hw),hL=hAt(s.x+sa*hw,s.y-ca*hw);","const z=hG(s.x,s.y),hf=hAt(s.x+ca*hl,s.y+sa*hl,z),hb=hAt(s.x-ca*hl,s.y-sa*hl,z),hr2=hAt(s.x-sa*hw,s.y+ca*hw,z),hL=hAt(s.x+sa*hw,s.y-ca*hw,z);");
R("const hf=hAt(c.x+ca*hl,c.y+sa*hl),hb=hAt(c.x-ca*hl,c.y-sa*hl),hr=hAt(c.x-sa*hw,c.y+ca*hw),hL=hAt(c.x+sa*hw,c.y-ca*hw);","const zc=zr(c),hf=hAt(c.x+ca*hl,c.y+sa*hl,zc),hb=hAt(c.x-ca*hl,c.y-sa*hl,zc),hr=hAt(c.x-sa*hw,c.y+ca*hw,zc),hL=hAt(c.x+sa*hw,c.y-ca*hw,zc);");
R("const gz=P.car&&P.car.air?P.car.z:hAt(T.x,T.y);cam.g=cam.g===undefined?gz","const gz=P.car&&P.car.air?P.car.z:hAt(T.x,T.y,P.car?zr(P.car):pz(P));cam.g=cam.g===undefined||Math.abs(gz-cam.g)>12?gz");
R(" if(view===1){camera.position.set("," if(view===1&&!(lvHas(T.x,T.y)&&camRoof(T.x,T.y,G0,1e9)<1e9)){camera.position.set(");
R("if(g(T.x-ca*d*f,T.y-sa*d*f)===BLD){","if(cBlk(T.x-ca*d*f,T.y-sa*d*f,G0)){");
R("camera.position.set(cx,Math.max(G0+hgt,hAt(cx,cy)+1.3),cy);","camera.position.set(cx,camRoof(cx,cy,G0,Math.max(G0+hgt,hAt(cx,cy,G0)+1.3)),cy);");
R("function camUpd(dt){","const cBlk=(x,y,z)=>{const i=x|0,j=y|0;if(!lvHas(i,j))return g(i,j)===BLD;const k=j*GW+i;if(inTun(x,y,z))return false;return g(i,j)===BLD||tunW.has(k)&&z<tunW.get(k)+3&&inTun(P.x,P.y,z)};\nfunction camUpd(dt){");
R("{const gz=hAt(T.x,T.y);sun.position","{const gz=hAt(T.x,T.y,cam.g);sun.position");
R("m.position.set(p.x,hAt(p.x,p.y)+onSide(p.x,p.y)","p.z=hAt(p.x,p.y,pz(p));m.position.set(p.x,p.z+(inTun(p.x,p.y,p.z)?.02:onSide(p.x,p.y))");
R("if(p.g===undefined)p.g=hAt(p.x,p.y);","if(p.g===undefined)p.g=hAt(p.x,p.y,cam.g);");
R("const z0=hAt(o[k],o[k+1])+.035,z1=hAt(w[k],w[k+1])+.035;","const zc=zr(c),z0=hAt(o[k],o[k+1],zc)+.035,z1=hAt(w[k],w[k+1],zc)+.035;");
R("z:hAt(c.x,c.y)+3.5}:{x:P.x,y:P.y,z:hAt(P.x,P.y)+1.4}","z:hAt(c.x,c.y,zr(c))+3.5}:{x:P.x,y:P.y,z:hAt(P.x,P.y,pz(P))+1.4}");
// l'asphalte peint s'arrête net à l'entrée des tunnels
R("d.roads.sort((a,c)=>c[0]-a[0]);","{const TM=tunMouths(b);if(TM.length)for(const r of d.roads)r.mt=TM.some(m=>[0,r[4].length-2].some(k=>hyp(r[4][k]-m[0],r[4][k+1]-m[1])<.7))}d.roads.sort((a,c)=>c[0]-a[0]);");
R("o.lineWidth=r[1]+1.4}path(o,r[4]);o.stroke()}","o.lineWidth=r[1]+1.4}o.lineCap=r.mt?'butt':'round';path(o,r[4]);o.stroke()}");
R("if(r[0]<=5&&!r[5]){o.lineWidth=r[1];path(o,r[4]);o.stroke()}","if(r[0]<=5&&!r[5]){o.lineCap=r.mt?'butt':'round';o.lineWidth=r[1];path(o,r[4]);o.stroke()}");
R("c.vz-=GRAV*dt;c.z+=c.vz*dt;c.hgt=c.z-gh;if(c.z<=gh){const imp","c.vz-=GRAV*dt;c.z+=c.vz*dt;{const rf=Math.max(gh+.05,roofAt(c.x,c.y,gh));if(c.z>rf){c.z=rf;c.vz=Math.min(0,c.vz)}}c.hgt=c.z-gh;if(c.z<=gh){const imp");
// deux routes superposées près d'un pont : le terrain suit celle du bas
R("CV.id.fill(-1);\n","const LO=new Float32Array(N*N).fill(1e9),HI=new Float32Array(N*N).fill(-1e9);CV.id.fill(-1);\n");
R("if(f>MX[c])MX[c]=f}});","if(f>MX[c])MX[c]=f;if(f>.02&&CV.z[c]>HI[c])HI[c]=CV.z[c];if(d<r[1]/2+2&&CV.z[c]<LO[c])LO[c]=CV.z[c]}});");
R("for(let c=0;c<N*N;c++)if(WS[c]>0)F[c]","for(let c=0;c<N*N;c++)if(LO[c]<1e8&&HI[c]-LO[c]>2.5)F[c]=LO[c];else if(WS[c]>0)F[c]");
R(",.8,.7,E,E+R+1.1,",",.8,.7,E,E+R*.72+.9,");
R("inPoly(c[0],c[1],a)&&g(c[0],c[1])===PAVE))continue;","inPoly(c[0],c[1],a)&&g(c[0],c[1])===PAVE)||slots.some(q=>Math.abs(q.x-x)+Math.abs(q.y-y)<9&&hyp(q.x-x,q.y-y)<(Math.abs(Math.sin(q.a-ca))<.3?2.3:3.6)))continue;");
R("{s.face=true;break}}S.push(s);","{s.face=true;break}}s.tb=sideTun(s);if(s.tb)s.face=false;S.push(s);");
R("const wall=(A,s,z0,z1,col,uv)=>{","const wall=(A,s,z0,z1,col,uv)=>{if(s.tb&&z0<s.tb)z0=s.tb;");
R("r.mt=TM.some(m=>[0,r[4].length-2].some(k=>hyp(r[4][k]-m[0],r[4][k+1]-m[1])<.7))}","for(const k of[0,r[4].length-2])if(TM.some(m=>hyp(r[4][k]-m[0],r[4][k+1]-m[1])<.7)){r.mt=true;r['t'+(k?1:0)]=4}}");
// tabliers plus minces : 1 m au lieu de 1,4
{const a=s.indexOf('function buildBridges('),e=s.indexOf('// ---- relief lointain',a);if(a<0||e<0)throw new Error('tabliers');s=s.slice(0,a)+s.slice(a,e).replace(/-1\.4\b/g,'-1').replace('b0=rp?','b0=rp&&z0-hG(...A0)<3?').replace('b1=rp?','b1=rp&&z1-hG(...A1)<3?')+s.slice(e)}
// toits à pans sur plan quelconque
{const a=s.indexOf('function roofFrustum('),e=s.indexOf('// ---- primitives used',a);if(a<0||e<0)throw new Error('toits');s=s.slice(0,a)+fs.readFileSync('raw/metropole/toits.js','utf8')+'\n'+s.slice(e)}
// suivi de route du trafic
{const a=s.indexOf('function nextEdge(c,n){'),e=s.indexOf('let PAR=[],DST=[]',a);if(a<0||e<0)throw new Error('trafic');s=s.slice(0,a)+fs.readFileSync('raw/metropole/trafic.js','utf8')+s.slice(e)}
R("ADJ[e[0]].push(i);if(e[1]!==e[0])ADJ[e[1]].push(i);","ADJ[e[0]].push(i);if(e[1]!==e[0])ADJ[e[1]].push(i);roadHash(i,pts);");
R("c.keep&&dist(c,T)<500||dist(c,T)<290;","c.keep&&dist(c,T)<500||dist(c,T)<290&&!(c.driver==='npc'&&c.end&&!inView(c.x,c.y,T,60));");
// voitures plus solides : chocs amortis, et un même accident ne compte qu'une fois
R("function damage(c,d){if(c.dead||c.fire>0)return;c.hp-=d;","function damage(c,d){if(c.dead||c.fire>0)return;if(d<60){d=Math.min(c.driver==='player'?12:20,d*(c.driver==='player'?.3:.45));const n=d;if(time-(c.hitT??-9)<.7)d=Math.max(0,d-c.hitD);else c.hitD=0;c.hitT=time;c.hitD=Math.max(c.hitD,n)}c.hp-=d;");
// voies ferrées
{const a='// ---- relief lointain';if(s.split(a).length!==2)throw new Error('rails');s=s.replace(a,()=>fs.readFileSync('raw/metropole/rails.js','utf8')+a)}
R("for(const q of d.bridges)q[0]=widen(q[0],0);for(const q of d.tunnels||[])q[0]=widen(q[0],q[5]);","railPrep(d);for(const q of d.bridges)if(!q[3])q[0]=widen(q[0],0);for(const q of d.tunnels||[])if(!q[6])q[0]=widen(q[0],q[5]);");
R("b.d.roads.forEach((r,ri)=>{if(!r[7]","b.d.roads.concat(b.d.rv).forEach((r,ri)=>{if(!r[7]");
R("<30}))continue;\n    if(CV.id","<30})||r.hp&&railOut(r,i*FS+b.x0,j*FS+b.y0))continue;\n    if(CV.id");
R("core=r[1]/2+(r[0]<=4?4:1)","core=r[1]/2+(r.hp?1.2:r[0]<=4?4:1)");
// gare des Bénédictins : dalle au niveau de la ville, voies dessous
{const a='// ---- relief lointain';s=s.replace(a,()=>fs.readFileSync('raw/metropole/gare.js','utf8')+a)}
R("||r.hp&&railOut(r,i*FS+b.x0,j*FS+b.y0))continue;","||r.hp&&railOut(r,i*FS+b.x0,j*FS+b.y0)||DL&&inPoly(ax+dx*t+b.x0,ay+dy*t+b.y0,DL)&&!inPoly(i*FS+b.x0,j*FS+b.y0,DL))continue;");
R("const CV={d:null,z:null,c:null,id:null};\nfunction carve(b){","const CV={d:null,z:null,c:null,id:null};\nfunction carve(b){const DL=b.d.dalle&&b.d.dalle[0],RD=DL&&new Map(),RL=DL&&new Map();"); // RD, RL : rue et voie côte à côte, la chaussée garde sa hauteur
R("const d=CV.d[c],u=clamp((d-core)/FALL,0,1)","const d=CV.d[c];if(DL){if(r.hp)RL.set(c,Math.min(d,RL.get(c)??99));else if(d<r[1]/2+1.2)RD.set(c,CV.z[c])}const u=clamp((d-core)/FALL,0,1)");
R("F[c]=LO[c];else if(WS[c]>0)F[c]+=(ZS[c]/WS[c]-F[c])*MX[c]}","F[c]=LO[c];else if(WS[c]>0)F[c]+=(ZS[c]/WS[c]-F[c])*MX[c];dalCarve(b,F,N)}");
R("if(LO[c]<1e8&&HI[c]-LO[c]>2.5)F[c]=LO[c];","if(LO[c]<1e8&&HI[c]-LO[c]>2.5)F[c]=DL&&RL.get(c)>=4.2&&RD.has(c)?RD.get(c):LO[c];");
R("pierSolid(x,y,Math.atan2(by-ay,bx-ax),w+1.6,gz);","pierSolid(x,y,Math.atan2(by-ay,bx-ax),w+1.6,HB&&HB.d.dalle?Math.min(gz,deck(s)-5):gz);"); // gare : une pile basse ne bloque plus les voitures sur le pont
// la rampe reste au niveau de la dalle jusqu'à son bord, puis descend
R("const deck=s=>s<S0?h0:s>S1?h1:h0+(h1-h0)*(s-S0)/L+Math.min(1.6,L*.02)*Math.sin(Math.PI*(s-S0)/L);","const DP=HB&&HB.d.dalle&&HB.d.dalle[0],fl=!DP?0:inPoly(P0[0],P0[1],DP)?1:inPoly(P0[m*2-2],P0[m*2-1],DP)?-1:0,dq=s=>!fl?(s-S0)/L:fl>0?Math.max(0,(s-S0-7)/(L-7)):Math.min(1,(s-S0)/(L-7));const deck=s=>s<S0?h0:s>S1?h1:h0+(h1-h0)*dq(s)+Math.min(1.6,L*.02)*Math.sin(Math.PI*dq(s));");
R("()=>tunPrep(b),","()=>tunPrep(b),()=>dalPrep(b),");
R("T.push(()=>buildTunnels(b,add));","T.push(()=>buildTunnels(b,add));T.push(()=>buildGare(b,add));");
R("railPrep(d);for(const q of d.bridges)","railPrep(d);if(d.dalle)d.plazas.push(d.dalle[0]);for(const q of d.bridges)");
R("function buildBridges(A,list){for(const[w,P0]of list){const m=P0.length/2;if(m<2)continue;","function buildBridges(A,list){railDecks(A,list);for(const[w,P0,,RZ]of list){const m=P0.length/2;if(m<2||RZ)continue;");
R("T.push(()=>buildTunnels(b,add));","T.push(()=>buildTunnels(b,add));T.push(()=>buildRails(b,add));");
R("o.strokeStyle='#5d4b3c';o.lineWidth=2.8;for(const a of f.rail){path(o,a);o.stroke()}o.strokeStyle='#9a9a9a';o.lineWidth=1.6;o.setLineDash([.25,.6]);for(const a of f.rail){path(o,a);o.stroke()}o.setLineDash([]);","");
R(" // marquages : axe ("," // ballast et traverses, sous les routes aux passages à niveau\n o.lineCap='butt';o.strokeStyle='#8b8378';o.lineWidth=4.6;for(const a of f.rail){path(o,a);o.stroke()}o.strokeStyle='#7c746a';o.lineWidth=3.4;for(const a of f.rail){path(o,a);o.stroke()}o.strokeStyle='#4f443b';o.lineWidth=2.5;o.setLineDash([.28,.42]);for(const a of f.rail){path(o,a);o.stroke()}o.setLineDash([]);o.lineCap='round';\n"+(s.includes('f.road')?" for(const r of f.road){if(r[0]>4||!f.rail.length)continue;o.save();o.beginPath();for(const a of f.rail)for(let k=2;k<a.length;k+=2){const dx=a[k]-a[k-2],dy=a[k+1]-a[k-1],l=hyp(dx,dy)||1,nx=-dy/l*2.6,ny=dx/l*2.6;o.moveTo(a[k-2]+nx,a[k-1]+ny);o.lineTo(a[k]+nx,a[k+1]+ny);o.lineTo(a[k]-nx,a[k+1]-ny);o.lineTo(a[k-2]-nx,a[k-1]-ny);o.closePath()}o.clip();o.strokeStyle='#4b4d52';o.lineWidth=r[1];path(o,r[4]);o.stroke();o.restore()}\n":"")+" // marquages : axe (");
R("o.fillStyle='#3b7fc4';for(const a of M.mapW||[]){path(o,a,1);o.fill()}","o.fillStyle='#3b7fc4';for(const a of M.mapW||[]){path(o,a,1);o.fill()}o.strokeStyle='#b9a88c';o.lineWidth=6;o.setLineDash([18,12]);for(const a of M.mapR||[]){path(o,a);o.stroke()}o.setLineDash([]);");
R("const tr=b.trees;if(!tr.length)return;","const rh=new Set();for(const r of b.d.rails.concat(b.d.bridges.filter(q=>q[3]).map(q=>q[1]))){const p=resamp(r,2);for(let k=0;k<p.length;k+=2)for(const[u,v]of TRP)for(const e of[0,1,2,3,4])rh.add(((p[k+1]+v*e)/2|0)*65536+((p[k]+u*e)/2|0))}const tr=b.trees=b.trees.filter(t=>!rh.has((t.y/2|0)*65536+(t.x/2|0)));if(!tr.length)return;");
// zones de mission dégagées : points choisis par build.mjs, segments notés de 0 à 9 m de place libre
R("for(const q of M.pois){const v=nearestVert(q[1],q[2],150);if(!v)continue;","for(const q of M.pois){if(q[4]){POI.push({n:q[0],x:q[1],y:q[2],big:q[3],ex:q[4],ey:q[5]});continue}const v=nearestVert(q[1],q[2],150);if(!v)continue;");
R("cls:e[6],lv:e[7]||0,","cls:e[6],lv:e[7]||0,op:e[8]||'',");
R("if(e.w<(t<120?w:4)||e.len<25||e.cls<=0)continue;","if(e.w<(t<120?Math.max(w,6):w)||e.len<25||e.cls<=0)continue;const free=+e.op[clamp(v[1],1,e.pts.length/2-1)-1]||0;if(free<(t<110?8:t<200?6:t<240?4:0))continue;");
R("function spot(T,d0,d1,w=5,ok){for(let t=0;t<160;t++){","function spot(T,d0,d1,w=5,ok){for(let t=0;t<260;t++){");
R("if(e.w<W2||e.len<18||v[1]>=n-1)continue;","if(e.w<W2||e.len<18||v[1]>=n-1||W2===w&&(+e.op[v[1]]||0)<6)continue;");
R("for(const q of M.bases){if(q[0]!==kind)continue;const d=hyp(q[2]-T.x,q[3]-T.y);if(d<bd){","for(const q of M.bases){if(q[0]!==kind)continue;const d=hyp(q[2]-T.x,q[3]-T.y);if(d<bd&&q[4]){bd=d;b={ex:q[4],ey:q[5],x:q[4],y:q[5],n:q[1],col:'#1f9d55'}}else if(d<bd){");
R("if(d<7)startJob();","if(d<10)startJob();");R("P.y-J.to.ey)<8&&","P.y-J.to.ey)<11&&");
R("new THREE.CylinderGeometry(3.2,3.2,70","new THREE.CylinderGeometry(4.4,4.4,70");R("new THREE.RingGeometry(4,5.2,36)","new THREE.RingGeometry(5.6,6.8,40)");
R("parkedAt(s,13,2.6,dt)","parkedAt(s,15,2.6,dt)");R("parkedAt(s,11,1.3,dt)","parkedAt(s,14,1.3,dt)");R("parkedAt(D,14,.8,dt)","parkedAt(D,16,.8,dt)");R("parkedAt(s,12,bins?","parkedAt(s,14,bins?");R("parkedAt(cur,14,2.4,dt)","parkedAt(cur,16,2.4,dt)");
// sauvegarde
R("async function load(){try{",fs.readFileSync('raw/metropole/sauvegarde.js','utf8')+"async function load(){try{");
R(" respawnAt('République',0);\n // premiers blocs"," respawnAt('République',0);SG=saveRead();if(SG){P.x=SG.x;P.y=SG.y;saveTitle()}\n // premiers blocs");
R("if(be){const lp=be.lp[0]","if(SG)saveApply();\n if(be&&!(SG&&(SG.car||SG.job))){const px=P.x,py=P.y,pa=P.a,lp=be.lp[0]");
R("P.y=c.y-Math.cos(a)*2.4}P.a=a}","P.y=c.y-Math.cos(a)*2.4}P.a=a;if(SG){P.x=px;P.y=py;P.a=pa}}");
R("setJob('Contrats','Un contrat va arriver…')}\n$('play').add","setJob('Contrats','Un contrat va arriver…');$('savebtn').hidden=false;saveStart()}\n$('play').add");
R('<button id="play" disabled>Jouer</button>','<button id="play" disabled>Jouer</button><div id="saveinfo"></div><button id="newgame" hidden>Nouvelle partie</button>');
R('<button id="jobbtn" hidden>Métiers (J)</button>','<button id="jobbtn" hidden>Métiers (J)</button><button id="savebtn" hidden>Sauver (P)</button>');
R("<kbd>H · M</kbd><span>klaxon · couper le son</span>","<kbd>H · M</kbd><span>klaxon · couper le son</span>\n  <kbd>P</kbd><span>sauvegarder (automatique toutes les 5 secondes)</span>");
R("#play:disabled{","#saveinfo{font-size:14px;font-weight:600;margin-top:8px}#newgame{font:14px Rubik,sans-serif;background:none;border:0;color:#b3261e;text-decoration:underline;cursor:pointer;padding:8px;margin-top:2px}#newgame[hidden],#savebtn[hidden]{display:none}\n#savebtn{position:fixed;left:14px;top:calc(min(170px,36vw) + 66px);font:13px Bungee,sans-serif;background:rgba(13,22,48,.85);color:#fff;border:2px solid var(--paper);border-radius:10px;padding:6px 12px;cursor:pointer}\n#play:disabled{");
R("function jobUpd(dt){if(!POI.length)return;","function jobUpd(dt){saveTick(dt);if(!POI.length)return;");
// carrosseries arrondies et nouveaux modèles
R("const CARG={};",fs.readFileSync('raw/metropole/carrosserie.js','utf8')+"const CARG={};");
R("function carGeo(type){if(CARG[type])return CARG[type];","function carGeo(type,hi){const ck=SHP[type]&&hi?type+'+':type;if(CARG[ck])return CARG[ck];if(SHP[type])return CARG[ck]=roundGeo(type,!!hi);");
R("function carMesh(c){const G=carGeo(c.type),","function carMesh(c){const G=carGeo(gk(c),true),");
R("cols:['#f4f6f8']}};",`cols:['#f4f6f8']},
 mini:{L:3.55,Wd:1.68,max:38,acc:10.5,turn:2.6,cols:['#e8b923','#7fc4c9','#e8e4d4','#c9302c','#8fb56a']},
 berline:{L:4.62,Wd:1.84,max:52,acc:13.5,turn:2.35,cols:['#22324f','#5a2a2a','#9aa3ad','#2a2a2a']},
 brk:{L:4.6,Wd:1.82,max:48,acc:12.5,turn:2.3,cols:['#2f5d50','#5b6470','#7a2e2e','#e8e8e8']},
 suv:{L:4.55,Wd:1.92,max:49,acc:13.5,turn:2.3,cols:['#e8e8e8','#3d4a3a','#b5512b','#2a2a2a']},
 pickup:{L:5.2,Wd:1.98,max:46,acc:14,turn:2.2,cols:['#8a3324','#d8d4c8','#2d3e50']},
 cabrio:{L:4.15,Wd:1.8,max:57,acc:16,turn:2.6,cols:['#0fa3b1','#e01e37']},
 gt:{L:4.6,Wd:1.94,max:75,acc:21,turn:2.6,cols:['#1f4d3a','#17181b']},
 super1:{L:4.5,Wd:2,max:84,acc:23.5,turn:2.7,cols:['#ffd400']},
 super2:{L:4.6,Wd:2.04,max:90,acc:25,turn:2.75,cols:['#f2622e']},
 hyper:{L:4.7,Wd:2.06,max:100,acc:27,turn:2.8,cols:['#1f57c4']}};
const VR={cityr:'city',sportr:'sport',vanr:'van',busr:'bus',taxir:'taxi',policer:'police',ambulancer:'ambulance'};
// vary : une fois sur deux, la version ronde ; gk : clé du dessin d'une voiture
const vary=t=>VR[t+'r']&&Math.random()<.5?t+'r':t,gk=c=>c.rd?c.type+'r':c.type;
for(const k in TY){const t=TY[k];if(!t.r){t.r=t.Wd/2;const o=t.L/2-t.r+.1;t.off=[-o,0,o]}}
for(const k in VR)TY[k]=TY[VR[k]];
const NEU=['city','cityr','mini','berline','brk','suv'];
// circulation et stationnement : mélange de modèles
function carKind(t){return t<.34?'city':t<.5?'cityr':t<.64?'mini':t<.78?'berline':t<.88?'brk':'suv'}`);
R("col:type==='city'&&Math.random()","col:NEU.includes(type)&&Math.random()");
R("function mkCar(type,x,y,a,driver){const t=TY[type];const c={type,","function mkCar(type,x,y,a,driver){const t=TY[type],rd=!!VR[type];type=VR[type]||type;const c={type,rd,");
R("const c=mkCar(j.v,s.x,s.y,s.a,'player');","const c=mkCar(vary(j.v),s.x,s.y,s.a,'player');");
R("const c=mkCar(type,x0,y0,","const c=mkCar(vary(type),x0,y0,");
R("c.spin=((c.spin||0)-fv*dt/carGeo(c.type).wr)","const ky=gk(c);c.spin=((c.spin||0)-fv*dt/carGeo(ky).wr)");
R("dn[c.type]<DCAP[c.type]){drop(c);const[pm,gm,tm,wm]=dyn(c.type),G=carGeo(c.type),w=c.t.Wd,i=dn[c.type]++;","dn[ky]<DCAP[ky]){drop(c);const[pm,gm,tm,wm]=dyn(ky),G=carGeo(ky),w=c.t.Wd,i=dn[ky]++;");
for(const t of['.13','.12'])R("t<"+t+"?'van':t<"+(t==='.13'?'.19':'.18')+"?'sport':'city',cs=ty==='city'&&hr(x,y,17)<.6","t<"+t+"?(hr(x,y,23)<.5?'van':'vanr'):t<"+(t==='.13'?'.19':'.18')+"?(hr(x,y,23)<.5?'sport':'sportr'):carKind(hr(x,y,19)),cs=NEU.includes(ty)&&hr(x,y,17)<.6");
R("const PCAP={city:340,van:60,sport:40}","const PCAP={city:130,cityr:70,mini:70,berline:70,brk:50,suv:60,van:36,vanr:36,sport:24,sportr:24}");
R("const n={city:0,van:0,sport:0};","const n={};for(const k in PCAP)n[k]=0;");
R("const DCAP={city:90,van:24,sport:24,bus:14}","const DCAP={city:36,cityr:24,mini:24,berline:24,brk:20,suv:20,van:16,vanr:16,sport:16,sportr:16,bus:10,busr:10}");
R("const dn={city:0,van:0,sport:0,bus:0};","const dn={};for(const k in DCAP)dn[k]=0;");
R("Math.random()<.1?'sport':'city','npc',40,230)","Math.random()<.1?'sport':carKind(Math.random()),'npc',40,230)");
R("mkCar(pick(['sport','city','van'])","mkCar(pick(['sport','sportr','city','van','berline','suv','gt'])");
// concessions, garage, taxi
R("async function load(){try{",fs.readFileSync('raw/metropole/garage.js','utf8')+"async function load(){try{");
R("if(bn===-9){addPts(es,s[1],t[1])}","const o=findRoute.out={es:s[0],dir:ct>=cs?1:-1,ch:[]};if(bn===-9){addPts(es,s[1],t[1])}");
R("if(u===es.b)addPts(es,s[1],nl)","o.dir=u===es.b?1:-1;o.ch=chain.slice().reverse().map(([ei,to])=>[ei,E[ei].b===to?1:-1]);o.ch.push([t[0],bn===et.a?1:-1]);if(u===es.b)addPts(es,s[1],nl)");
R("function nextEdge(c,n){","function nextEdge(c,n){if(c.nav){const q=navNext(c);if(q)return q}");
R("function npc(c,dt){let stop=false,v=limV(c);","function npc(c,dt){let v=c.nav?navV(c):limV(c),stop=!!c.nav&&v===0;");
R(" if(L){c.hold=true;"," if(!L||!c.nav)c.lt=0;else if(sp<1)c.lt+=dt;if(L&&!(c.lt>2&&!crossing(c,L[1]))){c.hold=true;");
R("if(c.wait>5){","if(c.wait>(c.nav?1.8:5)){");
R("const c=P.car;phys(c,fw,tu,K.hb,dt);","const c=P.car;if(c.cab)npc(c,dt);else phys(c,fw,tu,K.hb,dt);");
R("function crime(pts,msg){","function crime(pts,msg){if(P.car&&P.car.cab)return;");
R("function useKey(){if(!started||freeze>0)return;","function useKey(){if(!started||freeze>0||cabKey())return;");
R("function setWp(x,y,n){","function setWp(x,y,n){if(CAB.st==='seat'&&P.car===CAB.c){toggleMap(false);cabGo(x,y,n);return}");
R("if(started&&!mapOpen&&!jobsOpen)update(dt)","if(started&&!mapOpen&&!jobsOpen&&!garOpen)update(dt)");
R("function jobUpd(dt){saveTick(dt);","function jobUpd(dt){saveTick(dt);cabUpd(dt);");
R("$('savebtn').hidden=false;saveStart()}\n$('play')","$('savebtn').hidden=$('garbtn').hidden=$('cabbtn').hidden=false;saveStart()}\n$('play')");
R("  if(GPS.wp){const dx=GPS.wp.x-P.x","  for(const d of dealers())if(hyp(d.x-P.x,d.y-P.y)*sc<S/2)dot(d.x,d.y,'#4f8bff',4);if(CAB.c&&P.car!==CAB.c)dot(CAB.c.x,CAB.c.y,'#ffd400',4);\n  if(GPS.wp){const dx=GPS.wp.x-P.x");
R(" const jt=goal();if(jt)pin("," for(const d of dealers())if(MV.s>.03)pin(o,d.x,d.y,'#1b3f94',MV.s>.1?d.n:'Autos');\n const jt=goal();if(jt)pin(");
R("<kbd>P</kbd><span>sauvegarder","<kbd>B · T</kbd><span>acheter ou revendre une voiture, garage · commander un taxi</span>\n  <kbd>P</kbd><span>sauvegarder");
R('<button id="savebtn" hidden>Sauver (P)</button>','<button id="savebtn" hidden>Sauver (P)</button><button id="garbtn" hidden>Voitures (B)</button><button id="cabbtn" hidden>Taxi (T)</button>\n<div id="cabbar" hidden><span id="cabt"></span><button id="cabin" hidden>Monter</button><button id="cabwh" hidden>Destination (T)</button><button id="cabgo" hidden>Arriver tout de suite (Espace)</button><button id="cabno">Annuler</button></div><div id="fade"></div>\n<div id="gar" hidden><div id="garcard"><div id="garhead"><div id="gartabs"><button data-t="cat">Acheter</button><button data-t="sell">Revendre</button><button data-t="own">Mon garage</button><button data-t="taxi">Taxi</button></div><b id="garmoney"></b><button id="garx">Fermer (Échap)</button></div><p id="garinfo"></p><div id="garcols"></div><div id="garlist"></div></div></div>');
R("#play:disabled{",`#garbtn,#cabbtn{position:fixed;left:142px;top:calc(min(170px,36vw) + 26px);font:13px Bungee,sans-serif;background:rgba(13,22,48,.85);color:#fff;border:2px solid var(--paper);border-radius:10px;padding:6px 12px;cursor:pointer}#cabbtn{top:calc(min(170px,36vw) + 66px)}
#garbtn[hidden],#cabbtn[hidden],#gar[hidden],#cabbar[hidden],#cabbar [hidden],#garcols[hidden]{display:none!important}
#gar{position:fixed;inset:0;z-index:31;display:grid;place-items:center;background:rgba(13,22,48,.6);padding:14px}#garcard{background:var(--paper);color:var(--ink);border-radius:20px;padding:18px;max-width:960px;width:100%;max-height:calc(100vh - 28px);box-sizing:border-box;display:flex;flex-direction:column}
#garhead{display:flex;flex-wrap:wrap;gap:10px;align-items:center}#garmoney{margin-left:auto;font:18px Bungee,sans-serif;color:#1f7a45}#gar button{font:600 13px Rubik,sans-serif;background:var(--blue);color:#fff;border:0;border-radius:9px;padding:8px 12px;cursor:pointer}#gar button:disabled{background:#d5d9e6;color:#59617a;cursor:default}#gar button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
#gartabs{display:flex;gap:6px}#gar #gartabs button{background:#e1e5f1;color:var(--ink);font:14px Bungee,sans-serif}#gar #gartabs button.on{background:var(--blue);color:#fff}#gar #garx{background:#4a5578}
#garinfo{font-size:14px;margin:12px 0 8px}#garcols{display:flex;gap:7px;margin-bottom:10px;flex-wrap:wrap}#gar #garcols button{width:30px;height:30px;padding:0;border-radius:50%;border:2px solid #b8bfd6}#gar #garcols button.on{box-shadow:0 0 0 3px var(--blue);border-color:#fff}
#garlist{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;overflow:auto;min-height:0;align-content:start}#garlist .car{background:#e9ecf6;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;font-size:13px}#garlist img{width:100%;aspect-ratio:320/170;display:block}#garlist .car b{font:15px Bungee,sans-serif;color:var(--blue)}#gar #garlist .sell{background:#fff;color:#b3261e;box-shadow:inset 0 0 0 1px #b3261e}
#garlist .acb{height:5px;border-radius:3px;background:#cdd4e6;overflow:hidden}#garlist .acb i{display:block;height:100%;background:#e8871e}#garlist.dest{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}#garlist.dest button{text-align:left;padding:12px}
#cabbar{position:fixed;left:50%;bottom:78px;transform:translateX(-50%);z-index:12;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;align-items:center;background:rgba(13,22,48,.9);color:#fff;border:2px solid #ffd400;border-radius:12px;padding:8px 14px;font:600 14px Rubik,sans-serif;max-width:92vw;box-sizing:border-box}#cabbar button{font:600 13px Rubik,sans-serif;background:#ffd400;color:#17181b;border:0;border-radius:8px;padding:7px 11px;cursor:pointer}#cabbar #cabno{background:#e1e5f1}
#fade{position:fixed;inset:0;background:#0d1630;opacity:0;pointer-events:none;transition:opacity .25s;z-index:11}#fade.on{opacity:1}
@media (pointer:coarse){#mis{top:calc(min(170px,36vw) + 104px)!important;bottom:auto!important}#cabbar{bottom:auto;top:calc(min(170px,36vw) + 200px);z-index:13}}
@media (max-width:760px){#street{top:auto!important;bottom:34px!important;left:36%!important;font-size:12px!important}}
@media (pointer:coarse) and (max-height:500px){#mis{left:290px!important;top:70px!important}#cabbar{top:8px}}
#play:disabled{`);
// eau : fond creusé, surface, conduite dans l'eau ; seuls les bâtiments arrêtent encore les voitures
{const a='// ---- relief lointain';s=s.replace(a,()=>fs.readFileSync('raw/metropole/eau.js','utf8')+a)}
R("if(z===undefined||!lvHas(i,j))return solid(g(i,j));const k=j*GW+i","if(z===undefined||!lvHas(i,j))return g(i,j)===BLD;const k=j*GW+i");
R("if(b!==undefined&&z>b-2.4)return false;return solid(g(i,j))}","if(b!==undefined&&z>b-2.4)return false;return g(i,j)===BLD}");
R(";dalCarve(b,F,N)}",";waterPrep(b);waterCarve(b,F,N,MX);dalCarve(b,F,N)}");
R("T.push(()=>buildTunnels(b,add));","T.push(()=>buildWater(b,add));T.push(()=>buildTunnels(b,add));");
R("if(air){thr=0;steer*=.15;hb=false}","if(air){thr=0;steer*=.15;hb=false}[thr,steer]=wetCar(c,thr,steer,dt);");
R("function vert(c,dt){const gh=hAt(c.x,c.y,zr(c));","function vert(c,dt){const gh=floatZ(c,hAt(c.x,c.y,zr(c)),dt);");
R("function damage(c,d){if(c.dead||c.fire>0)return;","function damage(c,d){if(c.dead||c.fire>0||c.drown)return;if((c.wet||0)>.45){c.hp=Math.max(1,c.hp-Math.min(8,d*.3));return}");
R("if(c.air)c.py=c.z;else","if(c.air||c.flt)c.py=c.z;else");
R("Math.sign(fv||1):Math.atan2(hf-hb,hl*2)","Math.sign(fv||1):c.flt?-.05*c.fill+Math.sin(time*1.7)*.03:Math.atan2(hf-hb,hl*2)");
R("const rl=c.air?0:","const rl=c.air?0:c.flt?Math.sin(time*1.3)*.04:");
R("const gz=P.car&&P.car.air?P.car.z:","const gz=P.car&&(P.car.air||P.car.flt)?P.car.z:");
R("shake=Math.max(0,shake-dt*2.5)}\n camera.updateProjectionMatrix()}","shake=Math.max(0,shake-dt*2.5)}\n {const w=waterZ(camera.position.x,camera.position.z);if(w>-1e3&&!inTun(T.x,T.y,G0)&&camera.position.y<w+.7)camera.position.y=w+.7}waterAnim(time);\n camera.updateProjectionMatrix()}");
R("const s=fw*(K.sprint&&fw>0?6:3.3)*(fw<0?.6:1);","const s=fw*(K.sprint&&fw>0?6:3.3)*(fw<0?.6:1)*wadeF();");
R("fenceBody(P,.35);P.z=hAt(P.x,P.y,pz(P))}}","fenceBody(P,.35);P.z=swimZ(P,hAt(P.x,P.y,pz(P)))}}");
R("p.z=hAt(p.x,p.y,pz(p));m.position.set(","p.z=hAt(p.x,p.y,pz(p));if(p===P)p.z=swimZ(p,p.z);m.position.set(");
R("for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;","for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='drop'){p.vz-=9.8*dt;p.z+=p.vz*dt;if(p.z<0)p.l=0}");
R("else if(p.k==='dust'){pCol[n*3]=.5","else if(p.k==='drop'){pCol[n*3]=.80;pCol[n*3+1]=.90;pCol[n*3+2]=.95}else if(p.k==='dust'){pCol[n*3]=.5");
R("if(c.air||c.dead)return 0;const v=Math.abs(fv)","if(c.air||c.dead||c.wet>.08)return 0;const v=Math.abs(fv)");
R("HB&&HB.d.dalle?Math.min(gz,deck(s)-5):gz)","Math.min(gz,deck(s)-5))"); // une pile s'arrête toujours 2 m sous le tablier : jamais de mur invisible sur un pont
R("fill(f.water,COL.water);","fill(f.water,WBED);");R("q.globalAlpha=.55;q.fillStyle=COL.water;","q.globalAlpha=.75;q.fillStyle=WBED;");R("const COL={","const WBED='#6f6b4e',COL={"); // au sol : le fond vaseux ; le bleu vient de la surface
R("pts3.frustumCulled=false;","pts3.frustumCulled=false;pts3.renderOrder=3;"); // les éclaboussures se dessinent par-dessus l'eau
// pont Saint-Étienne : posé sur la rue à chaque bout ; ailleurs le tablier est prolongé jusqu'au haut de la berge
R("for(const[w,P0,,RZ]of list)","for(const[w,P0,nm,RZ]of list)");R("const[h0,k0]=bankEnd(P0[0],P0[1],ax0,ay0),[h1,k1]=bankEnd(P0[m*2-2],P0[m*2-1],ax1,ay1);","const be=nm==='Pont Saint-Etienne'?(x,y)=>[hG(x,y),0]:bankEnd,[h0,k0]=be(P0[0],P0[1],ax0,ay0),[h1,k1]=be(P0[m*2-2],P0[m*2-1],ax1,ay1);");
R("for(const e of m.userData.wh)e.rotation.z=c.spin;","for(const e of m.userData.wh)e.rotation.z=c.spin;drvUpd(c,m,dt);"); // conducteur visible dans la décapotable
// histoire : dix missions à suivre
R("async function load(){try{",fs.readFileSync('raw/metropole/histoire.js','utf8')+"async function load(){try{");
R("if(!POI.length)return;if(SV.job)return svUpd(dt);","if(!POI.length)return;if(stUpd(dt))return;if(SV.job)return svUpd(dt);");
R("function goal(){if(SV.job)return SV.tgt;","function goal(){if(ST.on)return ST.tgt;if(SV.job)return SV.tgt;");
R("else if(c.driver==='suspect')fleeCar(c,dt);","else if(c.driver==='suspect')fleeCar(c,dt);else if(c.driver==='hist')c.ai?c.ai(c,dt):phys(c,0,0,true,dt);");
R("if(o===SV.foe)SV.grit-=imp*1.6;","if(o===SV.foe)SV.grit-=imp*1.6;if(o.hist)stBump(o,imp);");
R("c===P.car||c===SV.foe||c.keep&&","c===P.car||c===SV.foe||c.hist||c.keep&&");
R("function navV(c){","function navV(c){if(c.hist)return dist(c,P)>130?8:Math.min(14,Math.max(11,limV(c)*1.1));");
R("if(c.driver==='npc'){eject(c,false);if(nearCop","if(c.hist&&c.driver){toast('Les portes sont verrouillées');return}if(c.driver==='npc'){eject(c,false);if(nearCop");
R("function busted(){if(freeze>0)return;","function busted(){if(freeze>0)return;stFail('La police vous a arrêté.');");
R("function knockout(){if(freeze>0)return;","function knockout(){if(freeze>0)return;stFail('Vous êtes à l’hôpital.');");
R("function cabCall(){","function cabCall(){if(ST.on){toast('Pas de taxi pendant une mission');return}");
R("toggleJobs(false);if(SV.job===id)","toggleJobs(false);if(ST.on){toast('Terminez ou abandonnez d’abord la mission (N)');return}if(SV.job===id)");
R("jobsOpen=on;if(on)freeMouse(false);","jobsOpen=on;histOpen=false;$('hist').hidden=true;if(on)freeMouse(false);");
R("if(n&&JB[n-1])","if(n&&!histOpen&&JB[n-1])");
R("ring.visible=!!tgt;svRender(dt);","ring.visible=!!tgt;stRender();svRender(dt);");
R("SV.job?'Mission':'Contrat');","SV.job||ST.on?'Mission':'Contrat');stMap(o);");
R("(SV.job?'Mission · ':'Contrat · ')","(SV.job||ST.on?'Mission · ':'Contrat · ')");
R("job:SV.job,wp:","hist:{n:ST.n},job:SV.job,wp:");
R("if(s.wp)GPS.wp=s.wp;","if(s.hist)ST.n=clamp(s.hist.n|0,0,HIS.length);if(s.wp)GPS.wp=s.wp;");
R("$('garbtn').hidden=$('cabbtn').hidden=false;","$('garbtn').hidden=$('cabbtn').hidden=$('histbtn').hidden=false;");
R('<button id="cabbtn" hidden>Taxi (T)</button>','<button id="cabbtn" hidden>Taxi (T)</button><button id="histbtn" hidden>Histoire (N)</button><div id="dlg" hidden><b id="dlgw"></b><span id="dlgt"></span></div><div id="hist" hidden><div id="histcard"><h2>Histoire</h2><p id="histinf"></p><div id="histlist"></div><div id="histft"><button id="histr" hidden>Recommencer (R)</button><button id="histq" hidden>Abandonner la mission</button><button id="histx">Fermer</button></div></div></div>');
R("<kbd>J</kbd><span>","<kbd>N · R</kbd><span>histoire : missions à suivre · recommencer après un échec</span>\n  <kbd>J</kbd><span>");
R("#savebtn{position:fixed;",fs.readFileSync('raw/metropole/histoire.css','utf8')+"#savebtn{position:fixed;");
R("#mis{top:calc(min(170px,36vw) + 104px)!important;bottom:auto!important}#cabbar{bottom:auto;top:calc(min(170px,36vw) + 200px);","#mis{top:calc(min(170px,36vw) + 144px)!important;bottom:auto!important}#dlg{bottom:auto;top:calc(min(170px,36vw) + 290px);font-size:15px}#cabbar{bottom:auto;top:calc(min(170px,36vw) + 240px);");
// passerelles couvertes au-dessus des rues
R("// ---- un bloc en 3D :",fs.readFileSync('raw/metropole/passerelles.js','utf8')+"// ---- un bloc en 3D :");
R("T.push(()=>{const A=acc();buildBridges","T.push(()=>buildPas(b,add));T.push(()=>{const A=acc();buildBridges");
// en descendant : la voiture qu'on vient de quitter ne peut pas nous renverser pendant 3 s ; à la fin d'une livraison, aucune voiture
R("P.a=c.a;c.driver=null;P.car=null;","P.a=c.a;c.driver=null;P.car=null;c.outT=time;");
R("if(!P.car&&freeze<=0&&hit(P)){","if(!P.car&&freeze<=0&&!(time<P.safe||time-c.outT<3)&&hit(P)){");
// police progressive
R("function crime(pts,msg){",fs.readFileSync('raw/metropole/police.js','utf8')+"function crime(pts,msg){");
R("const before=stars;heat+=pts;stars=starsOf(heat);","const before=stars;stars=heatUp(pts);");
R("stars>0&&d<260){c.mode='chase';","stars>0&&d<260&&time>=COP.next&&chasers().length<COPN[stars]){COP.next=time+7;c.mode='chase';");
R("if(c.type==='police'&&c!==SV.veh)crime(2);","if(c.type==='police'&&c!==SV.veh&&time-c.hitP<15)crime(2);");
R("if(rel<0){const jj=","if(rel<0){const ka=-(a.vx*nx+a.vy*ny),kb=b.vx*nx+b.vy*ny,jj=");
R("if(o.driver==='police'&&(imp>4&&o.mode!=='chase'||imp>8))crime(1.5,stars?null:'Vous avez percuté la police !');","if(o.driver==='police')copRam(o,a===P.car?ka:kb,a===P.car?kb:ka,imp);");
R("if(c===P.car)crime(1,stars===0?'Un piéton renversé ! La police arrive.':null)","if(c===P.car)pedHit()");
R("const cops=cars.filter(c=>c.driver==='police').length,want=[2,3,4,6,8,10][stars];if(cops<want){const c=spawnOnRoad('police','police',90,240);if(c&&stars>0){c.mode='chase';c.e=-1}}","copsUpd();");
// RA : remplace partout
const RA=(a,b)=>{if(!s.includes(a))throw Error("absent : "+a);s=s.split(a).join(b)};
// rendu : lumière, ciel, matières, arbres et personnages (images seulement)
R("scene.add(new THREE.HemisphereLight('#dcecff','#c9bda6',.6));",fs.readFileSync('raw/metropole/rendu.js','utf8')+"scene.add(new THREE.HemisphereLight('#d6e5f8','#cabda0',.30));{const l=new THREE.LightProbe(new THREE.SphericalHarmonics3().fromArray("+JSON.stringify(JSON.parse(fs.readFileSync('raw/metropole/ciel-sh.json')).flatMap(v=>{const m=(v[0]+v[1]+v[2])/3;return v.map(c=>+(m+(c-m)*.35).toFixed(4))}))+"),.55);scene.add(l)}");
R("new THREE.DirectionalLight('#ffeccc',.82)","new THREE.DirectionalLight('#ffe8c6',.80)");
R("const m=new THREE.Mesh(ge,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));m.renderOrder=-1;","const m=new THREE.Mesh(ge,SKYM);m.renderOrder=-1;");
R("skyDome.position.copy(camera.position);","skyDome.position.copy(camera.position);GFX.t.value=time;");
RA("new THREE.MeshLambertMaterial({map:t})","detail(new THREE.MeshLambertMaterial({map:t}),'sol')");
R("MAT.pk=new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})","MAT.pk=detail(new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),'sol')");
R("for(const m of[MAT.w,MAT.side,MAT.pk])m.userData.keep=1;","detail(MAT.w,'vitre');for(const k of['p','t','i','r'])if(MAT[k])detail(MAT[k],'mur');for(const m of[MAT.w,MAT.side,MAT.pk])m.userData.keep=1;");
// fenêtres : même dessin, quatre fois plus fin, volets à lames ; vitres repérées par la transparence
R("const winTex=tex(w=>{","const winTex=texW(w=>{");
R("const winTex=texW(","function texW(draw){const c=document.createElement('canvas');c.width=c.height=256;const o=c.getContext('2d');o.scale(4,4);draw(o);const gl=(x,y,w,h)=>{o.clearRect(x,y,w,h);const q=o.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'rgba(70,84,102,.5)');q.addColorStop(1,'rgba(38,46,58,.5)');o.fillStyle=q;o.fillRect(x,y,w,h)};o.fillStyle='rgba(60,50,40,.28)';o.fillRect(18,11,28,2);o.fillRect(18,11,1.6,38);o.fillStyle='#f3efe6';o.fillRect(20,13,24,34);for(const x of[21.2,32.7])for(const[y,h]of[[14.2,14.2],[30.6,15]])gl(x,y,10.1,h);o.fillStyle='rgba(30,22,14,.35)';for(const x of[10.7,48.7])for(let y=14;y<46;y+=1.5)o.fillRect(x,y,4.6,.6);o.fillStyle='rgba(60,50,40,.35)';o.fillRect(14,53,36,1.2);o.fillStyle='rgba(255,255,255,.45)';o.fillRect(14,49,36,.8);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;return t}\nconst winTex=texW(");
// carrosseries et vitres : reflets
RA("new THREE.MeshPhongMaterial({color:'#ffffff',specular:'#666',shininess:60})","shiny(new THREE.MeshPhongMaterial({color:'#ffffff',specular:'#777',shininess:90}),.62)");
R("PM[c]=new THREE.MeshPhongMaterial({color:c,specular:'#666',shininess:60})","PM[c]=shiny(new THREE.MeshPhongMaterial({color:c,specular:'#777',shininess:90}),.62)");
R("GLASS2=new THREE.MeshPhongMaterial({color:'#1a2430',specular:'#9fb3c8',shininess:90})","GLASS2=shiny(new THREE.MeshPhongMaterial({color:'#1a2430',specular:'#9fb3c8',shininess:110}),.95)");
// arbres
R("CROWN=new THREE.IcosahedronGeometry(1,1),CROWNM=new THREE.MeshLambertMaterial({color:'#ffffff'});","CROWN=CROWN2,CROWNM=detail(new THREE.MeshLambertMaterial({color:'#ffffff'}),'leaf');");
R("TRUNK=new THREE.CylinderGeometry(.18,.25,2.6,6),TRUNKM=new THREE.MeshLambertMaterial({color:'#5a4330'})","TRUNK=new THREE.CylinderGeometry(.10,.25,4,6).translate(0,.7,0),TRUNKM=detail(new THREE.MeshLambertMaterial({color:'#6a5341'}),'mur')");
// arbres par zones de 171 m : hors de l'écran, ils ne sont pas dessinés
R("const ti=new THREE.InstancedMesh(instGeo(TRUNK,tr),TRUNKM,tr.length)","const TZ=new Map();for(const t of tr){const k=((t.y-b.y0)/171|0)*8+((t.x-b.x0)/171|0);(TZ.get(k)||TZ.set(k,[]).get(k)).push(t)}for(const tr of TZ.values()){const ti=new THREE.InstancedMesh(instGeo(TRUNK,tr),TRUNKM,tr.length)");
R("cn.castShadow=ti.castShadow=true;cn.receiveShadow=true;scene.add(ti,cn);add(ti);add(cn)});","cn.castShadow=ti.castShadow=true;cn.frustumCulled=ti.frustumCulled=true;cn.receiveShadow=true;scene.add(ti,cn);add(ti);add(cn)}});");
R("const add=o=>{if(o){objs.push(o)}};","const add=o=>{if(o){if(o.isInstancedMesh&&o.geometry.userData.proxy)o.frustumCulled=true;objs.push(o)}};");
// bitume : grain fin fait par la carte graphique, l'ancien grain flou s'efface
R("grain(3200,52,98,.9);o.fillStyle='rgba(30,30,34,.25)'","grain(3200,60,88,.35);o.fillStyle='rgba(30,30,34,.10)'");
// ombre douce au pied des murs
R(" o.fillStyle=COL.fp;for(const q of f.bld){path(o,q.p,1);o.fill()}\n cache.set("," o.lineJoin='round';o.strokeStyle='rgba(20,18,24,.10)';for(const w of[3.2,2,1])for(const q of f.bld){o.lineWidth=w;path(o,q.p,1);o.stroke()}\n o.fillStyle=COL.fp;for(const q of f.bld){path(o,q.p,1);o.fill()}\n cache.set(");
// personnages : maillage souple à os (personnages.js) à la place des pièces assemblées
{const cut=(a,b,n)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0||s.indexOf(a,i+1)>=0)throw Error('coupe : '+a);s=s.slice(0,i)+n+s.slice(j)};
cut("function drvMesh(","function drvUpd(","");
cut("function pedMesh(","const SIDEOFF=",fs.readFileSync('raw/metropole/personnages.js','utf8'))}
R("v.hd.rotation.y=-v.s*.35;v.arms.forEach((a,i)=>{a.rotation.z=-.5+(i?-1:1)*v.s*.22})","drvPose(v)");
R("function drop(o){if(o.mesh){scene.remove(o.mesh);","function drop(o){if(o.mesh){scene.remove(o.mesh);const u=o.mesh.userData;if(u.av)avFree(o.mesh);if(u.drv)avFree(u.drv.m);");
R("(p.st==='ko'?.2:Math.abs(Math.sin(p.walk||0))*.05)","(p.st==='ko'?.13:0)");
R("const ud=m.userData;if(ud.legs){const sw=p.st==='ko'?0:Math.sin(p.walk||0)*.55;ud.legs[0].rotation.z=sw;ud.legs[1].rotation.z=-sw;ud.arms[0].rotation.z=-sw*.8;ud.arms[1].rotation.z=sw*.8}","avPose(m,p,dt,p===P&&p.z!==hAt(p.x,p.y,pz(p)))");
// voiture en l'air : elle passe au-dessus de ce qui est plus bas qu'elle, sa hauteur s'affiche
R("function vert(c,dt){",fs.readFileSync('raw/metropole/vol.js','utf8')+"function vert(c,dt){");
R("Math.abs(a.y-b.y)>R||apart(a,b))continue;","Math.abs(a.y-b.y)>R||above(a,b))continue;");
R("const[nx,ny,pen]=best;const ma=a.t.L*a.t.Wd,","const[nx,ny,pen]=best;if(onRoof(a,b,nx,ny))continue;const ma=a.t.L*a.t.Wd,");
R("const hit=o=>{if(apart(c,o))return false;","const hit=o=>{if(above(c,o))return false;");
// l'herbe ne freine pas une voiture en l'air ; au-delà de 8 m on continue de voler au lieu d'être reposé d'un coup
R("rough=gv===GRASS;","rough=gv===GRASS&&!air;");
R("if(c.z===undefined||Math.abs(c.z-gh)>8){","if(c.z===undefined||Math.abs(c.z-gh)>8&&!(c.air&&c.z>gh&&c.z-gh<60)){");
R('<div id="speed"></div>','<div id="speed"></div><div id="alt"></div>');
R("#speed{font:20px Bungee,sans-serif;margin-top:6px}","#speed{font:20px Bungee,sans-serif;margin-top:6px}\n#alt{font:16px Bungee,sans-serif;color:#f2c230;margin-top:2px;min-height:20px}");
R(" if(bigT>0){bigT-=dt;"," altUpd(dt);\n if(bigT>0){bigT-=dt;");
R("const pl=[...peds];if(!P.car)pl.push(P)","altRender();const pl=[...peds];if(!P.car)pl.push(P)");
// distance d'affichage un peu réduite (470 -> 380 m), moins de voitures garées, un peu plus de circulation
R("let FAR=null;","let FAR=null;\n"+fs.readFileSync('raw/metropole/distance.js','utf8'));
R("new THREE.Fog('#c4d8e8',170,450)","new THREE.Fog('#c4d8e8',150,365)");
R("new THREE.PerspectiveCamera(62,1,.4,470)","new THREE.PerspectiveCamera(62,1,.4,380)");
R("new THREE.SphereGeometry(440,32,16)","new THREE.SphereGeometry(360,32,16)");
R("ps.setY(k,FAR.z0[k]-(hide?40:0))}ps.needsUpdate=true}","ps.setY(k,FAR.z0[k]-(hide?40:0))}farSend(ps,Math.max(0,Math.floor(b.y0/s))*d.nx*3,(Math.min(d.ny-1,Math.ceil((b.y0+BS)/s))+1)*d.nx*3)}");
R("R3.render(scene,camera);hud(tgt)}","visUpd();R3.render(scene,camera);hud(tgt)}");
R("hr(x,y,7)>.74","hr(x,y,7)>.44");R("hr(x,y,13)>.6)","hr(x,y,13)>.36)");
R("if(npcs<58)","if(npcs<70)");
// chaque commerce réel est rattaché à son bâtiment avant de dessiner les façades
R("  b.B.forEach((q,i)=>{if(!q.own||q.cx<x0","  shopAssign(b);b.B.forEach((q,i)=>{if(!q.own||q.cx<x0");
R("(ODbL) pour le centre","(ODbL) pour le centre et les commerces");
// toits relevés au laser et époques (centre)
R("BD ORTHO, RGE ALTI, ADMIN EXPRESS ·","BD ORTHO, LiDAR HD, RGE ALTI, ADMIN EXPRESS · BDNB (CSTB) ·");R("BD ORTHO, RGE ALTI et ADMIN EXPRESS (Licence Ouverte)","BD ORTHO, LiDAR HD, RGE ALTI, ADMIN EXPRESS et BDNB du CSTB (Licence Ouverte)");
R("const o={p,h:Math.max(2.5,r[0]),","const lz=r[9]||null,o={p,lz,era:r[10]||0,h:lz?lz[0]:Math.max(2.5,r[0]),");
R("BDNB (CSTB) · ","BDNB (CSTB) · ciel Poly Haven (CC0) · ");R("<kbd>P</kbd><span>sauvegarder (automatique toutes les 5 secondes)</span>","<kbd>P</kbd><span>sauvegarder (automatique toutes les 5 secondes)</span>\n  <kbd>O</kbd><span>effets d’image : complets, légers ou moyens</span>");
// palais de justice de la place d'Aine
R("if(m&&m.mode==='remplace'){","if(m&&m.mode==='palais')palais(G,q,b);else if(m&&m.mode==='remplace'){");
R("// ---- bâtiment : attributs IGN",fs.readFileSync('raw/metropole/palais.js','utf8')+"// ---- bâtiment : attributs IGN");
// image finale : occlusion, lumière volumétrique, flou, étalonnage, reflets, particules
R("visUpd();R3.render(scene,camera);hud(tgt)}","visUpd();fxRender(dt,T);hud(tgt)}");
R("sun.position.set(T.x+70,gz+160,T.y+110);sun.target.position.set(T.x,gz,T.y)","sunMove(T.x,gz,T.y)");
R("function visUpd(){",fs.readFileSync('raw/metropole/image.js','utf8')+"function visUpd(){");
// niveau ultra : les peintures copiées suivent aussi le décor réfléchi ; la boutique garde le sien (autre moteur 3D)
R("mk(G.paint,PKPAINT.clone(),1,true),mk(G.glass,GLASS2,1,false)","mk(G.paint,shiny(PKPAINT.clone(),.62),1,true),mk(G.glass,GLASS2,1,false)");
R("mk(G.paint,PKPAINT.clone(),1,true),mk(G.glass,GLASS2,1,true)","mk(G.paint,shiny(PKPAINT.clone(),.62),1,true),mk(G.glass,GLASS2,1,true)");
R("g2.add(new THREE.Mesh(G.paint,pm),new THREE.Mesh(G.glass,GLASS2)","g2.add(new THREE.Mesh(G.paint,pm),new THREE.Mesh(G.glass,SHOT.gl||(SHOT.gl=Object.assign(GLASS2.clone(),{envMap:ENV})))");
R("effets d’image : complets, légers ou moyens","effets d’image : ultra (bonne carte graphique), légers, moyens ou complets");
fs.writeFileSync('index.html',s);
if(process.argv[2]==='test')fs.writeFileSync('zz-test.html',s.replace(/^load\(\);$/m,"window.LC={WGEO,CAB,GAR,CAT,cabCall,cabKey,cabGo,cabSkip,cabEnd,openGar,closeGar,garBuy,garCall,dealers,nearDealer,carGeo,mkCar,useKey,setWp,J,saveGame,saveRead,GPS,FLY,tunH,tunW,TCUT,hAt,zr,inTun,rampS,roofRings,cam,fenceNear,ph:[photoRead,photoMask,photoUse,loadPhoto,chunk],MS3,slipS:()=>slipS,skC:()=>skC,engHz,view:v=>{view=v},vert,JMP,bridgeH,get M(){return M},P,POI,SV,K,E,TY,get BLK(){return BLK},get JOBS(){return JOBS},start,svStart,svQuit,spd,hAt,hG,hC,g,dist,carve,coarse,roadAt,nearestVert,get cars(){return cars},get peds(){return peds},update,R3,scene,camera,yaw(v){camYaw=v;MS3.aim=v}};load();"));
