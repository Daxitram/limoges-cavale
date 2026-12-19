// ---------- CARROSSERIES ARRONDIES ----------
// Coque = section en superellipse qui glisse de l'arrière à l'avant ; vitres, toit, montants, feux et joints sont des morceaux de la même surface, décalés de quelques millimètres.
// top : ligne de capot [fraction de L, hauteur] ; cab : [bas de lunette, début du toit, fin du toit, bas du pare-brise] en fractions de L ; H : hauteur ; wx : essieux
const SHP={
 mini:{top:[[-.5,.9],[-.2,.95],[.2,.92],[.5,.74]],H:1.5,cab:[-.465,-.38,.03,.33],wx:.335,wr:.31,p:5,quarter:-.3},
 city:{top:[[-.5,.88],[-.2,.92],[.2,.88],[.5,.7]],H:1.46,cab:[-.465,-.33,.02,.27],wx:.315,p:6,quarter:-.28},
 berline:{top:[[-.5,.92],[-.3,.95],[0,.92],[.2,.87],[.5,.7]],H:1.44,cab:[-.37,-.19,.03,.25],wx:.305,p:6.5,quarter:-.2},
 brk:{top:[[-.5,.9],[-.2,.93],[.2,.88],[.5,.7]],H:1.47,cab:[-.475,-.41,.04,.26],wx:.3,p:7,quarter:-.36,bar:1},
 suv:{top:[[-.5,1.06],[-.2,1.1],[.2,1.06],[.5,.9]],H:1.72,cab:[-.47,-.37,.04,.26],wx:.305,wr:.39,bot:.32,yc:.68,p:7,quarter:-.3,bar:1,clad:1},
 pickup:{top:[[-.5,1.1],[-.08,1.1],[.2,1.08],[.5,.95]],H:1.8,cab:[-.14,-.08,.1,.26],wx:.315,wr:.42,bot:.36,yc:.72,p:10,n:5,clad:1,bed:1},
 cabrio:{top:[[-.5,.84],[-.2,.88],[.15,.84],[.5,.66]],H:1.3,cab:[-.3,-.1,.02,.2],wx:.31,wr:.34,p:5,open:1},
 sport:{top:[[-.5,.86],[-.3,.88],[0,.83],[.3,.8],[.5,.62]],H:1.27,cab:[-.43,-.14,.0,.22],wx:.31,wr:.35,bot:.18,p:5,fen:.08,quarter:-.17,spoil:.9},
 gt:{top:[[-.5,.84],[-.32,.9],[-.1,.83],[.3,.81],[.5,.62]],H:1.25,cab:[-.42,-.2,-.08,.12],wx:.31,wr:.37,bot:.17,p:5,fen:.09,quarter:-.2},
 super1:{top:[[-.5,.82],[-.32,.88],[-.1,.76],[.3,.73],[.5,.5]],H:1.15,cab:[-.36,-.1,.04,.3],wx:.3,wr:.36,bot:.13,yc:.44,p:5,fen:.16,quarter:-.12,mid:1,wing:.98},
 super2:{top:[[-.5,.8],[-.3,.9],[-.05,.75],[.3,.72],[.5,.47]],H:1.12,cab:[-.31,-.08,.05,.31],wx:.305,wr:.37,bot:.12,yc:.42,p:4.2,fen:.18,quarter:-.1,mid:1},
 hyper:{top:[[-.5,.78],[-.32,.9],[-.05,.73],[.3,.71],[.5,.43]],H:1.09,cab:[-.31,-.05,.07,.33],wx:.31,wr:.38,bot:.11,yc:.4,p:3.8,fen:.2,quarter:-.08,mid:1,wing:1.12},
 van:{top:[[-.5,2.02],[.14,2.06],[.24,1.95],[.41,1.2],[.5,.98]],wx:.31,wr:.36,bot:.3,yc:.7,p:14,n:5.5,q:3,box:1},
 bus:{top:[[-.5,2.98],[.5,2.98]],wx:.3,wr:.5,bot:.34,yc:1.5,p:34,n:7,q:3.2}};
