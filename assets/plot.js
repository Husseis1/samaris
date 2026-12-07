const S={data:null,A:null,day:0,p:null,o:null,timer:null,busy:false};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fi=(v,d=1)=>v.toFixed(d).replace('-','−');
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dl=(d,y)=>{const x=new Date(S.data.T0+d*864e5);return`${MON[x.getUTCMonth()]} ${x.getUTCDate()}${y?', '+x.getUTCFullYear():''}`};
const pairOf=(p,o)=>S.A.pairs.find(q=>q.p===p&&q.o===o);
const lvlCol=l=>l==='korkea'?'var(--hot)':l==='keski'?'var(--warn)':'#555';
const kmFmt=v=>v>=1000?`${Math.round(v/100)*100} km`.replace(/\B(?=(\d{3})+(?!\d))/g,','):`${fi(v,v<10?1:0)} km`;

function drawMap(){const svg=$('map'),W=svg.clientWidth,H=svg.clientHeight;if(!W||!S.A||!S.p)return;
const m={l:W<520?40:56,r:16,t:30,b:44},small=W<520,d=S.day;
const lx0=-2,lx1=Math.log10(120),ly0=-1,ly1=3.3;
const xs=v=>m.l+(Math.log10(Math.min(120,Math.max(.01,v)))-lx0)/(lx1-lx0)*(W-m.l-m.r);
const ys=v=>H-m.b-(Math.log10(Math.min(2000,Math.max(.1,Math.abs(v))))-ly0)/(ly1-ly0)*(H-m.t-m.b);
let o=`<rect x="${m.l}" y="${ys(20)}" width="${xs(.5)-m.l}" height="${H-m.b-ys(20)}" fill="var(--hot)" fill-opacity=".09" rx="4"/><text x="${m.l+8}" y="${ys(20)+16}" style="fill:var(--hot);font-weight:600">Same orbit</text>`;
[.01,.1,1,10,100].forEach(v=>{const x=xs(v);o+=`<line x1="${x}" x2="${x}" y1="${m.t}" y2="${H-m.b}" stroke="var(--line)"/><text x="${x}" y="${H-m.b+18}" text-anchor="middle">${fi(v,v<1?(v<.1?2:1):0)}°</text>`});
[.1,1,10,100,1000].forEach(v=>{const y=ys(v);o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${m.l-6}" y="${y+4}" text-anchor="end">${v<1?'0,1':v}</text>`});
o+=`<text x="${W-m.r}" y="${H-6}" text-anchor="end">Orbital plane difference →</text><text x="${m.l}" y="${m.t-12}">↑ Altitude difference, km</text>`;
const prs=S.A.pairs.filter(q=>q.p===S.p),sel=prs.find(q=>q.o===S.o);
if(sel){let pts=[];for(let k=0;k<=d;k++)pts.push([xs(sel.plane[k]),ys(sel.dA[k])]);o+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-opacity=".55"/>`;
Object.keys(sel.o.man).map(Number).filter(k=>k<=d).forEach(k=>{const x=xs(sel.plane[k]),y=ys(sel.dA[k]);o+=`<rect x="${x-4}" y="${y-4}" width="8" height="8" transform="rotate(45 ${x} ${y})" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/>`})}
const items=prs.map(q=>({q,it:intent(S.A,q,d)})).sort((a,b)=>a.it.s-b.it.s);
items.forEach(({q,it})=>{const x=xs(q.plane[d]),y=ys(q.dA[d]),r=4+Math.min(it.s,12)*.45,isS=q.o===S.o;
o+=`<g data-o="${esc(q.o.id)}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${r+8}" fill="transparent"/>${it.lvl==='korkea'?`<circle class="pulse" cx="${x}" cy="${y}" r="7" fill="none" stroke="var(--hot)" stroke-width="2"/>`:''}<circle cx="${x}" cy="${y}" r="${r}" fill="${lvlCol(it.lvl)}" stroke="${isS?'var(--ink)':'var(--bg)'}" stroke-width="${isS?2.5:1.5}"/></g>`;
if(isS||(!small&&it.lvl!=='matala')||(!small&&q.o.role==='vieras')){const right=x<W-120;o+=`<text x="${right?x+r+6:x-r-6}" y="${y+4}" text-anchor="${right?'start':'end'}" style="fill:var(--ink);font-weight:${isS?600:500}">${esc(q.o.name)}</text>`}});
svg.innerHTML=o}

function drawTL(){const svg=$('tl'),W=svg.clientWidth,H=svg.clientHeight;if(!W||!S.A||!S.p||!S.o)return;const pr=pairOf(S.p,S.o);if(!pr)return;
const N=S.A.N,m={l:12,r:W<520?68:84,t:8,b:30},gap=14,lab=20,rh=(H-m.t-m.b-2*gap-3*lab)/3,xs=k=>m.l+k/(N-1||1)*(W-m.l-m.r),d=S.day;
const rows=[{lab:'Orbital plane difference',v:pr.plane,f:v=>`${fi(v,v<1?2:1)}°`,log:false},{lab:'Altitude difference',v:pr.dA.map(Math.abs),f:v=>kmFmt(v),log:false},{lab:'Closest approach per day',v:pr.minD,f:v=>kmFmt(v),log:true}];
let o='';
Object.keys(pr.o.man).map(Number).forEach(k=>{const x=xs(k);o+=`<line x1="${x}" x2="${x}" y1="${m.t}" y2="${H-m.b}" stroke="var(--hot)" stroke-opacity=".45" stroke-dasharray="3 3"/>`});
rows.forEach((r,i)=>{const y0=m.t+i*(rh+gap+lab)+lab,vals=r.v.slice(0,N);let lo=0,hi=Math.max(...vals)*1.08||1;
let ys;if(r.log){lo=Math.max(1,Math.min(...vals)*.7);hi=Math.max(lo*10,Math.max(...vals)*1.3);const a=Math.log10(lo),b=Math.log10(hi);ys=v=>y0+rh-(Math.log10(Math.max(lo,v))-a)/(b-a)*rh}else ys=v=>y0+rh-(v-lo)/(hi-lo)*rh;
o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y0+rh}" y2="${y0+rh}" stroke="var(--line)"/><text x="${m.l}" y="${y0-6}" style="fill:var(--ink);font-weight:500">${r.lab}</text>`;
const ly=Math.max(y0+10,Math.min(y0+rh,ys(vals[d])+4));if(r.log)[10,100,1000,10000].filter(v=>v>lo&&v<hi).forEach(v=>{const y=ys(v);o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="2 4"/>`+(Math.abs(y+4-ly)>14?`<text x="${W-m.r+6}" y="${y+4}">${kmFmt(v)}</text>`:'')});
o+=`<polyline points="${vals.map((v,k)=>`${xs(k).toFixed(1)},${ys(v).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="1.8"/>`;
const cx=xs(d),cy=ys(vals[d]);o+=`<circle cx="${cx}" cy="${cy}" r="4.5" fill="var(--hot)"/>`;
o+=`<text x="${W-m.r+6}" y="${ly}" style="fill:var(--ink);font-weight:600">${r.f(vals[d])}</text>`});
o+=`<line x1="${xs(d)}" x2="${xs(d)}" y1="${m.t}" y2="${H-m.b}" stroke="var(--ink)" stroke-opacity=".35"/>`;
const tick=W<520?20:10;for(let k=0;k<N;k+=tick)o+=`<text x="${xs(k)}" y="${H-10}" text-anchor="middle">${dl(k)}</text>`;
svg.innerHTML=o}

const plotObserver=new ResizeObserver(()=>{drawMap();drawTL()});
plotObserver.observe($('map'));plotObserver.observe($('tl'));
