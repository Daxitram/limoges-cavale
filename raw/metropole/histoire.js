// ---------- HISTOIRE : dix missions à suivre, façon film policier. Personnages et affaires inventés ----------
// Une mission = une suite d'étapes {t:titre, d:consigne, init(), run(dt)}. run renvoie true quand l'étape est finie.
const ST={n:0,sel:-1,on:null,k:0,i:0,q:[],tgt:null,alt:null,T:0,cool:4,arm:true,again:null,warn:-9,cars:[],peds:[],objs:[],ped:null,car:null,end:'',told:false},STC='#ff7a1a';
let histOpen=false;

// --- dialogues : une réplique à la fois en bas de l'écran, le jeu continue
const DLG={q:[],t:0};
function say(...L){for(let i=0;i<L.length;i+=2)DLG.q.push([L[i],L[i+1]])}
function dlgUpd(dt){if(DLG.t>0){DLG.t-=dt;if(DLG.t>0)return;$('dlg').hidden=true}
 const l=DLG.q.shift();if(!l)return;$('dlgw').textContent=l[0];$('dlgt').textContent=l[1];$('dlg').hidden=false;DLG.t=2+l[1].length/17}
function dlgOff(){DLG.q=[];DLG.t=0;$('dlg').hidden=true}

// --- lieux et acteurs
const stP=n=>{const q=POI.find(p=>p.n===n);return q&&{x:q.ex,y:q.ey,ex:q.ex,ey:q.ey,n,col:STC}};
const stRoad=n=>{const q=stP(n),s=q&&openSpot(q.x,q.y,200,6);return s?{...s,n,col:STC}:q};
const stNear=(q,r)=>hyp(P.x-q.ex,P.y-q.ey)<r&&(!P.car||spd(P.car)<10);
const stFreeSpot=q=>ready(q)&&!solid(g(q.x,q.y));
function stCar(type,s,driver,col){cars=cars.filter(c=>{const k=c===P.car||c.keep||hyp(c.x-s.x,c.y-s.y)>8;if(!k){if(c.parked)c.parked.gone=true;drop(c)}return k});
 const c=mkCar(type,s.x,s.y,s.a,driver);if(col)c.col=col;c.keep=c.hist=true;c.grit=1e9;ST.cars.push(c);return c}
function stPed(x,y,o){const p=svPed(x,y,o);SV.npcs=SV.npcs.filter(q=>q!==p);ST.peds.push(p);return p}
function stObj(m,x,y){svObj(m,x,y);SV.objs.pop();ST.objs.push(m);return m}
function stFree(){for(const c of ST.cars){c.hist=false;c.nav=null;c.ai=null;c.end=false;if(c!==P.car){c.e=-1;c.keep=false;if(c.driver==='hist'||c.driver==='suspect')c.driver=c.halt||c.dead?null:'npc';c.mode='patrol'}}
 for(const p of ST.peds){p.keep=false;if(p.st!=='ko'){p.st='walk';p.t=2}}for(const m of ST.objs)scene.remove(m);
 ST.cars=[];ST.peds=[];ST.objs=[];ST.car=null;if(!SV.job)SV.foe=null;ST.tgt=ST.alt=null;ST.T=0}
const stPolice=k=>{heat=Math.max(heat,TH[k]);stars=starsOf(heat);seenT=0;blip(880,.12)};

// --- conduite des personnages
function stPass(c){const ca=Math.cos(c.a),sa=Math.sin(c.a);let yl=0;for(const o of cars){if(o===c||o===P.car)continue;const dx=o.x-c.x,dy=o.y-c.y,f=dx*ca+dy*sa;if(f>0&&f<9+spd(c)*1.1&&Math.abs(-dx*sa+dy*ca)<1.9){yl=-2.9;break}}c.yl=yl}
// coincée trop longtemps : on l'avance sur sa file
function stStuck(c,dt,max){if(!c.anc||hyp(c.x-c.anc[0],c.y-c.anc[1])>7){c.anc=[c.x,c.y];c.slow=0}else c.slow+=dt;if(c.slow<max)return;c.slow=0;
 if(c.pts)for(let k=c.k;k<c.pts.length/2;k++){const x=c.pts[k*2],y=c.pts[k*2+1],d=hyp(x-c.x,y-c.y);if(d<8)continue;if(d>60||solid(g(x,y))||cars.some(o=>o!==c&&hyp(o.x-x,o.y-y)<6))break;c.x=x;c.y=y;c.z=c.gh0=undefined;c.vx=c.vy=0;return}
 c.nav=null;c.rt=0;c.e=-1}
