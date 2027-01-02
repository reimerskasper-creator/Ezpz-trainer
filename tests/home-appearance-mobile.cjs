const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-results');fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.svg')?'image/svg+xml':'image/jpeg'});res.end(e?'':b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();try{for(const width of [320,390,430]){
 const context=await browser.newContext({viewport:{width,height:900},timezoneId:'America/New_York',isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[];page.setDefaultTimeout(6500);page.on('pageerror',e=>{console.error(e.stack?.slice(0,500));errors.push(e.message)});page.on('dialog',d=>d.dismiss());
 await page.addInitScript(()=>{if(!localStorage.getItem('ezpz-fitness-pilot-1'))localStorage.setItem('ezpz-fitness-pilot-1',JSON.stringify({profile:{goal:'maintain',level:'Beginner',equipment:'gym',days:3,age:35,weight:80,height:180,sex:'male'},logs:[],weights:[],foodLog:[],sleepLog:{},zoneLog:{},workoutLayoutVersion:2}))});
 await page.goto('http://127.0.0.1:'+server.address().port+'/fitness.html');{
 const initial=await page.evaluate(()=>localStorage.getItem(KEY));
 const before=await page.evaluate(()=>JSON.stringify(state));
 const click=s=>page.locator(s).click(),swap='[data-swap-home]';
 const snap=()=>page.evaluate(()=>[cleanHomeBackground(state.homeBackground),cleanHomeAppearance(state.homeAppearance),state.homeRingStyle]);
 const coords=()=>page.evaluate(()=>['[data-swap-home]','[data-home-panel=overview]','.home-settings','.overview-foundations'].map(s=>{const n=document.querySelector(s);if(!n)return null;const {x,y,width,height}=n.getBoundingClientRect();return [x,y,width,height]}));
 console.log(width,await coords());
 await click(swap);await page.screenshot({path:path.join(out,'my-space-'+width+'.png')});
 await click('.space-stay');assert.equal(await page.evaluate(()=>JSON.stringify(state)),before);
 const forest=await snap();
 await click(swap);const chooser=page.waitForEvent('filechooser');await click('.space-choose');await (await chooser).setFiles(path.join(root,'home-images','consistency.jpg'));
 await click('.personal-photo-dialog [data-photo-apply]');
 await click('[data-background-save]');await page.locator('[data-home-dim]').fill('0.4');
 await click('[data-editor-tab=rings]');await click('[data-ring-mode=individual]');await page.locator('[data-ring-id=overall]').focus();await page.keyboard.press('ArrowLeft');
 await click('[data-home-arrange-done]');
 const personal=await snap();assert(personal[0].photoId);assert.equal(personal[1].dim,.4);assert(personal[1].rings.overall.x<50);
 await click(swap);await page.waitForSelector('[aria-label="Switch to My Space"]');await page.evaluate(()=>save());await page.reload();
 assert.deepEqual((await snap()).slice(0,2),forest.slice(0,2));
 await click(swap);await page.waitForSelector('[aria-label="Switch to Forest"]');await page.reload();
 assert.deepEqual(await snap(),personal);assert.equal(await page.locator('.home-workout-actions [data-enter-gym]').count(),0);
 await page.locator('[data-overall=open]').first().evaluate(b=>b.click());await page.locator('#overall-info .rows202 [data-team="2"]').evaluate(b=>b.click());await page.locator('#gym191').waitFor();await page.evaluate(()=>window.ezpzAndroidBack());assert(await page.evaluate(()=>!!personalPhoto(state.homeBackground.photoId)));
 assert.deepEqual(errors,[]);console.log('PASS My Space swap',width);
 await page.evaluate(raw=>localStorage.setItem(KEY,raw),initial);
 await page.reload();
 }
 const before=await page.evaluate(()=>JSON.stringify(state));
 assert.equal(await page.locator('.ring-canvas [data-ring-id]').count(),6);assert.equal(await page.locator('.home-week-card [data-home-background]').count(),0);assert.equal(await page.locator('.home-week-card .home-tracker-note').count(),0);assert(!(await page.locator('.home-week-card').innerText()).includes('How scores work'));
 const bounds=async()=>{assert(await page.locator('.ring-canvas').evaluate(f=>{const a=(f.closest('.home-week-card')||f).getBoundingClientRect();return [...f.querySelectorAll('[data-ring-id]')].every(n=>{const b=n.getBoundingClientRect();return b.left>=a.left-1&&b.top>=a.top-1&&b.right<=a.right+1&&b.bottom<=a.bottom+1})}),'All rings stay inside the frame');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow')};await bounds();
 const grove=page.locator('.home-grove');
 const claimState=()=>page.evaluate(()=>JSON.stringify([state,localStorage.getItem(KEY+'.living-forest')]));
 const holdRing=async id=>{
  const ring=page.locator('[data-ring-id="'+id+'"] .habit-ring');
  await ring.scrollIntoViewIfNeeded();
  const b=await ring.boundingBox(),session=await context.newCDPSession(page);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
  await page.waitForTimeout(640);
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach();
  await grove.locator('[data-replay="'+id+'"]').waitFor({timeout:2400});
  assert.equal(await page.evaluate(()=>tab),'home');
  assert.equal(await page.locator('#overall-info[open]').count(),0);
 };
 await grove.waitFor({state:'visible'});
 await grove.evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(im=>im.decode())));
 await page.screenshot({path:path.join(out,'home-appearance-forest-'+width+'.jpg'),quality:94});
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await grove.locator('.grove-sleep').evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.evaluate(()=>{window.preFox=state});
 // Use yesterday's surplus before the first tracker sample. No synthetic walking record.
 await page.evaluate(()=>{
  const date=foodDate(),prior=datePlus(date,-1);
  state={...window.preFox,wellnessSettings:{stepGoal:10000,stepBank:{rules:{[prior]:{enabled:true,goal:10000}},transfers:{[date]:2500}}},
   wellnessRecords:[{metric:'steps',date:prior,source:'manual',externalId:'steps-'+prior,unit:'count',value:14000,updatedAt:prior+'T01:00:00Z'}]};render();
 });
 assert.equal(await page.evaluate(()=>stepCompletion()),25);
 assert.equal(await page.evaluate(()=>!!selectedWellnessRecord('steps',foodDate())),false);
 await grove.locator('.star-fox').click();
 await grove.locator('.spirit-trail[data-stop="1"]').waitFor();
 for(const enabled of [false,true]){
  await page.evaluate(enabled=>{state.wellnessSettings.stepBank.rules[foodDate()]={enabled,goal:10000};render()},enabled);
  assert.equal(await grove.locator('.star-fox').count(),0);
  assert.equal(await grove.locator('.spirit-trail').getAttribute('data-stop'),'1');
 }
 await page.evaluate(()=>{state.foxEnabled=false;render()});
 assert.equal(await grove.locator('.spirit-trail').count(),0);
 for(const [value,earned] of [[2499,1],[2500,1],[4999,1],[5000,2],[7499,2],[7500,3],[9999,3],[10000,4]]){
  await page.evaluate(value=>{
   const day=foodDate();
   state={...window.preFox,wellnessSettings:{stepGoal:10000},wellnessRecords:[{metric:'steps',date:day,source:'manual',externalId:'steps-'+day,unit:'count',value,updatedAt:day+'T01:00:00Z'}]};render();
  },value);
  const fox=grove.locator('.spirit-trail'),star=grove.locator('.star-fox');
  if(+await fox.getAttribute('data-stop')<earned)await star.click();
  await grove.locator('.spirit-trail[data-stop="'+earned+'"]').waitFor({timeout:3500});
  assert.equal(await star.count(),0);
 }
 const claimedSteps=await claimState();
 await holdRing('steps');
 for(let i=0;i<4;i++){
  assert.equal(await grove.locator('.trail-fox').count(),1);
  assert.equal(await grove.locator('.spirit-trail').getAttribute('data-stop'),String(i));
  await grove.locator('[data-replay=steps]').click();
  await grove.locator('.spirit-trail[data-stop="'+(i+1)+'"]').waitFor();
  assert.equal(await claimState(),claimedSteps);
 }
 await holdRing('steps');
 await page.evaluate(()=>render());
 assert.equal(await grove.locator('.spirit-trail').getAttribute('data-stop'),'4');
 assert.equal(await grove.locator('.moment-star').count(),0);
 await page.evaluate(()=>{state=window.preFox;delete window.preFox;render()});
 await page.emulateMedia({reducedMotion:'no-preference'});
 if(width===390){
  const result=await page.evaluate(async()=>{
   const original=state,day=foodDate(),poses=[];
   const read=()=>[...document.querySelectorAll('.grove-actor')].map(i=>i.dataset.pose).join('/');
   try{
    state={...original,workoutSchedule:{[day]:'rest'},homeAppearance:cleanHomeAppearance({greeting:false})};
    render();poses.push(read());
    state.homeAppearance=cleanHomeAppearance({ringArea:'photo',rings:{overall:{x:50,y:9,size:1}}});
    state.zoneLog={[day]:true};render();poses.push(read());
    if(document.querySelector('.overall-ring').getBoundingClientRect().top<document.querySelector('.home-overview-heading').getBoundingClientRect().bottom)throw Error('Overall overlaps heading');
    state.homeAppearance=cleanHomeAppearance({greeting:false});
    state.logs=[{date:new Date(Date.now()-500).toISOString(),workoutId:'forest-test',title:'Walk',completionOnly:true,exercises:[]}];render();poses.push(read());
    state.logs=[];render();poses.push(read());
    const snapshots=[];
    for(const value of [2500,5000,10000]){
     state.wellnessSettings={stepGoal:10000};
     state.wellnessRecords=[{metric:'steps',date:day,source:'manual',externalId:'steps-'+day,unit:'count',value,updatedAt:day+'T01:00:00Z'}];
     render();
     snapshots.push([...document.querySelectorAll('.home-grove > i')].map(f=>[f.style.left,f.style.bottom]));
    }
    if(snapshots.map(rows=>rows.length).join('/')!=='20/32/64')throw Error('Firefly counts '+snapshots.map(rows=>rows.length));
    if(JSON.stringify(snapshots[0])!==JSON.stringify(snapshots[2].slice(0,20)))throw Error('Fireflies moved between stages');
    state.wellnessRecords=original.wellnessRecords;state.wellnessSettings=original.wellnessSettings;
    const samples=[];
    for(const photo of ['photo-control',null]){
     state.homeBackground={photoId:photo};
     const times=[];
     for(let i=0;i<8;i++){
      const t=performance.now();render();document.querySelector('.foundation-map').getBoundingClientRect();
      if(i)times.push(performance.now()-t);
     }
     const imgs=[...document.querySelectorAll('.home-grove img,body:has(.home-grove) #forest-viewport img')];
     await Promise.all(imgs.map(im=>im.decode()));
     samples.push({mode:photo?'no forest':'forest',medianLayoutMs:times.sort((a,b)=>a-b)[3],decodedRGBA:imgs.reduce((n,im)=>n+im.naturalWidth*im.naturalHeight*4,0)});
    }
    return {poses,samples};
   }finally{state=original;render()}
  });
  console.log('Forest verification',JSON.stringify(result));
  assert.deepEqual(result.poses.map(p=>p.split('/').slice(2).join('/')),['rest/before','rest/after','complete/after','rest/after']);
 }

 // Isolate a day of unlocks without writing any simulated readings to the user store.
 if(width===390){
  const recovery=await page.evaluate(()=>{
   const original=state,date=foodDate(),past=datePlus(date,-1),next=datePlus(date,1);
   try{
    state={...original,logs:[],workoutSchedule:{[date]:'rest',[past]:'rest',[next]:'rest'},extraWorkouts:{},recoveryHistory:{},sleepLog:{[date]:499},sleepGoal:480,zoneLog:{[date]:true},includeStepsInOverall:false};
    const h={goals:{calories:2000,protein:128,carbs:228,fat:64},food:{totals:[2000,128,228,64]}};
    const train=()=>weeklyFoundationData(h).find(d=>d.today).train;
    const result=[foundationCompletion(h),train(),dailyTrainingSummary().logged,plannedRecovery(next)];
    const before=state;state={...state,workoutSchedule:{}};preservePlanRecovery(before);
    result.push(foundationCompletion(h),plannedRecovery(past));
    state.workoutSchedule={[date]:'rest'};
    state.logs=[{date:new Date().toISOString(),workoutId:'forest-test',title:'Walk',completionOnly:true,exercises:[]}];
    return [...result,train(),dailyTrainingSummary().logged];
   }finally{state=original}
  });
  assert.deepEqual(recovery,[100,{percent:100,logged:false,rest:true},0,false,75,true,{percent:100,logged:true},1]);
  await page.evaluate(()=>{
   window.beforeForest=state;const date=foodDate();
   state={...state,workoutSchedule:{[date]:'rest'},sleepLog:{[date]:499},sleepGoal:480,zoneLog:{[date]:true}};
   window.baseMacros=macroCompletion;macroCompletion=()=>76;render();
  });
  const star=id=>page.locator('[data-activate='+id+']');
  const readyShot=async name=>{await grove.evaluate(g=>Promise.all([...g.querySelectorAll('img')].map(i=>i.decode())));await page.screenshot({path:path.join(out,'home-appearance-'+name+'.jpg')})};
  await readyShot('ready');
  const stateBefore=await page.evaluate(()=>JSON.stringify(state));
  for(const id of ['sleep','train','eat','zone']){
   await star(id).click();
   assert.equal(await star(id).count(),0);
   assert.equal(await page.evaluate(()=>tab),'home');
  }
  assert.equal(await page.evaluate(()=>JSON.stringify(state)),stateBefore);
  await page.waitForTimeout(2650);
  await readyShot('rest');
  const restClaims=await claimState();
  async function replayFrames(id,expected){
   const actor=grove.locator('.grove-'+id);
   await actor.evaluate(img=>{
    window.framesSeen=[];
    window.watchPose=new MutationObserver(()=>{
     if(img.naturalWidth||img.src)window.framesSeen.push(img.src.split('/').pop().split('.')[0]);
    });
    window.watchPose.observe(img,{attributes:true,attributeFilter:['src']});
   });
   await grove.locator('[data-replay="'+id+'"]').click();
   const playing=grove.locator('.grove-'+id+'.playing');
   await playing.waitFor({state:'attached'});
   if(id==='zone'||id==='eat')await readyShot('replay-'+id);
   assert.equal(await grove.locator('.moment-caption').count(),0);
   assert.equal(await grove.locator('[data-replay="'+id+'"]').count(),0);
   await playing.waitFor({state:'detached'});
   const seen=await page.evaluate(()=>{window.watchPose.disconnect();return [...new Set(window.framesSeen)]});
   assert.deepEqual(seen,expected);
  }
  for(const id of ['sleep','zone','train']){
   await holdRing(id);
   if(id==='train')await readyShot('replay');
   await replayFrames(id,{
    sleep:['moment-6','sleep-missing','sleep-rest','sleep-low','sleep-yawn','moment-7','sleep-complete'],
    train:['moment-0','moment-1','train-rest'],zone:['zone-before','moment-8','zone-after']
   }[id]);
   assert.equal(await claimState(),restClaims);
  }
  assert.equal(await grove.locator('.moment-star').count(),0);
  await page.evaluate(()=>{state.logs=[{date:new Date(Date.now()-500).toISOString(),workoutId:'forest-test',title:'Walk',completionOnly:true,exercises:[]}];render()});
  assert.equal(await grove.locator('.moment-star').count(),1);
  await star('train').click();
  await page.waitForTimeout(2600);
  await page.evaluate(()=>{window.baseOverall=foundationCompletion;foundationCompletion=()=>100;render()});
  await page.waitForSelector('.forest-trophy:not(.gathering)');
  await readyShot('finale');
  await page.evaluate(()=>render());
  assert.equal(await grove.locator('.moment-star').count(),0);
  assert.equal(await page.locator('.forest-trophy:not(.gathering)').count(),1);
  const finaleClaims=await claimState();
  await holdRing('overall');
  await grove.locator('[data-replay=overall]').click();
  await page.waitForSelector('.forest-trophy.gathering');
  await page.waitForSelector('.home-grove:not(.grove-celebrate)');
  assert.equal(await claimState(),finaleClaims);
  await holdRing('overall');
  await page.evaluate(()=>render());
  assert.equal(await grove.locator('.moment-star').count(),0);
  console.log('PASS touch replay, original unlocks, four fox stops, rest and finale isolation');
  await page.evaluate(()=>{macroCompletion=()=>100;render()});
  await star('eat').click();
  assert.equal(await grove.locator('.moment-caption').count(),0);
  await page.waitForTimeout(2700);
  const fullClaims=await claimState();
  await holdRing('eat');
  const chefStar=grove.locator('[data-replay=eat]');
  const chefPose=()=>grove.locator('.grove-eat').evaluate(img=>img.src.split('/').pop());
  assert.equal(await chefPose(),'eat-empty.webp');
  assert.equal(await chefStar.count(),1);
  await replayFrames('eat',['moment-3','moment-4','eat-chop','eat-cook','moment-5','eat-complete']);
  assert.equal(await chefPose(),'eat-complete.webp');
  assert.equal(await claimState(),fullClaims);
  assert.equal(await chefStar.count(),0);
  await holdRing('eat');
  assert.equal(await chefPose(),'eat-empty.webp');
  await holdRing('train');
  assert.equal(await chefPose(),'eat-complete.webp');
  assert.equal(await chefStar.count(),0);
  await replayFrames('train',['train-ready','moment-2','train-complete']);
  assert.equal(await claimState(),fullClaims);
  console.log('PASS full replay poses for all ghosts');
  // Simulate two saves away from Home. No intermediate render can clear a claim.
  await page.evaluate(()=>{
   const original=state,saved=localStorage.getItem(KEY);
   try{
    state={...state,sleepLog:{},zoneLog:{},logs:[]};
    macroCompletion=()=>0;foundationCompletion=()=>0;
    if(!save())throw Error('Could not save removal');
    state=original;macroCompletion=()=>76;foundationCompletion=()=>100;
    if(!save())throw Error('Could not restore entries');
    render();
   }finally{localStorage.setItem(KEY,saved)}
  });
  assert.equal(await grove.locator('.moment-star').count(),4);
  await page.waitForSelector('.forest-trophy.gathering');
  await page.evaluate(()=>document.querySelector('[data-overall="open"]').click());
  await page.screenshot({path:path.join(out,'home-appearance-score.jpg')});await page.locator('#overall-info .score-how summary').click();
  const toggle=page.locator('#overall-info [data-steps-score]');
  assert.equal(await toggle.evaluate(el=>getComputedStyle(el).appearance),'none');
  await page.screenshot({path:path.join(out,'home-appearance-overall.jpg')});
  const persisted=await page.evaluate(()=>localStorage.getItem(KEY));
  await toggle.click();
  await toggle.click();
  await page.locator('#overall-info button.primary').click();
  await page.waitForSelector('.forest-trophy.gathering');
  await page.evaluate(saved=>localStorage.setItem(KEY,saved),persisted);
  await page.evaluate(()=>{state=window.beforeForest;macroCompletion=window.baseMacros;foundationCompletion=window.baseOverall;render()});
 }
 const open=async()=>{await page.locator('.header-more[data-tab=more]').click();if(!await page.locator('.more-personalize').evaluate(el=>el.open))await page.locator('.more-personalize>summary').click();await page.locator('[data-home-arrange-open]').click();await page.locator('[data-editor-tab=rings]').click()};
 await open();await page.locator('[data-ring-mode=individual]').click();const eat=page.locator('[data-ring-id=eat]');await eat.focus();await page.keyboard.press('ArrowUp');await page.locator('[data-ring-size]').fill('1.3');assert(await eat.evaluate(n=>Math.abs(n.querySelector('.habit-ring').getBoundingClientRect().width-parseFloat(n.style.getPropertyValue('--ring-diameter')))<1),'Size changes the actual circle');assert.equal(await eat.locator('strong').evaluate(n=>getComputedStyle(n).color),'rgb(240, 255, 244)','Selected ring labels remain readable');assert.equal(await page.locator('.home-arranging').count(),1,'Ring navigation stays in editor');assert.equal(await page.evaluate(()=>JSON.stringify(state)),before,'Ring edits do not write records');await bounds();await page.locator('[data-home-arrange-cancel]').click();assert.equal(await page.evaluate(()=>JSON.stringify(state)),before,'Cancel discards appearance');
 await open();await page.locator('[data-ring-mode=individual]').click();await eat.scrollIntoViewIfNeeded();const box=await eat.boundingBox();const cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+15}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:box.x+box.width/2+25,y:box.y-65}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();assert.equal(await page.locator('[data-ring-mode=individual]').getAttribute('aria-pressed'),'true');assert((await eat.boundingBox()).y<box.y-30,'Actual touch moves selected ring');await page.locator('[data-ring-size]').fill('1.2');
 await page.locator('[data-ring-mode=together]').click();const positions=await page.locator('[data-ring-id]').evaluateAll(ns=>ns.map(n=>n.style.left));await page.locator('[data-ring-id=overall]').focus();await page.keyboard.press('ArrowUp');await bounds();assert.equal(await page.evaluate(()=>JSON.stringify(state)),before);
 // Unchanged cards retain their own original functions; only appearance is added on Done.
 await page.locator('[data-home-details]').uncheck();await page.locator('[data-editor-tab=appearance]').click();assert(await page.locator('[data-home-dim]').isHidden());await page.locator('[data-home-greeting]').uncheck();
 if(width===390){await page.locator('.home-week-card').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'home-appearance-edit-390.jpg'),fullPage:false})}
 await page.locator('[data-home-arrange-done]').click();const appearance=await page.evaluate(()=>JSON.parse(JSON.stringify(state.homeAppearance)));assert.equal(appearance.details,false);assert.equal(appearance.greeting,false);assert.equal(appearance.dim,.65);assert.equal(appearance.rings.eat.size,1.2);assert.equal(await page.locator('.home-heading').isVisible(),false);assert.equal(await page.locator('.ring-canvas .ring-metric').first().isVisible(),false);await bounds();
 const unrelated=await page.evaluate(()=>{const x={...state};delete x.homeAppearance;delete x.homeSectionOrder;return JSON.stringify(x)});assert.equal(unrelated,before,'Tracking data unchanged');await page.reload();assert.deepEqual(await page.evaluate(()=>state.homeAppearance),appearance);assert.deepEqual(await page.evaluate(()=>restoredState(JSON.parse(JSON.stringify(state))).homeAppearance),appearance);await bounds();
 // A failed combined save restores both preferences and section order.
 await open();await page.locator('[data-ring-reset]').click();const saved=await page.evaluate(()=>JSON.stringify(state));await page.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')}});await page.locator('[data-home-arrange-done]').click();assert.equal(await page.evaluate(()=>JSON.stringify(state)),saved);assert(await page.locator('[data-home-arrange-done]').isVisible());await page.evaluate(()=>Storage.prototype.setItem=window.originalSet);await page.locator('[data-home-arrange-cancel]').click();
 if(width===390)await page.screenshot({path:path.join(out,'home-appearance-saved-390.jpg')});
 if(width===390){
  const chooseBackground=async()=>{
   await page.evaluate(()=>{tab='more';render()});
   await page.locator('.more-personalize>summary').click();
   await page.locator('[data-home-arrange-open]').click();await page.locator('[data-editor-tab=appearance]').click();await page.locator('[data-home-background]').click();
   await page.locator('#home-background-dialog[open]').waitFor();
  };
  await chooseBackground();
  await page.locator('#home-background-dialog input[type=file]').setInputFiles(path.join(root,'home-images','consistency.jpg'));
  await page.locator('.personal-photo-dialog [data-photo-apply]').click();
  await page.locator('#home-background-dialog [data-background-crop]').waitFor();
  await page.locator('[data-background-save]').click();if(await page.locator('[data-home-dim]').isVisible())await page.locator('[data-home-dim]').fill('0.4');await page.locator('[data-home-arrange-done]').click();
  await page.reload();
  assert(await page.evaluate(()=>!!personalPhoto(state.homeBackground.photoId)));
  assert.equal(await grove.count(),0);
  assert(await page.locator('.home-week-card').evaluate(el=>el.style.backgroundImage.includes('data:image/jpeg')));
  await chooseBackground();
  await page.locator('[data-background-default]').click();
  await page.locator('[data-background-close]').click();
  await page.reload();
  assert.equal(await grove.count(),0);
  await chooseBackground();
  await page.locator('[data-background-default]').click();
  await page.locator('[data-background-save]').click();if(await page.locator('[data-home-dim]').isVisible())await page.locator('[data-home-dim]').fill('0.4');await page.locator('[data-home-arrange-done]').click();
  await page.reload();
  const claimState=()=>page.evaluate(()=>JSON.stringify([state,localStorage.getItem(KEY+'.living-forest')]));
 const holdRing=async id=>{
  const ring=page.locator('[data-ring-id="'+id+'"] .habit-ring');
  await ring.scrollIntoViewIfNeeded();
  const b=await ring.boundingBox(),session=await context.newCDPSession(page);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
  await page.waitForTimeout(640);
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach();
  await grove.locator('[data-replay="'+id+'"]').waitFor({timeout:2400});
  assert.equal(await page.evaluate(()=>tab),'home');
  assert.equal(await page.locator('#overall-info[open]').count(),0);
 };
 await grove.waitFor({state:'visible'});
  assert.equal(await grove.locator('.grove-actor').count(),4);
  console.log('PASS Home photo upload, crop, reload, cancelled restore and confirmed forest restore');
 }
 // Limits sanitize arbitrary backups, and positions adapt to orientation/viewport changes.
 assert(await page.evaluate(()=>{const p=cleanHomeAppearance({dim:99,rings:{eat:{x:-10,y:500,size:99}}});return p.dim===.85&&p.rings.eat.x===0&&p.rings.eat.y===100&&p.rings.eat.size===1.4}));await page.setViewportSize({width:600,height:900});await page.waitForTimeout(100);await bounds();assert.deepEqual(errors,[]);if(width===390){
 await page.setViewportSize({width:375,height:810});
 await page.evaluate(()=>{
  state.sleepSpace={...state.sleepSpace,ghost:true};state.homeBackground={};state.homeAppearance=cleanHomeAppearance({ringArea:'photo'});state.homeHidden=[];
  state.workoutSchedule={[foodDate()]:'ezpz-upper',[datePlus(foodDate(),2)]:'ezpz-lower'};state.logs=[];state.workoutDrafts={};tab='home';render();
 });
 const enter=async()=>{await page.locator('[data-forest-link=train]').evaluate(b=>b.click());await page.locator('#gym191').waitFor()};
 const press=async k=>page.locator('#gym191 [data-gym='+k+']').first().click();
 const backGym=()=>page.evaluate(()=>window.ezpzAndroidBack());
 const picture=async id=>{await page.waitForTimeout(300);await page.screenshot({path:path.join(out,'home-appearance-gym191-'+id+'.jpg')});assert(await page.locator('#gym191').evaluate(n=>n.scrollWidth<=n.clientWidth+1))};
 await enter();await picture('ready');
 assert.match(await page.locator('#gym191').innerText(),/EZPZ Upper Body/);
 await press('preview');await picture('preview');
 assert.equal(await page.locator('#gym191 [data-ex]').count(),6);
 await page.locator('#gym191 [data-ex="0"]').click();
 assert.equal(await page.locator('#gym191 video').count(),1);
 await backGym();await press('edit');await page.locator('#workout-edit-dialog[open]').waitFor();
 await page.locator('#workout-edit-dialog button').first().click();
 await backGym();await press('next');
 assert.equal(await page.locator('#gym191 [data-gym=start]').count(),0);
 assert.match(await page.locator('#gym191').innerText(),/Lower Body/);
 await backGym();await press('manage');
 assert(await page.locator('#workout-chooser').isVisible());
 await page.evaluate(()=>{document.getElementById('workout-chooser').close();state.workoutSchedule[foodDate()]='rest';render()});
 assert.equal(await page.locator('.home-workout-actions [data-enter-gym]').count(),0);await enter();await picture('rest');assert.equal(await page.locator('#gym191 [data-gym=start]').count(),0);
 await press('history');assert.equal(await page.evaluate(()=>tab),'workout-history');
 await page.evaluate(()=>{tab='home';delete state.workoutSchedule[foodDate()];render()});
 await enter();assert(await page.locator('#gym191').getByText('Choose a workout',{exact:true}).isVisible());await backGym();
 await page.evaluate(()=>{state.workoutSchedule[foodDate()]='ezpz-upper';state.selectedWorkout='ezpz-upper';state.workoutDrafts={'ezpz-upper':{'sd0-0':true,'sr0-0':'10'}};render()});
 await enter();await picture('resume');assert.match(await page.locator('#gym191').innerText(),/Resume workout/);await backGym();
 await page.evaluate(()=>{state.workoutDrafts={};state.logs=[{date:new Date().toISOString(),type:'gym',workoutId:'ezpz-upper',title:'EZPZ Upper Body',exercises:[{name:'Dumbbell Bench Press',sets:[{done:true,reps:'10'}]}]}];render()});
 await enter();await picture('complete');assert.match(await page.locator('#gym191').innerText(),/Workout complete/);await backGym();
 await page.evaluate(()=>{state.logs[0].exercises[0].prescription='3 × 10';render()});
 await enter();await picture('partial193');assert.match(await page.locator('#gym191').innerText(),/Session saved/);assert.match(await page.locator('#gym191').innerText(),/1 of 3 sets/);await backGym();
 await page.evaluate(()=>{state.logs=[];state.sleepSpace.ghost=false;render()});
 assert.equal(await page.locator('.home-workout-actions [data-enter-gym]').count(),0);
 await page.locator('[data-overall=open]').first().evaluate(b=>b.click());await page.locator('#overall-info .rows202 [data-team="2"]').evaluate(b=>b.click());await page.locator('#gym191').waitFor();assert.equal(await page.locator('#gym191 .mascot191').count(),0);await picture('off');
 await press('preview');await press('start');assert.equal(await page.evaluate(()=>tab),'train');
 assert.deepEqual(errors,[]);
}
await context.close();console.log('PASS appearance '+width+' touch, individual/group, size, bounds, Cancel/Done, reload/restore, quota rollback and data isolation');
 }}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
