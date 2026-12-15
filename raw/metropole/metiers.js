// ---------- MÉTIERS ----------
// Un service = un véhicule + des missions qui s'enchaînent. SV.step(dt) est la mission en cours, SV.tgt l'objectif affiché.
const JB=[
 {id:'police',n:'Policier',v:'police',c:'#2f62d8',d:'Poursuivez les chauffards et rattrapez les voleurs à pied.',k:'G : sirène'},
 {id:'pompier',n:'Pompier',v:'pompier',c:'#d3161c',d:'Éteignez les feux de bâtiments et de voitures avec la lance du camion.',k:'G : sirène · F ou clic : eau'},
 {id:'ambulance',n:'Ambulancier',v:'ambulance',c:'#1f9d55',d:'Prenez en charge les blessés et foncez à l’hôpital, sans secousses.',k:'G : sirène'},
 {id:'bus',n:'Chauffeur de bus',v:'bus',c:'#d99a00',d:'Suivez la ligne, marquez les arrêts, conduisez en douceur.',k:'Arrêt complet pour ouvrir les portes'},
 {id:'taxi',n:'Taxi',v:'taxi',c:'#30343c',d:'Déposez vos clients. Plus vous êtes rapide, plus le pourboire est gros.',k:'Klaxon : H'},
 {id:'colis',n:'Livreur',v:'van',c:'#8a5a2b',d:'Cinq colis à distribuer avant la fin du temps.',k:'Arrêtez-vous devant chaque adresse'},
 {id:'benne',n:'Éboueur',v:'benne',c:'#3f8f4a',d:'Videz les bacs du quartier, un par un.',k:'Arrêtez-vous à côté de chaque bac'}];
const RANK=[[0,'Débutant',1],[4,'Confirmé',1.2],[10,'Chef',1.5]],URG=['police','pompier','ambulance'];
const SV={job:null,veh:null,st:'',tgt:null,step:null,hold:0,cool:0,foe:null,grit:0,malT:-9,care:100,npcs:[],objs:[],done:{}};
try{SV.done=JSON.parse(localStorage.getItem('lc_metiers')||'{}')||{}}catch(e){}
const svRank=id=>RANK.filter(r=>(SV.done[id]||0)>=r[0]).pop();
let jobsOpen=false;
function toggleJobs(on){on=on===undefined?!jobsOpen:on;if(on&&(!started||freeze>0||mapOpen))return;jobsOpen=on;if(on&&document.pointerLockElement)document.exitPointerLock();for(const k in K)K[k]=false;$('jobs').hidden=!on;$('jobq').hidden=!SV.job;
 if(on){const box=$('joblist');box.textContent='';JB.forEach((j,i)=>{const b=document.createElement('button'),n=SV.done[j.id]||0;b.style.setProperty('--jc',j.c);if(SV.job===j.id)b.className='on';const t=document.createElement('b');t.textContent=(i+1)+'. '+j.n;const sm=document.createElement('small');sm.textContent=svRank(j.id)[1]+' · '+n+' mission'+(n>1?'s':'')+' · '+j.k;b.append(t,j.d,sm);b.onclick=()=>svStart(j.id);box.appendChild(b)})}}
$('jobbtn').onclick=()=>{$('jobbtn').blur();toggleJobs()};$('jobx').onclick=()=>toggleJobs(false);$('jobq').onclick=()=>{svQuit('Service terminé.');toggleJobs(false)};
$('tG').addEventListener('touchstart',e=>{e.preventDefault();gyro()},{passive:false});
$('tW').addEventListener('touchstart',e=>{e.preventDefault();K.water=true},{passive:false});$('tW').addEventListener('touchend',()=>K.water=false);
function gyro(){const c=P.car;if(!c||!URG.includes(c.type))return;c.gyro=!c.gyro;toast(c.gyro?'Sirène en marche : la circulation se range':'Sirène coupée')}

// point sur la chaussée entre d0 et d1 mètres de T, rue d'au moins w mètres ; sx, sy : bord du trottoir de droite
function spot(T,d0,d1,w=5,ok){for(let t=0;t<160;t++){const a=Math.random()*6.283,d=rnd(d0,d1),v=nearestVert(T.x+Math.cos(a)*d,T.y+Math.sin(a)*d,t<90?60:200);if(!v)continue;const e=E[v[0]];if(e.w<(t<120?w:4)||e.len<25||e.cls<=0)continue;
  const n=e.pts.length/2,i=clamp(v[1],1,n-1),ax=e.pts[i*2-2],ay=e.pts[i*2-1],bx=e.pts[i*2],by=e.pts[i*2+1],x=(ax+bx)/2,y=(ay+by)/2,D=hyp(x-T.x,y-T.y);if(D<d0*.7||D>d1*1.3||x<60||y<60||x>GW-60||y>GH-60)continue;
  const an=Math.atan2(by-ay,bx-ax),q={ex:x,ey:y,x,y,a:an,w:e.w,ei:v[0],vi:i,sx:x-Math.sin(an)*(e.w/2+1.3),sy:y+Math.cos(an)*(e.w/2+1.3),col:'#3f7bff'};if(ok&&!ok(q))continue;return q}return null}