// suivre le chemin jusqu'à x,y ; on le recalcule si la voiture s'en est éloignée
function aiRoute(c,dt,x,y,v){c.rt=(c.rt||0)-dt;const n=c.nav,lost=!n||c.e!==n.cur||n.tx!==x||n.ty!==y||c.end||n.i>=n.q.length&&hyp(c.x-x,c.y-y)>120&&c.rt<-6;
 if(lost&&c.rt<=0){c.rt=2.5;c.end=false;if(navTo(c,x,y)){c.nav.tx=x;c.nav.ty=y}else c.nav=null}
 stPass(c);stStuck(c,dt,5);follow(c,dt,v,false)}
// poursuivant : droit dessus quand il voit le joueur, par les rues sinon
function aiHunt(c,dt){if(c.grit<=0||c.hp<25){c.halt=true;return phys(c,0,0,true,dt)}const T=P.car||P,d=dist(c,T);
 if(d<60&&los(c,T)){c.e=-1;c.nav=null;return steerTo(c,T.x+(T.vx||0)*.4,T.y+(T.vy||0)*.4,Math.min(c.t.max,hyp(T.vx||0,T.vy||0)+6),false,dt)}
 c.ht=(c.ht||0)-dt;if(c.ht<=0||!c.goal){c.ht=4+Math.random();c.goal=[T.x,T.y]}aiRoute(c,dt,c.goal[0],c.goal[1],d>120?27:22)}
function stBump(c,imp){c.grit-=imp*1.6;c.bump=Math.max(c.bump||0,imp)}
const stLive=(o,col)=>ST.tgt={ex:o.x,ey:o.y,x:o.x,y:o.y,live:1,col:col||STC};
const stBoxGot=o=>{if(P.car||hyp(P.x-ST.tgt.x,P.y-ST.tgt.y)>2.4)return false;scene.remove(o);blip(760,.1);return true};

// arrivée : la voiture freine jusqu'à l'arrêt, puis le joueur descend du côté du trottoir, à l'abri des chocs pendant 3 s
function stPark(c,dt){info('');const v=spd(c);if(v>.3&&P.car===c){const k=Math.max(0,1-22*dt/v);c.vx*=k;c.vy*=k;if(v*k>.3)return false}c.vx=c.vy=0;
 if(P.car===c){exitCar(false);const w=c.t.Wd/2;let b=null;for(const e of[.9,1.8,2.8,4])for(const s of[1,-1]){const x=c.x+Math.sin(c.a)*(w+e)*s,y=c.y-Math.cos(c.a)*(w+e)*s,q=g(x,y);if(!b&&!solid(q)&&q!==ROAD)b=[x,y]}if(b){P.x=b[0];P.y=b[1]}}
 P.safe=time+3;return true}

// rue pas encore construite : on réessaie chaque seconde
function stLate(s,dt){info('');s.lt=(s.lt||0)+dt;if(s.lt>12)return stFail('La voiture est déjà partie.');if((s.lt|0)>(s.ls||0)){s.ls=s.lt|0;s.init()}return false}

