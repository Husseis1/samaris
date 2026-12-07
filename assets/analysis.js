const STEP=150/DAY;

function dayTrack(o,d){const r=recAt(o.recs,d+.5),out=[];for(let k=0,t=d;t<=d+1+1e-9;k++,t=d+k*STEP)out.push(pos(r,t));return out}

function minDistDay(ro,rp,po,pp,d){let best={d:1e12,t:d};const f=t=>dist(pos(ro,t),pos(rp,t));
for(let k=0;k<po.length;k++){const x=dist(po[k],pp[k]);if(x<best.d)best={d:x,t:d+k*STEP};
if(k>0&&k<po.length-1&&x<1500){const a0=dist(po[k-1],pp[k-1]),a1=dist(po[k+1],pp[k+1]);if(x<=a0&&x<=a1){let a=d+(k-1)*STEP,b=d+(k+1)*STEP;for(let j=0;j<28;j++){const m1=a+(b-a)/3,m2=b-(b-a)/3;if(f(m1)<f(m2))b=m2;else a=m1}const tm=(a+b)/2,dm=f(tm);if(dm<best.d)best={d:dm,t:tm}}}}
return best}

function detectManeuvers(o){const m={};for(let k=1;k<o.recs.length;k++){const a=o.recs[k-1],b=o.recs[k],res=dist(pos(a,b.t),pos(b,b.t)),dA=smaKm(b)-smaKm(a),pl=planeAngle(a,b,b.t);
if(res>8||Math.abs(dA)>1||pl>.02)m[Math.floor(b.t)]={t:b.t,res,dA,pl}}return m}

function analyse(data){
const objs=data.objs.filter(o=>o.recs.length),N=Math.max(1,Math.ceil(Math.max(...objs.flatMap(o=>o.recs.map(r=>r.t))))+1);
const prot=objs.filter(o=>o.role==='suojattu'),others=objs.filter(o=>o.role!=='suojattu');
objs.forEach(o=>{o.man=detectManeuvers(o)});
const pairs=[];prot.forEach(p=>others.forEach(o=>pairs.push({p,o,plane:[],dA:[],minD:[],tMin:[]})));
return{objs,prot,others,pairs,N}}

function analyseDay(A,d){const tr=new Map(A.objs.map(o=>[o,dayTrack(o,d)]));
A.pairs.forEach(pr=>{const rp=recAt(pr.p.recs,d+.5),ro=recAt(pr.o.recs,d+.5);pr.plane[d]=planeAngle(rp,ro,d+.5);pr.dA[d]=smaKm(ro)-smaKm(rp);const md=minDistDay(ro,rp,tr.get(pr.o),tr.get(pr.p),d);pr.minD[d]=md.d;pr.tMin[d]=md.t})}

function analyseAll(data){const A=analyse(data);for(let d=0;d<A.N;d++)analyseDay(A,d);return A}

async function analyseAsync(data,progress){const A=analyse(data);for(let d=0;d<A.N;d++){analyseDay(A,d);if(d%4===3){progress(d+1,A.N);await new Promise(r=>setTimeout(r,0))}}progress(A.N,A.N);return A}

function intent(A,pr,d,W=14){const d0=Math.max(0,d-W),span=d-d0,mk=Object.keys(pr.o.man).map(Number).filter(k=>k>d0&&k<=d),nm=mk.length;
const planeMan=mk.some(k=>pr.o.man[k].pl>.05),altMan=mk.some(k=>Math.abs(pr.o.man[k].dA)>1);
const conv=pr.plane[d0]-pr.plane[d],frac=pr.plane[d0]>0?conv/pr.plane[d0]:0,dAc=Math.abs(pr.dA[d0])-Math.abs(pr.dA[d]);
const same=pr.plane[d]<.5&&Math.abs(pr.dA[d])<20,md=pr.minD[d],near=pr.minD.slice(d0,d+1).filter(x=>x<100).length,why=[];let s=0;
const planeApp=planeMan&&conv>.5,altApp=altMan&&dAc>10;
if(planeApp){s+=frac>.3?3:1;why.push(`ratamuutoksilla kavensi ratatasojen eroa ${conv.toFixed(1)}° (${Math.round(frac*100)} %) ${span} vrk:ssa`)}
if(altApp){s+=1;why.push(`laski korkeuseroa ${dAc.toFixed(0)} km`)}
if(nm){s+=(planeApp&&frac>.3)||same?Math.min(nm,4):1;why.push(`${nm} ratamuutosta ${span} vrk:ssa`)}
if(same){s+=3;why.push(`samassa ratatasossa (${pr.plane[d].toFixed(2)}°) ja lähes samalla korkeudella (${pr.dA[d].toFixed(1)} km)`)}
if(md<50){s+=3;why.push(`lähin etäisyys ${md.toFixed(0)} km`)}else if(md<100){s+=2;why.push(`lähin etäisyys ${md.toFixed(0)} km`)}
if(near>=5){s+=4;why.push(`pysynyt alle 100 km päässä ${near} vrk`)}
if(planeApp&&frac>.3){const oth=A.pairs.filter(q=>q.o===pr.o&&q.p!==pr.p).map(q=>{const a=q.plane[d0];return a>0?(a-q.plane[d])/a:0});if(oth.every(f=>f<frac/2)){s+=1;why.push('lähentyminen kohdistuu juuri tähän satelliittiin')}}
const lvl=s>=8?'korkea':s>=4?'keski':'matala';
return{s,lvl,why:why.map(w=>w.replace(/(\d)\.(\d)/g,'$1,$2')),conv,nm,same,md,near}}

function alertsAt(A,d){const out=[];
A.pairs.forEach(pr=>{const it=intent(A,pr,d);
if(it.lvl!=='matala'){out.push({kind:'aie',pr,it,score:it.s,day:d,title:it.lvl==='korkea'?`${pr.o.name} varjostaa satelliittia ${pr.p.name}`:`${pr.o.name} lähestyy satelliittia ${pr.p.name}`,detail:it.why.join('; ')+'.'});return}
for(let k=d;k>=Math.max(0,d-2);k--)if(pr.minD[k]<10&&!Object.keys(pr.o.man).some(m=>m>k-7&&m<=k)){out.push({kind:'ohitus',pr,it,score:2,day:k,title:`Lähiohitus: ${pr.o.name} ja ${pr.p.name}, ${pr.minD[k].toFixed(1)} km`,detail:'Kohde ohitti satelliitin tekemättä ratamuutoksia, joten kyse on todennäköisesti satunnaisesta kohtaamisesta. Tarkista törmäysriski.'});break}});
return out.sort((a,b)=>b.score-a.score)}

if(typeof module!=='undefined')module.exports={analyse:analyseAll,analyseAsync,intent,alertsAt,minDistDay};
