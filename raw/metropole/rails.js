// ---------- VOIES FERRÉES : rails au sol, ponts et viaducs, caténaires, passages à niveau ----------
// d.rails devient la liste des voies au sol (une par file de rails), d.rg les tronçons au sol avec leur profil
const TRW=n=>n>1?[-1.95,1.95]:[0];
function railPrep(d){d.rg=(d.rails||[]).filter(r=>Array.isArray(r[0]));d.rails=[];for(const r of d.rg)for(const o of TRW(r[3]))d.rails.push(o?offset(r[0],o):r[0]);
 // tronçons vus comme des routes par le terrassement ; hp : au-delà, c'est un pont ou un tunnel
 d.rv=d.rg.map(r=>{const p=r[0],n=p.length,hp=[];for(const[e,i,j]of[[r[5],0,2],[r[6],n-2,n-4]])if(e){const dx=p[i]-p[j],dy=p[i+1]-p[j+1],l=hyp(dx,dy)||1;hp.push([p[i],p[i+1],dx/l,dy/l])}const q=[0,r[2]+1.2,1,'',p,0,0,r[1]];q.hp=hp;return q})}
const railOut=(r,x,y)=>r.hp&&r.hp.some(q=>{const u=x-q[0],v=y-q[1],f=u*q[2]+v*q[3];return f>.3&&f<40&&Math.abs(u*q[3]-v*q[2])<32});
const STEEL=[.60,.57,.54],STEEL2=[.36,.27,.22],SLEEP=[.36,.31,.27],BALL=[.50,.47,.43],GRAN=[.66,.62,.56],GRAN2=[.56,.52,.47],MAST=[.50,.55,.52],WIRE=[.20,.20,.22];
// deux rails entre les points a et c (x, z, y), direction u
function rails2(A,a,c,h){const dx=c[0]-a[0],dy=c[2]-a[2],l=hyp(dx,dy)||1,nx=-dy/l,ny=dx/l;for(const s of[-.75,.75]){const p=(q,o,z)=>[q[0]+nx*(s+o),q[1]+z,q[2]+ny*(s+o)];quad(A,p(a,-.05,h),p(c,-.05,h),p(c,.05,h),p(a,.05,h),STEEL);if(h>.06)for(const o of[-.05,.05])quad(A,p(a,o,0),p(c,o,0),p(c,o,h),p(a,o,h),STEEL2)}}
function mast(A,x,z,y,nx,ny,s,w,n){ // poteau, console et fils porteurs
 const X=x+nx*s*(w/2+.7),Y=y+ny*s*(w/2+.7),a=Math.atan2(ny,nx);box(A,X,Y,a,.24,.24,z-.5,z+6.4,MAST);const L=w/2+.7+(n>1?1.95:0);box(A,X-nx*s*L/2,Y-ny*s*L/2,a,L,.1,z+5.75,z+5.87,MAST)}
