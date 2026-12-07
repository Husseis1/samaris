async function load(data,label){if(S.busy)return;S.busy=true;stop();S.data=data;S.A=null;
const bar=$('prog').firstElementChild;$('prog').style.visibility='visible';$('finding').textContent='Propagating orbits…';
S.A=await analyseAsync(data,(k,n)=>{bar.style.width=`${Math.round(k/n*100)}%`});
$('prog').style.visibility='hidden';S.day=S.A.N-1;$('day').max=S.A.N-1;$('day').value=S.day;$('scope').textContent=label;
const top=alertsAt(S.A,S.day)[0];S.p=top?top.pr.p:S.A.prot[0];S.o=top?top.pr.o:(S.A.others.find(o=>o.role==='vieras')||S.A.others[0]);
S.busy=false;renderAll()}

function stop(){if(S.timer){clearInterval(S.timer);S.timer=null}$('play').textContent='▶ Play'}
$('day').addEventListener('input',e=>{S.day=+e.target.value;renderAll()});
$('play').addEventListener('click',()=>{if(!S.A)return;if(S.timer)return stop();if(S.day>=S.A.N-1)S.day=0;$('play').textContent='❚❚ Pause';S.timer=setInterval(()=>{S.day=Math.min(S.A.N-1,S.day+1);$('day').value=S.day;renderAll();if(S.day>=S.A.N-1)stop()},350)});

const ids=s=>s.split(/[\s,;]+/).map(x=>x.trim()).filter(Boolean);
$('run').addEventListener('click',()=>{const r=fromTLE($('tle').value,ids($('pid').value),ids($('fid').value));if(r.err){$('imsg').textContent=r.err;return}
$('imsg').textContent=`Read ${r.count} TLE element sets, ${r.objs.length} objects.`;load({T0:r.T0,objs:r.objs},'Your orbital data');$('kartta').scrollIntoView({behavior:'smooth'})});
$('reset').addEventListener('click',()=>{load(sampleScenario(),'Example scenario, fictional satellites');$('imsg').textContent='Example scenario restored.'});

const demo=sampleScenario();
$('tle').placeholder=demo.objs.filter(o=>['99102','99777'].includes(o.id)).flatMap(o=>o.recs.slice(0,2).map(r=>formatTLE(r,demo.T0))).join('\n');
load(demo,'Example scenario, fictional satellites');
