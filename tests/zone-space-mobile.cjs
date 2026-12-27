const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.html')?'text/html':f.endsWith('.wav')?'audio/wav':'image/jpeg'});res.end(e?'':b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();try{for(const width of [320,390,430]){
const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,timezoneId:'America/New_York',reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));let accept=true;page.on('dialog',d=>accept?d.accept():d.dismiss());
await page.goto('http://127.0.0.1:'+server.address().port+'/fitness.html');await page.evaluate(()=>{state.profile={goal:'maintain',level:'Beginner',equipment:'home',days:3,age:35,weight:80,height:180,sex:'male'};state.zoneLog={};state.zoneSpace={feelings:{},entries:[]};for(const n of [1,2,3,5,6])state.zoneLog[datePlus(foodDate(),-n)]=true;save();tab='zone';render()});
const picker=page.locator('.pillar-picker[data-pillar=zone]'),track=picker.locator('.pillar-picker-track');
const tool=page.locator('#zone-pod-tool[open]'), activity=page.locator('#zone-activity-dialog[open]');
const reloadZone=async()=>{await page.reload();await page.locator('[data-tab="zone"]').click();await picker.waitFor()};
const openTool=async(group,card)=>{
 if(await picker.getByRole('button',{name:'Explore Zone',exact:true}).isVisible()){
  await picker.getByRole('button',{name:'Explore Zone',exact:true}).click();
  await track.getByRole('button',{name:new RegExp('^'+group)}).click();
 }else{
  await picker.getByRole('button',{name:group,exact:true}).click();
 }
 await track.getByRole('button',{name:card}).click();
};
const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow '+width);
assert(await picker.getByRole('heading',{name:'Take a moment'}).isVisible());
assert.equal(await page.locator('.zone-dashboard').isVisible(),false);
await fits();
if(width===390){fs.mkdirSync(path.join(root,'test-results'),{recursive:true});await picker.screenshot({path:path.join(root,'test-results/zone-space-page.jpg')})}

