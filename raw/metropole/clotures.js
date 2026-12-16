// ---------- CLÔTURES : haies, palissades, murets à grille, grillages ; panneaux instanciés que les voitures cassent ----------
// [hauteur, demi-épaisseur, hauteur du dessus, vitesse gardée au choc, dégâts]
const FTY=[[1.35,.3,1.35,.93,0],[1.5,.03,1.5,.95,1],[1.45,.09,.62,.74,5],[2.8,0,0,.96,0],[1.7,0,0,.96,0]];
const ftex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;return t};
const mailles=(o,w,h,n)=>{o.strokeStyle='#8fa096';o.lineWidth=1.5;const s=w/n;for(let x=-h;x<w+h;x+=s){o.beginPath();o.moveTo(x,0);o.lineTo(x+h,h);o.moveTo(x+h,0);o.lineTo(x,h);o.stroke()}o.fillStyle='#56705f';o.fillRect(0,0,5,h);o.fillRect(0,0,w,4);o.fillRect(0,h-4,w,4)};
const FTX=[ftex(128,64,(o,w,h)=>{o.fillStyle='#476b33';o.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=Math.random();o.fillStyle=v<.45?'rgba(28,50,20,.5)':v<.8?'rgba(104,146,70,.5)':'rgba(140,176,92,.4)';o.beginPath();o.arc(Math.random()*w,Math.random()*h,1+Math.random()*2,0,7);o.fill()}}),
 ftex(128,64,(o,w,h)=>{for(let i=0;i<8;i++){const v=128+Math.random()*34|0;o.fillStyle=`rgb(${v},${v*.76|0},${v*.52|0})`;o.fillRect(i*16+1,2,14,h);o.fillStyle='rgba(50,32,18,.3)';o.fillRect(i*16+4+Math.random()*7,4,1,h)}o.fillStyle='rgba(70,48,28,.65)';o.fillRect(0,14,w,3);o.fillRect(0,46,w,3)}),
 ftex(128,64,(o,w,h)=>{const y=h*(1-.62/1.45);o.fillStyle='#b9ae9a';o.fillRect(0,y,w,h);o.fillStyle='rgba(90,80,66,.35)';for(let r=0;r<3;r++)for(let x=0;x<w;x+=26)o.fillRect(x+(r%2)*13,y+r*9+3,1.5,9);o.fillRect(0,y+11,w,1);o.fillRect(0,y+20,w,1);o.fillStyle='#e3dccc';o.fillRect(0,y,w,4);o.fillStyle='#2f3a3a';for(let x=4;x<w;x+=10)o.fillRect(x,2,3,y);o.fillRect(0,5,w,3);o.fillRect(0,y-6,w,3)}),
 ftex(128,128,(o,w,h)=>mailles(o,w,h,9)),ftex(128,96,(o,w,h)=>mailles(o,w,h,10))];
const FMAT=FTX.map(t=>{const m=new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,alphaTest:.35});m.userData.keep=1;return m});
const FGEO=FTY.map(([h,t,ch])=>{const p=[],n=[],u=[],q=(a,b,c,d,N,U)=>{p.push(...a,...b,...c,...a,...c,...d);for(let k=0;k<6;k++)n.push(...N);const[u0,v0,u1,v1]=U;u.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1)};
 const X=.5;q([-X,-.25,t],[X,-.25,t],[X,h,t],[-X,h,t],[0,0,1],[0,0,1,1]);if(t){q([X,-.25,-t],[-X,-.25,-t],[-X,h,-t],[X,h,-t],[0,0,-1],[0,0,1,1]);const v=ch/h*.93;q([-X,ch,t],[X,ch,t],[X,ch,-t],[-X,ch,-t],[0,1,0],[0,v-.06,1,v]);
  for(const s of[-1,1])q([s*X,-.25,t],[s*X,-.25,-t],[s*X,ch,-t],[s*X,ch,t],[s,0,0],[0,0,.1,v])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.userData.keep=1;return g});