const nearName=(x,y)=>{let n='',b=350;for(const q of POI){const d=hyp(q.x-x,q.y-y);if(d<b){b=d;n=q.n}}const r=roadAt(x,y),c=communeAt(x,y);return(r&&r[3]?r[3]+(n?', près de '+n:c?', '+c:''):n?'près de '+n:c||'en pleine campagne')};
function estT(A,B,v=12){const r=findRoute(A.x,A.y,A.a||0,B.ex,B.ey);let L=0;if(r)for(let i=2;i<r.length;i+=2)L+=hyp(r[i]-r[i-2],r[i+1]-r[i-1]);else L=dist(A,B)*1.6;return L/v+25}
function baseOf(kind){const T=P.car||P;let b=null,bd=1e9;for(const q of M.bases){if(q[0]!==kind)continue;const d=hyp(q[2]-T.x,q[3]-T.y);if(d<bd){const v=nearestVert(q[2],q[3],250);if(!v)continue;const e=E[v[0]],x=e.pts[v[1]*2],y=e.pts[v[1]*2+1];bd=d;b={ex:x,ey:y,x,y,n:q[1],col:'#1f9d55'}}}return b}
const ready=q=>{const b=BLK[(q.ey/BS|0)*NBX+(q.ex/BS|0)];return!!(b&&b.st===2)};

// personnages et objets d'une mission
function svPed(x,y,o){let X=x,Y=y;find:for(let r=0;r<9;r++)for(let k=0;k<8;k++){const a=k*.785,u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;if(!solid(g(u,v))){X=u;Y=v;break find}}
 const p={x:X,y:Y,a:rnd(0,6.28),col:pick(CL),sk:pick(SK),hair:'#3a2a1a',st:'wait',t:0,walk:0,keep:true,...o};peds.push(p);SV.npcs.push(p);return p}
function dropPed(p){drop(p);peds=peds.filter(q=>q!==p);SV.npcs=SV.npcs.filter(q=>q!==p)}
function svObj(m,x,y,a=0){m.position.set(x,hAt(x,y)+onSide(x,y),y);m.rotation.y=-a;scene.add(m);SV.objs.push(m);return m}
function boxes(L){const gr=new THREE.Group();for(const[c,sx,sy,sz,x,y,z]of L){const e=new THREE.Mesh(BOX,mat(c));e.scale.set(sx,sy,sz);e.position.set(x,y,z);e.castShadow=true;gr.add(e)}return gr}
const mkStop=()=>boxes([['#1b3f94',.09,2.7,.09,1.9,1.35,0],['#f3c614',.06,.6,.6,1.9,2.5,0],['#8fa3b5',2.6,.08,1.1,0,2.35,.35],['#5f7180',2.6,2.2,.06,0,1.15,.85],['#7a4f2a',1.8,.08,.4,0,.5,.6]]),
 mkBin=()=>boxes([['#2f5d38',.6,.95,.65,0,.55,0],['#e8c21e',.66,.09,.72,0,1.06,0],['#222222',.12,.16,.6,-.22,.1,0]]),
 mkBox=()=>boxes([['#b98a52',.6,.45,.5,0,.22,0],['#e6d7ae',.62,.06,.1,0,.46,0]]);
function svClear(){for(const p of SV.npcs){p.keep=false;if(p.st==='ko'){drop(p);peds=peds.filter(q=>q!==p)}else{p.st='walk';p.t=2}}SV.npcs=[];for(const m of SV.objs)scene.remove(m);SV.objs=[];fireClear();
 if(SV.foe){if(SV.foe.driver==='suspect')SV.foe.driver=null;SV.foe.keep=false;SV.foe=null}SV.tgt=null;SV.step=null;SV.hold=0}

// prise et fin de service
function nearestRoadSpot(T,w){for(const[R,W2]of[[40,w],[110,w],[260,w],[500,w],[260,4]]){let b=null,bd=1e9;const c0=T.x/25|0,c1=T.y/25|0,r=Math.ceil(R/25);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const v of vhash.get((c0+i)*4096+c1+j)||[]){const e=E[v[0]],n=e.pts.length/2;if(e.w<W2||e.len<18||v[1]>=n-1)continue;
   const lp=e.lp[0],k=v[1]*2,x=(lp[k]+lp[k+2])/2,y=(lp[k+1]+lp[k+3])/2,d=hyp(x-T.x,y-T.y);if(d<bd&&d<R&&!solid(g(x,y))){bd=d;b={x,y,a:Math.atan2(lp[k+3]-lp[k+1],lp[k+2]-lp[k])}}}if(b)return b}return null}