function wires(A,P,n,z){for(const o of TRW(n))for(let i=1;i<P.length;i++){const a=P[i-1],c=P[i],dx=c[0]-a[0],dy=c[2]-a[2],l=hyp(dx,dy)||1,nx=-dy/l,ny=dx/l,q=(p,e,h)=>[p[0]+nx*(o+e),p[1]+z+h,p[2]+ny*(o+e)];quad(A,q(a,-.03,0),q(c,-.03,0),q(c,.03,0),q(a,.03,0),WIRE);quad(A,q(a,0,.55),q(c,0,.55),q(c,0,.6),q(a,0,.6),WIRE)}}
// altitude des rails : le profil ; le sol s'il est juste au-dessus (passage à niveau)
function railZ(r,p){const m=p.length/2,c=[0];for(let i=1;i<m;i++)c.push(c[i-1]+hyp(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]));const Z=[];let v=0;for(const d of r[1])Z.push((v+=d)/100);return c.map((s,i)=>{const f=s/(c[m-1]||1)*(Z.length-1),k=Math.min(Z.length-2,f|0),z=Z[k]+(Z[k+1]-Z[k])*(f-k),h=hG(p[i*2],p[i*2+1]);return h>z&&h<z+.6&&i>1&&i<m-2?h:z})}
function buildRails(b,add){const A=acc(),own=(x,y)=>x>=b.x0&&x<b.x0+BS&&y>=b.y0&&y<b.y0+BS;
 for(const r of b.d.rg||[]){for(const o of TRW(r[3])){const p=resamp(o?offset(r[0],o):r[0],4),z=railZ(r,p);for(let k=2;k<p.length;k+=2){const x=(p[k]+p[k-2])/2,y=(p[k+1]+p[k-1])/2;if(!own(x,y))continue;const road=g(x,y)===ROAD||g(p[k],p[k+1])===ROAD||g(p[k-2],p[k-1])===ROAD;rails2(A,[p[k-2],z[k/2-1]+.02,p[k-1]],[p[k],z[k/2]+.02,p[k+1]],road?.05:.17)}}
  if(r[4]){const p=resamp(r[0],50),z=railZ(r,p),m=p.length/2,Q=[];for(let i=0;i<m;i++)Q.push([p[i*2],z[i],p[i*2+1]]);for(let i=0;i<m-1;i++){if(!own(Q[i][0],Q[i][2]))continue;const a=Q[i],c=Q[i+1],l=hyp(c[0]-a[0],c[2]-a[2])||1,nx=-(c[2]-a[2])/l,ny=(c[0]-a[0])/l;wires(A,[a,c],r[3],5.05);let s=hr(a[0],a[2],3)<.5?1:-1;for(const t of[s,-s]){const X=a[0]+nx*t*(r[2]/2+.7),Y=a[2]+ny*t*(r[2]/2+.7),v=g(X,Y);if(v===ROAD||v===BLD||lvHas(X,Y))continue;mast(A,a[0],a[1],a[2],nx,ny,t,r[2],r[3]);break}}}}
 // passages à niveau : croix de Saint-André et barrière levée, à droite de chaque sens
 for(const q of b.d.pn||[])for(const s of[-1,1]){const f=s<0?q[4]:q[5],x=q[0]+q[2]*f+q[3]*s*(q[6]/2+.9)*-1,y=q[1]+q[3]*f-q[2]*s*(q[6]/2+.9)*-1,z=hG(x,y),a=Math.atan2(q[3],q[2]),u=-q[3],v=q[2];if(g(x,y)===BLD)continue;
  box(A,x,y,a,.12,.12,z,z+3.1,[.8,.8,.8]);for(const e of[-1,1]){const X=q[2]*s*.08,Y=q[3]*s*.08,c=(i,j)=>[x+X+u*i,z+2.7+j,y+Y+v*i];quad(A,c(-.6,-.35*e-.1),c(.6,.35*e-.1),c(.6,.35*e+.1),c(-.6,-.35*e+.1),[.92,.92,.9]);quad(A,c(-.6,-.35*e-.1),c(-.3,-.175*e-.1),c(-.3,-.175*e+.1),c(-.6,-.35*e+.1),[.8,.1,.08]);quad(A,c(.3,.175*e-.1),c(.6,.35*e-.1),c(.6,.35*e+.1),c(.3,.175*e+.1),[.8,.1,.08])}
  const bx=x+q[2]*s*.6,by=y+q[3]*s*.6;box(A,bx,by,a,.5,.5,z,z+1.1,[.35,.36,.38]);for(let k=0;k<6;k++)box(A,bx,by,a,.1,.1,z+1.1+k*.8,z+1.9+k*.8,k%2?[.9,.9,.88]:[.8,.1,.08])}
 add(mkMesh(A,MAT.r))}
