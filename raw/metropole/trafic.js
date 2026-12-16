// ---------- SUIVI DE ROUTE : la voiture suit le segment où elle est, sans jamais se raccrocher à la chaussée d'en face ----------
const rhash=new Map(); // tous les tracés, un repère tous les 20 m : [arête, segment]
function roadHash(i,p){for(let k=2;k<p.length;k+=2){const l=hyp(p[k]-p[k-2],p[k+1]-p[k-1]),n=Math.max(1,Math.ceil(l/20));for(let t=0;t<n;t++){const f=(t+.5)/n;hpush(rhash,hk(p[k-2]+(p[k]-p[k-2])*f,p[k-1]+(p[k+1]-p[k-1])*f,25),[i,k/2])}}}
const endDir=(e,n,out)=>{const p=e.pts,m=p.length,A=e.a===n?[0,2]:[m-2,m-4];const a=Math.atan2(p[A[1]+1]-p[A[0]+1],p[A[1]]-p[A[0]]);return out?a:a+Math.PI}; // cap en quittant (out) ou en atteignant le carrefour n
function nextEdge(c,n){if(c.mode==='chase'&&PAR[n]!==undefined&&PAR[n]>=0){const ei=PAR[n];return[ei,E[ei].a===n?1:-1]}
 const cur=E[c.e],h=cur?endDir(cur,n,false):c.a,fast=cur&&cur.ow;
 let all=ADJ[n].filter(ei=>ei!==c.e&&(c.mode==='chase'||canGo(ei,n))),opts=all.filter(ei=>Math.abs(wrap(endDir(E[ei],n,true)-h))<2.1);
 if(!opts.length&&!fast)opts=all.length?all:ADJ[n].filter(ei=>c.mode==='chase'||canGo(ei,n)); // demi-tour seulement au fond d'une impasse
 if(!opts.length)return null;let ei=pick(opts);
 if(c.mode==='flee'){let bs=-1e9;for(const q of opts){const e=E[q],m=e.a===n?e.b:e.a,A=NODES[n],B=NODES[m];let sc=Math.random()*40+Math.min(e.w,9)*4;if(ADJ[m].length<2)sc-=300;sc+=clamp(hyp(B.x-P.x,B.y-P.y)-hyp(A.x-P.x,A.y-P.y),-60,60);if(sc>bs){bs=sc;ei=q}}}
 return[ei,E[ei].a===n?1:-1]}
// se rattacher : le segment le plus proche, dans le bon sens et au bon niveau
function snap(c){const R=c.mode==='flee'?120:40,r=Math.ceil(R/25),cx=c.x/25|0,cy=c.y/25|0,free=c.mode==='chase';let best=null,bs=1e9;const seen=new Set();
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const v of rhash.get((cx+i)*4096+cy+j)||[]){const K=v[0]*4096+v[1];if(seen.has(K))continue;seen.add(K);const e=E[v[0]],p=e.pts,k=v[1]*2,ax=p[k-2],ay=p[k-1],dx=p[k]-ax,dy=p[k+1]-ay,t=clamp(((c.x-ax)*dx+(c.y-ay)*dy)/(dx*dx+dy*dy||1),0,1),d=hyp(ax+dx*t-c.x,ay+dy*t-c.y);if(d>R)continue;
  const al=Math.cos(Math.atan2(dy,dx)-c.a);let s=d;if(e.ow&&!free){if(al<-.2){if(e.cls<=1)continue;s+=40}else s+=(1-al)*8}else s+=(1-Math.abs(al))*8;
  if(c.gh0!==undefined&&lvHas(c.x,c.y)){const lo=hG(c.x,c.y),up=c.gh0-lo>2?1:c.gh0-lo<-2?-1:0;if(up!==e.lv&&(up||e.lv))s+=25}
  if(s<bs){bs=s;best=[v[0],v[1],al]}}
 if(!best)return false;const e=E[best[0]],n=e.pts.length/2;let dir;if(free&&DST.length){const da=DST[e.a]??1e9,db=DST[e.b]??1e9;dir=db<da?1:-1}else dir=e.ow?1:best[2]>=0?1:-1;
 setRoute(c,best[0],dir,dir>0?best[1]:n-best[1]);return true}
function follow(c,dt,maxV,stop){if(c.end)return steerTo(c,c.x+Math.cos(c.a)*9,c.y+Math.sin(c.a)*9,0,true,dt);if(c.e<0&&!snap(c))return steerTo(c,c.x+Math.cos(c.a)*9,c.y+Math.sin(c.a)*9,0,true,dt);
 const look=3+spd(c)*.35;let p,m,tx,ty,ax,ay,dx,dy,L,s,off;
 for(let it=0;;it++){p=c.pts;m=p.length/2;tx=p[c.k*2];ty=p[c.k*2+1];ax=p[c.k*2-2];ay=p[c.k*2-1];dx=tx-ax;dy=ty-ay;L=hyp(dx,dy)||.01;dx/=L;dy/=L;s=(c.x-ax)*dx+(c.y-ay)*dy;off=Math.abs(-(c.x-ax)*dy+(c.y-ay)*dx);
  if(it>30||hyp(tx-c.x,ty-c.y)>=look&&s<L)break;if(c.k<m-1){c.k++;continue}
  const n=c.dir>0?E[c.e].b:E[c.e].a,ne=nextEdge(c,n);if(!ne){c.end=true;break}setRoute(c,ne[0],ne[1],1)}
 if(off>(c.mode==='flee'?60:22)||s<-60)c.e=-1;
 // on vise un point de la voie devant soi : la voiture reste dans sa file même sur un long segment
 const wx=tx,wy=ty,ah=Math.max(s,0)+Math.max(9,look*1.7);let gx=tx,gy=ty;if(ah<L){gx=ax+dx*ah;gy=ay+dy*ah}
 let v=maxV;const k2=Math.min(c.k+2,m-1),a1=Math.atan2(dy,dx),near=hyp(wx-c.x,wy-c.y)<25+spd(c)*1.6;
 if(near&&k2>c.k&&Math.abs(wrap(Math.atan2(p[k2*2+1]-wy,p[k2*2]-wx)-a1))>.7)v=Math.min(v,c.mode==='flee'?10:8);if(c.yl){gx-=dy*c.yl;gy+=dx*c.yl}
 steerTo(c,gx,gy,v,stop,dt)}
