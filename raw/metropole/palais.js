// ---------- PALAIS DE JUSTICE (cour d'appel), place d'Aine : portique ionique, fronton, perron
// d'après deux photos de l'agence Meurisse (1929, BnF, domaine public) pour le dessin et le LiDAR HD de l'IGN pour les cotes.
// repère : s le long de la façade, o vers la place, altitudes laser moins 294,7 m (pied du perron)
function palais(G,b,B){const p=b.p,n=p.length/2;let k0=0;for(let k=0,m=-1;k<n;k++){const j=(k+1)%n,l=hyp(p[j*2]-p[k*2],p[j*2+1]-p[k*2+1]),e=(p[k*2]+p[j*2])/2;if(l>30&&e>m){m=e;k0=k}}
 const j0=(k0+1)%n,ax=p[k0*2],ay=p[k0*2+1],L=hyp(p[j0*2]-ax,p[j0*2+1]-ay),dx=(p[j0*2]-ax)/L,dy=(p[j0*2+1]-ay)/L;let nx=dy,ny=-dx;if((b.cx-ax)*nx+(b.cy-ay)*ny>0){nx=-nx;ny=-ny}
 const D=42.5,C=L/2,at=(s,o,z)=>[ax+dx*s+nx*o,z,ay+dy*s+ny*o],q0=at(C,10.5,0),g0=hG(q0[0],q0[2]),H=h=>g0+h;b.g=g0;
 const ST=[.73,.715,.67],TR=[.82,.80,.75],DK=[.58,.565,.53],SH=[.48,.465,.43],GR=[.17,.20,.24],SA=[.86,.84,.78],SL=[.37,.40,.45],ZN=[.60,.64,.68],IR=[.10,.11,.12],GU=[.375,.66,.43,.66,.43,.72,.375,.72];
 const N3=(s,o,z)=>[dx*s+nx*o,z,dy*s+ny*o],face=(A,a,c,e,f,v,col,uv)=>{const u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],w=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],k=(u[1]*w[2]-u[2]*w[1])*v[0]+(u[2]*w[0]-u[0]*w[2])*v[1]+(u[0]*w[1]-u[1]*w[0])*v[2];k>0?quad(A,a,c,e,f,col,uv):quad(A,a,f,e,c,col,uv)};
 const bx=(s0,s1,o0,o1,z0,z1,col,A=G.p)=>{if(s0>s1)[s0,s1]=[s1,s0];if(o0>o1)[o0,o1]=[o1,o0];const P=(s,o,z)=>at(s,o,H(z));
  for(const[o,v]of[[o1,1],[o0,-1]])face(A,P(s0,o,z0),P(s1,o,z0),P(s1,o,z1),P(s0,o,z1),N3(0,v,0),col);for(const[s,v]of[[s1,1],[s0,-1]])face(A,P(s,o0,z0),P(s,o1,z0),P(s,o1,z1),P(s,o0,z1),N3(v,0,0),col);
  face(A,P(s0,o0,z1),P(s1,o0,z1),P(s1,o1,z1),P(s0,o1,z1),[0,1,0],col);face(A,P(s0,o0,z0),P(s1,o0,z0),P(s1,o1,z0),P(s0,o1,z0),[0,-1,0],col)};
 // profil convexe [a, z] épaissi : ext dans le plan de la façade, exo dans le plan perpendiculaire
 const xt=(Q,f,ax2,col,A=G.p)=>{const m=Q.length,ca=Q.reduce((s,q)=>s+q[0],0)/m,cz=Q.reduce((s,q)=>s+q[1],0)/m;for(const[e,v]of[[0,-1],[1,1]])for(let k=1;k<m-1;k+=2){const d=Q[Math.min(k+2,m-1)];face(A,f(e,...Q[0]),f(e,...Q[k]),f(e,...Q[k+1]),f(e,...d),ax2(v),col)}
  for(let k=0;k<m;k++){const a=Q[k],c=Q[(k+1)%m];if(hyp(a[0]-c[0],a[1]-c[1])<.01)continue;let da=c[1]-a[1],dz=a[0]-c[0];if(da*((a[0]+c[0])/2-ca)+dz*((a[1]+c[1])/2-cz)<0){da=-da;dz=-dz}const w=ax2(1),nn=Math.abs(w[0]*nx+w[2]*ny)>.5?N3(da,0,dz):N3(0,da,dz);face(A,f(0,...a),f(0,...c),f(1,...c),f(1,...a),nn,col)}};
 const ext=(Q,o0,o1,col,A)=>xt(Q,(e,s,z)=>at(s,e?o1:o0,H(z)),v=>N3(0,v,0),col,A),exo=(Q,s0,s1,col,A)=>xt(Q,(e,o,z)=>at(e?s1:s0,o,H(z)),v=>N3(v,0,0),col,A);
 const Zc=12.9,Zb=14.3,Zf=3.3,Zm=8.4,bas=-1.6; // corniche, haut de balustrade, sol du portique, bandeau d'étage, fondation
 // une façade : fonction (long, saillie) -> (s, o)
 const wallF=(P,len,opt)=>{const w=(a,c,o0,o1,z0,z1,col,A)=>{const q=P(a,o0),r=P(c,o1);bx(q[0],r[0],q[1],r[1],z0,z1,col,A)},V=opt.gap,seg=V?[[0,V[0]],[V[1],len]]:[[0,len]];
  const pane=(a,c,z0,z1)=>{const q=P(a,.03),r=P(c,.03),v=P(a,1),d=[v[0]-q[0],v[1]-q[1]],l=hyp(...d);face(G.w,at(q[0],q[1],H(z0)),at(r[0],r[1],H(z0)),at(r[0],r[1],H(z1)),at(q[0],q[1],H(z1)),N3(d[0]/l,d[1]/l,0),[1,1,1],GU)};
  for(const[a,c]of seg){w(a,c,-.5,0,bas,Zc,ST);const lo=opt.lo||0;w(a,c,0,.14,bas,2.35,DK);w(a,c,0,.24,2.35,2.6,TR);w(a,c,0,.12,3.75,3.95,TR);w(a,c,0,.20,Zm-.75,Zm-.5,TR);w(a,c,0,.34,Zm-.1,Zm+.14,TR);w(a,c,0,.14,Zm-.5,Zm-.1,ST);
   w(a,c,0,.18,Zc-1.25,Zc-1.05,TR);w(a,c,0,.32,Zc-.42,Zc-.2,TR);w(a,c,0,.60,Zc-.2,Zc+.06,TR)}
  const win=(c,z0,z1,hw,up)=>{const t=.26;w(c-hw-t,c-hw,0,.15,z0-t,z1+t,TR);w(c+hw,c+hw+t,0,.15,z0-t,z1+t,TR);w(c-hw,c+hw,0,.15,z1,z1+t,TR);w(c-hw-t-.1,c+hw+t+.1,0,.24,z0-t,z0,TR);pane(c-hw,c+hw,z0,z1);
   w(c-.05,c+.05,.03,.09,z0,z1,SA);for(const s of[-1,1])w(c+s*hw,c+s*(hw-.08),.03,.09,z0,z1,SA);for(const f of up?[.5]:[.36,.70])w(c-hw,c+hw,.03,.08,z0+(z1-z0)*f-.035,z0+(z1-z0)*f+.035,SA);
   if(up){for(const s of[-1,1])w(c+s*(hw+t),c+s*(hw+t+.2),0,.22,z1-.15,z1+.45,TR)}
   else{for(const s of[-1,1])w(c+s*(hw+t),c+s*(hw+t+.2),0,.34,z1-.25,z1+.42,TR);const y=z1+.42,h=hw+t+.42;w(c-h,c+h,0,.42,y,y+.13,TR);
    // petit fronton de la fenêtre
    const tr=(o,yy,r,hh,col)=>{const a=P(c-r,o),e=P(c+r,o),m=P(c,o),v=P(c,1),z=P(c,0),d=N3(v[0]-z[0],v[1]-z[1],0),f=[at(a[0],a[1],H(yy)),at(e[0],e[1],H(yy)),at(m[0],m[1],H(yy+hh))];face(G.p,f[0],f[1],f[2],f[2],d,col);const a0=P(c-r,0),e0=P(c+r,0),m0=P(c,0);for(const[i,i0]of[[a,a0],[e,e0]])face(G.p,at(i[0],i[1],H(yy)),at(m[0],m[1],H(yy+hh)),at(m0[0],m0[1],H(yy+hh)),at(i0[0],i0[1],H(yy)),[0,1,0],TR)};
    tr(.42,y+.13,h,.52,TR);tr(.43,y+.19,h-.32,.33,ST)}};
  for(const c of opt.bays){win(c,4.45,7.0,.62,false);win(c,9.35,11.2,.58,true)}
  for(const c of opt.pil||[]){w(c-.34,c+.34,0,.13,2.6,Zm-.75,ST);w(c-.42,c+.42,0,.2,Zm-1.0,Zm-.75,TR);w(c-.30,c+.30,0,.11,Zm+.14,Zc-1.25,ST);w(c-.38,c+.38,0,.17,Zc-1.45,Zc-1.25,TR)}
  // balustrade
  for(const[a,c]of opt.bal||[]){w(a,c,-.25,.18,Zc+.06,Zc+.3,TR);w(a,c,-.25,.20,Zb-.2,Zb,TR);const m=Math.max(1,Math.round((c-a)/4.3)),st=(c-a)/m;for(let k=0;k<=m;k++)w(Math.max(a,a+k*st-.45),Math.min(c,a+k*st+.45),-.22,.16,Zc+.3,Zb-.2,TR);
   for(let k=0;k<m;k++){const u0=a+k*st+.6,u1=a+(k+1)*st-.6,q=Math.round((u1-u0)/.34);for(let i=0;i<=q;i++){const u=u0+(u1-u0)*i/q;w(u-.075,u+.075,-.1,.05,Zc+.3,Zb-.2,TR)}}}};
 const bw=[7.1,11.35,15.6,19.85],pw=[9.22,13.47,17.72,C-.45],f=s=>bw.map(v=>C+s*v).concat(),V=5.0,cut=6.15;
 wallF((s,o)=>[s,o],L,{gap:[C-V,C+V],bays:f(-1).concat(f(1)),pil:pw.flatMap(v=>[C-v,C+v]),bal:[[0,C-cut],[C+cut,L]]});
 const ob=[3.4,7.7,12,16.3,20.6,24.9,29.2,33.5,37.8];
 wallF((s,o)=>[-o,-s],D,{bays:ob,pil:[.45],bal:[[0,16]]});wallF((s,o)=>[L+o,-s],D,{bays:ob,pil:[.45],bal:[[0,16]]});
 wallF((s,o)=>[s,-D-o],L,{bays:[3.5,8,12.5,18,23.3,28.6,34.2,38.7,43.2].filter(v=>v<L-1)});
 // ---- loggia
 {const d=-4.2,W=(s0,o0,s1,o1,z0,z1,v,col)=>face(G.p,at(s0,o0,H(z0)),at(s1,o1,H(z0)),at(s1,o1,H(z1)),at(s0,o0,H(z1)),v,col);W(C-V,d,C+V,d,Zf,12.2,N3(0,1,0),ST);for(const s of[-1,1])W(C+s*V,d,C+s*V,0,Zf,12.2,N3(-s,0,0),ST);
  face(G.p,at(C-V,d,H(12.1)),at(C+V,d,H(12.1)),at(C+V,3,H(12.1)),at(C-V,3,H(12.1)),[0,-1,0],TR);face(G.p,at(C-V,d,H(Zf)),at(C+V,d,H(Zf)),at(C+V,.1,H(Zf)),at(C-V,.1,H(Zf)),[0,1,0],DK);
  // porte cintrée et deux portes latérales
  const arc=(c,r,z0,z1,o,col)=>{const Q=[[c-r,z0],[c+r,z0]];for(let k=0;k<=8;k++){const t=Math.PI*k/8;Q.push([c+Math.cos(t)*r,z1+Math.sin(t)*r])}ext(Q,d,o,col)};arc(C,1.5,Zf,7.2,d+.16,TR);arc(C,1.15,Zf,7.2,d+.2,[.30,.20,.14]);bx(C-.04,C+.04,d,d+.25,Zf,8.2,IR);
  for(const s of[-1,1]){bx(C+s*2.7,C+s*4.4,d,d+.14,Zf,6.7,TR);bx(C+s*2.92,C+s*4.18,d,d+.2,Zf,6.4,[.30,.20,.14]);bx(C+s*2.5,C+s*4.6,d,d+.3,6.7,6.95,TR);bx(C+s*2.92,C+s*4.18,d,d+.12,8.6,10.6,TR);bx(C+s*3.1,C+s*4.0,d,d+.16,8.8,10.4,GR)}
  // antes et grille
  for(const s of[-1,1]){bx(C+s*V,C+s*6.05,0,.35,Zf,11.55,ST);bx(C+s*(V-.08),C+s*6.13,0,.45,11.55,12,TR);bx(C+s*(V-.08),C+s*6.13,0,.45,Zf,3.75,TR)}
  for(let k=0;k<=44;k++){const s=C-V+k*2*V/44;if(Math.abs(s-C)<1.25)continue;bx(s-.022,s+.022,-.35,-.31,Zf,5.7+(k%4?0:.35),IR)}for(const s of[-1,1])for(const z of[3.6,5.45])bx(C+s*1.25,C+s*V,-.36,-.30,z,z+.06,IR)}
 // ---- colonnes ioniques cannelées
 {const R0=.56,z0=Zf,zt=11.75,o=2.45,NF=40,ring=(cs,za,zb,ra,rb,fl,col)=>{const m=fl?NF:20;for(let k=0;k<m;k++){const r=(i,R)=>{const t=i/m*Math.PI*2,q=R*(fl&&i%2?.915:1);return[cs+Math.cos(t)*q,o+Math.sin(t)*q]},t=(k+.5)/m*Math.PI*2,a=r(k,ra),c=r(k+1,ra),e=r(k+1,rb),g=r(k,rb);face(G.p,at(a[0],a[1],H(za)),at(c[0],c[1],H(za)),at(e[0],e[1],H(zb)),at(g[0],g[1],H(zb)),N3(Math.cos(t),Math.sin(t),0),col)}};
  for(const cs of[C-5.13,C-1.71,C+1.71,C+5.13]){bx(cs-.78,cs+.78,o-.78,o+.78,z0,z0+.18,TR);ring(cs,z0+.18,z0+.26,.70,.76,0,TR);ring(cs,z0+.26,z0+.36,.76,.70,0,TR);ring(cs,z0+.36,z0+.44,.62,.62,0,DK);ring(cs,z0+.44,z0+.58,.68,.62,0,TR);
   let za=z0+.58;for(let k=1;k<=5;k++){const h=t=>z0+.58+(zt-.75-z0-.58)*t,r=t=>R0*(1-.15*t*t);ring(cs,h((k-1)/5),h(k/5),r((k-1)/5),r(k/5),1,ST)}
   ring(cs,zt-.75,zt-.62,.50,.60,0,TR);ring(cs,zt-.62,zt-.42,.60,.62,0,TR);bx(cs-.62,cs+.62,o-.50,o+.50,zt-.42,zt-.16,TR);bx(cs-.70,cs+.70,o-.66,o+.66,zt-.16,zt,TR);
   for(const s of[-1,1]){const vs=cs+s*.62,vz=zt-.52,disc=(r,oa,ob,col)=>{const Q=[];for(let k=0;k<14;k++){const t=k/14*Math.PI*2;Q.push([vs+Math.cos(t)*r,vz+Math.sin(t)*r])}ext(Q,oa,ob,col)};disc(.36,o-.58,o+.58,TR);disc(.27,o-.60,o+.60,SH);disc(.215,o-.62,o+.62,TR);disc(.13,o-.64,o+.64,SH);disc(.075,o-.66,o+.66,TR)}}}
 // ---- entablement et fronton
 {const w=6.0,b0=-.1,o1=3.0;for(const[z0,z1,e]of[[11.75,11.98,0],[11.98,12.21,.05],[12.21,12.44,.10],[12.44,12.56,.2],[12.56,13.35,.03]])bx(C-w-e,C+w+e,b0,o1+e,z0,z1,z1-z0<.15?TR:ST);
  for(let k=0;k<=46;k++){const s=C-w+k*2*w/46;bx(s-.075,s+.075,o1,o1+.17,13.38,13.55,TR)}for(const s of[-1,1])for(let k=0;k<12;k++)bx(C+s*w,C+s*(w+.17),.2+k*.25,.35+k*.25,13.38,13.55,TR);bx(C-w-.04,C+w+.04,b0,o1+.04,13.35,13.58,ST);bx(C-w-.42,C+w+.42,b0,o1+.42,13.58,13.82,TR);bx(C-w-.52,C+w+.52,b0,o1+.52,13.82,13.95,TR);
  const zb=13.95,za=16.55,hw=w+.52;ext([[C-w,zb],[C+w,zb],[C,za-.35]],-4,o1-.05,ST);
  for(const s of[-1,1]){ext([[C+s*hw,zb],[C+s*hw,zb+.14],[C,za+.14],[C,za-.12]],o1-.1,o1+.52,TR);ext([[C+s*(hw-.75),zb],[C+s*(hw-.1),zb+.02],[C,za-.10],[C,za-.36]],o1-.1,o1+.30,TR);
   ext([[C+s*(hw+.02),zb+.12],[C+s*(hw+.02),zb+.2],[C,za+.22],[C,za+.12]],-6,o1+.56,ZN,G.r)}
  // trophée du tympan : écu, faisceau, balance, palmes
  const el=(cs,cz,rx,rz,oo,col,t0=0)=>{const Q=[];for(let k=0;k<12;k++){const t=k/12*Math.PI*2,u=Math.cos(t)*rx,v=Math.sin(t)*rz;Q.push([C+cs+u*Math.cos(t0)-v*Math.sin(t0),cz+u*Math.sin(t0)+v*Math.cos(t0)])}ext(Q,o1-.06,o1+oo,col)};
  el(0,14.86,.46,.62,.16,TR);el(0,14.86,.34,.5,.2,ST);el(0,15.55,.26,.16,.2,TR);for(const s of[-1,1]){el(s*.55,14.95,.75,.06,.12,TR,s*.7);el(s*.62,14.62,.16,.16,.2,TR);el(s*.85,15.05,.13,.13,.18,TR);for(let k=0;k<6;k++){el(s*(.75+k*.24),14.32+Math.sin(k*.55)*.16,.30,.075,.13-k*.01,k%2?TR:ST,s*(.55-k*.12));el(s*(.8+k*.22),14.18+k*.015,.28,.06,.12,TR,s*(-.12+k*.03))}}
  bx(C-.03,C+.03,.6,.66,za,za+1.5,IR)}
 // ---- socle, perron de vingt marches, murs d'échiffre, lanternes
 const so=3.3,NS=20,run=6.4,sw=4.6;bx(C-6.15,C+6.15,0,so,bas,Zf,DK);bx(C-6.25,C+6.25,0,so+.08,Zf-.22,Zf+.004,TR);
 for(let k=0;k<NS;k++){const z=Zf-(k+1)*Zf/(NS+1),o0=so+k*run/NS;bx(C-sw,C+sw,o0,o0+run/NS+.03,z-.9,z,k%2?TR:[.80,.76,.69])}
 for(const s of[-1,1]){exo([[so,bas],[so+run-.4,bas],[so+run-.4,1.05],[so+.9,Zf+.75],[so,Zf+.75]],C+s*sw,C+s*(sw+.85),ST);exo([[so,Zf+.75],[so+.9,Zf+.75],[so+run-.4,1.05],[so+run-.4,1.24],[so+.94,Zf+.95],[so,Zf+.95]],C+s*(sw-.06),C+s*(sw+.92),TR);
  const c=C+s*(sw+.45),oo=so+run+.15;bx(c-.72,c+.72,oo-.72,oo+.72,bas,1.35,ST);bx(c-.84,c+.84,oo-.84,oo+.84,1.35,1.6,TR);bx(c-.84,c+.84,oo-.84,oo+.84,bas,.35,DK);bx(c-.16,c+.16,oo-.16,oo+.16,1.6,1.9,IR);bx(c-.06,c+.06,oo-.06,oo+.06,1.9,4.3,IR);bx(c-.2,c+.2,oo-.2,oo+.2,4.3,4.85,[.95,.90,.72]);bx(c-.27,c+.27,oo-.27,oo+.27,4.85,4.95,IR);bx(c-.12,c+.12,oo-.12,oo+.12,4.95,5.12,IR)}
 // ---- toits : quatre pans autour de la cour, brisés en façade
 {const e=.55,T=(q,v,col=SL)=>face(G.t,...q.map(a=>at(a[0],-a[1],H(a[2]))),v,col),zE=Zc+.25,zR=20.4,x=10,zi=17.8;
  // façade : pente douce puis pente raide
  const m=6.2,zM=17.3;T([[0,.3,zE],[L,.3,zE],[L-m,m,zM],[m,m,zM]],[0,1,0],ZN);T([[m,m,zM],[L-m,m,zM],[L-x,x,zR],[x,x,zR]],[0,1,0]);
  for(const s of[0,1]){const X=v=>s?L-v:v;T([[X(-.2),0,zE],[X(m),m,zM],[X(m),35,zM],[X(-.2),D,zE]],[0,1,0]);T([[X(m),m,zM],[X(x),x,zR],[X(x),33,zR],[X(m),35,zM]],[0,1,0]);
   T([[X(x),x,zR],[X(x),33,zR],[X(16),36,zi],[X(16),16,zi]],[0,1,0]);T([[X(m),35,zM],[X(x),33,zR],[X(16),36,zi],[X(16),36,zi]],[0,1,0]);T([[X(-.2),D+.2,zE],[X(m),35,zM],[X(16),36,zi],[X(16),D+.2,zE]],[0,1,0]);
   face(G.p,at(X(16),-16,H(3)),at(X(16),-36,H(3)),at(X(16),-36,H(zi)),at(X(16),-16,H(zi)),N3(s?-1:1,0,0),ST);
   // souches de cheminée
   bx(X(4),X(6.2),-11.3,-10.4,zM-2,20.2,[.60,.54,.48]);bx(X(3.9),X(6.3),-11.4,-10.3,20.2,20.4,TR);for(let k=0;k<4;k++)bx(X(4.25+k*.5),X(4.45+k*.5),-10.95,-10.75,20.4,20.95,[.62,.36,.27])}
  T([[x,x,zR],[L-x,x,zR],[L-16,16,zi],[16,16,zi]],[0,1,0]);
  const W=(o,z0,z1,v)=>face(G.p,at(16,o,H(z0)),at(L-16,o,H(z0)),at(L-16,o,H(z1)),at(16,o,H(z1)),N3(0,v,0),ST);W(-16,3,zi,-1);bx(16,L-16,-D,-36,3,Zc+.3,ST);bx(16,L-16,-36,-16,2.9,3,[.52,.51,.48]);bx(C-2.2,C+2.2,-36,-16,3,7.3,ZN)}
 // ---- le perron se monte à pied ; murs d'échiffre, socle et colonnes arrêtent
 const key=(X,Y)=>(Y|0)*GW+(X|0),loc=(X,Y)=>[(X-ax)*dx+(Y-ay)*dy,(X-ax)*nx+(Y-ay)*ny],sol=(s,o)=>{const q=at(s,o,0);tunW.set(key(q[0],q[2]),g0+1);lvMark(q[0],q[2])};
 for(let s=C-7;s<=C+7;s+=.4)for(let o=-1;o<=so+run+.6;o+=.4){const q=at(s,o,0),X=(q[0]|0)+.5,Y=(q[2]|0)+.5,[u,v]=loc(X,Y),h=Math.abs(u-C);if(v<-.4||(v<so?h>6:h>sw))continue;const z=v<so?Zf:Zf*(1-(v-so)/run);if(z<.05)continue;bridgeH.set(key(X,Y),H(z));lvMark(X,Y)}
 for(const s of[-1,1]){for(let o=so;o<=so+run+.6;o+=.5)sol(C+s*(sw+.5),o);for(let o=0;o<=so;o+=.5)sol(C+s*6.2,o);for(let h=sw+.6;h<6.2;h+=.5)sol(C+s*h,so);for(const v of[1.71,5.13])sol(C+s*v,2.45)}
 if(B&&B.trees)B.trees=B.trees.filter(t=>{const[u,v]=loc(t.x,t.y);return v<-1||v>so+run+1.5||Math.abs(u-C)>6.8+t.r*.6})}
