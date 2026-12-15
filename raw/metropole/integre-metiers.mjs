import fs from 'node:fs';
let f='raw/metropole/build.mjs',s=fs.readFileSync(f,'utf8');
const R=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(n+' × '+a.slice(0,90));s=s.split(a).join(b)};
if(!s.includes('const bases = []')){
R("// ---------- réseau routier praticable",`// bases des services (métiers du jeu) : casernes, commissariats et gendarmeries, hôpitaux
const bases = [];
for (const f of load1('ign_zone_d_activite_ou_d_interet.json')) {
  const p = f.properties, n = p.toponyme || ''; const rg = geoRings(f.geometry)[0]; if (!rg) continue;
  const k = p.nature === 'Caserne de pompiers' && n !== 'SDIS 87' ? 'pompier' : p.nature === 'Hôpital' && !/Esquirol/.test(n) ? 'hopital' : /^(Police|Gendarmerie)$/.test(p.nature) && /^(Commissariat|Gendarmerie d|Brigade|Bureau)/.test(n) ? 'police' : null; if (!k) continue;
  const c = centroid(flat(rg.map(z => px(z[0], z[1])))); if (!inCity(c[0], c[1])) continue;
  bases.push([k, n, r1(c[0]), r1(c[1])]); if (!pois.some(q => q[0] === n)) pois.push([n, r1(c[0]), r1(c[1]), 0]);
}
console.log('bases', bases.map(b => b[0] + ' ' + b[1]).join(' | '));

// ---------- réseau routier praticable`);
R("cdem: {","bases, cdem: {");
fs.writeFileSync(f,s)}

f='index.html';s=fs.readFileSync('raw/index-avant-metiers.html','utf8');
// ----- véhicules
R(" police:{L:4.5,Wd","  taxi:{L:4.5,Wd:1.85,max:30,acc:10,turn:2.4,r:.93,off:[-1.25,0,1.25],cols:['#17181b']},\n ambulance:{L:6,Wd:2.15,max:31,acc:9,turn:2.1,r:1.08,off:[-1.95,-.65,.65,1.95],cols:['#f7f7f2']},\n pompier:{L:8.2,Wd:2.5,max:27,acc:7.5,turn:1.75,r:1.25,off:[-2.85,-1.4,0,1.4,2.85],cols:['#d3161c']},\n benne:{L:8.4,Wd:2.5,max:21,acc:6,turn:1.7,r:1.25,off:[-2.95,-1.45,0,1.45,2.95],cols:['#3f8f4a']},\n police:{L:4.5,Wd");
R(" else if(type==='van'){",` else if(type==='pompier'||type==='benne'){const fire=type==='pompier';wr=.5;wx=[-L/2+1.9,L/2-1.35];const xc=L/2-2.3,wh=hex('#f4f2ea');
  pa.push(exGeo([[-L/2,.5],['a',wx[0],.5,.62],['a',wx[1],.5,.62],[L/2,.5],[L/2+.04,1.5],[L/2-.22,2.62],[xc,2.7],[xc,1.15],[-L/2,1.15]],w,.07));
  gl.push(exGeo([[L/2-1.75,1.55],[L/2+.1,1.55],[L/2-.14,2.4],[L/2-1.75,2.4]],w+.04,0));cub(T,L/2-1.05,0,0,.14,w+.08,1.5,2.45,bk);
  if(fire){pa.push(exGeo([[-L/2,1.1],[xc-.12,1.1],[xc-.12,2.95],[-L/2,2.95]],w,.06));
   for(const sd of[-1,1]){for(let k=0;k<3;k++)cub(T,-L/2+1.05+k*1.75,sd*(w/2+.01),0,1.55,.05,1.35,2.6,hex('#b9bdc2'));cub(T,-.2,sd*(w/2+.02),0,L-.5,.04,1.12,1.27,hex('#f4e04a'));cub(T,-1.6,sd*.45,0,4,.08,3.02,3.14,hex('#c9ccd1'))}
   for(let x=-3.5;x<.4;x+=.42)cub(T,x,0,0,.07,.9,3.04,3.12,hex('#c9ccd1'))}
  else{pa.push(exGeo([[-L/2+.9,1.1],[xc-.12,1.1],[xc-.12,3.1],[-L/2+1.3,3.1]],w,.06));cub(T,-L/2+.5,0,0,1.1,w*.96,.9,2.9,hex('#33383b'));cub(T,-L/2-.1,0,0,.25,w*.8,.75,1.25,hex('#e8b21e'));for(const sd of[-1,1])cub(T,-.6,sd*(w/2+.01),0,4,.04,1.5,1.75,wh)}
  for(const sd of[-1,1]){cub(T,L/2+.05,sd*w*.36,0,.1,.42,.8,1,hl);cub(T,-L/2-.04,sd*w*.42,0,.1,.22,.75,1.1,tl);cub(T,L/2-.35,sd*(w/2+.16),0,.1,.16,1.7,2.15,bk)}
  cub(T,L/2+.08,0,0,.16,w,.42,.72,wh);cub(T,-L/2-.02,0,0,.12,w,.42,.66,dk);cub(T,0,0,0,L*.9,w*.6,.55,1.05,bk)}
 else if(type==='van'||type==='ambulance'){`);
