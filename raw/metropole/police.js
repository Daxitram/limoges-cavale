// ---------- POLICE PROGRESSIVE ----------
// COPN : poursuivants en même temps, par étoile. Une bêtise = une étoile au plus, puis 10 s de répit ; les renforts arrivent un par un.
const COPN=[0,1,2,3,4,6],COP={up:-99,ram:-99,next:0};
function heatUp(pts){let k=stars;if(time-COP.up>10)k+=pts>=3?2:1;k=Math.min(k,5);heat=Math.min(heat+pts,k<5?Math.max(heat,TH[k+1]-.01):99);const s=Math.max(stars,starsOf(heat));if(s>stars){COP.up=time;COP.next=Math.max(COP.next,time+7)}return s}
const chasers=()=>cars.filter(c=>c.driver==='police'&&c.mode==='chase');
// choc avec la police : compté seulement si c'est le joueur qui fonce dedans (mine, his : vitesses d'approche)
function copRam(o,mine,his,imp){if(imp>5&&mine>4&&mine>his*1.2){o.hitP=time;if(time-COP.ram>5){COP.ram=time;crime(1,stars?null:'Vous avez percuté la police !')}}}
// un piéton renversé sans témoin : la première fois, personne n'appelle la police
function pedHit(){if(!stars&&heat<.5&&!nearCop(120)){crime(.5,'Un piéton renversé ! Personne n’a prévenu la police… cette fois.');return}crime(1,stars===0?'Un piéton renversé ! La police arrive.':null)}
// dix fois par seconde : trop de poursuivants, les plus loin abandonnent ; un renfort toutes les 7 s
function copsUpd(){const T=P.car||P;if(!stars)heat=Math.max(0,heat-.1/60);const L=chasers();if(L.length>COPN[stars]){L.sort((a,b)=>dist(a,T)-dist(b,T));for(const c of L.slice(COPN[stars])){c.mode='patrol';c.e=-1}}
 const n=cars.filter(c=>c.driver==='police').length;if(!stars){if(n<2)spawnOnRoad('police','police',90,240);return}
 if(L.length<COPN[stars]&&time>=COP.next){const c=spawnOnRoad('police','police',120,240);if(c){c.mode='chase';c.e=-1;COP.next=time+7}}}