// --- étapes toutes faites
const HS={
 car:(d='Montez dans un véhicule pour continuer (E).')=>({t:'Un véhicule',d,run(){ST.tgt=null;info('');return!!P.car}}),
 say:(...L)=>({run(){say(...L);return true}}),
 go:(n,d,o={})=>({t:o.t||'En route',d,init(){ST.tgt=o.road?stRoad(n):stP(n);if(o.v)ST.T=estT(P.car||P,ST.tgt,o.v)},
  run(){const t=ST.tgt;if(o.who&&!this.p&&dist(P,t)<110&&ready(t))this.p=stPed(t.ex+3,t.ey+3,o.who);
   info(o.v?'Temps : '+sec(ST.T):o.lose&&stars?'Semez d’abord la police':'');const ok=stNear(t,11);if(ok&&o.car&&!P.car){info('Revenez avec un véhicule.');return false}return ok&&!(o.lose&&stars)}}),
 // la police arrive après quelques secondes : le temps de remonter en voiture
 police:(k,w,d)=>({t:'Alerte',d,w,run(dt){ST.tgt=null;this.w-=dt;info('Police dans '+sec(this.w));if(this.w>0)return false;stPolice(k);return true}}),
 lose:(d='Semez la police.')=>({t:'La police arrive',d,run(){ST.tgt=null;info('Police : '+'★'.repeat(stars));return!stars}}),
 pick:(n,d,o={})=>({t:o.t||'À récupérer',d,keepT:o.keepT,init(){ST.tgt=stP(n)},
  run(){const t=ST.tgt;if(!this.o&&dist(P,t)<120&&ready(t)){let x=t.ex,y=t.ey;find:for(let r=3;r<14;r+=1.5)for(let a=0;a<8;a++){const u=t.ex+Math.cos(a*.785)*r,v=t.ey+Math.sin(a*.785)*r;if(!solid(g(u,v))&&g(u,v)!==ROAD){x=u;y=v;break find}}this.o=stObj(mkBox(),x,y);ST.tgt={...t,x,y,ex:x,ey:y}}
   info((o.keepT?'Temps : '+sec(ST.T)+'  ·  ':'')+(P.car?'Descendez (E) et marchez jusqu’au paquet':'Marchez jusqu’au paquet'));return!!this.o&&stBoxGot(this.o)}}),
 // voiture garée à prendre
 steal:(n,type,col,d,then)=>({t:'Sur commande',d,init(){ST.tgt=stP(n)},run(){const t=ST.tgt;info('');
   if(!ST.car){if(dist(P,t)<240&&ready(t)){const s=nearestRoadSpot(t,5);if(!s)return false;let x=s.x,y=s.y;const ca=Math.cos(s.a),sa=Math.sin(s.a);
     for(let k=.4;k<=1.6;k+=.4){const u=s.x-sa*k,v=s.y+ca*k;if([-1.8,0,1.8].some(f=>solid(g(u+ca*f-sa*1.1,v+sa*f+ca*1.1))))break;x=u;y=v}ST.car=stCar(type,{x,y,a:s.a},null,col)}return false}
   const c=ST.car;ST.tgt={x:c.x,y:c.y,ex:c.x,ey:c.y,col:STC};if(c.dead)return stFail('La voiture est détruite.');if(dist(P,c)<40)info('E : prendre la voiture');if(P.car!==c)return false;then();return true}}),
 // livrer la voiture prise, en bon état
 bring:(n,min,d)=>({t:'La livraison',d,init(){ST.tgt=stP(n)},run(dt){const c=ST.car;if(this.stop)return stPark(c,dt);if(c.dead||c.fire>0)return stFail('La voiture est détruite.');if(c.hp<min)return stFail('La voiture est trop abîmée : le client n’en veut plus.');if(P.car!==c&&dist(P,c)>180)return stFail('Vous avez abandonné la voiture.');
   info(`État : ${Math.round(c.hp)} % (minimum ${min} %)`+(stars?'\nSemez d’abord la police':''));if(P.car===c&&!stars&&stNear(ST.tgt,11))this.stop=true;return false}}),
 // filature
 tail:(type,col,to,d)=>({t:'La filature',d,m:0,far:0,age:0,init(){const t=this.to=stRoad(to),s=spot(P,45,100,5,q=>stFreeSpot(q)&&Math.cos(q.a-Math.atan2(q.y-P.y,q.x-P.x))>.3)||spot(P,35,110,5,stFreeSpot)||nearestRoadSpot(P,5);if(!s)return;const c=ST.car=stCar(type,s,'hist',col);
   c.ai=(c,dt)=>{c.rt=(c.rt||0)-dt;if(!c.nav||c.end||c.e!==c.nav.cur){if(c.rt<=0){c.rt=2;c.end=false;navTo(c,t.x,t.y)}if(!c.nav)return phys(c,0,0,true,dt)}stStuck(c,dt,9);npc(c,dt)}},
  run(dt){const c=ST.car;if(!c)return stLate(this,dt);const D=dist(c,P);stLive(c);if(c.dead||c.fire>0)return stFail('La voiture suivie est détruite.');
   if(c.bump){this.m+=c.bump*6;c.bump=0}this.age+=dt;if(D<15&&this.age>10)this.m+=dt*(spd(c)<2?2:8);else this.m=Math.max(0,this.m-dt*5);this.far=D>250&&this.age>15?this.far+dt:0;
   info(`Distance : ${Math.round(D)} m  ·  Méfiance : ${Math.min(100,Math.round(this.m))} %`+(D<15?'\nTrop près, ralentissez !':D>180?'\nRapprochez-vous !':''));
   if(this.m>=100)return stFail('Le chauffeur vous a repéré dans son rétroviseur.');if(this.far>12)return stFail('Vous avez perdu la voiture.');
   return hyp(c.x-this.to.x,c.y-this.to.y)<30&&D<250}}),
 // voiture en fuite à arrêter en la percutant
 ram:(type,col,grit,d,d0=110,d1=240)=>({t:'La poursuite',d,w:0,init(){const s=spot(P,d0,d1,5,stFreeSpot)||spot(P,70,320,5,stFreeSpot);if(!s)return;const f=ST.car=stCar(type,s,'suspect',col);f.mode='flee';setRoute(f,s.ei,1,s.vi);SV.foe=f;SV.grit=grit},
  run(dt){const f=ST.car;if(!f)return stLate(this,dt);const D=dist(f,P);stLive(f,'#ff3b30');if(D<28)SV.grit-=.6*dt;if(!f.halt)stStuck(f,dt,6);
   if(f.dead||f.hp<20||f.fire>0)SV.grit=0;if(SV.grit<=0)f.halt=true;info(`Distance : ${Math.round(D)} m  ·  Résistance : ${Math.max(0,Math.round(SV.grit/grit*100))} %`);
   if(f.halt&&(spd(f)<1.5||(this.w+=dt)>4)){SV.foe=null;if(!f.dead)eject(f,false);return true}return D>550?stFail('Il vous a semé.'):false}}),
 // homme à pied à rattraper
 foot:(n,o,d)=>({t:'À pied',d,init(){ST.tgt=stP(n)},run(){let p=this.p;if(!p){info('');if(dist(P,ST.tgt)<80&&ready(ST.tgt))this.p=stPed(ST.tgt.ex+2,ST.tgt.ey+2,{...o,st:'run'});return false}
   const D=dist(p,P);stLive(p,'#ff3b30');info(`Distance : ${Math.round(D)} m`+(P.car?'  ·  E : descendre':'  ·  Maj : courir'));
   if(p.st==='ko')return stFail('Il fallait l’avoir vivant.');if(!P.car&&D<1.8){p.st='wait';return true}return D>140?stFail('Il a disparu dans les rues.'):false}}),
 // course : des rivaux et des points de passage
 race:(names,types,d)=>({t:'La course',d,wait:3.5,sh:9,k:0,r:[],init(){const cp=this.cp=names.map(stRoad),s=nearestRoadSpot(P.car,5)||P.car;freeze=3.5;
   types.forEach(([type,col,v],i)=>{const k=10*(i+1),x=s.x+Math.cos(s.a)*k,y=s.y+Math.sin(s.a)*k,q=!solid(g(x,y))&&nearestVert(x,y,15)?{x,y,a:s.a}:spot(P,15,80,5,stFreeSpot);if(!q)return;const c=stCar(type,q,'hist',col);c.k2=0;
    c.ai=(c,dt)=>{if(this.wait>0||c.done)return phys(c,0,0,true,dt);let t=cp[c.k2];if(hyp(c.x-t.x,c.y-t.y)<24){c.rt=0;if(++c.k2>=cp.length){c.done=true;return}t=cp[c.k2]}
     const lead=this.prog(c,c.k2)-this.prog(P,this.k);aiRoute(c,dt,t.x,t.y,lead>120?v-5:lead>50?v-2:lead<-120?v+5:lead<-40?v+2:v)};this.r.push(c)})},
  prog(o,k){const cp=this.cp;if(k>=cp.length)return 1e9;let L=0;for(let i=k;i<cp.length-1;i++)L+=dist(cp[i],cp[i+1]);return-(L+dist(o,cp[k]))},
  run(dt){const cp=this.cp;ST.tgt=cp[this.k];if(this.wait>0){this.wait-=dt;const n=Math.ceil(this.wait);if(n!==this.sh){this.sh=n;big(n>0?String(Math.min(3,n)):'Partez !','');blip(n>0?440:880,.15)}return false}
   if(hyp(P.x-ST.tgt.x,P.y-ST.tgt.y)<16){this.k++;blip(760,.1);if(this.k>=cp.length)return true;ST.tgt=cp[this.k]}
   const me=this.prog(P,this.k),pos=1+this.r.filter(c=>!c.dead&&this.prog(c,c.k2)>me).length;info(`Position : ${pos} sur ${this.r.length+1}  ·  Passage ${this.k+1} sur ${cp.length}`);
   return this.r.some(c=>c.done)?stFail('Un autre pilote a passé l’arrivée avant vous.'):false}}),
 // traverser la ville avec une passagère et des poursuivants
 escort:(n,types,d)=>({t:'Protégez Inès',d,wait:6,k:0,V:100,init(){ST.tgt=stRoad(n)},run(dt){this.wait-=dt;
   if(this.k<types.length&&this.wait<=0&&dist(P,ST.tgt)>500){this.wait=2;const s=spot(P,90,200,5,q=>stFreeSpot(q)&&!inView(q.x,q.y,P,60))||spot(P,90,220,5,stFreeSpot);if(s){const c=stCar(types[this.k][0],s,'hist',types[this.k][1]);c.grit=30;c.ai=aiHunt;this.k++;this.wait=22;toast('Une voiture vous prend en chasse !')}}
   if(P.car)this.c=P.car;const c=this.c;for(const f of ST.cars)if(f.bump){if(f.bump>5&&P.car)this.V-=Math.min(14,(f.bump-4)*1.1);f.bump=0}
   if(c&&(c.dead||c.fire>0))return stFail('Votre voiture est détruite, Inès est touchée.');if(this.V<=0)return stFail('Inès est blessée. Évitez les chocs.');if(!P.car&&c&&dist(P,c)>60)return stFail('Vous avez laissé Inès seule.');
   const near=ST.cars.filter(f=>!f.halt&&!f.dead&&dist(f,P)<70).length;info(`Inès : ${Math.round(this.V)} %`+(near?`\n${near} poursuivant${near>1?'s':''} tout près : semez-les ou percutez-les`:''));
   return!!P.car&&!near&&stNear(ST.tgt,11)}}),
 // deux adresses, deux fins
 choice:(a,b,d)=>({t:'Le choix',d,init(){ST.tgt=stP(a[0]);ST.alt={...stP(b[0]),col:'#ff3b30'}},run(){info(`Orange : ${a[1]}\nRouge : ${b[1]}`);if(stNear(ST.tgt,11)){ST.end='roche';return true}if(stNear(ST.alt,11)){ST.end='fuite';return true}return false}})};

