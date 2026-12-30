// ---------- IMAGE FINALE : occlusion, lumière volumétrique, flou de mouvement, étalonnage, reflets de l'eau, particules
// niveaux : 3 ultra (carte graphique dédiée : ombres fines, occlusion et lumière en pleine définition, reflets de la rue), 2 complets, 1 moyens (sans reflet planaire, occlusion allégée), 0 légers (image directe). Baisse seule si l'ordinateur ne suit pas.
const FX={q:2,auto:true,rt:null,pv:new THREE.Matrix4(),pv1:new THREE.Matrix4(),pc:new THREE.Vector3(),dt:.016,slow:0,n:0,blur:1};
try{const v=localStorage.getItem('lc_effets');if(v!==null&&v!=='auto'){FX.q=clamp(+v|0,0,3);FX.auto=false}}catch(e){}
if(!R3.capabilities.isWebGL2){FX.q=0;FX.auto=false}
{const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',Q=new THREE.PlaneGeometry(2,2),U={tC:{value:null},tD:{value:null},tA:{value:null},tS:{value:null},uIP:{value:new THREE.Matrix4()},uIV:{value:new THREE.Matrix4()},uPV:{value:new THREE.Matrix4()},uSM:{value:new THREE.Matrix4()},uR:{value:new THREE.Vector2()},uT:{value:0},uB:{value:0},uF:{value:new THREE.Vector4()},uCam:{value:new THREE.Vector3()},uL:{value:2}};FX.U=U;
 const H=`#include <packing>
varying vec2 u;uniform sampler2D tC,tD,tA,tS;uniform mat4 uIP,uIV,uPV,uSM;uniform vec2 uR;uniform float uT,uB,uL;uniform vec4 uF;uniform vec3 uCam;const vec3 S=${GSUN};
vec3 vp(vec2 p){float z=texture2D(tD,p).r;vec4 q=uIP*vec4(vec3(p,z)*2.-1.,1.);return q.xyz/q.w;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
 // demi-définition : R occlusion, G part de rayon éclairée par le soleil
 const A=new THREE.ShaderMaterial({uniforms:U,vertexShader:V,depthTest:false,depthWrite:false,fragmentShader:H+`void main(){vec3 P=vp(u);float d=-P.z;vec2 cell=mod(floor(gl_FragCoord.xy),4.);float n=(cell.x+cell.y*4.+.5)/16.;n=fract(n*7.);float ao=1.;
 if(d<110.){vec2 e=1./uR;vec3 a=vp(u+vec2(e.x,0.))-P,b=P-vp(u-vec2(e.x,0.)),c=vp(u+vec2(0.,e.y))-P,f=P-vp(u-vec2(0.,e.y));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(f.z)?c:f));
  float R=.45+d*.012,r=min(R/d*uIP[1][1],1.);r=min(R/(d*uIP[1][1])*.5,.09);float o=0.;int K=uL>2.5?16:uL>1.5?9:5;for(int i=0;i<16;i++){if(i>=K)break;float t=(float(i)+n)/float(K),g=(float(i)*2.4)+n*6.283;vec3 v=vp(u+vec2(cos(g)*uR.y/uR.x,sin(g))*r*sqrt(t))-P;float l=dot(v,v);o+=max(0.,dot(v,N)-.025-d*.0012)/(l+.02)*step(l,R*R*5.)*R;}
  ao=mix(clamp(1.-o/float(K)*1.25,.25,1.),1.,smoothstep(60.,110.,d));}
 vec3 w=(uIV*vec4(normalize(P),0.)).xyz;float D=min(length(P),105.),s=0.;int M=uL>2.5?20:9;for(int i=0;i<20;i++){if(i>=M)break;vec3 q=uCam+w*D*(float(i)+n)/float(M);vec4 c=uSM*vec4(q,1.);vec3 k=c.xyz/c.w;s+=(k.x<0.||k.y<0.||k.x>1.||k.y>1.)?1.:step(k.z-.0012,unpackRGBAToDepth(texture2D(tS,k.xy)));}
 s/=float(M);gl_FragColor=vec4(ao,s,clamp(D/105.,0.,1.),1.);}`});
 const C=new THREE.ShaderMaterial({uniforms:U,vertexShader:V,depthTest:false,depthWrite:false,fragmentShader:H+`
 float me(vec2 p,float d){vec2 q=(p-uF.xy)*vec2(uR.x/uR.y,1.);return step(abs(d-uF.z),uF.w)*step(length(q),uF.w*.95/max(uF.z,1.))+step(d,1.6);}
 void main(){vec3 c=texture2D(tC,u).rgb;vec3 P=vp(u);float d=-P.z;
 // flou de mouvement : chaque point suit le déplacement réel de la caméra ; la voiture ou le personnage du joueur reste net
 if(uB>0.&&me(u,d)<.5){vec4 w=uIV*vec4(P,1.),q=uPV*w;vec2 v=(u-(q.xy/q.w*.5+.5))*uB;float l=length(v*uR);if(q.w>0.&&l>1.2){v*=min(1.,uR.x*.035/l);float j=ign(gl_FragCoord.xy)-.5,k=1.;for(int i=0;i<8;i++){vec2 p=u+v*((float(i)+.5+j)/8.-.5);if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)continue;if(me(p,-vp(p).z)>.5)continue;c+=texture2D(tC,p).rgb;k+=1.;}c/=k;}}
 vec2 e=1./uR;vec3 a=vec3(0.);float k=0.;for(int i=0;i<4;i++){vec2 o=(uL>2.5?vec2(float(i-(i/2)*2),float(i/2))*2.-1.5:vec2(float(i-(i/2)*2),float(i/2))*4.-2.)*e;float w=1./(.04*d+.05+abs(vp(u+o).z-P.z));a+=texture2D(tA,u+o).rgb*w;k+=w;}a/=k;
 float lu=dot(c,vec3(.3,.59,.11));c*=mix(1.,a.r,1.-.45*smoothstep(.45,.95,lu));
 // rais de lumière dans la poussière, plus denses face au soleil
 vec3 w=normalize((uIV*vec4(P,0.)).xyz);float ph=.35+.65*pow(max(dot(w,S),0.),2.);float far=step(d,370.);float vo=(a.g-.55)*a.b*ph;c+=vec3(1.,.90,.70)*vo*.20*mix(.35,1.,far);
 // étalonnage : ombres bleu pétrole, hautes lumières dorées, contraste doux, léger vignettage
 c=max(c,0.);{float m=max(c.r,max(c.g,c.b));c*=m>.55?(.55+.43*(1.-exp(-(m-.55)/.56)))/m:1.;}lu=dot(c,vec3(.3,.59,.11));c+=mix(vec3(-.003,.003,.004),vec3(.014,.006,-.012),smoothstep(.10,.80,lu));{float g=max(0.,c.g-max(c.r,c.b));c.g-=g*.28;c.r+=g*.10;}c=mix(vec3(lu),c,mix(.74,1.06,smoothstep(.05,.40,lu)));c=mix(c,smoothstep(0.,1.,c),.16);vec2 q=u-.5;c*=1.-dot(q,q)*.34;c+=(ign(gl_FragCoord.xy+uT*60.)-.5)/255.*1.6;gl_FragColor=vec4(c,1.);}`});
 const sc=new THREE.Scene(),m=new THREE.Mesh(Q,A);m.frustumCulled=false;sc.add(m);const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);FX.pass=(mat,t)=>{m.material=mat;R3.setRenderTarget(t);R3.render(sc,oc)};FX.A=A;FX.C=C}
function fxSize(){const s=R3.getDrawingBufferSize(new THREE.Vector2()),w=s.x|0,h=s.y|0;if(FX.rt&&FX.w===w&&FX.h===h&&FX.rq===FX.q)return;FX.rq=FX.q;if(FX.rt){FX.rt.depthTexture.dispose();FX.rt.dispose();FX.ra.dispose()}FX.w=w;FX.h=h;
 const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,stencilBuffer:false},r=FX.rt=new THREE.WebGLMultisampleRenderTarget(w,h,o);r.samples=4;r.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);r.depthTexture.format=THREE.DepthFormat;r.texture.generateMipmaps=false;
 FX.ra=new THREE.WebGLRenderTarget(...(k=>[Math.max(1,w*k|0),Math.max(1,h*k|0)])(FX.q>2?Math.min(1,1920/w):Math.min(.5,(FX.q>1?720:480)/w)),{...o,depthBuffer:false})}
// ---- reflet planaire : la ville vue depuis sous l'eau, une image sur deux, seulement si une rivière est proche et devant
const WREF={rt:null,cam:new THREE.PerspectiveCamera(),m:new THREE.Matrix4(),on:0,z:0,t:0,look:-1};
MWAT.onBeforeCompile=s=>{s.uniforms.uWR=WREF.uT={value:null};s.uniforms.uWM={value:WREF.m};s.uniforms.uWO=WREF.uO={value:0};s.uniforms.uS=GFX.s;s.uniforms.uK=GFX.k;
 s.vertexShader='varying vec3 vWw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWw=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader='varying vec3 vWw;uniform sampler2D uWR,uS;uniform mat4 uWM;uniform float uWO,uK;\n'+s.fragmentShader.replace('#include <envmap_fragment>',`{vec3 V=normalize(vWw-cameraPosition);vec2 n=(texture2D(normalMap,vUv).xy+texture2D(normalMap,vUv*.37+.4).xy-1.)*.5;float dw=distance(vWw,cameraPosition);n*=1.-smoothstep(40.,220.,dw)*.75;vec3 N=normalize(vec3(n.x*.35,1.,n.y*.35)),R=reflect(V,N);R.y=abs(R.y);vec3 k=${'SKYAT(R)'};
 vec4 q=uWM*vec4(vWw,1.);vec2 p=q.xy/q.w+n*vec2(.05,.09);if(uWO>0.&&q.w>0.){vec2 b=smoothstep(vec2(0.),vec2(.04),p)*smoothstep(vec2(0.),vec2(.04),1.-p);k=mix(k,texture2D(uWR,clamp(p,.002,.998)).rgb*.94,b.x*b.y*uWO);}
 float fr=.10+.86*pow(1.-max(dot(-V,N),0.),4.);outgoingLight=mix(outgoingLight,k,fr);diffuseColor.a=mix(diffuseColor.a,1.,fr);}\n#include <envmap_fragment>`.replace('SKYAT(R)',`mix(mix(vec3(.80,.87,.92),vec3(.40,.60,.85),R.y),${TLOD}(uS,vec2(atan(R.z,R.x)/6.28318+.5,asin(clamp(R.y,0.,1.))/1.5708),2.).rgb,uK)`))};