function svStart(id){const j=JB.find(q=>q.id===id);toggleJobs(false);if(SV.job===id){toast('Vous êtes déjà en service');return}if(stars>0){toast('Semez d’abord la police avant de prendre un service');return}
 const L=TY[j.v].L,s=nearestRoadSpot(P.car||P,L>7?6.5:5);if(!s){toast('Aucune rue assez large ici. Rapprochez-vous d’une route.');return}
 if(SV.job)svQuit();if(P.car)exitCar(true);cars=cars.filter(c=>{const k=dist(c,s)>L/2+7;if(!k){if(c.parked)c.parked.gone=true;drop(c)}return k});
 const c=mkCar(j.v,s.x,s.y,s.a,'player');c.keep=true;if(j.v==='van')c.col='#c9a25e';collideCar(c);P.car=c;P.x=c.x;P.y=c.y;mouseSync();camYaw=c.a;
 SV.job=id;SV.veh=c;SV.cool=2;SV.st='cool';J.st='off';GPS.wp=null;P.col={police:'#1c2b5a',pompier:'#7a1515',ambulance:'#e9edf2'}[id]||'#1f4fd8';drop(P);WAT.tank=100;WAT.dry=false;WAT.yaw=c.a;
 $('tG').hidden=!URG.includes(id);$('tW').hidden=id!=='pompier';setJob(j.n,'Prise de service : '+svRank(id)[1]+'. En attente d’un appel…');blip(660,.12);toast(j.n+' · '+j.k)}
function svQuit(msg){if(!SV.job)return;svClear();if(SV.veh)SV.veh.gyro=false;SV.job=null;SV.veh=null;SV.st='';WAT.on=false;P.col='#1f4fd8';drop(P);$('tG').hidden=$('tW').hidden=true;J.st='cool';J.t=4;setJob('Contrats',msg||'Service interrompu.');if(msg)toast(msg)}
function svWin(pay,msg){const r=svRank(SV.job),m=Math.round(pay*r[2]);P.money+=m;SV.done[SV.job]=(SV.done[SV.job]||0)+1;try{localStorage.setItem('lc_metiers',JSON.stringify(SV.done))}catch(e){}const r2=svRank(SV.job);
 big(msg,`+${m} €`+(r2!==r?` · Vous passez ${r2[1].toLowerCase()} !`:''));setJob(msg,`+${m} €. En attente d’une nouvelle mission…`);blip(990,.2);svClear();SV.st='cool';SV.cool=5}
function svFail(msg){toast(msg);blip(180,.3);svClear();SV.st='cool';SV.cool=5;setJob('Mission échouée',msg)}
function svHit(imp){if(SV.job&&imp>4&&SV.st==='go'){SV.care=Math.max(0,SV.care-(imp-4)*1.6);if(imp>6&&SV.hurtMsg)toast(SV.hurtMsg)}}
// arrêté au point voulu pendant h secondes
function parkedAt(t,r,h,dt){const c=SV.veh;if(P.car===c&&hyp(c.x-t.ex,c.y-t.ey)<r&&spd(c)<1.8){SV.hold+=dt;if(SV.hold>=h){SV.hold=0;return true}}else SV.hold=0;return false}
const info=s=>{$('ms').textContent=s},sec=t=>Math.max(0,Math.ceil(t))+' s';
function svUpd(dt){const c=SV.veh;
 if(!c||c.dead||!cars.includes(c))return svQuit('Votre véhicule est perdu : fin du service.');
 if(P.car!==c&&dist(P,c)>220)return svQuit('Vous avez abandonné votre véhicule : fin du service.');
 watUpd(dt);
 if(SV.st==='cool'){SV.cool-=dt;info('');if(SV.cool<=0){SV.st='go';SV.hold=0;SV.care=100;SV.hurtMsg='';MIS[SV.job]();if(!SV.step){SV.st='cool';SV.cool=3}}return}
 if(SV.step)SV.step(dt)}

// ---- comportements des suspects
function fleeCar(c,dt){if(SV.grit<=0)c.halt=true;if(c.halt)return phys(c,0,0,true,dt);const d=dist(c,P),ca=Math.cos(c.a),sa=Math.sin(c.a);
 // double les voitures lentes par la gauche
 let yl=0;for(const o of cars){if(o===c||o===P.car)continue;const dx=o.x-c.x,dy=o.y-c.y,f=dx*ca+dy*sa;if(f>0&&f<9+spd(c)*1.1&&Math.abs(-dx*sa+dy*ca)<1.9){yl=-2.9;break}}c.yl=yl;
 follow(c,dt,d>170?12:d>90?16:20.5,false)}
