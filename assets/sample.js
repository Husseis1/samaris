function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function sampleScenario(){
const r=rng(11),T0=Date.UTC(2026,9,1),N=61,objs=[];
const base=(id,name,h,i,raan,M,role,e=.0012)=>({id,name,role,b:{id,name,t:0,i,raan,e,argp:90,M,n:nFromAlt(h)}});
const noisy=(rec,t)=>{const x=advance(rec,t);x.M=wrap(x.M+(r()-.5)*.016);x.raan=wrap(x.raan+(r()-.5)*.002);x.i+=(r()-.5)*.002;x._p=undefined;return x};
const daily=(fn)=>{const out=[];for(let d=0;d<N;d++){const t=d+.3+r()*.4,rec=fn(t,d);if(rec)out.push(rec)}return out};
const chain=(b,man)=>{let cur=b;return daily((t,d)=>{if(man&&man[d])cur=man[d](advance(cur,t),t);return noisy(cur,t)})};

const P=[base('99101','PI-1',560,97.64,70,10,'suojattu'),base('99102','PI-2',560,97.64,100,120,'suojattu'),base('99103','PI-3',560,97.64,130,250,'suojattu')];
P.forEach(p=>{p.recs=chain(p.b);objs.push(p)});
const pi2=P[1].b,pi2At=t=>advance(pi2,t);

const VA=base('99777','FOREIGN-A',605,97.9,106,200,'vieras');
const steps={14:[5,.25,38],18:[4,.2,30],22:[3,.15,22],26:[2,.1,15],30:[1,.05,9],34:[.3,.02,4]};
const behind={36:2500,38:1200,40:400,42:150,44:45};
let va=VA.b,off=null;
VA.recs=daily((t,d)=>{if(steps[d]){const[dO,dI,dA]=steps[d],q=pi2At(t);va={...advance(va,t),_p:undefined,raan:wrap(q.raan+dO),i:q.i+dI,n:nFromAlt(560+dA)}}
if(d>=36){if(behind[d])off=behind[d];const q=pi2At(t),x={...q,_p:undefined,id:VA.id,name:VA.name,raan:wrap(q.raan+.01),i:q.i+.005,M:wrap(q.M-off/smaKm(q)/D2R)};return noisy(x,t)}
return noisy(va,t)});
objs.push(VA);

const VB=base('99778','FOREIGN-B',520,97.2,140,30,'vieras');
VB.recs=chain(VB.b,{10:x=>({...x,_p:undefined,n:nFromAlt(510)}),25:x=>({...x,_p:undefined,n:nFromAlt(500)}),40:x=>({...x,_p:undefined,n:nFromAlt(490)})});
objs.push(VB);

for(let k=0;k<4;k++){const o=base(String(99201+k),`LINK-${k+1}`,550,53,wrap(20+k*85),r()*360,'muu',.0001),man={};for(let d=5+k;d<N;d+=7)man[d]=x=>({...x,_p:undefined,n:nFromAlt(550+(r()-.5)*.6)});o.recs=chain(o.b,man);objs.push(o)}

const deb=[[600,82.5,200,15],[575,74,310,90],[540,98.2,40,200],[620,65,160,300],[590,86.4,250,40]];
deb.forEach((x,k)=>{const o=base(String(99301+k),`DEBRIS-${k+1}`,x[0],x[1],x[2],x[3],'muu',.002);o.recs=chain(o.b);objs.push(o)});

objs.forEach(o=>{delete o.b;o.recs.forEach(x=>{x.id=o.id;x.name=o.name})});
return{T0,objs};
}
