// ---- toits à pans sur plan quelconque : le contour avance vers l'intérieur ; un côté qui se referme disparaît (faîtage), on s'arrête avant tout croisement
// points alignés ou en double retirés : ils faussent les angles du toit
function roofPoly(p){const o=[];const n=p.length/2;for(let k=0;k<n;k++){const a=(k-1+n)%n,c=(k+1)%n,ux=p[k*2]-p[a*2],uy=p[k*2+1]-p[a*2+1],vx=p[c*2]-p[k*2],vy=p[c*2+1]-p[k*2+1],lu=hyp(ux,uy),lv=hyp(vx,vy);if(lu<.15)continue;if(Math.abs(ux*vy-uy*vx)<.035*lu*lv&&ux*vx+uy*vy>0)continue;o.push([p[k*2],p[k*2+1]])}return o}
const _or=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]),_cr=(a,b,c,d)=>_or(a,b,c)*_or(a,b,d)<0&&_or(c,d,a)*_or(c,d,b)<0;
function ringOk(q){const n=q.length;for(let k=0;k<n;k++)for(let i=k+2;i<n;i++){if(k===0&&i===n-1)continue;if(_cr(q[k],q[k+1],q[i],q[(i+1)%n]))return false}return true}
// résultat : anneaux [contour bas, contour haut, distance basse, distance haute] et dessus [contour, distance] ; deux pans qui se rencontrent séparent le toit en deux ailes
function roofClean(q){const m=[];for(const a of q){const l=m[m.length-1];if(l&&hyp(a[0]-l[0],a[1]-l[1])<.06)continue;m.push(a)}while(m.length>1&&hyp(m[0][0]-m[m.length-1][0],m[0][1]-m[m.length-1][1])<.06)m.pop();
 let chg=true;while(chg&&m.length>2){chg=false;for(let k=0;k<m.length;k++){const a=m[(k-1+m.length)%m.length],b=m[k],c=m[(k+1)%m.length],la=hyp(b[0]-a[0],b[1]-a[1]),lc=hyp(c[0]-b[0],c[1]-b[1]);if(Math.abs(_or(a,b,c))<.13*Math.max(la,lc)&&(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])<0){m.splice(k,1);chg=true;break}}}return m}
const polyA=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-p[i][1]*q[0]}return a/2};
function roofRings(p0,s,dm){const out=[],top=[],st=[[p0,0]];let it=0;while(st.length&&it++<60){let[p,d]=st.pop();const n=p.length;if(n<3)continue;if(d>=dm-.02||it>50){top.push([p,d]);continue}const N=[],Ln=[],V=[];
  for(let k=0;k<n;k++){const a=p[k],c=p[(k+1)%n],l=hyp(c[0]-a[0],c[1]-a[1])||1e-6;N.push([-s*(c[1]-a[1])/l,s*(c[0]-a[0])/l]);Ln.push(l)}
  for(let k=0;k<n;k++){const a=N[(k-1+n)%n],c=N[k],u=Math.max(1+a[0]*c[0]+a[1]*c[1],.2);V.push([(a[0]+c[0])/u,(a[1]+c[1])/u])}
  let t=dm-d;for(let k=0;k<n;k++){const j=(k+1)%n,r=((V[j][0]-V[k][0])*(p[j][0]-p[k][0])+(V[j][1]-V[k][1])*(p[j][1]-p[k][1]))/Ln[k];if(r<-1e-6)t=Math.min(t,-Ln[k]/r*.9985)}
  const mv=t=>p.map((a,k)=>[a[0]+V[k][0]*t,a[1]+V[k][1]*t]);let q=mv(t),cut=false;if(!ringOk(q)){cut=true;let lo=0,hi=t;for(let z=0;z<9;z++){const m=(lo+hi)/2;if(ringOk(mv(m)))lo=m;else hi=m}t=lo;q=mv(t)}
  if(t>.004)out.push([p,q,d,d+t]);d+=t;
  if(!cut){const m=roofClean(q);if(t<.004&&m.length===n)top.push([p,d]);else if(m.length>2&&polyA(m)*s>.2)st.push([m,d]);continue}
  // sommet rentrant le plus proche d'un côté opposé : séparation
  let best=null,bd=.4;for(let k=0;k<n;k++)for(let i=0;i<n;i++){const j=(i+1)%n;if(i===k||j===k||(k+1)%n===i&&n<5||(j+1)%n===k&&n<5)continue;const a=q[i],c=q[j],dx=c[0]-a[0],dy=c[1]-a[1],u=clamp(((q[k][0]-a[0])*dx+(q[k][1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1),e=hyp(a[0]+dx*u-q[k][0],a[1]+dy*u-q[k][1]);if(i===(k+1)%n&&u<.05||j===(k-1+n)%n&&u>.95)continue;if(e<bd){bd=e;best=[k,i]}}
  if(!best){top.push([q,d]);continue}const[k,i]=best,A=[],B=[];for(let z=k;;z=(z+1)%n){A.push(q[z]);if(z===i)break}for(let z=(i+1)%n;;z=(z+1)%n){B.push(q[z]);if(z===k)break}
  for(const C of[A,B]){const m=roofClean(C);if(m.length>2&&polyA(m)*s>.2)st.push([m,d])}}
 return{out,top}}
function roofFrustum(G,b,E,R,rc){const p0=roofPoly(b.p),sq=Math.sqrt(b.area);if(p0.length<3){roofFlat(G,b,E+.1,rc);return}const dm=Math.min(R*1.25,.3*sq,6),r=roofRings(p0,b.s,dm),k=R/dm,P=(a,d)=>[a[0],E+d*k,a[1]];
 if(!r.out.length||r.out[0][3]<.02){roofFlat(G,b,E+.12,rc);return}
 for(const[a,q,d0,d1]of r.out)for(let i=0,n=a.length;i<n;i++){const j=(i+1)%n;if(hyp(q[i][0]-q[j][0],q[i][1]-q[j][1])<.03)tri(G.t,P(a[i],d0),P(a[j],d0),P(q[i],d1),rc);else quad(G.t,P(a[i],d0),P(a[j],d0),P(q[j],d1),P(q[i],d1),rc)}
 for(const[p,d]of r.top){let t=[];try{t=THREE.ShapeUtils.triangulateShape(p.map(a=>new THREE.Vector2(a[0],a[1])),[]).flat()}catch(e){}for(let i=0;i<t.length;i+=3)tri(G.t,P(p[t[i]],d),P(p[t[i+1]],d),P(p[t[i+2]],d),rc)}}
