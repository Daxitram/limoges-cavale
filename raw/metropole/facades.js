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
/*@enseignes*/
Object.assign(MAT,{p:new THREE.MeshLambertMaterial({vertexColors:true,map:plasTex,side:THREE.DoubleSide}),t:new THREE.MeshLambertMaterial({vertexColors:true,map:roofTex,side:THREE.DoubleSide}),i:new THREE.MeshLambertMaterial({vertexColors:true,map:metTex,side:THREE.DoubleSide}),
 s:new THREE.MeshLambertMaterial({vertexColors:true,map:frontTex,side:THREE.DoubleSide}),e:new THREE.MeshLambertMaterial({vertexColors:true,map:signTex,emissive:'#ffffff',emissiveMap:signTex,emissiveIntensity:.22})});
const GKEYS=['w','r','p','t','i','s','e'],newG=()=>({w:acc(),r:acc(),p:acc(3),t:acc(2.4),i:acc(2.4),s:acc(),e:acc()});

/*@epoques*/
// ---- bâtiment : attributs IGN -> façade, type de toit, détails
const ROOFC={1:['#b4634a','#c0705a','#a4583f'],2:['#59616d','#646c78','#525965'],3:['#9aa1a8','#a6adb4'],4:['#a2a29b']};
const WALLC={1:[[208,200,186],[198,192,180],[216,207,190]],3:[[198,198,192],[210,208,202]],4:[[166,94,72],[152,86,66]],0:[[228,216,196],[234,226,210],[216,202,180],[224,208,190],[238,232,220],[212,204,192]]};
const METC=[[196,203,208],[168,186,198],[206,198,180],[150,172,160],[186,190,194],[178,140,122]],DOORC=['#f2f2ee','#8a9aa5','#6d4a35','#39566b','#b9b2a2'];
// couleurs de façade par époque : enduits à la chaux et pierre, puis ciment et béton, puis enduits teintés
const WALLE={1:[[205,190,164],[214,200,176],[196,182,160],[222,208,182]],2:[[214,206,190],[205,196,180],[224,214,194],[198,190,176]],3:[[222,208,184],[214,204,186],[204,194,176],[228,216,196]],4:[[208,206,198],[218,214,204],[200,199,192],[224,218,204]],5:[[230,216,190],[224,206,178],[236,226,206],[218,200,172]],6:[[238,236,230],[228,224,216],[206,204,200],[240,232,216]]};
// toit relevé au laser : pans, murs jusqu'au toit (pignons, décrochements), cheminées à leur vraie place
function roofReal(G,b,E,rc,wc){const[,,plat,C,W,WI,CH]=b.lz,ox=b.p[0],oy=b.p[1],P=(x,z,y)=>[ox+x/10,E+z/10,oy+y/10],A=plat?G.p:G.t;
 for(const c of C){const n=c.length/3,V=[],q=[];for(let k=0;k<n;k++){V.push(new THREE.Vector2(c[k*3],c[k*3+1]));q.push(P(c[k*3],c[k*3+2],c[k*3+1]))}let t=[];try{t=THREE.ShapeUtils.triangulateShape(V,[])}catch(e){}
  for(const[i,j,k]of t){const a=q[i],u=q[j],v=q[k];if((u[2]-a[2])*(v[0]-a[0])-(u[0]-a[0])*(v[2]-a[2])>=0)tri(A,a,u,v,rc);else tri(A,a,v,u,rc)}}
 const mur=(L,ext)=>{for(let k=0;k<L.length;k+=8){const[x0,y0,ha,la,x1,y1,hb,lb]=L.slice(k,k+8),h=Math.min(ha-la,hb-lb)/10,l=hyp(x1-x0,y1-y0)/10,win=(ext||h>4)&&h>2.5&&l>2;
  if(win){const r=Math.max(1,Math.round(h/3)),nb=Math.min(60,Math.max(1,Math.round(l/FBW[b.st||0]))),u=b.st?(b.st+2)*64:0;quad(G.w,P(x0,la,y0),P(x1,lb,y1),P(x1,lb+h*10,y1),P(x0,la+h*10,y0),b.st===4?[.96,.96,.96]:wc,[u,0,u+nb,0,u+nb,r,u,r])}
  const a0=win?la+h*10:la,b0=win?lb+h*10:lb;if(ha-a0>.5||hb-b0>.5)quad(G.p,P(x0,a0,y0),P(x1,b0,y1),P(x1,hb,y1),P(x0,ha,y0),wc)}};mur(W,true);mur(WI,false);
 const cc=hex(b.wm===4||b.id%3===0?'#a0705a':b.id%3===1?'#c4b8a6':'#b39a84');for(let k=0;k<CH.length;k+=3)box(G.p,ox+CH[k]/10,oy+CH[k+1]/10,b.ang,.95,.6,E+Math.max(0,CH[k+2]/10-2.6),E+CH[k+2]/10,cc)}
