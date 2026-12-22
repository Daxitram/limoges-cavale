// ---------- RENDU : matières, lumière et ciel (images seulement : aucune position, aucune collision) ----------
const GFX={t:{value:0}},SUND=new THREE.Vector3(70,160,110).normalize();
// image de bruits répétable, 256 px : R grain fin, G nuages doux, B feuillage
GFX.n={value:(()=>{const S=256,D=new Uint8Array(S*S*4),fb=new Float32Array(S*S);let amp=1,sum=0;
 for(let P=4;P<=64;P*=2){const L=new Float32Array(P*P).map(()=>Math.random());sum+=amp;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S*P,v=y/S*P,i=u|0,j=v|0,a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),q=(m,n)=>L[(n%P)*P+m%P];fb[y*S+x]+=amp*((q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t)}amp*=.55}
 const C=20,pt=Array.from({length:C*C},()=>[Math.random(),Math.random(),Math.random()]);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const k=y*S+x,u=x/S*C,v=y/S*C;let m=9,h=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const i=(u|0)+a,j=(v|0)+b,q=pt[((j+C)%C)*C+(i+C)%C],d=Math.hypot(i+q[0]-u,j+q[1]-v);if(d<m){m=d;h=q[2]}}
  D[k*4]=70+Math.random()*115;D[k*4+1]=Math.max(0,Math.min(255,((fb[k]/sum-.5)*1.9+.5)*255));D[k*4+2]=Math.max(0,Math.min(1,(1-m*1.05)*.7+h*.3))*255;D[k*4+3]=255}
 const t=new THREE.DataTexture(D,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})()};
const V3=(v,n=4)=>`vec3(${v.map?v.map(q=>q.toFixed(n)).join():[v.x,v.y,v.z].map(q=>q.toFixed(n)).join()})`,GSUN=V3(SUND);
// étalonnage commun : un peu plus de contraste et de couleur, hautes lumières chaudes, ombres bleutées
const GRADE='{vec3 c=clamp(gl_FragColor.rgb,0.,1.);c=mix(c,c*c*(3.-2.*c),.24);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.03);c*=mix(vec3(.965,.985,1.04),vec3(1.025,1.005,.965),smoothstep(.15,.75,l));gl_FragColor.rgb=c;}';
{const C=THREE.ShaderChunk;C.premultiplied_alpha_fragment+='\n'+GRADE;
 // brume plus lumineuse du côté du soleil
 C.fog_pars_vertex=C.fog_pars_vertex.replace('varying float fogDepth;','varying float fogDepth;varying vec3 vFogW;');C.fog_pars_fragment=C.fog_pars_fragment.replace('varying float fogDepth;','varying float fogDepth;varying vec3 vFogW;');
 C.fog_vertex=C.fog_vertex.replace('fogDepth = - mvPosition.z;','fogDepth = - mvPosition.z;vFogW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;');
 C.fog_fragment=C.fog_fragment.replace('fogColor, fogFactor',`mix(fogColor,vec3(.96,.93,.86),pow(max(dot(normalize(vFogW),${GSUN}),0.),6.)*.5), fogFactor`);
 // carrosseries et vitres : reflets plus forts en vue rasante
 C.envmap_fragment=C.envmap_fragment.split('specularStrength * reflectivity').join('reflectivity*(.13+.87*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6))')}
// décor réfléchi par les voitures : ciel, façades claires, chaussée
const ENV=(()=>{const S=128,F=k=>{const c=document.createElement('canvas');c.width=c.height=S;const o=c.getContext('2d');
  if(k===2){o.fillStyle='#6f9fd0';o.fillRect(0,0,S,S);for(let i=0;i<14;i++){o.fillStyle='rgba(255,255,255,.35)';o.beginPath();o.ellipse(Math.random()*S,Math.random()*S,10+Math.random()*22,5+Math.random()*9,0,0,7);o.fill()}}
  else if(k===3){o.fillStyle='#3b3d42';o.fillRect(0,0,S,S)}
  else{const q=o.createLinearGradient(0,0,0,S);q.addColorStop(0,'#7eaad6');q.addColorStop(.49,'#dfe8ee');q.addColorStop(.5,'#5a5b5e');q.addColorStop(1,'#3b3d42');o.fillStyle=q;o.fillRect(0,0,S,S);for(let x=0;x<S;){const w=10+Math.random()*22,h=8+Math.random()*20;o.fillStyle=['#a89a86','#8e7f6e','#b9ad99','#7d6a5c'][Math.random()*4|0];o.fillRect(x,S/2-h,w,h+2);x+=w}}
  return c};const t=new THREE.CubeTexture([0,1,2,3,4,5].map(F));t.needsUpdate=true;return t})();