MWAT.customProgramCacheKey=()=>'gfx-eau';
function wrefUpd(){WREF.on=0;if(FX.q<2)return;
 if(--WREF.look<0){WREF.look=12;WREF.f=0;const c=camera.position,a=camera.matrixWorld.elements,fx=-a[8],fz=-a[10],l=hyp(fx,fz)||1;let best=1e9;for(let r=6;r<150&&best>1e8;r*=1.35)for(let k=-3;k<=3;k++){const g=Math.atan2(fz,fx)+k*.16,x=c.x+Math.cos(g)*r,y=c.z+Math.sin(g)*r,w=waterZ(x,y);if(w>-1e3&&w<c.y-.2){best=r;WREF.z=w;WREF.f=1;break}}if(!WREF.f){const w=waterZ(c.x,c.z);if(w>-1e3&&w<c.y-.2){WREF.z=w;WREF.f=1}}}
 if(!WREF.f)return;WREF.on=1;if((WREF.t^=1)&&WREF.ok)return;
 const w=Math.max(320,FX.w*.42|0),h=Math.max(180,FX.h*.42|0);if(!WREF.rt||WREF.rt.width!==w||WREF.rt.height!==h){if(WREF.rt)WREF.rt.dispose();WREF.rt=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false})}
 const v=WREF.cam,c=camera.position,e=camera.matrixWorld.elements,z=WREF.z,f=new THREE.Vector3(-e[8],-e[9],-e[10]),u=new THREE.Vector3(e[4],e[5],e[6]);
 v.position.set(c.x,2*z-c.y,c.z);v.up.set(u.x,-u.y,u.z);v.lookAt(c.x+f.x,2*z-c.y-f.y,c.z+f.z);v.near=camera.near;v.far=230;v.fov=camera.fov;v.aspect=camera.aspect;v.updateProjectionMatrix();v.updateMatrixWorld();v.matrixWorldInverse.copy(v.matrixWorld).invert();
 WREF.m.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
 // rien de ce qui est sous l'eau : plan de coupe oblique
 const pl=new THREE.Plane(new THREE.Vector3(0,1,0),-z+.05).applyMatrix4(v.matrixWorldInverse),p4=new THREE.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),M4=v.projectionMatrix.elements,q=new THREE.Vector4((Math.sign(p4.x)+M4[8])/M4[0],(Math.sign(p4.y)+M4[9])/M4[5],-1,(1+M4[10])/M4[14]);p4.multiplyScalar(2/p4.dot(q));M4[2]=p4.x;M4[6]=p4.y;M4[10]=p4.z+1;M4[14]=p4.w;v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
 const sa=R3.shadowMap.autoUpdate;R3.shadowMap.autoUpdate=false;MWAT.visible=false;DUST.visible=false;skyDome.position.copy(v.position);R3.setRenderTarget(WREF.rt);R3.render(scene,v);R3.setRenderTarget(null);skyDome.position.copy(camera.position);MWAT.visible=true;DUST.visible=true;R3.shadowMap.autoUpdate=sa;WREF.ok=1}
