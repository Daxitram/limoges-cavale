// ---------- NIVEAUX : dessus et dessous des ponts, tunnels ----------
// tunH : plancher des tunnels ; tunW : murs, têtes de tunnel et piles (altitude du pied) ; rampS : remblai d'accès des ponts (rien ne passe dessous)
// TCUT : mailles de 2 m du terrain retirées à l'entrée des tunnels
const tunH=new Map(),tunC=new Map(),tunW=new Map(),rampS=new Set(),TCUT=new Set(),TREF=new Set(),LVZ=new Set(),FGW=1<<16;
const lvMark=(x,y)=>LVZ.add((y>>5)*8192+(x>>5)),lvHas=(x,y)=>LVZ.has((y>>5)*8192+(x>>5));
// hauteur du sol sous (x,y) pour quelqu'un qui se trouve à l'altitude zr ; sans zr : le dessus
function hAt(x,y,zr){if(!lvHas(x,y))return hG(x,y);const k=(y|0)*GW+(x|0),t=tunH.get(k);if(t!==undefined&&zr!==undefined&&zr<t+2.6)return t;
 const b=bridgeH.get(k);if(b===undefined)return hG(x,y);const fx=x-.5,fy=y-.5,i=Math.floor(fx),j=Math.floor(fy),tx=fx-i,ty=fy-j;
 const v=(I,J)=>{const q=bridgeH.get(J*GW+I);return q===undefined?b:q};const D=(v(i,j)*(1-tx)+v(i+1,j)*tx)*(1-ty)+(v(i,j+1)*(1-tx)+v(i+1,j+1)*tx)*ty;
 if(zr!==undefined&&D-zr>2.4){const h=hG(x,y);if(D-h>2.8)return h}return D}
// altitude de départ de ce qui vient d'apparaître : celle de la route la plus proche
function z0At(x,y,e){if(!lvHas(x,y))return undefined;if(!(e>=0)){const v=nearestVert(x,y,18)||nearestVert(x,y,75);e=v?v[0]:-1}const l=e>=0?E[e].lv:0;return l>0||rampS.has((y|0)*GW+(x|0))?1e6:l<0?-1e6:hG(x,y)}
function zr(c){if(c.gh0===undefined||c.z===undefined)return z0At(c.x,c.y,c.parked?-1:c.e);if(lvHas(c.x,c.y)){const b=bridgeH.get((c.y|0)*GW+(c.x|0));if(b!==undefined&&b-c.gh0>2.4)return c.z>b-.3?b:c.gh0;if(inTun(c.x,c.y,c.gh0))return c.gh0}return Math.max(c.gh0,c.z-1.5)}
// plafond au-dessus d'une voiture : dessous du tablier ou voûte
function roofAt(x,y,z){if(!lvHas(x,y))return 1e9;const k=(y|0)*GW+(x|0),t=tunH.get(k);if(t!==undefined&&z<t+2.6)return t+2.3;const b=bridgeH.get(k);return b!==undefined&&b-z>2.4?b-2.7:1e9}
const pz=p=>p.z!==undefined?p.z:z0At(p.x,p.y,-1);
const apart=(a,b)=>{const u=a.gh0??a.z,v=b.gh0??b.z;return u!==undefined&&v!==undefined&&Math.abs(u-v)>3};
const inTun=(x,y,z)=>{if(!lvHas(x,y)||z===undefined)return false;const t=tunH.get((y|0)*GW+(x|0));return t!==undefined&&z<t+2.6};
// case solide pour quelqu'un à l'altitude z
function cSol(i,j,z){if(z===undefined||!lvHas(i,j))return solid(g(i,j));const k=j*GW+i,t=tunH.get(k);if(t!==undefined&&z<t+2.6)return false;const w=tunW.get(k);if(w!==undefined&&z<w+3&&z>w-6)return true;
 const b=bridgeH.get(k);if(b!==undefined&&z>b-2.4)return false;return solid(g(i,j))}
// tracé d'un tunnel découpé tous les 2 m : [x, y, dx, dy, plancher, distance]
function tunPath(T){const p=resamp(T[1],2),m=p.length/2,z=T[3],o=[];let L=0;const c=[0];for(let i=1;i<m;i++)c.push(L+=hyp(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]));
 for(let i=0;i<m;i++){const a=Math.max(0,i-1),b=Math.min(m-1,i+1),dx=p[b*2]-p[a*2],dy=p[b*2+1]-p[a*2+1],l=hyp(dx,dy)||1,f=c[i]/L*(z.length-1),q=Math.min(z.length-2,f|0);o.push([p[i*2],p[i*2+1],dx/l,dy/l,(z[q]+(z[q+1]-z[q])*(f-q))/100,c[i]])}return o}
