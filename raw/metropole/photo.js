// ---------- PHOTOS AÉRIENNES (BD ORTHO de l'IGN, 1 m par pixel) : teinte du sol, pelouses, arbres et couleur des toits ----------
async function loadPhoto(i,j){try{const r=await fetch(`metro/photo/p_${i}_${j}.jpg`);if(!r.ok)return null;return await createImageBitmap(await r.blob())}catch(e){return null}}
const greenOf=(r,g,b)=>(2*g-r-b)/(r+g+b+30);
function photoRead(b){if(!b.photo)return;const c=document.createElement('canvas');c.width=c.height=BS;const o=c.getContext('2d',{willReadFrequently:true});o.drawImage(b.photo,0,0,BS,BS);b.photo.close&&b.photo.close();b.photo=c;b.ppx=o.getImageData(0,0,BS,BS).data}
// masque de verdure, adouci par l'agrandissement au moment du dessin
function photoMask(b){const D=b.ppx;if(!D)return;const c=document.createElement('canvas');c.width=c.height=BS;const o=c.getContext('2d'),im=o.createImageData(BS,BS),M=im.data;
 for(let k=0;k<D.length;k+=4){M[k]=M[k+1]=M[k+2]=255;M[k+3]=clamp((greenOf(D[k],D[k+1],D[k+2])-.035)/.07,0,1)*255}o.putImageData(im,0,0);b.pmask=c}
function photoUse(b){const D=b.ppx;if(D){
  // toits : médiane des points pris à l'intérieur ; écartée si un arbre ou une ombre couvre le toit
  for(const q of b.B){const bb=q.bb,w=bb[2]-bb[0],h=bb[3]-bb[1],st=Math.max(1,Math.sqrt(w*h/60)),R=[];
   for(let y=bb[1]+st/2;y<bb[3];y+=st)for(let x=bb[0]+st/2;x<bb[2];x+=st){const X=q.cx+(x-q.cx)*.82,Y=q.cy+(y-q.cy)*.82,i=X-b.x0|0,j=Y-b.y0|0;if(i<0||j<0||i>=BS||j>=BS||!inPoly(X,Y,q.p))continue;const k=(j*BS+i)*4,l=D[k]*.3+D[k+1]*.59+D[k+2]*.11;if(l<48||greenOf(D[k],D[k+1],D[k+2])>.06)continue;R.push([l,D[k],D[k+1],D[k+2]])}
   if(R.length<4)continue;R.sort((a,c)=>a[0]-c[0]);const n=R.length,m=[0,0,0];let t=0;for(let k=n*.35|0;k<=n*.8&&k<n;k++){for(let z=0;z<3;z++)m[z]+=R[k][z+1];t++}
   const l=(m[0]*.3+m[1]*.59+m[2]*.11)/t;q.rc=m.map(v=>clamp((l+(v/t-l)*2.3)*1.02/255,.1,.93))}
  // arbres des jardins et des rues, là où la photo montre un feuillage sombre
  let n=0;for(let y=4;y<BS-4&&n<1100;y+=6)for(let x=4;x<BS-4&&n<1100;x+=6){const X=x+hr(b.x0+x,b.y0+y,3)*5-2.5,Y=y+hr(b.x0+x,b.y0+y,4)*5-2.5;let gs=0,l=0;
   for(const[u,v]of TRP){const k=(((Y+v)|0)*BS+((X+u)|0))*4;if(greenOf(D[k],D[k+1],D[k+2])>.05)gs++;l+=D[k+1]}if(gs<5||l/5>92)continue;
   const wx=b.x0+X,wy=b.y0+Y;let ok=true;for(const[u,v]of TRP){const z=g(wx+u*1.4,wy+v*1.4);if(z!==OPEN&&z!==GRASS){ok=false;break}}if(!ok)continue;
   b.trees.push({x:wx,y:wy,r:2+hr(wx,wy,5)*1.7});n++}}
 b.ppx=null;b.pr=1}
const TRP=[[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]];
// sol proche : gravier et herbe dessinés en détail, répartis et teintés d'après la photo
let PTMP=null;function photoGround(o,b,cx,cy){const S=CH*PXC,x=cx*CH-b.x0,y=cy*CH-b.y0;if(!PTMP){PTMP=document.createElement('canvas');PTMP.width=PTMP.height=S}
 const t=PTMP.getContext('2d');t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation='copy';t.drawImage(b.pmask,x,y,CH,CH,0,0,S,S);t.globalCompositeOperation='source-in';t.setTransform(PXC,0,0,PXC,-cx*S,-cy*S);t.fillStyle=pat(t,'grass');t.fillRect(cx*CH,cy*CH,CH,CH);
 o.fillStyle=pat(o,'base');o.fillRect(cx*CH,cy*CH,CH,CH);o.drawImage(PTMP,cx*CH,cy*CH,CH,CH)}
function photoTint(o,b,cx,cy){const d=a=>{o.globalAlpha=a;o.drawImage(b.photo,cx*CH-b.x0,cy*CH-b.y0,CH,CH,cx*CH,cy*CH,CH,CH)};o.filter='saturate(1.5)';o.globalCompositeOperation='color';d(.5);o.filter='none';o.globalCompositeOperation='soft-light';d(.42);o.globalCompositeOperation='source-over';o.globalAlpha=1}