const WHO={Sorel:{col:'#5b4632',pants:'#26241f',hair:'#9a9a94',look:{hair:'couronne',top:'veste',leg:'long',hem:.80,beard:1,gl:1,g:1.08,k:{top2:'#ded6c6',shoe:'#3a2a20'}}},'Inès':{col:'#b5382a',pants:'#22324f',hair:'#1a1210',look:{w:1,h:.95,hair:'queue',top:'veste',leg:'long',hem:.92,k:{top2:'#f0ede6',shoe:'#e8e5de',acc:'#b5382a'}}},Roche:{col:'#22324f',pants:'#17181b',hair:'#6a4a2a',look:{hair:'court',top:'veste',leg:'long',hem:.84,tie:1,h:1.03,k:{top2:'#e9edf2',shoe:'#17181b',acc:'#6d1f24'}}}};
const ATELIER='Musée du Four des Casseaux';
const HIS=[
 {n:'Retour à Limoges',p:'Gare des Bénédictins',w:'Sorel',pay:300,d:'Trois ans de prison derrière vous. Sorel, un vieux receleur, vous attend à la gare.',go:()=>[
  HS.say('Sorel','Vergne. Trois ans pour un coup que Carrel avait monté. Et lui, il dort toujours dans des draps propres.','Sorel','J’ai du travail, si tu sais encore conduire. Trouve une voiture et rejoins le port du Naveix.'),
  HS.car('Trouvez une voiture près de la gare (E pour monter).'),
  HS.go('Port du Naveix','Rejoignez le port du Naveix avant la fin du temps.',{v:9,car:1}),
  HS.say('Sorel','La prison ne t’a pas rouillé les mains. Va voir Inès à son atelier, aux Casseaux.')]},
 {n:'Sur commande',p:ATELIER,w:'Inès',pay:900,d:'Inès tient un atelier aux Casseaux. Un client veut une GT verte, sans une rayure.',go:()=>[
  HS.say('Inès','Alors c’est toi, Vergne. Mon frère Théo parlait beaucoup de toi. Il est mort pour le même coup.','Inès','Une GT verte dort place Jourdan. Ramène-la ici. Entière.'),
  HS.steal('Place Jourdan','gt','#1f4d3a','Allez place Jourdan et prenez la GT verte.',()=>{stPolice(2);say('Inès','L’alarme est reliée au commissariat. Sors de là !')}),
  HS.bring(ATELIER,45,'Semez la police, puis ramenez la GT à l’atelier sans trop l’abîmer.'),
  HS.say('Inès','Du travail propre. Cette voiture était à un homme de Carrel. Il va s’en rendre compte.')]},
 {n:'La filature',p:'Place Denis-Dussoubs',w:'Sorel',pay:700,d:'Le comptable de Carrel sort d’un rendez-vous. Il faut savoir où il va.',go:()=>[
  HS.say('Sorel','La berline noire, c’est le comptable de Carrel. Chaque semaine, il disparaît une heure.'),
  HS.car('Il vous faut un véhicule pour le suivre.'),
  HS.tail('berline','#17181b','Parc des Sports','Suivez la berline noire. Gardez vos distances, entre 20 et 200 mètres, sans la toucher.'),
  HS.say('Vous','Il s’est arrêté au Parc des Sports. Il y a un entrepôt derrière, avec des gardes.','Sorel','Alors c’est là que dort l’argent. On se retrouve aux Halles.')]},
 {n:'Le fourgon',p:'Halles centrales',w:'Sorel',pay:1200,d:'Un fourgon blanc transporte les livres de comptes de Carrel près du Zénith.',go:()=>[
  HS.say('Sorel','Carrel déménage ses livres de comptes. Un fourgon blanc, près du Zénith. Arrête-le.'),
  HS.car(),HS.go('le Zénith','Rejoignez le Zénith.',{car:1,road:1}),
  HS.ram('van','#f5f5f5',46,'Percutez le fourgon blanc jusqu’à ce qu’il s’arrête.'),
  {t:'Le carton',d:'Récupérez à pied le carton tombé du fourgon.',run(){if(!this.o){const c=ST.car;let x=c.x,y=c.y;for(let a=0;a<12;a++){const u=c.x+Math.cos(c.a+3.14+a*.52)*5,v=c.y+Math.sin(c.a+3.14+a*.52)*5;if(!solid(g(u,v))){x=u;y=v;break}}this.o=stObj(mkBox(),x,y);ST.tgt={x,y,ex:x,ey:y,col:STC}}
    info(P.car?'E : descendre':'');return stBoxGot(this.o)}},
  HS.say('Vous','J’ai les livres. Et de la compagnie.'),HS.police(2,6,'Une patrouille arrive. Remontez en voiture !'),
  HS.go(ATELIER,'Semez la police et rapportez les livres à l’atelier d’Inès.',{lose:1}),
  HS.say('Inès','Il manque des pages. Quelqu’un les a arrachées avant toi.')]},
 {n:'Trois enveloppes',p:'Place de la République',w:'Inès',pay:1000,d:'Les copies des pages manquantes sont cachées en ville. Les hommes de Carrel les cherchent aussi.',go:()=>{const L=['Jardin d\'Orsay','Cathédrale Saint-Étienne','Champ de Juillet'];return[
  HS.say('Inès','Théo avait caché des copies : jardin d’Orsay, cathédrale, Champ de Juillet. Les hommes de Carrel le savent depuis ce matin.'),
  {run(){let a=P.car||P,T=45;for(const n of L){const q=stP(n);T+=estT(a,q,11);a=q}ST.T=T;return true}},
  ...L.map((n,i)=>HS.pick(n,`Enveloppe ${i+1} sur 3 : ${n}. Faites vite.`,{t:'Trois enveloppes',keepT:1})),
  HS.say('Vous','J’ai les trois. C’est un indic qui nous a vendus, Inès.','Inès','Quelqu’un de chez nous. N’en parle à personne, même pas à Sorel.')]}},
 {n:'Le piège',p:'Place d\'Aine',w:'Sorel',pay:1500,d:'Sorel propose un sac à ramasser. Le coup a l’air trop facile.',go:()=>[
  HS.say('Sorel','Un sac t’attend place Wilson. Du liquide, pas de gardes. Ramasse et file.'),
  HS.pick('Place Wilson','Récupérez le sac place Wilson.'),
  HS.say('Roche','Police ! Commandante Roche. Ne bougez plus, Vergne !','Vous','Ils m’attendaient. Seul Sorel était au courant.'),HS.police(4,8,'C’est un piège ! Remontez en voiture et fuyez.'),
  HS.lose('Le quartier est bouclé. Semez la police.'),
  HS.go('Mairie de Solignac','Quittez la ville : Inès vous attend à Solignac.',{lose:1,who:WHO['Inès']}),
  HS.say('Inès','Le sac est vide. C’était pour t’avoir, pas pour te payer.')]},
 {n:'La course des quais',p:'Champ de Juillet',w:'Inès',pay:2000,d:'Le meilleur pilote de Carrel ne parle qu’à ceux qui le battent.',go:()=>[
  HS.say('Inès','Le pilote en orange travaille pour Carrel. Si tu gagnes, il te dira qui nous a vendus.'),
  HS.car('Venez avec une voiture rapide.'),
  HS.race(['Cathédrale Saint-Étienne','Pont Saint-Étienne','École Primaire Sainte-Valérie','Port du Naveix','Gare des Bénédictins'],[['sport','#f2622e',19.5],['sportr','#0fa3b1',18],['gt','#e8e8e8',18.5]],'Passez tous les points et arrivez en tête à la gare.'),
  HS.say('Le pilote','D’accord, tu conduis. Carrel quitte la région dans deux jours. Et ton indic, c’est un vieux qui vend de la ferraille.','Vous','Sorel.')]},
 {n:'Le témoin',p:'Parc d\'Auzette',w:'Inès',pay:1800,d:'Carrel sait qu’Inès a les livres. Il faut la mettre à l’abri à Panazol.',go:()=>[
  HS.say('Inès','Ils ont brûlé l’atelier. J’ai tout sur moi : les livres, les pages, les noms.'),
  HS.car('Trouvez une voiture solide pour emmener Inès.'),
  {run(){const p=ST.peds[0];if(p){ST.peds.shift();drop(p);peds=peds.filter(q=>q!==p)}return true}},
  HS.escort('Mairie de Panazol',[['suv','#17181b'],['berline','#17181b'],['suv','#2a2a2a']],'Conduisez Inès à Panazol. Semez ou arrêtez les hommes de Carrel.'),
  HS.say('Inès','Je reste ici cette nuit. Va trouver Sorel avant qu’il ne prenne le train.')]},
 {n:'La trahison',p:'Place Jourdan',w:null,pay:1500,d:'Sorel se cache près du parc Victor Thuillat. Cette fois, c’est vous qui posez les questions.',go:()=>[
  HS.say('Vous','Sorel. Trois ans à cause de toi.'),
  HS.foot('Parc Victor Thuillat',WHO.Sorel,'Trouvez Sorel au parc Victor Thuillat et rattrapez-le à pied. Il le faut vivant.'),
  HS.say('Sorel','Attends, attends ! Carrel tenait ma fille. J’ai donné vos noms, à Théo et à toi.','Sorel','Il part demain, depuis l’Opéra. Il emporte tout l’argent. Prends-le-lui.')]},
 {n:'Dernier virage',p:'Opéra de Limoges',w:'Roche',pay:0,d:'Carrel s’en va ce soir, avec l’argent. C’est la dernière occasion.',go:()=>[
  HS.say('Roche','Vergne. Je vous ai raté place Wilson, et je ne vous arrêterai pas ce soir. Je veux Carrel.','Roche','Ses amis au commissariat vont vous poursuivre. Je ne peux pas les retenir.'),
  HS.car('Il vous faut une voiture rapide.'),
  HS.ram('super1','#17181b',70,'Carrel s’enfuit dans une voiture noire. Arrêtez-le.',60,150),
  HS.say('Carrel','Tout est dans le coffre. Deux cent mille. On peut s’arranger, Vergne.','Vous','On aurait pu. Il y a trois ans.'),HS.police(3,7,'Carrel est arrêté, l’argent est à vous. La police arrive, partez !'),
  HS.lose('Vous avez l’argent et les livres. Semez la police.'),
  HS.say('Vous','Roche attend place de la Préfecture. Le dernier train part de la gare.'),
  HS.choice(['Place de la Préfecture','tout remettre à Roche'],['Gare des Bénédictins','garder l’argent et partir'],'À vous de décider.')]}];
