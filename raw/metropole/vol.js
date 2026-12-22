// ---------- EN L'AIR : une voiture qui vole ne touche que ce qui est à sa hauteur ----------
const CARH={bus:3.1,pompier:3,benne:2.9,van:2.25,ambulance:2.4,suv:1.7,pickup:1.75,super1:1.2,super2:1.2,hyper:1.2,cabrio:1.3};
const topOf=o=>o.t?CARH[o.type]||1.45:1.75;
// vrai si l'un passe au-dessus de l'autre ; deux voitures posées : seulement si elles sont à deux niveaux (pont, tunnel)
function above(a,b){const fa=a.air&&a.hgt>.15,fb=b.air&&b.hgt>.15;if(!fa&&!fb)return apart(a,b);const u=fa?a.z:a.gh0??a.z,v=fb?b.z:b.gh0??b.z;return u!==undefined&&v!==undefined&&Math.abs(u-v)>topOf(u>v?b:a)}
// retomber sur le toit d'une voiture : on rebondit au lieu de la percuter comme un mur
function onRoof(a,b,nx,ny){const za=a.air?a.z:a.gh0,zb=b.air?b.z:b.gh0;if(za===undefined||zb===undefined)return false;const u=za>zb?a:b,l=u===a?b:a,d=Math.abs(za-zb),h=topOf(l);if(!u.air||d<h-.7||d>h)return false;
 const imp=Math.max(0,(l.air?l.vz:0)-u.vz),s=u===a?1:-1;u.z=(u===a?zb:za)+h+.02;u.hgt=u.z-u.gh0;u.vz=clamp(imp*.35,1.2,3);u.vx+=nx*s*1.2;u.vy+=ny*s*1.2;l.sq=Math.min(.14,.04+imp*.012);
 if(imp>4){damage(l,imp*1.5);damage(u,imp*.6)}
 if(a===P.car||b===P.car){const o=a===P.car?b:a;crash(Math.max(3,imp*.7));shake=Math.max(shake,Math.min(.5,imp/16));if(o===SV.foe)SV.grit-=imp*1.6;if(o.hist)stBump(o,imp);if(o.driver==='police')copRam(o,u===P.car?imp:0,u===P.car?0:imp,imp)}
 return true}
// hauteur affichée en vol, puis le plus haut point du saut pendant deux secondes
const ALT={t:0,m:0,up:false};
function altUpd(dt){const c=P.car,el=$('alt'),f=n=>n.toFixed(1).replace('.',',')+' m',on=!!c&&!!c.air&&c.hgt>.4;
 if(on){if(!ALT.up)ALT.m=0;ALT.m=Math.max(ALT.m,c.hgt);ALT.t=2;el.textContent='Hauteur '+f(c.hgt)}else{ALT.t=c?ALT.t-dt:0;el.textContent=ALT.t>0&&ALT.m>=.8?'Saut '+f(ALT.m):''}ALT.up=on}
// repère au sol, juste sous la voiture : plus elle est haute, plus il est petit et clair
const ALTM=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const o=c.getContext('2d'),q=o.createRadialGradient(64,64,10,64,64,60);q.addColorStop(0,'rgba(10,12,20,.75)');q.addColorStop(.7,'rgba(10,12,20,.5)');q.addColorStop(1,'rgba(10,12,20,0)');o.fillStyle=q;o.fillRect(0,0,128,128);o.strokeStyle='rgba(242,194,48,.95)';o.lineWidth=5;o.beginPath();o.arc(64,64,50,0,7);o.stroke();
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.visible=false;m.matrixAutoUpdate=false;scene.add(m);return m})();
const _ax=new THREE.Vector3(),_ay=new THREE.Vector3(),_az=new THREE.Vector3();
function altRender(){const c=P.car,h=c&&c.air?c.hgt:0;if(!(ALTM.visible=h>.4))return;const ca=Math.cos(c.a),sa=Math.sin(c.a),z=c.gh0,H=(x,y)=>hAt(c.x+x,c.y+y,z),k=1.25-Math.min(.45,h*.05);
 _ax.set(ca,clamp((H(ca*1.5,sa*1.5)-H(-ca*1.5,-sa*1.5))/3,-.6,.6),sa).normalize();_az.set(-sa,clamp((H(-sa,ca)-H(sa,-ca))/2,-.6,.6),ca);_ay.crossVectors(_az,_ax).normalize();_az.crossVectors(_ax,_ay);
 ALTM.matrix.makeBasis(_ax.multiplyScalar(c.t.L*k),_ay,_az.multiplyScalar(c.t.Wd*1.35*k)).setPosition(c.x,z+.07,c.y);ALTM.material.opacity=clamp(1-h*.05,.55,1)*clamp((h-.4)*4,0,1)}