function runPed(p,dt){const d=dist(p,P);if(!p.go){if(d<32)p.go=1;else return}p.tir=(p.tir||0)+dt;const sp=p.tir<9?5.1:3.7;p.tn=(p.tn||0)-dt;if(p.tn<0){p.tn=rnd(.5,1.1);p.a=Math.atan2(p.y-P.y,p.x-P.x)+rnd(-.7,.7)}
 for(let k=0;k<10;k++){if(!solid(g(p.x+Math.cos(p.a)*1.2,p.y+Math.sin(p.a)*1.2)))break;p.a+=(k%2?1:-1)*(k+1)*.4}
 p.x+=Math.cos(p.a)*sp*dt;p.y+=Math.sin(p.a)*sp*dt;collideBody(p,.35);p.walk+=dt*sp*3}

// ---- missions
const MIS={
 police(){if(Math.random()<.6)return chase();
  const s=spot(P,250,700,5,q=>ready(q)?built(q.ex,q.ey):true);if(!s)return;let p=null,T=estT(SV.veh,s,11);SV.tgt=s;toast('Appel radio : voleur à pied');
  setJob('Intervention',`${pick(['Cambriolage','Vol à l’arraché','Vol à l’étalage'])} : ${nearName(s.ex,s.ey)}. Arrivez vite, puis descendez (E) pour rattraper le voleur à pied.`);
  SV.step=dt=>{if(!p){T-=dt;info('Temps : '+sec(T));if(T<=0)return svFail('Trop tard, le voleur a filé.');if(dist(P,s)<75&&ready(s))p=svPed(s.sx,s.sy,{st:'run',col:'#1d1d22',pants:'#1d1d22',hair:'#111111'});return}
   const d=dist(p,P);SV.tgt={ex:p.x,ey:p.y,x:p.x,y:p.y,live:1,col:'#ff3b30'};info(`Voleur à ${Math.round(d)} m`+(P.car?'  ·  E : descendre':'  ·  Maj : courir'));
   if(p.st==='ko')return svWin(160,'Suspect arrêté');if(!P.car&&d<1.7){dropPed(p);return svWin(340,'Suspect arrêté')}if(d>130)return svFail('Le voleur a disparu.')}},

 pompier(){const f=Math.random()<.35?fireCar():fireBld()||fireCar();if(!f)return;let st=100;toast('Alerte incendie !');SV.tgt=f.s;
  setJob(f.car?'Voiture en feu':'Feu de bâtiment',`${f.car?'Un véhicule brûle':'Un immeuble brûle'} : ${nearName(f.s.ex,f.s.ey)}. Garez le camion à moins de 35 m et maintenez F pour arroser.`);
  SV.step=dt=>{const L=FL.filter(q=>q.hp>0),d=dist(P,f.s);st-=(d<90?.12+L.length*.06:.16)*dt;for(const q of L)if(q.hp<100)q.hp=Math.min(100,q.hp+2*dt);
   SV.tgt=d<25?null:f.s;info(`Foyers : ${L.length} sur ${FL.length}  ·  ${f.car?'Véhicule':'Bâtiment'} sauvé à ${Math.max(0,Math.round(st))} %\nEau : ${Math.round(WAT.tank)} %`+(d<45?'  ·  F : arroser':''));
   if(!L.length)return svWin((f.car?200:300)+st*3,'Feu éteint');if(st<=0)return svFail(f.car?'La voiture est entièrement détruite.':'Le bâtiment est perdu.')}},

 ambulance(){const s=spot(P,250,1100,5);if(!s)return;let p=null,H=null,vit=100,T0=estT(SV.veh,s,13);SV.tgt=s;toast('Appel du 15');
  setJob('Urgence',`${pick(['Chute dans la rue','Malaise','Accident de vélo','Piéton blessé'])} : ${nearName(s.ex,s.ey)}. Arrêtez-vous à côté du blessé.`);
  SV.step=dt=>{if(!H){vit-=dt*45/T0;if(!p&&dist(P,s)<110&&ready(s))p=svPed(s.sx,s.sy,{st:'ko',kx:0,ky:0});info(`État du blessé : ${Math.round(vit)} %`+(SV.hold>0?'  ·  Prise en charge…':''));if(vit<=0)return svFail('Les secours arrivent trop tard.');
    if(p&&parkedAt(s,13,2.6,dt)){dropPed(p);SV.care=100;SV.hurtMsg='Doucement, le blessé souffre !';H=baseOf('hopital');if(!H)return svFail('Aucun hôpital joignable.');T0=estT(SV.veh,H,13);SV.tgt=H;setJob('Vers l’hôpital',`Direction ${H.n}. Roulez vite, mais sans chocs.`);blip(760,.1)}return}
   vit-=dt*45/T0;const v=vit-(100-SV.care);info(`État du blessé : ${Math.max(0,Math.round(v))} %`+(SV.hold>0?'  ·  Transfert…':''));if(v<=0)return svFail('Le blessé n’a pas tenu. Roulez plus vite et plus doucement.');
   if(parkedAt(H,18,1.8,dt))svWin(220+v*3.2,'Patient sauvé')}},

 bus(){const N=6,ln=1+Math.random()*29|0;let k=0,on=0,gain=0,cur=null,W8=[],T=0,dir=SV.veh.a;
  const nx=()=>{const V=SV.veh,s=spot(V,260,650,6.5,q=>Math.abs(wrap(Math.atan2(q.y-V.y,q.x-V.x)-dir))<1.5&&communeAt(q.x,q.y))||spot(V,200,900,5.5);if(!s)return false;dir=Math.atan2(s.y-V.y,s.x-V.x);cur=s;T=estT(V,s,8.5);W8=[];SV.tgt=s;
   setJob(`Ligne ${ln} · arrêt ${k+1} sur ${N}`,`Prochain arrêt : ${nearName(s.ex,s.ey)}${k===N-1?' (terminus)':''}.`);return true};
  if(!nx())return;SV.hurtMsg='Les passagers râlent !';
  SV.step=dt=>{T-=dt;if(!cur.put&&dist(P,cur)<120&&ready(cur)){cur.put=1;svObj(mkStop(),cur.sx-Math.sin(cur.a)*.8,cur.sy+Math.cos(cur.a)*.8,cur.a);if(k<N-1)for(let i=0,n=1+Math.random()*5|0;i<n;i++)W8.push(svPed(cur.sx+Math.cos(cur.a)*(i*.8-1.6),cur.sy+Math.sin(cur.a)*(i*.8-1.6),{a:cur.a-1.57}))}
   info(`Passagers : ${on}  ·  Confort : ${Math.round(SV.care)} %  ·  Recette : ${gain} €\n${T>0?'À l’heure, encore '+sec(T):'En retard de '+Math.round(-T)+' s'}`+(SV.hold>0?'  ·  Portes ouvertes':''));
   if(cur.put&&parkedAt(cur,14,2.4,dt)){const off=k===N-1?on:Math.random()*(on+1)|0;on-=off;for(let i=0;i<Math.min(off,5);i++)peds.push({x:cur.sx+rnd(-2,2),y:cur.sy+rnd(-1,1),a:pick([0,1.57,3.14]),col:pick(CL),sk:pick(SK),hair:'#333333',st:'walk',t:2,walk:0});
    for(const p of W8){if(p.st==='wait'){on++;gain+=9}dropPed(p)}if(T>0)gain+=15;blip(880,.15,'sine');k++;for(const m of SV.objs)scene.remove(m);SV.objs=[];
    if(k>=N)return svWin((90+gain)*(.5+SV.care/200),'Terminus');if(!nx())return svWin(gain,'Fin de ligne')}}},

 taxi(){const s=spot(P,150,600,5);if(!s)return;let p=null,D=null,T=0,pay=0;SV.tgt=s;setJob('Client à prendre',`Un client attend : ${nearName(s.ex,s.ey)}.`);
  SV.step=dt=>{if(!D){info(SV.hold>0?'Le client monte…':'');if(!p&&dist(P,s)<110&&ready(s))p=svPed(s.sx,s.sy,{a:s.a-1.57});
    if(p&&parkedAt(s,11,1.3,dt)){dropPed(p);const c=POI.filter(q=>dist(q,P)>500&&dist(q,P)<2800),q=pick(c.length?c:nearPOI(P,400));D={ex:q.ex,ey:q.ey,x:q.ex,y:q.ey,col:'#1f9d55'};T=estT(SV.veh,D,12);pay=45+T*3.2;SV.care=100;SV.hurtMsg='Le client se cramponne !';SV.tgt=D;
     setJob('Course de taxi',`« ${pick(['Vite, je suis en retard !','Bonjour, sans trop de secousses.','Je vous laisse choisir la route.'])} » Destination : ${q.n}.`);blip(760,.1)}return}
   T-=dt;info(`Temps : ${sec(T)}  ·  Course : ${Math.round(pay)} €  ·  Confort : ${Math.round(SV.care)} %`);if(T<=-20)return svFail('Le client, furieux, descend sans payer.');
   if(parkedAt(D,14,.8,dt))svWin(pay*(.5+SV.care/200)+Math.max(0,T)*3,'Course terminée')}},

 colis(){tour(5,[180,520],7.2,'Tournée de colis',k=>`Colis ${k+1} sur 5 à livrer`,false,48)},
 benne(){tour(7,[60,190],5.5,'Collecte des déchets',k=>`Bac ${k+1} sur 7 à vider`,true,34)}};
