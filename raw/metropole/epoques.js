// ---------- façades par époque : douze modèles, trois états chacun (ouvert, volets ou stores fermés, porte d'entrée)
// une seule texture à couches ; une seconde porte le relief (R, G), la rugosité (B) et l'occlusion (A). Le modèle est codé dans uv.x : (modèle + 2) x 64.
const FBW=[3.2,2.4,2.8,2.6,2.8,3.8,3.6,4.2,4,3.8,2.8,2.6,4.2],FACN=12;
const facDraw=(()=>{const TAU=6.2832;return function(st,vr){
 const mk=()=>{const c=document.createElement('canvas');c.width=c.height=256;const o=c.getContext('2d');o.scale(4,4);return o},o=mk(),q=mk();
 const zr=(z,r)=>`rgb(${z*255|0},${r*255|0},0)`,F=(x,y,w,h,c,z=.6,r=.9)=>{o.fillStyle=c;o.fillRect(x,y,w,h);q.fillStyle=zr(z,r);q.fillRect(x,y,w,h)};
 const sh=(x,y,w,h,a=.22)=>{o.fillStyle=`rgba(40,32,26,${a})`;o.fillRect(x,y,w,h)};
 const G=(x,y,w,h)=>{o.clearRect(x,y,w,h);const g=o.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(74,88,106,.5)');g.addColorStop(1,'rgba(36,44,56,.5)');o.fillStyle=g;o.fillRect(x,y,w,h);q.fillStyle=zr(.12,.08);q.fillRect(x,y,w,h)};
 const L=(x0,y0,x1,y1,w,c,z,r)=>{for(const[k,s]of[[o,c],[q,zr(z,r)]]){k.strokeStyle=s;k.lineWidth=w;k.beginPath();k.moveTo(x0,y0);k.lineTo(x1,y1);k.stroke()}};
 // fenêtre : ébrasement, dormant, carreaux
 const win=(x,y,w,h,c,nx,ny,b=1.1)=>{F(x,y,w,h,c,.32,.5);const pw=(w-b*(nx+1))/nx,ph=(h-b*(ny+1))/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)G(x+b+i*(pw+b),y+b+j*(ph+b),pw,ph);sh(x,y,w,1.4,.35);sh(x,y,1,h,.25)};
 const surr=(x,y,w,h,t,c,z=.72)=>{sh(x-t+.6,y+h+t-.2,w+2*t,1.2);F(x-t,y-t,w+2*t,h+2*t,c,z)};
 const louv=(x,y,w,h,c)=>{sh(x+w-.2,y+1,1.1,h);F(x,y,w,h,c,.8,.7);for(let k=y+2;k<y+h-2;k+=1.7){o.fillStyle='rgba(20,18,16,.30)';o.fillRect(x+1,k,w-2,.7);q.fillStyle=zr(.66,.7);q.fillRect(x+1,k,w-2,.7)}F(x,y+h*.5-.6,w,1.3,c,.82,.7)};
 const plank=(x,y,w,h,c)=>{sh(x+w-.2,y+1,1.1,h);F(x,y,w,h,c,.8,.8);for(let k=x+w/3;k<x+w-.5;k+=w/3){o.fillStyle='rgba(20,18,16,.35)';o.fillRect(k,y,.4,h);q.fillStyle=zr(.7,.8);q.fillRect(k,y,.4,h)}sh(x,y+4,w,1.1,.3);sh(x,y+h-5,w,1.1,.3)};
 const roll=(x,y,w,h,f,c)=>{F(x,y,w,h*f,c,.42,.55);for(let k=y+1.4;k<y+h*f-.4;k+=1.5){sh(x,k,w,.35,.25)}F(x,y+h*f-1,w,1,'#cfcfca',.46,.5)};
 const rail=(x,y,w,h,c)=>{for(let k=x;k<=x+w;k+=1.9)L(k,y,k,y+h,.45,c,.92,.4);L(x,y,x+w,y,1,c,.95,.4);L(x,y+h,x+w,y+h,.7,c,.95,.4);for(let k=x+1;k<x+w-1;k+=3.8){for(const[g,s]of[[o,c],[q,zr(.93,.4)]]){g.strokeStyle=s;g.lineWidth=.4;g.beginPath();g.arc(k+.95,y+h*.5,1.3,0,TAU);g.stroke()}}};
 const door=(x,y,w,h,c,k)=>{F(x,y,w,h,c,.36,.6);sh(x,y,w,1.2,.4);if(k!==2)G(x+1.4,y+1.4,w-2.8,6);const n=k===1?1:2,pw=(w-1.2*(n+1))/n;for(let i=0;i<n;i++)for(const[a,b]of[[.24,.36],[.64,.30]]){const px=x+1.2+i*(pw+1.2),py=y+h*a;o.fillStyle='rgba(0,0,0,.22)';o.fillRect(px,py,pw,h*b);F(px+.5,py+.5,pw-1,h*b-1,c,.42,.6)}F(x+w*.5+1,y+h*.56,.8,2.4,'#c9b06a',.6,.2)};
 const gr=(n,a)=>{for(let i=0;i<n;i++){const v=Math.random()<.5?40:255,x=Math.random()*64,y=Math.random()*64;o.fillStyle=`rgba(${v},${v},${v},${a})`;o.fillRect(x,y,1+Math.random()*4,.4+Math.random())}};
 const D=vr===2,B=vr===1,base=st===10?2:st===11?3:st===12?7:st,wd=st===10?'#6f8590':st===11?'#7e8f86':st===12?'#e9e6de':null;
 F(0,0,64,64,'#fbf8f2');
 if(base===1){// pan de bois : poteaux, sablières, décharges
  F(0,0,64,64,'#f3e9d4',.5,.95);gr(170,.07);const W='#5d4532',V='#6b5140';const bm=(x,y,w,h,c)=>{F(x,y,w,h,c,.72,.85);for(let i=0;i<4;i++)sh(x+(w>h?0:Math.random()*w),y+(w>h?Math.random()*h:0),w>h?w:.3,w>h?.3:h,.22)};
  L(5,58,16,10,3.6,V,.70,.85);L(59,58,48,10,3.6,V,.70,.85);bm(0,0,64,4.6,W);bm(0,59.5,64,4.5,W);bm(0,0,2.4,64,W);bm(61.6,0,2.4,64,W);bm(17,4,3.6,56,V);bm(43.4,4,3.6,56,V);
  if(D){bm(17,8,30,3,W);door(21,11,22,53,'#5a3b28',2)}else{bm(17,43,30,3.4,W);bm(17,10,30,3,W);bm(31,46,3,14,V);if(B)plank(20.6,13,22.8,30,'#7a5a42');else win(20.6,13,22.8,30,'#e6dcc8',2,3)}}
 else if(base===2){// enduit à la chaux, encadrement de granit
  gr(220,.06);const gq='#cdc6ba',x=22,w=20,y=D?12:13,h=D?52:36;sh(x-5,y-4,w+11,h+7,.10);for(let k=0;k<9;k++){const yy=y-4+k*(h+7)/9,t=k%2?3:5.4,c=['#cbc4b7','#bfb8ac','#d4cdc1'][k%3];F(x-t,yy+.25,w+2*t,(h+7)/9-.5,c,.68,.95)}
  if(D)door(x,y,w,h,wd||'#6b4a33',1);else{F(x-5.6,y+h,w+11.2,3,gq,.8);if(B){plank(x,y,w/2-.3,h,wd||'#a59784');plank(x+w/2+.3,y,w/2-.3,h,wd||'#a59784')}else{win(x,y,w,h,'#efe9dc',2,3);plank(x-13.5,y,9.4,h,wd||'#a59784');plank(x+w+4.1,y,9.4,h,wd||'#a59784')}}}
 else if(base===3){// XIXe : pierre, bandeau, corniche de fenêtre, garde-corps en fonte, persiennes
  for(let r=0;r<8;r++){sh(0,r*8,64,.45,.13);q.fillStyle=zr(.54,.9);q.fillRect(0,r*8,64,.5);for(let k=0;k<3;k++){const x=(k*24+(r%2)*12)%64;sh(x,r*8,.4,8,.11);q.fillRect(x,r*8,.5,8)}}
  F(0,0,64,3.4,'#efe8da',.84);sh(0,3.4,64,1.3,.24);const x=21,w=22,y=13,h=D?51:43;surr(x,y,w,h,3,'#eee7d8',.74);F(x-5,y-7,w+10,3.2,'#f2ecdf',.92);sh(x-5,y-3.8,w+10,1,.3);
  if(D)door(x,y,w,h,'#31463c',2);else{if(B){louv(x,y,w/2-.2,h,wd||'#dcd8cc');louv(x+w/2+.2,y,w/2-.2,h,wd||'#dcd8cc')}else{win(x,y,w,h,'#f4efe4',2,3);louv(x-14,y,10.6,h,wd||'#dcd8cc');louv(x+w+3.4,y,10.6,h,wd||'#dcd8cc')}rail(x-1,y+h-13,w+2,12.4,'#22252a')}}
 else if(base===4){// brique, chaînes et linteaux clairs, frise de céramique
  F(0,0,64,64,'#d9c9b4',.5,.95);const n=24,bh=64/n;for(let r=0;r<n;r++)for(let k=0;k<9;k++){const x=k*8-(r%2)*4,j=(k+(r%2?0:0))%8,s=Math.sin((r*8+j)*12.98)*437.5,f=s-Math.floor(s);F(x+.3,r*bh+.25,7.4,bh-.5,`rgb(${142+f*34|0},${82+f*22|0},${64+f*18|0})`,.62,.88)}
  F(0,0,64,3.2,'#e4dac6',.8);sh(0,3.2,64,1.1,.3);for(let k=0;k<8;k++){F(k*8+1,4.6,6,4.4,k%2?'#3f7f8c':'#e9e1cd',.7,.2);F(k*8+2.8,5.8,2.4,2,k%2?'#e8c35a':'#3a6f9a',.74,.2)}
  const x=21.5,w=21,y=17,h=D?47:37;F(x-3,y-5,w+6,5,'#e8decb',.76);F(x+w/2-2.4,y-6.4,4.8,6.4,'#f1e9d9',.84);for(let k=0;k<5;k++)F(x-(k%2?2:4),y+k*h/5+.3,w+(k%2?4:8),h/5-.6,'#e2d7c3',.7);
  if(D)door(x,y,w,h,'#4b2f26',2);else{F(x-4,y+h,w+8,3,'#e8decb',.84);if(B){louv(x,y,w/2-.2,h,'#c9d0c8');louv(x+w/2+.2,y,w/2-.2,h,'#c9d0c8')}else{win(x,y,w,h,'#f3eee3',2,3);rail(x,y+h-10,w,9.4,'#2a2b2f')}}}
 else if(base===5){// années 30 : baies larges, bandeaux, briquettes, ferronnerie géométrique
  gr(260,.06);F(0,0,64,2,'#efe6d6',.8);for(let k=0;k<3;k++){F(0,52+k*3.2,64,2.2,'#b9785c',.68,.85);for(let i=0;i<9;i++)sh(i*7.2+(k%2)*3.6,52+k*3.2,.4,2.2,.3)}
  const x=D?20:15,w=D?24:34,y=12,h=D?52:33;surr(x,y,w,h,2.4,'#efe7d8');F(x-3,y-5.2,w+6,3.2,'#b9785c',.78);if(D){door(x,y,w,h,'#5d3a2a',1);for(let k=0;k<4;k++)L(x+3,y+10+k*5,x+w-3,y+10+k*5,.6,'#24262b',.7,.3)}
  else{F(x-3.4,y+h,w+6.8,2.8,'#ece4d5',.86);win(x,y,w,h,'#f1ece0',3,1);for(let i=1;i<3;i++);F(x,y+8.5,w,1.1,'#f1ece0',.34,.5);if(B)roll(x,y,w,h,.62,'#c7b79c');else{L(x+2,y+h-7,x+w-2,y+h-7,.8,'#26282c',.9,.3);for(let k=x+3;k<x+w-2;k+=4.6){L(k,y+h-7,k,y+h,.6,'#26282c',.9,.3);L(k,y+h,k+2.3,y+h-7,.4,'#26282c',.9,.3)}}}}
 else if(base===6){// grands immeubles d'après-guerre : panneaux de béton
  gr(200,.05);F(0,0,64,2.6,'#dcdad3',.72);for(const[x,y,w,h]of[[0,0,.8,64],[63.2,0,.8,64],[0,2.6,64,.7]]){sh(x,y,w,h,.38);q.fillStyle=zr(.35,.95);q.fillRect(x,y,w,h)}
  F(6,44,52,15,'#c3cbce',.52,.7);for(let k=10;k<58;k+=4)sh(k,44,.4,15,.16);const x=8,w=48,y=13,h=30;if(D){F(6,10,52,54,'#d7d5ce',.5);win(10,12,44,52,'#7d8488',3,1,1.4);F(30,12,1.4,52,'#7d8488',.4,.4)}else{F(x-1.6,y-1.6,w+3.2,h+3.2,'#e9e7e1',.7);win(x,y,w,h,'#e9e9e5',3,1,1.3);if(B)roll(x,y,w,h,.7,'#d8d2bf');F(x-2,y+h,w+4,1.8,'#d5d3cc',.84)}}
 else if(base===7){// pavillon : enduit projeté, appui, volets battants
  gr(520,.075);const x=21,w=22,y=16,h=D?48:27,c=wd||'#7d5236';if(D){surr(x,y,w,h,1.8,'#f3efe6',.68);door(x,y,w,h,wd?'#f0eee8':'#6d452c',1)}else{F(x-2,y-3.4,w+4,3.4,'#ece7db',.68);F(x-3,y+h,w+6,2.6,'#dfd9cc',.86);sh(x-3,y+h+2.6,w+6,1.2,.25);if(B){plank(x,y,w/2-.2,h,c);plank(x+w/2+.2,y,w/2-.2,h,c)}else{win(x,y,w,h,'#f6f4ee',2,1);plank(x-12.4,y,11,h,c);plank(x+w+1.4,y,11,h,c)}}}
 else if(base===8){// immeubles 1975-2000 : portes-fenêtres, garde-corps pleins, bandes teintées
  gr(260,.06);F(0,0,64,3,'#e9ddc6',.76);sh(0,3,64,.8,.25);F(50,3,14,61,'#d9b48c',.56);sh(49.6,3,.6,61,.3);const x=11,w=32,y=10,h=54;win(x,y,w,h,D?'#5b6167':'#f3f1ec',2,1,1.5);if(B)roll(x,y,w,h,.58,'#e4e0d5');if(!D){F(x-4,44,w+8,14,'#efe6d4',.86);F(x-5,42.6,w+10,1.6,'#c9cdd0',.96,.3);sh(x-4,58,w+8,1.4,.35)}}
 else{// après 2000 : baies décalées, menuiseries sombres, panneaux de bardage
  gr(120,.04);const c='#3c4146';F(0,0,64,.6,'#d5d5d2',.45);if(D){F(6,6,52,58,'#8a8f93',.52,.4);win(10,9,30,55,c,2,1,1.2);F(43,9,13,55,'#a98a63',.6,.6);for(let k=12;k<64;k+=3)sh(43,k,13,.4,.3)}
  else if(B){F(4,8,28,48,'#9aa0a3',.54,.45);for(let k=8;k<56;k+=4)sh(4,k,28,.4,.22);win(9,12,18,44,c,1,1,1.2);win(42,20,14,16,c,1,1,1)}
  else{F(30,8,30,48,'#b08d62',.54,.7);for(let k=8;k<56;k+=2.6)sh(30,k,30,.4,.25);win(34,12,22,44,c,2,1,1.2);roll(34,12,22,44,.18,'#4a4f54');win(8,14,14,30,c,1,1,1);for(let k=0;k<5;k++)L(34,38+k*4,56,38+k*4,.5,'#8d9296',.95,.3)}}
 return[o.canvas,q.canvas]}})();
