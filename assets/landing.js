{
if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelector('.earth')?.pauseAnimations();
const nav=document.getElementById('nav'),solid=()=>nav.classList.toggle('solid',scrollY>20);addEventListener('scroll',solid,{passive:true});solid();


const dd=document.querySelector('.dd'),ddb=dd.querySelector('.ddb');
const setDD=o=>{dd.classList.toggle('open',o);ddb.setAttribute('aria-expanded',o)};
ddb.addEventListener('click',e=>{e.stopPropagation();setDD(!dd.classList.contains('open'))});
dd.addEventListener('mouseenter',()=>setDD(true));dd.addEventListener('mouseleave',()=>setDD(false));
document.addEventListener('click',e=>{if(!dd.contains(e.target))setDD(false)});

const modal=document.getElementById('modal'),form=document.getElementById('mform'),steps=[...form.querySelectorAll('fieldset')],bars=[...document.querySelectorAll('.mprog i')];
const done=form.querySelector('.mdone'),back=document.getElementById('mback'),next=document.getElementById('mnext'),err=document.getElementById('merr');
let step=0,last=null;
const show=()=>{steps.forEach((f,i)=>f.hidden=i!==step);done.hidden=step<steps.length;bars.forEach((b,i)=>b.classList.toggle('on',i<=Math.min(step,2)));back.style.visibility=step>0&&step<steps.length?'visible':'hidden';next.hidden=step>=steps.length;next.textContent=step===steps.length-1?'Done':'Next';err.textContent=''};
const open=()=>{last=document.activeElement;step=0;show();modal.hidden=false;document.body.style.overflow='hidden';setTimeout(()=>form.querySelector('input')?.focus(),30)};
const close=()=>{modal.hidden=true;document.body.style.overflow='';last?.focus()};
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',open));
document.getElementById('mclose').addEventListener('click',close);
modal.addEventListener('click',e=>{if(e.target===modal)close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close()});
back.addEventListener('click',()=>{step=Math.max(0,step-1);show()});
form.addEventListener('submit',e=>{e.preventDefault();const f=steps[step];
if(f){const bad=[...f.querySelectorAll('[required]')].find(i=>!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value)));if(bad){err.textContent='Please fill in the missing fields.';bad.focus();return}}
step++;if(step===steps.length){const d=new FormData(form);document.getElementById('mmsg').textContent=`Hi! I'm ${d.get('nimi')} (${d.get('org')}, ${d.get('email')}).\nWe want to protect: ${d.get('kohteet')||'-'}\nWhat we need: ${d.get('tarve')||'-'}\nHeard about Samaris via: ${d.get('lahde')||'-'}`}show()});
document.getElementById('mcopy').addEventListener('click',()=>{navigator.clipboard.writeText(document.getElementById('mmsg').textContent).then(()=>document.getElementById('mcm').textContent='Copied.',()=>document.getElementById('mcm').textContent='Copying was blocked, select the text manually.')});
}
{
const D={"p":[5.95,5.96,5.98,5.99,6,6.01,6.02,6.03,6.04,6.05,6.06,6.07,6.08,6.09,6.1,4.97,4.99,5,5.01,3.98,3.99,4,2.98,2.99,2.99,3,3.01,1.99,2,2,2.01,0.99,1,1,0.3,0.3,0.3,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01],"a":[45,45,45,45,45,45,45,45,45,45,45,45,45,45,45,38,38,38,38,30,30,30,22,22,22,22,22,15,15,15,15,9,9,9,4,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"m":[3301,91,3049,8667,12558,12446,8472,2821,49,3513,9038,12758,12225,8081,2340,74,2582,7492,11331,13414,13103,11115,8730,6127,3222,227,45,2605,4639,6566,8341,9682,10551,11329,12117,12382,12627,2484,1197,1196,1197,399,150,150,149,45,44,45,45,45,45,43,44,45,46,45,46,44,44,47,45,45],"s":[0,2,0,0,0,0,0,0,3,0,0,0,0,0,1,4,2,2,2,7,7,7,8,8,8,8,12,9,8,8,9,9,8,8,12,12,12,12,12,12,12,12,12,12,12,14,14,14,10,14,14,14,13,13,12,12,11,11,10,10,10,10],"man":[14,18,22,26,30,34,36,38,40,42,44]};
const svg=document.getElementById('orb');
if(svg){
const back=document.getElementById('orbBack'),front=document.getElementById('orbFront'),rng=document.getElementById('dayr'),pp=document.getElementById('pp'),tabs=[...document.querySelectorAll('.tabs button')];
const N=D.p.length-1,T0=Date.UTC(2026,9,1),CX=300,CY=210,R0=-12*Math.PI/180;
const lerp=(arr,t)=>{const i=Math.min(N-1,Math.floor(t)),f=t-i;return arr[i]+(arr[i+1]-arr[i])*f};
const fi=(v,d)=>v.toFixed(d);
const km=v=>v>=1000?(Math.round(v/100)*100).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',')+' km':fi(v,0)+' km';
const pt=(rx,ry,rot,th)=>[CX+rx*Math.cos(th)*Math.cos(rot)-ry*Math.sin(th)*Math.sin(rot),CY+rx*Math.cos(th)*Math.sin(rot)+ry*Math.sin(th)*Math.cos(rot)];
const ell=(rx,ry,rot,a0,a1,st)=>{let d='';for(let k=0;k<=60;k++){const th=a0+(a1-a0)*k/60,[x,y]=pt(rx,ry,rot,th);d+=(k?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}return`<path d="${d}" fill="none" ${st}/>`};
let day=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=performance.now(),spin=0;
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(playing){day+=dt*4;if(day>N)day=0;rng.value=day}spin+=dt*(playing?1.6:0);render();requestAnimationFrame(frame)}
function render(){const p=lerp(D.p,day),a=lerp(D.a,day),m=D.m[Math.round(day)],s=D.s[Math.round(day)];
const fr=220+a*1.4,fy=80+a*.5,frot=R0+p*5*Math.PI/180;
const thP=spin;let thF;const free=thP*.9+2.2,lagA=.06+.55*Math.min(1,Math.max(0,(m-45)/2500)),shadow=thP-lagA,w=Math.min(1,Math.max(0,(day-35)/2));thF=free+(shadow-free)*w;
const pP=pt(220,80,R0,thP),pF=pt(fr,fy,frot,thF);
let b=ell(220,80,R0,Math.PI,2*Math.PI,'stroke="#fff" stroke-opacity=".28" stroke-width="1.3"')+ell(fr,fy,frot,Math.PI,2*Math.PI,'stroke="#a8a8a8" stroke-opacity=".35" stroke-width="1.3" stroke-dasharray="4 5"');
let f=ell(220,80,R0,0,Math.PI,'stroke="#fff" stroke-opacity=".7" stroke-width="1.5"')+ell(fr,fy,frot,0,Math.PI,'stroke="#a8a8a8" stroke-opacity=".8" stroke-width="1.5" stroke-dasharray="4 5"');
const behind=([x,y])=>Math.hypot(x-CX,y-CY)<74&&y<CY;
const sat=(q,c,lab,dx)=>`<g opacity="${behind(q)?.25:1}"><circle cx="${q[0]}" cy="${q[1]}" r="10" fill="${c}" fill-opacity=".18"/><circle cx="${q[0]}" cy="${q[1]}" r="5" fill="${c}"/><text x="${q[0]+dx}" y="${q[1]-12}" fill="${c}" text-anchor="${dx<0?'end':'start'}">${lab}</text></g>`;
if(day>=37){f+=`<line x1="${pP[0]}" y1="${pP[1]}" x2="${pF[0]}" y2="${pF[1]}" stroke="#e8e8e8" stroke-dasharray="2 3"/>`}
const mk=D.man.find(k=>day>=k&&day<k+.8);if(mk!=null)f+=`<circle cx="${pF[0]}" cy="${pF[1]}" r="${10+(day-mk)*30}" fill="none" stroke="#e8e8e8" stroke-opacity="${1-(day-mk)/.8}"/><text x="${pF[0]-14}" y="${pF[1]+26}" fill="#ffffff" text-anchor="end">manoeuvre</text>`;
f+=sat(pP,'#ffffff','PI-2',12)+sat(pF,'#a8a8a8','FOREIGN-A',-12);
back.innerHTML=b;front.innerHTML=f;
document.getElementById('v1').textContent=fi(p,p<1?2:1)+'°';document.getElementById('v2').textContent=fi(Math.abs(a),0)+' km';document.getElementById('v3').textContent=km(m);document.getElementById('v4').textContent=s;
document.getElementById('sb').style.width=Math.min(100,s/14*100)+'%';
const st=document.getElementById('stt');st.className='st0'+(s>=8?' h':s>=4?' k':'');st.textContent=s>=8?'High risk: shadowing':s>=4?'Watch: approaching':'No signs of intent';
const dt=new Date(T0+Math.floor(day)*864e5);document.getElementById('dlab2').textContent=`${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][dt.getUTCMonth()]} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
const act=day<22?0:day<44?1:2;tabs.forEach((t,i)=>t.setAttribute('aria-selected',i===act))}
rng.max=N;rng.addEventListener('input',()=>{day=+rng.value;render()});
pp.addEventListener('click',()=>{playing=!playing;pp.textContent=playing?'❚❚':'▶';pp.setAttribute('aria-label',playing?'Pause':'Play')});
if(!playing){pp.textContent='▶';pp.setAttribute('aria-label','Play')}
tabs.forEach(t=>t.addEventListener('click',()=>{day=+t.dataset.d;rng.value=day;render()}));
requestAnimationFrame(frame);
}
}