const shiny=(m,r)=>{m.envMap=ENV;m.combine=THREE.MixOperation;m.reflectivity=r;return m};
// détail ajouté dans le programme de la carte graphique : sol, mur, vitre, feuillage
function detail(m,k){m.onBeforeCompile=s=>{s.uniforms.uN=GFX.n;s.uniforms.uT=GFX.t;const leaf=k==='leaf';
  s.vertexShader='varying vec3 vW;varying vec3 vWn;varying vec3 vO;varying vec3 vOn;varying float vR;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vOn=normal;vR=0.;'+(leaf?'\n#ifdef USE_INSTANCING\nvR=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.71);transformed.xz+=vec2(sin(uT*1.1+vR*40.),cos(uT*.9+vR*30.))*.022*(position.y+1.)+sin(uT*2.6+position.yx*5.+vR*20.)*.008;\n#endif':''))
   .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n{vec4 q=vec4(transformed,1.);vWn=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;vWn=mat3(instanceMatrix)*objectNormal;\n#endif\nvW=(modelMatrix*q).xyz;}');
  let f='varying vec3 vW;varying vec3 vWn;varying vec3 vO;varying vec3 vOn;varying float vR;uniform sampler2D uN;\n'+s.fragmentShader;const col=x=>f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+x);
  if(k==='sol'){// netteté des marquages, grain de l'enrobé et brins d'herbe, taches larges
   f=f.replace('#include <map_fragment>','#include <map_fragment>\n{float d=distance(vW,cameraPosition);vec3 b=texture2D(map,vUv,2.).rgb;diffuseColor.rgb=clamp(diffuseColor.rgb+(diffuseColor.rgb-b)*.75*(1.-smoothstep(25.,70.,d)),0.,1.);vec3 c=diffuseColor.rgb;float gr=smoothstep(.02,.10,c.g-max(c.r,c.b)),lu=dot(c,vec3(.34));float a=texture2D(uN,vW.xz*.83).r-.5,w=texture2D(uN,vW.xz*.021).g-.5;vec4 q=texture2D(uN,vW.xz*.25);float e=q.r-.5,l=q.b-.45;float am=mix(.62,.34,smoothstep(.35,.7,lu));diffuseColor.rgb*=1.+a*am+e*am*.7+w*.22+l*gr*.55;diffuseColor.rgb+=vec3(.05,.03,-.02)*w*gr;}')}
  if(k==='mur'||k==='vitre'){col('{vec2 t=normalize(vec2(-vWn.z,vWn.x)+vec2(1e-5,0.));vec2 p=abs(vWn.y)>.5?vW.xz:vec2(dot(vW.xz,t),vW.y);float a=texture2D(uN,p*.7).r-.5,w=texture2D(uN,p*vec2(.055,.017)).g-.5;diffuseColor.rgb*=1.+a*.20+w*.28;}')}
  if(k==='vitre'){f=f.replace('#include <envmap_fragment>',`if(gls>.01){vec3 V=normalize(vW-cameraPosition),N=normalize(vWn);if(dot(V,N)>0.)N=-N;vec3 R=reflect(V,N);float fr=.22+.70*pow(1.-abs(dot(V,N)),3.);vec3 k=mix(vec3(.82,.88,.92),vec3(.42,.62,.86),clamp(R.y*1.7,0.,1.));k=mix(k,vec3(1.),smoothstep(.5,.75,texture2D(uN,R.xz/(abs(R.y)+.35)*.16).g)*.5);k=mix(vec3(.36,.34,.32),k,smoothstep(-.06,.14,R.y+(texture2D(uN,vW.xz*.02+R.xz*.3).g-.5)*.3));outgoingLight=mix(outgoingLight,k*(.55+.45*getShadowMask()),fr*gls);}\n#include <envmap_fragment>`);
   col('float gls=clamp((1.-texelColor.a)*2.,0.,1.);{vec2 c=floor(vUv);float h=fract(sin(dot(c,vec2(12.98,78.2))+vColor.r*91.)*437.5),r=smoothstep(.0,.02,fract(vUv.y)-.79+h*.42);diffuseColor.rgb=mix(diffuseColor.rgb,mix(texelColor.rgb*(.6+.5*h),vec3(.70,.66,.58),h>.45?r*.8:0.),gls);diffuseColor.a=1.;}')}
  if(leaf)col(`{vec3 on=normalize(vOn),n=pow(abs(on),vec3(4.));n/=n.x+n.y+n.z;vec3 p=vO*.62+vR*7.;float s=texture2D(uN,p.zy).b*n.x+texture2D(uN,p.xz).b*n.y+texture2D(uN,p.xy).b*n.z;float rim=abs(dot(normalize(vWn),normalize(cameraPosition-vW)));if(s<.64*(1.-smoothstep(.30,.86,rim)))discard;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.74)*vec3(1.08,1.,.92)*(.50+1.0*s)*mix(.60,1.22,smoothstep(-.7,.95,vO.y+on.y*.25));}`);
  s.fragmentShader=f};m.customProgramCacheKey=()=>'gfx-'+k;return m}