const fOpen=v=>v===OPEN||v===GRASS;
function fences(b,add){const L=[[],[],[],[],[]],own=(x,y)=>x>=b.x0&&x<b.x0+BS&&y>=b.y0&&y<b.y0+BS;let tot=0;
 const put=(t,ax,ay,bx,by,need)=>{const x=(ax+bx)/2,y=(ay+by)/2;if(tot>7000||!own(x,y))return;for(const k of[0,.5,1]){const v=g(ax+(bx-ax)*k,ay+(by-ay)*k);if(need?!fOpen(v):v===ROAD||v===BLD||v===WATER)return}tot++;L[t].push({x,y,ax,ay,bx,by,t})};
 // terrains de sport : grillage haut, deux entrées
 for(const a of b.d.pitches){let per=0;const m=a.length;for(let j=0;j<m;j+=2)per+=hyp(a[(j+2)%m]-a[j],a[(j+3)%m]-a[j+1]);if(per<50||per>620)continue;let ac=0;for(let j=0;j<m;j+=2){const ax=a[j],ay=a[j+1],bx=a[(j+2)%m],by=a[(j+3)%m],l=hyp(bx-ax,by-ay),n=Math.max(1,Math.round(l/2.8));
   for(let k=0;k<n;k++){const f=(ac+l*(k+.5)/n)/per;if(Math.abs(f-.12)*per<3.2||Math.abs(f-.62)*per<3.2)continue;put(3,ax+(bx-ax)*k/n,ay+(by-ay)*k/n,ax+(bx-ax)*(k+1)/n,ay+(by-ay)*(k+1)/n,false)}ac+=l}}
 // voies ferrées en ville : grillage de chaque côté du faisceau, interrompu aux rues
 const rh=new Map();for(const r of b.d.rails){const p=resamp(r,3);for(let k=0;k<p.length;k+=2)hpush(rh,hk(p[k],p[k+1],8),[p[k],p[k+1]])}
 const near=(x,y,d)=>{const cx=x/8|0,cy=y/8|0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of rh.get((cx+i)*4096+cy+j)||[])if((q[0]-x)**2+(q[1]-y)**2<d*d)return true;return false};
 for(const r of b.d.rails){const p=resamp(r,3);for(const s of[-1,1]){const o=offset(p,s*5.2);for(let k=0;k+3<o.length;k+=2){const x=(o[k]+o[k+2])/2,y=(o[k+1]+o[k+3])/2;if(!built(x,y)||near(x,y,4.6)||lvHas(x,y))continue;const ux=-(o[k+3]-o[k+1])/3*s,uy=(o[k+2]-o[k])/3*s;if(near(x+ux*7,y+uy*7,7)||near(x+ux*16,y+uy*16,7.5)||near(x+ux*25,y+uy*25,7.5))continue;let rd=false;for(const[u,v]of TRP)if(g(x+u*2,y+v*2)===ROAD)rd=true;if(!rd)put(4,o[k],o[k+1],o[k+2],o[k+3],false)}}}
 // jardins : la clôture suit l'arrière du trottoir devant chaque maison, avec une entrée ouverte
 const hh=new Map();for(const q of b.B)if(q.area>45&&q.area<240&&q.h<7.5&&!(q.fla&3)&&q.nat!==1)hpush(hh,hk(q.cx,q.cy,30),q);
 for(const[ax,ay,bx,by,nx,ny]of b.fs||[]){const M=hyp(bx-ax,by-ay),n=Math.max(1,Math.round(M/2.4));for(let k=0;k<n;k++){const p=[0,1].map(e=>{const t=(k+e)/n;return[ax+(bx-ax)*t+nx*.4,ay+(by-ay)*t+ny*.4]}),x=(p[0][0]+p[1][0])/2,y=(p[0][1]+p[1][1])/2;
   if(!fOpen(g(x+nx*1.6,y+ny*1.6)))continue;let H=null,hd=1e9;const cx=x/30|0,cy=y/30|0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of hh.get((cx+i)*4096+cy+j)||[]){const dx=q.cx-x,dy=q.cy-y,f=dx*nx+dy*ny,s=Math.abs(-dx*ny+dy*nx);if(f>4&&f<27&&s<15&&f+s<hd){hd=f+s;H=q}}
   if(!H)continue;const st=hr(H.cx,H.cy,21);if(st>.84)continue;const al=-(H.cx-x)*ny+(H.cy-y)*nx,gate=(hr(H.cx,H.cy,22)-.5)*9;if(Math.abs(al-gate)<2.1)continue;put(st<.36?0:st<.6?1:2,p[0][0],p[0][1],p[1][0],p[1][1],true)}}
 b.fh=new Map();const dm=new THREE.Object3D(),col=new THREE.Color();dm.rotation.order='YZX';
 L.forEach((A,t)=>{if(!A.length)return;const im=new THREE.InstancedMesh(instGeo(FGEO[t],A),FMAT[t],A.length);A.forEach((q,i)=>{const z0=hG(q.ax,q.ay),z1=hG(q.bx,q.by),l=hyp(q.bx-q.ax,q.by-q.ay)||1;q.z=(z0+z1)/2;q.l=l;q.a=Math.atan2(q.by-q.ay,q.bx-q.ax);q.p=Math.atan2(z1-z0,l);q.i=i;q.im=im;dm.position.set(q.x,q.z,q.y);dm.rotation.set(0,-q.a,q.p);dm.scale.set(hyp(l,z1-z0)+.02,1,1);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);
   const v=t<2?.82+hr(q.x,q.y,t?24:23)*.3:1;im.setColorAt(i,col.setRGB(v,v,v));hpush(b.fh,hk(q.x,q.y,4),q)});im.castShadow=t<3;im.receiveShadow=true;scene.add(im);add(im)});b.fs=null}
