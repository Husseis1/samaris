function fromTLE(text,protIds,foreignIds){const recs=parseTLE(text);if(!recs.length)return{err:'No TLE lines found. Check that every object has lines 1 and 2.'};
const T0=Math.floor(Math.min(...recs.map(r=>r.ms))/864e5)*864e5,by=new Map();
recs.forEach(r=>{if(!by.has(r.id))by.set(r.id,{id:r.id,name:r.name,role:protIds.includes(r.id)?'suojattu':foreignIds.includes(r.id)?'vieras':'muu',recs:[]});by.get(r.id).recs.push({...r,t:(r.ms-T0)/864e5})});
const objs=[...by.values()];objs.forEach(o=>o.recs.sort((a,b)=>a.t-b.t));
if(!objs.some(o=>o.role==='suojattu'))return{err:'None of the protected NORAD IDs were found in the data.'};
if(!objs.some(o=>o.role!=='suojattu'))return{err:'The data contains only protected objects. Add other objects too.'};
return{T0,objs,count:recs.length}}

if(typeof module!=='undefined')module.exports={fromTLE};