function chase(){const s=spot(P,130,300,5,q=>ready(q)&&!solid(g(q.x,q.y)));if(!s)return;
 const f=mkCar(pick(['sport','city','van']),s.x,s.y,s.a,'suspect'),why=pick(['Vol de voiture','Délit de fuite','Conduite dangereuse','Braquage']);f.keep=true;f.mode='flee';setRoute(f,s.ei,1,s.vi);SV.foe=f;SV.grit=38;let sT=0;
 setJob('Poursuite',`${why} : véhicule en fuite. Collez-le ou percutez-le, il finira par s’arrêter.`);toast('Appel radio : '+why);const t=SV.tgt={ex:f.x,ey:f.y,x:f.x,y:f.y,live:1,col:'#ff3b30'};
 SV.step=dt=>{const d=dist(f,P);t.ex=t.x=f.x;t.ey=t.y=f.y;if(d<28)SV.grit-=(SV.veh.gyro?1.7:.6)*dt;
  info(`Distance : ${Math.round(d)} m  ·  Résistance : ${Math.max(0,Math.round(SV.grit/38*100))} %`);
  if(f.driver!=='suspect'||f.dead||f.fire>0)return svWin(300,'Suspect arrêté');if(!cars.includes(f)||d>440)return svFail('Le fuyard vous a semé.');
  if(d<9&&spd(f)<2.5){sT+=dt;if(sT>1.1)return svWin(380,'Suspect arrêté')}else sT=Math.max(0,sT-dt)}}