// ponts-rails : [largeur, tracé, '', altitudes cm, [voies, voisin à gauche, voisin à droite, caténaire]]
function railDecks(A,list){for(const[w,P0,,Z,I]of list){if(!Z)continue;const p=resamp(P0,1),m=p.length/2,half=w/2,c=[0];for(let i=1;i<m;i++)c.push(c[i-1]+hyp(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]));const L=c[m-1];if(L<1)continue;
  const Q=[];for(let i=0;i<m;i++){const a=Math.max(0,i-1),e=Math.min(m-1,i+1),dx=p[e*2]-p[a*2],dy=p[e*2+1]-p[a*2+1],l=hyp(dx,dy)||1,f=c[i]/L*(Z.length-1),k=Math.min(Z.length-2,f|0);Q.push([p[i*2],p[i*2+1],dx/l,dy/l,(Z[k]+(Z[k+1]-Z[k])*(f-k))/100])}
  const at=(q,o,z,f=0)=>[q[0]+q[2]*f-q[3]*o,q[4]+z,q[1]+q[3]*f+q[2]*o],gz=q=>hG(q[0],q[1]);
  for(let i=0;i<m;i++)for(const f of[0,.5])for(let o=-half;o<=half;o+=.5){const X=Q[i][0]+Q[i][2]*f-Q[i][3]*o,Y=Q[i][1]+Q[i][3]*f+Q[i][2]*o;if(i===m-1&&f)continue;const k=(Y|0)*GW+(X|0),v=bridgeH.get(k);lvMark(X,Y);if(v===undefined||Q[i][4]>v){bridgeH.set(k,Q[i][4]);rampS.delete(k)}}
  // piles : viaduc à arches de pierre dès 40 m, jamais sur une route ni une voie
  // une pile gênée par une route se décale de 6 m au plus ; sinon l'arche s'élargit pour enjamber la route
  const soff=new Float32Array(m).fill(1),piers=[];if(L>=40){const N=Math.max(2,Math.round(L/13)),S=[0];for(let k=1;k<N;k++){const i0=Math.round(k/N*(m-1));for(let t=0;t<=12;t++){const i=i0+(t%2?1:-1)*(t+1>>1);if(i<S[S.length-1]+5||i>m-6)continue;const q=Q[i],h=q[4]-gz(q);if(h>3&&pierFree(q[0],q[1],Math.atan2(q[3],q[2]),w)){S.push(i);piers.push([q,h]);break}}}S.push(m-1);
   for(let k=1;k<S.length;k++){const a=S[k-1],e=S[k],r=(c[e]-c[a])/2-1.1,mid=(c[e]+c[a])/2;let h=0;for(let i=a;i<=e;i++)h=Math.max(h,Q[i][4]-gz(Q[i]));if(r<1||h<3.6)continue;let R=Math.min(r,h-2);const off=(i,R)=>{const u=Math.min(1,Math.abs(c[i]-mid)/r);return 1.1+R*(1-Math.sqrt(1-u*u))};
    // 4,6 m libres au-dessus de toute chaussée
    const road=[];for(let i=a+1;i<e;i++)for(const o of[-half,0,half]){const p=at(Q[i],o,0);if(g(p[0],p[2])===ROAD)road.push([i,p[1]-hG(p[0],p[2])])}while(R>.8&&road.some(([i,H])=>H-off(i,R)<4.6))R*=.9;
    for(let i=a;i<=e;i++)soff[i]=Math.max(i===a||i===e?soff[i]:1,off(i,R))}}
  const big=L>=40;for(let i=0;i<m-1;i++){const a=Q[i],e=Q[i+1],k=i%2?1:.95,st=(big?GRAN:GRAN2).map(v=>v*k),s=(o0,z0,o1,z1,col)=>quad(A,at(a,o0,z0),at(e,o0,z0),at(e,o1,z1),at(a,o1,z1),col);
   s(-half,.02,half,.02,BALL);for(const[d,hid]of[[-1,I[1]],[1,I[2]]]){quad(A,at(a,d*half,-soff[i]),at(e,d*half,-soff[i+1]),at(e,d*half,hid?.02:.75),at(a,d*half,hid?.02:.75),st);if(!hid){s(d*half,.75,d*(half-.35),.75,GRAN);s(d*(half-.35),0,d*(half-.35),.75,GRAN2)}}
   quad(A,at(a,-half,-soff[i]),at(e,-half,-soff[i+1]),at(e,half,-soff[i+1]),at(a,half,-soff[i]),GRAN2);
   for(const o of TRW(I[0])){if(L<220||i%2===0){const t=at(a,o,.05);quad(A,at(a,o-1.25,.05,.2),at(a,o-1.25,.05,.46),at(a,o+1.25,.05,.46),at(a,o+1.25,.05,.2),SLEEP)}rails2(A,at(a,o,.03),at(e,o,.03),.17)}}
  for(const[q,h]of piers){const a=Math.atan2(q[3],q[2]),z=gz(q);pierSolid(q[0],q[1],a,w,z);box(A,q[0],q[1],a,2.2,w+.1,z-2,q[4]-1.05,GRAN2);if(h>12)box(A,q[0],q[1],a,2.9,w+.9,z-2,z+h*.35,GRAN2)}
  // culées : mur de pierre qui retient le remblai
  for(const[q,f]of[[Q[0],-1],[Q[m-1],1]])for(let o=-half-6;o<half+6;o+=1){const mine=Math.abs(o+.5)<half,w0=at(q,o+.5,0,-f*2.5),g0=Math.min(hG(w0[0],w0[2]),hG(...(t=>[t[0],t[2]])(at(q,o+.5,0,0))))-q[4],w1=at(q,o+.5,0,f*2.2),t=mine?-.9:Math.min(.3,hG(w1[0],w1[2])-q[4]+.35);if(t-g0<.5)continue;const k=((w0[2]|0)*GW+(w0[0]|0));if(!mine&&(bridgeH.has(k)||g(w0[0],w0[2])===ROAD))continue;
    for(const e of[0,f*.8])quad(A,at(q,o,g0-1.2,e),at(q,o+1,g0-1.2,e),at(q,o+1,t,e),at(q,o,t,e),GRAN2);quad(A,at(q,o,t,0),at(q,o+1,t,0),at(q,o+1,t,f*.8),at(q,o,t,f*.8),GRAN)}
  if(I[3]){const P=[],N=Math.max(1,Math.round(L/45));for(let k=0;k<=N;k++){const q=Q[Math.round(k/N*(m-1))];P.push([q[0],q[4],q[1]]);if(k<N&&L>30){const s=I[1]?1:I[2]?-1:k%2?1:-1;mast(A,q[0],q[4],q[1],-q[3],q[2],s,w-2,I[0])}}wires(A,P,I[0],5.05)}}}