const FACT=(()=>{if(!R3.capabilities.isWebGL2)return null;const S=256,P=S*S,Z=FACN*3,A=new Uint8Array(P*4*Z),B=new Uint8Array(P*4*Z),H=new Float32Array(P),T=new Float32Array(P),U=new Float32Array(P);
 const box=(I,O,dx,r)=>{const st=dx?1:S,ot=dx?S:1;for(let a=0;a<S;a++){let s=0;for(let k=-r;k<=r;k++)s+=I[a*ot+((k+S)%S)*st];for(let i=0;i<S;i++){O[a*ot+i*st]=s/(2*r+1);s+=I[a*ot+((i+r+1)%S)*st]-I[a*ot+((i-r+S)%S)*st]}}};
 for(let m=0;m<FACN;m++)for(let v=0;v<3;v++){const[c,q]=facDraw(m+1,v),a=c.getContext('2d').getImageData(0,0,S,S).data,b=q.getContext('2d').getImageData(0,0,S,S).data,o=(m*3+v)*P*4;
  for(let i=0;i<P;i++)H[i]=b[i*4]/255+(a[i*4]*.5+a[i*4+1]*.5)/255*.10;box(H,T,true,9);box(T,U,false,9);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,d=o+((S-1-y)*S+x)*4,dx=(H[y*S+(x+1)%S]-H[y*S+(x+S-1)%S])*2.6,dy=(H[((y+1)%S)*S+x]-H[((y+S-1)%S)*S+x])*2.6,l=1/Math.sqrt(dx*dx+dy*dy+1);
   for(let k=0;k<4;k++)A[d+k]=a[i*4+k];B[d]=128-dx*l*127;B[d+1]=128+dy*l*127;B[d+2]=b[i*4+1];B[d+3]=255*Math.max(.35,Math.min(1,1-Math.max(0,U[i]-H[i])*1.15))}}
 return[A,B].map(D=>{const t=new THREE.DataTexture2DArray(D,S,S,Z);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ANISO;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null};return t})})();