// tournée à plusieurs points ; bins : l'objet est déjà sur place et disparaît, sinon on le dépose
function tour(N,[d0,d1],v,title,lab,bins,gain){let k=0,s=null,T=45,obj=null;
 const nx=()=>{s=spot(SV.veh,d0,d1,5)||spot(SV.veh,d0,d1*2,4);if(!s)return false;T+=estT(SV.veh,s,v)-15;obj=null;SV.tgt=s;setJob(title,`${lab(k)} : ${nearName(s.ex,s.ey)}.`);return true};if(!nx())return;
 SV.step=dt=>{T-=dt;info(`Temps : ${sec(T)}  ·  Fait : ${k} sur ${N}`+(SV.hold>0?(bins?'  ·  Vidage…':'  ·  Livraison…'):''));if(T<=0)return svFail('Tournée non terminée à temps.');
  if(bins&&!obj&&dist(P,s)<120&&ready(s))obj=svObj(mkBin(),s.sx,s.sy,s.a);
  if((!bins||obj)&&parkedAt(s,12,bins?1.8:1.2,dt)){if(bins){scene.remove(obj);noise(.1,.5)}else svObj(mkBox(),s.sx,s.sy,s.a);blip(720,.12);k++;if(k>=N)return svWin(N*gain+T*1.5,'Tournée terminée');if(!nx())return svWin(k*gain,'Tournée terminée')}}}

// ---------- FEU ET EAU ----------
let FL=[];const WAT={on:false,yaw:0,pit:.2,tank:100,dry:false,acc:0,d:[]};
const WMAX=900,wPos=new Float32Array(WMAX*3),wGeo=new THREE.BufferGeometry();wGeo.setAttribute('position',new THREE.BufferAttribute(wPos,3));
const puffTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const o=c.getContext('2d'),r=o.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');o.fillStyle=r;o.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const wPts=new THREE.Points(wGeo,new THREE.PointsMaterial({size:.75,map:puffTex,color:'#d8efff',transparent:true,opacity:.8,depthWrite:false}));wPts.frustumCulled=false;wPts.visible=false;scene.add(wPts);
const FM=[new THREE.MeshBasicMaterial({color:'#ff5a12',transparent:true,opacity:.75,depthWrite:false}),new THREE.MeshBasicMaterial({color:'#ffc23a',transparent:true,opacity:.9,depthWrite:false})],FCONE=new THREE.ConeGeometry(.5,1,9,1,true).translate(0,.5,0),
 GLOWM=new THREE.SpriteMaterial({map:puffTex,color:'#ff7a1c',transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending});
