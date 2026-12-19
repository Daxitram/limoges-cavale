// ---------- GARE DES BÉNÉDICTINS : dalle de la gare et du parvis au niveau de la ville, les voies passent dessous ----------
// d.dalle = [contour du mur, altitude du dessus, hauteur libre dessous]
const DLE=6; // largeur de la bande de dalle posée au-dessus du terrain, le long du mur
function dalEdge(P,x,y){let m=1e9;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){const ax=P[j],ay=P[j+1],dx=P[i]-ax,dy=P[i+1]-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);m=Math.min(m,hyp(ax+dx*t-x,ay+dy*t-y))}return m}
// terrain : tout ce qui est dans le contour monte au niveau de la dalle ; au bord, la pente reste cachée derrière le mur
function dalCarve(b,F,N){const D=b.d.dalle;if(!D)return;const[P,z]=D;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=b.x0+i*FS,y=b.y0+j*FS,c=j*N+i;if(!inPoly(x,y,P))continue;if(F[c]>z-1.2||dalEdge(P,x,y)>=2.9)F[c]=z}}
// bord de la dalle, tous les mètres : [x, y, x suivant, y suivant, normale vers l'extérieur, rue qui traverse, voie dessous]
function dalRim(b){const[P,z]=b.d.dalle,o=[],n=P.length;for(let i=0;i<n;i+=2){const ax=P[i],ay=P[i+1],bx=P[(i+2)%n],by=P[(i+3)%n],L=hyp(bx-ax,by-ay),m=Math.max(1,Math.round(L));let nx=(by-ay)/L,ny=-(bx-ax)/L;if(inPoly((ax+bx)/2+nx*.3,(ay+by)/2+ny*.3,P)){nx=-nx;ny=-ny}
  for(let k=0;k<m;k++){const x0=ax+(bx-ax)*k/m,y0=ay+(by-ay)*k/m,x1=ax+(bx-ax)*(k+1)/m,y1=ay+(by-ay)*(k+1)/m,x=(x0+x1)/2,y=(y0+y1)/2;if(x<b.x0-8||y<b.y0-8||x>b.x0+BS+8||y>b.y0+BS+8)continue;
   if(hG(x+nx*1.2,y+ny*1.2)>z-1)continue;let road=false;for(const r of b.d.roads){if(r[0]>6||road)continue;const p=r[4];for(let q=2;q<p.length;q+=2){const ux=p[q]-p[q-2],uy=p[q+1]-p[q-1],t=clamp(((x-p[q-2])*ux+(y-p[q-1])*uy)/(ux*ux+uy*uy||1),0,1);if(hyp(p[q-2]+ux*t-x,p[q-1]+uy*t-y)<r[1]/2+.7&&(r[5]||hAt(x,y)>z-2)){road=true;break}}}
   o.push([x0,y0,x1,y1,nx,ny,road,dalOpen(b,x,y)])}}return o}
// au-dessus d'une voie : le mur est ouvert
function dalOpen(b,x,y){for(const T of b.d.tunnels||[]){if(!T[7])continue;const p=T[1],n=p.length,h=tunHalf(T);for(const[i,j]of[[0,2],[n-2,n-4]]){const dx=p[i]-p[j],dy=p[i+1]-p[j+1],l=hyp(dx,dy)||1,u=x-p[i],v=y-p[i+1];if(Math.abs((u*dx+v*dy)/l)<4&&Math.abs(v*dx-u*dy)/l<h-.4)return true}}return false}
function dalPrep(b){if(!b.d.dalle)return;const[P,z]=b.d.dalle;
 for(let y=b.y0;y<b.y0+BS;y++)for(let x=b.x0;x<b.x0+BS;x++){const X=x+.5,Y=y+.5;if(!inPoly(X,Y,P)||hG(X,Y)>z-.04||dalEdge(P,X,Y)>DLE)continue;const k=y*GW+x;if(!(bridgeH.get(k)>z)){bridgeH.set(k,z);rampS.delete(k)}lvMark(X,Y)}
 for(const[x0,y0,x1,y1,nx,ny,road,op]of dalRim(b)){if(road)continue;for(const t of[.25,.75])for(const e of[.2,.7]){const X=x0+(x1-x0)*t-nx*e,Y=y0+(y1-y0)*t-ny*e;tunW.set((Y|0)*GW+(X|0),op?z+2.5:z-1);lvMark(X,Y)}}}