// ---- particules : poussière et pollen dans la lumière, quelques feuilles qui tombent (tout est calculé par la carte graphique)
const DUST=(()=>{const n=340,p=new Float32Array(n*3),r=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=Math.random();p[i*3+1]=Math.random();p[i*3+2]=Math.random();r[i]=i<26?1+Math.random():Math.random()*.999}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('r',new THREE.BufferAttribute(r,1));
 const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:GFX.t,uC:{value:new THREE.Vector3()},uH:{value:600}},vertexShader:`attribute float r;uniform float uT,uH;uniform vec3 uC;varying float a,l,g;void main(){l=step(1.,r);g=fract(r*7.3);vec3 B=vec3(44.,18.,44.),w=l>.5?vec3(.7,-.75,.35):vec3(.28,-.03,.17);vec3 q=position*B+w*uT*(.6+g)+vec3(sin(uT*.7+g*40.),sin(uT*.5+g*60.)*.5,cos(uT*.6+g*50.))*(l>.5?.9:.35);q=mod(q-uC,B)-B*.5+uC+vec3(0.,2.,0.);vec4 v=viewMatrix*vec4(q,1.);float d=length(v.xyz);float s=dot(normalize(q-uC),${GSUN});a=smoothstep(1.2,3.,d)*(1.-smoothstep(13.,22.,d))*(l>.5?.95:.16+.55*pow(max(s,0.),3.));gl_Position=projectionMatrix*v;gl_PointSize=clamp((l>.5?.085:.028)*uH/d,1.,l>.5?14.:5.);}`,
 fragmentShader:`varying float a,l,g;uniform float uT;void main(){vec2 p=gl_PointCoord-.5;if(l>.5){float t=uT*(1.5+g*2.)+g*30.;p=mat2(cos(t),sin(t),-sin(t),cos(t))*p;p.y/=.25+.75*abs(sin(t*1.7));if(length(p*vec2(1.,1.9))>.46)discard;gl_FragColor=vec4(mix(vec3(.42,.46,.16),vec3(.66,.42,.16),g),a);}else{float k=1.-smoothstep(.1,.5,length(p));gl_FragColor=vec4(1.,.96,.84,a*k);}}`}));m.frustumCulled=false;m.renderOrder=5;scene.add(m);return m})();