// ciel : dégradé, soleil et nuages qui dérivent lentement
const SKYM=new THREE.ShaderMaterial({uniforms:{uN:GFX.n,uT:GFX.t},side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform sampler2D uN;uniform float uT;void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,${GSUN}),0.);vec3 c=mix(vec3(.769,.847,.910),vec3(.25,.47,.76),pow(y,.6));c=mix(c,vec3(.96,.93,.86),pow(s,6.)*.5);
 if(y>.015){vec2 u=v.xz/(y+.16)*.085+uT*vec2(.0011,.0005);float n=texture2D(uN,u).g*.58+texture2D(uN,u*2.7+.3).g*.28+texture2D(uN,u*7.1).g*.14,m=texture2D(uN,u+${`vec2(${SUND.x.toFixed(3)},${SUND.z.toFixed(3)})`}*.03).g*.58+texture2D(uN,(u+${`vec2(${SUND.x.toFixed(3)},${SUND.z.toFixed(3)})`}*.03)*2.7+.3).g*.28+.07;float a=smoothstep(.50,.70,n)*smoothstep(.015,.20,y);c=mix(c,mix(vec3(.74,.79,.86),vec3(1.,.99,.97),clamp(.62+(n-m)*2.6,0.,1.)),a*.88);}
 c+=vec3(1.,.92,.76)*(smoothstep(.9994,.9998,s)+pow(s,220.)*.35);gl_FragColor=vec4(c,1.);${GRADE}}`});
// formes arrondies des personnages, à l'échelle d'un cube de 1 m : membre, buste
const lathe=(P,n)=>new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(p[0],p[1])),n);
const LIMB=lathe([[.001,-.5],[.36,-.47],[.46,-.34],[.5,.25],[.43,.40],[.27,.48],[.001,.5]],8),BUST=lathe([[.42,-.5],[.45,-.05],[.5,.2],[.48,.34],[.36,.44],[.001,.5]],12),SHOE=new THREE.SphereGeometry(.5,8,5);
// feuillage : sept touffes de 20 faces au lieu d'une boule de 80 ; les bords sont découpés par la carte graphique
const CROWN2=(()=>{const P=[],N=[],v=new THREE.Vector3(),q=new THREE.Quaternion();
 [[0,.05,0,.74],[.46,-.10,.16,.56],[-.30,-.14,.42,.56],[-.22,-.06,-.46,.58],[.26,.34,-.30,.52],[-.30,.40,.10,.50],[.16,.56,.20,.46]].forEach(([x,y,z,r],k)=>{const p=new THREE.IcosahedronGeometry(1,0).attributes.position;q.setFromEuler(new THREE.Euler(k*1.3,k*2.1,k*.7));
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize().applyQuaternion(q);P.push(x+v.x*r*1.12,y+v.y*r*1.02,z+v.z*r*1.12);N.push(v.x,v.y,v.z)}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));return g})();
const BAND=new THREE.CylinderGeometry(.5,.485,1,14);
