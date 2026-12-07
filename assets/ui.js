function renderHead(){const A=S.A,d=S.day,al=alertsAt(A,d),hi=al.filter(a=>a.kind==='aie'&&a.it.lvl==='korkea');
const recentMan=A.others.reduce((s,o)=>s+Object.keys(o.man).filter(k=>k>d-14&&k<=d).length,0),pass=al.filter(a=>a.kind==='ohitus').length;
$('kpis').innerHTML=[[new Set(hi.map(a=>a.pr.o.id)).size,'objects shadowing',1],[recentMan,'manoeuvres in 14 days'],[pass,'close passes under 10 km'],[A.objs.length,'tracked objects'],[A.N,'days of data']].map(k=>`<div class="kpi ${k[2]&&k[0]?'hot':''}"><b>${k[0]}</b><span>${k[1]}</span></div>`).join('');
const top=al[0];$('finding').textContent=!top?'No signs of shadowing on the selected day':top.kind==='aie'&&top.it.lvl==='korkea'&&top.it.same?`${top.pr.o.name} has matched its orbit to ${top.pr.p.name} and is following it at ${kmFmt(top.pr.minD[d])}`:top.title;
$('dlab').textContent=dl(d,1)}

function renderChips(){$('chips').innerHTML=S.A.prot.map(p=>{const n=alertsAt(S.A,S.day).filter(a=>a.pr.p===p&&a.kind==='aie'&&a.it.lvl==='korkea').length;return`<button data-p="${esc(p.id)}" aria-pressed="${p===S.p}">${esc(p.name)}${n?` <span style="color:var(--hot)">●</span>`:''}</button>`}).join('')}

function renderAlerts(){const al=alertsAt(S.A,S.day);
$('alerts').innerHTML=al.length?al.map((a,i)=>{const lv=a.kind==='ohitus'?'keski':a.it.lvl;return`<button class="al ${lv}" data-a="${i}"><span class="lv">${a.kind==='ohitus'?'Close pass':lv==='korkea'?'High risk':'Watch'} · ${a.pr.p.name} · ${dl(a.day,1)}</span><h3>${esc(a.title)}</h3><p>${esc(a.detail)}</p></button>`}).join(''):'<div class="empty">No alerts on the selected day.</div>';
S.alerts=al}

function renderObjs(){const d=S.day,rows=S.A.pairs.filter(q=>q.p===S.p).map(q=>({q,it:intent(S.A,q,d)})).sort((a,b)=>b.it.s-a.it.s);
$('objs').innerHTML=`<thead><tr><th>Object</th><th>Role</th><th>Altitude</th><th>Inclination</th><th>Manoeuvres</th><th>Plane diff.</th><th>Alt. diff.</th><th>Closest today</th><th>Score</th></tr></thead><tbody>${rows.map(({q,it})=>{const r=recAt(q.o.recs,d+.5);return`<tr data-o="${esc(q.o.id)}"><td><b>${esc(q.o.name)}</b><div class="small">NORAD ${esc(q.o.id)}</div></td><td><span class="tag ${q.o.role}">${({suojattu:'protected',vieras:'foreign',muu:'other'})[q.o.role]||q.o.role}</span></td><td class="n">${fi(smaKm(r)-RE,0)} km</td><td class="n">${fi(r.i,2)}°</td><td class="n">${Object.keys(q.o.man).filter(k=>k<=d).length}</td><td class="n">${fi(q.plane[d],q.plane[d]<1?2:1)}°</td><td class="n">${fi(q.dA[d],1)} km</td><td class="n">${kmFmt(q.minD[d])}</td><td class="n" style="color:${lvlCol(it.lvl)};font-weight:600">${it.s}</td></tr>`}).join('')}</tbody>`}

function renderPair(){const pr=pairOf(S.p,S.o);if(!pr)return;const d=S.day,it=intent(S.A,pr,d);
$('ptitle').textContent=`Threat assessment: ${pr.o.name} → ${pr.p.name}`;
$('obj').innerHTML=S.A.others.map(o=>`<option value="${esc(o.id)}" ${o===S.o?'selected':''}>${esc(o.name)}</option>`).join('');
$('score').innerHTML=`<b style="color:${lvlCol(it.lvl)}">${it.s}</b> points · ${it.lvl==='korkea'?'high risk':it.lvl==='keski'?'watch':'low risk'}`;
$('why').innerHTML=(it.why.length?it.why:['no signs of approach on the selected day']).map(w=>`<li>${esc(w)}</li>`).join('');
const mans=Object.keys(pr.o.man).map(Number).filter(k=>k<=d);
$('report').textContent=[`THREAT ASSESSMENT – ${pr.o.name} (NORAD ${pr.o.id}) relative to ${pr.p.name} (NORAD ${pr.p.id})`,`Date: ${dl(d,1)} · Data: ${dl(0,1)} – ${dl(S.A.N-1,1)}, ${S.A.objs.reduce((s,o)=>s+o.recs.length,0)} TLE element sets`,'',`Assessment: ${({korkea:'HIGH',keski:'WATCH',matala:'LOW'})[it.lvl]} (${it.s} points)`,...it.why.map(w=>`- ${w}`),'',`Current state: plane difference ${fi(pr.plane[d],2)}°, altitude difference ${fi(pr.dA[d],1)} km, closest approach of the day ${kmFmt(pr.minD[d])}.`,`Detected manoeuvres (${mans.length}): ${mans.map(k=>`${dl(k)} (${pr.o.man[k].pl>.05?'plane change':Math.abs(pr.o.man[k].dA)>1?'altitude change':'phasing'})`).join(', ')||'none'}`,'','Method: public TLE data, J2 propagation, manoeuvres detected from the difference between the prediction and the new element set. Distances are within TLE accuracy (kilometres).'].join('\n')}

function renderAll(){if(!S.A)return;renderHead();renderChips();renderAlerts();renderObjs();renderPair();drawMap();drawTL()}

$('chips').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;S.p=S.A.prot.find(p=>p.id===b.dataset.p);renderAll()});
$('alerts').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=S.alerts[+b.dataset.a];S.p=a.pr.p;S.o=a.pr.o;renderAll();$('pari').scrollIntoView({behavior:'smooth'})});
$('map').addEventListener('click',e=>{const g=e.target.closest('[data-o]');if(!g)return;S.o=S.A.others.find(o=>o.id===g.dataset.o);renderAll()});
$('objs').addEventListener('click',e=>{const r=e.target.closest('[data-o]');if(!r)return;S.o=S.A.others.find(o=>o.id===r.dataset.o);renderAll();$('pari').scrollIntoView({behavior:'smooth'})});
$('obj').addEventListener('change',e=>{S.o=S.A.others.find(o=>o.id===e.target.value);renderAll()});
$('copy').addEventListener('click',()=>{navigator.clipboard.writeText($('report').textContent).then(()=>$('cmsg').textContent='Copied to clipboard.',()=>{$('cmsg').textContent='Copying was blocked. Open "Threat assessment as text" and select the text.'})});