if(FACT){const f=MAT.w.onBeforeCompile;MAT.w.onBeforeCompile=s=>{f(s);s.uniforms.uFC={value:FACT[0]};s.uniforms.uFN={value:FACT[1]};s.fragmentShader='uniform highp sampler2DArray uFC;uniform highp sampler2DArray uFN;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec4 texelColor;{float m=floor(vUv.x/64.)-2.;vec2 a=dFdx(vUv),b=dFdy(vUv);if(m<.5)texelColor=textureGrad(map,vUv,a,b);else{vec2 c=floor(vUv);float h=fract(sin(dot(c,vec2(41.3,17.9)))*437.5);bool d=m>16.5;vec3 q=vec3(fract(vUv),(d?m-17.:m-1.)*3.+(d?2.:h<.27?1.:0.));texelColor=textureGrad(uFC,q,a,b);gT=textureGrad(uFN,q,a,b);gU=1.;}}
 texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;`)};MAT.w.customProgramCacheKey=()=>'gfx-facades'}
// choix du modèle : époque, matériau, hauteur
function facStyle(b,hsh){if(!FACT||!b.era)return 0;const e=b.era,w=b.wm,h=b.h,k=hsh%10;
 if(e<=2&&w===6)return 1;if(e===1)return k<6?2:10;
 if(e===2)return w===4&&k<6?4:h>8?(k<7?3:11):k<5?2:10;
 if(e===3)return w===4&&k<7?4:5;if(e===4)return h>=9?6:k<6?7:12;if(e===5)return h>=9?8:k<5?7:12;return h>=6.5||k<6?9:12}