R("cub(T,-L/2-.02,0,0,.02,.02,.6,1.9,bk)}","cub(T,-L/2-.02,0,0,.02,.02,.6,1.9,bk);\n  if(type==='ambulance'){pa.push(exGeo([[-L/2+.02,1.9],[L*.2,1.9],[L*.15,2.45],[-L/2+.04,2.45]],w-.05,.05));const bl=hex('#1f57c4');for(const sd of[-1,1]){cub(T,-L*.12,sd*(w/2+.01),0,L*.7,.05,1.02,1.22,bl);cub(T,-L*.2,sd*(w/2+.02),0,.2,.05,1.4,2.2,bl);cub(T,-L*.2,sd*(w/2+.02),0,.8,.05,1.7,1.9,bl)}cub(T,-L/2-.03,0,0,.04,.8,1.5,1.68,bl);cub(T,-L/2-.03,0,0,.04,.18,1.2,2,bl)}}");
R("cub(T,L/2+.03,0,0,.06,w*.4,.5,.62,bk);cub(T,L/2+.09","if(type==='taxi')cub(T,-.25,0,0,.28,.7,1.46,1.64,hex('#ffe9a0'));cub(T,L/2+.03,0,0,.06,w*.4,.5,.62,bk);cub(T,L/2+.09");
R(" gr.userData.body=body;scene.add(gr);c.mesh=gr}",` if(c.type==='ambulance'||c.type==='pompier'){const tr=c.type==='pompier',hy=tr?2.82:2.56,hx0=tr?L/2-1.2:L*.12,ms=[];for(const sd of[-1,1]){const m=new THREE.MeshBasicMaterial({color:'#20408a'}),e=new THREE.Mesh(BOX,m);e.scale.set(.36,.22,w*.3);e.position.set(hx0,hy,sd*w*.3);gr.add(e);ms.push(m)}gr.userData.lb=ms}
 // lance orientable sur le toit du camion
 if(c.type==='pompier'){const t=new THREE.Group();t.position.set(1.1,3.15,0);const b=new THREE.Mesh(BOX,mat('#b9bdc2'));b.scale.set(.5,.4,.5);t.add(b);const n=new THREE.Group(),q=new THREE.Mesh(new THREE.CylinderGeometry(.07,.13,1.3,10).rotateZ(-Math.PI/2),mat('#2b2d31'));q.position.x=.6;n.position.y=.25;n.add(q);t.add(n);gr.add(t);gr.userData.gun=[t,n]}
 gr.userData.body=body;scene.add(gr);c.mesh=gr}`);
