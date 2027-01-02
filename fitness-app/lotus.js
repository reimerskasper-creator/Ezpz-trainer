// My Cycle: local civil dates. A missed check-in is not a negative observation.
(()=>{
'use strict';
if(!window.Capacitor?.isNativePlatform?.()||!window.EzpzEntry)return;
const storageKey=KEY+':lotus';
const native=window.Capacitor.registerPlugin('EzpzCycle');
const permissions=window.Capacitor.registerPlugin('EzpzWorkoutReminder');
const moods=['Great','Good','Okay','Stressed','Low'],energy=['Low','Steady','High'];
const symptoms=['Cramps','Bloating','Headache','Fatigue','Backache','Cravings','Acne','Tenderness','Mood swings'];
const flow=['Spotting','Light','Medium','Heavy'],status=['Started','Ongoing','Ended'];
const today=()=>foodDate(),plus=(d,n)=>datePlus(d,n);
const days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
const date=d=>new Date(d+'T12:00:00');
const fmt=(d,opt={month:'short',day:'numeric'})=>date(d).toLocaleDateString('en-US',opt);
const monthOf=d=>d.slice(0,7)+'-01';
const range=n=>Array.from({length:n},(_,i)=>i);
function groups(entries){
 const runs=[];
 for(const d of Object.keys(entries).filter(k=>validPlanDate(k)&&k<=today()&&entries[k]?.period).sort()){
  const r=runs.at(-1);
  if(!r||entries[d].status==='Started'||entries[r.end].status==='Ended'||days(r.end,d)>1)
   runs.push({start:d,end:d});
  else r.end=d;
 }
 return runs;
}
function stats(db){
 const runs=groups(db.entries),start=runs.at(-1)?.start;
 const gaps=runs.slice(1).map((r,i)=>days(runs[i].start,r.start)).slice(-6);
 const length=db.length||(gaps.length>=2?Math.round(gaps.reduce((a,b)=>a+b,0)/gaps.length):0);
 const day=start?days(start,today())+1:0;
 const next=db.estimate&&start&&length>=15&&length<=90?plus(start,length):null;
 return {runs,start,day,length,next};
}
const defaults=()=>({entries:{},discreet:true,home:0});
function read(){
 const v=JSON.parse(localStorage.getItem(storageKey)||'null');
 if(v&&(!v.entries||typeof v.entries!=='object'))throw Error('Unreadable history');
 return v||defaults();
}
let db,box,page,selected,month,draft,periods=3,stack=[],busy=false,more=false,filter='',message='',profile;
function save(next=db){
 if(!window.EzpzEntry.canSave||profile!==KEY)throw Error('Account unavailable');
 localStorage.setItem(storageKey,JSON.stringify(next));
 db=next;
 refreshHome(true);
}
function migrate(){
 db=read();
 const pod=state.zonePod;
 if(pod&&(pod.cycle||pod.cycleSettings)){
  const {cycle,cycleSettings,...remaining}=pod;
  if(!db.imported){
   const length=Number(cycleSettings?.length);
   save({...db,entries:{...cycle,...db.entries},imported:true,
    ...(Number.isInteger(length)&&length>=15&&length<=90?{length}:{})});
  }
  if(!updateCollection('zonePod',remaining))throw Error('Migration pending');
 }
}
const icon=i=>'<i aria-hidden="true" class="lc-icon" style="background-position:'+i%5*25+'% '+Math.floor(i/5)*25+'%"></i>';
const btn=(action,label,cls='',extra='')=>'<button type="button" class="'+cls+'" data-lc="'+action+'" '+extra+'>'+label+'</button>';
const hero=(i,t='')=>'<div class="lc-art" style="background-position:'+i%2*100+'% '+Math.floor(i/2)*50+'%">'+(t?'<span>'+t+'</span>':'')+'</div>';
const row=(t,s='')=>'<span>'+t+(s?'<small>'+s+'</small>':'')+'</span>';
const toggle=(k,t,s,i)=>btn('toggle:'+k,icon(i)+row(t,s)+'<b></b>','lc-row switch','role="switch" aria-checked="'+!!db[k]+'"');
let picking='';
function pickDate(){
 const trigger=btn('dates',(selected?fmt(selected,{weekday:'short',day:'numeric',month:'short',year:'numeric'}):'Choose a date')+' ▦','lc-date','aria-expanded="'+!!picking+'"');
 if(!picking)return trigger;
 const first=date(picking),offset=(first.getDay()+6)%7,total=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
 return trigger+'<div class="card lc-picker"><div class="between">'+btn('shift:-1','‹','round','aria-label="Previous month"')+fmt(picking,{month:'long',year:'numeric'})+btn('shift:1','›','round','aria-label="Next month" '+(picking>=monthOf(today())?'disabled':''))+'</div><div class="lc-cal">'+[...'MTWTFSS'].map(c=>'<b>'+c+'</b>').join('')+'<span></span>'.repeat(offset)+range(total).map(i=>{
 const d=plus(picking,i);
 return btn('choose:'+d,i+1,d===(selected||today())?'chosen':'','aria-label="'+fmt(d)+'" '+(d>today()?'disabled':''));
 }).join('')+'</div>'+btn('dates','Cancel','plain')+'</div>';
}
const neutral=()=>db.discreet?'Bloom':'Period';
function dial(data,mini=false){
 const {day,length,start,next}=stats(data);
 const count=Math.max(1,day,length||28);
 const n=Math.min(mini?32:46,count);
 let dots='';
 for(let i=0;i<n;i++){
  const index=Math.floor(i*count/n),end=Math.floor((i+1)*count/n);
  const current=day>index&&day<=end,d=start&&plus(start,index);
  const bloom=d&&data.entries[d]?.period;
  const bud=d&&next&&d>today()&&Math.abs(days(next,d))<=2;
  const a=i*2*Math.PI/n+(mini?0.78:0);
  const style='left:'+(50+48*Math.sin(a))+'%;top:'+(50-48*Math.cos(a))+'%';
  const kind='lc-bead '+(bloom||bud?'flower ':'')+(current?'now ':index>=day?'future ':'');
  const content=(bloom?icon(6):bud?icon(5):'')+(current?icon(8)+(mini?'':'<b>'+day+'</b>'):'');
  dots+=mini||!d?'<span class="'+kind+'" style="'+style+'">'+content+'</span>':
    btn('day:'+d,content,kind,'style="'+style+'" aria-label="'+fmt(d)+(bloom?' logged':bud?' estimated':'')+'"');
 }
 return '<div class="lc-dial">'+dots+'</div>';
}
const forecast=(d,next)=>next&&d>today()&&Math.abs(days(next,d))<=2;
function promptFor(e){
 if(e.mood===4)return 'It’s okay to feel this way.';
 if(e.mood===3)return 'Want to take a quiet moment?';
 if(e.symptoms?.includes('Cramps'))return 'That sounds uncomfortable. What would help?';
 if(e.energy==='Low')return 'We can take today at your pace.';
 if(e.energy==='High'||e.mood===0)return 'Love that energy! What feels good today?';
 return 'How are you feeling today?';
}
function todayView(){
 const t=today(),s=stats(db),e=db.entries[t]||{};
 const hour=new Date().getHours();
 const monday=plus(t,-((date(t).getDay()+6)%7));
 const estimate=s.next&&plus(s.next,2)>=t?neutral()+' estimate · '+fmt(plus(s.next,-2))+' – '+fmt(plus(s.next,2)):
 db.estimate&&!s.length?'Add your usual cycle length for estimates':s.next?'Estimate passed · update when ready':'';
 return '<div class="lc-pond '+(hour<6||hour>=19?'night':'')+'"><img src="./fitness-app/forest/zone-'+(e.mood===0||e.energy==='High'?'before':'after')+'.webp" alt="">'+dial(db)+'</div>'+
 '<h2>'+(s.day?'Cycle day '+s.day:'Welcome to your garden')+'</h2>'+
 (estimate?btn('settings',estimate,'plain'):'')+
 '<div class="lc-week">'+range(7).map(i=>{const d=plus(monday,i);return btn('day:'+d,'MTWTFSS'[i]+'<strong>'+date(d).getDate()+'</strong>',t===d?'chosen':'')}).join('')+'</div>'+
 btn('feel',icon(6)+promptFor(e),'lc-row thought');
}
function todayActions(){
 return '<div class="pair">'+btn('log',icon(6)+'Log today','main')+btn('feel',icon(2)+'How I feel','main violet')+'</div>';
}
function settings(){
 return hero(1)+'<h3>You decide what’s visible.</h3>'+
 toggle('lock','Lock My Cycle','Use your phone’s screen lock',19)+
 toggle('discreet','Discreet wording','Use neutral labels',24)+
 toggle('reminder','Reminders','Daily around 7 pm · neutral wording',9)+
 btn('data','Manage my data ›','lc-row')+
 (db.setup?toggle('estimate','Show estimates','Approximate dates only',5)+lengthField()+btn('home','Home shortcut ›','lc-row'):'')+
 btn(db.setup?'back':'home',db.setup?'Done':'Continue','main');
}
function lengthField(){
 return db.estimate?'<label class="lc-row">Usual cycle length<input type="number" min="15" max="90" placeholder="Auto" value="'+(db.length||'')+'"></label><small>Optional, in days. Auto uses up to six logged intervals after three starts. Estimates are approximate, never for contraception.</small>':'';
}
function shortcut(){
 return '<h3>Choose a shortcut, or keep it private.</h3>'+['Off','Discreet','Full ring'].map((k,i)=>
 btn('shortcut:'+i,'<div class="lc-sample"><img src="./fitness-app/forest/zone-after.webp" alt="">'+(i===2?dial(db,true):i===1?icon(6)+icon(6):'')+'</div>'+row(k,['No shortcut','Flowers only','Shows cycle days'][i]),'lc-row','aria-pressed="'+(db.home===i)+'"')).join('')+
 '<small>The full ring shows timing even when locked. You can change this anytime.</small>'+btn('finish',db.setup?'Done':'Open My Cycle','main');
}
function choices(k,values,offset,count=values.length){
 return '<div class="lc-grid" style="--cols:'+Math.min(5,count===6||count===9?3:count)+'">'+values.slice(0,count).map((v,i)=>{
 const on=k==='symptoms'?draft.symptoms?.includes(v):draft[k]===(k==='mood'?i:v);
 return btn('pick:'+k+':'+i,icon(offset+i)+v,'','aria-pressed="'+!!on+'"');
 }).join('')+'</div>';
}
function logView(){
 return pickDate()+hero(2,'You can change this anytime.')+'<h3>'+(db.discreet?'Today’s update':'Your period')+'</h3>'+
 choices('status',status,5)+(draft.status==='Ended'?'<small>Choose the last day of bleeding.</small>':'')+
 '<h3>Flow · optional</h3>'+choices('flow',flow,20)+btn('save','Save entry','main');
}
function feelView(){
 const scene=draft.mood===0||draft.energy==='High'?0:draft.mood===3||draft.mood===4||draft.symptoms?.includes('Cramps')?3:4;
 return pickDate()+hero(scene,promptFor(draft))+'<h3>Mood</h3>'+choices('mood',moods,0)+
 '<h3>Energy</h3><div class="lc-grid">'+energy.map((v,i)=>btn('pick:energy:'+i,'✦ '+v,'','aria-pressed="'+(draft.energy===v)+'"')).join('')+'</div>'+
 '<h3>Symptoms '+btn('more',more?'Show less':'See all','plain')+'</h3>'+choices('symptoms',symptoms,10,more?9:6)+
 '<details '+(draft.note?'open':'')+'><summary>＋ Add a note</summary><textarea maxlength="2000" aria-label="Note">'+safe(draft.note||'')+'</textarea></details>'+btn('save','Save check-in','main');
}
function summary(d,e){
 const details=[e.status||(e.period?neutral():''),e.flow,moods[e.mood],e.energy&&e.energy+' energy',...(e.symptoms||[]),e.note].filter(Boolean);
 return safe(details.join(' · ')||'No entry');
}
function calendar(){
 const first=date(month),offset=(first.getDay()+6)%7;
 const total=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
 const {next,runs}=stats(db),e=db.entries[selected];
 const r=runs.find(x=>x.start<=selected&&x.end>=selected);
 return hero(4)+'<div class="card"><div class="between">'+btn('month:-1','‹','round','aria-label="Previous month"')+fmt(month,{month:'long',year:'numeric'})+btn('month:1','›','round','aria-label="Next month"')+'</div>'+
 '<div class="lc-cal">'+[...'MTWTFSS'].map(c=>'<b>'+c+'</b>').join('')+'<span></span>'.repeat(offset)+range(total).map(i=>{
 const d=plus(month,i),x=db.entries[d];
 return btn('select:'+d,(i+1)+'<span>'+(x?.period?icon(6):forecast(d,next)?icon(5):'')+(x&&(x.mood!=null||x.energy||x.note||x.symptoms?.length)?'•':'')+'</span>',d===selected?'chosen':'','aria-label="'+fmt(d)+'"');
 }).join('')+'</div><div class="between key">'+icon(6)+'Logged '+icon(5)+'Estimated <b>•</b> Check-in</div></div>'+
 '<div class="card"><strong>'+fmt(selected)+(r?' · Day '+(1+days(r.start,selected)):'')+'</strong><p>'+(!e&&forecast(selected,next)?'Estimated start window':summary(selected,e||{}))+'</p>'+
 (selected<=today()?'<div class="pair">'+btn('log',e?.period?'Edit entry':'Log today')+btn('feel','How I feel')+'</div>'+(e?btn('remove','Delete entry','plain'):''):'')+'</div>';
}
function patterns(){
 const first=date(monthOf(today()));first.setMonth(first.getMonth()-periods+1);
 const from=first.toLocaleDateString('en-CA');
 const runs=groups(db.entries).filter(r=>r.start>=from);
 const logs=Object.keys(db.entries).filter(d=>d>=from&&d<=today()).sort().reverse();
 const matches=(d,v)=>!v||db.entries[d].symptoms?.includes(v)||(v==='Low energy'&&db.entries[d].energy==='Low');
 if(page==='history')return '<h3>'+safe(filter||'All entries')+'</h3>'+logs.filter(d=>matches(d,filter)).map(d=>btn('day:'+d,row(fmt(d,{month:'short',day:'numeric',year:'numeric'}),summary(d,db.entries[d])),'lc-row')).join('')+(!logs.length?'<p>No entries in this range.</p>':'');
 const counts=[...symptoms,'Low energy'].map((v,i)=>{
 const list=runs.map((r,j)=>logs.filter(d=>d>=r.start&&(!runs[j+1]||d<runs[j+1].start)&&matches(d,v)));
 const count=list.filter(a=>a.length).length;
 const day=list[0]?.[0]&&1+days(runs[0].start,list[0][0]);
 return {v,i,count,sameDay:count>=2&&count===runs.length&&list.every((ds,j)=>ds.includes(plus(runs[j].start,day-1)))?day:0};
 }).filter(x=>x.count).sort((a,b)=>b.count-a.count);
 const top=counts[0];
 const line=top&&top.count>=2?'You logged '+top.v.toLowerCase()+(top.sameDay?' on day '+top.sameDay:'')+' in '+top.count+' of '+runs.length+' cycles.':'I’ll help you notice patterns as you log.';
 return '<div class="lc-grid">'+[3,6,12].map(n=>btn('range:'+n,n===12?'1 year':n+' months','','aria-pressed="'+(periods===n)+'"')).join('')+'</div>'+hero(5)+'<h3>'+line+'</h3>'+
 (runs.length?'<div class="card"><h3>'+neutral()+' length</h3>'+runs.map(r=>{
 const n=days(r.start,r.end)+1;
 return btn('day:'+r.start,fmt(r.start)+'<span>'+icon(6).repeat(Math.min(n,6))+'</span>'+n+'d','between');
 }).join('')+'<small>Recorded days only. Gaps can split a cycle.</small></div>':'<p>No starts logged in this range yet.</p>')+
 (runs.length>1?'<div class="card"><h3>Cycle length</h3>'+runs.slice(1).map((r,i)=>'<div class="between">'+fmt(runs[i].start)+' – '+fmt(r.start)+'<b>'+days(runs[i].start,r.start)+' days</b></div>').join('')+'</div>':'')+
 (top?'<div class="card"><h3>Across '+runs.length+' cycles</h3>'+counts.map(x=>btn('history:'+x.v,icon(x.i===9?9:10+x.i)+x.v+'<strong>'+x.count+' of '+runs.length+' ›</strong>','lc-row')).join('')+'</div>':'')+btn('history','View entries ›','lc-row');
}
const titles={welcome:'My Cycle',settings:'Your privacy',home:'On your Home screen',today:'My Cycle',calendar:'Calendar',patterns:'My patterns',log:'Log today',feel:'How I feel',history:'Entries',data:'My data',erase:'Remove records?',remove:'Delete entry?',fill:'Fill the gap?'};
function body(){
 switch(page){
 case 'welcome':return hero(0)+'<h2>Let’s start gently</h2><p>When did your last period start?</p>'+pickDate()+'<small>You can add this later.</small>'+toggle('estimate','Show estimates','Optional',5)+lengthField()+btn('continue','Continue','main')+btn('skip','Skip for now','plain');
 case 'settings':return settings();
 case 'home':return shortcut();
 case 'today':return todayView();
 case 'log':return logView();
 case 'feel':return feelView();
 case 'calendar':return calendar();
 case 'patterns':case 'history':return patterns();
 case 'data':return hero(1)+'<p>New entries stay on this phone, outside fitness sync and exports. Removing local records or uninstalling clears them. Older backups may still contain past entries.</p><p>The screen lock protects access in this app. It does not hide an enabled Home ring.</p>'+btn('erase','Delete all local cycle data','danger');
 case 'remove':case 'erase':return hero(1)+'<p>'+(page==='remove'?'Remove all cycle details for '+fmt(selected)+'?':'Delete all My Cycle entries, preferences and reminders on this phone? Other fitness records stay. Older backups are unaffected.')+'</p>'+btn('back','Cancel','main')+btn('confirm','Delete permanently','danger');
 case 'fill':return hero(2)+'<p>Also mark the days between '+fmt(previous())+' and '+fmt(selected)+' as logged?</p>'+btn('fillall','Include days between','main')+btn('single','Only this date','lc-row')+btn('back','Cancel','plain');
 }
}
function render(keep=false){
 const scroll=keep?box.querySelector('.lc-scroll')?.scrollTop||0:0;
 const tabs=['today','calendar','patterns'];
 const main=tabs.includes(page);
 box.dataset.view=page;
 box.innerHTML='<div class="lc-wrap"><header>'+btn('back','‹','round','aria-label="Back"')+'<h1>'+titles[page]+'</h1>'+(main?btn('settings','⚙','round','aria-label="Privacy and settings"'):'<span></span>')+'</header>'+
 '<div class="lc-scroll"><div class="lc-content">'+(message?'<div role="status">'+safe(message)+'</div>':'')+body()+'</div></div>'+(page==='today'?todayActions():'')+(main?'<footer>'+tabs.map((p,i)=>btn('tab:'+p,['Today','Calendar','My patterns'][i],p===page?'chosen':'')).join('')+'</footer>':'')+'</div>';
 box.querySelector('.lc-scroll').scrollTop=scroll;
}
function go(p,remember=true){
 picking="";
 if(remember)stack.push(page);
 page=p;
 if(p==='feel'||p==='log'){
  if(!selected||selected>today())selected=today();
  draft=structuredClone(db.entries[selected]||{});
  if(draft.period&&!draft.status)draft.status=db.entries[plus(selected,-1)]?.period?'Ongoing':'Started';
  more=draft.symptoms?.some(x=>symptoms.indexOf(x)>5);
 }
 render();
}
function back(){
 if(picking){picking="";render(true);return}
 if(stack.length)go(stack.pop(),false);else box.close();
}
function previous(){
 return Object.keys(db.entries).filter(k=>k<selected&&db.entries[k].period).sort().at(-1);
}
function persist(fill){
 const entries={...db.entries};
 if(fill)for(let d=plus(previous(),1);d<selected;d=plus(d,1))entries[d]={...entries[d],period:true,status:'Ongoing'};
 if(!draft.period&&!draft.flow&&!draft.note&&!draft.symptoms?.length&&draft.mood==null&&!draft.energy)delete entries[selected];
 else entries[selected]=draft;
 save({...db,entries});
 if(page==='fill')stack.pop();
 message='Saved · '+fmt(selected);
 back();
}
async function reminder(on,ask=false){
 if(on&&ask&&!(await permissions.enable()).enabled)throw Error('Allow notifications to enable reminders.');
 await native.schedule({enabled:on});
}
window.ezpzStopGarden=()=>reminder(false).catch(()=>{});
async function act(action){
 const [k,v,index]=action.split(':');
 message='';
 switch(k){
 case 'back':back();return;
 case 'dates':picking=picking?'':monthOf(selected||today());render(true);return;
 case 'shift':{const m=date(picking);m.setMonth(m.getMonth()+Number(v));picking=m.toLocaleDateString('en-CA');render(true);return}
 case 'choose':if(validPlanDate(v)&&v<=today()){selected=v;month=monthOf(v);go(page,false)}return;
 case 'tab':stack=[];selected=today();month=monthOf(selected);go(v,false);return;
 case 'day':selected=v;month=monthOf(v);if(page!=='calendar')go('calendar');else render();return;
 case 'select':selected=v;break;
 case 'month':{const d=date(month);d.setMonth(d.getMonth()+Number(v));selected=month=d.toLocaleDateString('en-CA');break}
 case 'range':periods=Number(v);break;
 case 'history':filter=v||'';go('history');return;
 case 'continue':case 'skip':
  if(k==='continue'&&selected&&!db.entries[selected]?.period)save({...db,entries:{...db.entries,[selected]:{...db.entries[selected],period:true,status:'Started'}}});
  go('settings');return;
 case 'toggle':{
  const enabled=!db[v];
  if(v==='lock'){
   await native.verify();
   if(!box?.open)return;
   await native.shield({enabled});
  }
  if(v==='reminder')await reminder(enabled,true);
  save({...db,[v]:enabled});break;
 }
 case 'shortcut':save({...db,home:Number(v)});break;
 case 'finish':save({...db,setup:true});selected=today();month=monthOf(selected);stack=[];go('today',false);return;
 case 'more':more=!more;break;
 case 'pick':{
  const value={status,flow,mood:moods,energy,symptoms}[v][index];
  if(v==='symptoms'){
   const set=new Set(draft.symptoms||[]);if(set.has(value))set.delete(value);else set.add(value);draft.symptoms=[...set];
  }else{
   const val=v==='mood'?Number(index):value;
   if(draft[v]===val)delete draft[v];else draft[v]=val;
   if(v==='status'){draft.period=!!draft.status;if(!draft.period)delete draft.flow}
  }
  break;
 }
 case 'save':{
  if(page==='log'){
   if(!draft.status&&(draft.flow||!db.entries[selected]?.period)){message='Choose Started, Ongoing or Ended.';render();return}
   const last=previous();
   if(last&&draft.status&&draft.status!=='Started'&&db.entries[last].status!=='Ended'&&days(last,selected)>1&&days(last,selected)<=15){go('fill');return}
  }
  persist(false);return;
 }
 case 'single':case 'fillall':persist(k==='fillall');return;
 case 'confirm':
  if(page==='erase'){
   if(db.reminder)await reminder(false);
   save({...defaults(),imported:true});box.close();return;
  }
  {const entries={...db.entries};delete entries[selected];save({...db,entries});back();return}
 default:go(k);return;
 }
 render(true);
}
function fail(err){
 if(!box?.open)return;
 const el=document.createElement('div');el.setAttribute('role','alert');
 el.textContent=err.message||'Unable to save. Try again.';
 box.querySelector('.lc-content').prepend(el);box.querySelector('.lc-scroll').scrollTop=0;
}
async function open(){
 if(busy||box?.open||!window.EzpzEntry.canSave)return;
 busy=true;
 try{
  profile=KEY;
  if(read().lock){await native.verify();await native.shield({enabled:true})}
  if(!window.EzpzEntry.canSave){await native.shield({enabled:false});return}
  migrate();
  stack=[];message='';periods=3;selected=today();month=monthOf(selected);
  if(!db.setup&&!Object.keys(db.entries).length)selected='';
  box=document.createElement('dialog');box.id='lotus';box.setAttribute('aria-label','My Cycle');
  const current=box;
  document.body.append(box);
  box.addEventListener('cancel',e=>{e.preventDefault();if(!busy)back()});
  box.addEventListener('close',()=>{
   current.remove();
   if(box===current){native.shield({enabled:false}).catch(()=>{});box=null;draft=db=null}
  });
  box.onclick=async e=>{
   const button=e.target.closest('[data-lc]');
   if(!button||busy)return;
   e.preventDefault();e.stopPropagation();busy=true;
   try{await act(button.dataset.lc)}catch(err){fail(err)}finally{busy=false;if(box?.open&&db?.lock&&document.hidden)box.close()}
  };
  box.oninput=e=>{if(e.target.tagName==='TEXTAREA')draft.note=e.target.value};
  box.onchange=e=>{
   try{
    const {type,value}=e.target;
    
    if(type==='number'){
     if(!e.target.checkValidity()){e.target.value=db.length||'';fail(Error('Use 15 to 90 days or leave blank.'));return}
     save({...db,length:Number(value)||null});
    }
   }catch(err){fail(err)}
  };
  box.showModal();
  go(db.setup?'today':selected?'settings':'welcome',false);
 }catch(err){if(box?.open)box.close();else native.shield({enabled:false}).catch(()=>{});if(err.message!=='Cancelled')alert(err.message||'My Cycle is unavailable.')}
 finally{busy=false}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&db?.lock&&!busy&&box?.open)box.close();if(!document.hidden)refreshHome(true)});