// les modèles d'origine, anguleux, gardent leur nom ; leur version ronde porte un r (cityr, vanr…)
for(const k of['city','sport','van','bus']){SHP[k+'r']=SHP[k];delete SHP[k]}SHP.taxir=SHP.policer=SHP.berline;SHP.ambulancer=SHP.vanr;
const AR=1.14,D2R=Math.PI/180;
function roundGeo(key,hi){const type=VR[key]||key,t=TY[key],S=SHP[key],L=t.L,w=t.Wd,T=acc(),pa=[],gl=[],wr=S.wr||.33;
 const wx=type==='bus'?[-L/2+2.8,L/2-2.5]:[-L*S.wx,L*S.wx],bot=S.bot||.22,yc=S.yc||.5,n=S.n||3.4,p=S.p,q=S.q||2.4;
 const dk=hex('#2b2d31'),bk=hex('#131417'),hl=hex('#f6f2df'),tl=hex('#c3141b'),pl=hex('#f1f1ee'),cr=hex('#c4c8cc');
 const ss=x=>x*x*(3-2*x),line=(A,x)=>{if(x<=A[0][0])return A[0][1];for(let i=1;i<A.length;i++)if(x<=A[i][0]){const a=A[i-1],b=A[i];return a[1]+(b[1]-a[1])*ss((x-a[0])/(b[0]-a[0]))}return A[A.length-1][1]};
 const end=(x,P,Q)=>Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(2*x/L)),P)),1/Q);
 const sec=x=>{const f=end(x,p,q),f2=end(x,p*1.5,q),tp=line(S.top,x/L),yt=yc+(tp-yc)*f2,yb=yc-(yc-bot)*f2;return[w/2*f,(yt+yb)/2,(yt-yb)/2]};
 const pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
 // surface de la coque : angle a de -70° (bas de caisse) à 90° (milieu du capot)
 const B=(x,a)=>{const[h,ym,hh]=sec(x),c=Math.max(0,Math.cos(a*D2R)),s=Math.sin(a*D2R);let y=ym+hh*pw(s,2/n),z=h*pw(c,2/n);if(S.fen&&s>0){let k=0;for(const X of wx)k+=Math.exp(-(((x-X)/.5)**2));y+=S.fen*k*(4*s*s*c*c)*(h/(w/2))}if(S.box&&y>1)z*=1-(y-1)*.09;return[x,y,z]};
 const angY=(x,y)=>{const[,ym,hh]=sec(x);return Math.asin(clamp(pw((y-ym)/(hh||1),n/2),-1,1))/D2R};
 const C=S.cab&&S.cab.map(v=>v*L),belt=x=>sec(x)[1]+sec(x)[2]-.07;
 const roofY=x=>{const[a,b,c,d]=C,k=x<b?Math.sin(Math.max(0,(x-a)/(b-a))*Math.PI/2):x>c?Math.sin(Math.max(0,(d-x)/(d-c))*Math.PI/2):1,cw=1-((x-(b+c)/2)/(d-a))**2*.1;return belt(x)+(S.H*cw-belt(x))*Math.pow(k,x<b&&!S.quarter?.8:1)};
 // habitacle : angle a de 0° (bas des vitres) à 90° (milieu du toit)
 const G=(x,a)=>{const c=Math.max(0,Math.cos(a*D2R)),s=Math.max(0,Math.sin(a*D2R)),y0=belt(x),e=clamp((x-(C[0]+C[3])/2)/((C[3]-C[0])/2),-1,1);return[x,y0+(roofY(x)-y0)*Math.pow(s,.8),sec(x)[0]*.86*(1-.06*e**4)*Math.pow(c,.72)]};
 // morceau de surface F, des deux côtés ; off : décalage vers l'extérieur ; col : couleur (garniture) ou rien (peinture, vitre)
 const skin=(F,xs,as,off,out,col,arch)=>{const V=[],N=[],m=as.length;
  for(const x of xs)as.forEach((a0,j)=>{const a=typeof a0==='function'?a0(x):a0,v=F(x,a),ex=.004*L,xa=Math.max(-L/2,x-ex),xb=Math.min(L/2,x+ex),u1=F(xa,a),u2=F(xb,a),v1=F(x,a-1),v2=F(x,Math.min(90,a+1));
   const ax=u2[0]-u1[0],ay=u2[1]-u1[1],az=u2[2]-u1[2],bx=v2[0]-v1[0],by=v2[1]-v1[1],bz=v2[2]-v1[2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const l=Math.hypot(nx,ny,nz);
   if(Math.abs(x)>L*.4999||l<1e-9){nx=Math.sign(x);ny=0;nz=0}else{nx/=l;ny/=l;nz/=l}if(a>=89.9)nz=0;if(nz*Math.cos(a*D2R)+ny*Math.sin(a*D2R)+nx*Math.sign(x)*Math.abs(2*x/L)**8<0){nx=-nx;ny=-ny;nz=-nz}
   if(arch&&v[2]>w/2-.36&&a<45)for(const X of wx){const R=wr*AR,d=x-X;if(Math.abs(d)<R)v[1]=Math.max(v[1],wr+Math.sqrt(R*R-d*d))}
   V.push([v[0]+nx*off,v[1]+ny*off,v[2]+nz*off]);N.push([nx,ny,nz])});
  const P=[],Q=[];const put=(i,s)=>{const v=V[i],k=N[i];P.push(v[0],v[1],v[2]*s);Q.push(k[0],k[1],k[2]*s)};
  const T3=(a,b,c)=>{const A=V[a],Bv=V[b],Cv=V[c],ux=Bv[0]-A[0],uy=Bv[1]-A[1],uz=Bv[2]-A[2],vx=Cv[0]-A[0],vy=Cv[1]-A[1],vz=Cv[2]-A[2],X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;if(X*X+Y*Y+Z*Z<1e-14)return;const M=N[a],k=N[b],o=N[c],f=X*(M[0]+k[0]+o[0])+Y*(M[1]+k[1]+o[1])+Z*(M[2]+k[2]+o[2])<0;if(f)[b,c]=[c,b];put(a,1);put(b,1);put(c,1);put(a,-1);put(c,-1);put(b,-1)};
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;T3(a,b,b+1);T3(a,b+1,a+1)}
  if(col){for(const v of P)T.p.push(v);for(const v of Q)T.n.push(v);for(let i=0;i<P.length/3;i++)T.c.push(...col)}else{const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));out.push(ge)}};
 const lin=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),K=(a,b)=>hi?a:b;
 const ball=(x,y,z,a,b,c)=>{const ge=new THREE.SphereGeometry(1,K(12,7),K(8,5));ge.scale(a,b,c);for(let i=0,N=ge.attributes.normal,P=ge.attributes.position;i<N.count;i++){const u=P.getX(i)/a/a,v=P.getY(i)/b/b,r=P.getZ(i)/c/c,l=Math.hypot(u,v,r)||1;N.setXYZ(i,u/l,v/l,r/l)}ge.translate(x,y,z);return ge};
 const ballT=(x,y,z,a,b,c,col)=>{const g2=ball(x,y,z,a,b,c).toNonIndexed(),P=g2.attributes.position.array,N=g2.attributes.normal.array;for(const v of P)T.p.push(v);for(const v of N)T.n.push(v);for(let i=0;i<P.length/3;i++)T.c.push(...col)};
 // coque
 {const X=new Set(),k=K(30,13);for(let i=0;i<=k;i++)X.add(+(L/2*Math.sin(Math.PI*(i/k-.5))).toFixed(3));if(p>12)for(const s of[-1,1])for(const f of[.955,.975,.99,.997])X.add(+(s*f*L/2).toFixed(3));const r=wr*AR;for(const c of wx)for(let i=0;i<=K(14,6);i++)X.add(+(c-Math.cos(i/K(14,6)*Math.PI)*r).toFixed(3));
  const xs=[...X].sort((a,b)=>a-b).filter((v,i,A)=>!i||v-A[i-1]>.012);xs[xs.length-1]=L/2;skin(B,xs,K([-90,-72,-58,-42,-28,-16,-7,0,7,16,28,40,50,60,70,80,90],[-90,-68,-45,-22,-6,8,28,48,66,90]),0,pa,null,true)}
 cub(T,0,0,0,L*.86,w-.62,bot*.85,yc,bk);for(const X of wx)cub(T,X,0,0,wr*2.5,w-.66,bot,Math.min(wr*2.15,...[-1,0,1].map(k=>{const q=sec(X+k*wr*1.25);return q[1]+q[2]*.74})),bk);
 const front=.5*L,sideY=(x0,x1,y0,y1,col,out,k=1,off=.006)=>skin(B,lin(x0,x1,k),lin(0,1,K(6,3)).map(q=>x=>angY(x,y0+(y1-y0)*q)),off+K(0,.008),out,col);
 if(C&&!S.open){const A=K([0,12,25,38,50,62,76,90],[0,22,45,66,90]),X=[...lin(C[0],C[1],K(8,4)),...lin(C[1],C[2],K(5,2)).slice(1),...lin(C[2],C[3],K(8,4)).slice(1)];skin(G,X,A,0,gl);
  // toit, montants, custode
  const cut2=(a,b)=>[a,...X.filter(x=>x>a+.02&&x<b-.02),b],rf=cut2(C[1]-.04*L*(S.quarter<-.28?.3:1),C[2]+.015*L),oq=K(.01,.022);skin(G,rf,K([46,50,62,76,90],[45,66,90]),K(.012,.024),pa);skin(G,X,K([38,44,50],[36,45,50]),oq,pa);
  if(S.quarter)skin(G,cut2(C[0],S.quarter*L),K([0,12,25,38,42],[0,22,45]),oq,pa);const bx=S.mid||S.bed?null:(C[1]+C[2])/2+(C[2]-C[1])*(type==='sport'||type==='gt'?-.2:.08);if(bx!==null)skin(G,[bx-.045,bx+.045],K([0,12,25,38],[0,22,38]),oq,null,bk);
  if(S.bar){const v=G((C[1]+C[2])/2,55);for(const s of[-1,1])cub(T,v[0],s*v[2],0,(C[2]-C[1])*.8,.045,v[1],v[1]+.07,cr)}
  if(S.mid){for(let i=0;i<4;i++)skin(G,lin(C[0]+(C[1]-C[0])*(.25+i*.16),C[0]+(C[1]-C[0])*(.32+i*.16),1),[62,76,90],.03,null,bk)}}
 if(S.open){// habitacle ouvert : pare-brise, sièges, arceaux
  skin(G,lin(C[2]+.02*L,C[3],K(6,3)),[0,20,40,60,76,90],0,gl);skin(G,[C[2],C[2]+.025*L],K([0,20,40,60,76,90],[0,40,90]),.004,pa);const y=sec(0)[1]+sec(0)[2];cub(T,(C[0]+C[2])/2+.12,0,0,C[2]-C[0]+.3,w*.74,y-.3,y+.012,bk);
  const st=hex('#8a4b2a');for(const s of[-1,1]){ballT(-.1*L,y+.1,s*w*.19,.1,.3,.22,st);ballT(-.105*L,y+.4,s*w*.19,.07,.1,.12,st);ballT(.0,y-.02,s*w*.19,.3,.07,.22,st)}ballT(.1*L,y+.05,-w*.19,.05,.17,.17,dk)}
 if(type==='bus'){for(let i=0;i<6;i++){const u=L*.89/6,x=-L*.445+i*u;sideY(x+.06,x+u-.06,1.45,2.6,null,gl,1,.014)};
  gl.push(exGeo([[L/2-.3,1.02],[L/2+.02,1.02],[L/2+.02,2.6],[L/2-.3,2.6]],w*.84,.04),exGeo([[-L/2-.02,1.6],[-L/2+.3,1.6],[-L/2+.3,2.5],[-L/2-.02,2.5]],w*.8,.04));sideY(-L/2+.4,L/2-.4,.52,.74,dk,null,K(8,4));cub(T,L/2,0,0,.08,w*.6,2.66,2.86,bk);cub(T,L/2+.03,0,0,.04,w*.5,2.7,2.82,hex('#ffb52e'));
  for(const s of[-1,1]){ballT(L/2-.03,.78,s*w*.36,.07,.1,.17,hl);ballT(-L/2+.03,.95,s*w*.4,.06,.2,.08,tl);ballT(L/2+.12,2.15,s*(w/2+.1),.08,.24,.1,bk)}}
 else{// feux, calandre, plaques, rétroviseurs, joints de portes
  const mn=S.mid,lx=mn?[.36,.455]:[.425,.482];skin(B,lin(lx[0]*L,lx[1]*L,K(5,2)),mn?K([30,38,46],[30,46]):K([14,18,22,27,31,36,40],[14,27,40]),K(.008,.014),null,hl);if(hi)skin(B,lin((lx[0]-.012)*L,(lx[1]+.006)*L,5),mn?[27,32,38,44,49]:[10,15,20,27,33,39,44],.005,null,bk);
  skin(B,lin(-.49*L,(S.box?-.475:-.44)*L,K(4,2)),S.box?[-8,-4,0,4,8,14,20]:[18,23,28,33,38],.009,null,tl);
  const gy=S.box?.72:yc*.98;ballT(front-.07,gy,0,.085,mn?.06:.085,w*(mn?.17:.21),bk);ballT(front-.13,bot+.1,0,.16,.09,w*.36,dk);ballT(-front+.13,bot+.12,0,.16,.1,w*.37,dk);
  cub(T,front+.03,0,0,.02,.5,gy-.19,gy-.08,pl);cub(T,-front-.02,0,0,.03,.5,yc+.02,yc+.13,pl);
  const mx=S.box?.2*L:C[3]-.075*L,mz=w/2+.05,my=S.box?1.38:belt(mx)+.17;if(S.box)for(const s of[-1,1])ballT(mx,my,s*(w/2+.1),.09,.17,.1,bk);else for(const s of[-1,1]){pa.push(ball(mx,my,s*mz,.09,.075,.115));cub(T,mx,s*(w/2-.06),0,.05,.16,my-.07,my-.03,bk)}
  if(hi){const D=S.box?[.07*L,.215*L]:S.mid||S.open||type==='sport'||type==='gt'?[(S.mid?-.06:-.12)*L,.2*L]:[-.19*L,.02*L,.215*L],tp=S.box?1.85:0;for(const x of D)skin(B,[x-.008,x+.008],(tp?[-50,-42,-28,-16,-7,0,7,16,28,x=>angY(x,tp)]:[-50,-42,-28,-16,-7,0,7,16,28,40,50,62]),.006,null,bk);for(const x of D.slice(0,-1))sideY(x+.07,x+.23,S.box?1.02:belt(x)-.13,S.box?1.06:belt(x)-.095,bk,null)}
  if(S.clad){const r=wr*AR;sideY(wx[0]+r,wx[1]-r,bot+.03,bot+.2,dk,null,3);}
  else if(!S.box)sideY(wx[0]+wr*AR,wx[1]-wr*AR,bot+.02,bot+.08,bk,null,3);
  if(S.fen>.08){skin(B,lin(-.17*L,-.07*L,3),[-12,0,12],.008,null,bk);for(const s of[-1,1])for(const z of[.1,.22])ballT(-front+.03,bot+.2,s*z*w,.08,.05,.05,cr)}
  if(S.spoil)pa.push(exGeo([[-L*.49,S.spoil],[-L*.42,S.spoil-.02],[-L*.42,S.spoil+.02],[-L*.495,S.spoil+.06]],w*.72,.015));
  if(S.wing){pa.push(exGeo([[-L*.5,S.wing],[-L*.425,S.wing-.04],[-L*.425,S.wing],[-L*.5,S.wing+.045]],w*.86,.012));for(const s of[-1,1])cub(T,-L*.45,s*w*.3,0,.14,.04,.72,S.wing-.01,bk)}
  if(S.bed){const y=sec(-.3*L)[1]+sec(-.3*L)[2];cub(T,-.31*L,0,0,.31*L,w*.78,y-.1,y+.012,bk);for(const s of[-1,1])cub(T,-.31*L,s*w*.42,0,.32*L,.07,y-.03,y+.05,dk)}}
 if(S.box){// fourgon : pare-brise, vitres de cabine, portes arrière
  skin(B,lin(.255*L,.395*L,K(6,3)),K([54,62,72,81,90],[54,72,90]),.008,gl);skin(B,lin(.1*L,.245*L,K(6,3)),lin(0,1,K(7,4)).map(q=>x=>angY(x,1.2+q*(Math.min(1.8,sec(x)[1]+sec(x)[2]-.22)-1.2))),K(.012,.025),gl);
  gl.push(exGeo([[-L/2-.012,1.3],[-L/2+.1,1.3],[-L/2+.1,1.75],[-L/2-.012,1.75]],w*.58,.01));cub(T,-L/2-.015,0,0,.02,.02,.5,1.95,bk);
  if(type==='ambulance'){const bl=hex('#1f57c4');sideY(-.46*L,.08*L,1.02,1.22,bl,null,4,.008);sideY(-.2*L-.1,-.2*L+.1,1.35,1.9,bl,null,1,.009);sideY(-.2*L-.36,-.2*L+.36,1.53,1.73,bl,null,1,.01);pa.push(exGeo([[-L/2+.5,1.95],[L*.1,1.95],[L*.05,2.24],[-L/2+.56,2.24]],w-.4,.19));cub(T,-L/2-.03,0,0,.03,.7,1.05,1.2,bl)}}
 if(type==='police')sideY(-.215*L,.215*L,.56,.7,hex('#1d3c8f'),null,K(10,6),.007);if(type==='taxi')cub(T,-.25,0,0,.28,.7,1.45,1.63,hex('#ffe9a0'));
 const R={paint:mergeG(pa),glass:mergeG(gl),trim:accGeo(T),wx,wr};R.paint.userData.keep=R.glass.userData.keep=1;return R}
