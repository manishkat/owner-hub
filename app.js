/* Owner Hub — demo. All data is fake and stored in this browser (localStorage). */
(function(){
'use strict';
const KEY='oh-data-v1', SKEY='oh-sess-v1';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>(n<0?'-':'')+'$'+Math.abs(n).toLocaleString('en-AU',{minimumFractionDigits:2,maximumFractionDigits:2});
const money0=n=>(n<0?'-':'')+'$'+Math.round(Math.abs(n)).toLocaleString('en-AU');
const uid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>new Date(s+'T00:00:00');
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const weekStart=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const dayIdx=s=>(parse(s).getDay()+6)%7;
const fmtD=s=>parse(s).toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'});
const toMin=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const fmtT=t=>{if(!t)return '—';let [h,m]=t.split(':').map(Number);const ap=h>=12?'pm':'am';h=h%12||12;return h+(m?':'+pad(m):'')+ap};
const hrsOf=(a,b)=>{if(!a||!b)return 0;let m=toMin(b)-toMin(a);if(m<0)m+=1440;if(m>300)m-=30;return Math.max(0,m/60)}; // 30-min unpaid break over 5h
const todayS=()=>iso(new Date());
const nowT=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const COLORS=['#1F6FB2','#C8102E','#0E7C66','#7B2CBF','#D97706','#0F766E','#BE185D','#4D7C0F'];
const initials=n=>n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();
const SUPER=0.12, SAT=1.25, SUN=1.5;

/* ---------- demo data ---------- */
function rng(seed){return()=>{seed=(seed*9301+49297)%233280;return seed/233280}}
function seed(){
  const r=rng(42), today=new Date(), ws=weekStart(today), tS=iso(today);
  const exp=n=>iso(addDays(today,n));
  const companies=[
    {id:'c1',name:'Northline Clothing',type:'Fashion retail',address:'Smith Street Mall, Darwin City NT 0800',phone:'(08) 5550 2100',abn:'DEMO 11 111 111 111',color:'#7B2CBF'},
    {id:'c2',name:'Katwal Store',type:'Nepali grocery',address:'Muirhead NT 0810',phone:'(08) 5550 1234',abn:'DEMO 22 222 222 222',color:'#C8102E'},
    {id:'c3',name:'Top End Café',type:'Café & takeaway',address:'Casuarina NT 0810',phone:'(08) 5550 3300',abn:'DEMO 33 333 333 333',color:'#0E7C66'}];
  const S=(id,name,co,role,type,rate,unav,certs,pat)=>({id,name,co,role,type,rate,unav,certs,pat,email:name.toLowerCase().replace(/ /g,'.')+'@example.com',phone:'04'+String(Math.floor(r()*1e8)).padStart(8,'0'),start:exp(-Math.floor(60+r()*700)),
    onboard:{'Contract signed':true,'TFN declaration':true,'Super choice form':true,'Bank details (in payroll)':true,'ID checked':true,'Induction done':true}});
  const staff=[
    S('s1','Aisha Rahman','c1','Store Manager','Full-time',34.50,[6],[{n:'First Aid',e:exp(210)}],[[0,'09:00','17:30'],[1,'09:00','17:30'],[2,'09:00','17:30'],[3,'09:00','17:30'],[4,'09:00','17:30']]),
    S('s2','Liam Carter','c1','Sales Assistant','Casual',31.20,[0],[],[[4,'12:00','20:00'],[5,'09:00','17:00'],[6,'10:00','16:00']]),
    S('s3','Mia Nguyen','c1','Sales Assistant','Part-time',26.80,[],[{n:'First Aid',e:exp(18)}],[[1,'10:00','16:00'],[3,'10:00','18:00'],[5,'09:00','17:00']]),
    S('s4','Jack Wilson','c1','Sales Assistant','Casual',31.20,[5],[],[[2,'12:00','18:00'],[6,'10:00','16:00']]),
    S('s5','Sita Gurung','c2','Store Manager','Full-time',33.00,[],[{n:'First Aid',e:exp(300)},{n:'Food Safety Supervisor',e:exp(120)}],[[0,'08:00','16:30'],[1,'08:00','16:30'],[2,'08:00','16:30'],[3,'08:00','16:30'],[5,'08:00','16:30']]),
    S('s6','Ramesh Thapa','c2','Stock & Shelves','Casual',30.50,[],[],[[0,'14:00','20:00'],[2,'14:00','20:00'],[4,'14:00','21:00'],[5,'14:00','21:00']]),
    S('s7','Priya Sharma','c2','Checkout','Part-time',25.90,[3],[{n:'Food Safety',e:exp(-5)}],[[3,'09:00','15:00'],[4,'09:00','15:00'],[6,'09:00','17:00']]),
    S('s8','Bikash Rai','c2','Delivery Driver','Casual',31.80,[],[{n:'Driver licence',e:exp(540)}],[[1,'11:00','19:00'],[4,'11:00','19:00'],[5,'10:00','18:00']]),
    S('s9','Olivia Brown','c3','Café Manager','Full-time',35.00,[],[{n:'RSA',e:exp(400)},{n:'Food Safety Supervisor',e:exp(25)}],[[0,'06:30','15:00'],[1,'06:30','15:00'],[2,'06:30','15:00'],[3,'06:30','15:00'],[4,'06:30','15:00']]),
    S('s10','Noah Smith','c3','Barista','Casual',32.10,[2],[{n:'RSA',e:exp(150)}],[[4,'06:30','13:00'],[5,'07:00','14:00'],[6,'07:00','14:00']]),
    S('s11','Chloe Lee','c3','Kitchen Hand','Casual',30.40,[],[{n:'Food Safety',e:exp(90)}],[[0,'07:00','13:00'],[2,'07:00','13:00'],[5,'07:00','14:00'],[6,'07:00','14:00']]),
    S('s12','Ethan Davis','c3','Cook','Full-time',31.90,[6],[{n:'Food Safety',e:exp(60)},{n:'First Aid',e:exp(-30)}],[[1,'06:00','14:30'],[2,'06:00','14:30'],[3,'06:00','14:30'],[4,'06:00','14:30'],[5,'06:00','14:30']])];
  staff.forEach((s,i)=>s.color=COLORS[i%COLORS.length]);
  const shifts=[], ts=[];
  for(const w of [-1,0,1]) for(const s of staff) for(const [d,a,b] of s.pat){
    const date=iso(addDays(ws,w*7+d));const id=uid();
    shifts.push({id,staff:s.id,co:s.co,date,start:a,end:b,note:'',pub:w<1});
    if(date<tS){const j=()=>Math.round((r()-.5)*14);const sh=(t,x)=>{let m=toMin(t)+x;return pad(Math.floor(m/60))+':'+pad(m%60)};
      ts.push({id:uid(),staff:s.id,co:s.co,date,in:sh(a,j()),out:sh(b,j()+3),shift:id,status:w<0?'approved':'pending'});}
  }
  staff.forEach(s=>delete s.pat);
  const tx=[];const T=(co,date,type,cat,amt,note)=>tx.push({id:uid(),co,date,type,cat,amt:Math.round(amt*100)/100,note:note||''});
  const sales={c1:[6000,9500],c2:[9000,13500],c3:[7000,10500]}, rent={c1:4200,c2:3500,c3:3900}, wageWk={c1:3300,c2:3900,c3:5200};
  for(let w=-9;w<0;w++){const end=iso(addDays(ws,w*7+6));
    for(const c of companies){const [lo,hi]=sales[c.id];const s=lo+r()*(hi-lo);
      T(c.id,end,'income','Sales',s,'Weekly takings');T(c.id,iso(addDays(ws,w*7+2)),'expense','Stock',s*(.33+r()*.1),'Supplier orders');
      T(c.id,iso(addDays(ws,w*7+3)),'expense','Wages',wageWk[c.id]*(.9+r()*.2),'Pay run incl. super');}}
  const days=(today.getDay()+6)%7;
  if(days>0)for(const c of companies){const [lo,hi]=sales[c.id];T(c.id,iso(addDays(today,-1)),'income','Sales',(lo+r()*(hi-lo))*days/7,'Week to date');}
  for(const m of [-2,-1,0]){const d=new Date(today.getFullYear(),today.getMonth()+m,1);
    for(const c of companies){T(c.id,iso(d),'expense','Rent',rent[c.id],'Monthly rent');T(c.id,iso(addDays(d,14)),'expense','Power & water',500+r()*450,'Utilities');}}
  const jobs=[
    {id:'j1',co:'c1',title:'Casual Sales Assistant',type:'Casual',pay:'$31.20/hr (demo)',open:true,desc:'Help customers find their fit, run the register and keep the store looking sharp. Weekends required.'},
    {id:'j2',co:'c3',title:'Barista',type:'Casual',pay:'$32.10/hr (demo)',open:true,desc:'Make great coffee in a busy morning café. 1+ year barista experience. RSA a plus.'},
    {id:'j3',co:'c2',title:'Delivery Driver',type:'Casual',pay:'$31.80/hr (demo)',open:false,desc:'Deliver grocery orders around Darwin northern suburbs. Full licence required.'}];
  const C=(job,name,stage,days,note)=>({id:uid(),job,name,email:name.toLowerCase().replace(/ /g,'.')+'@example.com',phone:'04'+String(Math.floor(r()*1e8)).padStart(8,'0'),stage,date:exp(-days),note,why:'I live nearby, I am reliable and available most weekends.'});
  const cands=[C('j1','Zara Ali','Applied',1,''),C('j1','Tom Baker','Applied',2,''),C('j1','Grace Kim','Interview',5,'Interview Thu 2pm'),C('j1','Sam Jones','Not suitable',9,'No weekend availability'),
    C('j2','Leo Martin','Applied',0,''),C('j2','Ruby Patel','Offer',6,'Great trial shift'),C('j3','Hari Bhandari','Hired',20,'Started — see Bikash profile')];
  const leave=[{id:uid(),staff:'s3',from:exp(9),to:exp(10),type:'Annual leave',reason:'Family visit',status:'pending'}];
  const docs=DOCS();
  return {companies,staff,shifts,ts,tx,jobs,cands,leave,docs,v:1};
}
function DOCS(){return [
 {id:'d1',cat:'Hiring',title:'Casual employment contract (template)',body:`CASUAL EMPLOYMENT CONTRACT — TEMPLATE ONLY

Employer: [Company name], ABN [ABN]
Employee: [Full name]
Position: [Role]    Start date: [Date]
Award: [Name of modern award] — classification [Level]

1. Casual employment. You are employed on a casual basis. There is no firm advance commitment to continuing work with an agreed pattern.
2. Pay. $[rate] per hour, which includes the 25% casual loading. Penalty rates apply as set out in the award.
3. Hours. Shifts are offered through the roster in Owner Hub. You can accept or decline shifts.
4. Superannuation. Paid at the current Super Guarantee rate into your chosen fund.
5. Policies. You agree to follow the Work Health & Safety and Privacy policies.
6. Ending employment. Either party may end the employment with notice as required by the award.

The Casual Employment Information Statement and Fair Work Information Statement are provided with this contract.

Signed (Employer) ____________   Signed (Employee) ____________   Date ________

NOTE: Template for demo only. Check your award at fairwork.gov.au or get advice before using.`},
 {id:'d2',cat:'Hiring',title:'New starter onboarding checklist',body:`NEW STARTER CHECKLIST

Before day 1
[ ] Contract signed and returned
[ ] Fair Work Information Statement given (plus Casual Employment Information Statement for casuals)
[ ] TFN declaration completed (goes into payroll software, not stored here)
[ ] Super choice form / stapled fund check
[ ] Bank details entered in payroll software
[ ] ID and right-to-work checked
[ ] Certificates copied (First Aid, RSA, Food Safety, WWCC as needed)

Day 1
[ ] Site tour, fire exits, first aid kit
[ ] WHS induction and incident reporting
[ ] Owner Hub login, how to clock in and see rosters
[ ] Introduce to team and buddy

Week 1
[ ] Check-in with manager
[ ] Training plan agreed`},
 {id:'d3',cat:'Policies',title:'Work health & safety policy',body:`WORK HEALTH & SAFETY POLICY

We are committed to a safe workplace for staff, customers and visitors.

Everyone must:
• Follow safe work procedures and use protective equipment provided.
• Report hazards, near misses and injuries straight away to a manager.
• Not work while impaired by alcohol or drugs.

Managers must:
• Keep first aid kits stocked and know who holds current First Aid certificates.
• Record every incident in the incident register within 24 hours.
• Review hazards monthly.

Serious incidents must be reported to NT WorkSafe.

Template only — adapt to your business.`},
 {id:'d4',cat:'Policies',title:'Staff privacy notice',body:`STAFF PRIVACY NOTICE

We collect your name, contact details, availability, hours worked and certificates to run rosters and pay.
Tax file numbers and bank details are kept only in our payroll software.
Only the owner and your manager can see your records.
You can ask to see or correct your information at any time.

Template only.`},
 {id:'d5',cat:'Forms',title:'Incident report form',body:`INCIDENT REPORT

Date & time: ________   Location: ________
People involved: ________________________
What happened: __________________________
__________________________________________
Injury? Yes / No   First aid given? Yes / No   By: ________
Witnesses: ______________________________
Action taken to prevent it happening again: _______________

Reported by: ________   Manager: ________   Signature: ________`}]}

let D, sess;
function load(){try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!D||D.v!==1){D=seed();save()}
  try{sess=JSON.parse(localStorage.getItem(SKEY))}catch(e){}sess=sess||{role:'owner',who:'',co:'all'}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}
function saveSess(){try{localStorage.setItem(SKEY,JSON.stringify(sess))}catch(e){}}

const co=id=>D.companies.find(c=>c.id===id)||{name:'?',color:'#999'};
const st=id=>D.staff.find(s=>s.id===id)||{name:'(removed)',color:'#999',rate:0};
const coDot=id=>`<span class="dot" style="background:${co(id).color}"></span>${esc(co(id).name)}`;
const av=s=>`<span class="av" style="background:${s.color||'#888'}">${initials(s.name)}</span>`;
function scopeCos(){ if(sess.role==='manager')return [sess.who]; if(sess.role==='staff')return [st(sess.who).co]; return sess.co==='all'?D.companies.map(c=>c.id):[sess.co]; }
const inScope=x=>scopeCos().includes(x.co);
function certState(e){const d=(parse(e)-parse(todayS()))/864e5;return d<0?['bad','Expired']:d<=30?['warn','Expires in '+Math.round(d)+'d']:['ok','Valid']}

/* ---------- toast / modal ---------- */
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2200)}
function modal(html){$('#mbody').innerHTML=html;$('#modal').hidden=false;const f=$('#mbody input,#mbody select');if(f)f.focus()}
function closeM(){$('#modal').hidden=true}
$('#mx').onclick=closeM;$('#modal').onclick=e=>{if(e.target.id==='modal')closeM()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeM()});
const formData=f=>Object.fromEntries(new FormData(f).entries());