const FIN={roche:[8000,'Justice pour Théo','Carrel et ses amis du commissariat sont arrêtés. Votre nom est effacé du dossier.',['Roche','Théo aura son procès. Vous êtes libre, Vergne. Ne me le faites pas regretter.']],
 fuite:[25000,'Le dernier train','Vous gardez l’argent. Inès ne répondra plus jamais au téléphone.',['Inès','Tu as fait comme Carrel, Vergne. Ne reviens pas me voir.']]};

// --- déroulement
const stCur=()=>ST.sel>=0?ST.sel:ST.n,stAt=()=>{const m=HIS[stCur()];return m?stP(m.p):null};
function stStart(){const k=stCur(),m=HIS[k],p=ST.ped;if(!m)return;ST.ped=null;stFree();dlgOff();if(p){p.a=Math.atan2(P.y-p.y,P.x-p.x);ST.peds.push(p)}
 ST.on=m;ST.k=k;ST.again=null;ST.end='';ST.q=m.go();ST.i=-1;J.st='cool';J.t=8;GPS.wp=null;GPS.key='';big(m.n,`Mission ${k+1} sur ${HIS.length}`);blip(660,.12);stNext()}
function stNext(){const s=ST.q[++ST.i];if(!s)return stWin();if(s.d){if(!s.keepT)ST.T=0;setJob(`${ST.on.n} · ${s.t}`,s.d);GPS.key=''}if(s.init)s.init()}
function stUpd(dt){dlgUpd(dt);
 if(ST.on){const s=ST.q[ST.i];if(freeze>0&&!(s.wait>0&&s.cp))return true;if(ST.T>0&&(ST.T-=dt)<=0){stFail('Trop tard !');return true}
  if(s.run(dt)&&ST.on)stNext();return true}
 if(ST.again&&(ST.again.t-=dt)<=0)ST.again=null;
 const m=HIS[stCur()],q=stAt();if(!m||!q)return false;ST.cool-=dt;const D=dist(P,q);if(D>30)ST.arm=true;
 if(ST.n===0&&!ST.told&&ST.cool<0){ST.told=true;toast('Histoire : Sorel vous attend à la gare des Bénédictins (N)')}
 if(!ST.ped&&m.w&&!SV.job&&D<110&&ready(q)){ST.ped=stPed(q.ex+3,q.ey+3,WHO[m.w]);ST.peds.pop()}
 if(ST.ped&&(D>200||SV.job||ST.ped.st==='ko')){const p=ST.ped;ST.ped=null;if(p.st==='ko')p.keep=false;else dropPed(p)}
 if(D<10&&ST.arm&&ST.cool<=0&&!SV.job&&freeze<=0&&(!P.car||spd(P.car)<10&&!P.car.cab)){
  if(J.st==='go'||stars){if(time-ST.warn>5){ST.warn=time;toast(stars?'Semez d’abord la police':'Terminez d’abord votre contrat')}}else{stStart();return true}}
 return false}
