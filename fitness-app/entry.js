// Runs only in the packaged Android client. Boot into an inert, empty workspace
// until the matching identity is selected. Never claim the shared pilot record.
(()=>{
'use strict';
if(!window.Capacitor?.isNativePlatform?.())return;
const activeKey='ezpz.active', owner=localStorage.getItem(activeKey);
const key='ezpz.android.'+(owner||'locked');
const doc=document,html=doc.documentElement;
html.classList.add('account-locked');
let submitting=false,client,identity,queue,ready=false,screen,step=0,status='',connecting=false;
const logo='<img class="intro-logo" src="./brand/ezpz-c1-lockup.png" alt="EZPZ Fitness">';
const mascot='<img class="intro-ghost" src="./brand/zone-companion.webp" alt="">';
function show(content){
 if(!screen){
  screen=doc.createElement('dialog');screen.id='account-entry';
  screen.addEventListener('cancel',e=>{e.preventDefault();if(step>0&&step<3)move(step-1)});
  doc.body.append(screen);
 }
 screen.innerHTML='<section>'+logo+content+'</section>';
 if(!screen.open)screen.showModal();
 screen.scrollTop=0;
}
function message(text){
 const out=doc.getElementById('login-message');if(out)out.textContent=text;
}
function welcome(note=''){
 const pillars=['eat-clear.svg','sleep-clean.png','train-clean.png','zone-wave.svg'];
 show('<div class="welcome-art"><small>WELCOME TO EZPZ</small><div class="accents"></div><h1>The work is yours.<br>The simplicity is<br>ours.</h1>'+mascot+'</div>'+
 '<div class="intro-pillars">'+['Eat','Sleep','Progress','Zone'].map((x,i)=>'<div><img alt="" src="./brand/pillar-'+pillars[i]+'">'+x+'</div>').join('')+'</div>'+
 '<button class="google-start" data-account="signin"><span aria-hidden="true">G</span> Continue with Google</button>'+
 '<strong>Free throughout closed testing.</strong><p>No payment details required.</p><p id="login-message" role="status"></p>'+
 '<p>Already a member? Use the same Google account.</p><a href="./fitness-privacy.html">Privacy policy</a>');
 message(note);
}
function notify(text){
 status=text;
 doc.querySelectorAll('[data-sync-status]').forEach(el=>el.textContent=text);
 let warn=doc.getElementById('sync-warning');
 if(!warn){warn=doc.createElement('div');warn.id='sync-warning';warn.role='status';doc.body.append(warn)}
 warn.hidden=!/paused|Couldn/.test(text);warn.textContent=text;
}
function finish(){
 ready=true;step=0;html.classList.remove('account-locked');
 html.classList.toggle('no-companion',state.sleepSpace?.ghost===false);
 screen?.close();screen?.remove();screen=null;
 tab='home';render();window.scrollTo(0,0);
 queue?.schedule();
}
function companion(){
 step=3;
 show('<img class="meet-art" src="./brand/meet.webp" alt="Your companion in Eat, Sleep, Progress and Zone">'+
 '<h1>Meet your companion</h1><strong>One companion. Four ways to support you.</strong>'+
 '<p>I’ll share tips and cheer you on as you eat, sleep, train and unwind.</p>'+
 '<label>What should we call your companion? <small>Optional</small><input id="nickname" maxlength="32" placeholder="Enter a name"></label>'+
 '<button id="with">Continue with companion →</button><button id="without">Continue without companion</button><p>You can change this anytime in More.</p>');
 const input=screen.querySelector('input');input.value=state.companionName||'';
 for(const id of ['with','without'])screen.querySelector('#'+id).onclick=()=>{
  state.companionName=cleanFirstName(input.value)||'EZPZ';
  state.sleepSpace={...state.sleepSpace,ghost:id==='with'};
  state.companionChosen=true;if(save())finish();
 };
}
function move(n){
 step=n;
 const form=screen.querySelector('form');
 form.querySelectorAll('fieldset').forEach((el,i)=>el.hidden=i!==n);
 screen.querySelector('#steps').textContent=(n+1)+' of 3';
 screen.querySelector('progress').value=n+1;
 screen.querySelector('#previous').hidden=!n;
 screen.querySelector('#advance').textContent=n===2?'Create my plan →':'Continue →';
 screen.dataset.step=n;screen.scrollTop=0;
}
function setup(){
 tab='home';render();
 const original=doc.querySelector('#setup');
 const fields=[['setup-first-name','body-units'],['setup-goal','setup-level','setup-equipment','setup-days'],['setup-age','setup-weight','setup-height','setup-sex']];
 show('<button id="previous" aria-label="Back">←</button>'+mascot+'<progress max="3"></progress><small id="steps"></small><form novalidate></form>');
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
 screen.querySelector('#previous').onclick=()=>move(step-1);
 form.onsubmit=e=>{
  e.preventDefault();
  for(const el of form.querySelectorAll('fieldset:not([hidden]) :is(input,select)'))if(!el.reportValidity())return;
  if(step<2)return move(step+1);
  state.units=get('body-units').value;
  const source=doc.querySelector('#setup');
  for(const id of fields.flat())source.querySelector('#'+id).value=get(id).value;
  submitting=true;
  try{source.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))}finally{submitting=false}
  if(state.profile)companion();
 };
 move(0);
}
function leave(){
 ready=false;html.classList.add('account-locked');
 localStorage.removeItem(activeKey);location.reload();
}
async function start(connection,u){
 if(connecting||ready)return;
 client=connection;
 if(!client)return welcome('Unable to connect. Reopen EZPZ to retry.');
 if(!u)return welcome();
 if(u.id!==owner){localStorage.setItem(activeKey,u.id);location.reload();return}
 identity=u.id;connecting=true;
 try{
  const enabled=localStorage.getItem(key+':consent');
  if(!enabled){
   show('<h1>Save your progress</h1><p>EZPZ can save your profile, personal photos, workouts, food, sleep, journals and cycle entries to your private account on Supabase so you can recover them on another phone.</p><p>Device connections and Health Connect imports stay on this phone. You can change this in More.</p><button id="allow">Enable automatic saving</button><button id="local">Keep on this phone only</button>');
   for(const choice of ['allow','local'])screen.querySelector('#'+choice).onclick=()=>{
    localStorage.setItem(key+':consent',choice);location.reload();
   };
   return;
  }
  if(enabled==='allow'){
   queue=EzpzSync.create({id:identity,key,client,active:()=>localStorage.getItem(activeKey)===identity,
    notify,replace:data=>{
     if(ready)throw {code:'40001'};
     const clean=restoredState(data);delete clean.accountBackup;
     localStorage.setItem(key,JSON.stringify(clean));state=clean;
    }});
   show('<h1>Checking your progress…</h1>');
   if(!localStorage.getItem(key))await queue.recover();
   else if(state.profile)await queue.flush();
  }else notify('Saved on this device only');
  if(!state.profile)setup();else if(!state.companionChosen)companion();else finish();
 }catch{
  show('<h1>Couldn’t load your progress</h1><p>Connect to the internet to try again. Your cloud records haven’t been replaced.</p><button onclick="location.reload()">Try again</button><button data-account="signout">Sign out</button>');
 }finally{connecting=false}
}
function panel(box){
 box.innerHTML='<div class="entry-status"><strong data-sync-status></strong><button id="change-save"></button><button id="rename-ghost"></button></div>';
 box.querySelector('strong').textContent=status;
 const button=box.querySelector('#change-save');
 button.textContent=queue?'Turn off cloud saving':'Set up cloud saving';
 button.onclick=()=>{
  if(queue&&!confirm('Stop automatic saving? Existing cloud records will remain.'))return;
  if(queue)localStorage.setItem(key+':consent','local');else localStorage.removeItem(key+':consent');
  location.reload();
 };
 const ghost=box.querySelector('#rename-ghost');ghost.textContent='Companion · '+(state.sleepSpace?.ghost===false?'Off':state.companionName||'EZPZ');
 ghost.onclick=companion;
}
window.EzpzEntry={key,start,leave,panel,message,get ready(){return ready},get canSave(){return ready||submitting||step===3},get owner(){return owner},
 changed(){if(ready&&queue){notify(navigator.onLine?'Saving changes…':'Saved on this device. Waiting for internet.');queue.schedule()}},flush(){if(ready)return queue?.flush()}};
addEventListener('online',()=>window.EzpzEntry.flush());
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)window.EzpzEntry.flush()});
})();