// côté de bâtiment qui passe au-dessus d'un tunnel : altitude où le mur s'arrête
function sideTun(s){if(!lvHas(s.mx,s.my)&&!lvHas(s.ax,s.ay)&&!lvHas(s.bx,s.by))return 0;let t=0;const n=Math.ceil(s.L);for(let i=0;i<=n;i++){const v=tunC.get(((s.ay+(s.by-s.ay)*i/n)|0)*GW+((s.ax+(s.bx-s.ax)*i/n)|0));if(v!==undefined)t=Math.max(t,v)}return t}
const tunHalf=T=>T[0]/2+.5;
// bouches : le terrain n'est pas creusé au-delà, vers l'intérieur
function tunMouths(b){const o=[];for(const T of b.d.tunnels||[]){const p=T[1],n=p.length;for(const[i,j]of[[0,2],[n-2,n-4]]){const dx=p[j]-p[i],dy=p[j+1]-p[i+1],l=hyp(dx,dy)||1;o.push([p[i],p[i+1],dx/l,dy/l])}}return o}
// couloir d'accès d'un tunnel : aucun mur d'un autre tube n'y déborde
function tunLane(b,x,y,me){for(const T of b.d.tunnels||[]){if(T===me)continue;const p=T[1],n=p.length,h=tunHalf(T);for(const[i,j]of[[0,2],[n-2,n-4]]){const dx=p[i]-p[j],dy=p[i+1]-p[j+1],l=hyp(dx,dy)||1,u=x-p[i],v=y-p[i+1],f=(u*dx+v*dy)/l,o=Math.abs(-u*dy+v*dx)/l;if(f>-.6&&f<16&&o<h+.1)return true}}return false}
function tunPrep(b){for(const T of b.d.tunnels||[]){const P=tunPath(T),h=tunHalf(T),H=T[4],n=P.length;
  const lay=(q,f,s0,s1,fn)=>{for(let o=s0;o<=s1;o+=.4)fn(q[0]+q[2]*f-q[3]*o,q[1]+q[3]*f+q[2]*o,q[4])};
  for(let i=0;i<n;i++)for(let f=0;f<(i<n-1?2:.01);f+=.5){const q=P[i];lay(q,f,-h,h,(x,y,z)=>{const k=(y|0)*GW+(x|0);tunH.set(k,z);tunC.set(k,z+H+.1);lvMark(x,y)});for(const s of[-1,1])lay(q,f,s>0?h+.2:-h-1.6,s>0?h+1.6:-h-.2,(x,y,z)=>{const k=(y|0)*GW+(x|0);if(!tunH.has(k)&&!tunLane(b,x,y,T))tunW.set(k,z);lvMark(x,y)})}
  if(!T[7])for(const[q,f]of[[P[0],.3],[P[n-1],-.3]])for(const s of[-1,1])lay(q,f,s>0?h+.2:-h-5,s>0?h+5:-h-.2,(x,y,z)=>{const k=(y|0)*GW+(x|0);if(!tunH.has(k)&&!tunLane(b,x,y,T))tunW.set(k,z);lvMark(x,y)});
  // raccord : les derniers mètres avant l'entrée sont au niveau du plancher
  for(const[q,s]of[[P[0],-1],[P[n-1],1]])for(let f=0;f<=4;f+=.5)lay(q,s*f,-h,h,(x,y,z)=>{tunH.set((y|0)*GW+(x|0),z);lvMark(x,y)});
  const cut=(x,y,z)=>{const i=x/FS|0,j=y/FS|0,X=i*FS,Y=j*FS;if(T[7]&&b.d.dalle&&inPoly(X+1,Y+1,b.d.dalle[0])&&dalEdge(b.d.dalle[0],X+1,Y+1)>=4.4)return;if(X<b.x0||Y<b.y0||X>=b.x0+BS||Y>=b.y0+BS)return;if(Math.min(hG(X,Y),hG(X+FS,Y),hG(X,Y+FS),hG(X+FS,Y+FS))<z+H+.2)TCUT.add(j*FGW+i)};
  for(const q of P)for(const f of[0,1]){lay(q,f,-h-3,h+3,(x,y)=>TREF.add((y/8|0)*FGW+(x/8|0)));lay(q,f,-h-.3,h+.3,cut)}
  const hump=(x,y,z)=>{const X=(x/FS|0)*FS,Y=(y/FS|0)*FS;if(Math.max(hG(X,Y),hG(X+FS,Y),hG(X,Y+FS),hG(X+FS,Y+FS))>z+.25)cut(x,y,z)};for(const[q,s]of[[P[0],-1],[P[n-1],1]])for(let f=0;f<=3;f+=.5)lay(q,s*f,-h-.3,h+.3,hump)}}
