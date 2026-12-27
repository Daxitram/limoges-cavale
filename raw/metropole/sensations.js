// ---------- SENSATIONS : traces de pneus, fumée, filets de vitesse ----------
const SKN=900,skPos=new Float32Array(SKN*18),skGeo=new THREE.BufferGeometry();skGeo.setAttribute('position',new THREE.BufferAttribute(skPos,3).setUsage(THREE.DynamicDrawUsage));
const skMesh=new THREE.Mesh(skGeo,new THREE.MeshBasicMaterial({color:'#0d0d10',transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
skMesh.frustumCulled=false;skMesh.geometry.setDrawRange(0,0);scene.add(skMesh);let skI=0,skC=0,slipS=0;
// c.sk : glisse de 0 à 1, calculée par phys() pour le joueur et les poursuites
function slip(c,lv,hb,thr,fv){if(c.air||c.dead)return 0;const v=Math.abs(fv);return clamp(Math.max((Math.abs(lv)-1.6)/5,hb&&v>4?.6+v/80:0,thr<0&&fv>14?.45+fv/120:0),0,1)}
function skidUpd(dt){slipS=0;let dirty=false;for(const c of cars){if(c!==P.car&&c.mode!=='chase'&&c.mode!=='flee'){c.skw=null;continue}
  const s=c.sk||0,gv=g(c.x,c.y);if(c===P.car)slipS=gv===GRASS?0:s;
  if(gv===GRASS&&!c.air&&spd(c)>9&&Math.random()<.5){const ca=Math.cos(c.a),sa=Math.sin(c.a);parts.push({x:c.x-ca*c.t.L*.4+rnd(-.8,.8),y:c.y-sa*c.t.L*.4+rnd(-.8,.8),z:.3,vx:c.vx*.2+rnd(-1,1),vy:c.vy*.2+rnd(-1,1),l:.7,m:.7,k:'dust'})}
  if(s<.2||gv===GRASS||gv===WATER){c.skw=null;continue}
  const ca=Math.cos(c.a),sa=Math.sin(c.a),bx=c.x-ca*c.t.L*.32,by=c.y-sa*c.t.L*.32,hw=c.t.Wd*.4,w=[bx-sa*hw,by+ca*hw,bx+sa*hw,by-ca*hw];
  const o=c.skw;if(!o){c.skw=w;continue}const L=hyp(w[0]-o[0],w[1]-o[1]);if(L<.35)continue;if(L<6){const nx=-(w[1]-o[1])/L*.13,ny=(w[0]-o[0])/L*.13;
   for(const k of[0,2]){const z0=hAt(o[k],o[k+1])+.035,z1=hAt(w[k],w[k+1])+.035;skPos.set([o[k]+nx,z0,o[k+1]+ny,o[k]-nx,z0,o[k+1]-ny,w[k]+nx,z1,w[k+1]+ny,w[k]+nx,z1,w[k+1]+ny,o[k]-nx,z0,o[k+1]-ny,w[k]-nx,z1,w[k+1]-ny],skI*18);skI=(skI+1)%SKN;skC=Math.min(SKN,skC+1)}dirty=true}
  c.skw=w;if(Math.random()<s*.7){const k=Math.random()<.5?0:2;parts.push({x:w[k],y:w[k+1],z:.25,vx:c.vx*.08+rnd(-.6,.6),vy:c.vy*.08+rnd(-.6,.6),l:rnd(.5,1),m:1,k:'tyre'})}}
 if(dirty){skGeo.attributes.position.needsUpdate=true;skGeo.setDrawRange(0,skC*6)}}
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
function streaks(){const v=P.car&&!CALM?spd(P.car):0;if(v<36||view===1||FX.q)return;const f=Math.min(1,(v-36)/26),cx=W/2,cy=H*.44,R=hyp(W,H)/2;hc.lineCap='round';
 for(let i=0;i<10+f*16;i++){const a=Math.random()*6.283,r0=R*rnd(.62,.85),r1=r0+R*rnd(.05,.16)*(1+f);hc.strokeStyle='rgba(255,255,255,'+(.05+.13*f*Math.random())+')';hc.lineWidth=rnd(1,2.4);hc.beginPath();hc.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);hc.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);hc.stroke()}}
// régime moteur : six rapports, le son retombe à chaque passage de vitesse
const GEARS=[0,9,18,29,41,54,80];function engHz(s){let k=1;while(k<6&&s>GEARS[k])k++;const lo=GEARS[k-1]*.55,r=(s-lo)/(GEARS[k]-lo);return 42+clamp(r,0,1)*88+k*5}
