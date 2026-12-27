// Each row is one connected reflection. Store a copy with the session so edits
// to the library never change the context of an earlier answer.
(()=>{
const sets=`What would you like to explore today?|What might a friend notice about it?|What feels right to keep or change, if anything?
Is there something you’d like to solve or understand better?|How would you approach it for someone you care about?|What could you influence, and what can stay as it is?
What would you enjoy learning?|How would you introduce a beginner to it?|Where would you be happy to start?
What skill have you used recently?|Who might notice it more than you do?|What would you like to acknowledge about your effort?
What are you curious about in yourself?|What might someone who knows you well say?|What feels true to you about that?
Who comes to mind today?|What might they remember about your time together?|What would you like to carry forward from that connection?
What conversation stands out to you?|How might the other person remember it?|What would you like to take from it?
What kind of company feels right today?|How might a friend make room for that?|What balance of company and time alone suits you?
What does support look like to you today?|How would you offer that support to someone else?|What might you welcome for yourself?
Which shared moment would you like to revisit?|What might each person have brought to it?|What feels worth remembering?
What opportunity catches your eye?|What would you ask a friend considering it?|What feels like enough information for now?
What would you try for an afternoon?|What might you notice if you treated it as play?|Would you like to try it or keep it as an idea?
What would you make space for with an extra hour?|What does that choice tell you about your priorities?|How much space feels realistic today?
What possibility would you like to imagine?|What might your future self find interesting about it?|Which part feels worth holding onto?
What place would you like to visit?|What would you point out to a companion there?|Where else could you enjoy a little of that feeling?
What small detail caught your attention today?|How would you describe it to someone who missed it?|What would you like to remember about it?
What part of your routine do you value?|How might a visitor see that part of your day?|What makes it worth keeping?
What do you appreciate about where you are?|How might your past self see it?|What can you enjoy just as it is?
What everyday object makes life easier?|How would your day look without it?|What do you value about the difference it makes?
What gesture comes to mind today?|How might it have felt to the other person?|What would you like to remember about that exchange?
Is there a choice you’d like to consider?|What would you ask if a friend faced that choice?|What feels clear enough to decide or leave open?
What would you like to say yes to?|What might that mean for your time next week?|What commitment feels right for you?
What deserves your attention first?|What might still matter a month from now?|What can wait, if anything?
What would you like to spend your energy on?|How might someone looking at your calendar answer?|What feels right about the balance?
Which options are you curious about?|What might you learn by trying each briefly?|What would feel like a fair test?
What goal comes to mind today?|What might someone admire about the path toward it?|Which part of the journey matters most to you?
What does success mean to you today?|How might you define it for a friend?|Which definition feels fair to you?
What would you like to build?|Who might enjoy it or benefit from it?|What part would you enjoy creating first?
Where would you like to be in a year?|What might that version of you notice about today?|What about today would you like to take with you?
What idea keeps your interest?|How would you explain its appeal to someone new?|How much time would you like to give it?
What was the pace of your morning like?|How might the rest of the day feel at that pace?|What pace would you choose now?
What part of today stands out?|What might you notice watching it back?|What detail would you keep?
How do you feel about your surroundings?|What would a visitor notice first?|What feels good as it is or worth adjusting?
What movement would suit you today?|What would you suggest to a friend with your energy?|What feels comfortable for you?
What would make this evening yours?|How would tomorrow’s you feel about that choice?|What would you like to make room for?
What feeling can you name right now?|How would you listen to someone describing it?|Can you make the same room for your own feeling?
When do you feel most like yourself?|What would someone else see in those moments?|Which part of yourself would you like to welcome today?
Where does your attention go naturally?|What might that tell an observer about you?|How do you feel about what you notice?
What matters to you in this moment?|How might it look from a wider view of your week?|What still feels important?
What do you enjoy doing at your own pace?|How might it feel without a finish line?|What pace would you like to accept for today?
What have you given time to lately?|What effort might a friend recognize in it?|What credit would you give yourself?
What have you learned by doing?|How would you teach it to a beginner?|What does that show you about your progress?
What would you like to celebrate, however small?|How would you celebrate it for someone else?|What would feel meaningful for you?
What feels more familiar than it once did?|How might your earlier self see that difference?|What would you like to acknowledge?
What have you contributed recently?|What might the recipient have noticed?|How would you like to remember your part?
What’s been on your mind lately?|How might you see it a year from now?|What feels important after looking at it that way?
What would you like a fresh view of?|What would someone encountering it for the first time ask?|Which question feels worth sitting with?
Which part of your day would you pause on?|What would you see if you widened the frame?|What does the wider picture mean to you?
What expectation comes to mind?|How would you weigh it for someone you love?|What feels fair to expect of yourself?
What are you looking forward to?|What might you remember about it afterward?|What can you enjoy about the anticipation?`.split('\n').map(s=>s.split('|'));
const names=['Zone in','Zone out','Reflect & accept'], measures=['Energy','Stress','Focus'];
const pod=()=>state.zonePod||{}, today=()=>foodDate(), uid=()=>crypto.randomUUID();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const run=day=>pod().journeys?.[day];
const level=day=>state.zoneLog?.[day]===true?3:run(day)?.step||0;
const label=()=>['Find your Zone','Continue · 1/3','Continue · 2/3','✓ Reflected today'][level(today())];
const btn=(k,t,c='')=>'<button type="button" data-z="'+esc(k)+'" class="'+c+'">'+t+'</button>';
const icon=i=>'<img alt="" src="./home-images/zi'+i+'.webp">';
const art=(i,html='',c='')=>'<div class="art '+c+'" style="--pic:url('+new URL('./home-images/'+(i<4&&!c?'scene':'zv')+i+'.webp',document.baseURI).href+')">'+html+'</div>';
const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
let D,page,day,step,range,filter,find,editor,taskTab,selected,past,dirty,returnTo,records,occurrences;
function write(patch,complete=false){
 const before=state.zonePod,log=state.zoneLog;
 state.zonePod={...pod(),...patch};
 if(complete)state.zoneLog={...log,[day]:true};
 if(save())return true;
 state.zonePod=before;state.zoneLog=log;
 return fail('Could not save. Please check available storage and try again.');
}
function fail(msg){D.querySelector('.error').textContent=msg;return false}
function header(t,extra=''){return '<header>'+btn('back','‹','back')+'<strong>'+t+'</strong>'+extra+'</header>'}
function tabs(key,opts,active){return '<div class="tabs">'+opts.map(x=>btn(key+':'+x,x,x===active?'chosen':'')).join('')+'</div>'}
function lookoutTitle(){
 return state.sleepSpace?.ghost===false?'The Lookout':(window.EzpzEntry?.ghostName?.()||state.companionName||'Kaspy')+'’s Lookout';
}
function lookoutImage(i){
 const prefix=state.sleepSpace?.ghost===false?'lookout-quiet-':'lookout-';
 return new URL('./fitness-app/forest/'+prefix+i+'.webp',document.baseURI).href;
}
function show(p,content){
 page=p;dirty=false;
 D.innerHTML='<main class="'+p+'">'+content+'<div role="alert" class="error"></div></main>';
 const view=D.firstElementChild;
 if(p==='question'||p==='done'){
  view.style.setProperty('--lookout','url('+lookoutImage(p==='done'?2:step)+')');
  if(p==='question'&&step<2){
   const next=new Image();
   next.src=lookoutImage(step+1);
  }
 }
 if(p==='writing'&&view.querySelector('.banner')){
  view.querySelector('.banner').style.backgroundImage='url('+lookoutImage(step)+')';
  view.querySelector('.banner').style.backgroundPosition='center 29%';
 }
 D.querySelector('.back')?.setAttribute('aria-label','Back');
 D.querySelector('.searchButton')?.setAttribute('aria-label','Search journal');
 D.scrollTop=0;D.focus({preventScroll:true});
}
function leave(explore=false){
 D.close();if(explore)tab='zone';
 if(explore||tab==='home'||tab==='progress')render();
 else document.querySelectorAll('.zone-deck-checkin,.zone-arrival-checkin').forEach(b=>b.textContent=label());
 if(explore)requestAnimationFrame(()=>document.querySelector('.zone-arrival-primary')?.click());
}
function open(kind,date=today()){
 if(D?.open)return;
 day=today();past=date<day?date:null;range='7 days';filter='All';find='';taskTab='Today';returnTo='';
 D=document.createElement('dialog');D.id='zoneJourney';D.setAttribute('aria-label','Zone');
 document.body.append(D);const dialog=D;
 D.onclose=()=>dialog.remove();D.oncancel=e=>{e.preventDefault();back()};
 D.onclick=e=>{const b=e.target.closest('[data-z]');if(b)act(b.dataset.z)};
 D.oninput=e=>{if(e.target.id==='searchZ'){find=e.target.value;list();return}
 dirty=true;if(e.target.id==='taskTitle')D.querySelector('#previewTitle').textContent=e.target.value;
 if(e.target.type==='range')e.target.nextElementSibling.textContent=e.target.value+'/10'};
 D.dataset.date=past||day;D.showModal();
 if(kind==='plan'){plan();window.syncZoneAlarms?.().catch(()=>fail('Could not schedule reminders.'))}
 else if(kind==='notes')note('quick','journal');
 else if(kind==='journal')journal();
 else if(kind==='insights'||kind==='history')insights();
 else if(past){find=past;journal()}
 else beginJourney();
}
function beginJourney(){
 const r=run(day);
 if(r&&r.step<3)return ask(r.step);
 start();
}
function start(){
 const i=((pod().cursor??-1)+1)%sets.length;
 const r={id:uid(),step:0,q:sets[i],a:[]};
 if(!D.querySelector('.error'))show('retry',header(names[0])+btn('another','Try again','primary'));
 if(write({cursor:i,journeys:{...pod().journeys,[day]:r}}))ask(0);
}
function ask(i){
 const r=run(day);
 if(!r)return start();
 step=Math.min(i,r.step,2);
 show('question','<div class="art">'+header(esc(lookoutTitle()))+'<div class="steps" aria-label="Step '+(step+1)+' of 3">'+names.map((_,j)=>'<i class="'+(j<=step?'on':'')+'"></i>').join('')+'</div><i class="glints" aria-hidden="true"></i></div>'+
 '<section><b class="phase"><span>0'+(step+1)+'</span> '+names[step]+'</b>'+(step?'<small>'+esc(r.q[0])+'</small>':'')+'<h2>'+esc(r.q[step])+'</h2>'+(step?'':'<p>You can answer in your head.</p>')+'</section><footer><div class="links">'+(!step?btn('another','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 5h3c6 0 8 14 14 14h3m-4-4 4 4-4 4M2 19h3q3 0 5-4m4-6q2-4 5-4h3m-4-4 4 4-4 4"/></svg>Another question'):'')+btn('answer',r.a[step]?'✎ Edit note':'✎ Add a note')+'</div>'+btn('next',['Zone out →','Reflect & accept →','Complete reflection ✓'][step],'primary')+'</footer>');
}
function advance(){
 const r=run(day),next=step+1;
 if(next>r.step&&!write({journeys:{...pod().journeys,[day]:{...r,step:next}}},next===3))return;
 if(next<3)return ask(next);
 window.rearmZoneLotus?.(day);
 show('done',header('Reflection complete')+'<div class="celebrate"><strong>100%</strong>'+'<div class="art"></div>'+'<div class="sparks">'+[0,1,2,3,4,5].map(i=>'<i style="--a:'+i*60+'deg">'+(i%3?'✦':'🦋')+'</i>').join('')+'</div></div><h2>A moment for you</h2><p>You looked closer, stepped back and gave yourself time to reflect.</p><footer>'+btn('exit','Continue my day','primary')+btn('explore','Explore Zone →','link')+'</footer>');
}
const kinds={sleep:'Sleep entry',quick:'Quick note',guided:'Guided reflection',thanks:'Gratitude',discard:'Let it go',legacy:'Journal entry',check:'Check-in note',daily:'Daily note'};
const icons={sleep:3,quick:3,guided:4,thanks:5,discard:6,legacy:3,check:4,daily:3};
function journalHead(ins=false){
 return header('My Journal',btn('search','⌕','back searchButton'))+art(5,'','banner')+tabs('tab',['Journal','Insights'],ins?'Insights':'Journal');
}
const group=e=>({guided:'Reflections',check:'Reflections',thanks:'Gratitude',gratitude:'Gratitude',reflect:'Reflections',reflection:'Reflections'})[e.kindOriginal||e.kind]||'Notes';
function journal(search=!!find){
 show('journal',journalHead()+'<div class="tiles">'+['quick','guided','thanks','discard'].map(k=>btn('new:'+k,icon(icons[k])+'<span>'+(k==='guided'?'My reflections':kinds[k])+(k==='discard'?'<small>Write & discard</small>':'')+'</span>')).join('')+'</div><div class="between"><h2>Your entries</h2>'+btn('filter',filter+' ▾')+'</div>'+(search?'<input id="searchZ" type="search" aria-label="Search entries or dates" placeholder="Search entries or dates" value="'+esc(find)+'">':'')+'<div id="entries"></div>');
 list();
}
function list(){
 const p=pod();
 records=[...(p.writing||[]),...(state.zoneSpace?.entries||[]).map(e=>({...e,kindOriginal:e.kind,source:'legacy',kind:'legacy'}))];
 // Keep the original records as the single source. No migration or duplicate writes on open.
 for(const [date,e] of Object.entries(state.sleepSpace?.journal||{})){
  if(!e||!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;
  const details=[e.mood,Number.isInteger(e.rested)?'Rested '+e.rested+'/10':'',Number.isInteger(e.energy)?'Energy '+e.energy+'/10':'',...(Array.isArray(e.factors)?e.factors:[])].filter(Boolean).join(' · ');
  if(details||e.notes)records.push({date,kind:'sleep',source:'sleep',text:e.notes||'',details});
 }
 for(const [date,text] of Object.entries(p.notes||{}))if(text)records.push({date,text,kind:'daily',source:'daily'});
 for(const [date,e] of Object.entries(p.checkins||{}))if(e.note)records.push({date,text:e.note,kind:'check',source:'check'});
 records=records.filter(e=>(filter==='All'||filter===group(e))&&[e.date,dateLabel(e.date),e.text,e.details,...(e.q||[]),...(e.a||[]),kinds[e.kind]].join(' ').toLowerCase().includes(find.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date)||(b.time||0)-(a.time||0));
 D.querySelector('#entries').innerHTML=records.map((e,i)=>btn('read:'+i,icon(icons[e.kind])+'<span><b>'+kinds[e.kind]+'</b><small>'+dateLabel(e.date)+'</small><em>'+esc(e.source?'Tap to read':e.q?.[0]||e.text)+'</em></span>›','row')).join('')||'<p>'+(find?'No matching entries.':filter==='Reflections'?'No written reflections yet. Choose “Add a note” during a check-in to keep a thought here. You can see completed days in Insights.':filter==='Gratitude'?'Use Gratitude to save something you appreciate.':'Your saved notes will appear here.')+'</p>';
}
function note(kind,origin,entry){
 returnTo=origin;
 const r=origin==='question'?run(day):entry;
 editor={kind,entry};
 const fields=entry?.source==='sleep'?'<p>'+esc(dateLabel(entry.date))+'</p><p>'+esc(entry.details)+'</p><label>Notes<textarea maxlength="300">'+esc(entry.text)+'</textarea></label>':kind==='guided'?(origin==='question'?[step]:[0,1,2]).map(i=>'<label>'+esc(r.q[i])+'<textarea data-answer="'+i+'" maxlength="2000" placeholder="Your thoughts…">'+esc(r.a[i])+'</textarea></label>').join(''):
 '<label>'+(kind==='thanks'?'What would you like to appreciate today?':kind==='discard'?'Write freely. Nothing here will be saved.':'What’s on your mind?')+'<textarea maxlength="2000">'+esc(entry?.text)+'</textarea></label>';
 show('writing',(origin==='question'?art(step,'','banner'):'')+'<section class="sheet">'+header(origin==='question'?'Add a note':kinds[kind])+fields+(kind==='discard'?btn('discard','Write & discard','primary'):'<p>Saves to My Journal'+(origin==='question'?' with this reflection':'')+'. Included in app backups and account sync when enabled.</p>'+btn('saveNote','Save note','primary'))+btn('cancel','Cancel','link')+(entry?btn('deleteNote','Delete entry','danger'):'')+'</section>');
}
function saveNote(remove=false){
 const {kind,entry}=editor,p=pod(),r=returnTo==='question'?run(day):entry;
 const text=D.querySelector('textarea').value.trim();
 let patch={};
 if(entry?.source==='sleep'){
  const sleep=state.sleepSpace,journal={...sleep.journal};
  if(remove)delete journal[entry.date];
  else journal[entry.date]={...journal[entry.date],notes:text};
  if(!updateCollection('sleepSpace',{...sleep,journal}))return fail('Unable to save this entry.');
  return returnFromNote();
 }
 if(kind==='guided'){
  const a=remove?[]:[...r.a];
  if(!remove)D.querySelectorAll('[data-answer]').forEach(el=>a[+el.dataset.answer]=el.value.trim());
  if(!remove&&!a.some(Boolean))return fail('Write something first, or cancel.');
  const item={...r,date:r.date||day,a,kind,time:r.time||Date.now()};
  const writing=(p.writing||[]).filter(x=>x.id!==item.id);
  if(!remove)writing.unshift(item);
  patch={writing};
  const current=p.journeys?.[item.date];
  if(current?.id===item.id)patch.journeys={...p.journeys,[item.date]:{...current,a}};
 }else{
  if(!remove&&!text)return fail('Write something first, or cancel.');
  if(entry?.source==='legacy'){
   if(!(remove?deleteZoneReflection(entry.id):saveZoneReflection(entry.date,text,entry.kindOriginal||state.zoneSpace.entries.find(e=>e.id===entry.id).kind,entry.id)))return fail('Unable to save this entry.');
   return journal();
  }
  if(entry?.source==='daily')patch.notes={...p.notes,[entry.date]:remove?'':text};
  else if(entry?.source==='check')patch.checkins={...p.checkins,[entry.date]:{...p.checkins[entry.date],note:remove?'':text}};
  else{
   const writing=(p.writing||[]).filter(e=>e.id!==entry?.id);
   if(!remove)writing.unshift({id:uid(),date:day,time:Date.now(),...entry,kind,text});
   patch.writing=writing;
  }
 }
 if(write(patch)){if(day!==today()){day=today();journal()}else returnFromNote()};
}
function returnFromNote(){
 if(returnTo==='question')ask(step);
 else if(returnTo==='plan')plan();
 else journal();
}
function insights(){
 const days=[],end=today(),len=range==='7 days'?7:range==='1 month'?30:180;
 for(let i=len-1;i>=0;i--)days.push(datePlus(end,-i));
 const count=days.filter(d=>level(d)===3).length;
 const grid=days.map(d=>btn('date:'+d,'<b>'+['○','⅓','⅔','✓'][level(d)]+'</b>'+(len===7?'<small>'+'SMTWTFS'[new Date(d+'T12:00:00').getDay()]+'</small>':''),level(d)===3?'hit':'')).join('');
 const charts=measures.map((m,i)=>{
  const values=days.map(d=>pod().checkins?.[d]?.[m]);
  const nums=values.filter(Number.isFinite);
  const mean=nums.length?(nums.reduce((a,b)=>a+b,0)/nums.length).toFixed(1):'—';
  return '<div class="metric" style="--tone:'+['#ffda52','#ff897e','#d79aff'][i]+'"><b>'+['☀','≋','◎'][i]+' '+m+'<small>Avg '+mean+'</small></b><div class="chart">'+values.map(v=>'<i style="height:'+(Number.isFinite(v)?Math.max(3,v*10):0)+'%"></i>').join('')+'</div></div>';
 }).join('');
 const daysWithData=days.filter(d=>level(d)||pod().checkins?.[d]).reverse();
 show('insights',journalHead(true)+tabs('range',['7 days','1 month','6 months'],range)+
 '<section class="box valley"><div class="between"><h2>Reflections</h2>'+count+' of '+len+' days</div><div class="grid days'+len+'">'+grid+'</div></section><section class="box"><h2>Energy, stress & focus</h2>'+charts+'<small>Based on days you logged ratings.</small></section>'+btn('rate','Record how I feel','primary')+
 (len===7?'<details><summary>Weekly breakdown</summary>'+window.zoneWeeklyDetail()+'</details>':'')+
 '<details><summary>Daily history</summary>'+daysWithData.map(d=>btn('date:'+d,dateLabel(d)+' · '+[0,33,67,100][level(d)]+'%<small>'+measures.map(m=>m+' '+(pod().checkins?.[d]?.[m]??'—')).join(' · ')+'</small>','link')).join('')+'</details>');
 D.querySelectorAll('.grid button').forEach((b,i)=>b.setAttribute('aria-label',dateLabel(days[i])+' '+level(days[i])+' of 3'));
}
function rate(){
 const e=pod().checkins?.[day]||{};
 show('rate',header('Record how I feel')+art(8,'','banner')+measures.map((m,i)=>'<label>'+m+'<input aria-label="'+m+'" type="range" min="1" max="10" value="'+(Number(e[m])||5)+'"><output>'+(Number(e[m])||5)+'/10</output><small>'+['Drained → Energized','Calm → Overwhelmed','Distracted → Focused'][i]+'</small></label>').join('')+btn('ratings','Save ratings','primary'));
}
const tasks=()=>pod().tasks||[],types=['task','event','reminder'],cap=s=>s[0].toUpperCase()+s.slice(1);
function weekdays(t){
 if(t.repeat==='Daily')return [0,1,2,3,4,5,6];
 if(t.repeat==='Weekly')return [new Date(t.date+'T12:00:00').getDay()];
 return t.repeat==='Selected days'?t.days||[]:[];
}
const occurs=(t,d)=>d>=t.date&&(weekdays(t).length?weekdays(t).includes(new Date(d+'T12:00:00').getDay()):d===t.date);
const done=(t,d)=>weekdays(t).length?t.completed?.includes(d):t.done;
const clock=t=>t.when?.slice(11,16)||'';
function alerts(){
 const items=[];
 for(const t of tasks()){
  if(t.type!=='reminder'||!clock(t))continue;
  const start=t.date>today()?t.date:today();
  for(let i=0;i<15;i++){
   const date=datePlus(start,i),when=date+'T'+clock(t);
   if(!occurs(t,date)||done(t,date)||Date.parse(when)<=Date.now())continue;
   items.push({id:t.id,date,when,title:t.title,slot:'journal-'+t.id,mode:'same',weekdays:weekdays(t)});break;
  }
 }
 return items;
}
function plan(){
 occurrences=[];
 for(const t of tasks()){
  const recurring=weekdays(t).length;
  const add=d=>occurrences.push({t,d,at:clock(t),finished:done(t,d)});
  if(taskTab==='Completed'){
   if(recurring)(t.completed||[]).forEach(add);else if(t.done)add(t.date);
  }else if(taskTab==='Upcoming'){
   const first=t.date>day?t.date:datePlus(day,1);
   for(let i=0;i<(recurring?31:1);i++){
    const d=datePlus(first,i);if(occurs(t,d)&&!done(t,d))add(d);
   }
  }else if(occurs(t,day))add(day);
  else if(!recurring&&t.type==='task'&&!t.done&&t.date<day)add(t.date);
 }
 occurrences.sort((a,b)=>(taskTab==='Completed'?-1:1)*(a.d+a.at).localeCompare(b.d+b.at));
 const total=occurrences.length;
 const completed=occurrences.filter(o=>o.finished).length;
 const rows=occurrences.map(({t,d,at,finished},i)=>{
  const late=!finished&&t.type==='task'&&(d<day||at&&Date.parse(d+'T'+at)<Date.now());
  return '<div class="item '+t.type+(finished?' muted':'')+'">'+btn('edit:'+i,icon(Math.max(0,types.indexOf(t.type)))+'<span><b>'+esc(t.title)+'</b>'+(late?'<small class="late">Overdue</small>':'')+(d!==day?'<small>'+dateLabel(d)+'</small>':'')+'</span>'+esc(at))+ (d<=day?btn('toggle:'+i,finished?'✓':'○','tick'):'')+'</div>';
 }).join('');
 show('plan',header('Plan & Organize')+art(6,'<b>'+(total?'One thing at a time.':'What would you like to make time for?')+'</b>','banner')+tabs('plan',['Today','Upcoming','Completed'],taskTab)+
 (total?'<div class="between"><h2>'+(taskTab==='Today'?'Today’s plan':taskTab)+'</h2>'+(taskTab==='Today'?completed+' of '+total:'')+'</div>'+(taskTab==='Today'?'<progress max="'+total+'" value="'+completed+'"></progress>':'')+rows:art(7,'<h2>'+({Today:'Your day is open',Upcoming:'No upcoming items',Completed:'Nothing completed yet'})[taskTab]+'</h2><p>Add a task, event or reminder.</p>','empty'))+
 '<footer>'+btn('add','+ Add','primary')+btn('quick',icon(3)+'<span>Quick note<small>Saves to My Journal</small></span>›','row')+'</footer>');
 D.querySelectorAll('.tick').forEach((b,i)=>{
  const o=occurrences[+b.dataset.z.split(':')[1]];
  b.setAttribute('role','checkbox');b.setAttribute('aria-label',o.t.title);
  b.setAttribute('aria-checked',String(!!o.finished));
 });
}
function form(){
 const t=selected;
 show('taskForm',header((t.id?'Edit ':'Add ')+t.type)+'<div class="item '+t.type+'">'+icon(types.indexOf(t.type))+'<b id="previewTitle">'+esc(t.title||cap(t.type))+'</b></div><div class="types">'+types.map((k,i)=>btn('type:'+k,icon(i)+cap(k),k+(k===t.type?' active':''))).join('')+'</div>'+
 '<label>'+cap(t.type)+' name<input id="taskTitle" maxlength="120" value="'+esc(t.title)+'"></label><div class="pair"><label>Date<input type="date" value="'+esc(t.date)+'"></label><label>Time'+(t.type==='task'?' (optional)':'')+'<button type="button" id="taskTime" data-z="time" value="'+esc(clock(t))+'">'+esc(clock(t)||'Set time')+'</button></label></div>'+
 btn('repeat','Repeat · '+t.repeat+' ▾','link')+(t.repeat==='Selected days'?'<div class="week">'+[...'SMTWTFS'].map((d,i)=>'<label><input type="checkbox" value="'+i+'" '+(t.days?.includes(i)?'checked':'')+'>'+d+'</label>').join('')+'</div>':'')+
 '<label>Notes (optional)<textarea maxlength="1000">'+esc(t.note)+'</textarea></label>'+(weekdays(t).length?'<small>Changes apply to the series.</small>':'')+btn('saveTask','Save '+t.type,'primary')+(t.id?btn('deleteTask','Delete '+(weekdays(t).length?'series':t.type),'danger'):''));
}
// Keep the draft local until Set time. Closing the sheet leaves the form unchanged.
function timePicker(){
 const field=D.querySelector('#taskTime'),now=new Date(),pad=n=>String(n).padStart(2,'0');
 const initial=field.value?field.value.split(':').map(Number):[now.getHours(),now.getMinutes()];
 const m=document.createElement('dialog');
 m.id='plannerClock';m.className='zoneClock';m.setAttribute('aria-label','Set time');
 m.innerHTML='<h2>Set time</h2><div class="clockLabels"><span>Hours</span><span>Minutes</span></div>'+
 '<div class="dial">'+[24,60].map((n,i)=>'<div class="wheel" tabindex="0" role="spinbutton" aria-label="'+(i?'Minutes':'Hours')+'" aria-valuemin="0" aria-valuemax="'+(n-1)+'">'+Array.from({length:n},(_,v)=>'<span data-n="'+v+'">'+pad(v)+'</span>').join('')+'</div>').join('')+'</div>'+
 '<div class="typed" hidden><input aria-label="Hours" inputmode="numeric" maxlength="2"> : <input aria-label="Minutes" inputmode="numeric" maxlength="2"></div>'+
 '<p role="alert"></p>'+btn('mode','⌨  Type time')+'<div class="actions">'+btn('clear','Clear')+btn('cancel','Cancel')+btn('set','Set time')+'</div>';
 document.body.append(m);m.onclose=()=>m.remove();m.showModal();
 const wheels=[...m.querySelectorAll('.wheel')],fields=[...m.querySelectorAll('input')],dial=m.querySelector('.dial'),typed=m.querySelector('.typed'),error=m.querySelector('p');
 const read=w=>Math.max(0,Math.min(w.children.length-1,Math.round(w.scrollTop/52)));
 function paint(w){
  const v=read(w);w.setAttribute('aria-valuenow',v);
  w.querySelector('.pick')?.classList.remove('pick');w.children[v].classList.add('pick');
 }
 function select(w,n){w.scrollTop=52*n;paint(w)}
 wheels.forEach((w,i)=>{
  w.onscroll=()=>paint(w);
  w.onclick=e=>{if(e.target.dataset.n!==undefined)select(w,+e.target.dataset.n)};
  w.onkeydown=e=>{
   const n={ArrowUp:read(w)-1,ArrowDown:read(w)+1,Home:0,End:w.children.length-1}[e.key];
   if(n!==undefined){e.preventDefault();select(w,n)}
  };
  select(w,initial[i]);
 });
 fields.forEach(f=>f.onfocus=()=>f.select());
 m.onclick=e=>{
  const k=e.target.dataset.z;if(!k)return;
  if(k==='cancel')return m.close();
  const values=dial.hidden?fields.map(f=>f.value.trim()):wheels.map(read);
  if(k!=='clear'&&values.some((v,i)=>!/^\d{1,2}$/.test(v)||+v>=(i?60:24))){error.textContent='Use hours 00–23 and minutes 00–59.';return}
  error.textContent='';
  if(k==='mode'){
   typed.hidden=!typed.hidden;dial.hidden=!typed.hidden;
   e.target.textContent=typed.hidden?'⌨  Type time':'Use wheels';
   if(typed.hidden)wheels.forEach((w,i)=>select(w,+values[i]));
   else{fields.forEach((f,i)=>f.value=pad(values[i]));fields[0].focus()}
   return;
  }
  field.value=k==='clear'?'':values.map(pad).join(':');
  field.textContent=field.value||'Set time';dirty=true;m.close();
 };
}
function collect(){
 const val=s=>D.querySelector(s).value;
 const date=val('[type=date]'),at=val('#taskTime');
 Object.assign(selected,{date,title:val('#taskTitle').trim(),when:at?date+'T'+at:'',note:val('textarea'),days:[...D.querySelectorAll('input:checked')].map(b=>Number(b.value))});
}
async function storeTasks(items){
 if(!write({tasks:items}))return;
 plan();
 try{await window.syncZoneAlarms?.()}catch{fail('Saved. Android could not schedule notifications. Open Plan to retry.')}
}
async function saveTask(){
 collect();const t=selected;
 if(!t.title||!validPlanDate(t.date)||t.type!=='task'&&!t.when)return fail('Enter a title, date and required time.');
 if(t.repeat==='Selected days'&&!t.days.length)return fail('Select at least one day.');
 if(t.type==='reminder'){
  if(!weekdays(t).length&&Date.parse(t.when)<=Date.now())return fail('Choose a future reminder time.');
  try{
   const plugin=window.Capacitor?.Plugins?.EzpzWorkoutReminder;
   if(plugin&&!(await plugin.enable()).enabled)return fail('Allow notifications in Android settings to use reminders.');
   if(!plugin&&window.Capacitor?.isNativePlatform?.())return fail('Reminder scheduling is unavailable.');
  }catch{return fail('Check notification permission and try again.')}
 }
 if(t.date>day||weekdays(t).length&&!occurs(t,day))taskTab='Upcoming';
 const items=tasks().filter(x=>x.id!==t.id);
 return storeTasks([...items,{...t,id:t.id||uid()}]);
}
function choose(title,options,fn){
 const m=document.createElement('dialog');m.className='zChoice';
 m.innerHTML='<h3>'+esc(title)+'</h3>'+options.map((x,i)=>btn(String(i),x,x==='Delete'?'danger':x===(title==='Repeat'?selected?.repeat:filter)?'current':'')).join('')+btn('cancel','Cancel');
 if(title==='Show entries'){
  m.classList.add('journal-filter');
  m.setAttribute('aria-labelledby','journal-filter-title');
  m.querySelector('h3').id='journal-filter-title';
  m.querySelectorAll('button:not([data-z=cancel])').forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(b.classList.contains('current')));
   if(b.classList.contains('current'))b.autofocus=true;
   b.insertAdjacentHTML('afterbegin',i?icon([0,3,4,5][i]):'<i class="all-notes" aria-hidden="true"></i>');
  });
 }
 document.body.append(m);m.onclose=()=>m.remove();m.onclick=e=>{const k=e.target.closest('button')?.dataset.z;if(k===undefined)return;m.close();if(k!=='cancel')fn(options[k])};m.showModal();
}
function back(){
 if(dirty&&['writing','taskForm'].includes(page))return choose('Discard unsaved changes?',['Discard'],()=>{dirty=false;back()});
 if(page==='writing')return returnFromNote();
 if(page==='taskForm')return plan();
 if(page==='rate'||page==='dayDetail')return insights();
 if(page==='question')return step?ask(step-1):leave();
 leave();
}
function act(action){
 const [k,v]=action.split(':');
 if(day!==today()&&!['cancel','back','exit','saveNote'].includes(k)){
  if(page==='writing')return fail('A new day has started. Save your note before continuing.');
  day=today();return ['plan','taskForm'].includes(page)?plan():beginJourney();
 }
 switch(k){
 case 'back':case 'cancel':return back();
 case 'another':return start();
 case 'next':return advance();
 case 'exit':return leave();
 case 'explore':return leave(true);
 case 'quick':return note('quick',page);
 case 'discard':return returnFromNote();
 case 'answer':return note('guided',page);
 case 'tab':return v==='Insights'?insights():journal();
 case 'range':range=v;return insights();
 case 'search':if(D.querySelector('#searchZ')){find='';return journal()}journal(true);return D.querySelector('#searchZ').focus();
 case 'date':{
  const e=pod().checkins?.[v],r=run(v);
  const readings=measures.map(m=>m+' · '+(e?.[m]??'—')).join('<br>');
  show('dayDetail',header(dateLabel(v))+art(8,'','banner')+'<section class="box"><h2>'+level(v)+' of 3 stages</h2><p>'+esc(r?.q?.[0]||'')+'</p></section><section class="box">'+readings+(e?.mood!=null?'<p>Mood · '+esc(['Great','Good','Okay','Stressed','Low'][e.mood]||'Recorded')+'</p>':'')+'</section>'+btn('dated:'+v,'View journal entries','primary'));
  return;
 }
 case 'dated':find=v;filter='All';return journal();
 case 'filter':return choose('Show entries',['All','Notes','Reflections','Gratitude'],x=>{filter=x;find='';journal()});
 case 'new':if(v==='guided'){filter='Reflections';find='';return journal()}return note(v,page);
 case 'read':return note(records[v].kind,page,records[v]);
 case 'saveNote':return saveNote();
 case 'deleteNote':return choose('Delete this journal entry?',['Delete'],()=>saveNote(true));
 case 'rate':return rate();
 case 'ratings':{
  const checks={...pod().checkins},e={...checks[day]};
  D.querySelectorAll('input').forEach((el,i)=>e[measures[i]]=+el.value);
  checks[day]=e;if(write({checkins:checks}))insights();return;
 }
 case 'plan':taskTab=v;return plan();
 case 'add':selected={type:'task',repeat:'Never',date:day,title:''};return form();
 case 'edit':selected={repeat:'Never',type:'task',...occurrences[v].t};return form();
 case 'type':collect();selected.type=v;form();dirty=true;return;
 case 'time':return timePicker();
 case 'repeat':collect();return choose('Repeat',['Never','Daily','Weekly','Selected days'],x=>{selected.repeat=x;form();dirty=true});
 case 'saveTask':{
  const b=D.querySelector('[data-z=saveTask]');b.disabled=true;
  saveTask().finally(()=>b.disabled=false);return;
 }
 case 'deleteTask':return choose('Delete this '+(weekdays(selected).length?'series':'item')+'?',['Delete'],()=>storeTasks(tasks().filter(x=>x.id!==selected.id)));
 case 'toggle':{
  const {t,d,finished}=occurrences[v];
  const updated=weekdays(t).length?{...t,completed:finished?t.completed.filter(x=>x!==d):[...(t.completed||[]),d]}:{...t,done:!finished};
  return storeTasks(tasks().map(x=>x===t?updated:x));
 }
 }
}
const nativeBack=window.ezpzAndroidBack;
window.ezpzAndroidBack=function(){
 const sheet=document.querySelector('.zChoice[open]');
 if(sheet)return sheet.close();
 if(D?.open)return back();
 return nativeBack?.();
};
window.ZoneJourney={open,label,alerts};
})();
