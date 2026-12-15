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
cut("// ---- building method","function lerpPt(",fs.readFileSync('raw/metropole/facades.js','utf8'));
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
fs.writeFileSync('index.html',s);
if(process.argv[2]==='test')fs.writeFileSync('zz-test.html',s.replace(/^load\(\);$/m,"window.LC={vert,JMP,bridgeH,get M(){return M},P,POI,SV,K,MS3,E,TY,get BLK(){return BLK},get JOBS(){return JOBS},start,svStart,svQuit,spd,hAt,hG,hC,g,dist,carve,coarse,roadAt,nearestVert,get cars(){return cars},get peds(){return peds},update,R3,scene,camera,yaw(v){camYaw=v;MS3.aim=v}};load();"));
