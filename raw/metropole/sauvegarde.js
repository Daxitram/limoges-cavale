// ---------- SAUVEGARDE : dans le navigateur, toutes les 5 s, à la fermeture de la page, et à la demande (touche P) ----------
const SAVE='lc_partie';let saveT=5,saveOff=false,SG=null;
function saveRead(){try{const s=JSON.parse(localStorage.getItem(SAVE)||'null');return s&&s.v===1&&isFinite(s.x+s.y+s.money)&&s.x>60&&s.y>60&&s.x<GW-60&&s.y<GH-60&&M.base!==0?s:null}catch(e){return null}}
function saveGame(say){if(!started||saveOff||freeze>0||P.hp<=0){if(say)toast('Impossible de sauvegarder maintenant');return false}
 const c=P.car&&!P.car.dead&&!(P.car.fire>0)&&!P.car.cab?P.car:null,T=P.car||P,q=roadAt(T.x,T.y),s={v:1,t:Date.now(),money:Math.round(P.money),hp:Math.max(20,Math.round(P.hp)),x:+T.x.toFixed(2),y:+T.y.toFixed(2),a:+T.a.toFixed(3),z:(h=>isFinite(h)&&h!==null?+h.toFixed(2):null)(P.car?P.car.gh0:P.z),heat:Math.round(heat),view,muted,
  lieu:(q&&q[3])||communeAt(T.x,T.y)||'',car:c?{type:gk(c),col:c.col,hp:Math.max(15,Math.round(c.hp)),own:c.own||0}:null,gar:{n:GAR.n,own:GAR.own,wait:Math.ceil(GAR.wait)},job:SV.job,wp:GPS.wp?{x:GPS.wp.x,y:GPS.wp.y,ex:GPS.wp.ex,ey:GPS.wp.ey,n:GPS.wp.n}:null};
 if((J.st==='go'||J.st==='offer')&&J.kind!=='cavale'&&J.from)s.j={st:J.st,kind:J.kind,from:J.from.n,to:J.to&&J.to.n,timer:Math.round(J.timer),cargo:J.cargo,pay:J.pay,mt:$('mt').textContent,md:$('md').textContent};
 try{localStorage.setItem(SAVE,JSON.stringify(s));if(say){toast('Partie sauvegardée');blip(820,.1)}return true}catch(e){if(say)toast('Sauvegarde refusée par le navigateur');return false}}
function saveTick(dt){saveT-=dt;if(saveT<=0){saveT=5;saveGame(false)}}
addEventListener('pagehide',()=>saveGame(false));document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame(false)});
addEventListener('keydown',e=>{if(e.code==='KeyP'&&started&&!e.repeat&&!mapOpen&&!jobsOpen)saveGame(true)});
$('savebtn').onclick=()=>{$('savebtn').blur();saveGame(true)};
// remise en place : appelée quand le quartier est construit
function saveApply(){const s=SG;P.money=s.money;P.hp=s.hp;P.a=s.a;heat=Math.max(0,s.heat||0);stars=starsOf(heat);view=s.view?1:0;muted=!!s.muted;if(s.wp)GPS.wp=s.wp;if(s.gar&&Array.isArray(s.gar.own)){GAR.wait=clamp(+s.gar.wait||0,0,SELLT);GAR.own=s.gar.own.filter(o=>catOf(o.type));GAR.n=s.gar.n||0}
 let x=s.x,y=s.y,z=s.z??undefined;if(z!==undefined&&Math.abs(hAt(x,y,z)-z)>2)z=undefined;if(cSol(x|0,y|0,z)){const v=nearestVert(x,y,200);if(v){x=E[v[0]].pts[v[1]*2];y=E[v[0]].pts[v[1]*2+1];z=undefined}}
 P.x=x;P.y=y;P.z=z;if(s.car&&!s.job&&TY[s.car.type]){const c=mkCar(s.car.type,x,y,s.a,'player');c.col=s.car.col;c.hp=s.car.hp;c.own=GAR.own.some(o=>o.id===s.car.own)?s.car.own:0;c.keep=true;if(z!==undefined)c.z=c.gh0=z;P.car=c}}
function saveStart(){const s=SG;if(!s)return;if(s.job&&JB.some(j=>j.id===s.job)&&!stars){svStart(s.job);return}
 const j=s.j;if(!j)return;const f=POI.find(q=>q.n===j.from),t=j.to&&POI.find(q=>q.n===j.to);if(!f||j.st==='go'&&!t)return;Object.assign(J,{st:j.st,kind:j.kind,from:f,to:t||null,timer:j.timer,cargo:j.cargo,pay:j.pay});setJob(j.mt,j.md)}
function saveTitle(){if(!SG)return;const d=new Date(SG.t);$('play').textContent='Continuer';$('saveinfo').textContent=`Partie du ${d.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})} à ${d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})} · ${SG.money} €${SG.lieu?' · '+SG.lieu:''}`;const b=$('newgame');b.hidden=false;let sure=false;
 b.onclick=()=>{if(!sure){sure=true;b.textContent='Effacer la partie et recommencer ?';return}saveOff=true;try{localStorage.removeItem(SAVE);localStorage.removeItem('lc_metiers')}catch(e){}location.reload()}}