R("const lb=m.userData.lb;if(lb){const on=c.mode==='chase'&&(time*7|0)%2;lb[0].color.set(c.mode==='chase'?(on?'#ff2a2a':'#4a0c0c'):'#3a4a70');lb[1].color.set(c.mode==='chase'?(on?'#0c2a7a':'#3f7bff'):'#3a4a70')}",
"const lb=m.userData.lb;if(lb){const al=c.mode==='chase'||c.gyro,on=al&&(time*7|0)%2,pc=c.type==='police';lb[0].color.set(al?(on?(pc?'#ff2a2a':'#4f9bff'):(pc?'#4a0c0c':'#0b1d55')):'#3a4a70');lb[1].color.set(al?(on?'#0c2a7a':'#4f9bff'):'#3a4a70')}\n  const gun=m.userData.gun;if(gun&&c===SV.veh){gun[0].rotation.y=c.a-WAT.yaw;gun[1].rotation.z=WAT.pit}");
R("const bus=P.car&&P.car.type==='bus';","const bus=P.car&&P.car.t.L>7;");
R("G0+(P.car?1.2:1.4),T.y+sa*5)","G0+(P.car?1.2:1.4)+gunLift(),T.y+sa*5)");
// ----- sirène du joueur : la circulation se range à droite
R(" c.honk-=dt;follow(c,dt,v,stop)}",` c.honk-=dt;
 c.yl=0;const U=P.car;if(U&&U.gyro){const dx=c.x-U.x,dy=c.y-U.y,f=dx*Math.cos(U.a)+dy*Math.sin(U.a),sd=Math.abs(-dx*Math.sin(U.a)+dy*Math.cos(U.a));if(f>-6&&f<65&&sd<14){c.yl=Math.abs(Math.sin(c.a-U.a))<.6?1.9:0;v=Math.min(v,f<32?(c.yl?2:0):6);if(!c.yl&&f<32)stop=true}}
 follow(c,dt,v,stop)}`);