function buildGare(b,add){if(!b.d.dalle)return;const[P,z]=b.d.dalle,A=acc(),own=(x,y)=>x>=b.x0&&x<b.x0+BS&&y>=b.y0&&y<b.y0+BS,st=[.70,.66,.58],cp=[.82,.78,.70],pv=[.74,.69,.60],dk=[.5,.47,.42];let i=0;
 for(const[x0,y0,x1,y1,nx,ny,road,op]of dalRim(b)){i++;if(!own((x0+x1)/2,(y0+y1)/2))continue;const p=(e,h)=>[x0-nx*e,h,y0-ny*e],q=(e,h)=>[x1-nx*e,h,y1-ny*e],s=(e0,h0,e1,h1,c)=>quad(A,p(e0,h0),q(e0,h0),q(e1,h1),p(e1,h1),c),k=i%2?1:.95,S=st.map(v=>v*k);
  const foot=op?z-.75:Math.min(hG(x0+nx*1.2,y0+ny*1.2),hG(x1+nx*1.2,y1+ny*1.2))-1.5;
  if(!road){s(0,foot,0,z+.9,S);s(-.12,z-.35,-.12,z-.1,cp);s(-.12,z-.1,0,z-.1,cp);s(.4,z,.4,z+.9,S);s(-.08,z+.9,.48,z+.9,cp)}else s(0,foot,0,z,S);
  if(op)s(0,z-.75,2.2,z-.75,dk);
  for(let e=0;e<DLE;e++){const mx=(x0+x1)/2-nx*(e+.5),my=(y0+y1)/2-ny*(e+.5);if(!inPoly(mx,my,P)||(road&&bridgeH.get((my|0)*GW+(mx|0))>z+.05))continue;s(e,z+.03,e+1,z+.03,pv)}}
 // vue de loin : le relief simplifié (8 m) ne sait pas dessiner la dalle, un fond plat juste sous le sol la remplace
 for(let y=b.y0;y<b.y0+BS;y+=2){let x0=-1,c0=null;const end=x=>{if(x0>=0)quad(A,[x0,z-.12,y],[x,z-.12,y],[x,z-.12,y+2],[x0,z-.12,y+2],c0);x0=-1};for(let x=b.x0;x<=b.x0+BS;x+=2){const ok=x<b.x0+BS&&inPoly(x+1,y+1,P)&&dalEdge(P,x+1,y+1)>1.5,c=ok?g(x+1,y+1)===ROAD?[.235,.24,.26]:pv:null;if(c!==c0||!ok){if(!(c&&c0&&c.join()===c0.join())){end(x);c0=c;if(ok)x0=x}}}}
 // rue en surplomb le long d'une voie : mur de soutènement
 for(const r of b.d.rg||[]){const p=resamp(r[0],1),Z=railZ(r,p),m=p.length/2,o=4.15,f=r[2]/2+3.4;for(const d of[-1,1]){let pv=null;for(let i=0;i<m;i++){const a=Math.max(0,i-1),e=Math.min(m-1,i+1),dx=p[e*2]-p[a*2],dy=p[e*2+1]-p[a*2+1],l=hyp(dx,dy)||1,x=p[i*2],y=p[i*2+1],at=(u,h)=>[x-dy/l*d*u,h,y+dx/l*d*u],w=at(f,0),g0=hG(w[0],w[2]);let c=null;if(dalEdge(P,x,y)<70&&!inPoly(w[0],w[2],P)&&g(w[0],w[2])===ROAD&&g0-Z[i]>1.4)c=[at,g0,Z[i]];if(c&&pv&&own(x,y)){const[A0,h0,z0]=pv,[A1,h1,z1]=c;const q=(u0,a0,u1,a1,v0,c0,v1,c1,col)=>quad(A,A0(u0,a0),A1(u1,a1),A1(v1,c1),A0(v0,c0),col),S=st.map(v=>v*(i%2?1:.95));q(o,z0-1,o,z1-1,o,h0+.6,o,h1+.6,S);q(o,h0+.6,o,h1+.6,o+.4,h0+.6,o+.4,h1+.6,cp);q(o+.4,h0,o+.4,h1,o+.4,h0+.6,o+.4,h1+.6,S);q(o+.4,h0+.1,o+.4,h1+.1,o+1.3,h0+.1,o+1.3,h1+.1,[.62,.60,.56]);q(o+1.3,h0+.03,o+1.3,h1+.03,7.2,h0+.03,7.2,h1+.03,[.235,.24,.26])}pv=c}}}
 // sous la dalle : ballast et jambages à l'entrée de chaque voie
 for(const T of b.d.tunnels||[]){if(!T[7])continue;const R=tunPath(T),h=tunHalf(T);for(const[q,f]of[[R[0],-1],[R[R.length-1],1]]){if(!own(q[0],q[1]))continue;const at=(o,H,e)=>[q[0]+q[2]*f*e-q[3]*o,q[4]+H,q[1]+q[3]*f*e+q[2]*o];quad(A,at(-h,.02,-.5),at(h,.02,-.5),at(h,.02,4),at(-h,.02,4),BALL);quad(A,at(-h-3,-.07,-.5),at(h+3,-.07,-.5),at(h+3,-.07,6),at(-h-3,-.07,6),BALL);
  // mur en aile : retient la rue qui longe la voie
  for(const d of[-1,1]){const o=d*(h+.2),H=[];for(let e=0;e<=6;e++){const w=at(d*(h+2.4),0,e);H.push(inPoly(w[0],w[2],P)?-9:hG(w[0],w[2])-q[4])}for(let e=0;e<6;e++){const a=H[e],c=H[e+1];if(Math.min(a,c)<1)continue;quad(A,at(o,-1,e),at(o,-1,e+1),at(o,c+.5,e+1),at(o,a+.5,e),st);quad(A,at(o+d*.4,-1,e),at(o+d*.4,-1,e+1),at(o+d*.4,c+.5,e+1),at(o+d*.4,a+.5,e),st);quad(A,at(o,a+.5,e),at(o,c+.5,e+1),at(o+d*.4,c+.5,e+1),at(o+d*.4,a+.5,e),cp);quad(A,at(o+d*.4,a-.02,e),at(o+d*.4,c-.02,e+1),at(d*(h+3),c-.02,e+1),at(d*(h+3),a-.02,e),[.45,.45,.45])}}for(const d of[-1,1])quad(A,at(d*h,-1,-.5),at(d*h,-1,1.3),at(d*h,T[4]-.2,1.3),at(d*h,T[4]-.2,-.5),st)}}
 add(mkMesh(A,MAT.r))}