/* ---------- navigation ---------- */
const NAV={
  owner:[['dashboard','📊','Dashboard'],['companies','🏢','Companies'],['staff','👥','Staff'],['hiring','🧲','Hiring'],['roster','📅','Roster'],['timesheets','⏱️','Timesheets'],['pay','💵','Pay'],['money','📈','Money'],['docs','📄','Documents']],
  manager:[['dashboard','📊','Dashboard'],['staff','👥','Staff'],['hiring','🧲','Hiring'],['roster','📅','Roster'],['timesheets','⏱️','Timesheets'],['pay','💵','Pay'],['money','📈','Money'],['docs','📄','Documents']],
  staff:[['me','🏠','My shifts'],['clock','⏱️','Clock in'],['myleave','🌴','Leave'],['docs','📄','Policies']]};
function badges(){const b={};const cs=scopeCos();
  b.hiring=D.cands.filter(c=>c.stage==='Applied'&&cs.includes((D.jobs.find(j=>j.id===c.job)||{}).co)).length;
  b.timesheets=D.ts.filter(t=>t.status==='pending'&&cs.includes(t.co)).length;return b}
function renderNav(route){const b=badges();const items=NAV[sess.role];
  const html=items.map(([r,i,l])=>`<a href="#${r}" class="${route.startsWith(r)?'on':''}"><span>${i}</span>${l}${b[r]&&sess.role!=='staff'?`<span class="badge">${b[r]}</span>`:''}</a>`).join('');
  $('#nav').innerHTML=html;
  $('#bnav').innerHTML=items.map(([r,i,l])=>`<a href="#${r}" class="${route.startsWith(r)?'on':''}"><span class="i">${i}</span>${l}</a>`).join('');
  $('#role').value=sess.role;const who=$('#who');
  if(sess.role==='manager'){who.hidden=false;who.innerHTML=D.companies.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');who.value=sess.who}
  else if(sess.role==='staff'){who.hidden=false;who.innerHTML=D.staff.map(s=>`<option value="${s.id}">${esc(s.name)} — ${esc(co(s.co).name)}</option>`).join('');who.value=sess.who}
  else who.hidden=true;
  $('#whoLabel').textContent=sess.role==='owner'?'Owner view':sess.role==='manager'?'Manager · '+co(sess.who).name:'Staff · '+st(sess.who).name;}
function setRole(role,who){sess.role=role;sess.who=who||(role==='manager'?D.companies[0].id:role==='staff'?D.staff[0].id:'');saveSess();location.hash=role==='staff'?'#me':'#dashboard';route()}
$('#role').onchange=e=>setRole(e.target.value);
$('#who').onchange=e=>{sess.who=e.target.value;saveSess();route()};
$('#reset').onclick=()=>{if(confirm('Reset all demo data back to the start?')){D=seed();save();toast('Demo data reset');route()}};

function mobRole(){return `<div class="mob-role"><select class="f" onchange="H.setRole(this.value)">${['owner','manager','staff'].map(r=>`<option value="${r}" ${sess.role===r?'selected':''}>View as ${r}</option>`).join('')}</select>
${sess.role==='manager'?`<select class="f" onchange="H.who(this.value)">${D.companies.map(c=>`<option value="${c.id}" ${sess.who===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`:''}
${sess.role==='staff'?`<select class="f" onchange="H.who(this.value)">${D.staff.map(s=>`<option value="${s.id}" ${sess.who===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select>`:''}</div>`}
function coFilter(){if(sess.role!=='owner')return '';return `<select class="f" style="width:auto" onchange="H.co(this.value)"><option value="all">All companies</option>${D.companies.map(c=>`<option value="${c.id}" ${sess.co===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`}
function head(title,sub,right){return mobRole()+`<div class="head"><div><h1>${title}</h1><p>${sub||''}</p></div><div class="row noprint">${right||''}</div></div>`}

/* ---------- pages ---------- */
const V={};
let wk=0; // week offset for roster/timesheets
const wkStart=()=>addDays(weekStart(new Date()),wk*7);
function weekNav(){const a=wkStart(),b=addDays(a,6);return `<div class="row"><button class="btn sec sm" onclick="H.wk(-1)">‹</button><b>${a.toLocaleDateString('en-AU',{day:'numeric',month:'short'})} – ${b.toLocaleDateString('en-AU',{day:'numeric',month:'short'})}</b><button class="btn sec sm" onclick="H.wk(1)">›</button>${wk?`<button class="btn sec sm" onclick="H.wk(0,1)">This week</button>`:''}</div>`}

function monthTotals(cid,ym){let inc=0,exp=0,wages=0;D.tx.filter(t=>t.co===cid&&t.date.startsWith(ym)).forEach(t=>{if(t.type==='income')inc+=t.amt;else{exp+=t.amt;if(t.cat==='Wages')wages+=t.amt}});return {inc,exp,wages,profit:inc-exp}}
function rosterCost(cids,from,to){let h=0,c=0;D.shifts.filter(s=>cids.includes(s.co)&&s.date>=from&&s.date<=to).forEach(s=>{const x=hrsOf(s.start,s.end),m=mult(s.date);h+=x;c+=x*st(s.staff).rate*m*(1+SUPER)});return {h,c}}
const mult=d=>{const i=dayIdx(d);return i===5?SAT:i===6?SUN:1};

V.dashboard=()=>{
  const cs=scopeCos(),ym=todayS().slice(0,7),a=iso(weekStart(new Date())),b=iso(addDays(weekStart(new Date()),6));
  const staffN=D.staff.filter(inScope).length, rc=rosterCost(cs,a,b);
  const tot=cs.map(c=>monthTotals(c,ym)).reduce((x,y)=>({inc:x.inc+y.inc,exp:x.exp+y.exp,profit:x.profit+y.profit}),{inc:0,exp:0,profit:0});
  const alerts=[];
  D.staff.filter(inScope).forEach(s=>s.certs.forEach(c=>{const [k,l]=certState(c.e);if(k!=='ok')alerts.push([k,`${esc(s.name)} — ${esc(c.n)} ${l.toLowerCase()}`,`#staff-${s.id}`])}));
  const pend=D.ts.filter(t=>t.status==='pending'&&cs.includes(t.co)).length;if(pend)alerts.push(['warn',`${pend} timesheets waiting for approval`,'#timesheets']);
  const nw=iso(addDays(weekStart(new Date()),7)),nwe=iso(addDays(weekStart(new Date()),13));
  const drafts=D.shifts.filter(s=>!s.pub&&cs.includes(s.co)&&s.date>=nw&&s.date<=nwe).length;if(drafts)alerts.push(['warn',`Next week's roster has ${drafts} unpublished shifts`,'#roster']);
  const apps=D.cands.filter(c=>c.stage==='Applied'&&cs.includes((D.jobs.find(j=>j.id===c.job)||{}).co)).length;if(apps)alerts.push(['ok',`${apps} new job applicants to review`,'#hiring']);
  const clash=D.shifts.filter(s=>cs.includes(s.co)&&s.date>=todayS()&&st(s.staff).unav?.includes(dayIdx(s.date))).length;if(clash)alerts.push(['bad',`${clash} upcoming shifts clash with staff availability`,'#roster']);
  const lv=D.leave.filter(l=>l.status==='pending'&&cs.includes(st(l.staff).co));
  const max=Math.max(1,...cs.map(c=>{const t=monthTotals(c,ym);return Math.max(t.inc,t.exp)}));
  return head('Good '+(new Date().getHours()<12?'morning':new Date().getHours()<18?'afternoon':'evening')+(sess.role==='owner'?', boss':''),sess.role==='owner'?'Everything across your businesses, in one place.':esc(co(sess.who).name)+' overview',coFilter())+
  `<div class="grid g4">
   <div class="card stat"><span>Businesses</span><b>${cs.length}</b></div>
   <div class="card stat"><span>Staff</span><b>${staffN}</b></div>
   <div class="card stat"><span>Sales this month</span><b>${money0(tot.inc)}</b></div>
   <div class="card stat"><span>Profit this month</span><b style="color:${tot.profit<0?'var(--bad)':'var(--ok)'}">${money0(tot.profit)}</b></div>
   <div class="card stat"><span>Rostered hours this week</span><b>${rc.h.toFixed(1)}</b></div>
   <div class="card stat"><span>Wage cost this week (incl. super)</span><b>${money0(rc.c)}</b></div></div>
  <div class="grid g2" style="margin-top:14px">
   <div class="card"><h2>Needs your attention</h2>${alerts.length?alerts.map(([k,t,h])=>`<a class="alert" href="${h}" style="text-decoration:none;color:inherit"><span class="pill ${k}">${k==='bad'?'Urgent':k==='warn'?'Soon':'New'}</span><span>${t}</span></a>`).join(''):'<p class="muted">All clear 🎉</p>'}
   ${lv.map(l=>`<div class="alert"><span class="pill warn">Leave</span><span style="flex:1">${esc(st(l.staff).name)} — ${esc(l.type)}, ${fmtD(l.from)} to ${fmtD(l.to)}</span><button class="btn sm ok" onclick="H.leave('${l.id}','approved')">Approve</button><button class="btn sm sec" onclick="H.leave('${l.id}','declined')">Decline</button></div>`).join('')}</div>
   <div class="card"><h2>This month by business</h2><div class="bars">${cs.map(c=>{const t=monthTotals(c,ym);return `<div class="b"><span>${coDot(c)}</span><div><div class="bar" style="width:${t.inc/max*100}%"></div><div class="bar ex" style="width:${t.exp/max*100}%;margin-top:3px"></div></div><span class="right small">${money0(t.profit)}<br><span class="muted">profit</span></span></div>`}).join('')}</div>
   <p class="small muted"><span class="dot" style="background:var(--pri2)"></span>Sales <span class="dot" style="background:#E8505B;margin-left:10px"></span>Costs</p></div></div>
  <div class="card" style="margin-top:14px"><h2>Who's working today</h2><div class="tw"><table><tr><th>Staff</th><th>Business</th><th>Shift</th><th>Status</th></tr>${
   D.shifts.filter(s=>s.date===todayS()&&cs.includes(s.co)).sort((x,y)=>x.start.localeCompare(y.start)).map(s=>{const t=D.ts.find(x=>x.shift===s.id||(x.staff===s.staff&&x.date===s.date));const p=st(s.staff);
   return `<tr><td><div class="person">${av(p)}${esc(p.name)}</div></td><td>${coDot(s.co)}</td><td>${fmtT(s.start)} – ${fmtT(s.end)}</td><td>${t?(t.out?'<span class="pill">Finished</span>':'<span class="pill ok">Clocked in '+fmtT(t.in)+'</span>'):(toMin(nowT())>toMin(s.start)+10&&toMin(nowT())<toMin(s.end)?'<span class="pill bad">Not clocked in</span>':'<span class="pill">Rostered</span>')}</td></tr>`}).join('')||'<tr><td colspan="4" class="muted">No shifts today.</td></tr>'}</table></div></div>`};

V.companies=()=>head('Companies','Your businesses and their details.','<button class="btn" onclick="H.editCo()">+ Add company</button>')+
 `<div class="grid g3">${D.companies.map(c=>{const n=D.staff.filter(s=>s.co===c.id).length,t=monthTotals(c.id,todayS().slice(0,7));
 return `<div class="card" style="border-top:4px solid ${c.color}"><h2>${esc(c.name)}</h2><p class="muted small">${esc(c.type)}</p><p class="small">📍 ${esc(c.address)}<br>📞 ${esc(c.phone)}<br>ABN ${esc(c.abn)}</p>
 <div class="row small"><span class="pill">${n} staff</span><span class="pill ${t.profit<0?'bad':'ok'}">${money0(t.profit)} profit this month</span></div>
 <div class="row" style="margin-top:12px"><button class="btn sm sec" onclick="H.editCo('${c.id}')">Edit</button><button class="btn sm sec" onclick="H.co('${c.id}');location.hash='#dashboard'">Open dashboard</button></div></div>`}).join('')}</div>`;

V.staff=()=>{const q=(sess.q||'').toLowerCase();const list=D.staff.filter(inScope).filter(s=>!q||(s.name+s.role).toLowerCase().includes(q));
 return head('Staff',list.length+' people','<input class="f" style="width:180px" placeholder="Search…" value="'+esc(sess.q||'')+'" oninput="H.q(this.value)">'+coFilter()+'<button class="btn" onclick="H.editStaff()">+ Add staff</button>')+
 `<div class="card tw"><table><tr><th>Name</th><th>Business</th><th>Role</th><th>Type</th><th class="right">Rate</th><th>Certificates</th></tr>${list.map(s=>{const bad=s.certs.map(c=>certState(c.e)).filter(x=>x[0]!=='ok');const ob=Object.values(s.onboard).filter(Boolean).length,obT=Object.keys(s.onboard).length;
 return `<tr style="cursor:pointer" onclick="location.hash='#staff-${s.id}'"><td><div class="person">${av(s)}<div><b>${esc(s.name)}</b>${ob<obT?`<br><span class="pill warn">Onboarding ${ob}/${obT}</span>`:''}</div></div></td><td>${coDot(s.co)}</td><td>${esc(s.role)}</td><td>${esc(s.type)}</td><td class="right">${money(s.rate)}</td><td>${bad.length?bad.map(x=>`<span class="pill ${x[0]}">${x[1]}</span>`).join(' '):s.certs.length?'<span class="pill ok">All valid</span>':'<span class="muted small">—</span>'}</td></tr>`}).join('')}</table></div>`};

V.staffDetail=id=>{const s=st(id);if(!s.id)return head('Not found');
 const up=D.shifts.filter(x=>x.staff===id&&x.date>=todayS()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,8);
 const a=iso(weekStart(new Date())),b=iso(addDays(weekStart(new Date()),6));const hw=D.ts.filter(t=>t.staff===id&&t.date>=a&&t.date<=b).reduce((x,t)=>x+hrsOf(t.in,t.out),0);
 return head(`<span class="person">${av(s)}${esc(s.name)}</span>`,esc(s.role)+' · '+coDot(s.co),`<button class="btn sec" onclick="location.hash='#staff'">← Back</button><button class="btn" onclick="H.editStaff('${s.id}')">Edit</button>`)+
 `<div class="grid g2"><div class="card"><h2>Details</h2><table>
  <tr><td class="muted">Employment</td><td>${esc(s.type)}</td></tr><tr><td class="muted">Pay rate</td><td>${money(s.rate)}/hr <span class="muted small">(demo rate)</span></td></tr>
  <tr><td class="muted">Started</td><td>${fmtD(s.start)}</td></tr><tr><td class="muted">Email</td><td>${esc(s.email)}</td></tr><tr><td class="muted">Phone</td><td>${esc(s.phone)}</td></tr>
  <tr><td class="muted">Can't work</td><td>${s.unav.length?s.unav.map(i=>DAYS[i]).join(', '):'Available all days'}</td></tr>
  <tr><td class="muted">Hours this week</td><td>${hw.toFixed(1)} h</td></tr></table>
  <p class="small muted">Tax file number and bank details are kept in your payroll software, never here.</p></div>
  <div class="card"><h2>Onboarding</h2>${Object.entries(s.onboard).map(([k,v])=>`<label class="alert" style="cursor:pointer"><input type="checkbox" ${v?'checked':''} onchange="H.ob('${s.id}','${esc(k)}',this.checked)"> ${esc(k)}</label>`).join('')}</div>
  <div class="card"><h2>Certificates</h2>${s.certs.map((c,i)=>{const [k,l]=certState(c.e);return `<div class="alert"><span style="flex:1"><b>${esc(c.n)}</b><br><span class="small muted">Expires ${fmtD(c.e)}</span></span><span class="pill ${k}">${l}</span><button class="btn sm sec" onclick="H.delCert('${s.id}',${i})">Remove</button></div>`}).join('')||'<p class="muted">None recorded.</p>'}
   <form class="row" style="margin-top:10px" onsubmit="event.preventDefault();H.addCert('${s.id}',this)"><input class="f" name="n" placeholder="e.g. First Aid" required style="flex:1"><input class="f" type="date" name="e" required style="width:auto"><button class="btn sm">Add</button></form></div>
  <div class="card"><h2>Upcoming shifts</h2>${up.map(x=>`<div class="alert"><span style="flex:1">${fmtD(x.date)}</span><span>${fmtT(x.start)} – ${fmtT(x.end)}</span>${x.pub?'':'<span class="pill warn">Draft</span>'}</div>`).join('')||'<p class="muted">No shifts rostered.</p>'}</div></div>`};

const STAGES=['Applied','Interview','Offer','Hired','Not suitable'];
V.hiring=()=>{const cs=scopeCos();const jobs=D.jobs.filter(j=>cs.includes(j.co));const ids=jobs.map(j=>j.id);
 return head('Hiring','Post jobs, review applicants and onboard new starters.',coFilter()+'<a class="btn sec" href="#careers" target="_blank">View careers page ↗</a><button class="btn" onclick="H.editJob()">+ New job</button>')+
 `<div class="grid g3" style="margin-bottom:14px">${jobs.map(j=>{const n=D.cands.filter(c=>c.job===j.id).length;return `<div class="card"><div class="row" style="justify-content:space-between"><h3>${esc(j.title)}</h3><span class="pill ${j.open?'ok':''}">${j.open?'Open':'Closed'}</span></div><p class="small muted">${coDot(j.co)} · ${esc(j.type)} · ${esc(j.pay)}</p><p class="small">${n} applicants</p><div class="row"><button class="btn sm sec" onclick="H.editJob('${j.id}')">Edit</button><button class="btn sm sec" onclick="H.toggleJob('${j.id}')">${j.open?'Close':'Re-open'}</button></div></div>`}).join('')||'<p class="muted">No jobs yet.</p>'}</div>
 <div class="kan">${STAGES.map(sg=>{const list=D.cands.filter(c=>ids.includes(c.job)&&c.stage===sg);return `<div class="col"><h3>${sg}<span class="pill">${list.length}</span></h3>${list.map(c=>{const j=D.jobs.find(x=>x.id===c.job);return `<div class="cand" onclick="H.cand('${c.id}')"><b>${esc(c.name)}</b><div class="small muted">${esc(j.title)}</div><div class="small muted">${coDot(j.co)}</div>${c.note?`<div class="small">📝 ${esc(c.note)}</div>`:''}</div>`}).join('')}</div>`}).join('')}</div>`};

V.roster=()=>{let cid=scopeCos()[0];if(sess.role==='owner'&&sess.co==='all'){cid=sess.rco||D.companies[0].id}
 const a=wkStart(),days=[...Array(7)].map((_,i)=>iso(addDays(a,i))),people=D.staff.filter(s=>s.co===cid);
 const sh=D.shifts.filter(s=>s.co===cid&&s.date>=days[0]&&s.date<=days[6]);const drafts=sh.filter(s=>!s.pub).length;
 const sel=sess.role==='owner'?`<select class="f" style="width:auto" onchange="H.rco(this.value)">${D.companies.map(c=>`<option value="${c.id}" ${c.id===cid?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`:'';
 let tH=0,tC=0;const dayTot=days.map(d=>{let h=0,c=0;sh.filter(s=>s.date===d).forEach(s=>{const x=hrsOf(s.start,s.end);h+=x;c+=x*st(s.staff).rate*mult(d)*(1+SUPER)});tH+=h;tC+=c;return [h,c]});
 return head('Roster',`${coDot(cid)} · click a day to add a shift`,sel+weekNav()+`<button class="btn sec" onclick="H.copyWeek('${cid}')">Copy last week</button><button class="btn ${drafts?'':'sec'}" ${drafts?'':'disabled'} onclick="H.publish('${cid}')">Publish${drafts?` (${drafts})`:'ed ✓'}</button>`)+
 `<div class="card tw"><table class="roster"><tr><th>Staff</th>${days.map(d=>`<th ${d===todayS()?'style="color:var(--pri2)"':''}>${fmtD(d)}</th>`).join('')}<th>Hours</th></tr>
 ${people.map(p=>{let h=0;return `<tr><td><div class="person">${av(p)}<div><b>${esc(p.name)}</b><div class="small muted">${esc(p.role)}</div></div></div></td>${days.map((d,i)=>{const list=sh.filter(s=>s.staff===p.id&&s.date===d);list.forEach(s=>h+=hrsOf(s.start,s.end));const un=p.unav.includes(i);
  return `<td class="cell" onclick="H.shift(null,'${p.id}','${d}')">${list.map(s=>`<div class="shift ${un?'clash':s.pub?'':'draft'}" onclick="event.stopPropagation();H.shift('${s.id}')">${fmtT(s.start)}–${fmtT(s.end)}${s.note?'<br><span class="small">'+esc(s.note)+'</span>':''}</div>`).join('')}${un?'<div class="unav">Unavailable</div>':''}</td>`}).join('')}<td><b>${h.toFixed(1)}</b></td></tr>`}).join('')}
 <tr><td class="muted small">Daily total<br>(cost incl. super)</td>${dayTot.map(([h,c])=>`<td class="small">${h.toFixed(1)} h<br><b>${money0(c)}</b></td>`).join('')}<td class="small"><b>${tH.toFixed(1)} h<br>${money0(tC)}</b></td></tr></table></div>
 <p class="small muted"><span class="shift" style="display:inline">Published</span> <span class="shift draft" style="display:inline">Draft — staff can't see yet</span> <span class="shift clash" style="display:inline">Clashes with availability</span> · Weekend cost uses demo penalty rates (Sat ×${SAT}, Sun ×${SUN}).</p>`};

V.timesheets=()=>{const cs=scopeCos(),a=iso(wkStart()),b=iso(addDays(wkStart(),6));
 const list=D.ts.filter(t=>cs.includes(t.co)&&t.date>=a&&t.date<=b).sort((x,y)=>(x.date+st(x.staff).name).localeCompare(y.date+st(y.staff).name));const pend=list.filter(t=>t.status==='pending').length;
 return head('Timesheets','Clock-ins from staff compared with the roster.',coFilter()+weekNav()+`<button class="btn ok" ${pend?'':'disabled'} onclick="H.approveAll()">Approve all (${pend})</button>`)+
 `<div class="card tw"><table><tr><th>Staff</th><th>Date</th><th>Rostered</th><th>Clocked</th><th class="right">Hours</th><th>Diff</th><th>Status</th><th></th></tr>${list.map(t=>{const s=D.shifts.find(x=>x.id===t.shift);const h=hrsOf(t.in,t.out),rh=s?hrsOf(s.start,s.end):0,df=h-rh;
 return `<tr><td><div class="person">${av(st(t.staff))}${esc(st(t.staff).name)}</div></td><td>${fmtD(t.date)}</td><td>${s?fmtT(s.start)+' – '+fmtT(s.end):'<span class="pill warn">Not rostered</span>'}</td><td>${fmtT(t.in)} – ${t.out?fmtT(t.out):'<span class="pill ok">on shift</span>'}</td><td class="right">${h.toFixed(2)}</td><td>${s&&t.out?`<span class="${Math.abs(df)>.25?'pill warn':'muted small'}">${df>=0?'+':''}${(df*60).toFixed(0)} min</span>`:''}</td>
 <td><span class="pill ${t.status==='approved'?'ok':'warn'}">${t.status}</span></td><td class="row"><button class="btn sm sec" onclick="H.editTs('${t.id}')">Edit</button>${t.status==='pending'&&t.out?`<button class="btn sm ok" onclick="H.approve('${t.id}')">Approve</button>`:''}</td></tr>`}).join('')||'<tr><td colspan="8" class="muted">No timesheets this week.</td></tr>'}</table></div>
 <p class="small muted">Hours subtract a 30-minute unpaid break on shifts over 5 hours.</p>`};

function payRun(cs,a,b){const rows={};D.ts.filter(t=>cs.includes(t.co)&&t.date>=a&&t.date<=b&&t.status==='approved'&&t.out).forEach(t=>{const s=st(t.staff);const r=rows[t.staff]||(rows[t.staff]={s,ord:0,sat:0,sun:0});const h=hrsOf(t.in,t.out),i=dayIdx(t.date);if(i===5)r.sat+=h;else if(i===6)r.sun+=h;else r.ord+=h});
 return Object.values(rows).map(r=>{r.gross=r.s.rate*(r.ord+r.sat*SAT+r.sun*SUN);r.sup=r.gross*SUPER;return r})}
V.pay=()=>{if(wk>=0&&!sess.payTouched)wk=-1;const cs=scopeCos(),a=iso(wkStart()),b=iso(addDays(wkStart(),6));const rows=payRun(cs,a,b);
 const pend=D.ts.filter(t=>cs.includes(t.co)&&t.date>=a&&t.date<=b&&t.status==='pending').length;const T=rows.reduce((x,r)=>({g:x.g+r.gross,s:x.s+r.sup,h:x.h+r.ord+r.sat+r.sun}),{g:0,s:0,h:0});
 const done=D.tx.some(t=>t.cat==='Wages'&&t.note==='Pay run '+a&&cs.includes(t.co));
 return head('Pay','Weekly pay worked out from approved timesheets.',coFilter()+weekNav()+`<button class="btn sec" onclick="H.csv()">Download CSV</button><button class="btn" ${rows.length&&!done?'':'disabled'} onclick="H.payRun()">${done?'Pay run recorded ✓':'Record pay run'}</button>`)+
 (pend?`<div class="card" style="background:var(--warnb);border-color:#F3D19B;margin-bottom:12px">⚠️ ${pend} timesheets in this week are still pending — approve them to include them. <a href="#timesheets">Go to timesheets</a></div>`:'')+
 `<div class="grid g4" style="margin-bottom:14px"><div class="card stat"><span>Staff paid</span><b>${rows.length}</b></div><div class="card stat"><span>Hours</span><b>${T.h.toFixed(1)}</b></div><div class="card stat"><span>Gross wages</span><b>${money0(T.g)}</b></div><div class="card stat"><span>Super (${SUPER*100}%)</span><b>${money0(T.s)}</b></div></div>
 <div class="card tw"><table><tr><th>Staff</th><th>Business</th><th class="right">Rate</th><th class="right">Mon–Fri h</th><th class="right">Sat h</th><th class="right">Sun h</th><th class="right">Gross</th><th class="right">Super</th><th class="right">Total cost</th></tr>${rows.map(r=>`<tr><td><div class="person">${av(r.s)}${esc(r.s.name)}</div></td><td>${coDot(r.s.co)}</td><td class="right">${money(r.s.rate)}</td><td class="right">${r.ord.toFixed(2)}</td><td class="right">${r.sat.toFixed(2)}</td><td class="right">${r.sun.toFixed(2)}</td><td class="right">${money(r.gross)}</td><td class="right">${money(r.sup)}</td><td class="right"><b>${money(r.gross+r.sup)}</b></td></tr>`).join('')||'<tr><td colspan="9" class="muted">No approved hours this week.</td></tr>'}</table></div>
 <p class="small muted">Demo maths: Saturday ×${SAT}, Sunday ×${SUN}. Real awards have more rules. Tax (PAYG) and Single Touch Payroll reporting must go through ATO-approved payroll software such as Xero — export the CSV for that.</p>`};

V.money=()=>{const cs=scopeCos();const m=sess.month||todayS().slice(0,7);const months=[...new Set(D.tx.map(t=>t.date.slice(0,7)))].sort().reverse();
 const list=D.tx.filter(t=>cs.includes(t.co)&&t.date.startsWith(m)).sort((a,b)=>b.date.localeCompare(a.date));
 const inc=list.filter(t=>t.type==='income').reduce((a,t)=>a+t.amt,0),ex=list.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amt,0);
 const cats={};list.filter(t=>t.type==='expense').forEach(t=>cats[t.cat]=(cats[t.cat]||0)+t.amt);const mx=Math.max(1,...Object.values(cats));
 return head('Money','Income and expenses per business.',coFilter()+`<select class="f" style="width:auto" onchange="H.month(this.value)">${months.map(x=>`<option value="${x}" ${x===m?'selected':''}>${parse(x+'-01').toLocaleDateString('en-AU',{month:'long',year:'numeric'})}</option>`).join('')}</select><button class="btn" onclick="H.addTx()">+ Add entry</button>`)+
 `<div class="grid g4" style="margin-bottom:14px"><div class="card stat"><span>Income</span><b>${money0(inc)}</b></div><div class="card stat"><span>Expenses</span><b>${money0(ex)}</b></div><div class="card stat"><span>Profit</span><b style="color:${inc-ex<0?'var(--bad)':'var(--ok)'}">${money0(inc-ex)}</b></div><div class="card stat"><span>Margin</span><b>${inc?((inc-ex)/inc*100).toFixed(0):0}%</b></div></div>
 <div class="grid g2"><div class="card"><h2>Where the money goes</h2><div class="bars">${Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="b"><span>${esc(k)}</span><div class="bar ex" style="width:${v/mx*100}%"></div><span class="right">${money0(v)}</span></div>`).join('')||'<p class="muted">No expenses.</p>'}</div></div>
 <div class="card tw"><h2>Entries</h2><table><tr><th>Date</th><th>Business</th><th>What</th><th class="right">Amount</th><th></th></tr>${list.map(t=>`<tr><td>${fmtD(t.date)}</td><td>${coDot(t.co)}</td><td>${esc(t.cat)}<div class="small muted">${esc(t.note)}</div></td><td class="right" style="color:${t.type==='income'?'var(--ok)':'var(--bad)'}">${t.type==='income'?'+':'-'}${money(t.amt)}</td><td><button class="btn sm sec" onclick="H.delTx('${t.id}')">✕</button></td></tr>`).join('')}</table></div></div>
 <p class="small muted">For real bookkeeping and BAS, connect your bank feed to Xero or MYOB. This screen is your quick owner view.</p>`};

V.docs=()=>{const cats=[...new Set(D.docs.map(d=>d.cat))];return head(sess.role==='staff'?'Policies':'Documents','Templates, policies and forms.',sess.role==='staff'?'':'<button class="btn" onclick="H.editDoc()">+ New document</button>')+
 cats.map(c=>`<h2 style="margin-top:14px">${esc(c)}</h2><div class="grid g3">${D.docs.filter(d=>d.cat===c&&(sess.role!=='staff'||c!=='Hiring')).map(d=>`<a class="card" href="#doc-${d.id}" style="text-decoration:none;color:inherit"><b>📄 ${esc(d.title)}</b><p class="small muted">${esc(d.body.slice(0,90))}…</p></a>`).join('')}</div>`).join('')};
V.doc=id=>{const d=D.docs.find(x=>x.id===id);if(!d)return head('Not found');return head(esc(d.title),esc(d.cat),`<button class="btn sec" onclick="location.hash='#docs'">← Back</button><button class="btn sec" onclick="print()">Print</button>${sess.role!=='staff'?`<button class="btn" onclick="H.editDoc('${d.id}')">Edit</button>`:''}`)+`<div class="card"><div class="doc">${esc(d.body)}</div></div>`};

/* staff views */
V.me=()=>{const s=st(sess.who);const up=D.shifts.filter(x=>x.staff===s.id&&x.pub&&x.date>=todayS()).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
 const a=iso(weekStart(new Date())),b=iso(addDays(weekStart(new Date()),6));const tw=D.ts.filter(t=>t.staff===s.id&&t.date>=a&&t.date<=b&&t.out);
 let est=0,h=0;tw.forEach(t=>{const x=hrsOf(t.in,t.out);h+=x;est+=x*s.rate*mult(t.date)});
 return head('Hi '+esc(s.name.split(' ')[0])+' 👋',esc(s.role)+' at '+coDot(s.co),'<a class="btn" href="#clock">Clock in / out</a>')+
 `<div class="grid g4" style="margin-bottom:14px"><div class="card stat"><span>Hours this week</span><b>${h.toFixed(1)}</b></div><div class="card stat"><span>Estimated pay (before tax)</span><b>${money0(est)}</b></div><div class="card stat"><span>Next shift</span><b style="font-size:16px">${up[0]?fmtD(up[0].date)+'<br>'+fmtT(up[0].start)+' – '+fmtT(up[0].end):'None'}</b></div></div>
 <div class="grid g2"><div class="card"><h2>My upcoming shifts</h2>${up.slice(0,10).map(x=>`<div class="alert"><span style="flex:1"><b>${fmtD(x.date)}</b>${x.note?'<br><span class="small muted">'+esc(x.note)+'</span>':''}</span><span>${fmtT(x.start)} – ${fmtT(x.end)}</span></div>`).join('')||'<p class="muted">No published shifts yet.</p>'}</div>
 <div class="card"><h2>Days I can't work</h2><p class="small muted">Your manager sees this when making the roster.</p><div class="row">${DAYS.map((d,i)=>`<label class="pill ${s.unav.includes(i)?'bad':''}" style="cursor:pointer;padding:6px 10px"><input type="checkbox" ${s.unav.includes(i)?'checked':''} onchange="H.unav(${i},this.checked)" hidden>${d}</label>`).join('')}</div>
 <h2 style="margin-top:16px">My certificates</h2>${s.certs.map(c=>{const [k,l]=certState(c.e);return `<div class="alert"><span style="flex:1">${esc(c.n)}</span><span class="pill ${k}">${l}</span></div>`}).join('')||'<p class="muted small">None recorded.</p>'}</div></div>`};
V.clock=()=>{const s=st(sess.who),t=todayS();const open=D.ts.find(x=>x.staff===s.id&&x.date===t&&!x.out);const sh=D.shifts.find(x=>x.staff===s.id&&x.date===t&&x.pub);const done=D.ts.filter(x=>x.staff===s.id&&x.date===t&&x.out);
 return head('Clock in / out',esc(s.name)+' · '+coDot(s.co))+`<div class="card" style="text-align:center;max-width:420px;margin:0 auto"><div class="clock" id="clk">${new Date().toLocaleTimeString('en-AU',{hour:'numeric',minute:'2-digit'})}</div><p class="muted">${new Date().toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'})}</p>
 <p>${sh?'Today\'s shift: <b>'+fmtT(sh.start)+' – '+fmtT(sh.end)+'</b>':'You are not rostered today.'}</p>
 ${open?`<p><span class="pill ok">Clocked in at ${fmtT(open.in)}</span></p><button class="btn bad" style="width:100%;padding:16px;font-size:18px" onclick="H.clock()">Clock out</button>`:`<button class="btn ok" style="width:100%;padding:16px;font-size:18px" onclick="H.clock()">Clock in</button>`}
 ${done.map(x=>`<p class="small muted">Earlier: ${fmtT(x.in)} – ${fmtT(x.out)} (${hrsOf(x.in,x.out).toFixed(2)} h)</p>`).join('')}</div>`};
V.myleave=()=>{const s=st(sess.who);const mine=D.leave.filter(l=>l.staff===s.id);
 return head('Leave','Ask for time off. Your manager approves it.')+`<div class="grid g2"><form class="card" onsubmit="event.preventDefault();H.reqLeave(this)"><h2>New request</h2><label class="fl">Type</label><select class="f" name="type"><option>Annual leave</option><option>Sick / personal leave</option><option>Unpaid leave</option><option>Unavailable (casual)</option></select>
 <div class="row"><div style="flex:1"><label class="fl">From</label><input class="f" type="date" name="from" required min="${todayS()}"></div><div style="flex:1"><label class="fl">To</label><input class="f" type="date" name="to" required min="${todayS()}"></div></div><label class="fl">Reason (optional)</label><input class="f" name="reason"><button class="btn" style="margin-top:12px">Send request</button></form>
 <div class="card"><h2>My requests</h2>${mine.map(l=>`<div class="alert"><span style="flex:1">${esc(l.type)}<br><span class="small muted">${fmtD(l.from)} – ${fmtD(l.to)}</span></span><span class="pill ${l.status==='approved'?'ok':l.status==='declined'?'bad':'warn'}">${l.status}</span></div>`).join('')||'<p class="muted">No requests yet.</p>'}</div></div>`};

/* public careers page */
V.careers=()=>{const jobs=D.jobs.filter(j=>j.open);return `<div class="public"><div class="hero"><h1>Work with us</h1><p>Join the teams at ${D.companies.map(c=>esc(c.name)).join(', ')} in Darwin.</p></div>
 ${jobs.map(j=>`<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><div><h2 style="margin:0">${esc(j.title)}</h2><p class="small muted">${coDot(j.co)} · ${esc(co(j.co).address)} · ${esc(j.type)} · ${esc(j.pay)}</p></div><button class="btn" onclick="H.apply('${j.id}')">Apply</button></div><p>${esc(j.desc)}</p></div>`).join('')||'<p>No open jobs right now — check back soon.</p>'}
 <p class="small muted">Demo careers page. Applications go straight into the Hiring board in Owner Hub. <a href="#dashboard">Back to Owner Hub</a></p></div>`};

/* ---------- router ---------- */
function route(){let r=(location.hash||'').slice(1)||(sess.role==='staff'?'me':'dashboard');
  if(r==='careers'){document.body.classList.add('pub');$('.shell').style.display='block';$('#side').style.display='none';$('#bnav').style.display='none';$('#app').innerHTML=V.careers();$('#app').style.maxWidth='none';return}
  $('#side').style.display='';$('#bnav').style.display='';$('#app').style.maxWidth='';$('.shell').style.display='';
  const allowed=NAV[sess.role].map(x=>x[0]);let base=r.split('-')[0];
  if(base==='doc')base='docs';
  if(!allowed.includes(base)){r=allowed[0];base=r}
  renderNav(base);
  let html;
  if(r.startsWith('staff-'))html=V.staffDetail(r.slice(6));else if(r.startsWith('doc-'))html=V.doc(r.slice(4));else html=(V[r]||V[allowed[0]])();
  $('#app').innerHTML=html;window.scrollTo(0,0);
}
window.addEventListener('hashchange',()=>{if(!/^#(roster|timesheets|pay)/.test(location.hash))wk=0;sess.payTouched=false;route()});
setInterval(()=>{const c=$('#clk');if(c)c.textContent=new Date().toLocaleTimeString('en-AU',{hour:'numeric',minute:'2-digit'})},10000);

/* ---------- actions ---------- */
const H=window.H={
 setRole,who:v=>{sess.who=v;saveSess();route()},co:v=>{sess.co=v;saveSess();route()},rco:v=>{sess.rco=v;saveSess();route()},
 q:v=>{sess.q=v;const p=document.activeElement.selectionStart;route();const i=$('input[placeholder="Search…"]');if(i){i.focus();i.setSelectionRange(p,p)}},
 month:v=>{sess.month=v;route()},
 wk:(d,abs)=>{wk=abs?0:wk+d;sess.payTouched=true;route()},
 leave:(id,s)=>{const l=D.leave.find(x=>x.id===id);l.status=s;save();toast('Leave '+s);route()},
 editCo:id=>{const c=D.companies.find(x=>x.id===id)||{name:'',type:'',address:'',phone:'',abn:'',color:COLORS[D.companies.length%COLORS.length]};
  modal(`<h2>${id?'Edit':'Add'} company</h2><form onsubmit="event.preventDefault();H.saveCo('${id||''}',this)">${[['name','Business name'],['type','Type of business'],['address','Address'],['phone','Phone'],['abn','ABN']].map(([k,l])=>`<label class="fl">${l}</label><input class="f" name="${k}" value="${esc(c[k])}" ${k==='name'?'required':''}>`).join('')}<label class="fl">Colour</label><input type="color" name="color" value="${c.color}"><div class="row" style="margin-top:14px"><button class="btn">Save</button></div></form>`)},
 saveCo:(id,f)=>{const v=formData(f);if(id)Object.assign(D.companies.find(x=>x.id===id),v);else D.companies.push({id:'c'+uid(),...v});save();closeM();toast('Saved');route()},
 editStaff:id=>{const s=D.staff.find(x=>x.id===id)||{name:'',co:scopeCos()[0],role:'',type:'Casual',rate:30,email:'',phone:'',start:todayS()};
  modal(`<h2>${id?'Edit':'Add'} staff member</h2><form onsubmit="event.preventDefault();H.saveStaff('${id||''}',this)"><label class="fl">Full name</label><input class="f" name="name" required value="${esc(s.name)}">
  <label class="fl">Business</label><select class="f" name="co">${D.companies.filter(c=>scopeCos().includes(c.id)||sess.role==='owner').map(c=>`<option value="${c.id}" ${c.id===s.co?'selected':''}>${esc(c.name)}</option>`).join('')}</select>
  <label class="fl">Role</label><input class="f" name="role" required value="${esc(s.role)}"><div class="row"><div style="flex:1"><label class="fl">Type</label><select class="f" name="type">${['Full-time','Part-time','Casual'].map(t=>`<option ${t===s.type?'selected':''}>${t}</option>`).join('')}</select></div><div style="flex:1"><label class="fl">Hourly rate ($)</label><input class="f" type="number" step="0.01" min="0" name="rate" value="${s.rate}" required></div></div>
  <label class="fl">Email</label><input class="f" type="email" name="email" value="${esc(s.email)}"><label class="fl">Phone</label><input class="f" name="phone" value="${esc(s.phone)}"><label class="fl">Start date</label><input class="f" type="date" name="start" value="${s.start}">
  <div class="row" style="margin-top:14px;justify-content:space-between"><button class="btn">Save</button>${id?`<button type="button" class="btn bad" onclick="H.delStaff('${id}')">Remove</button>`:''}</div></form>`)},
 saveStaff:(id,f)=>{const v=formData(f);v.rate=+v.rate;if(id)Object.assign(D.staff.find(x=>x.id===id),v);else{const n={id:'s'+uid(),...v,unav:[],certs:[],color:COLORS[D.staff.length%COLORS.length],onboard:{'Contract signed':false,'TFN declaration':false,'Super choice form':false,'Bank details (in payroll)':false,'ID checked':false,'Induction done':false}};D.staff.push(n);id=n.id}
  save();closeM();toast('Saved');location.hash='#staff-'+id;route()},
 delStaff:id=>{if(!confirm('Remove this staff member and their future shifts?'))return;D.staff=D.staff.filter(s=>s.id!==id);D.shifts=D.shifts.filter(s=>!(s.staff===id&&s.date>=todayS()));save();closeM();location.hash='#staff';toast('Removed')},
 ob:(id,k,v)=>{st(id).onboard[k]=v;save();toast(v?'Ticked off':'Un-ticked')},
 addCert:(id,f)=>{const v=formData(f);st(id).certs.push({n:v.n,e:v.e});save();route()},
 delCert:(id,i)=>{st(id).certs.splice(i,1);save();route()},
 editJob:id=>{const j=D.jobs.find(x=>x.id===id)||{title:'',co:scopeCos()[0],type:'Casual',pay:'',desc:'',open:true};
  modal(`<h2>${id?'Edit':'New'} job</h2><form onsubmit="event.preventDefault();H.saveJob('${id||''}',this)"><label class="fl">Job title</label><input class="f" name="title" required value="${esc(j.title)}"><label class="fl">Business</label><select class="f" name="co">${D.companies.filter(c=>scopeCos().includes(c.id)).map(c=>`<option value="${c.id}" ${c.id===j.co?'selected':''}>${esc(c.name)}</option>`).join('')}</select>
  <div class="row"><div style="flex:1"><label class="fl">Type</label><select class="f" name="type">${['Casual','Part-time','Full-time'].map(t=>`<option ${t===j.type?'selected':''}>${t}</option>`).join('')}</select></div><div style="flex:1"><label class="fl">Pay</label><input class="f" name="pay" value="${esc(j.pay)}" placeholder="$30/hr"></div></div>
  <label class="fl">Description</label><textarea class="f" name="desc" rows="4">${esc(j.desc)}</textarea><button class="btn" style="margin-top:12px">${id?'Save':'Post job'}</button></form>`)},
 saveJob:(id,f)=>{const v=formData(f);if(id)Object.assign(D.jobs.find(x=>x.id===id),v);else D.jobs.unshift({id:'j'+uid(),open:true,...v});save();closeM();toast(id?'Saved':'Job posted — it\'s on the careers page');route()},
 toggleJob:id=>{const j=D.jobs.find(x=>x.id===id);j.open=!j.open;save();route()},
 cand:id=>{const c=D.cands.find(x=>x.id===id),j=D.jobs.find(x=>x.id===c.job);
  modal(`<h2>${esc(c.name)}</h2><p class="muted small">${esc(j.title)} · ${coDot(j.co)} · applied ${fmtD(c.date)}</p><p>📧 ${esc(c.email)}<br>📞 ${esc(c.phone)}</p><p class="small"><b>Why they applied:</b> ${esc(c.why)}</p>
  <label class="fl">Stage</label><select class="f" id="cstage">${STAGES.map(s=>`<option ${s===c.stage?'selected':''}>${s}</option>`).join('')}</select><label class="fl">Notes</label><textarea class="f" id="cnote" rows="3">${esc(c.note)}</textarea>
  <div class="row" style="margin-top:12px"><button class="btn" onclick="H.saveCand('${c.id}')">Save</button>${c.stage==='Offer'||c.stage==='Hired'?`<button class="btn ok" onclick="H.hire('${c.id}')">Hire &amp; create staff profile</button>`:''}</div>`)},
 saveCand:id=>{const c=D.cands.find(x=>x.id===id);c.stage=$('#cstage').value;c.note=$('#cnote').value;save();closeM();toast('Moved to '+c.stage);route()},
 hire:id=>{const c=D.cands.find(x=>x.id===id),j=D.jobs.find(x=>x.id===c.job);c.stage='Hired';c.note=(c.note?c.note+' · ':'')+'Staff profile created';
  const n={id:'s'+uid(),name:c.name,co:j.co,role:j.title,type:j.type,rate:parseFloat((j.pay.match(/[\d.]+/)||[30])[0]),email:c.email,phone:c.phone,start:todayS(),unav:[],certs:[],color:COLORS[D.staff.length%COLORS.length],onboard:{'Contract signed':false,'TFN declaration':false,'Super choice form':false,'Bank details (in payroll)':false,'ID checked':false,'Induction done':false}};
  D.staff.push(n);save();closeM();toast(c.name+' hired — finish onboarding');location.hash='#staff-'+n.id},
 apply:jid=>{const j=D.jobs.find(x=>x.id===jid);modal(`<h2>Apply: ${esc(j.title)}</h2><p class="small muted">${esc(co(j.co).name)}</p><form onsubmit="event.preventDefault();H.sendApp('${jid}',this)"><label class="fl">Full name</label><input class="f" name="name" required><label class="fl">Email</label><input class="f" type="email" name="email" required><label class="fl">Phone</label><input class="f" name="phone" required><label class="fl">Why do you want this job?</label><textarea class="f" name="why" rows="3"></textarea><button class="btn" style="margin-top:12px">Send application</button><p class="small muted">Demo — please use made-up details.</p></form>`)},
 sendApp:(jid,f)=>{const v=formData(f);D.cands.unshift({id:uid(),job:jid,stage:'Applied',date:todayS(),note:'',...v});save();closeM();toast('Application sent — thank you!')},
 shift:(id,sid,date)=>{const s=id?D.shifts.find(x=>x.id===id):{staff:sid,date,start:'09:00',end:'17:00',note:''};const p=st(s.staff);const un=p.unav?.includes(dayIdx(s.date));
  modal(`<h2>${id?'Edit':'New'} shift</h2><p class="person">${av(p)}<span><b>${esc(p.name)}</b><br><span class="small muted">${fmtD(s.date)}</span></span></p>${un?'<p class="pill bad">'+esc(p.name.split(' ')[0])+' said they can\'t work '+DAYS[dayIdx(s.date)]+'s</p>':''}
  <form onsubmit="event.preventDefault();H.saveShift('${id||''}',this)"><input type="hidden" name="staff" value="${s.staff}"><input type="hidden" name="date" value="${s.date}"><div class="row"><div style="flex:1"><label class="fl">Start</label><input class="f" type="time" name="start" value="${s.start}" required></div><div style="flex:1"><label class="fl">Finish</label><input class="f" type="time" name="end" value="${s.end}" required></div></div>
  <label class="fl">Note (optional)</label><input class="f" name="note" value="${esc(s.note)}" placeholder="e.g. Stocktake"><div class="row" style="margin-top:14px;justify-content:space-between"><button class="btn">Save</button>${id?`<button type="button" class="btn bad" onclick="H.delShift('${id}')">Delete</button>`:''}</div></form>`)},
 saveShift:(id,f)=>{const v=formData(f);if(id)Object.assign(D.shifts.find(x=>x.id===id),v,{pub:false});else D.shifts.push({id:uid(),co:st(v.staff).co,pub:false,...v});save();closeM();toast('Shift saved as draft — publish when ready');route()},
 delShift:id=>{D.shifts=D.shifts.filter(x=>x.id!==id);save();closeM();route()},
 copyWeek:cid=>{const a=wkStart(),from=iso(addDays(a,-7)),to=iso(addDays(a,-1));const prev=D.shifts.filter(s=>s.co===cid&&s.date>=from&&s.date<=to);let n=0;
  prev.forEach(s=>{const d=iso(addDays(parse(s.date),7));if(!D.shifts.some(x=>x.staff===s.staff&&x.date===d)){D.shifts.push({...s,id:uid(),date:d,pub:false});n++}});save();toast(n?n+' shifts copied as drafts':'Nothing new to copy');route()},
 publish:cid=>{const a=iso(wkStart()),b=iso(addDays(wkStart(),6));let n=0;D.shifts.forEach(s=>{if(s.co===cid&&s.date>=a&&s.date<=b&&!s.pub){s.pub=true;n++}});save();toast(n+' shifts published — staff can see them now');route()},
 approve:id=>{D.ts.find(x=>x.id===id).status='approved';save();route()},
 approveAll:()=>{const cs=scopeCos(),a=iso(wkStart()),b=iso(addDays(wkStart(),6));D.ts.forEach(t=>{if(cs.includes(t.co)&&t.date>=a&&t.date<=b&&t.out)t.status='approved'});save();toast('Approved');route()},
 editTs:id=>{const t=D.ts.find(x=>x.id===id);modal(`<h2>Edit timesheet</h2><p>${esc(st(t.staff).name)} · ${fmtD(t.date)}</p><form onsubmit="event.preventDefault();H.saveTs('${id}',this)"><div class="row"><div style="flex:1"><label class="fl">Clock in</label><input class="f" type="time" name="in" value="${t.in}" required></div><div style="flex:1"><label class="fl">Clock out</label><input class="f" type="time" name="out" value="${t.out||''}"></div></div><button class="btn" style="margin-top:12px">Save</button></form>`)},
 saveTs:(id,f)=>{Object.assign(D.ts.find(x=>x.id===id),formData(f));save();closeM();route()},
 payRun:()=>{const cs=scopeCos(),a=iso(wkStart()),b=iso(addDays(wkStart(),6));const rows=payRun(cs,a,b);const by={};rows.forEach(r=>by[r.s.co]=(by[r.s.co]||0)+r.gross+r.sup);
  Object.entries(by).forEach(([c,amt])=>D.tx.push({id:uid(),co:c,date:b,type:'expense',cat:'Wages',amt:Math.round(amt*100)/100,note:'Pay run '+a}));save();toast('Pay run recorded in Money');route()},
 csv:()=>{const a=iso(wkStart()),b=iso(addDays(wkStart(),6));const rows=payRun(scopeCos(),a,b);const L=[['Name','Business','Rate','Weekday hours','Saturday hours','Sunday hours','Gross','Super']].concat(rows.map(r=>[r.s.name,co(r.s.co).name,r.s.rate,r.ord.toFixed(2),r.sat.toFixed(2),r.sun.toFixed(2),r.gross.toFixed(2),r.sup.toFixed(2)]));
  const blob=new Blob([L.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n')],{type:'text/csv'});const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download='pay-'+a+'.csv';l.click()},
 addTx:()=>modal(`<h2>Add entry</h2><form onsubmit="event.preventDefault();H.saveTx(this)"><label class="fl">Business</label><select class="f" name="co">${D.companies.filter(c=>scopeCos().includes(c.id)).map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
  <div class="row"><div style="flex:1"><label class="fl">Type</label><select class="f" name="type"><option value="income">Income</option><option value="expense">Expense</option></select></div><div style="flex:1"><label class="fl">Date</label><input class="f" type="date" name="date" value="${todayS()}" required></div></div>
  <label class="fl">Category</label><input class="f" name="cat" list="cats" required placeholder="Sales, Stock, Rent…"><datalist id="cats">${[...new Set(D.tx.map(t=>t.cat))].map(c=>`<option>${esc(c)}</option>`).join('')}</datalist>
  <label class="fl">Amount ($)</label><input class="f" type="number" step="0.01" min="0" name="amt" required><label class="fl">Note</label><input class="f" name="note"><button class="btn" style="margin-top:12px">Add</button></form>`),
 saveTx:f=>{const v=formData(f);v.amt=+v.amt;D.tx.push({id:uid(),...v});sess.month=v.date.slice(0,7);save();closeM();toast('Added');route()},
 delTx:id=>{if(confirm('Delete this entry?')){D.tx=D.tx.filter(t=>t.id!==id);save();route()}},
 editDoc:id=>{const d=D.docs.find(x=>x.id===id)||{title:'',cat:'Policies',body:''};modal(`<h2>${id?'Edit':'New'} document</h2><form onsubmit="event.preventDefault();H.saveDoc('${id||''}',this)"><label class="fl">Title</label><input class="f" name="title" required value="${esc(d.title)}"><label class="fl">Category</label><input class="f" name="cat" value="${esc(d.cat)}" list="dcats"><datalist id="dcats"><option>Hiring</option><option>Policies</option><option>Forms</option></datalist><label class="fl">Text</label><textarea class="f" name="body" rows="12">${esc(d.body)}</textarea><button class="btn" style="margin-top:12px">Save</button></form>`)},
 saveDoc:(id,f)=>{const v=formData(f);if(id)Object.assign(D.docs.find(x=>x.id===id),v);else{id='d'+uid();D.docs.push({id,...v})}save();closeM();location.hash='#doc-'+id;route()},
 unav:(i,on)=>{const s=st(sess.who);s.unav=on?[...new Set([...s.unav,i])]:s.unav.filter(x=>x!==i);save();route()},
 clock:()=>{const s=st(sess.who),t=todayS();const open=D.ts.find(x=>x.staff===s.id&&x.date===t&&!x.out);
  if(open){open.out=nowT();toast('Clocked out — '+hrsOf(open.in,open.out).toFixed(2)+' h')}else{const sh=D.shifts.find(x=>x.staff===s.id&&x.date===t);D.ts.push({id:uid(),staff:s.id,co:s.co,date:t,in:nowT(),out:'',shift:sh?sh.id:'',status:'pending'});toast('Clocked in at '+fmtT(nowT()))}save();route()},
 reqLeave:f=>{const v=formData(f);if(v.to<v.from){toast('"To" date is before "From"');return}D.leave.push({id:uid(),staff:sess.who,status:'pending',...v});save();toast('Request sent to your manager');route()}
};

load();route();
})();