function refreshHome(force=false){
 const ghost=document.querySelector('.home-grove .hit-zone');
 if(!ghost||!window.EzpzEntry.canSave)return;
 const existing=ghost.parentNode.querySelector('.lc-shortcut');
 if(existing&&!force&&existing.dataset.date===today())return;
 let data;try{data=read()}catch{return}
 existing?.remove();
 if(!data.home||!data.setup)return;
 const el=document.createElement('button');
 el.type='button';el.className='lc-shortcut';el.dataset.date=today();
 el.setAttribute('aria-label','Open My Cycle');
 el.innerHTML=data.home===2?dial(data,true):icon(6)+icon(6);
 el.onclick=e=>{e.preventDefault();e.stopPropagation();open()};
 ghost.parentNode.append(el);
}
const original=window.openZonePod;
window.openZonePod=function(p,...args){return /^cycle($|-)/.test(p)?open():original(p,...args)};
const watcher=new MutationObserver(records=>{
 if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('.hit-zone')||n.querySelector('.hit-zone')))))refreshHome();
});
watcher.observe(document.getElementById('screen'),{subtree:true,childList:true});
let synced=false;
function syncLocal(){
 if(!window.EzpzEntry.ready||synced||box?.open)return;
 synced=true;
 profile=KEY;
 try{migrate();refreshHome(true);reminder(!!db.reminder).catch(()=>{});db=null}
 catch{synced=false}
}
new MutationObserver(syncLocal).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
syncLocal();
})();
