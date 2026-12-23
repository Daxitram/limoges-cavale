// distance d'affichage : on ne dessine que ce qui peut se voir avant la brume
const VIEWD=380;let visX=1e9,visY=1e9,visN=0,farX=1e9,farY=1e9;
function visUpd(){const x=camera.position.x,y=camera.position.z;
 // quartiers de 1 km : hors de portée, leurs objets ne partent plus à la carte graphique (marge : ponts et toits qui débordent)
 if(--visN<0||hyp(x-visX,y-visY)>15){visN=20;visX=x;visY=y;for(const b of BLK){if(!b||!b.objs)continue;const d=hyp(Math.max(0,b.x0-x,x-b.x0-BS),Math.max(0,b.y0-y,y-b.y0-BS)),v=d<VIEWD+100;for(const o of b.objs)o.visible=v}}
 // relief lointain : seulement les mailles proches, au lieu des 545 000 triangles de toute la métropole
 if(FAR&&hyp(x-farX,y-farY)>60){farX=x;farY=y;const d=M.cdem,s=d.step,R=VIEWD+150,ix=FAR.m.geometry.index,I=ix.array;let n=0;
  const i0=Math.max(0,Math.floor((x-R)/s)),i1=Math.min(d.nx-1,Math.ceil((x+R)/s)),j0=Math.max(0,Math.floor((y-R)/s)),j1=Math.min(d.ny-1,Math.ceil((y+R)/s));
  for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const a=j*d.nx+i;I[n++]=a;I[n++]=a+d.nx;I[n++]=a+1;I[n++]=a+1;I[n++]=a+d.nx;I[n++]=a+d.nx+1}
  FAR.m.geometry.setDrawRange(0,n);ix.updateRange.offset=0;ix.updateRange.count=n;ix.needsUpdate=n>0}}
// n'envoie que les lignes du relief modifiées par un quartier, pas les 270 000 points
function farSend(ps,a,b){const u=ps.updateRange;if(u.count>0){b=Math.max(b,u.offset+u.count);a=Math.min(a,u.offset)}u.offset=a;u.count=b-a;ps.needsUpdate=true}