function buildTunnels(b,add){for(const T of b.d.tunnels||[]){const own=q=>q[0]>=b.x0&&q[0]<b.x0+BS&&q[1]>=b.y0&&q[1]<b.y0+BS,rail=T[6];const P=tunPath(T),h=tunHalf(T),H=T[4],n=P.length,A=acc(),S=acc();
  const at=(q,o,z,f=0)=>[q[0]+q[2]*f-q[3]*o,q[4]+z,q[1]+q[3]*f+q[2]*o];
  const asph=[.23,.24,.26],kerb=[.5,.5,.48],pan=[.74,.73,.67],band=[.80,.55,.22],up=[.36,.36,.36],ceil=[.25,.25,.26],lamp=[1,.93,.74],wh=[.85,.85,.82],stone=[.70,.66,.58],dark=[.5,.47,.42],soil=[.45,.50,.34];
  for(let i=0;i<n-1;i++){if(!own(P[i]))continue;const a=P[i],c=P[i+1],s=(o0,z0,o1,z1,col,X=A)=>quad(X,at(a,o0,z0),at(c,o0,z0),at(c,o1,z1),at(a,o1,z1),col),e=i%2?1:.94,m=k=>k.map(v=>v*e);
   if(rail){s(-h,.02,h,.02,[.36,.34,.31]);for(const o of TRW(rail)){for(const f of[.2,.87,1.53])quad(A,at(a,o-1.25,.05,f),at(a,o-1.25,.05,f+.26),at(a,o+1.25,.05,f+.26),at(a,o+1.25,.05,f),[.25,.21,.18]);rails2(A,at(a,o,.03),at(c,o,.03),.17)}for(const d of[-1,1]){const w=m([.47,.44,.39]);s(d*h,0,d*h,H*.62,w);s(d*h,H*.62,d*h*.72,H*.9,m([.42,.39,.35]));s(d*h*.72,H*.9,0,H,m([.37,.34,.31]));if(i%12<1)s(d*(h-.06),2.6,d*(h-.06),2.85,lamp)}s(-h,H,h,H,ceil,S);}else{s(-h,.02,h,.02,asph);for(const d of[-1,1]){s(d*(h-.5),.2,d*h,.2,kerb);s(d*(h-.5),.02,d*(h-.5),.2,kerb);s(d*h,.2,d*h,1.1,m(dark));s(d*h,1.1,d*h,1.3,band);s(d*h,1.3,d*h,3,m(pan));s(d*h,3,d*h,H,up);if(i%4<2)s(d*h*.55-.16,H-.06,d*h*.55+.16,H-.06,lamp);
     if(T[0]>6)s(d*(T[0]/2-.45),.035,d*(T[0]/2-.6),.035,wh)}
   s(-h,H,h,H,ceil);if(T[0]>6&&i%6<2)s(-.07,.035,.07,.035,wh)}
   // dessus et flancs extérieurs, visibles là où le terrain affleure
   const eg=[-1,1].map(d=>[1,2.4].some(o=>tunH.has((at(a,d*(h+o),0)[2]|0)*GW+(at(a,d*(h+o),0)[0]|0)))?0:2.4);if(!T[7])s(-h-eg[0],H+.12,h+eg[1],H+.12,soil,S);[-1,1].forEach((d,j)=>{if(eg[j]&&!T[7])s(d*(h+2.4),H+.12,d*(h+2.4),H-1.2,soil,S)})}
  // têtes : mur de pierre percé, couronnement, petit tablier d'asphalte au raccord
  for(const[q,f]of[[P[0],-1],[P[n-1],1]]){if(T[7]||!own(q))continue;const st=(o0,o1,z0,z1,col)=>{for(const k of[0,.7])quad(S,at(q,o0,z0,f*k),at(q,o1,z0,f*k),at(q,o1,z1,f*k),at(q,o0,z1,f*k),col);quad(S,at(q,o0,z1,0),at(q,o1,z1,0),at(q,o1,z1,f*.7),at(q,o0,z1,f*.7),col);quad(S,at(q,o0,z0,0),at(q,o1,z0,0),at(q,o1,z0,f*.7),at(q,o0,z0,f*.7),col)};
   // le mur monte jusqu'au talus qu'il retient
   const top=o=>{let t=H+1.1;for(let a=-2;a<=2;a+=1)for(const k of[2,3.5,5]){const w=at(q,o+a,0,-f*k);t=Math.max(t,Math.min(H+5,hG(w[0],w[2])-q[4]+.3))}return t-Math.max(0,Math.abs(o)-h-1)*.35};
   for(let o=-h-5;o<h+5-.01;o+=.5){const c=o+.25,w=at(q,c,0,-f*.8),k=(w[2]|0)*GW+(w[0]|0),mine=Math.abs(c)<h;if(!mine&&(Math.abs(c)>h+1.1&&tunH.has(k)||tunLane(b,w[0],w[2],T)||tunLane(b,...(p=>[p[0],p[2]])(at(q,c,0,0)),T)))continue;const t=top(c);st(o,o+.5,mine?H-.25:-1.5,t,stone);st(o,o+.5,t,t+.25,[.82,.78,.70])}
   for(const d of[-1,1])quad(S,at(q,d*h,-1,0),at(q,d*h,-1,f*.7),at(q,d*h,H,f*.7),at(q,d*h,H,0),stone);
   if(!rail)quad(A,at(q,-h-2.3,.035,0),at(q,h+2.3,.035,0),at(q,h+2.3,.035,f*5),at(q,-h-2.3,.035,f*5),asph);else quad(S,at(q,-h,.02,0),at(q,h,.02,0),at(q,h,.02,f*4),at(q,-h,.02,f*4),BALL)}
  const im=mkMesh(A,TUNM);if(im){im.castShadow=false;im.receiveShadow=false;add(im)}add(mkMesh(S,MAT.r))}}