function fenceNear(x,y,r){const b=BLK[(y/BS|0)*NBX+(x/BS|0)];if(!b||!b.fh)return null;const cx=x/4|0,cy=y/4|0;let best=null,bd=r;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const A=b.fh.get((cx+i)*4096+cy+j);if(A)for(const q of A){if(q.off)continue;const dx=q.bx-q.ax,dy=q.by-q.ay,t=clamp(((x-q.ax)*dx+(y-q.ay)*dy)/(dx*dx+dy*dy||1),0,1),d=hyp(q.ax+dx*t-x,q.ay+dy*t-y)-FTY[q.t][1];if(d<bd){bd=d;best=[q,d,x-q.ax-dx*t,y-q.ay-dy*t]}}}return best}
const FLY=[],_fd=new THREE.Object3D();_fd.rotation.order='YZX';let fSnd=0;
function fenceCar(c){for(const o of c.t.off){for(let k=0;k<4;k++){const x=c.x+Math.cos(c.a)*o,y=c.y+Math.sin(c.a)*o,h=fenceNear(x,y,c.t.r);if(!h)break;const q=h[0],T=FTY[q.t];if((c.hgt||0)>T[0])break;const v=hyp(c.vx,c.vy),d=hyp(h[2],h[3])||1,nx=h[2]/d,ny=h[3]/d;
   if(v<3.2){const m=c.t.r-h[1];c.x+=nx*m;c.y+=ny*m;const vn=c.vx*nx+c.vy*ny;if(vn<0){c.vx-=vn*nx;c.vy-=vn*ny}break}
   q.off=true;c.vx*=T[3];c.vy*=T[3];if(T[4]&&v>8)damage(c,T[4]);FLY.push({q,x:q.x,y:q.y,z:q.z+.3,vx:c.vx*rnd(.5,.8)+rnd(-2,2),vy:c.vy*rnd(.5,.8)+rnd(-2,2),vz:rnd(2,4.5),r:0,w:rnd(3,7)*(Math.random()<.5?-1:1),a:q.a,wa:rnd(-3,3)});
   if(c===P.car&&time-fSnd>.12){fSnd=time;noise(q.t===2?.28:.14,.18);shake=Math.max(shake,q.t===2?.35:.15)}
   for(let i=0;i<4;i++)parts.push({x:q.x,y:q.y,z:.7,vx:c.vx*.4+rnd(-2,2),vy:c.vy*.4+rnd(-2,2),l:.7,m:.7,k:'dust'})}}}
function fenceBody(o,r){const h=fenceNear(o.x,o.y,r);if(h){const d=hyp(h[2],h[3])||1,m=r-h[1];o.x+=h[2]/d*m;o.y+=h[3]/d*m}}
function fenceUpd(dt){for(let i=FLY.length-1;i>=0;i--){const f=FLY[i],q=f.q;f.vz-=GRAV*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.r+=f.w*dt;f.a+=f.wa*dt;const gz=hAt(f.x,f.y);let end=false;if(f.z<=gz+.1){f.z=gz+.08;end=true;f.r=Math.PI/2}
  _fd.position.set(f.x,f.z,f.y);_fd.rotation.set(f.r,-f.a,0);_fd.scale.set(q.l,1,1);_fd.updateMatrix();q.im.setMatrixAt(q.i,_fd.matrix);q.im.instanceMatrix.needsUpdate=true;if(end)FLY.splice(i,1)}}