function stWin(){const k=ST.k,m=ST.on,re=k<ST.n,fin=m.pay?null:FIN[ST.end];let pay=fin?fin[0]:m.pay;if(re)pay=Math.round(pay/4);ST.on=null;stFree();P.money+=pay;if(!re)ST.n=k+1;ST.sel=-1;ST.cool=7;ST.arm=false;J.st='cool';J.t=20;
 if(fin){say(...fin[3]);big(fin[1],`+${pay} €`);setJob('Fin de l’histoire : '+fin[1],fin[2]);if(ST.end==='fuite')stPolice(3)}
 else{big('Mission réussie',`+${pay} €`);const nx=HIS[stCur()];setJob('Mission réussie',nx?`Suite de l’histoire : « ${nx.n} », ${nx.p}. Touche N pour régler le GPS.`:'')}
 blip(990,.2);saveGame(false)}
function stFail(msg){if(!ST.on)return false;const k=ST.k;ST.on=null;stFree();dlgOff();ST.cool=3;ST.arm=false;ST.sel=k<ST.n?k:-1;ST.again={t:25};J.st='cool';J.t=26;big('Mission échouée',msg);setJob('Mission échouée',msg+' Touche R ou menu Histoire pour recommencer.');blip(180,.3);return false}
// recommencer : retour au point de départ, avec sa voiture si elle roule encore
function stRetry(){if(ST.on||SV.job||freeze>0||P.car&&P.car.cab)return;const q=stAt();if(!q)return;heat=0;stars=0;const c=P.car&&!P.car.dead&&!(P.car.fire>0)?P.car:null;if(P.car&&!c)exitCar(true);
 for(const o of cars)if(o.driver==='police'&&o.mode==='chase'){o.mode='patrol';o.e=-1}
 P.x=q.ex;P.y=q.ey;P.z=undefined;P.vx=P.vy=0;
 if(c){const s=openSpot(q.ex,q.ey,60)||q,v=nearestVert(s.x,s.y,20);c.x=P.x=s.x;c.y=P.y=s.y;if(v){const p=E[v[0]].pts,i=clamp(v[1],1,p.length/2-1);c.a=Math.atan2(p[i*2+1]-p[i*2-1],p[i*2]-p[i*2-2])}c.vx=c.vy=0;c.z=c.gh0=undefined;mouseSync()}
 camT=0;freeze=1.4;ST.cool=1;ST.arm=true;ST.again=null;const f=$('fade');f.classList.add('on');setTimeout(()=>f.classList.remove('on'),1200)}

