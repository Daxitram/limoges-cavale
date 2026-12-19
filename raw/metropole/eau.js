// ---------- EAU : fond creusé, surface, conduite dans l'eau ----------
// d.eau = lignes [j, i0, niveaux cm (différences), profondeurs dm] sur une grille de 4 m
const WGS=4;
function waterPrep(b){const E=b.d.eau;if(!E)return;const n=BS/WGS+1,Z=b.wz=new Float32Array(n*n).fill(-1e4),D=b.wd=new Float32Array(n*n);for(const[j,i0,z,d]of E){let v=0;for(let k=0;k<z.length;k++){v+=z[k];const c=j*n+i0+k;Z[c]=v/100-.25;D[c]=d[k]/10}}b.d.eau=null}
// niveau et profondeur prévue en un point ; null hors de l'eau
const _wl=[0,0];
function waterIn(b,x,y){const n=BS/WGS+1,fx=clamp((x-b.x0)/WGS,0,n-1.001),fy=clamp((y-b.y0)/WGS,0,n-1.001),i=fx|0,j=fy|0,tx=fx-i,ty=fy-j,k=j*n+i,D=b.wd,Z=b.wz;if(!(D[k]||D[k+1]||D[k+n]||D[k+n+1]))return null;
 let s=0,w=0,d=0;for(const[c,q]of[[k,(1-tx)*(1-ty)],[k+1,tx*(1-ty)],[k+n,(1-tx)*ty],[k+n+1,tx*ty]]){d+=D[c]*q;if(Z[c]>-1e3){s+=Z[c]*(q+1e-6);w+=q+1e-6}}_wl[0]=s/w;_wl[1]=d;return _wl}
// terrain : le fond descend depuis la berge ; les rues et leurs abords ne bougent pas
function waterCarve(b,F,N,MX){if(!b.wd)return;
 // une rue plus basse que l'eau reste au sec : le niveau baisse autour d'elle
 {const n=BS/WGS+1;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const c=j*N+i;if(MX[c]<.5)continue;const q=waterIn(b,b.x0+i*FS,b.y0+j*FS);if(!q||q[0]<F[c]-.12)continue;const I=Math.min(n-2,i*FS/WGS|0),J=Math.min(n-2,j*FS/WGS|0);for(const k of[J*n+I,J*n+I+1,J*n+n+I,J*n+n+I+1])if(b.wz[k]>F[c]-.2)b.wz[k]=F[c]-.2}}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=waterIn(b,b.x0+i*FS,b.y0+j*FS);if(!q||q[1]<=0)continue;const c=j*N+i,z=F[c],u=clamp(q[1]/.3,0,1),m=1-Math.min(1,MX[c]),t=z+(Math.min(z,q[0])-z)*u-q[1];F[c]=z+(t-z)*m}}
// altitude de la surface au-dessus d'un point, ou -1e4
function waterZ(x,y){const b=BLK[clamp(y/BS|0,0,NBY-1)*NBX+clamp(x/BS|0,0,NBX-1)];if(!b||!b.wd||!b.fz||x<b.x0||y<b.y0)return-1e4;const q=waterIn(b,x,y);return q?q[0]:-1e4}
// hauteur d'eau au-dessus de z ; rien dans un tunnel ni sur un pont
function wetAt(x,y,z){const w=waterZ(x,y);return w<-1e3||inTun(x,y,z)?0:Math.max(0,w-z)}
const FORD={sport:.4,gt:.4,super1:.35,super2:.35,hyper:.35,mini:.45,bus:.8,van:.65,suv:.8,pickup:.8,benne:.95,pompier:.95,ambulance:.65};
const fordOf=c=>FORD[c.type]||(c.t.L>6?.8:.55);
// effet de l'eau sur une voiture : freinage, moteur, dégâts ; renvoie [gaz, direction]
function wetCar(c,thr,steer,dt){const D=c.z===undefined?0:wetAt(c.x,c.y,c.z),was=c.wet||0;c.wet=D;if(c.drown&&c.hp>0)c.drown=0;
 if(D<.06){c.fill=Math.max(0,(c.fill||0)-dt*.4);c.wetW=0;return c.drown?[0,steer]:[thr,steer]}
 if(c.air&&c.hgt>.3)return[thr,steer];
 const v=hyp(c.vx,c.vy),h=Math.min(D,1.5);
 if(was<.06&&v>4||D-was>.25&&v>6)splash(c,v,h);
 const k=Math.exp(-h*(.35+.075*v)*dt);c.vx*=k;c.vy*=k;
 if(v>2.5&&Math.random()<dt*Math.min(90,v*9)){const ca=Math.cos(c.a),sa=Math.sin(c.a),s=Math.random()<.5?-1:1,f=rnd(-.4,.45)*c.t.L,o=s*c.t.Wd*.5;wdrop(c.x+ca*f-sa*o,c.y+sa*f+ca*o,c.z+D,-sa*s*v*.16+c.vx*.35,ca*s*v*.16+c.vy*.35,1+v*.13)}
 if(D>.45&&c.fire>0)c.fire=0;
 const over=D-fordOf(c);if(over>0&&!c.dead){const me=c===P.car;if(me&&!c.wetW){c.wetW=1;toast('Trop profond : le moteur prend l’eau, sortez de là !');blip(220,.2,'sawtooth',.05)}
  c.hp-=(1.5+over*8)*dt;if(c.hp<=0){c.hp=0;if(!c.drown){c.drown=1;if(me){toast('Moteur noyé ! Appuyez sur E pour sortir et nager jusqu’à la berge.');blip(110,.5,'sawtooth',.06)}}}
  if(c.drown&&Math.random()<dt*5)parts.push({x:c.x+rnd(-1,1),y:c.y+rnd(-.8,.8),z:0,g:c.z+D,vx:0,vy:0,l:.7,m:.7,k:'drop',vz:.8});thr*=.45}
 else if(over<-.12)c.wetW=0;
 if(c.flt){thr*=.5;steer*=.45}
 return c.drown?[0,steer*.3]:[thr,steer]}