const SMK=[];let smkT=0;
function smoke(x,y,z,dark){let s=SMK.find(q=>q.l<=0);if(!s){if(SMK.length>=90)return;s={sp:new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,transparent:true,depthWrite:false}))};scene.add(s.sp);SMK.push(s)}s.l=s.m=dark?rnd(3,4.5):rnd(1,1.8);s.k=dark;s.sp.material.color.set(dark?'#2c2a29':'#eef3f5');s.sp.position.set(x,y,z);s.vx=rnd(-.3,.9);s.vz=rnd(-.3,.6);s.sp.visible=true}
function flame(x,y,z,s=1){const gr=new THREE.Group(),c=[];for(let k=0;k<4;k++){const m=new THREE.Mesh(FCONE,FM[k>1?1:0]);m.position.set(rnd(-.5,.5)*s,0,rnd(-.5,.5)*s);gr.add(m);c.push([m,(k>1?.7:1.15)*s*rnd(.85,1.2),rnd(0,9)])}
 const gl=new THREE.Sprite(GLOWM);gl.position.y=s;gr.add(gl);gr.position.set(x,z,y);scene.add(gr);FL.push({x,y,z:z+.8*s,hp:100,m:gr,c,gl,s})}
function fireClear(){for(const f of FL)scene.remove(f.m);FL=[]}
function fireCar(){const s=spot(P,200,600,5,ready)||spot(P,120,700,4,ready);if(!s)return null;const a=s.a,x=s.x-Math.sin(a)*(s.w/2-1.2),y=s.y+Math.cos(a)*(s.w/2-1.2),c=mkCar('city',x,y,a,null);c.keep=true;c.hp=20;c.dead=true;SV.foe=c;const h=hAt(x,y);
 for(const o of[-1.3,0,1.3])flame(x+Math.cos(a)*o,y+Math.sin(a)*o,h+(o?.75:1.2),1.1);return{car:c,s}}
// bâtiment proche d'une rue : foyers répartis sur la façade visible depuis la chaussée
function fireBld(){const C=[];for(const b of BLK){if(!b||b.st!==2)continue;for(const q of b.B)if(q.own&&q.area>90&&q.area<1800&&q.h>4.5&&q.h<28&&q.nat===0){const d=hyp(q.cx-P.x,q.cy-P.y);if(d>180&&d<750)C.push(q)}}
 for(let t=0;t<40&&C.length;t++){const q=pick(C),v=nearestVert(q.cx,q.cy,45);if(!v)continue;const e=E[v[0]],ex=e.pts[v[1]*2],ey=e.pts[v[1]*2+1];if(e.w<5)continue;const L=[],p=q.p;
  for(let i=0;i<p.length;i+=2){const k=(i+2)%p.length,dx=p[k]-p[i],dy=p[k+1]-p[i+1],l=hyp(dx,dy);if(l<2.5)continue;for(let u=1.2;u<l-.8;u+=2.4)for(const sd of[-1,1]){const nx=-dy/l*sd,ny=dx/l*sd,wx=p[i]+dx*u/l,wy=p[i+1]+dy*u/l;if(g(wx+nx*2,wy+ny*2)===BLD||g(wx-nx*1.5,wy-ny*1.5)!==BLD)continue;const d=hyp(wx-ex,wy-ey);if(d<26&&los({x:ex,y:ey},{x:wx+nx*2,y:wy+ny*2}))L.push([wx+nx*.55,wy+ny*.55,d])}}
  if(L.length<4)continue;L.sort((a,b)=>a[2]-b[2]);const n=Math.min(8,4+Math.random()*5|0),S=L.slice(0,16);for(let i=0;i<n&&S.length;i++){const[x,y]=S.splice(Math.random()*S.length|0,1)[0];flame(x,y,hG(x,y)+rnd(.6,Math.min(q.h-1.2,9)),rnd(1.1,1.6))}
  return{q,s:{ex,ey,x:ex,y:ey,col:'#ff5a12'}}}return null}