// --- affichage : repères et menu
const stB=beam.clone();stB.material=beam.material.clone();stB.visible=false;scene.add(stB);
function stRender(){let q=null;if(started){if(ST.on)q=ST.alt;else if(!SV.job){q=stAt();if(q&&dist(q,P)>1500)q=null}}stB.visible=!!q;if(q){stB.material.color.set(q.col);stB.position.set(q.ex,hAt(q.ex,q.ey)+35,q.ey)}}
function stMap(o){if(ST.on){if(ST.alt)pin(o,ST.alt.ex,ST.alt.ey,ST.alt.col,'Autre choix');return}const q=stAt();if(q&&!SV.job)pin(o,q.ex,q.ey,STC,'Histoire')}
function toggleHist(){if(histOpen){toggleJobs(false);return}if(jobsOpen)return;toggleJobs(true);if(!jobsOpen)return;$('jobs').hidden=true;histOpen=true;$('hist').hidden=false;
 const box=$('histlist');box.textContent='';const cur=stCur();
 $('histinf').textContent=ST.on?`Mission en cours : « ${ST.on.n} ».`:ST.n>=HIS.length?'Histoire terminée. Vous pouvez rejouer chaque mission pour un quart du gain, et choisir l’autre fin.':`Mission ${ST.n+1} sur ${HIS.length}. Cliquez dessus pour régler le GPS, puis rejoignez la colonne orange.`;
 HIS.forEach((m,i)=>{const b=document.createElement('button'),lock=i>ST.n;b.disabled=lock||!!ST.on||!!SV.job;b.className=i===cur?'on':i<ST.n?'ok':'';const t=document.createElement('b');t.textContent=`${i+1}. ${lock?'À découvrir':m.n}`;b.append(t);
  if(!lock){const s=document.createElement('small');s.textContent=i<ST.n?'Terminée · cliquez pour la rejouer':m.p+(m.pay?' · '+m.pay+' €':'');b.append(m.d,s)}
  b.onclick=()=>{ST.sel=i<ST.n?i:-1;if(ST.ped){dropPed(ST.ped);ST.ped=null}ST.arm=true;toggleJobs(false);const q=stP(m.p);setWp(q.x,q.y,m.p);toast('GPS réglé : '+m.p)};box.appendChild(b)});
 $('histq').hidden=!ST.on;$('histr').hidden=!!ST.on||!ST.again||!!SV.job}
$('histbtn').onclick=()=>{$('histbtn').blur();toggleHist()};$('histx').onclick=()=>toggleJobs(false);$('histq').onclick=()=>{toggleJobs(false);stFail('Vous avez abandonné.')};$('histr').onclick=()=>{toggleJobs(false);stRetry()};
addEventListener('keydown',e=>{if(!started||e.repeat||mapOpen||garOpen)return;if(e.code==='KeyN')toggleHist();else if(e.code==='KeyR'&&ST.again&&!jobsOpen)stRetry();else if(e.code==='Enter'&&DLG.t>0&&!jobsOpen)DLG.t=.001});