function fxRender(dt,T){const q=FX.q;DUST.material.uniforms.uC.value.copy(camera.position);DUST.material.uniforms.uH.value=R3.domElement.height*.8;
 if(WREF.uO)WREF.uO.value=0;if(q<3&&EN.on)envSet(null);if(!q){R3.render(scene,camera);fxAuto(dt);return}
 envUpd(T);fxSize();camera.updateMatrixWorld();camera.matrixWorldInverse.copy(camera.matrixWorld).invert();wrefUpd();if(WREF.uO){WREF.uO.value=WREF.on&&WREF.ok?1:0;WREF.uT.value=WREF.rt?WREF.rt.texture:null}
 R3.setRenderTarget(FX.rt);R3.render(scene,camera);const U=FX.U;U.tC.value=FX.rt.texture;U.tD.value=FX.rt.depthTexture;U.tA.value=FX.ra.texture;U.tS.value=sun.shadow.map?sun.shadow.map.texture:null;U.uIP.value.copy(camera.projectionMatrixInverse);U.uIV.value.copy(camera.matrixWorld);U.uSM.value.copy(sun.shadow.matrix);U.uR.value.set(FX.w,FX.h);U.uT.value=time%64;U.uL.value=q;U.uCam.value.copy(camera.position);
 FX.pv1.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);const jump=FX.pc.distanceTo(camera.position)>12;U.uPV.value.copy(FX.pv);
 // obturateur ouvert la moitié d'une image à 60 par seconde, quel que soit le rythme réel
 U.uB.value=CALM||jump||!FX.blur?0:clamp(.55*(1/60)/Math.max(dt,.004),0,1.1);FX.pv.copy(FX.pv1);FX.pc.copy(camera.position);
 {const v=new THREE.Vector3(T.x,(P.car&&P.car.air?P.car.z:hAt(T.x,T.y))+.9,T.y).applyMatrix4(camera.matrixWorldInverse),z=-v.z;v.applyMatrix4(camera.projectionMatrix);U.uF.value.set(v.x*.5+.5,v.y*.5+.5,z,P.car?P.car.t.L*.62+.6:1.5)}
 FX.pass(FX.A,FX.ra);FX.pass(FX.C,null);
 // trop lent pendant plusieurs secondes : un cran de moins (jamais quand la page est cachée)
 fxAuto(dt)}