const j=page.locator('#zoneJourney[open]');
const act=k=>j.locator('[data-z="'+k+'"]').click();
const openCheckIn=()=>page.evaluate(()=>window.openZonePod('checkin'));
const lookoutShot=async id=>{
 assert(await j.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await j.locator('main').evaluate(async el=>{
 const bg=getComputedStyle(el,'::before').backgroundImage;
 const img=new Image();img.src=bg.match(/url\("([^"]+)"\)/)[1];
 await img.decode();
 if(img.naturalWidth<500)throw Error('Lookout artwork missing');
});
 if(width===390){await page.waitForTimeout(250);await page.screenshot({path:'test-results/home-appearance-lookout192-'+id+'.jpg'})}
};
await page.evaluate(()=>{state.sleepSpace={...state.sleepSpace,ghost:true}});
await openCheckIn();assert.match(await j.locator('header strong').innerText(),/Lookout$/);
assert.match(await j.locator('.phase').textContent(),/Zone in/);await lookoutShot('1');
assert.equal(await j.locator('.steps .on').count(),1);
const first=await j.locator('h2').innerText();
await act('another');assert.notEqual(await j.locator('h2').innerText(),first);
await act('answer');await j.locator('textarea').fill('<b>Something good</b>');
await page.evaluate(()=>{window.zoneOldSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')}});
await act('saveNote');assert.match(await j.locator('.error').innerText(),/Could not save/);
await page.evaluate(()=>Storage.prototype.setItem=window.zoneOldSet);
await act('saveNote');await act('next');
await reloadZone();await openCheckIn();assert.match(await j.locator('.phase').textContent(),/Zone out/);await lookoutShot('2');
assert.equal(await j.locator('.steps .on').count(),2);
await act('answer');await j.locator('textarea').fill('My second thought');await act('saveNote');
await act('back');await act('next');await act('next');await lookoutShot('3');await act('next');await lookoutShot('4');
assert.equal(await page.evaluate(()=>state.zoneLog[foodDate()]),true);
await act('exit');await page.evaluate(()=>openZonePod('journal'));
assert.equal(await j.locator('#entries button').count(),1);
await act('new:guided');assert.equal(await j.locator('#entries button').count(),1);
await act('filter');assert.deepEqual(await page.locator('.zChoice button').allTextContents(),['All','Notes','Reflections','Gratitude','Cancel']);
assert.equal(await page.locator('.journal-filter [aria-pressed=true]').count(),1);
if(width===390)await page.screenshot({path:'test-results/home-appearance-journal-filter.jpg'});
await page.locator('.journal-filter [data-z="1"] img').click();
await act('filter');
assert.equal(await page.locator('.journal-filter [aria-pressed=true]').textContent(),'Notes');
await page.locator('.zChoice [data-z="0"]').click();
await act('read:0');assert.equal(await j.locator('textarea').first().inputValue(),'<b>Something good</b>');
await j.locator('textarea').first().fill('Edited');await act('saveNote');
await act('read:0');assert.equal(await j.locator('textarea').first().inputValue(),'Edited');
await act('deleteNote');await page.locator('.zChoice [data-z="0"]').click();
assert.equal(await j.locator('#entries button').count(),0);
assert.equal(await page.evaluate(()=>state.zoneLog[foodDate()]),true);
await act('back');await reloadZone();
// Isolate breathing from the completed reflection above. No breathing
// activity may fill the ring independently of a guided reflection.
await page.evaluate(()=>{const day=foodDate();delete state.zonePod.journeys[day];saveZone(day,false)});
assert.equal(await page.evaluate(()=>zonePercent(foodDate())),0);
await page.clock.install();
await openTool('Breathe',/Box Breathing/);
await activity.waitFor();
await activity.locator('[data-breath-method-menu]').click();
assert.deepEqual(await page.locator('[data-breath-method]').evaluateAll(buttons=>buttons.map(button=>button.dataset.breathMethod)),['slow','box','fourSevenEight','sigh','custom']);
assert(await page.locator('#zone-method-list').getByText('Wind down after a stressful day').isVisible());
await page.locator('[data-breath-method-close]').click();
await page.locator('#zone-method-list').waitFor({state:'detached'});
await page.locator('[data-breath-method-menu]').click();
await page.locator('#zone-method-list summary').click();
assert.equal(await page.locator('#zone-method-list a').last().getAttribute('href'),'https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/');
await page.evaluate(()=>{
 window.zonePlayed=[];
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(when,offset,duration){
  zonePlayed.push({seconds:this.buffer.duration,offset,duration});
  return start.call(this,when,offset,duration);
 };
});

await page.locator('[data-breath-method=sigh]').click();
await page.locator('#zone-method-list').waitFor({state:'detached'});
assert.equal(await page.locator('[data-breath-time]').innerText(),'0:00');
assert(await activity.getByRole('radio',{name:'Voice',exact:true}).isChecked());
assert(await page.locator('[data-breath-method-menu]').getByText('Take a mood break').isVisible());
const sound=activity.getByRole('radio',{name:'Breath sounds'});
const silent=activity.getByRole('radio',{name:'Silent'});
await sound.check();
assert.equal(await page.locator('[data-breath-time]').innerText(),'5:00');
assert.equal(await page.evaluate(()=>zonePlayed.length),0);
await page.locator('[data-breath-start]').click();
await page.clock.runFor(2300);
assert.equal(await page.locator('[data-breath-phase]').innerText(),'Second inhale');
await page.waitForFunction(()=>zonePlayed.length>=2);
assert.deepEqual(await page.evaluate(()=>zonePlayed.map(cue=>cue.seconds)),[2,1]);
await page.clock.runFor(1000);
assert.equal(await page.locator('[data-breath-phase]').innerText(),'Breathe out');
assert.deepEqual(await page.evaluate(()=>zonePlayed.map(cue=>cue.seconds)),[2,1,6]);
await silent.check();
await page.locator('[data-breath-start]').click();
await page.locator('[data-breath-method-menu]').click();
await page.locator('[data-breath-method=custom]').click();
await page.locator('[data-custom-breath="0"]').fill('2');
await page.locator('[data-custom-breath="1"]').fill('1');
await page.locator('[data-custom-breath="2"]').fill('2');
// Force a missing recording to verify the custom breath audio fallback.
await page.evaluate(()=>{HTMLMediaElement.prototype.play=()=>Promise.reject(Error('test audio unavailable'))});
await sound.check();
await page.locator('[data-breath-preview]').click();
await page.waitForFunction(()=>zonePlayed.length===4);
await page.clock.runFor(2300);
assert.equal(await page.locator('[data-breath-phase]').innerText(),'Hold');
assert.equal(await page.evaluate(()=>zonePlayed.length),4);
await page.clock.runFor(2900);
assert.deepEqual(await page.evaluate(()=>zonePlayed.slice(3).map(cue=>cue.seconds)),[2,2]);
await silent.check();
assert.equal(await page.locator('[data-breath-time]').innerText(),'1:00');
assert.equal(await page.locator('[data-breath-finish]').isVisible(),false);
await page.locator('[data-breath-method-menu]').click();
await page.locator('[data-breath-method=slow]').click();
await page.locator('[data-breath-start]').click();await page.clock.runFor(1200);assert.equal(await page.locator('[data-breath-phase]').innerText(),'Breathe in');if(width===390)await page.screenshot({path:path.join(root,'test-results/zone-space-breathe-active.jpg')});await page.clock.runFor(4200);assert.equal(await page.locator('[data-breath-phase]').innerText(),'Breathe out');await page.locator('[data-breath-start]').click();const paused=await page.locator('[data-breath-time]').innerText();await page.clock.fastForward(10000);assert.equal(await page.locator('[data-breath-time]').innerText(),paused);await page.locator('[data-breath-start]').click();await page.clock.runFor(56000);assert(await page.locator('[data-breath-finish]').isVisible());assert.equal(await page.evaluate(()=>state.zoneLog[foodDate()]),undefined);await page.evaluate(()=>{state.sleepSpace={...state.sleepSpace,ghost:false}});await page.locator('[data-breath-finish]').click();
await j.locator('.question').waitFor();
assert.equal(await j.locator('header strong').innerText(),'The Lookout');
assert(await j.locator('.question').evaluate(el=>el.style.getPropertyValue('--lookout').includes('quiet-')));
await lookoutShot('off');
assert.equal(await page.evaluate(()=>zonePercent(foodDate())),0);
assert.equal(await page.evaluate(()=>state.zoneLog[foodDate()]),undefined);
await act('back');await fits();
assert.deepEqual(errors,[]);await context.close();console.log('PASS Zone check-in persistence and quota rollback, journal safety and deletion, history, and breath timing '+width)
}}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