R("if(Math.abs(wrap(a2-a1))>.7)v=Math.min(v,8);","if(Math.abs(wrap(a2-a1))>.7)v=Math.min(v,c.mode==='flee'?10:8);if(c.yl){tx-=Math.sin(a1)*c.yl;ty+=Math.cos(a1)*c.yl}");
// ----- fuyards : longues lignes droites, sans impasse, en s'éloignant du joueur
R("if(hyp(tx-c.x,ty-c.y)>30)c.e=-1;","if(hyp(tx-c.x,ty-c.y)>(c.mode==='flee'?160:30))c.e=-1;");
R("function snap(c){const v=nearestVert(c.x,c.y,40);","function snap(c){const v=nearestVert(c.x,c.y,c.mode==='flee'?120:40);");
R("if(!opts.length)return null;const ei=pick(opts);","if(!opts.length)return null;let ei=pick(opts);if(c.mode==='flee'){let bs=-1e9;for(const q of opts){const e=E[q],m=e.a===n?e.b:e.a,A=NODES[n],B=NODES[m];let sc=Math.random()*40+Math.min(e.w,9)*4;if(ADJ[m].length<2)sc-=300;sc+=clamp(hyp(B.x-P.x,B.y-P.y)-hyp(A.x-P.x,A.y-P.y),-60,60);if(sc>bs){bs=sc;ei=q}}}");
// ----- boucle
R("else if(c.driver==='police')cop(c,dt);else phys(","else if(c.driver==='police')cop(c,dt);else if(c.driver==='suspect')fleeCar(c,dt);else phys(");
R("if(imp>3){crash(imp);cargoHit(imp);","if(o===SV.foe)SV.grit-=imp*1.6;if(imp>3){crash(imp);cargoHit(imp);");
R("function cargoHit(imp){","function cargoHit(imp){svHit(imp);");
R("function updPeds(dt){for(const p of peds){","function updPeds(dt){for(const p of peds){\n if(p.keep){if(p.st==='run')runPed(p,dt);continue}");
R("const k=dist(p,T)<120;if(!k)drop(p);return k});\n for(const p of parts)","const k=p.keep||dist(p,T)<120;if(!k)drop(p);return k});\n for(const p of parts)");
R("const k=c===P.car||c.keep","const k=c===P.car||c===SV.foe||c.keep");
R("function crime(pts,msg){","function crime(pts,msg){if(SV.job&&pts<=2){if(time-SV.malT>1.5){SV.malT=time;P.money=Math.max(0,P.money-50);toast('Accident en service : -50 €')}return}");
R(" if(c.type==='police')crime(2);"," if(c.type==='police'&&c!==SV.veh)crime(2);");
R("function busted(){if(freeze>0)return;","function busted(){if(freeze>0)return;svQuit();");
R("function knockout(){if(freeze>0)return;","function knockout(){if(freeze>0)return;svQuit();");
R("function jobUpd(dt){if(!POI.length)return;","function jobUpd(dt){if(!POI.length)return;if(SV.job)return svUpd(dt);");
// ----- souris et commandes
R("const MS3={lock:false,aim:0,","const MS3={lock:false,aim:0,pitch:.2,");
R("if(MS3.lock)MS3.aim+=e.movementX*MS3.sens});","if(MS3.lock){MS3.aim+=e.movementX*MS3.sens;MS3.pitch=clamp(MS3.pitch-e.movementY*MS3.sens*.7,-.25,.95)}});");
R(" let fw=(K.up||MS3.lb&&MS3.lock?1:0)"," let fw=(K.up||MS3.lb&&MS3.lock&&!clickWater()?1:0)");
R("ShiftRight:'sprint'}","ShiftRight:'sprint',KeyF:'water'}");
R("if(mapOpen){if(e.key==='Escape')toggleMap(false);return}\n","if(mapOpen){if(e.key==='Escape')toggleMap(false);return}\n if(e.code==='KeyJ'&&started&&!e.repeat){toggleJobs();return}if(jobsOpen){if(e.key==='Escape')toggleJobs(false);const n=+(e.code.match(/^(?:Digit|Numpad)(\\d)$/)||[])[1];if(n&&JB[n-1])svStart(JB[n-1].id);return}\n if(e.code==='KeyG'&&!e.repeat)gyro();\n");
R("if(started&&!e.repeat)toggleMap();return}","if(started&&!e.repeat&&!jobsOpen)toggleMap();return}");
R("if(started&&!mapOpen)update(dt)","if(started&&!mapOpen&&!jobsOpen)update(dt)");
R("if(!started||mapOpen)return;const t=e.target;","if(!started||mapOpen||jobsOpen)return;const t=e.target;");
// ----- objectif commun aux contrats et aux métiers
R("function gpsTarget(){if(GPS.wp)return GPS.wp;const t=J.st==='offer'?J.from:J.st==='go'&&J.to?J.to:null;","// objectif du moment : mission de service ou contrat\nfunction goal(){if(SV.job)return SV.tgt;const t=J.st==='offer'?J.from:J.st==='go'&&J.to?J.to:null;if(t)t.col=J.st==='offer'?'#e8b21e':'#3f7bff';return t}\nfunction gpsTarget(){if(GPS.wp)return GPS.wp;const t=goal();");
R("(tg.job?'Contrat · '","(tg.job?(SV.job?'Mission · ':'Contrat · ')");
R("const tgt=started&&(J.st==='offer'?J.from:J.st==='go'&&J.to?J.to:null);beam.visible=ring.visible=!!tgt;","const tgt=started&&goal();beam.visible=!!tgt&&!tgt.live;ring.visible=!!tgt;svRender(dt);");
R("if(tgt){const col=J.st==='offer'?'#e8b21e':'#3f7bff';beam","if(tgt){const col=tgt.col;beam");
R("const col=J.st==='offer'?'#e8b21e':'#3f7bff';\n","const col=tgt.col;\n");
R("J.st==='offer'?'#e8b21e':'#7fb0ff',5)","tgt.col==='#3f7bff'?'#7fb0ff':tgt.col,5)");
R("const jt=J.st==='offer'?J.from:J.st==='go'?J.to:null;if(jt)pin(o,jt.ex,jt.ey,J.st==='offer'?'#e8b21e':'#3f7bff','Contrat');","if(MV.s>.06)for(const b of M.bases){const[X,Y]=w2s(b[2],b[3]);o.fillStyle={police:'#2f62d8',pompier:'#d3161c',hopital:'#1f9d55'}[b[0]];o.strokeStyle='#fff';o.lineWidth=1.5;o.fillRect(X-8,Y-8,16,16);o.strokeRect(X-8,Y-8,16,16);o.fillStyle='#fff';o.font='bold 12px sans-serif';o.fillText({police:'P',pompier:'F',hopital:'H'}[b[0]],X,Y+4)}\n const jt=goal();if(jt)pin(o,jt.ex,jt.ey,jt.col,SV.job?'Mission':'Contrat');");
// ----- sons
R("sirG.gain.setTargetAtTime(muted||nd>250?0:.04*(1-nd/250),t,.1);sir.frequency.setValueAtTime(time%1<.5?435:580,t)}","const gy=P.car&&P.car.gyro;if(gy)nd=90;sirG.gain.setTargetAtTime(muted||nd>250?0:.04*(1-nd/250),t,.1);sir.frequency.setValueAtTime(time%1<.5?435:gy?{pompier:488,ambulance:651}[P.car.type]||580:580,t);\n watG.gain.setTargetAtTime(muted||!WAT.on?0:.07,t,.08)}\n// moteur, sirène et lance se taisent quand un menu met le jeu en pause\nfunction hush(){if(AC)for(const q of[engG,sirG,watG])q.gain.setTargetAtTime(0,AC.currentTime,.05)}");
R("sir.connect(sirG).connect(AC.destination);sir.start()}","sir.connect(sirG).connect(AC.destination);sir.start();\n const nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),na=nb.getChannelData(0);for(let i=0;i<na.length;i++)na[i]=Math.random()*2-1;const ns=AC.createBufferSource(),nf=AC.createBiquadFilter();nf.type='bandpass';nf.frequency.value=1400;nf.Q.value=.5;ns.buffer=nb;ns.loop=true;watG=AC.createGain();watG.gain.value=0;ns.connect(nf).connect(watG).connect(AC.destination);ns.start()}");
R("let AC=null,eng,","let AC=null,watG=null,eng,");
R("$('mapui').hidden=!mapOpen;","if(mapOpen)hush();$('mapui').hidden=!mapOpen;");
// ----- interface
R("<div id=\"big\" class=\"o\">","<button id=\"jobbtn\" hidden>Métiers (J)</button>\n<div id=\"jobs\" hidden><div id=\"jobcard\"><h2>Choisir un métier</h2><p>Le véhicule vous attend dans la rue la plus proche. Les contrats sont suspendus pendant le service.</p><div id=\"joblist\"></div><div id=\"jobft\"><button id=\"jobq\" hidden>Finir le service</button><button id=\"jobx\">Fermer</button></div></div></div>\n<div id=\"big\" class=\"o\">");
R("#gps{position:fixed;left:50%;",`#jobbtn{position:fixed;left:14px;top:calc(min(170px,36vw) + 26px);font:13px Bungee,sans-serif;background:rgba(13,22,48,.85);color:#fff;border:2px solid var(--paper);border-radius:10px;padding:6px 12px;cursor:pointer}#jobbtn[hidden],#jobs[hidden],#jobq[hidden]{display:none!important}
#jobs{position:fixed;inset:0;z-index:31;display:grid;place-items:center;background:rgba(13,22,48,.6);padding:14px;overflow:auto}#jobcard{background:var(--paper);color:var(--ink);border-radius:20px;padding:20px;max-width:760px;width:100%;box-sizing:border-box}
#jobcard h2{margin:0;font:26px Bungee,sans-serif;color:var(--blue)}#jobcard>p{margin:4px 0 14px;font-size:14px}
#joblist{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:10px}#joblist button{text-align:left;background:#e9ecf6;color:var(--ink);border:2px solid var(--jc);border-radius:12px;padding:10px 12px;font:13px/1.35 Rubik,sans-serif;cursor:pointer}
#joblist button:hover,#joblist button:focus-visible,#joblist button.on{background:#fff;box-shadow:0 0 0 2px var(--jc);outline:0}#joblist b{display:block;font:15px Bungee,sans-serif;color:var(--jc)}#joblist small{display:block;margin-top:5px;font-weight:700;color:#4a5578}
#jobft{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}#jobft button{font:14px Bungee,sans-serif;border:0;border-radius:10px;padding:9px 18px;background:var(--blue);color:#fff;cursor:pointer}#jobft #jobq{background:#b3261e}
#gps{position:fixed;left:50%;`);
R("<button id=\"tM\">Carte</button>","<button id=\"tM\">Carte</button><button id=\"tG\" hidden>Sirène</button><button id=\"tW\" hidden>Eau</button>");
R("  <kbd>Tab</kbd><span>carte et GPS</span>\n","  <kbd>Tab</kbd><span>carte et GPS</span>\n  <kbd>J</kbd><span>métiers : police, pompiers, ambulance, bus, taxi…</span>\n  <kbd>G · F</kbd><span>en service : sirène · lance à eau</span>\n");
R("display:grid;gap:12px}\n#tb button{","display:grid;gap:12px}#tb button[hidden]{display:none}\n#tb button{");
R("setJob('Contrats','Un contrat va arriver…')}","$('jobbtn').hidden=false;setJob('Contrats','Un contrat va arriver…')}");
R("#mis p{margin:0;","#mis #ms{white-space:pre-line}#mis p{margin:0;");
R("// ---------- AUDIO ----------",fs.readFileSync('raw/metropole/metiers.js','utf8').replace("$('jobs').hidden=!on;","if(on)hush();$('jobs').hidden=!on;")+"\n// ---------- AUDIO ----------");
fs.writeFileSync(f,s);