// un essai ne reste que s'il accélère vraiment le jeu : quand c'est le processeur qui limite, alléger l'image ne sert à rien
function fxAuto(dt){if(!FX.auto&&FX.q<3&&!FX.test||FX.keep||!started||document.visibilityState!=='visible'||dt>.2)return;FX.avg=FX.avg?FX.avg*.99+dt*.01:dt;FX.slow=FX.slow*.985+(dt>(FX.q>2?.0215:.031)?1:0)*.015;++FX.n;
 if(FX.test){if(FX.n>300){const ok=FX.avg<FX.test*.9;FX.test=0;if(ok)toast('Effets d’image allégés pour garder un jeu fluide (touche O pour changer)');else{fxSet(FX.q+1,true);FX.auto=false;FX.keep=1}}}
 else if(FX.q&&FX.n>420&&FX.slow>.72){const a=FX.avg;fxSet(FX.q-1,true);FX.test=a}}
const FXN=['légers','moyens','complets','ultra'];
const fxPix=()=>R3.setPixelRatio(Math.min(FX.q===1?1:1.5,devicePixelRatio||1));fxPix();
function fxSet(q,auto){FX.q=R3.capabilities.isWebGL2?q:0;fxPix();shSize();FX.keep=0;FX.n=0;FX.slow=0;FX.avg=0;FX.test=0;FX.pc.set(1e9,0,0);if(!auto){FX.auto=false;try{localStorage.setItem('lc_effets',String(FX.q))}catch(e){}toast('Effets d’image : '+FXN[FX.q])}}
addEventListener('keydown',e=>{if(e.code==='KeyO'&&!e.repeat&&started&&!/INPUT|TEXTAREA/.test(e.target.tagName))fxSet((FX.q+1)%4)});
// ---- ombres : celles du décor fixe sont gardées en mémoire ; seules celles des véhicules et des personnages sont redessinées à chaque image
// ultra : carte 5120 sur 300 m au lieu de 2048 sur 240 m, soit des ombres deux fois plus fines et plus lointaines
let SHS=2048;const SHC={rt:null,sig:NaN,x:1e9,z:0,n:0,on:R3.capabilities.isWebGL2};
function sunMove(x,z,y){if(SHC.on&&hyp(x-SHC.x,y-SHC.y)<14&&Math.abs(z-SHC.z)<12)return;SHC.x=x;SHC.y=y;SHC.z=z;SHC.sig=NaN;sun.position.set(x+70,z+160,y+110);sun.target.position.set(x,z,y);sun.target.updateMatrixWorld();sun.updateMatrixWorld()}
if(SHC.on){const SM=R3.shadowMap,go=SM.render,gl=R3.getContext(),clr=R3.clear,fb=t=>R3.properties.get(t).__webglFramebuffer;
 const copy=(a,b)=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(a));gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb(b));gl.blitFramebuffer(0,0,SHS,SHS,0,0,SHS,SHS,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)};
 SM.render=function(L,sc,cam){if(!SM.enabled||!SM.autoUpdate&&!SM.needsUpdate||!L.length)return;
  let sig=0;const fix=[];for(const b of BLK){if(!b||!b.objs)continue;for(const o of b.objs)if(o.castShadow&&o.visible&&o.parent){fix.push(o);sig=(sig*31+o.id+(o.instanceMatrix?o.instanceMatrix.version*7919+o.count:0))%2147483647}}
  const mp=sun.shadow.map;
  if(!mp||sig!==SHC.sig){const F=new Set(fix),hid=[];for(const o of sc.children)if(o.visible&&!F.has(o)&&o!==sun){o.visible=false;hid.push(o)}
   go.call(SM,L,sc,cam);for(const o of hid)o.visible=true;const m=sun.shadow.map;
   if(!SHC.rt){SHC.rt=new THREE.WebGLRenderTarget(SHS,SHS,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat});R3.setRenderTarget(SHC.rt)}
   copy(m,SHC.rt);SHC.sig=sig;SHC.n++}
  for(const o of fix)o.visible=false;R3.clear=()=>{copy(SHC.rt,sun.shadow.map);R3.state.bindFramebuffer(gl.FRAMEBUFFER,null);R3.state.bindFramebuffer(gl.FRAMEBUFFER,fb(sun.shadow.map))};
  try{go.call(SM,L,sc,cam)}finally{R3.clear=clr;for(const o of fix)o.visible=true}}}