const nearFire=r=>FL.some(f=>f.hp>0&&dist(f,P)<r);
const gunLift=()=>MS3.lock&&SV.job==='pompier'&&nearFire(60)?MS3.pitch*9:0;
function clickWater(){return SV.job==='pompier'&&nearFire(45)&&(!P.car||P.car===SV.veh&&spd(P.car)<1.5)}
// tir : en visée libre à la souris (avec une petite aide), sinon la lance vise seule le foyer le plus proche
function watUpd(dt){WAT.on=false;if(SV.job!=='pompier')return;const c=SV.veh,inT=P.car===c;if(P.car&&!inT)return;const src=inT?{x:c.x+Math.cos(c.a)*1.1,y:c.y+Math.sin(c.a)*1.1,z:hAt(c.x,c.y)+3.5}:{x:P.x,y:P.y,z:hAt(P.x,P.y)+1.4};
 const V=25,look=MS3.lock?MS3.aim:camYaw;let best=null,bs=1e9;for(const f of FL){if(f.hp<=0)continue;const d=dist(f,src);if(d>50)continue;const da=Math.abs(wrap(Math.atan2(f.y-src.y,f.x-src.x)-look)),sc=MS3.lock?(da<.28?da*60+d*.1:1e9):d;if(sc<bs){bs=sc;best=f}}
 let yaw=look,pit=MS3.lock?MS3.pitch:.3;if(best){const d=Math.max(1,dist(best,src)),z=best.z-src.z,q=V**4-GRAV*(GRAV*d*d+2*z*V*V);yaw=Math.atan2(best.y-src.y,best.x-src.x);pit=q>0?Math.atan((V*V-Math.sqrt(q))/(GRAV*d)):.75}
 WAT.yaw+=wrap(yaw-WAT.yaw)*Math.min(1,dt*9);WAT.pit+=(pit-WAT.pit)*Math.min(1,dt*9);
 const want=K.water||MS3.lock&&MS3.lb&&clickWater();
 if(want&&!inT&&dist(P,c)>45){if(time-SV.malT>2){SV.malT=time;toast('Le tuyau est trop court : restez à moins de 45 m du camion')}}
 else if(want&&!WAT.dry){WAT.on=true;WAT.tank=Math.max(0,WAT.tank-dt*2.2);if(WAT.tank<=0){WAT.dry=true;toast('Citerne vide : elle se remplit')}WAT.acc+=dt*95;const cp=Math.cos(WAT.pit),sp=Math.sin(WAT.pit),n=inT?1.2:.6;
  while(WAT.acc>1){WAT.acc--;if(WAT.d.length<WMAX){const ya=WAT.yaw+rnd(-.022,.022),v=V*rnd(.97,1.03),o=Math.random()*dt;WAT.d.push({x:src.x+Math.cos(WAT.yaw)*cp*n+Math.cos(ya)*cp*v*o,y:src.y+Math.sin(WAT.yaw)*cp*n+Math.sin(ya)*cp*v*o,z:src.z+sp*n+sp*v*o,vx:Math.cos(ya)*cp*v,vy:Math.sin(ya)*cp*v,vz:(sp+rnd(-.02,.02))*v,l:4})}}}
 if(!WAT.on){WAT.tank=Math.min(100,WAT.tank+dt*7);if(WAT.tank>30)WAT.dry=false}}
// gouttes, flammes et fumées
function svRender(dt){if(mapOpen||jobsOpen)return;let n=0;const D=WAT.d;
 for(let i=D.length-1;i>=0;i--){const w=D[i];w.vz-=GRAV*dt;w.x+=w.vx*dt;w.y+=w.vy*dt;w.z+=w.vz*dt;w.l-=dt;let hit=w.l<=0;
  for(const f of FL)if(f.hp>0&&Math.abs(f.x-w.x)<2&&Math.abs(f.y-w.y)<2&&Math.abs(f.z-w.z)<2.3){f.hp-=.55;hit=true;if(Math.random()<.12)smoke(w.x,w.z,w.y,false);if(f.hp<=0)blip(240,.2,'sine',.04);break}
  if(!hit){const gz=hAt(w.x,w.y);if(w.z<gz||g(w.x,w.y)===BLD&&w.z<gz+14)hit=true;else for(const c of cars)if(c.fire>0&&!c.dead&&Math.abs(c.x-w.x)<2.4&&Math.abs(c.y-w.y)<2.4&&w.z<gz+2){c.fire=0;c.hp=25;hit=true;break}}
  if(hit){D[i]=D[D.length-1];D.pop()}}
 for(const w of D){wPos[n*3]=w.x;wPos[n*3+1]=w.z;wPos[n*3+2]=w.y;n++}wPts.visible=n>0;wGeo.setDrawRange(0,n);wGeo.attributes.position.needsUpdate=true;
 smkT-=dt;const puff=smkT<0;if(puff)smkT=.22;
 for(const f of FL){f.m.visible=f.hp>0;if(f.hp<=0)continue;const k=.35+f.hp/150;for(const[m,s,p]of f.c){const w=1+Math.sin(time*11+p)*.18+Math.sin(time*17+p*2)*.12;m.scale.set(s*k*(1.1-w*.15),s*2*k*w,s*k*(1.1-w*.15));m.rotation.y=time*2+p}f.gl.scale.setScalar(f.s*k*(4.6+Math.sin(time*13+f.x)*.5));if(puff&&Math.random()<.6)smoke(f.x+rnd(-.5,.5),f.z+1.4,f.y+rnd(-.5,.5),true)}
 for(const s of SMK){if(s.l<=0)continue;s.l-=dt;if(s.l<=0){s.sp.visible=false;continue}const a=s.l/s.m;s.sp.position.x+=s.vx*dt;s.sp.position.z+=s.vz*dt;s.sp.position.y+=(s.k?2.3:1.4)*dt;s.sp.scale.setScalar(s.k?1.5+(1-a)*5:.8+(1-a)*2);s.sp.material.opacity=a*(s.k?.5:.45)}}