const TUNM=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});TUNM.userData.keep=1;
// dalle de sol sans les mailles ouvertes
function cutIndex(ge,cx,cy){const n=CH/FS;let any=false;for(let j=0;j<n&&!any;j++)for(let i=0;i<n;i++)if(TCUT.has((cy*n+j)*FGW+cx*n+i)){any=true;break}if(!any)return;const I=ge.index.array,o=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(!TCUT.has((cy*n+j)*FGW+cx*n+i))for(let k=0;k<6;k++)o.push(I[(j*n+i)*6+k]);ge.setIndex(o)}
// relief de loin : une maille de 8 m ouverte est redessinée finement
function coarseCut(b,i,j,P,U,I){const q=M.DS/FS,X0=b.x0/FS+i*q,Y0=b.y0/FS+j*q,N=BS/FS+1;let hit=TREF.has((Y0/q|0)*FGW+(X0/q|0));for(let v=0;v<q&&!hit;v++)for(let u=0;u<q;u++)if(TCUT.has((Y0+v)*FGW+X0+u)){hit=true;break}if(!hit)return false;
 const o=P.length/3;for(let v=0;v<=q;v++)for(let u=0;u<=q;u++){const x=i*q+u,y=j*q+v;P.push(b.x0+x*FS,b.fz[y*N+x]-.08,b.y0+y*FS);U.push(x/(N-1),1-y/(N-1))}
 for(let v=0;v<q;v++)for(let u=0;u<q;u++){if(TCUT.has((Y0+v)*FGW+X0+u))continue;const a=o+v*(q+1)+u;I.push(a,a+q+1,a+1,a+1,a+q+1,a+q+2)}return true}
// pile de pont : seulement si aucune route ne passe à cet endroit
function pierFree(x,y,a,len){const b=BLK[(y/BS|0)*NBX+(x/BS|0)],ds=(b&&b.d||HB&&HB.d||{roads:[]});for(let o=-len/2;o<=len/2;o+=1.5){const X=x-Math.sin(a)*o,Y=y+Math.cos(a)*o;
  for(const r of ds.roads){if(r[5]||r[0]>5)continue;const p=r[4],R=r[1]/2+1.9;for(let k=2;k<p.length;k+=2){const ax=p[k-2],ay=p[k-1],dx=p[k]-ax,dy=p[k+1]-ay,t=clamp(((X-ax)*dx+(Y-ay)*dy)/(dx*dx+dy*dy||1),0,1);if((ax+dx*t-X)**2+(ay+dy*t-Y)**2<R*R)return false}}
  for(const p of ds.rails||[])for(let k=2;k<p.length;k+=2){const ax=p[k-2],ay=p[k-1],dx=p[k]-ax,dy=p[k+1]-ay,t=clamp(((X-ax)*dx+(Y-ay)*dy)/(dx*dx+dy*dy||1),0,1);if((ax+dx*t-X)**2+(ay+dy*t-Y)**2<9)return false}}return true}
function pierSolid(x,y,a,len,z){for(let o=-len/2;o<=len/2;o+=.6)for(let f=-1.2;f<=1.2;f+=.6){const X=x-Math.sin(a)*o+Math.cos(a)*f,Y=y+Math.cos(a)*o+Math.sin(a)*f;tunW.set((Y|0)*GW+(X|0),z);lvMark(X,Y)}}
// caméra : jamais dans le plafond d'un tunnel ni dans un tablier
function camRoof(x,y,G0,h){if(!lvHas(x,y))return h;const k=(y|0)*GW+(x|0),t=tunH.get(k);if(t!==undefined&&G0<t+2.6)return Math.min(h,t+3.25);const b=bridgeH.get(k);if(b!==undefined&&b-G0>2.4)return Math.min(h,Math.max(G0+1.5,b-1.5));return h}