// personnage assis au volant d'une voiture ouverte : buste, bras sur le volant, tête tournée dans le virage
const SEAT={cabrio:[-.2,.86,-.342]};
function drvMesh(c,gr){const q=SEAT[c.type],d=new THREE.Group();d.position.set(q[0],q[1],q[2]);gr.add(d);const sh=mat(P.col),sk=mat(P.sk),B=(m,sx,sy,sz,x,y,z,par)=>{const e=new THREE.Mesh(BOX,m);e.scale.set(sx,sy,sz);e.position.set(x,y,z);e.castShadow=true;(par||d).add(e);return e};
 const bu=new THREE.Group();bu.rotation.z=.12;d.add(bu);B(mat('#2b3a55'),.42,.12,.34,.2,.06,0);B(sh,.21,.46,.37,0,.2,0,bu);B(mat('#f2c230'),.22,.09,.378,0,.28,0,bu);B(sk,.09,.07,.09,0,.45,0,bu);
 const hd=new THREE.Group();hd.position.set(0,.57,0);hd.scale.setScalar(.86);bu.add(hd);const a=new THREE.Mesh(HEAD,sk);a.castShadow=true;hd.add(a);const h=new THREE.Mesh(HEAD,mat(P.hair));h.scale.set(1.07,.62,1.07);h.position.set(-.02,.07,0);hd.add(h);
 const arms=[];for(const s of[-1,1]){const ar=new THREE.Group();ar.position.set(.02,.36,s*.22);bu.add(ar);B(sh,.46,.1,.1,.22,0,0,ar);B(sk,.09,.09,.09,.48,0,0,ar);ar.rotation.y=s*.16;arms.push(ar)}
 return gr.userData.drv={d,hd,arms,s:0}}
function drvUpd(c,m,dt){if(!SEAT[c.type])return;let v=m.userData.drv;if(c!==P.car){if(v)v.d.visible=false;return}if(!v)v=drvMesh(c,m);v.d.visible=true;const st=dt>0&&v.a!==undefined?clamp(wrap(c.a-v.a)/dt/1.1,-1,1):0;v.a=c.a;v.s+=(st-v.s)*Math.min(1,dt*7);v.hd.rotation.y=-v.s*.35;v.arms.forEach((a,i)=>{a.rotation.z=-.5+(i?-1:1)*v.s*.22})}
