// ---------- PASSERELLES COUVERTES : couloir vitré au-dessus d'une rue, toit arrondi en cuivre ----------
// d.pas = [x0, y0, x1, y1, largeur, dessous, gouttière, faîte, longueur du pied fermé, piles] ; les obstacles au sol sont dans d.bld (non dessinés)
function buildPas(b,add){for(const[x0,y0,x1,y1,w,z0,z1,z2,pied,piles]of b.d.pas||[]){const L=hyp(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,hw=w/2;
  b.trees=b.trees.filter(t=>{const d=(t.x-x0)*ux+(t.y-y0)*uy,o=Math.abs((t.y-y0)*ux-(t.x-x0)*uy);return d<-t.r||d>L+t.r||o>hw+t.r*.85});
  if(x0<b.x0||x0>=b.x0+BS||y0<b.y0||y0>=b.y0+BS)continue;
  const A=acc(),at=(d,o,z)=>[x0+ux*d-uy*o,z,y0+uy*d+ux*o],ang=Math.atan2(uy,ux);
  const CU=[.66,.40,.29],CD=[.50,.29,.21],BE=[.72,.69,.63],UN=[.50,.49,.46],GL=[.20,.28,.33],ME=[.36,.24,.19],bx=(d,o,l,e,a,c,col)=>{const q=at(d,o,0);box(A,q[0],q[2],ang,l,e,a,c,col)};
  // face dont on donne les 4 coins, tournée vers l'extérieur n
  const face=(a,c,e,f,n,col)=>{const u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],k=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2];k>0?quad(A,a,c,e,f,col):quad(A,a,f,e,c,col)};
  const N=10,arc=i=>{const t=Math.PI*i/N;return[-Math.cos(t)*(hw+.18),z1+Math.sin(t)*(z2-z1)]},m=Math.round(L/2.4),st=L/m,up=[0,1,0],dn=[0,-1,0];
  for(let k=0;k<m;k++){const a=k*st,c=a+st,foot=a<pied-.1;
   for(const s of[-1,1]){const n=[-uy*s,0,ux*s],o=hw*s,f=(za,zb,e,col)=>face(at(a,o-e*s,za),at(c,o-e*s,za),at(c,o-e*s,zb),at(a,o-e*s,zb),n,col);
    f(z0,z0+1.15,0,BE);f(z0+1.15,z1,.08,GL);bx(a,o,.14,.16,z0+1.1,z1,ME)}
   face(at(a,-hw,z0),at(c,-hw,z0),at(c,hw,z0),at(a,hw,z0),dn,UN);
   for(let i=0;i<N;i++){const p=arc(i),q=arc(i+1);face(at(a,p[0],p[1]),at(c,p[0],p[1]),at(c,q[0],q[1]),at(a,q[0],q[1]),[-uy*(p[0]+q[0]),.5,ux*(p[0]+q[0])],k%2?CU:CU.map(v=>v*.95))}
   for(const s of[-1,1])face(at(a,s*(hw+.18),z1),at(c,s*(hw+.18),z1),at(c,s*hw,z1),at(a,s*hw,z1),dn,CD)}
  // pignons
  for(const[d,s]of[[0,-1],[L,1]]){const n=[ux*s,0,uy*s];face(at(d,-hw,z0),at(d,hw,z0),at(d,hw,z1),at(d,-hw,z1),n,BE);for(let i=0;i<N;i++){const p=arc(i),q=arc(i+1);face(at(d,p[0],z1),at(d,q[0],z1),at(d,q[0],q[1]),at(d,p[0],p[1]),n,CD)}}
  // poutres de rive, pied fermé (escalier), piles
  for(const s of[-1,1])bx((L+pied)/2,s*(hw-.35),L-pied,.4,z0-.45,z0+.02,UN);
  let g0=1e9;for(const[d,o]of[[0,-hw],[0,hw],[pied,-hw],[pied,hw]]){const q=at(d,o,0);g0=Math.min(g0,hG(q[0],q[2]))}
  bx(pied/2,0,pied,w,g0-1,z0+.02,BE);{const q=at(-.04,0,0),h=hG(q[0],q[2]);bx(-.03,0,.1,1.7,h-.2,h+2.2,ME)}
  for(const d of piles){const q=at(d,0,0);bx(d,0,.9,3,hG(q[0],q[2])-1,z0-.9,UN);bx(d,0,1.1,w-.5,z0-.95,z0-.4,UN)}
  add(mkMesh(A,MAT.r))}}
