function fromTLE(text,protIds,foreignIds){const recs=parseTLE(text);if(!recs.length)return{err:'TLE-rivejä ei löytynyt. Tarkista, että jokaisella kohteella on rivit 1 ja 2.'};
const T0=Math.floor(Math.min(...recs.map(r=>r.ms))/864e5)*864e5,by=new Map();
recs.forEach(r=>{if(!by.has(r.id))by.set(r.id,{id:r.id,name:r.name,role:protIds.includes(r.id)?'suojattu':foreignIds.includes(r.id)?'vieras':'muu',recs:[]});by.get(r.id).recs.push({...r,t:(r.ms-T0)/864e5})});
const objs=[...by.values()];objs.forEach(o=>o.recs.sort((a,b)=>a.t-b.t));
if(!objs.some(o=>o.role==='suojattu'))return{err:'Yksikään suojattavaksi merkitty NORAD-numero ei löytynyt datasta.'};
if(!objs.some(o=>o.role!=='suojattu'))return{err:'Datassa on vain suojattavia kohteita. Lisää myös muita kohteita.'};
return{T0,objs,count:recs.length}}

if(typeof module!=='undefined')module.exports={fromTLE};