// une voiture flotte quelques secondes, puis se remplit et coule
function floatZ(c,gh,dt){const w=waterZ(c.x,c.y);c.flt=0;if(w<-1e3||w-gh<1||inTun(c.x,c.y,gh)||c.z!==undefined&&c.z>w+.6)return gh;c.fill=Math.min(3,(c.fill||0)+dt*(c.drown?.9:.2));const z=w-.55-c.fill;if(z<=gh+.05)return gh;c.flt=1;return z+Math.sin(time*2.1+c.x*.1)*.05}
function wdrop(x,y,g0,vx,vy,vz){parts.push({x:x+rnd(-.2,.2),y:y+rnd(-.2,.2),z:.05,g:g0,vx:vx+rnd(-.8,.8),vy:vy+rnd(-.8,.8),vz:vz*rnd(.6,1.2),l:.9,m:.9,k:'drop'})}
function splash(c,v,h){const n=Math.min(46,6+v*1.6*Math.min(1,h+.4)),g0=c.z+h;for(let i=0;i<n;i++){const a=rnd(-1.5,1.5)+c.a,r=rnd(.5,1);wdrop(c.x+Math.cos(a)*c.t.L*.45,c.y+Math.sin(a)*c.t.L*.45,g0,Math.cos(a)*v*.4*r,Math.sin(a)*v*.4*r,2+v*.16)}if(c===P.car){noise(Math.min(.35,.08+v*.012),.55);if(v>12)shake=Math.max(shake,Math.min(.5,v/60))}}
// à pied : on patauge, puis on nage
const SWIM=1.25;
function wadeF(){const D=wetAt(P.x,P.y,hAt(P.x,P.y,pz(P)));P.swim=D>SWIM;if(P.swim&&!P.swimT){P.swimT=1;toast('Vous nagez : regagnez la berge.')}if(D<.1)P.swimT=0;return D>SWIM?.5:1-Math.min(.5,D*.45)}
function swimZ(p,z){const w=waterZ(p.x,p.y);return w-z>SWIM&&!inTun(p.x,p.y,z)?w-SWIM:z}
// surface : relief de vaguelettes animé, plus opaque en profondeur
const WNRM=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const o=c.getContext('2d'),im=o.createImageData(n,n),H=new Float32Array(n*n),W=[[1,2,0],[3,-1,1],[-2,4,2.2],[5,3,.7],[-4,-6,3.1],[7,-2,4],[2,9,5.2]];for(let y=0;y<n;y++)for(let x=0;x<n;x++){let h=0;for(const[a,b,f]of W)h+=Math.sin((a*x+b*y)/n*6.28318+f)/(1+hyp(a,b)*.35);H[y*n+x]=h}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n],dy=H[((y+1)%n)*n+x]-H[((y+n-1)%n)*n+x],l=Math.hypot(dx,dy,1.1),k=(y*n+x)*4;im.data[k]=128-dx/l*127;im.data[k+1]=128+dy/l*127;im.data[k+2]=128+1.1/l*127;im.data[k+3]=255}o.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;return t})();
const MWAT=new THREE.MeshPhongMaterial({vertexColors:true,transparent:true,depthWrite:false,normalMap:WNRM,normalScale:new THREE.Vector2(.26,.26),specular:'#4d5d66',shininess:45});MWAT.userData.keep=1;
function waterAnim(t){WNRM.offset.set(t*.018%1,t*.011%1)}
function buildWater(b,add){if(!b.wd)return;const n=BS/WGS+1,D=b.wd,Z=b.wz,ix=new Int32Array(n*n).fill(-1),Ps=[],C=[],U=[],No=[],I=[];
 const v=(i,j)=>{const k=j*n+i;if(ix[k]>=0)return ix[k];const x=b.x0+i*WGS,y=b.y0+j*WGS,d=D[k],w=Z[k],h=hG(x,y);Ps.push(x,d>0?w:Math.min(w,h-.12),y);const u=clamp(d/2.2,0,1);C.push(.33-.20*u,.50-.22*u,.50-.13*u,d>0?.5+.36*u:.42);U.push(x/13+Math.sin(y/37)*.25,y/13+Math.sin(x/41)*.25);No.push(0,1,0);return ix[k]=Ps.length/3-1};
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const k=j*n+i;if(!(D[k]||D[k+1]||D[k+n]||D[k+n+1]))continue;{const m=Math.min(Z[k],Z[k+1],Z[k+n],Z[k+n+1]);if(m<-1e3||Math.max(Z[k],Z[k+1],Z[k+n],Z[k+n+1])-m>1)continue}const a=v(i,j),c=v(i+1,j),e=v(i,j+1),f=v(i+1,j+1);I.push(a,e,c,c,e,f)}
 if(!I.length)return;const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(Ps,3));ge.setAttribute('color',new THREE.Float32BufferAttribute(C,4));ge.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));ge.setAttribute('normal',new THREE.Float32BufferAttribute(No,3));ge.setIndex(I);const m=new THREE.Mesh(ge,MWAT);m.receiveShadow=true;m.renderOrder=2;scene.add(m);add(m)}