function addBuilding(G,b,i,mode){const p=b.p,n=p.length/2,hsh=(i*2654435761>>>0)%997;
 if(!b.tri){b.tri=[];try{const v=[];for(let j=0;j<p.length;j+=2)v.push(new THREE.Vector2(p[j],p[j+1]));b.tri=THREE.ShapeUtils.triangulateShape(v,[]).flat()}catch(e){}}
 const zs=[];let gmin=1e9,gs=0;for(let k=0;k<n;k++){const z=hG(p[k*2],p[k*2+1]);zs.push(z);gmin=Math.min(gmin,z);gs+=z}const gav=gs/n;b.g=gav;
 const base=gmin-.8,E=gav+b.h,church=b.nat===1,indus=b.nat===3&&!b.plein,annex=!b.plein&&!church&&!indus&&((b.fla&2)||b.area<30||b.h<2.7);
 const st=!mode&&!b.plein&&!church&&!indus&&!annex&&!b.mur&&b.nat===0?facStyle(b,hsh):0,wv=.9+(hsh%7)*.02;b.st=st;
 const wallC=st===4?rgb([186*wv,112*wv,88*wv]):b.mur?hex(b.mur):b.era&&!church&&!indus&&b.nat!==2&&(b.wm!==4||st)?rgb(WALLE[b.era][hsh%4]):church||b.nat===2?rgb([194,188,176]):indus?rgb(METC[hsh%METC.length]):rgb((WALLC[b.wm]||WALLC[0])[hsh%(WALLC[b.wm]||WALLC[0]).length]);
 const roofC=b.lz&&b.lz[3]?rgb([b.lz[1]>>16,b.lz[1]>>8&255,b.lz[1]&255]):hex(church?'#59616d':b.nat===4?'#6fae98':(ROOFC[b.rm]||(hsh%100<74?ROOFC[2]:ROOFC[1]))[hsh%3%(ROOFC[b.rm]||ROOFC[2]).length]);
 const rows=Math.max(1,Math.min(b.fl||99,Math.round(b.h/2.6)||1,b.fl?99:Math.round(b.h/3)||1)),fh=b.h/rows;
 // côtés : normale vers l'extérieur, libre ou mitoyen, tourné vers une rue
 const S=[];let long=null;for(let k=0;k<n;k++){const j=(k+1)%n,ax=p[k*2],ay=p[k*2+1],bx=p[j*2],by=p[j*2+1],L=hyp(bx-ax,by-ay);if(L<.05)continue;const nx=b.s*(by-ay)/L,ny=-b.s*(bx-ax)/L,mx=(ax+bx)/2,my=(ay+by)/2;
  const s={ax,ay,bx,by,L,nx,ny,mx,my,gz:Math.max(zs[k],zs[j]),free:g(mx+nx*1.3,my+ny*1.3)!==BLD,face:false};if(s.free)for(let d=3;d<=15;d+=3){const v=g(mx+nx*d,my+ny*d);if(v===BLD)break;if(v===ROAD){s.face=true;break}}S.push(s);if(s.free&&(!long||L>long.L))long=s}
 const com=((b.fla&1)||b.sh)&&!mode&&!b.plein&&!church&&b.nat!==2&&b.h>=3&&long;
 // grande surface connue : un long mur masqué en son milieu par une annexe reste une façade sur rue
 if(com&&b.area>650&&(b.sh||[]).some(q=>q.big))for(const s of S)if(!s.face&&s.L>20){let r0=-1,bl=0;for(let i=1;i<=20;i++){const t=i/20,x=s.ax+(s.bx-s.ax)*t,y=s.ay+(s.by-s.ay)*t;let v=0;if(i<20)for(let d=1.3;d<=22&&v!==BLD&&v!==ROAD;d+=2.7)v=g(x+s.nx*d,y+s.ny*d);if(v===ROAD){if(r0<0)r0=i}else if(r0>0){if(i-r0>bl){bl=i-r0;s.sc=(r0+i-1)/40}r0=-1}}if(bl>1)s.face=s.free=true}
 if((com||indus||annex)&&long&&!S.some(s=>s.face&&s.L>3))long.face=true;
 // panneau posé sur un mur : u0..u1 en mètres le long du côté, vu de l'extérieur de gauche à droite
 const panel=(A,s,u0,u1,z0,z1,off,col,uv)=>{const flip=b.s>0;const q=u=>{const t=(flip?s.L-u:u)/s.L;return[s.ax+(s.bx-s.ax)*t+s.nx*off,s.ay+(s.by-s.ay)*t+s.ny*off]};const a=q(u0),c=q(u1);quad(A,[a[0],z0,a[1]],[c[0],z0,c[1]],[c[0],z1,c[1]],[a[0],z1,a[1]],col,uv)};
 const wall=(A,s,z0,z1,col,uv)=>{if(z1-z0>.02)quad(A,[s.ax,z0,s.ay],[s.bx,z0,s.by],[s.bx,z1,s.by],[s.ax,z1,s.ay],col,uv)};
 const facU=(n,m)=>{const k=Math.min(60,n);return[(m+2)*64+(hsh*7+n*3)%(64-k),k]},facC=st===4?[wv,wv,wv]:wallC;
 const windows=(s,z0,z1,r,v0)=>{if(s.L<1.7||st&&!s.free)return wall(G.p,s,z0,z1,wallC);if(st){const[u,n]=facU(Math.max(1,Math.round(s.L/FBW[st])),st);return wall(G.w,s,z0,z1,facC,[u,v0,u+n,v0,u+n,r,u,r])}const nb=Math.max(1,Math.round(s.L/3.2));wall(G.w,s,z0,z1,wallC,[0,v0,nb,v0,nb,r,0,r])};
 const sign=(s,u0,u1,z0,z1,off,k)=>{const[a,c,d,e]=sgUV(k);panel(G.e,s,u0,u1,z0,z1,off,[1,1,1],[a,c,d,c,d,e,a,e])};
 const dark=wallC.map(v=>v*.8),fam=com&&(b.sh||[]).find(q=>q.big),big=com&&b.area>650&&b.h<=13&&(fam||!b.sh&&dense(b.cx,b.cy)<12);const sgB=[];
 // devantures : au plus 6 côtés sur rue, découpés en travées de 7,5 m environ
 let bg=null;if(big){if(fam)bg=[fam.big,fam.bn];else{let i=(Math.round(b.cx/60)*5+Math.round(b.cy/60)*11)%FBIG.length;for(let t=0;t<FBIG.length&&(SHN.get(FBIG[i][1])||[]).some(q=>hyp(q[0]-b.cx,q[1]-b.cy)<900);t++)i=(i+1)%FBIG.length;bg=FBIG[i]}}
 const F=com?S.filter(s=>s.face&&s.L>3&&E-s.gz>2.9).slice(0,6):[];const Fm=F.reduce((m,s)=>!m||s.L>m.L?s:m,null);for(const s of F)s.nu=Math.max(1,Math.round(s.L/7.5));
 if(F.length&&!big)shopPlan(b,F).forEach((G,i)=>{F[i].pl=G});
 for(const s of S){
  if(s.nu&&(big||(b.fla&1)||s.pl.some(q=>q[2]))){const nu=s.nu,uw=s.L/nu,pt=(u,o)=>{const t=(b.s>0?s.L-u:u)/s.L;return[s.ax+(s.bx-s.ax)*t+s.nx*o,s.ay+(s.by-s.ay)*t+s.ny*o]},at=u=>{const q=pt(u,.6);return hG(q[0],q[1])},Y0=[];for(let k=0;k<nu;k++)Y0.push(Math.min(E-2.6,Math.max(at(k*uw+.1),at((k+.5)*uw),at((k+1)*uw-.1))));
   const hs=Math.min(3.6,E-Math.max(...Y0)),ys=Math.max(...Y0)+hs;wall(G.p,s,base,ys,dark);
   for(const[k0,k1,o]of s.pl||[[0,nu-1,null]]){const ct=big?null:o&&CATS[o.c],wk=big?BIGC[bg[0]][0]:ct?ct[0]:31,ac=o&&!big?AWNK(o.n):[.8,.8,.8],tint=big||!o?[1,1,1]:ac.map(v=>.88+v*.12),nb=Math.max(1,Math.round(uw/3.8)),[a,c,d,e]=wkUV(wk);
    for(let k=k0;k<=k1;k++){const y0=Y0[k];for(let j=0;j<nb;j++)panel(G.s,s,(k+j/nb)*uw,(k+(j+1)/nb)*uw,y0,y0+hs,.04,tint,[a,c,d,c,d,e,a,e]);
     if(ct&&ct[1]&&uw>3.5){const z1=y0+hs*.76,p=pt(k*uw+(k===k0?.35:0),0),q=pt((k+1)*uw-(k===k1?.35:0),0),n=1.05;
      quad(G.p,[p[0]+s.nx*n,z1-.42,p[1]+s.ny*n],[q[0]+s.nx*n,z1-.42,q[1]+s.ny*n],[q[0]+s.nx*.03,z1,q[1]+s.ny*.03],[p[0]+s.nx*.03,z1,p[1]+s.ny*.03],ac);quad(G.p,[p[0]+s.nx*n,z1-.64,p[1]+s.ny*n],[q[0]+s.nx*n,z1-.64,q[1]+s.ny*n],[q[0]+s.nx*n,z1-.42,q[1]+s.ny*n],[p[0]+s.nx*n,z1-.42,p[1]+s.ny*n],ac)}}
    if(!ct)continue;const w=(k1-k0+1)*uw,sw=Math.min(w*.88,5.2),sh=Math.min(sw*.196,.95),u=(k0+k1+1)/2*uw,zc=Math.max(...Y0.slice(k0,k1+1))+hs*.885;sign(s,u-sw/2,u+sw/2,zc-sh/2,zc+sh/2,.1,o.n);
    // enseigne en drapeau : croix verte des pharmacies, carotte rouge des tabacs
    if((o.c==='pharma'||o.c==='tabac')&&w>3){const zf=zc+(E-zc>1.5?.95:0),q0=pt(k0*uw+.3,.16),fl=(u0,u1,z0,z1,cc)=>{const X=d=>[q0[0]+s.nx*d,q0[1]+s.ny*d],m=X(u0),v=X(u1);quad(G.p,[m[0],z0,m[1]],[v[0],z0,v[1]],[v[0],z1,v[1]],[m[0],z1,m[1]],cc)};
     if(o.c==='pharma'){const gr=[.05,.72,.30];fl(.28,.56,zf-.42,zf+.42,gr);fl(0,.28,zf-.14,zf+.14,gr);fl(.56,.84,zf-.14,zf+.14,gr)}else{const X=d=>[q0[0]+s.nx*d,q0[1]+s.ny*d],m=X(.05),t=X(.3),v=X(.55),rd=[.82,.10,.10];quad(G.p,[t[0],zf-.55,t[1]],[v[0],zf,v[1]],[t[0],zf+.55,t[1]],[m[0],zf,m[1]],rd)}}}
   const up=E-ys;if(up>2.2&&(!big||b.h>9)){const r=Math.max(1,Math.round(up/3));windows(s,ys,E,r,0)}else wall(indus||big?G.i:G.p,s,ys,E,wallC);
   if(big&&(s.L>8||s===Fm)&&sgB.every(q=>hyp(q[0]-s.mx,q[1]-s.my)>70||q[2]*s.nx+q[3]*s.ny<.3)){sgB.push([s.mx,s.my,s.nx,s.ny]);const flat=up>2.2&&b.h>9,sw=flat?Math.min(s.L*.8,4.9):Math.min(s.L*.7,15),sh=sw*.2,z0=flat?ys-hs*.115-sh/2:up>sh+.5?ys+(up-sh)/2:E-.35;// des logements au-dessus : l'enseigne reste sur le bandeau
   {const u=clamp(s.sc===undefined?s.L/2:(b.s>0?1-s.sc:s.sc)*s.L,sw/2,s.L-sw/2);sign(s,u-sw/2,u+sw/2,z0,z0+sh,.16,bg[1])}}
   continue}
  if(church){wall(G.p,s,base,E,wallC);if(s.free&&b.h>4.5&&s.L>3.5&&!b.plein){const nb=Math.max(1,Math.round(s.L/5)),w=s.L/nb,z0=gav+b.h*.3,z1=gav+b.h*.72,gc=[.17,.21,.32];for(let k=0;k<nb;k++){const c=(k+.5)*w;panel(G.p,s,c-.62,c+.62,z0-.12,z1,.05,[.86,.83,.76]);panel(G.p,s,c-.45,c+.45,z0,z1,.09,gc);
     const t=(b.s>0?s.L-c:c)/s.L,X=s.ax+(s.bx-s.ax)*t+s.nx*.09,Y=s.ay+(s.by-s.ay)*t+s.ny*.09,tx=(s.bx-s.ax)/s.L*.45,ty=(s.by-s.ay)/s.L*.45;tri(G.p,[X-tx,z1,Y-ty],[X+tx,z1,Y+ty],[X,z1+.8,Y],gc)}}continue}
  if(b.plein){wall(G.p,s,base,E,wallC);continue}
  if(indus){wall(G.p,s,base,gav+.5,rgb([168,166,160]));wall(G.i,s,gav+.5,E,wallC);if(!s.free)continue;
   if(b.h>4.2&&s.L>6){const nb=Math.max(1,Math.round(s.L/6)),w=s.L/nb;for(let k=0;k<nb;k++)panel(G.p,s,k*w+.7,(k+1)*w-.7,E-1.5,E-.6,.05,[.25,.33,.42])}
   if(s.face&&s.L>6){const nb=Math.max(1,Math.floor(s.L/11)),w=s.L/nb,h=Math.min(3.8,b.h*.62),dc=hex(DOORC[hsh%DOORC.length]);for(let k=0;k<nb;k++){const c=(k+.5)*w;panel(G.p,s,c-1.95,c+1.95,s.gz,s.gz+h+.2,.05,[.2,.22,.25]);panel(G.i,s,c-1.75,c+1.75,s.gz,s.gz+h,.08,dc)}}continue}
  if(annex){wall(G.p,s,base,E,wallC);if(s.face&&s.L>2.6&&E-s.gz>1.7){const w=Math.min(2.5,s.L-.5),h=Math.min(2.1,(E-s.gz)*.86),c=s.L/2;panel(G.p,s,c-w/2-.12,c+w/2+.12,s.gz,s.gz+h+.1,.04,dark);panel(G.i,s,c-w/2,c+w/2,s.gz,s.gz+h,.07,hex(DOORC[hsh%DOORC.length]))}else if(s.free&&s.L>3)panel(G.p,s,s.L/2-.45,s.L/2+.45,gav+b.h*.42,gav+b.h*.72,.05,[.24,.3,.38]);continue}
  const yp=gav+Math.min(.6,fh*.2);wall(G.p,s,base,yp,dark);windows(s,yp,E,rows,(yp-gav)/fh)}
 if(st){const T=S.filter(s=>s.free&&s.L>2.2&&E-s.gz>2.5),dr=T.filter(s=>s.face&&!s.nu).sort((a,c)=>c.L-a.L)[0],pq=(s,u,o)=>{const t=(b.s>0?s.L-u:u)/s.L;return[s.ax+(s.bx-s.ax)*t+s.nx*o,s.ay+(s.by-s.ay)*t+s.ny*o]};
  if(dr){const n=Math.max(1,Math.round(dr.L/FBW[st])),w=dr.L/n,k=hsh%n,q=pq(dr,(k+.5)*w,.5),z=Math.min(Math.max(hG(q[0],q[1]),gav-1),E-2.4),h=Math.min(fh,3.2,E-z),u=(st+18)*64;panel(G.w,dr,k*w,(k+1)*w,z-.05,z+h,.045,facC,[u,.002,u+1,.002,u+1,.998,u,.998])}
  // corniche des immeubles anciens
  if((st===3||st===4||st===11)&&E-gav>5)for(const s of T)if(s.face){const a=pq(s,0,.03),c=pq(s,s.L,.03),d=pq(s,0,.34),e=pq(s,s.L,.34),cc=rgb([222,213,196]),lo=cc.map(v=>v*.72);quad(G.p,[a[0],E-.55,a[1]],[c[0],E-.55,c[1]],[e[0],E-.22,e[1]],[d[0],E-.22,d[1]],lo);quad(G.p,[d[0],E-.22,d[1]],[e[0],E-.22,e[1]],[e[0],E+.06,e[1]],[d[0],E+.06,d[1]],cc);quad(G.p,[d[0],E+.06,d[1]],[e[0],E+.06,e[1]],[c[0],E+.10,c[1]],[a[0],E+.10,a[1]],cc)}
  // balcons filants des immeubles d'après 1945
  if((st===6||st===8||st===9)&&rows>=4&&hsh%5<3)for(const s of T)if(s.L>9&&s.L<90&&(s.face||s===long)){const u0=s.L*.12,u1=s.L*.88,a=pq(s,u0,0),c=pq(s,u1,0),d=pq(s,u0,1.05),e=pq(s,u1,1.05),rc=st===9?[.60,.63,.65]:st===8?[.90,.85,.76]:[.80,.82,.82];
   for(let r=1;r<rows;r++){const z=gav+r*fh,z1=z+.95;if(z1>E-.5)break;quad(G.p,[a[0],z-.16,a[1]],[c[0],z-.16,c[1]],[e[0],z-.16,e[1]],[d[0],z-.16,d[1]],[.6,.6,.58]);quad(G.p,[a[0],z,a[1]],[c[0],z,c[1]],[e[0],z,e[1]],[d[0],z,d[1]],[.66,.65,.62]);quad(G.p,[d[0],z-.16,d[1]],[e[0],z-.16,e[1]],[e[0],z1,e[1]],[d[0],z1,d[1]],rc);for(const[m,v]of[[a,d],[c,e]])quad(G.p,[m[0],z-.16,m[1]],[v[0],z-.16,v[1]],[v[0],z1,v[1]],[m[0],z1,m[1]],rc)}}}
 if(mode==='murs'){roofFlat(G,b,E,roofC);return}
 if(b.lz&&b.lz[3]){if(b.lz[2]&&b.lz[3].length===1&&!annex)for(const s of S)wall(G.p,s,E,E+.5,wallC);roofReal(G,b,E,roofC,wallC);return}
 let R=b.rh>=0?b.rh:church?8:b.nat===3?1.2:b.h>=6||!annex&&b.area<260?2.4:.4;if(big)R=.4;R=Math.min(R,Math.max(1,.55*Math.sqrt(b.area)));
 if(R<1){ // toit plat avec acrotère et édicules
  for(const s of S)wall(G.p,s,E,E+(annex?.2:.7),wallC);
  roofFlat(G,b,E,hex(hsh%2?'#9a9c97':'#888b88'));if(b.area>160){const c=lerpPt(b,.3,hsh);box(G.i,c[0],c[1],b.ang,2.5+hsh%3,2.2,E,E+2.3,hex('#b4b6b1'))}return}
 if(n===4&&convex(p))roofQuad(G,b,E,R,roofC,wallC,hsh);else roofFrustum(G,b,E,R,roofC);
 // cheminées
 if(b.area>45&&b.nat===0&&!annex){const nc=1+hsh%3;for(let k=0;k<nc;k++){const c=lerpPt(b,.35+.1*k,hsh+k*7);box(G.p,c[0],c[1],b.ang,.8,.7,E,E+R+1.1,hex(hsh%2?'#9c7c68':'#cfc6b8'))}}}
