{
const nav=document.getElementById('nav'),solid=()=>nav.classList.toggle('solid',scrollY>20);addEventListener('scroll',solid,{passive:true});solid();
try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.getElementById('hero').pauseAnimations()}catch(e){}

const dd=document.querySelector('.dd'),ddb=dd.querySelector('.ddb');
const setDD=o=>{dd.classList.toggle('open',o);ddb.setAttribute('aria-expanded',o)};
ddb.addEventListener('click',e=>{e.stopPropagation();setDD(!dd.classList.contains('open'))});
dd.addEventListener('mouseenter',()=>setDD(true));dd.addEventListener('mouseleave',()=>setDD(false));
document.addEventListener('click',e=>{if(!dd.contains(e.target))setDD(false)});

const modal=document.getElementById('modal'),form=document.getElementById('mform'),steps=[...form.querySelectorAll('fieldset')],bars=[...document.querySelectorAll('.mprog i')];
const done=form.querySelector('.mdone'),back=document.getElementById('mback'),next=document.getElementById('mnext'),err=document.getElementById('merr');
let step=0,last=null;
const show=()=>{steps.forEach((f,i)=>f.hidden=i!==step);done.hidden=step<steps.length;bars.forEach((b,i)=>b.classList.toggle('on',i<=Math.min(step,2)));back.style.visibility=step>0&&step<steps.length?'visible':'hidden';next.hidden=step>=steps.length;next.textContent=step===steps.length-1?'Valmis':'Seuraava';err.textContent=''};
const open=()=>{last=document.activeElement;step=0;show();modal.hidden=false;document.body.style.overflow='hidden';setTimeout(()=>form.querySelector('input')?.focus(),30)};
const close=()=>{modal.hidden=true;document.body.style.overflow='';last?.focus()};
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',open));
document.getElementById('mclose').addEventListener('click',close);
modal.addEventListener('click',e=>{if(e.target===modal)close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close()});
back.addEventListener('click',()=>{step=Math.max(0,step-1);show()});
form.addEventListener('submit',e=>{e.preventDefault();const f=steps[step];
if(f){const bad=[...f.querySelectorAll('[required]')].find(i=>!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value)));if(bad){err.textContent='Täytä puuttuvat kentät.';bad.focus();return}}
step++;if(step===steps.length){const d=new FormData(form);document.getElementById('mmsg').textContent=`Hei! Olen ${d.get('nimi')} (${d.get('org')}, ${d.get('email')}).\nHaluamme suojata: ${d.get('kohteet')||'-'}\nTarve: ${d.get('tarve')||'-'}\nKuulin Ratavahdista: ${d.get('lahde')||'-'}`}show()});
document.getElementById('mcopy').addEventListener('click',()=>{navigator.clipboard.writeText(document.getElementById('mmsg').textContent).then(()=>document.getElementById('mcm').textContent='Kopioitu.',()=>document.getElementById('mcm').textContent='Kopiointi estetty, valitse teksti käsin.')});
}