function shSize(){const u=FX.q>2,n=u?Math.min(5120,R3.capabilities.maxTextureSize):2048,h=u?150:120,c=sun.shadow.camera;if(n===SHS)return;SHS=n;sun.shadow.mapSize.set(n,n);c.left=c.bottom=-h;c.right=c.top=h;c.updateProjectionMatrix();sun.shadow.bias=u?-.0005:-.0007;if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}if(SHC.rt){SHC.rt.dispose();SHC.rt=null}SHC.x=1e9;SHC.sig=NaN}
// ---- ultra : la rue autour du joueur est filmée dans un cube, une face par image, et se reflète sur les carrosseries et les vitres
// la chaussée (face du bas) change peu : refaite un tour sur quatre. Deux cubes : on dessine dans l'un pendant que l'autre est affiché
const EN={on:0,cc:null,rt:[],w:0,f:0,n:0,ok:0};
function envSet(t,p){EN.on=t?1:0;for(const m of SHINY)m.envMap=t||ENV;GFX.ek.value=EN.on;GFX.e.value=t||ENV;if(p)GFX.ep.value.copy(p);if(!t){EN.f=0;EN.n=0;EN.ok=0}}
function envUpd(T){if(FX.q<3)return;
 if(!EN.cc){for(let i=0;i<2;i++)EN.rt.push(new THREE.WebGLCubeRenderTarget(256,{format:THREE.RGBAFormat,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter}));EN.cc=new THREE.CubeCamera(.3,115,EN.rt[0]);EN.p=new THREE.Vector3()}
 const me=[P.mesh,P.car&&P.car.mesh].filter(o=>o&&o.visible),sa=R3.shadowMap.autoUpdate,dv=DUST.visible,cc=EN.cc;
 if(!EN.f){EN.p.set(T.x,(P.car&&P.car.air?P.car.z:hAt(T.x,T.y,T.z))+1.15,T.y);cc.position.copy(EN.p);cc.updateMatrixWorld()}
 for(const o of me)o.visible=false;DUST.visible=false;R3.shadowMap.autoUpdate=false;skyDome.position.copy(EN.p);skyDome.scale.setScalar(.3);const rt=EN.rt[EN.w];
 for(let k=EN.ok?1:12;k--;){rt.texture.generateMipmaps=EN.f===5;R3.setRenderTarget(rt,EN.f);R3.render(scene,cc.children[EN.f]);if(++EN.f===3&&EN.ok&&EN.n%8>1)EN.f=4;if(EN.f===6){EN.f=0;EN.w^=1;EN.n++;envSet(rt.texture,EN.p);if(EN.ok||EN.n>1){EN.ok=1;break}}}
 R3.setRenderTarget(null);skyDome.scale.setScalar(1);skyDome.position.copy(camera.position);R3.shadowMap.autoUpdate=sa;DUST.visible=dv;for(const o of me)o.visible=true}
shSize();
