const MU=398600.4418,RE=6378.137,J2=1.08262668e-3,D2R=Math.PI/180,DAY=86400;

function prep(r){if(r._p)return r._p;const n0=r.n*2*Math.PI/DAY,a=Math.cbrt(MU/(n0*n0)),e=r.e,p=a*(1-e*e),k=1.5*J2*(RE/p)**2,i=r.i*D2R,ci=Math.cos(i),si=Math.sin(i);
r._p={a,e,ci,si,b:Math.sqrt(1-e*e),nb:n0*(1+k*Math.sqrt(1-e*e)*(1-1.5*si*si)),od:-k*n0*ci,wd:.5*k*n0*(5*ci*ci-1)};return r._p}

function angles(r,t){const q=prep(r),dt=(t-r.t)*DAY;return{M:r.M*D2R+q.nb*dt,O:r.raan*D2R+q.od*dt,w:r.argp*D2R+q.wd*dt}}

function pos(r,t){const q=prep(r),{M,O,w}=angles(r,t);let E=M;for(let k=0;k<6;k++)E-=(E-q.e*Math.sin(E)-M)/(1-q.e*Math.cos(E));
const x=q.a*(Math.cos(E)-q.e),y=q.a*q.b*Math.sin(E),cO=Math.cos(O),sO=Math.sin(O),cw=Math.cos(w),sw=Math.sin(w);
return[x*(cO*cw-sO*sw*q.ci)-y*(cO*sw+sO*cw*q.ci),x*(sO*cw+cO*sw*q.ci)+y*(cO*cw*q.ci-sO*sw),x*sw*q.si+y*cw*q.si]}

function normal(r,t){const q=prep(r),O=angles(r,t).O;return[q.si*Math.sin(O),-q.si*Math.cos(O),q.ci]}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const planeAngle=(r1,r2,t)=>{const a=normal(r1,t),b=normal(r2,t);return Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])))/D2R};
const smaKm=r=>prep(r).a;
const nFromAlt=h=>Math.sqrt(MU/(RE+h)**3)*DAY/(2*Math.PI);
const wrap=d=>((d%360)+360)%360;

function advance(r,t){const{M,O,w}=angles(r,t);return{...r,_p:undefined,t,M:wrap(M/D2R),raan:wrap(O/D2R),argp:wrap(w/D2R)}}
function recAt(recs,t){let c=recs[0];for(const r of recs){if(r.t<=t+1e-9)c=r;else break}return c}

function checksum(l){let s=0;for(const ch of l)s+=ch==='-'?1:/\d/.test(ch)?+ch:0;return s%10}
const fx=(v,w,d)=>v.toFixed(d).padStart(w);
function formatTLE(r,t0){const ms=t0+r.t*DAY*1e3,d=new Date(ms),y=d.getUTCFullYear(),doy=(ms-Date.UTC(y,0,1))/864e5+1,id=String(r.id).padStart(5,'0').slice(-5);
const l1=`1 ${id}U ${(r.intl||'26001A').padEnd(8).slice(0,8)} ${String(y%100).padStart(2,'0')}${doy.toFixed(8).padStart(12,'0')}  .00000000  00000-0  00000-0 0  999`;
const l2=`2 ${id} ${fx(r.i,8,4)} ${fx(wrap(r.raan),8,4)} ${Math.round(r.e*1e7).toString().padStart(7,'0')} ${fx(wrap(r.argp),8,4)} ${fx(wrap(r.M),8,4)} ${fx(r.n,11,8)}${String(r.rev||1).padStart(5)}`;
return[r.name,l1+checksum(l1),l2+checksum(l2)].join('\n')}

function parseTLE(text){const L=text.split(/\r?\n/).map(s=>s.replace(/\s+$/,'')),out=[];let name=null;
for(let k=0;k<L.length;k++){const l=L[k];if(l.startsWith('1 ')&&L[k+1]&&L[k+1].startsWith('2 ')){const l2=L[k+1],yy=+l.slice(18,20),doy=+l.slice(20,32),y=yy<57?2000+yy:1900+yy,ms=Date.UTC(y,0,1)+(doy-1)*864e5,id=l2.slice(2,7).trim();
const r={id,name:(name||id).trim(),ms,i:+l2.slice(8,16),raan:+l2.slice(17,25),e:+('0.'+l2.slice(26,33).trim()),argp:+l2.slice(34,42),M:+l2.slice(43,51),n:+l2.slice(52,63)};
if([r.ms,r.i,r.raan,r.e,r.argp,r.M,r.n].every(Number.isFinite)&&r.n>0)out.push(r);name=null;k++}else if(l.trim())name=l.replace(/^0\s+/,'')}
return out}

if(typeof module!=='undefined')module.exports={pos,normal,dist,planeAngle,smaKm,nFromAlt,advance,recAt,formatTLE,parseTLE,wrap,DAY};
