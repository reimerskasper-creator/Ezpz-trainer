// Runs only in the packaged Android client. Boot into an inert, empty workspace
// until the matching identity is selected. Never claim the shared pilot record.
(()=>{
'use strict';
if(!window.Capacitor?.isNativePlatform?.())return;
// Only the separate personal APK supplies a build identifier. Ordinary installs
// keep their own profile, OAuth session and sync metadata unchanged.
const walk=window.EzpzWalkthrough,prefix=walk?'ezpz.walk.':'';
if(walk&&localStorage.getItem(prefix+'build')!==walk){
 for(const k of Object.keys(localStorage))if(k.startsWith(prefix))localStorage.removeItem(k);
 localStorage.setItem(prefix+'build',walk);
}
const activeKey=prefix+'ezpz.active', owner=localStorage.getItem(activeKey);
const key=prefix+'ezpz.android.'+(owner||'locked');
const doc=document,html=doc.documentElement;
html.classList.add('account-locked');
let account,editing=false,submitting=false,client,identity,queue,ready=false,screen,step=0,status='',connecting=false;
const logo='<img class="intro-logo" src="./brand/ezpz-c1-lockup.png" alt="EZPZ Fitness">';
const mascot='<img class="intro-ghost" src="./brand/zone-companion.webp" alt="">';
function show(content){
 if(!screen){
  screen=doc.createElement('dialog');screen.id='account-entry';
  screen.addEventListener('cancel',e=>{e.preventDefault();if(editing){screen.close();screen.remove();screen=null;editing=false;step=0;render()}else if(step>0&&step<3)move(step-1)});
  doc.body.append(screen);
 }
 delete screen.dataset.step;screen.innerHTML='<section>'+logo+content+'</section>';
 if(!screen.open)screen.showModal();
 screen.scrollTop=0;
}
function message(text){
 const out=doc.getElementById('login-message')||doc.getElementById('account-result');if(out)out.textContent=text;
}
function welcome(note=''){
 show('<div class="forestLogin"><h1>The work is yours.<br>The simplicity is ours.</h1></div>'+
 '<div class="forestPillars">'+['Eat','Sleep','Progress','Zone'].map((x,i)=>'<div><img src="./fitness-app/forest/g179-'+i+'.webp" alt=""><b>'+x+'</b></div>').join('')+'</div>'+
 '<button class="google-start" data-account="signin"><span aria-hidden="true">G</span> Continue with Google</button>'+
 (EzpzMembership.live?'<strong>7 days free. Then choose a membership.</strong><p>No automatic charges.</p>':'<strong>Free throughout closed testing.</strong><p>No payment details required.</p>')+'<p id="login-message" role="status"></p>'+
 '<p>Returning? Use the same Google account.</p><a href="./fitness-privacy.html">Privacy policy</a>');
 message(note);
}
function notify(text){
 status=text;
 if(text==='All changes saved')localStorage.setItem(key+':saved',Date.now());syncLabel();
 let warn=doc.getElementById('sync-warning');
 if(!warn){warn=doc.createElement('div');warn.id='sync-warning';warn.role='status';doc.body.append(warn)}
 warn.hidden=!/paused|Couldn/.test(text);warn.textContent=text;
}
function finish(scheduleSync=true){
 ready=true;step=0;html.classList.remove('account-locked');
 html.classList.toggle('no-companion',state.sleepSpace?.ghost===false);
 screen?.close();screen?.remove();screen=null;
 tab=editing?'more':'home';editing=false;render();window.scrollTo(0,0);
 doc.dispatchEvent(new Event('ezpz-profile-ready'));
 if(scheduleSync)queue?.schedule();
 resumeTour();
}
// The tour is device-local. A returning profile is never reset or enrolled.
const tourKey=key+':forest-intro';
function tourMark(value){
 try{if(value)localStorage.setItem(tourKey,value);else localStorage.removeItem(tourKey)}catch{}
}
function resumeTour(){
 let marker;try{marker=localStorage.getItem(tourKey)}catch{}
 if(marker && ready && state.profile && state.companionChosen && !EzpzMembership.locked())
  forestTour(false,marker==='connect'?4:0);
}
// A one-time invitation, removed with Home. Never write a log or change sync preferences.
function firstHomeAction(){
 const date=foodDate(),root=doc.getElementById('screen');
 if(!root||tab!=='home'||root.querySelector('.first196'))return;
 const missingSleep=!selectedWellnessRecord('sleep',date)&&!effectiveSleepLog()[date];
 const missingSteps=!selectedWellnessRecord('steps',date);
 const sleepFirst=missingSleep&&(!missingSteps||new Date().getHours()<12);
 if(!missingSleep&&!missingSteps&&foodSummary(date).entries.length)return;
 const label=sleepFirst?'Add last night’s sleep':missingSteps?'Log steps':'Log food';
 const row=doc.createElement('div');
 row.className='first196';
 row.innerHTML='<button type="button" class="primary"></button><button type="button" aria-label="Dismiss first suggestion">Dismiss</button>';
 const action=row.firstElementChild;
 action.textContent=label+' →';
 row.lastElementChild.onclick=()=>{
  row.remove();
  root.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
 };
 action.onclick=()=>{
  row.remove();
  if(date!==foodDate()){firstHomeAction();return}
  if(sleepFirst){
   sleepSelectedDate=date;
   window.EzpzSleepCompanion.open('detail');
   if(!selectedWellnessRecord('sleep',date)&&!effectiveSleepLog()[date])openSleepEditor();
  }else if(missingSteps){
   movementSelectedDate=date;tab='movement';render();window.scrollTo(0,0);
   if(!selectedWellnessRecord('steps',date))root.querySelector('[data-creek="1"]')?.click();
  }else{diarySelectedDate=date;openFoodDiary()}
 };
 root.prepend(row);action.focus({preventScroll:true});
}
function forestTour(replay=false,index=0){
 if(!ready||doc.getElementById('forest-intro')||EzpzMembership.locked())return;
 const guide=state.sleepSpace?.ghost!==false,buddy=state.foxEnabled!==false;
 const order=guide?[0,1,2,3,4,5]:buddy?[2,4,5]:[4,5];
 if(!order.includes(index))index=order[0];
 const d=doc.createElement('dialog');
 d.id='forest-intro';d.setAttribute('aria-labelledby','fi-title');
 const first=cleanFirstName(state.firstName||'');
 const person=first?', '+first:'';
 const css=`
 html:has(#forest-intro[open]){overflow:hidden}
 #forest-intro{inset:0;border:0;margin:0;padding:0;width:100%;height:100%;max-width:none;max-height:none;background:#002719;color:white;overscroll-behavior:contain;touch-action:pan-y pinch-zoom;font-family:system-ui,sans-serif}
 #forest-intro::backdrop{background:#002719}
 #forest-intro *{box-sizing:border-box}
 #forest-intro .fi-wrap{display:flex;flex-direction:column;min-height:100%;max-width:600px;margin:auto;background:linear-gradient(#062a17,#002416);text-align:center;padding-bottom:calc(12px + max(env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px),var(--ezpz-safe-bottom,0px),44px))}
 #forest-intro .fi-art{position:relative;background-color:#07311d;background-size:cover;background-position:center;min-height:200px;flex:none;display:block}
 #forest-intro .fi-art img{display:block;width:100%;height:auto;max-height:53dvh;object-fit:contain;mask-image:linear-gradient(180deg,black 94%,transparent);user-select:none}
 #forest-intro .fi-art:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 90%,#042a19);pointer-events:none}
 #forest-intro header{position:static;background:#062819;display:flex;align-items:center;justify-content:space-between;min-height:54px;padding:max(5px,env(safe-area-inset-top,0px),var(--ezpz-safe-top,0px)) 5% 4px;box-shadow:none;border:0}
 #forest-intro header img{width:min(32vw,118px);display:inline-block;vertical-align:middle;margin-right:6px}

 #forest-intro .fi-body{padding:0 5%;margin:auto 0;display:flex;flex-direction:column;justify-content:center;flex:1}
 #forest-intro h1{font-size:clamp(26px,8vw,40px);line-height:1.09;letter-spacing:-.035em;color:white;margin:auto 0 12px;padding-top:12px;font-weight:900;overflow-wrap:anywhere}
 #forest-intro h1 span{color:#83ffba}
 #forest-intro p{font-size:clamp(15px,4.35vw,20px);line-height:1.32;color:#f2fff9;margin:8px auto;max-width:450px;width:100%;padding:0;white-space:pre-line;text-wrap:balance}
 #forest-intro small{display:block;color:#a9f0d5;font-size:14px}
 #forest-intro button{font:700 17px system-ui;border:none;background:none;box-shadow:none;color:white;padding:9px;min-height:46px;width:auto;margin:0}
 #forest-intro .fi-main{font-size:clamp(17px,5vw,23px);background:#83ffbc;color:#06291c;border-radius:60px;width:100%;min-height:54px;padding:14px}
 #forest-intro .fi-dots{display:flex;justify-content:center;margin:auto auto 18px;padding-top:18px;gap:10px}
 #forest-intro .fi-dots i{width:9px;height:9px;border-radius:10px;background:#65ac90}
 #forest-intro .fi-dots .on{width:25px;background:#88ffc1}
 #forest-intro .fi-metrics{display:block;width:100%;max-height:10dvh;object-fit:contain;margin:10px auto;border-radius:18px}

 #forest-intro .fi-list{text-align:left;width:fit-content;max-width:100%;line-height:1.65}
 #forest-intro{overflow-y:auto}
 #forest-intro .fi-manual{margin-top:5px;min-height:48px}
 #forest-intro .fi-art{min-height:0}
 #forest-intro .fi-art img{object-fit:cover;max-height:clamp(135px,100dvh - 425px,53dvh)}
 #forest-intro.with-buddy .fi-art img{object-fit:contain;max-height:clamp(210px,100dvh - 350px,57dvh);backdrop-filter:blur(12px)}
 #forest-intro.with-buddy h1{font-size:clamp(23px,7vw,34px);padding:0;margin:4px 0}
 #forest-intro.with-buddy p{overflow-wrap:anywhere;font-size:clamp(15px,4.1vw,19px)}
 #forest-intro:has(.fi-manual) .fi-art img{max-height:clamp(135px,100dvh - 465px,35dvh)}
 #forest-intro:has(.fi-manual) .fi-dots{margin:10px auto 14px;padding-top:0}
 #forest-intro:has(.fi-manual) h1{margin-bottom:0;padding-top:6px;font-size:clamp(24px,7.6vw,38px)}
 #forest-intro .fi-metrics{filter:url(#fi-key);margin:6px auto 10px}
 @media(max-height:740px){
  #forest-intro .fi-list{line-height:1.38}
  #forest-intro .fi-dots{margin:10px auto;padding-top:0}
  #forest-intro .fi-main{font-size:17px;padding:10px;min-height:48px}
  #forest-intro .fi-metrics{max-height:9dvh}
  #forest-intro small{font-size:12px}
  #forest-intro:has(.fi-manual) .fi-dots{margin:6px auto 8px}
  #forest-intro:has(.fi-manual) p{margin:4px auto}
  #forest-intro .fi-metrics{margin:4px auto 6px}
 }
 @media(prefers-reduced-motion:no-preference){#forest-intro .fi-body,#forest-intro .fi-art img{animation:ezWelcome .32s ease-out both}}
 @keyframes ezWelcome{from{opacity:.3;transform:translateY(6px)}to{opacity:1;transform:none}}`;
 const end=()=>{
  const suggest=!replay&&index===5;
  tourMark('');
  d.close();d.remove();
  tab='home';render();window.scrollTo(0,0);
  if(suggest)firstHomeAction();
 };
 function connect(){
  if(!replay)tourMark('connect');
  d.close();d.remove();
  tab='connected-apps';render();window.scrollTo(0,0);
  // Use the standard picker, consent and import paths. Do not grant access on tap.
  const watch=new MutationObserver(update);
  watch.observe(doc.body,{subtree:true,childList:true});
  function update(){
   if(!ready||tab!=='connected-apps'){watch.disconnect();if(!replay)tourMark('');return}
   const back=doc.querySelector('.connections-page .connections-back');
   if(!back||back.dataset.intro)return;
   back.dataset.intro='1';back.removeAttribute('data-go');
   back.textContent='Continue welcome →';
   back.onclick=e=>{
    e.preventDefault();e.stopPropagation();watch.disconnect();
    tab='home';render();window.scrollTo(0,0);forestTour(replay,5);
   };
  }
  update();
 }
 function closing(){
  const today=foodDate(),facts=[];
  const steps=selectedWellnessRecord('steps',today),sleep=selectedWellnessRecord('sleep',today);
  if(steps?.value>0&&steps.source!=='manual')facts.push(steps.value.toLocaleString()+' steps');
  if(sleep?.value>0&&sleep.source!=='manual')facts.push(Math.floor(sleep.value/60)+'h '+sleep.value%60+'m of sleep');
  const workouts=activeImportedWorkouts().filter(w=>w.date===today).length;
  if(workouts)facts.push(workouts+' workout'+(workouts===1?'':'s'));
  return facts.length?'Already here'+person+'! '+facts.join(' · '):'Ready'+person+'? Your forest is waiting.';
 }
 function paint(){
  const illustration=!guide?(index===2?'g179-6':index===4?'steps184':'day'):buddy&&index===1?'team':buddy&&index===2?'trail':'welcome-'+(index+1);
  const slides=[
   ['Nice to meet you'+(first?',':''),first?first+'!':'welcome!','I’ll help you spot small wins and cheer you on as your rings fill up.','Meet the team','Your rainbow companion waves and says EeeeeZPZ!'],
   ['Meet your','team.',buddy?'Four little helpers and a walking buddy for your everyday routine.':'Four little helpers for your everyday routine.','Explore my forest',(buddy?'A fox sits beside the four helpers. ':'')+'Eat for meals and macros. Sleep for rest. Progress for workouts. Zone for breathing and reflection.'],
   ['Your forest','comes alive.',buddy?'Tap stars to celebrate. Every 25% of your step goal brings '+foxName()+' closer to home. Hold a completed ring to replay.':'Log activities to fill your rings. Tap a star to celebrate. Hold a completed ring to bring its star back.','Make it mine',buddy?'Your fox leaps across the river below the Overall ring.':'A star lights up over the forest. Example progress, 60 percent.'],
   ['Make it','yours.','✓  Connect apps or log manually.\n✓  Pick a plan and a background.\n✓  Save extra steps in Step Bank.','One last thing','Your companion with a watch, photos, steps and a calendar.'],
   ['Bring your progress','with you.','Choose what to share through Health Connect.','Set up Health Connect','Your companion holding a smartwatch.'],
   ['The work is yours.','The simplicity is ours.',index===5?closing():'','Take me to my forest','All five companions welcome you.']
  ];
  if(!guide){
   slides[2]=['Meet',foxName()+'.','Each quarter of your step goal brings your walking buddy closer to home.','Continue','Your walking buddy by the forest stream.'];
   slides[4][2]='Use Health Connect or enter sleep and steps manually. You can change this later.';
   slides[4][4]='A forest stream.';
   slides[5][3]='Go to Home';slides[5][4]='Sunlight over the forest stream.';
   if(!buddy)slides[5][2]=slides[5][2].replace('Your forest is waiting.','Choose a first entry on Home.');
  }
  const [title,accent,body,action,alt]=slides[index];
  d.innerHTML='<style>'+css+'</style><div class="fi-wrap"><header><img src="./brand/ezpz-c1-lockup.png" alt="EZPZ Fitness">'+(index<5?'<button class="fi-skip">Skip tour</button>':'')+'</header>'+
  '<div class="fi-art" style="background-image:url(./fitness-app/forest/day.webp)"><img draggable="false" src="./fitness-app/forest/'+illustration+'.webp" alt="'+alt+'"></div>'+
  '<div class="fi-body"><h1 id="fi-title" tabindex="-1"></h1><p></p>'+
  (index===4?'<svg aria-hidden="true" width="0" height="0" style="position:absolute"><filter id="fi-key" color-interpolation-filters="sRGB"><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  2 2 2 0 -0.75"/></filter></svg><img class="fi-metrics" src="./fitness-app/forest/welcome-metrics.webp" alt="Steps, workouts, sleep and nutrition"><small>Manage access anytime in Connected Apps.</small>':'')+
  '<div class="fi-dots" role="img" aria-label="Slide '+(order.indexOf(index)+1)+' of '+order.length+'">'+order.map(i=>'<i class="'+(i===index?'on':'')+'"></i>').join('')+'</div>'+
  '<button class="fi-main">'+action+' →</button>'+(index===4?'<button class="fi-manual">I’ll log manually for now</button>':'')+'</div></div>';
  d.classList.toggle('with-buddy',buddy&&(index===1||index===2));
  const h=d.querySelector('h1'),span=doc.createElement('span');
  span.textContent=accent;h.append(title,index===1||index===3||index===2&&buddy?' ':doc.createElement('br'),span);
  const p=d.querySelector('p');p.textContent=body;if(index===3)p.className='fi-list';
  d.querySelector('.fi-main').onclick=index===4?connect:next;
  d.querySelector('.fi-skip')?.addEventListener('click',end);
  d.querySelector('.fi-manual')?.addEventListener('click',next);
  if(!d.open)d.showModal();
  h.focus({preventScroll:true});d.scrollTop=0;
 }
 function next(){if(index===5)end();else{index=order[order.indexOf(index)+1];paint()}}
 function back(){if(index===order[0])end();else{index=order[order.indexOf(index)-1];paint()}}
 let origin;
 d.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
 d.addEventListener('touchend',e=>{
  if(!origin)return;
  const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY;origin=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){e.preventDefault();if(dx<0)next();else if(index)back()}
 },{passive:false});
 d.oncancel=e=>{e.preventDefault();back()};
 d.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();if(e.key==='ArrowRight')next();else if(index)back()}};
 doc.body.append(d);paint();
}

function ghostName(){return state.companionName==='EZPZ'&&state.foxName===undefined?'Kaspy':cleanFirstName(state.companionName)||'Kaspy'}
function foxName(){return cleanFirstName(state.foxName)||'Steppy'}
function companion(edit=false){
 editing=edit;step=3;
 function card(id,input,title,description,art){
  return '<div class="buddy-card '+id+'">'+
   '<img src="'+art+'" alt="">'+
   '<div><label class="buddy-switch"><strong>'+title+'</strong><input type="checkbox" role="switch" id="'+id+'-on"></label>'+
   '<div class="buddy-desc">'+(edit?(id==='guide'?'Tips and encouragement throughout your day.':'Follow the trail as you fill your Steps ring.'):description)+'</div>'+
   '<label class="buddy-name"><input type="text" aria-label="'+title+' name" id="'+input+'" maxlength="40" autocomplete="off"><span aria-hidden="true">✎</span></label></div></div>';
 }
 show('<div class="buddy-panel '+(edit?'manage':'manage setup-buddies')+'">'+
   (edit?'<button id="buddy-back" aria-label="Back">‹</button><h1>My companions</h1>':
   '<h1>Meet your companions</h1>')+
   card('guide','nickname','Your companion','Shares tips and cheers you on','./brand/zone-companion.webp')+
   card('walker','fox-name','Walking buddy','Follows your daily step goal','./fitness-app/forest/fox-9.webp')+
   '<p class="buddy-info">Steps from your Step Bank count toward <span></span>’s journey.</p>'+
   '<button id="with">'+(edit?'Save changes':'Continue →')+'</button>'+
   (edit?'':'<small>You can change these anytime in More.</small>')+'</div>');
 const get=id=>screen.querySelector('#'+id);
 const guide=get('guide-on'),walker=get('walker-on'),ghost=get('nickname'),fox=get('fox-name');
 ghost.value=ghostName();fox.value=foxName();ghost.placeholder='Kaspy';fox.placeholder='Steppy';
 guide.checked=state.sleepSpace?.ghost!==false;walker.checked=state.foxEnabled!==false;
 const update=()=>{
  ghost.disabled=!guide.checked;fox.disabled=!walker.checked;
  screen.querySelector('.buddy-info span').textContent=cleanFirstName(fox.value)||'Steppy';
 };
 guide.onchange=walker.onchange=fox.oninput=update;update();
 if(edit)get('buddy-back').onclick=()=>screen.dispatchEvent(new Event('cancel',{cancelable:true}));
 get('with').onclick=()=>{
  const before=state;
  state={...state,companionName:cleanFirstName(ghost.value)||'Kaspy',foxName:cleanFirstName(fox.value)||'Steppy',
   foxEnabled:walker.checked,sleepSpace:{...state.sleepSpace,ghost:guide.checked},companionChosen:true};
  if(!save()){state=before;return}
  if(!edit)tourMark('start');
  finish();
 };
}
function move(n){
 step=n;
 const form=screen.querySelector('form');
 form.querySelectorAll('fieldset').forEach((el,i)=>el.hidden=i!==n);
 screen.querySelector('#steps').textContent=(n+1)+' of 3';
 screen.querySelectorAll('.segments i').forEach((el,i)=>el.classList.toggle('lit',i<=n));
 screen.querySelector('#previous').hidden=!n&&!editing;
 screen.querySelector('#advance').textContent=n===2?(editing?'Save changes':'Create my plan →'):'Continue →';
 screen.dataset.step=n;screen.scrollTop=0;
}
// Keep the questionnaire and goal edits in memory until the user accepts them.
function firstSetup(){
 step=0;editing=false;
 const forest='./fitness-app/forest/';
 const buttons=(name,caption,items,selected,cls='')=>'<div class="startChoices '+cls+'" role="group" aria-label="'+caption+'" data-field="'+name+'">'+items.map(([v,label])=>'<button type="button" data-val="'+v+'" aria-pressed="'+(v===selected)+'">'+label+'</button>').join('')+'</div>';
 const number=(id,label,unit,min,max,example)=>'<label class="startRow"><span>'+label+' <small>'+unit+'</small></span><input required type="number" inputmode="'+(id==='age'?'numeric':'decimal')+'" step="'+(id==='age'?1:'any')+'" name="'+id+'" id="intro-setup-'+id+'" placeholder="'+example+'" min="'+min+'" max="'+max+'"></label>';
 const hero=(title,hint)=>'<div class="startHero"><img src="./brand/progress-companion.webp" alt=""><h1>'+title+'</h1><p>'+hint+'</p></div>';
 show('<div class="start180"><form id="firstSetup">'+hero('Your starting point','Tell me about yourself.<br>I’ll take care of the numbers!')+
 '<h2>A little about you</h2><label class="startRow"><span>First name <small>(optional)</small></span><input name="first" id="intro-setup-first-name" autocomplete="given-name" maxlength="40" placeholder="Your name"></label>'+
 '<div class="startRow units"><span>Units</span>'+buttons('units','Units',[['metric','Metric'],['imperial','Imperial']],'metric')+'</div>'+
 number('age','Age','years',18,100,35)+number('height','Height','cm',120,230,180)+number('weight','Weight','kg',30,350,80)+
 '<div class="startRow units"><span>Calorie formula</span>'+buttons('sex','Calorie formula',[['male','Male'],['female','Female']],'')+'</div>'+
 '<h2 class="startPath">What would you like to achieve?</h2>'+
 buttons('goal','Your goal',[['lose','Lose fat'],['maintain','Maintain'],['gain','Build muscle']],'maintain','objective')+
 '<div id="paceRow" hidden><strong>Preferred pace</strong>'+buttons('pace','Preferred pace',[['gentle','Gentle'],['steady','Steady']],'gentle')+'</div>'+
 '<div class="startTrail"><img alt="" src="'+forest+'fox-0.webp"><h2>Your everyday routine</h2></div>'+
 '<div id="startActivity"><strong>Overall activity</strong><p>Include work, walking and exercise.</p><details><summary>Choose your activity</summary>'+
 buttons('activity','Overall activity',nutritionActivities.map(a=>[a.id,a.label+'<small>'+a.detail+'</small>']),'','activities')+'</details></div>'+
 '<strong>Workouts per week</strong>'+buttons('days','Workouts per week',Array.from({length:7},(_,i)=>[String(i+1),i+1]),'3','frequency')+
 '<strong>Where do you train?</strong>'+buttons('equipment','Where do you train?',[['home','Home'],['gym','Gym'],['both','Hybrid']],'home','ez-places')+
 '<strong>Training experience</strong>'+buttons('level','Training experience',['Beginner','Intermediate','Advanced'].map(x=>[x,x]),'Beginner')+
 '<strong>What’s your training focus?</strong>'+buttons('focus','Training focus',[['strength','Strength'],['endurance','Endurance'],['hybrid','Hybrid'],['general','General fitness']],'general','objective focus181')+
 '<aside>'+nutritionNotice()+'</aside><div id="ownMacros" hidden></div><output role="alert"></output>'+
 '<button class="startCTA" id="advance">See my goals →</button><button type="button" class="startLink" id="ownMode">Set my nutrition targets manually</button></form>'+
 '<div id="reveal180" hidden></div></div>');
 const symbols=[
  'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 6 0 0 1 16 0v2Z',
  'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  'M4 5h16v16H4zM8 3v4m8-4v4M4 11h16m-12 5h3',
  'M12 2v20M7 7l5-5 5 5M7 17l5 5 5-5',
  'M5 9h14l3 12H2ZM15 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  'M5 2h14v20H5ZM8 6h8v3H8ZM9 13h1m4 0h1m-6 4h1m4 0h1'
 ];
 screen.querySelectorAll('#firstSetup>.startRow>span').forEach((label,i)=>label.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+symbols[i]+'"/></svg>'));
 const form=screen.querySelector('#firstSetup'),reveal=screen.querySelector('#reveal180'),el=form.elements;
 const get=id=>screen.querySelector('#'+id),error=form.querySelector('output'),own=get('ownMacros');
 const picks={},goals={sleep:480,steps:8000,training:3,zone:7};
 let manual=false,nutrition,assessment,profile,backScroll=0,customSplit;
 const macroFields=t=>'<h2>My daily macros</h2>'+['protein','carbs','fat'].map((k,i)=>'<label class="startRow"><span>'+['Protein','Carbs','Fat'][i]+' (g)</span><input type="number" inputmode="decimal" step="any" name="'+k+'" required min="0" max="'+[600,1500,500][i]+'" value="'+(t?.[k]??'')+'"></label>').join('')+'<p class="startTotal" aria-live="polite"></p>';
 function readMacros(root){
  const values=['protein','carbs','fat'].map(k=>root.querySelector('[name='+k+']').value);
  if(values.some(v=>v===''))return null;
  const [protein,carbs,fat]=values.map(Number),calories=macroCalories(protein,carbs,fat);
  return cleanNutritionTargets({protein,carbs,fat,calories,source:'manual'});
 }
 function bindMacros(root,t){
  root.innerHTML=macroFields(t);
  root.oninput=()=>{const m=readMacros(root);root.querySelector('.startTotal').textContent=m?m.calories.toLocaleString()+' kcal / day':'Enter grams per day to set calories.'};
  root.oninput();
 }
 function mode(on,t){
  manual=on;own.hidden=!on;get('startActivity').hidden=on;
  get('paceRow').hidden=on||picks.goal==='maintain';
  get('ownMode').textContent=on?'Use the general estimate':'Set my nutrition targets manually';
  if(on)bindMacros(own,t);else own.replaceChildren();
  error.textContent='';
 }
 get('ownMode').onclick=()=>{mode(!manual);if(manual)own.scrollIntoView({block:'center'})};
 function select(group,b){
  const key=group.dataset.field,v=b.dataset.val,old=picks[key];picks[key]=v;
  for(const btn of group.children)btn.setAttribute('aria-pressed',String(btn===b));
  if(key==='units'&&old!==v){
   const us=v==='imperial';
   for(const [name,factor,min,max,example,unit] of [['height',2.54,120,230,180,us?'in':'cm'],['weight',.45359237,30,350,80,us?'lb':'kg']]){
    const input=el.namedItem(name),scale=us?1/factor:1;
    input.min=min*scale;input.max=max*scale;input.placeholder=Math.round(example*scale);
    if(input.value&&old)input.value=+(input.value*(us?1/factor:factor)).toFixed(4);
    input.closest('label').querySelector('small').textContent=unit;
   }
  }
  if(key==='goal')get('paceRow').hidden=manual||v==='maintain';
  if(key==='days')goals.training=Number(v);
  if(key==='activity'){
   group.parentElement.open=false;
   group.previousElementSibling.innerHTML=b.innerHTML;
   group.previousElementSibling.focus();
  }
  error.textContent='';
 }
 for(const group of form.querySelectorAll('[data-field]')){
  const active=group.querySelector('[aria-pressed=true]');
  if(active)select(group,active);
  group.onclick=e=>{const b=e.target.closest('button');if(b)select(group,b)};
 }
 function back(){
  reveal.hidden=true;form.hidden=false;step=0;screen.scrollTop=backScroll;
 }
 function draw(){
  const mins=goals.sleep;
  const rows=[['calories','Eat',nutrition.calories.toLocaleString()+' kcal / day'],['sleep','Sleep',Math.floor(mins/60)+' h '+(mins%60?mins%60+' min ':'')+'/ night'],['training','Train',goals.training+' workouts / week'],['zone','Zone',goals.zone+' check-ins / week'],['steps','Steps',goals.steps.toLocaleString()+' / day']];
  const name=cleanFirstName(el.first.value);
  reveal.innerHTML='<button type="button" class="startBack" aria-label="Back">‹</button>'+hero(name?safe(name)+', your goals are ready!':'Your goals are ready!','Tap any goal to adjust it.')+
   '<div class="startGrid">'+rows.map(([id,label,value],i)=>'<button type="button" data-review="'+id+'" style="--edge:'+['#ffce61','#7cd2ff','#6ff9c1','#dc97ff','#ffae74'][i]+'"><img class="reviewArt" alt="" src="'+forest+'g179-'+(i===4?7:i)+'.webp">'+(i===4?'<img alt="" src="'+forest+'fox-0.webp">':'')+'<span aria-hidden="true">✎</span><b>'+label+'</b><small>'+value+'</small></button>').join('')+'</div>'+
   '<p>Change these anytime in <b>Progress</b> or <b>My Plan</b>.</p><output role="alert"></output><button class="startCTA" id="accept180">I’m ready!</button>';
  reveal.querySelector('.startBack').onclick=back;
  for(const b of reveal.querySelectorAll('[data-review]'))b.onclick=()=>{
   const id=b.dataset.review;
   if(id==='calories')return editMacros();
   window.editStartingGoal(id,goals,(key,n)=>{
    goals[key]=n;
    if(key==='training')select(form.querySelector('[data-field=days]'),form.querySelector('[data-field=days] [data-val="'+n+'"]'));
    draw();
   });
  };
  get('accept180').onclick=()=>{
   const before=state;
   state={...state,units:picks.units,firstName:name,profile:{...profile,days:goals.training},
    nutritionTargets:nutrition,nutritionAssessment:assessment,sleepGoal:goals.sleep,
    wellnessSettings:stepSettingsWithGoal(goals.steps),progressGoals:{tracked:rows.map(r=>r[0]),targets:{zone:goals.zone,training:goals.training}}};
   submitting=true;
   try{if(!save()){state=before;reveal.querySelector('output').textContent='Could not save. Please try again.';return}}
   finally{submitting=false}
   screen.oncancel=null;companion();
  };
 }
 function editMacros(){
  const d=doc.createElement('dialog');d.className='startMacro';
  reveal.append(d);d.onclose=()=>d.remove();
  macroEditor181(d,nutrition,assessment,m=>{
   nutrition=m;
   if(assessment)customSplit={key:JSON.stringify(assessment),value:m};
   else mode(true,m);
   d.close();draw();
  },()=>d.close(),false);
  d.showModal();
 }
 screen.oncancel=e=>{e.preventDefault();if(!reveal.hidden)back()};
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation();
  const data=Object.fromEntries(new FormData(form));
  const missing=!picks.sex?'sex':!manual&&!picks.activity?'activity':'';
  if(missing){
   const group=form.querySelector('[data-field='+missing+']');
   if(missing==='activity')group.parentElement.open=true;
   error.textContent=missing==='sex'?'Choose a calorie formula.':'Choose your overall activity.';
   group.querySelector('button').focus();return;
  }
  const raw={...data,...picks,context:'standard'};
  const a=normalizeNutritionAnswers(raw);
  if(!a){error.textContent='Check your age, height and weight.';return}
  if(manual){
   nutrition=readMacros(own);assessment=null;
   if(!nutrition){error.textContent='Check your macros. Use 1,000–10,000 kcal per day.';return}
  }else{
   const result=calculateNutritionTargets(raw);
   if(!result?.targets){error.textContent=result?.blocked||'Check your answers.';return}
   assessment=result.answers;nutrition=customSplit?.key===JSON.stringify(assessment)?customSplit.value:result.targets;
  }
  profile={age:a.age,weight:a.weight,height:a.height,sex:a.sex,goal:a.goal,equipment:picks.equipment,level:picks.level,focus:picks.focus,days:goals.training};
  backScroll=screen.scrollTop;form.hidden=true;reveal.hidden=false;draw();screen.scrollTop=0;
 };
}
function setup(edit=false){
 if(!edit)return firstSetup();
 editing=edit;
 if(edit)onboarding();else{tab='home';render()}
 const original=doc.querySelector('#setup');
 const fields=[['setup-first-name','body-units'],['setup-goal','setup-level','setup-equipment','setup-days'],['setup-age','setup-weight','setup-height','setup-sex']];
 show('<button id="previous" aria-label="Back">←</button>'+mascot+'<div class="segments" aria-hidden="true"><i></i><i></i><i></i></div><small id="steps"></small><form novalidate></form>');
 const form=screen.querySelector('form');
 const labels=['A little more you','Find your rhythm','Your starting point'];
 const hints=['You can change these details later.','Choose where to start.','For your initial calorie estimate.'];
 fields.forEach((ids,i)=>{
  const group=doc.createElement('fieldset');
  group.innerHTML='<h1>'+labels[i]+'</h1><p>'+hints[i]+'</p>';
  for(const id of ids){
   const el=original.querySelector('#'+id),copy=el.cloneNode(true),label=doc.createElement('label');
   copy.id='intro-'+id;copy.hidden=false;copy.removeAttribute('style');copy.removeAttribute('aria-hidden');copy.removeAttribute('tabindex');
   copy.value=el.value;label.textContent=(el.labels[0]||original.querySelector("#"+id+"-picker").labels[0]).textContent;label.append(copy);group.append(label);
  }
  if(i!==1)group.insertAdjacentHTML('beforeend','<p>'+(i?'You can adjust your targets later.':'Recipe quantities stay in grams.')+'</p>');
  form.append(group);
 });
 const get=id=>form.querySelector('#intro-'+id);
 if(edit){
  const p=state.profile,us=preferredUnits()==='imperial';
  for(const k of ['goal','level','equipment','days','age','sex','weight','height']){
   const field=get('setup-'+k);
   field.value=us&&k==='weight'?p.weight/0.45359237:us&&k==='height'?p.height/2.54:p[k];
  }
  screen.querySelector('fieldset h1').textContent='Edit your plan';
 }
 const locationField=get('setup-equipment'),places=doc.createElement('div');
 places.className='ez-places';
 places.setAttribute('role','group');places.setAttribute('aria-label','Where do you usually train?');
 locationField.hidden=true;locationField.style.setProperty('display','none','important');
 locationField.parentElement.after(places);
 for(const option of locationField.options){
  const b=doc.createElement('button');b.type='button';b.textContent=option.text;
  b.setAttribute('aria-pressed',String(option.selected));
  b.onclick=()=>{locationField.value=option.value;for(const item of places.children)item.setAttribute('aria-pressed',String(item===b))};
  places.append(b);
 }
 get('body-units').onchange=()=>{
  const imperial=get('body-units').value==='imperial';
  for(const [name,metric,us,factor] of [['weight','kg','lb',1/.45359237],['height','cm','inches',1/2.54]]){
   const el=get('setup-'+name),scale=imperial?factor:1;
   el.parentElement.firstChild.data=(name==='weight'?'Weight':'Height')+' ('+(imperial?us:metric)+')';
   if(el.value)el.value=+(Number(el.value)*(imperial?factor:1/factor)).toFixed(3);
   el.min=(name==='weight'?30:120)*scale;el.max=(name==='weight'?350:230)*scale;
   el.placeholder=String(Math.round((name==='weight'?80:180)*scale));
  }
 };
 form.insertAdjacentHTML('beforeend','<button id="advance"></button>');
 screen.querySelector('#previous').onclick=()=>step?move(step-1):screen.dispatchEvent(new Event('cancel',{cancelable:true}));
 form.onsubmit=e=>{
  e.preventDefault();
  for(const el of form.querySelectorAll('fieldset:not([hidden]) :is(input,select)'))if(!el.reportValidity())return;
  if(step<2)return move(step+1);
  const previous=state.profile,units=state.units;
  state.units=get('body-units').value;
  const source=doc.querySelector('#setup');
  for(const id of fields.flat())source.querySelector('#'+id).value=get(id).value;
  submitting=true;
  try{source.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))}finally{submitting=false}
  if(state.profile===previous){state.units=units;return}
  if(edit)finish();else companion();
 };
 move(0);
}
function leave(){
 window.ezpzStopGarden?.();
 ready=false;html.classList.add('account-locked');
 localStorage.removeItem(activeKey);location.reload();
}
async function start(connection,u){
 if(connecting||ready)return;
 client=connection;
 if(!client)return welcome('Unable to connect. Reopen EZPZ to retry.');
 if(!u)return welcome();
 if(u.id!==owner){localStorage.setItem(activeKey,u.id);location.reload();return}
 account=u;identity=u.id;connecting=true;
 try{
  const enabled=localStorage.getItem(key+':consent');
  if(walk&&!enabled){
   show('<h1>Save your progress</h1><p>This personal installation starts fresh with each update. Changes stay on this phone until the next update. Your cloud records are untouched.</p><button id="local">Keep on this phone only</button>');
   screen.querySelector('#local').onclick=()=>{localStorage.setItem(key+':consent','local');location.reload()};
   return;
  }
  if(!enabled){
   show('<h1>Save your progress</h1><p>EZPZ can save your profile, personal photos, workouts, food, sleep and journals to your private account on Supabase so you can recover them on another phone.</p><p>New My Cycle entries, device connections and Health Connect imports stay on this phone. You can change this in More.</p><button id="allow">Enable automatic saving</button><button id="local">Keep on this phone only</button>');
   for(const choice of ['allow','local'])screen.querySelector('#'+choice).onclick=()=>{
    localStorage.setItem(key+':consent',choice);location.reload();
   };
   return;
  }
  if(!walk&&enabled==='allow'){
   // Only the first pull may refresh an idle, untouched Home. A late response
   // must never interrupt input or replace a change made while it was in flight.
   let initialPull=false;
   const touched=()=>{initialPull=false};
   const events=['pointerdown','keydown','input','click'];
   queue=EzpzSync.create({id:identity,key,client,active:()=>localStorage.getItem(activeKey)===identity,
    notify,replace:data=>{
     if(ready&&(!initialPull||tab!=='home'||editing||doc.querySelector('dialog[open]')))throw {code:'40001'};
     const clean=restoredState(data);delete clean.accountBackup;
     if(ready&&(!clean.profile||!clean.companionChosen))throw {code:'40001'};
     localStorage.setItem(key,JSON.stringify(clean));state=clean;
     if(ready)requestAnimationFrame(()=>{if(ready&&state===clean&&tab==='home'&&!editing){
       render();window.syncZoneAlarms?.().catch(()=>{});
      }});
    }});
   if(state.profile&&state.companionChosen&&localStorage.getItem(key)){
    await EzpzMembership.start(client);
    finish(false);
    initialPull=true;
    for(const type of events)doc.addEventListener(type,touched,true);
    // Paint the saved dashboard before hashing photos or contacting the server.
    const release=()=>{
     initialPull=false;
     for(const type of events)doc.removeEventListener(type,touched,true);
    };
    const run=()=>{
     if(!ready||localStorage.getItem(activeKey)!==identity){release();return}
     queue.flush().finally(release);
    };
    // Yield to the first Home paint, with a bounded fallback for a busy WebView.
    if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:350});
    else setTimeout(run,50);
    return;
   }
   show('<h1>Restoring your progress…</h1>');
   if(!localStorage.getItem(key))await queue.recover();
   else if(state.profile)await queue.flush();
  }else notify('Saved on this device only');
  await EzpzMembership.start(client);
  if(!state.profile)setup();else if(!state.companionChosen)companion();else finish();
 }catch{
  show('<h1>Couldn’t load your progress</h1><p>Connect to the internet to try again. Your cloud records haven’t been replaced.</p><button onclick="location.reload()">Try again</button><button data-account="signout">Sign out</button>');
 }finally{connecting=false}
}
function ask(title,body,action,typed=false){
 return new Promise(resolve=>{
  const dlg=doc.createElement('dialog');dlg.className='ez-confirm';dlg.classList.toggle('destructive',typed||/^(Delete|Remove)/i.test(action));
  dlg.innerHTML='<form method="dialog"><h2></h2><p></p>'+(typed?'<label>Type DELETE to confirm<input required pattern="DELETE" autocomplete="off"></label>':'')+'<button value="cancel" formnovalidate autofocus>Cancel</button><button value="yes"></button></form>';
  dlg.querySelector('h2').textContent=title;dlg.querySelector('p').textContent=body;
  dlg.querySelector('button:last-child').textContent=action;
  dlg.onclose=()=>{dlg.remove();resolve(dlg.returnValue==='yes')};
  doc.body.append(dlg);dlg.showModal();
 });
}
const nameOf=()=>account?.user_metadata?.full_name||state.firstName||'Google account';
function settingsRows(root){
 const box=root.querySelector('.account-overview');
 box.innerHTML='<h3>Account &amp; settings</h3>'+
 moreAccountRow('my-account','person','My account',safe(nameOf()))+
 moreAccountRow('membership','calendar','Membership',EzpzMembership.label)+
 moreAccountRow('connected-apps','change','Connected apps','Health Connect and wearables')+
 moreAccountRow('account-privacy','shield','Privacy &amp; data','Export or delete your data');
 const options=root.querySelector('.more-personalize-options');
 const row=options.firstElementChild.cloneNode(false);row.removeAttribute('data-home-arrange-open');
 row.id='rename-ghost';row.innerHTML=homeIcon('person')+'<span><strong>My companions</strong><small></small></span><b>›</b>';
 row.querySelector('small').textContent=[state.sleepSpace?.ghost!==false&&ghostName(),state.foxEnabled!==false&&foxName()].filter(Boolean).join(' & ')||'Off';
 row.onclick=()=>companion(true);options.append(row);
 const replay=row.cloneNode(true);replay.id='replay-welcome';
 replay.querySelector('strong').textContent='Welcome tour';
 replay.querySelector('small').textContent='Replay the introduction';
 replay.onclick=()=>forestTour(true);box.append(replay);
 // Reuse the original units change handler for conversions, saving and rollback.
 const profile=root.querySelector('.profile-preferences');
 const icons=[
  ['.name-preferences','#62ffdc','person'],
  ['.unit-preferences','#70cfff','settings'],
  ['.weight-preferences','#d6a3ff','layout']
 ];
 for(const [selector,tint,icon] of icons){
  const card=profile.querySelector(selector);
  if(!card)continue;
  card.style.setProperty('--accent-more',tint);
  card.querySelector('h3').insertAdjacentHTML('afterbegin',homeIcon(icon));
 }
 const units=profile.querySelector('#body-units');
 if(units){
  const choices=doc.createElement('div');
  choices.className='unit-choices';choices.setAttribute('role','group');choices.setAttribute('aria-label','Measurement units');
  for(const option of units.options){
   const button=doc.createElement('button');button.type='button';
   const [label,detail]=option.textContent.split(' · ');
   button.textContent=label;
   const hint=doc.createElement('small');hint.textContent=detail;button.append(hint);
   button.setAttribute('aria-pressed',String(option.selected));
   button.onclick=()=>{
    if(units.value===option.value)return;
    const y=scrollY;
    units.value=option.value;units.dispatchEvent(new Event('change',{bubbles:true}));
    const updated=root.querySelector('.profile-preferences');
    if(updated){
     updated.open=true;
     updated.querySelector('.unit-choices [aria-pressed=true]')?.focus({preventScroll:true});
     window.scrollTo(0,y);
    }
   };
   choices.append(button);
  }
  units.hidden=true;units.before(choices);
  profile.querySelector('label[for=body-units]')?.remove();
 }
 // Use distinct artwork for each destination without changing navigation targets.
 const art={
  '.profile-preferences>summary':['#50ffe0','<circle cx="16" cy="10" r="6"/><path d="M4 28v-3c0-10 24-10 24 0v3Z"/>'],
  '.more-personalize>summary':['#ffda72','<path fill="#ffe7b0" stroke="none" d="M16 2C-2 2-3 29 12 30c7 0 0-8 8-8C38 22 32 2 16 2Z"/><g stroke="none"><circle fill="#fb647a" cx="9" cy="10" r="3"/><circle fill="#ffac05" cx="17" cy="7" r="3"/><circle fill="#56da95" cx="24" cy="11" r="3"/><circle fill="#7371ff" cx="20" cy="17" r="3"/></g>'],
  '[data-go=my-account]':['#61baff','<circle cx="16" cy="10" r="6" fill="currentColor"/><path d="M5 28v-2c0-10 22-10 22 0v2Z"/>'],
  '[data-go=membership]':['#ffd044','<path fill="currentColor" d="M5 22 2 8l8 6 6-10 6 10 8-6-3 14Z"/><path d="M6 27h20"/>'],
  '[data-go=connected-apps]':['#4aeaff','<rect x="6" y="5" width="20" height="22" rx="5"/><path d="M11 5V2h10v3M11 27v3h10v-3M9 16h4l2-5 3 10 2-5h3"/>'],
  '[data-go=account-privacy]':['#ed96ff','<path d="M16 2 28 7v8q0 9-12 15Q4 24 4 15V7Z"/><path d="m11 15 4 4 7-7"/>'],
  '[data-home-arrange-open]':['#57ffca','<path d="M3 14 16 3l13 11M6 12v16h7V18h6v10h7V12"/>']
 };
 for(const [selector,[color,drawing]] of Object.entries(art)){
  const tile=root.querySelector(selector);
  if(!tile)continue;
  tile.style.setProperty('--tile-light',color);
  tile.querySelector('svg')?.remove();
  tile.insertAdjacentHTML('afterbegin','<svg class="more-art" aria-hidden="true" viewBox="0 0 32 32" stroke="currentColor" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+drawing+'</svg>');
 }
 const layout=options.querySelector('[data-home-arrange-open]');
 row.querySelector('svg')?.remove();
 row.insertAdjacentHTML('afterbegin','<img src="./fitness-app/forest/friends.webp" alt="">');
 layout.querySelector('strong').textContent='Customize homepage';
 layout.querySelector('small').textContent='Rings, backgrounds and sections';
 for(const button of [layout,row]){
  const card=doc.createElement('div');card.className='more-control-card';
  button.before(card);card.append(button);
 }
}
function settingsPage(view){
 const root=doc.getElementById('screen');
 const title={'my-account':'My account',membership:'Membership','account-privacy':'Privacy &amp; data'}[view];
 root.innerHTML='<section id="ez-settings"><h2>'+title+'</h2></section>';
 const box=root.firstChild;
 const hero=content=>'<div class="ez-scenery">'+content+'</div>';
 const feedback='<p role="status" id="account-result"></p>';
 if(view==='membership'){
  if(EzpzMembership.live)return EzpzMembership.draw(box);
  box.innerHTML+=hero('<b aria-hidden="true"><svg viewBox="0 0 32 32"><path fill="currentColor" stroke="none" d="M5 22 2 8l8 6 6-10 6 10 8-6-3 14ZM6 25h20v3H6Z"/></svg></b><h2>Closed testing</h2><strong>Full access</strong><p>Free throughout closed testing.</p>')+
   '<h3>Thanks for testing EZPZ, '+safe(state.firstName||'friend')+'!</h3><p>Your feedback helps us improve the app.</p><div class="ez-note testing-note">✓ &nbsp; No payment required.</div><button id="preview-membership">Preview membership options</button>';
  box.querySelector('#preview-membership').onclick=()=>EzpzMembership.draw(box,true);
 }else if(view==='my-account'){
  const name=nameOf(),initials=name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  box.innerHTML+=hero('<b>'+safe(initials)+'</b><h2>'+safe(name)+'</h2>Signed in with Google<p>'+safe(account?.email||'')+'</p>')+
   '<details class="ez-note"><summary><strong data-sync-status></strong><small data-sync-date></small></summary><button id="change-save">'+(queue?'Turn off cloud saving':'Set up cloud saving')+'</button></details><button data-account="signout">Sign out</button>'+feedback;
  syncLabel();
  if(walk){box.querySelector('.ez-note').textContent='Personal installation · Saved on this device until the next update';return}
  box.querySelector('#change-save').onclick=async()=>{
   if(queue&&!await ask('Stop automatic saving?','New changes will stay on this device. Existing cloud records will remain.','Stop saving'))return;
   if(queue)localStorage.setItem(key+':consent','local');else localStorage.removeItem(key+':consent');
   location.reload();
  };
 }else{
  const card=(attr,icon,label,sub='',photo='')=>'<button class="ez-photo '+photo+'" '+attr+'>'+homeIcon(icon)+'<span>'+label+'<small>'+sub+'</small></span>›</button>';
  box.innerHTML+=hero(homeIcon('shield')+'<h2>Your data is yours.</h2>You can view or export it even without a membership.')+
   '<h3>Your records</h3>'+card('id="view-records"','device','View my data','See your saved records','records')+
   '<div class="data-tools" id="data-tools">'+card('data-action="export"','cloud','Export my data','Download a personal copy','drive')+'<p id="backup-status" role="status"></p></div>'+
   '<h3>Privacy</h3>'+card('id="how-data"','shield','How EZPZ uses your data','','watch')+
   card('id="policy"','layout','Privacy policy','','paper')+
   card('data-account="delete-account"','shield','Delete account &amp; data','Review what will be deleted before you confirm.','delete')+feedback+
   '<details class="ez-note"><summary>Advanced</summary><h3>Remove records from this device</h3><p>This removes this account’s local records and unsaved changes. Cloud records and exports remain. Saved cloud data can return at sign-in.</p><button id="remove-copy">Remove local records</button></details>';
  box.querySelector('#remove-copy').onclick=async()=>{
   if(await ask('Remove local records?','Changes saved only on this device will be lost.','Remove records',true)){clearCopy();leave()}
  };
  box.querySelector('#policy').onclick=()=>location.assign('./fitness-privacy.html');
  box.querySelector('#how-data').onclick=()=>ask('How EZPZ uses your data','Your logs power your goals, plans and insights. Google identifies your account. Records stay on this device unless you enable cloud saving, which sends a copy to Supabase for recovery. Turning saving off leaves existing cloud records in place.','Got it');
  box.querySelector('#view-records').onclick=records;
 }
}
function records(){
 const dlg=doc.createElement('dialog');dlg.className='ez-confirm ez-records';
 dlg.innerHTML='<button>Close</button><h2>My data</h2><p>Tap a category to see entries. Export my data includes the full record.</p>';
 const date=d=>{if(!d)return '';const x=new Date(d.length===10?d+'T12:00:00':d);return isNaN(x)?'':x.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})};
 const group=(name,photo,rows)=>{
  const card=doc.createElement('details'),summary=doc.createElement('summary');
  summary.style.backgroundImage='linear-gradient(90deg,#002d22,#002d2299),url(./home-images/'+photo+')';
  summary.textContent=name+' · '+rows.length;card.append(summary);
  let count=0;
  const more=doc.createElement('button');more.textContent='Show more';
  function load(){
   more.remove();
   for(const row of rows.slice(count,count+30)){
    const line=doc.createElement('p');line.textContent=row.filter(v=>v!==undefined&&v!==null&&v!=='').join(' · ');card.append(line);
   }
   count+=30;if(count<rows.length)card.append(more);
   if(!rows.length)card.insertAdjacentHTML('beforeend','<p>No records yet.</p>');
  }
  more.onclick=load;card.ontoggle=()=>{if(card.open&&!count)load()};dlg.append(card);
 };
 const p=state.profile||{},well=state.wellnessRecords||[];
 group('Profile & goals','more-profile.jpg',[[state.firstName||'My profile',p.age+' years',displayBodyWeight(p.weight)+' '+bodyWeightUnit(),Math.round(p.height)+' cm'],[{lose:'Lose fat',maintain:'Get fitter / maintain',gain:'Build muscle'}[p.goal],p.level,p.equipment==='both'?'Home & gym':p.equipment==='gym'?'Gym':'Home',p.days+' workouts per week']]);
 group('Eat','eat-cover-log.webp',foodEntries().slice().reverse().map(f=>[date(f.date),f.name||recipes[f.recipe]?.name||'Meal',f.macros?.length?Math.round(f.macros[0])+' kcal':'']));
 const duration=n=>Math.floor(n/60)+'h '+Math.round(n%60)+'m';
 group('Sleep','history-sleep.webp',[...Object.entries(state.sleepLog||{}),...well.filter(r=>r.metric==='sleep').map(r=>[r.date,r.value])].sort().reverse().map(([d,n])=>[date(d),duration(n)]));
 group('Training','history-training.webp',[...state.logs,...(state.importedWorkouts||[])].reverse().map(w=>[date(w.date),w.title||w.name||'Workout',...(w.exercises||[]).map(e=>[e.name,e.reps?e.reps+' reps':''].filter(Boolean).join(' '))]));
 const checks=state.zonePod?.checkins||{};
 group('Zone','history-zone.webp',[...new Set([...Object.keys(state.zoneLog||{}),...Object.keys(checks)])].sort().reverse().map(d=>[date(d),checks[d]?'Check-in':'Activity',...['energy','stress','focus'].filter(k=>checks[d]?.[k]!=null).map(k=>k+' '+checks[d][k])]));
 group('Steps','history-steps.webp',well.filter(r=>r.metric==='steps').reverse().map(r=>[date(r.date),r.value.toLocaleString()+' steps',nativeTrackerApps[r.source]||r.source]));
 group('Favorites','eat-cover-recipes.webp',[...(state.favoriteFoods||[]).map(f=>[f.name]),...cleanFavouriteRecipes(state.favouriteRecipes).map(i=>[recipes[i].name])]);
 group('Weight','more-profile.jpg',state.weights.slice().reverse().map(w=>[date(w.date),displayBodyWeight(w.kg)+' '+bodyWeightUnit()]));
 dlg.firstChild.onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove();doc.body.append(dlg);dlg.showModal();
}
function clearCopy(){window.ezpzStopGarden?.();localStorage.removeItem(key+':lotus');ready=false;for(const suffix of ['',':sync',':consent',':saved'])localStorage.removeItem(key+suffix)}
function syncLabel(){
 doc.querySelectorAll('[data-sync-status]').forEach(el=>el.textContent=status||'Checking saving status…');
 const saved=localStorage.getItem(key+':saved');
 doc.querySelectorAll('[data-sync-date]').forEach(el=>el.textContent=queue&&saved?'Last synced '+new Date(+saved).toLocaleString():'Saving preferences');
}
let homeTopic='',homeDay='';
// Keep speech and the visible rings on the same snapshot. No diary data is persisted here.
let homeSnapshot='';
function homeVoice(h,d){
 const {date,training,steps,used,sleep,left}=d;
 const metric=homeTrainingMetric(training,date),count=/^\d+ workouts?$/.test(metric)?parseInt(metric,10):0;
 const total=(steps||0)+used,forest=!cleanHomeBackground(state.homeBackground).photoId;
 const rest=plannedRecovery(date);
 const parts=foundationParts(h),score=foundationScore(parts),checked=cleanZoneLog(state.zoneLog)[date]===true;
 const snapshot=JSON.stringify([owner,date,metric,rest,steps,used,d.goal,sleep,d.sleepGoal,checked,h.food.totals,h.goals,h.food.missing,h.food.entries.length,score,forest,d.gentle,state.foxEnabled,foxName(),cleanFirstName(state.firstName),h.now.getHours()>=21,EzpzCoach.clock(h.now).part,EzpzCoach.windDown(h.now),EzpzCoach.dueMeal(h.now),state.calorieNoticeDay]);
 if(snapshot!==homeSnapshot){
  homeSnapshot=snapshot;homeManualDate=null;homeTopic='';activeHomeMoment=null;
 }
 const name=cleanFirstName(state.firstName);
 const person=name&&name.length<=12?', '+name:'';
 const workouts=['','One workout','Two workouts','Three workouts'][count]||metric;
 const values={workouts,steps:total.toLocaleString('en-US'),duration:sleep?sleepDuration(sleep).trim():'',person};
 const speak=(title,key,action)=>({title,line:EzpzCoach.say('home.'+key,values),action});
 let prompt;
 const hint=macroHint(h,parts),bedtime=EzpzCoach.windDown(h.now);
 const notice=calorieAwareness(h.food,h.goals,date);
 const trail=hasFox()&&foxState(d);
 const returning=EzpzCoach.daysSinceHome()>=3||activeHomeMoment?.topic==='team.welcome';
 const gentle=d.gentle===true;
 if(score===100&&left===0&&checked&&trail?.stop===4&&!EzpzCoach.bankDiscovery(d)){
  prompt={title:'All five rings!',line:EzpzCoach.say('pack.together',{fox:foxName()}),action:'progress',paw:true};
 }else if(score===100&&rest&&!d.trained){
  prompt=left!==0?{title:'100% today',line:'Rest was on the plan. You met all your Overall goals.',action:'progress'}:speak('Rest day mastered!','recovered','progress');
 }else if(score===100&&left===0&&checked){
  prompt={title:'All five rings!',line:'You showed up for every part of your day.',action:'progress'};
 }else if(score===100&&checked){
  prompt={title:'100% today',line:'All four pillars complete. Steps are separate from your Overall score.',action:'progress'};

 }else if(notice?.level>=2&&!notice.seen){
  prompt={title:notice.level===3?'Check your diary?':'Daily intake',line:notice.line,action:'diary'};
 }else if(hint&&(hint.near||hint.last||hint.incomplete)){
  prompt={title:hint.title,line:hint.line,action:'diary'};
 }else if(returning&&forest){
  activeHomeMoment={date,topic:'team.welcome'};
  prompt={title:'Welcome back',line:EzpzCoach.say('team.welcome',values),action:'planner'};
 }else if(gentle&&!bedtime&&(!EzpzCoach.offered('team.kind')||activeHomeMoment?.topic==='team.kind')){
  activeHomeMoment={date,topic:'team.kind'};
  EzpzCoach.offer('team.kind');
  prompt={title:'Here with you',line:EzpzCoach.say('team.kind'),route:'zone'};
 }else if(bedtime){
  prompt={title:'Time to unwind',line:EzpzCoach.say('home.bedtime',{time:bedtime}),action:'bedtime'};
 }else if(EzpzCoach.lastFoundation(h,d)==='eat'&&left===0&&!h.food.entries.length){
  prompt=speak(forest?'Our chef is still waiting':'A little room in your diary','diary','diary');
 }else if(!checked&&!d.checked&&count&&total&&left===0){
  prompt=speak('You’ve been busy'+person+'!',used?'busyBank':'busy','checkin');
 }else if(rest&&!d.trained){
  const dayAfter=datePlus(date,1),next=upcomingWorkouts(1,dayAfter)[0];
  prompt=!next&&forest?{title:'Recovery day',line:EzpzCoach.say(trail?'pack.break':'team.offDuty',{fox:foxName()}),paw:!!trail,action:'recovery'}:{title:'Room to breathe',line:next?EzpzCoach.say('home.restNext',{when:next.date===dayAfter?'tomorrow':planDayLabel(next.date)}):'Rest was the plan today. No workout is due.',action:'recovery'};
 }else if(sleep&&!d.short&&!total&&!count&&!checked&&!h.food.entries.length){
  const log=effectiveSleepLog(),day=new Date(h.now);
  let streak=1;
  while(streak<30){
   day.setDate(day.getDate()-1);
   const key=[day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-');
   if(!(log[key]>=d.sleepGoal))break;
   streak++;
  }
  prompt=streak>=3?speak(streak+' nights in a row','sleepRun','sleep'):null;
 }
 if(!prompt&&forest&&!gentle&&!trail?.ready&&!EzpzCoach.bankDiscovery(d)&&!bedtime){
  const meal=EzpzCoach.dueMeal(h.now);
  if(meal&&(!EzpzCoach.offered('home.mealDue')||activeHomeMoment?.topic==='home.mealDue')){
   activeHomeMoment={date,topic:'home.mealDue'};
   EzpzCoach.offer('home.mealDue');
   prompt={title:'Your meal plan',action:'meal-plan',line:EzpzCoach.say('home.mealDue',{meal})};
  }
 }
 if(!prompt&&d.trained&&left!==0&&(!EzpzCoach.offered('home.sessionThanks')||activeHomeMoment?.topic==='home.sessionThanks')){
  activeHomeMoment={topic:'home.sessionThanks',date};
  prompt=speak('Workout complete',count?'sessions':'finished','progress');
  EzpzCoach.offer('home.sessionThanks');
 }
 return {prompt,values,count,rest,hint,gentle,trail};
}
function hasFox(){
 return state.foxEnabled!==false&&!cleanHomeBackground(state.homeBackground).photoId;
}
function foxState(d){
 const stop=window.EZPZHomeEditor?.foxStop?.(d.date)||0;
 const count=(d.steps||0)+d.used;
 const need=Math.ceil(d.goal*(stop+1)/4)-count;
 const dest=['reach the river','cross the river','climb to the ledge','get home'][stop];
 return {stop,need,dest,ready:stop<4&&need<=0};
}
function foxTip(d,now=new Date()){
 if(!hasFox())return null;
 const {stop,need,dest,ready}=foxState(d),name=foxName();
 const values={fox:name,n:need.toLocaleString('en-US')+(need===1?' step':' steps'),dest,used:d.used.toLocaleString('en-US')};
 const tip=(title,key)=>[title,next=>EzpzCoach.say('pack.'+key,values,next)];
 if(stop===4)return tip(name+' made it home!','den');
 if(ready)return tip(name+' is ready!',d.used&&(d.steps||0)<Math.ceil(d.goal*(stop+1)/4)?'creditReady':'ready');
 if(now.getHours()>=21||EzpzCoach.windDown(now))return tip('A quiet trail','dusk');
 if(d.used&&!(d.steps>0))return tip('A little head start','bank');
 if(d.left===null)return tip('Your steps','missing');
 if(!stop&&!d.steps&&now.getHours()<12)return tip('Morning on the trail','start');
 return tip(need<=500?'Almost there!':'Your steps','trail'+stop);
}
// Called only after a newly earned stop. Replays never enter the message history.
function refreshFoxTip(){
 const bubble=doc.querySelector('.home-speech');
 if(!bubble||!hasFox()||state.sleepSpace?.ghost===false)return;
 const d=EzpzCoach.today(),{stop,ready}=foxState(d);
 if(!stop||bubble.hasAttribute('data-ghost-bank')||bubble.dataset.go!=='movement')return;
 const name=foxName(),first=stop===4&&!EzpzCoach.heard('forest.den');
 const topic=first?'first':stop===4?'den':'arrive'+stop;
 const title=stop===4?name+' made it home!':ready?'Another star is ready':'On the trail';
 const line=EzpzCoach.say('pack.'+topic,{fox:name});
 if(first)EzpzCoach.mark('forest.den');
 paintHomeSpeech(bubble,{route:'movement',title,line,paw:true});
}
function teamThoughts(h,d,v){
 const now=h.now,forest=!cleanHomeBackground(state.homeBackground).photoId;
 const team={},fox=hasFox(),trail=fox&&foxState(d);
 const values={...v.values,fox:foxName()};
 const add=(route,title,key,extra={})=>{
  const paw=key.startsWith('pack.');
  if(paw&&!fox)return;
  team[route]=[route,title,next=>EzpzCoach.say(key,{...values,...extra},next),false,paw];
 };
 if(!forest)return team;
 if(d.trained&&!h.food.entries.length)add('eat','From gym to kitchen','team.workMeal');
 else if(!v.hint&&h.food.entries.length)add('eat','From the chef','team.meal');
 else if(!v.hint&&fox&&!v.gentle)add('eat','Kitchen patrol','pack.chef');
 if(d.checked&&!d.short&&!v.gentle)add('sleep','A little quiet','team.quietNight');
 if(!v.gentle&&d.trained&&d.sleep>=d.sleepGoal)add('progress','Rest and strength','team.sleepTrain');
 else if(v.rest&&!d.trained)add('progress','Recovery day',fox&&EzpzCoach.clock(now).part!=='evening'?'pack.break':'team.offDuty');
 if(d.checked||v.gentle){
  let n=1;
  while(n<30&&state.zoneLog?.[datePlus(d.date,-n)]===true)n++;
  if(v.gentle)add('zone','Here with you','team.kind');
  else if(n>=3)add('zone',n===7?'A whole week':'A quiet rhythm',n===7?'team.week':'team.practice',{n});
  else if(fox&&trail.stop>0&&d.steps>0)add('zone','A moment for you','pack.walkZone');
 }
 return team;
}
function homeTips(h,d,v){
 const {date,left,sleep,training:trained,checked:zone}=d;
 const p=EzpzCoach.protein(h.food,h.goals);
 const name=cleanFirstName(state.firstName),personal=title=>title+(name?', '+name:'')+'!';
 const say=(topic,values)=>next=>EzpzCoach.say(topic,{...v.values,...values},next);
 const bank=EzpzCoach.bankDiscovery(d);
 const mealEntry=h.food.entries.length===1,tip=v.hint;
 const remaining=trained.done?Math.max(0,trained.total-trained.done):0;
 const buddy=!bank&&foxTip(d,h.now);
 const tips=[
  buddy?['movement',...buddy,false,true]:['movement',bank?'Meet Step Bank':left===0?'Step goal met':personal(left===null?'Hi':left>300?'Your steps':'Almost there'),
   say(bank?'home.bank':left===null?'home.empty':left===0?(d.used?'home.savedSteps':'home.distance'):left<=300?'home.stepsNear':'home.steps',{n:left?.toLocaleString()}),bank],
  tip?['eat',tip.title,tip.line]:['eat',p?.left?p.left+' g to your protein goal':personal('Chef’s here'),say(p?.left?(mealEntry?'home.firstMeal':'home.eatGap'):p?'home.eatMet':mealEntry?'home.firstMeal':'home.openDiary')],
  ['sleep',d.short?'How was last night?':sleep?'Last night':'Sleep',say(d.short?'home.brief':sleep?'home.night':'home.sleepEmpty')],
  ['progress',d.trained?'Nice work':v.rest?'Rest day':'Your training',say(d.trained?(v.count?'home.sessions':'home.finished'):v.rest?'home.restDay':remaining?'home.draft':'home.trainOpen',{n:remaining})],
  ['zone',zone?'Time for you':'A moment for you',say(zone?'home.pause':'home.zoneOpen')]
 ];
 const team=teamThoughts(h,d,v);
 for(let i=1;i<tips.length;i++){
  const route=tips[i][0];
  if(team[route])tips[i]=team[route];
 }
 if(homeDay!==date){homeDay=date;homeTopic=''}
 if(!homeTopic){
  // Keep a real star and Step Bank discovery actionable. Otherwise share the space.
  const other=team.zone?'zone':team.progress?'progress':d.trained&&team.eat?'eat':tip?'eat':null;
  homeTopic=bank||v.trail?.ready?'movement':other&&!v.prompt?other:
   left!==null?'movement':trained.percent===100?'progress':sleep?'sleep':h.food.entries.length?'eat':zone?'zone':'movement';
 }
 return tips;
}
let activeHomeMoment,homeManualDate;
function homeMoment(h){
 const coach=EzpzCoach,d=coach.today(),{part}=coach.clock(h.now);
 const time=coach.windDown(h.now),meal=coach.dueMeal(h.now),last=coach.lastFoundation(h,d);
 const person=cleanFirstName(state.firstName),values={person:person?', '+person:'',time,meal};
 const pillars={
  all:['All four complete','progress','View progress','home.all'],
  eat:['One pillar left','diary',state.sleepSpace?.ghost===false?'Open food diary':'Open Kitchen','home.lastEat'],
  sleep:['One pillar left',d.sleep?'sleep-plan':'sleep','Open '+(d.sleep?'Sleep Plan':'Sleep'),'home.lastSleep'+(d.sleep?'':'Missing')],
  progress:['One pillar left','train','Open workout','home.lastTrain'],
  zone:['One pillar left','checkin','Check in','home.lastZone']
 };
 const returning=coach.daysSinceHome()>=3||activeHomeMoment?.date===d.date&&activeHomeMoment.topic==='home.return';
 const moments=[
  ...(last==='all'?[pillars.all]:[]),
  ...(time?[['Bedtime is close','bedtime','Open Bedtime Mode','home.bedtime']]:[]),
  ...(last&&last!=='all'?[pillars[last]]:[]),
  ...(meal?[['One planned meal left','meal-plan','Open meal plan','home.mealDue']]:[]),
  ...(returning?[['Welcome back','planner','Open My Plan','home.return']]:[]),
  ['Your day','planner','Open My Plan','home.'+part]
 ];
 const visible=activeHomeMoment?.date===d.date?moments.find(row=>row[3]===activeHomeMoment.topic):null;
 const moment=moments.find(row=>row===visible||!coach.offered(row[3]));
 if(!moment)return null;
 const [title,action,label,topic]=moment;
 activeHomeMoment={topic,date:d.date};
 coach.offer(topic);
 return {title,action,label,line:coach.say(topic,values)};
}
function homeSpeech(tip,next=false){
 const [route,title,line,bank,paw]=tip;
 return {title,line:typeof line==='function'?line(next):line,route,bank,paw};
}
function paintHomeSpeech(bubble,{title,line,route,bank,action,label,paw}){
 bubble.toggleAttribute('data-paw',!!paw);
 bubble.toggleAttribute('data-ghost-bank',Boolean(bank));
 if(route&&!bank)bubble.dataset.go=route;else delete bubble.dataset.go;
 if(action)bubble.dataset.ghostAction=action;else delete bubble.dataset.ghostAction;
 bubble.querySelector('strong').textContent=title;
 bubble.querySelector('.home-ghost-line').textContent=line;
 const hint=bubble.querySelector('.home-ghost-action');
 hint.textContent=label||'';
 hint.hidden=!label;
}
function dailyCompanion(h){
 if(state.sleepSpace?.ghost===false)return '';
 const d=EzpzCoach.today(),v=homeVoice(h,d),tips=homeTips(h,d,v), selected=tips.find(t=>t[0]===homeTopic);
 const priority=homeManualDate===d.date?null:v.prompt||
  (selected[3]||d.left>0||homeTopic!=='movement'&&d.left!==null?null:homeMoment(h));
 const prompt=priority||homeSpeech(selected);
 // Start manual rotation after the topic actually on screen.
 if(priority)homeTopic=prompt.route||({diary:'eat','meal-plan':'eat',bedtime:'sleep','sleep-plan':'sleep',sleep:'sleep',progress:'progress',train:'progress',recovery:'progress',checkin:'zone'})[prompt.action]||homeTopic;
 EzpzCoach.noteHome(prompt.route||prompt.action);
 const template=doc.createElement('template');
 template.innerHTML='<div class="home-heading home-friend"><button type="button" data-next-tip data-ghost-next aria-label="Another thought"><img src="./brand/zone-companion.webp" alt="">'+EzpzCoach.nextMarkup()+'</button><button type="button" class="home-speech"><span aria-live="polite" aria-atomic="true"><strong></strong><span class="home-ghost-line"></span><small class="home-ghost-action" hidden></small></span><b aria-hidden="true">›</b></button><button type="button" class="home-settings" data-go="more" aria-label="More tools and settings"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M10 2h4l.5 2.6 2.3 1.3 2.5-.8 2 3.5-2 1.8v3.2l2 1.8-2 3.5-2.5-.8-2.3 1.3L14 22h-4l-.5-2.6-2.3-1.3-2.5.8-2-3.5 2-1.8v-3.2l-2-1.8 2-3.5 2.5.8 2.3-1.3Z"/><circle cx="12" cy="12" r="3.6"/></svg></button></div>';
 paintHomeSpeech(template.content.querySelector('.home-speech'),prompt);
 return template.innerHTML;
}
// Clear the displayed moment before the navigation handler renders the next page.
doc.addEventListener('click',e=>{
 if(e.target.closest('[data-tab],[data-go],[data-ghost-bank]')){
  activeHomeMoment=null;
  homeManualDate=null;
 }
},true);
doc.addEventListener('click',e=>{
 const action=e.target.closest('[data-ghost-action]')?.dataset.ghostAction;
 if(action){
  const controls={
   diary:()=>{diarySelectedDate=foodDate();openFoodDiary()},
   recovery:()=>rest151(foodDate(),true),
   'meal-plan':()=>openHomeMealDate(foodDate(),EzpzCoach.dueMeal(new Date())),
   bedtime:()=>window.EzpzSleepCompanion.open('bedtime'),
   'sleep-plan':()=>window.EzpzSleepCompanion.open('plan'),
   sleep:()=>window.EzpzSleepCompanion.open('detail'),
   checkin:()=>window.openZonePod('checkin',foodDate(),'home'),
   train:()=>doc.querySelector('.overview-actions [data-home-start]')?.click(),
   planner:()=>doc.querySelector('.overview-actions [data-go="planner"]')?.click(),
   progress:()=>{tab='progress';render()}
  };
  activeHomeMoment=null;
  controls[action]?.();
  return;
 }
 const next=e.target.closest('[data-next-tip]');
 if(!next)return;
 EzpzCoach.nextTap();
 activeHomeMoment=null;homeManualDate=foodDate();
 const h=homeOverview(),d=EzpzCoach.today(),tips=homeTips(h,d,homeVoice(h,d)),tip=tips[(tips.findIndex(t=>t[0]===homeTopic)+1)%tips.length];
 homeTopic=tip[0];
 EzpzCoach.noteHome(homeTopic);
 paintHomeSpeech(next.nextElementSibling,homeSpeech(tip,true));
});
window.EzpzEntry={key,ghostName,trailFriend(day){
 if(!hasFox()||state.sleepSpace?.ghost===false||day!==foodDate())return null;
 const stop=window.EZPZHomeEditor?.foxStop?.(day)||0;
 return stop?{name:foxName(),stop}:null;
},refreshFoxTip,dailyCompanion,editPlan:()=>setup(true),start,leave,settingsRows,settingsPage,clearCopy,ask,message,get ready(){return ready},get canSave(){return ready||submitting||step===3},get owner(){return owner},
 changed(){if(ready&&queue){notify(navigator.onLine?'Saving changes…':'Saved on this device. Waiting for internet.');queue.schedule()}},flush(){if(ready)return queue?.flush()}};
addEventListener('online',()=>window.EzpzEntry.flush());
addEventListener('pageshow',e=>{if(e.persisted)window.EzpzEntry.flush()});
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)window.EzpzEntry.flush()});
})();
