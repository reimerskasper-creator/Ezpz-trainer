require('node:child_process').execFileSync(process.execPath,['tests/learn-kitchen.cjs'],{stdio:'inherit'});
// Run the four homepage browser suites together so a failure reports every affected surface.
const results=['simplified','appearance','arrange','banner'].map(name=>require('node:child_process').spawnSync(process.execPath,['tests/home-'+name+'-mobile.cjs'],{stdio:'inherit'}).status);
if(results.some(code=>code!==0))throw Error('Home checks failed: '+results.join(','));
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:384,height:824}});
 page.setDefaultTimeout(4500);
 page.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,100))});
 page.on('pageerror',e=>console.error(e.message.slice(0,130)));
 await page.route('**/*',async route=>{
 const u=new URL(route.request().url());
 if(u.host!=='localhost')return route.abort();
 const path='native/www'+(u.pathname==='/'?'/index.html':u.pathname);
 if(path.endsWith('capacitor-runtime.js'))return route.fulfill({contentType:'text/javascript',body:`window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:name=>name==='EzpzStartup',Plugins:{},registerPlugin:name=>({shield:async()=>{},ready:async()=>{window.firstSurface=document.querySelector('#account-entry[open]')?'entry':document.documentElement.classList.contains('account-locked')?'locked':document.body.dataset.view},setSleepChrome:async()=>{},output:async payload=>{window.testPdf={name,...payload};return {saved:true}}})}`});
 if(path.endsWith('vendor/supabase.js'))return route.fulfill({contentType:'text/javascript',body:`
 const id=window.EzpzWalkthrough?localStorage['ezpz.walk.auth']:localStorage.testUser, user=id?{id,email:'test@example.com'}:null;
 window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:user&&{user}}}),getUser:async()=>({data:{user}}),onAuthStateChange:()=>{}},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:null})})})}),rpc:async(name,p)=>{
 if(localStorage.holdStartupSync==='yes')await new Promise(resolve=>{window.resumeStartup=resolve});
 if(name==='ezpz_push'){localStorage.cloud=JSON.stringify({parts:p.edits,photos:p.images,revision:1});return {data:1}}
 return {data:JSON.parse(localStorage.cloud||'{"revision":0}')}
 }})};`});
 if(!fs.existsSync(path))return route.abort();
 return route.fulfill({path});
 });
 await page.goto('https://localhost/');
 const click=s=>page.locator(s).click();
 await page.waitForSelector('.google-start');
 await page.waitForFunction(()=>window.firstSurface);
 assert.equal(await page.evaluate(()=>window.firstSurface),'entry');
 fs.mkdirSync('test-results',{recursive:true});
 await page.locator('.forestPillars img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
 await page.screenshot({path:'test-results/home-appearance-login181.jpg',quality:95});
 await page.evaluate(()=>localStorage.testUser='userA');
 await page.reload();
 await click('#allow');
 await page.locator('#intro-setup-first-name').fill('Alex');
 if(process.env.REVIEW)await page.screenshot({path:'/tmp/setup.png'});
 const choose=(key,value)=>click('[data-field="'+key+'"] [data-val="'+value+'"]');
 await choose('equipment','both');await choose('equipment','home');
 await choose('sex','male');await choose('focus','strength');await choose('goal','lose');
 assert(await page.isVisible('#paceRow'));
 await click('#startActivity summary');await choose('activity','moderate');
 for(const [k,v] of Object.entries({age:35,height:180,weight:80}))await page.fill('#intro-setup-'+k,String(v));
 fs.mkdirSync('test-results',{recursive:true});
 assert(await page.locator('.objective:not(.focus181) [aria-pressed=true]').evaluate(b=>getComputedStyle(b).backgroundImage.includes('url(')));
 for(const top of [0,610,2000]){
  await page.locator('#account-entry').evaluate((d,y)=>{document.activeElement.blur();d.scrollTop=y},top);
  await page.screenshot({path:'test-results/home-appearance-setup180-'+top+'.jpg',quality:94});
 }
 await click('#advance');
 assert.equal(await page.locator('#reveal180 [data-review]').count(),5);
 assert.match(await page.innerText('[data-review=calories]'),/2,?450/);
 assert.match(await page.innerText('[data-review=zone]'),/7 check-ins/);
 await page.locator('.reviewArt').evaluateAll(list=>Promise.all(list.map(img=>img.decode())));
 await page.screenshot({path:'test-results/home-appearance-week181.jpg',quality:95});
 await click('[data-review=calories]');
 await page.locator('.mx181 .mxLock').waitFor();
 assert.match(await page.innerText('.mx181 [data-value=protein]'),/176 g/);
 await page.screenshot({path:'test-results/home-appearance-split181.jpg',quality:95});
 await click('.mxLock');
 await page.fill('.mx181 [name=energy]','3029');
 await click('.mxLock');
 assert.match(await page.innerText('.mxRing b'),/3,?029/);
 await page.locator('.mx181 [name=fat]').evaluate(el=>{el.value=101;el.dispatchEvent(new Event('input',{bubbles:true}))});
 assert.equal(await page.innerText('.mx181 [data-value=carbs]'),'354 g');
 await click('.mxReset');
 await click('.mx181 .startCTA');
 await click('.startBack');
 assert.equal(await page.inputValue('#intro-setup-first-name'),'Alex');
 await click('#advance');
 await click('[data-review=zone]');
 await page.fill('#startGoalHost [name=amount]','4');
 await click('#startGoalHost button[type=submit]');
 assert.match(await page.innerText('[data-review=zone]'),/4 check-ins/);
 assert.equal(await page.locator('.reviewArt').count(),5);
 await page.locator('.reviewArt').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
 await page.screenshot({path:'test-results/home-appearance-goals180.jpg',quality:95});
 await click('#accept180');
 assert.equal(await page.evaluate(()=>state.nutritionAssessment.activity),'moderate');
 assert.equal(await page.evaluate(()=>state.progressGoals.targets.zone),4);
 assert.equal(await page.inputValue('#nickname'),'Kaspy');
 assert.equal(await page.inputValue('#fox-name'),'Steppy');
 await page.locator('.walker img').evaluate(img=>img.decode());
 await page.screenshot({path:'test-results/home-appearance-friends.jpg',quality:95});
 await page.fill('#nickname','Boo');await page.fill('#fox-name','Scout');if(process.env.REVIEW)await page.screenshot({path:'/tmp/meet.png'});await click('#with');
 // Complete the new welcome tour before testing profile recovery.
 assert.match(await page.textContent('#fi-title'),/Alex/);
 for(let slide=1;slide<=6;slide++){
  assert.equal(await page.getAttribute('#forest-intro .fi-dots','aria-label'),'Slide '+slide+' of 6');
  await page.waitForFunction(()=>document.querySelector('#forest-intro .fi-art img')?.naturalWidth>0);
  if(slide===2||slide===3)await page.screenshot({path:'test-results/home-appearance-tour-'+slide+'.jpg',animations:'disabled',quality:95});
  if(slide===3)assert.match(await page.innerText('#forest-intro .fi-body'),/Scout/);
  await click(slide===5?'#forest-intro .fi-manual':'#forest-intro .fi-main');
 }
 assert.equal(await page.locator('#forest-intro').count(),0);
 assert.equal(await page.evaluate(()=>tab),'home');
 assert.match(await page.innerText('.first196 .primary'),/Add last night|Log steps/);
 await page.screenshot({path:'test-results/home-appearance-first-action.jpg',animations:'disabled'});
 await click('.first196 .primary');
 assert(await page.locator('#sleep-editor[open],.creekPage #movement-form').count()>0,'Opens the manual form');
 await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());tab='home';render()});
 await page.waitForFunction(()=>window.EzpzEntry.ready&&localStorage.cloud);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.cloud).parts.companionName),'Boo');
 await page.evaluate(()=>{localStorage.removeItem(EzpzEntry.key);localStorage.removeItem(EzpzEntry.key+':sync')});
 await page.reload();await page.waitForFunction(()=>window.EzpzEntry.ready);
 assert.equal(await page.evaluate(()=>state.firstName),'Alex');
 // Returning user can see Home while the first cloud request is still outstanding.
 await page.evaluate(()=>localStorage.holdStartupSync='yes');
 await page.reload();
 await page.waitForFunction(()=>typeof window.resumeStartup==='function');
 assert(await page.evaluate(()=>EzpzEntry.ready&&tab==='home'&&state.firstName==='Alex'&&!document.querySelector('#account-entry[open]')));
 await page.waitForFunction(()=>window.firstSurface);
 assert.equal(await page.evaluate(()=>window.firstSurface),'home');
 assert.equal(await page.locator('.nav-home-swirl').evaluate(img=>getComputedStyle(img).boxShadow),'none');
 await page.evaluate(()=>{delete localStorage.holdStartupSync;window.resumeStartup()});
 console.log('PASS: returning Home visible before delayed cloud response');

 const morning=new Date();morning.setDate(morning.getDate()+1);morning.setHours(8,0,0,0);
 await page.clock.setFixedTime(morning);
 await page.evaluate(()=>{state.firstName='Kasper';tab='more';render()});
 await click('.nav [data-tab="home"]');
 assert.match(await page.innerText('.home-speech'),/Good morning|Morning/);
 assert(await page.locator('.home-friend .ghost-next-icon').isVisible());
 await page.evaluate(()=>{saveManualMovement(foodDate(),{steps:6791,stepGoal:8000});render()});
 await click('.home-settings');
 assert.equal(await page.evaluate(()=>tab),'more');
 await click('.more-personalize>summary');
 assert.equal(await page.locator('.more-personalize-options button').count(),2);
 await click('[data-home-arrange-open]');
 assert.equal(await page.locator('.ring-selected').count(),1);
 assert(await page.locator('[data-editor-tab=rings]').isVisible());
 await click('[data-home-arrange-cancel]');

 await page.locator('[data-next-tip] img').evaluate(img=>img.decode());
 const scene=page.locator('.home-scene');
 assert(await scene.evaluate(el=>getComputedStyle(el,'::before').backgroundImage==='none'));
 const wall=page.locator('#forest-viewport .grove-light').first();
 await wall.evaluate(im=>im.decode());
 assert(await wall.evaluate(im=>{
  const r=im.getBoundingClientRect(),card=im.closest('.home-scene').getBoundingClientRect();
  const buttons=document.querySelector('.overview-actions').getBoundingClientRect();
  return im.naturalHeight>im.naturalWidth*1.8&&Math.abs(r.top-card.top)<2&&Math.abs(r.bottom-card.bottom)<2&&r.left>0&&r.right<innerWidth&&buttons.top>=card.bottom-1;
 }),'Artwork stays inside the rounded card, with actions below');
 // Check the actual packaged Home surface with the companion turned on.
 const grove=page.locator('.home-grove');
 await grove.waitFor({state:'visible'});
 await grove.evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(im=>im.decode())));
 assert.equal(await grove.locator('.grove-actor').count(),4);
 assert.equal(await grove.getAttribute('data-stage'),'day');
 assert.equal(await grove.locator('i').count(),52);
 assert.equal(await grove.locator('button[data-forest-link]').count(),4);
 for(const id of ['eat','sleep','train','zone']){
   const target=grove.locator('[data-forest-link='+id+']');
   assert(await target.evaluate(b=>{const r=b.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b}),id+' habitat receives taps');
 }
 fs.mkdirSync('test-results',{recursive:true});
 await page.screenshot({path:'test-results/home-appearance-forest-384.jpg',quality:94});

 // A late sync exposes each reward in order; unfinished ones survive a render.
 const foxStar=grove.locator('.star-fox');
 const verifyFoxArt=async()=>grove.locator('.trail-fox').evaluate(async fox=>{
  const visible=fox;
  if(fox.childElementCount||fox.getAnimations({subtree:true}).length)throw Error('Resting fox must be still and intact');
  const bg=getComputedStyle(visible).backgroundImage;
  if(!bg.startsWith('url("')||!visible.getBoundingClientRect().width)throw Error('Missing fox artwork '+bg);
  const image=new Image();image.src=bg.slice(5,-2);await image.decode();
 });
 await verifyFoxArt();
 const reach=async n=>{
  await foxStar.click();
  await grove.locator('.spirit-trail[data-stop="'+n+'"]').waitFor({timeout:11000});
  await verifyFoxArt();
  await page.screenshot({path:'test-results/home-appearance-fox-'+n+'.jpg',quality:95});
 };
 assert.equal(await foxStar.count(),1);

 const foxPrompt=page.locator('.home-speech');
 assert.match(await foxPrompt.innerText(),/Scout/);
 await reach(1);
 assert.match(await foxPrompt.innerText(),/Scout/);
 await page.evaluate(()=>render());
 assert.equal(await grove.locator('.spirit-trail').getAttribute('data-stop'),'1');
 await reach(2);
 await reach(3);
 assert.equal(await grove.locator('.trail-den.lit').count(),0);
 assert.equal(await foxStar.count(),0);

 const startY=await wall.evaluate(im=>im.getBoundingClientRect().top);
 await page.evaluate(()=>window.scrollBy({top:285,behavior:'instant'}));
 assert(await wall.evaluate((im,y)=>scrollY>0&&Math.abs(im.getBoundingClientRect().top-y+scrollY)<2,startY),'Forest scrolls with the overview');
 await page.screenshot({path:'test-results/home-appearance-scrolled-384.jpg',quality:94});
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));

 // Use the current Android Home renderer with steps still open and one macro missing.
 const teaching=await page.evaluate(()=>{
  const h=homeOverview(),goals={calories:2200,protein:150,carbs:210,fat:70};
  const before=JSON.stringify(state);
  const voice=(calories,missing=false)=>{
   const food={totals:[calories,150,210,60],entries:[{name:'Test meal'}],missing:[false,false,missing,false]};
   const el=document.createElement('div');el.innerHTML=EzpzEntry.dailyCompanion({...h,food,goals});
   return {text:el.querySelector('.home-speech').textContent,action:el.querySelector('.home-speech').dataset.ghostAction,chef:eatChefInsight(food,goals,0,true,false)};
  };
  const near=voice(2005),tight=voice(2190),missing=voice(2005,true),high=voice(8553);
  const stable=JSON.stringify(state)===before;
  render();return {near,tight,missing,high,stable};
 });
 assert(teaching.stable);
 assert.equal(teaching.near.action,'diary');
 for(const field of ['text','chef']){
  assert.match(teaching.near[field],/3 g of fat to reach range/);
  assert.match(teaching.tight[field],/Fat below range\. No need to add food/);
  assert.match(teaching.missing[field],/nutrition values are missing/);
  assert.match(teaching.high[field],/duplicate entries/);
 }
 console.log('PASS Home and chef agree on remaining fat, calorie headroom, missing macros and high totals');


 // Exercise the companion against deliberately sparse records, with observations beyond the end date.
 const periodReport=await page.evaluate(()=>{
  const previous=trendDayData;
  try{
   const dates=trendWindow('month',1).dates;
   trendDayData=date=>{
    const i=dates.indexOf(date);
    if(i<0)throw Error('Ghost read beyond selected dates');
    return {date,training:i===1?2:null,zone:i===0?1:null,steps:i===2?0:null,sleep:i===0?450:null,calories:i===3?2100:i===7?1900:null};
   };
   return progressGhostMessages({dates,start:dates[0],end:dates.at(-1),length:30,recorded:5,value:84,priorValue:70,priorRecorded:1}).messages;
  }finally{trendDayData=previous}
 });
 assert.match(periodReport.training,/2 workouts across 1 training day/);
 assert.match(periodReport.sleep,/7h 30m/);
 assert.match(periodReport.calories,/2.000 kcal per logged day.*2 of 30/);
 assert.match(periodReport.steps,/0 steps/);
 assert.match(periodReport.zone,/1 of 30/);
 assert.match(periodReport.overall,/5 recorded days/);
 console.log('PASS selected-period ghost coverage, multiple sessions, sparse records and zero steps');

 assert.match(await page.innerText('.home-speech'),/1,209/);
 assert.match(await page.innerText('.home-speech'),/Scout/);
 assert.equal(await page.locator('.home-speech[data-paw]').count(),1);
 assert.equal(await page.locator('.trail-fox').count(),1);
 const stableTrail=await foxPrompt.innerText();
 await page.evaluate(()=>render());
 assert.equal(await foxPrompt.innerText(),stableTrail);
 for(let i=0;i<5;i++)await click('[data-next-tip]');
 assert.notEqual(await foxPrompt.innerText(),stableTrail);
 assert.match(await foxPrompt.innerText(),/1,209/);
 assert.match(await foxPrompt.innerText(),/Scout/);
 await page.screenshot({path:'test-results/home-appearance-messenger.jpg'});
 for(const route of ['movement','eat','sleep','progress','zone']){
  assert.equal(await page.getAttribute('.home-speech','data-go'),route);
  await click('.home-speech');assert.equal(await page.evaluate(()=>tab),route);
  await page.evaluate(()=>{tab='home';render()});await click('[data-next-tip]');
 }
 // Companions share feature discovery and open the relevant controls.
 await page.evaluate(()=>{saveManualMovement(foodDate(),{steps:8800,stepGoal:8000});render()});
 assert.equal(await grove.locator('i').count(),64);
 await reach(4);
 assert.equal(await grove.locator(".trail-fox.resting").count(),1);
 await page.evaluate(()=>render());
 assert.equal(await grove.locator('.trail-den.lit').count(),1);
 assert.equal(await foxStar.count(),0);
 console.log('PASS Spirit Fox catch-up, lantern, four stops and replay protection');
 const start=page.locator('.home-speech[data-ghost-bank]');
 const intro=await start.innerText();
 await page.evaluate(()=>render());
 assert.equal(await start.innerText(),intro);
 await start.click();
 assert.equal(await page.evaluate(()=>tab),'movement');
 assert(await page.locator('#step-bank').evaluate(el=>el===document.activeElement));
 assert.equal(await page.evaluate(()=>EzpzCoach.heard('step-bank')),true);
 const teamTest=await page.evaluate(()=>{
  const saved=state,day=foodDate(),prior=EzpzCoach.today;
  const draw=()=>{
   const el=document.createElement('div');el.innerHTML=EzpzEntry.dailyCompanion(homeOverview());
   const b=el.querySelector('.home-speech');
   return [b.textContent,b.hasAttribute('data-paw'),b.dataset.go];
  };
  try{
   state={...saved,foxName:'Maple',zoneLog:{[day]:true},zonePod:{checkins:{[day]:{Stress:8,note:'PRIVATE_TEXT'}}}};
   const calm=draw(),friend=EzpzEntry.trailFriend(day);
   state.zonePod={};state.zoneLog={};state.foxEnabled=false;
   const hidden=EzpzEntry.trailFriend(day);
   state.foxEnabled=true;
   const tip=EzpzCoach.sleepTip({...prior(),short:false,sleep:480,sleepGoal:480,sleepRecords:1,checked:false},true);
   return {calm,friend,hidden,tip,history:localStorage.getItem(EzpzEntry.key+':ghost-history')};
  }finally{state=saved}
 });
 assert.equal(teamTest.calm[2],'zone');
 assert.equal(teamTest.friend.name,'Maple');
 assert.equal(teamTest.hidden,null);
 assert.match(teamTest.tip,/Maple/);
 assert.doesNotMatch(teamTest.history,/PRIVATE_TEXT|Maple/);
 console.log('PASS forest voice, refresh, names, privacy and opt-out');
 await page.evaluate(()=>{tab='home';render()});
 assert.equal(await start.count(),0);
 await page.evaluate(()=>{saveManualMovement(foodDate(),{steps:6791,stepGoal:8000});render()});

 await click('.nav [data-tab="eat"]');
 await click('[data-eat-shortcut="cookbook"]');
 assert(await page.locator('.cookbook-companion img').isVisible());
 assert.equal(await page.getByRole('button',{name:'Export cookbook',exact:true}).count(),0);
 assert.equal(await page.getByRole('button',{name:'Browse recipes',exact:true}).count(),0);
 await click('[data-cookbook-category="breakfast"]');
 await click('[data-cookbook-browse]');
 for(const [focus,count] of [['protein',8],['fat',12],['carbs',14],['balanced',21],['all',55]]){
  await click('[data-meal-focus="'+focus+'"]');
  assert((await page.locator('#meal-result-count').textContent()).endsWith(count+' recipes'));
  assert(await page.locator('[data-recipe-card]:visible').evaluateAll(rows=>rows.length>0&&rows.every(row=>row.dataset.mealCategory==='breakfast')));
 }
 await click('.eat-destination-header button');
 await click('.eat-destination-header button');
 await click('[data-cookbook-category="lunch"]');
 await click('[data-cookbook-browse]');
 assert(await page.locator('.recipe-discovery').isVisible());
 for(const focus of ['protein','fat','carbs','balanced','all']){
  await click('[data-meal-focus="'+focus+'"]');
  assert(await page.locator('[data-recipe-card]:visible').evaluateAll((rows,f)=>rows.length>0&&rows.every(r=>r.dataset.mealCategory==='lunch'&&(f==='all'||recipeFocus(+r.dataset.recipeIndex)===f)),focus));
 }
 
 assert(await page.locator('[data-recipe-card]:visible [data-cookbook-recipe]').first().isVisible());
 await page.locator('[data-recipe-card]:visible [data-cookbook-recipe]').first().click();
 await click('.eat-destination-header button');
 await click('.eat-destination-header button');
 const exportButton=page.getByRole('button',{name:'Export cookbook',exact:true});
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:824});
  assert(await exportButton.evaluate(button=>{
   const card=document.querySelector('.cookbook-companion'),grid=document.querySelector('.cookbook-category-grid');
   const box=button.getBoundingClientRect();
   return !card.contains(button)&&card.getBoundingClientRect().bottom<=box.top&&
    box.bottom<=grid.getBoundingClientRect().top&&box.height>=44&&
    document.documentElement.scrollWidth<=innerWidth+1;
  }));
 }
 await exportButton.click();
 await page.locator('dialog.cookbook-export[open]').waitFor();
 await page.keyboard.press('Escape');
 await page.setViewportSize({width:384,height:824});
 await click('[data-cookbook-category="lunch"]');
 await page.getByRole('button',{name:'Export this chapter',exact:true}).click();
 const book=page.locator('dialog.cookbook-export');
 await book.getByRole('button',{name:/Preview PDF · 1 recipe/}).click();
 await book.getByText('1 of 3',{exact:true}).waitFor();
 await book.getByRole('button',{name:'Next page'}).click();
 await book.getByText('2 of 3',{exact:true}).waitFor();
 await book.getByRole('button',{name:'Save PDF',exact:true}).click();
 await book.getByText('PDF saved.',{exact:true}).waitFor();
 const savedBook=await page.evaluate(()=>window.testPdf);
 assert.equal(savedBook.name,'My Cookbook.pdf');
 assert.equal(savedBook.pages,3);
 const pdf=Buffer.from(savedBook.pdf,'base64');
 assert.equal(pdf.subarray(0,8).toString(),'%PDF-1.4');
 assert.match(pdf.toString('latin1'),/\/Count 3/);
 if(process.env.EZPZ_COOKBOOK_TEST_PDF)fs.writeFileSync(process.env.EZPZ_COOKBOOK_TEST_PDF,pdf);
 await page.keyboard.press('Escape');
 await page.keyboard.press('Escape');

 await page.evaluate(()=>{window.priorZone=state.zonePod;state.zonePod={checkins:{[foodDate()]:{Stress:8,Energy:4,Focus:5}}};tab='zone';render()});
 assert.equal(await page.evaluate(()=>window.zoneCompanion.welcome().action),'stress');
 await page.getByRole('button',{name:'Try a reset',exact:true}).click();
 await page.locator('#zone-pod-tool[open]').waitFor();
 assert.equal(await page.evaluate(()=>EzpzCoach.heard('zone-reset')),true);
 await page.keyboard.press('Escape');
 // A small screen must keep both daily actions clear of the tab strip and Android UI.
 await page.evaluate(async()=>{
  const key=KEY+':lotus';window.cycleTestBackup=localStorage.getItem(key);
  localStorage.setItem(key,JSON.stringify({setup:true,home:0,entries:{[foodDate()]:{period:true,status:'Started'}},estimate:true}));
  await window.openZonePod('cycle');
 });
 const cycleDialog=page.locator('dialog#lotus[open]');
 await cycleDialog.waitFor();
 for(const [width,height] of [[320,650],[384,824],[430,900]]){
  await page.setViewportSize({width,height});
  await cycleDialog.locator('[data-lc="tab:today"]').click();
  const bounds=await cycleDialog.evaluate(el=>{
   const rect=s=>el.querySelector(s).getBoundingClientRect();
   return [rect('header').top,rect('.lc-scroll').bottom,rect('.lc-wrap>.pair').top,
     rect('.lc-wrap>.pair').bottom,rect('footer').top,innerHeight-rect('footer').bottom];
  });
  assert(bounds[0]>=29 && bounds[1]<=bounds[2] && bounds[3]<bounds[4] && bounds[5]>=44,JSON.stringify(bounds));
  for(const view of ['calendar','patterns']){
   await cycleDialog.locator('[data-lc="tab:'+view+'"]').click();
   assert(await cycleDialog.evaluate(el=>{
    const scroller=el.querySelector('.lc-scroll');
    scroller.scrollTop=scroller.scrollHeight;
    return el.querySelector('.lc-content').lastElementChild.getBoundingClientRect().bottom<=el.querySelector('footer').getBoundingClientRect().top;
   }));
  }
 }
 await page.setViewportSize({width:384,height:824});
 await cycleDialog.locator('[data-lc="tab:today"]').click();
 await cycleDialog.locator('.lc-wrap>.pair [data-lc="feel"]').click();
 // All three expressions use the natural cell aspect ratio. The prompt stays full width.
 for(const [width,height,mood] of [[320,650,null],[384,824,0],[430,900,3]]){
  await page.setViewportSize({width,height});
  if(mood!==null)await cycleDialog.locator('[data-lc="pick:mood:'+mood+'"]').click();
  const art=await cycleDialog.locator('.lc-art').evaluate(async el=>{
   const pose=getComputedStyle(el,'::before'), image=new Image();
   image.src=pose.backgroundImage.split('"')[1];await image.decode();
   return {ratio:parseFloat(pose.width)/parseFloat(pose.height),natural:(image.naturalWidth/2)/(image.naturalHeight/3),
    frame:el.offsetWidth/el.offsetHeight,position:pose.backgroundPosition,caption:el.querySelector('span').offsetWidth/el.offsetWidth};
  });
  assert(Math.abs(art.ratio-art.natural)<0.01 && Math.abs(art.frame-2.35)<0.03 && art.caption>0.8, JSON.stringify(art));
  assert.equal(art.position,mood===null?'0% 100%':mood===0?'0% 0%':'100% 50%');
 }
 await page.setViewportSize({width:384,height:824});
 console.log('PASS My Cycle portrait proportions for default, great and stressed moods');
 await cycleDialog.locator('summary').click();
 await cycleDialog.locator('textarea').fill('Layout test');
 await cycleDialog.locator('[data-lc="save"]').scrollIntoViewIfNeeded();
 assert(await cycleDialog.locator('[data-lc="save"]').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight-44));
 await cycleDialog.evaluate(el=>el.close());
 await page.evaluate(()=>{
  const key=KEY+':lotus';
  if(window.cycleTestBackup===null)localStorage.removeItem(key);else localStorage.setItem(key,window.cycleTestBackup);
 });
 console.log('PASS My Cycle header, daily actions, calendar, patterns and notes clearance');
 await page.evaluate(()=>{state.zonePod=window.priorZone;delete window.priorZone;tab='home';render()});
 await page.evaluate(()=>{window.keepPod=state.zonePod;window.keepLog=state.zoneLog;state.zoneLog={};state.zonePod={};tab='home';render()});
 await click('[data-forest-link=zone]');
 await page.locator('#zoneJourney .question').waitFor();
 assert.equal(await page.locator('#zoneJourney header strong').innerText(),await page.evaluate(()=>window.EzpzEntry.ghostName()+'’s Lookout'));
 assert.match(await page.locator('#zoneJourney .phase').textContent(),/Zone in/);
 await page.evaluate(async()=>{const img=new Image();img.src='./fitness-app/forest/lookout-0.webp';await img.decode()});
 assert.match(await page.locator('#zoneJourney .question').evaluate(el=>getComputedStyle(el,'::before').backgroundImage),/lookout-0.webp/);
 await page.screenshot({path:'test-results/home-appearance-zone-form.jpg'});
 for(const percent of [33,67,100]){
  await click('[data-z="next"]');
  assert.equal(await page.evaluate(()=>zonePercent(foodDate())),percent);
 }
 await click('[data-z="exit"]');
 assert.equal(await page.evaluate(()=>tab),'home');
 assert(await page.evaluate(()=>state.zoneLog[foodDate()]&&state.zonePod.journeys[foodDate()].step===3));
 assert.equal(await page.locator('.grove-zone').getAttribute('data-pose'),'after');
 await click('[data-forest-link=zone]');
 await page.locator('#zoneJourney .question').waitFor();
 await click('[data-z="back"]');
 await page.evaluate(()=>{state.zonePod=window.keepPod;state.zoneLog=window.keepLog;save();tab='home';render()});
 // Same completion rules as the rings, including rest days and absent sleep data.
 const results=await page.evaluate(()=>{
  const day=foodDate(),h={food:{totals:[2000,150,150,80],missing:[false,false,false,false]},
   goals:{calories:1920,protein:150,carbs:150,fat:80},featured:{},plan:{id:'full-body'}};
  const d={date:day,sleep:480,sleepGoal:480,trained:true,checked:false};
  const last=EzpzCoach.lastFoundation(h,d);
  const noSleep=EzpzCoach.lastFoundation(h,{...d,sleep:undefined});
  const oldZone=state.zoneLog;
  state.zoneLog={[day]:true};
  const rest=EzpzCoach.lastFoundation({...h,featured:{rest:true}},{...d,checked:true,trained:false});
  const sleep=EzpzCoach.lastFoundation(h,{...d,sleep:undefined});
  state.zoneLog=oldZone;
  const oldFood=state.foodLog;
  state.foodLog=[
   {date:day,plannedMealKey:homeMealKey(day,'breakfast',0)},
   {date:day,plannedMealKey:homeMealKey(day,'lunch',1)}
  ];
  const menu={breakfast:0,lunch:1,dinner:2},before=new Date(),after=new Date();
  before.setHours(17,0,0,0);after.setHours(20,0,0,0);
  const meals=[EzpzCoach.dueMeal(before,menu),EzpzCoach.dueMeal(after,menu)];
  state.foodLog=oldFood;
  const old=state.sleepSpace,oldGoal=state.sleepGoal;
  state.sleepGoal=480;
  const now=new Date();now.setHours(22,30,0,0);
  state.sleepSpace={...old,wake:'07:00',wakeByDay:null};
  const windDown=EzpzCoach.windDown(now);
  state.sleepSpace=old;state.sleepGoal=oldGoal;
  return {last,noSleep,rest,sleep,windDown,meals};
 });
 assert.equal(results.last,'zone');assert.equal(results.noSleep,null);assert.equal(results.rest,null);assert.equal(results.sleep,'sleep');
 assert.deepEqual(results.meals,[null,'dinner']);
 assert.match(results.windDown,/11:00|23:00/);

 for(const route of ['eat','sleep','progress','zone']){
  await click('.nav [data-tab="'+route+'"]');
  const ghost=page.getByRole('button',{name:'Another thought',exact:true});
  assert(await ghost.isVisible());
  await ghost.click();
  assert.equal(await page.evaluate(()=>tab),route);
  assert.equal(await page.locator('.ghost-next-hint').count(),0);
 }
 await click('.nav [data-tab="home"]');
 // Long text must push the overview down without clipping or covering the controls.
 for(const folded of [false,true]){
  await page.setViewportSize({width:320,height:740});
  await page.evaluate(folded=>{
   state.homePanels={...state.homePanels,overview:!folded};render();
   document.querySelector('.home-speech span span').textContent='Just 611 steps to go. Put on two of your favourite songs and take the scenic route. I’ll wait here… walking isn’t really my thing.';
  },folded);
  await page.waitForSelector('.home-week-card[data-folded="'+folded+'"]');
  assert(await scene.evaluate(el=>{
   const message=el.querySelector('.home-speech'),box=message.getBoundingClientRect();
   return message.scrollHeight<=message.clientHeight+1&&message.scrollWidth<=message.clientWidth+1&&box.bottom<=el.querySelector('.home-week-card').getBoundingClientRect().top&&box.top>=el.querySelector('.home-settings').getBoundingClientRect().bottom;
  }));
  if(process.env.REVIEW)await page.screenshot({path:'/tmp/long117-'+folded+'.png'});
 }
 await page.setViewportSize({width:384,height:824});
 // The photo surface shares a crop while the rings retain their original coordinates.
 await page.evaluate(()=>{
  state.homePanels.overview=true;
  const canvas=document.createElement('canvas');
  state.personalPhotos={'photo-test':canvas.toDataURL('image/jpeg')};
  state.homeBackground={photoId:'photo-test',x:24,y:38,zoom:1.3};
  state.homeAppearance=cleanHomeAppearance({ringArea:'photo',rings:{overall:{x:32,y:45,size:1}}});
  render();
 });
 assert.equal(await grove.count(),0);assert.equal(await wall.isVisible(),false);
 const overall=page.locator('.home-week-card [data-ring-id="overall"]');
 const position=async()=>overall.evaluate(el=>el.style.left);
 const left=await position();assert(left);
 const toggle='[data-home-panel="overview"]';
 await click(toggle);await page.waitForSelector('.home-week-card[data-folded=true]');
 assert.equal(await page.locator('.home-week-card [data-ring-id]').count(),6);
 await click(toggle);await page.waitForSelector('.home-week-card[data-folded=false]');
 assert.equal(await position(),left);
 assert(await scene.evaluate(el=>{const photo=getComputedStyle(el,'::before');return photo.backgroundPosition==='24% 38%'&&photo.backgroundImage.includes('data:image/jpeg')&&photo.transform.startsWith('matrix(1.3,')}));
 await click('.home-settings');assert.equal(await page.evaluate(()=>tab),'more');
 await page.evaluate(()=>{tab='home';render()});
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:824});
  await page.evaluate(()=>{state.firstName='AlexandriaJosephineLongname';render()});
  assert(await page.locator('.home-friend').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.getBoundingClientRect().bottom<=document.querySelector('.home-week-card').getBoundingClientRect().top));
 }
 await page.setViewportSize({width:384,height:824});
 await page.evaluate(()=>{state.firstName='Alex';state.sleepSpace.ghost=false;render()});
 assert.equal(await page.locator('.home-friend').count(),0);
 assert.match(await page.innerText('.home-greeting'),/Alex/);
 await page.evaluate(()=>{state.sleepSpace.ghost=true;render()});
 await page.evaluate(()=>{tab='more';render()});
 const shot=async name=>{if(process.env.REVIEW)await page.screenshot({path:'/tmp/'+name+'.png'})};
 fs.mkdirSync('test-results',{recursive:true});
 await page.screenshot({path:'test-results/home-appearance-more.jpg'});
 await click('.more-personalize>summary');
 assert.equal(await page.locator('.more-personalize [data-style]').count(),0);
 await click('[data-home-arrange-open]');
 await click('[data-style=regular]');
 await click('[data-home-arrange-done]');
 assert.equal(await page.evaluate(()=>state.homeRingStyle),'regular');
 await page.evaluate(()=>{tab='home';render()});
 assert.equal(await page.locator('.glow-rings,.home-week-footer').count(),0);
 await page.evaluate(()=>{tab='more';render()});
 await click('.more-personalize>summary');
 await click('[data-home-arrange-open]');
 await click('[data-style=glow]');
 await click('[data-home-arrange-done]');
 await page.evaluate(()=>{tab='more';render()});
 await click('.more-personalize>summary');
 await page.screenshot({path:'test-results/home-appearance-personalize.jpg'});
 await click('[data-home-arrange-open]');await click('[data-editor-tab=appearance]');
 await click('[data-home-background]');
 await click('[data-background-default]');
 for(const [mode,accent] of [['light','emerald'],['dark','lavender'],['dark','emerald']]){
  await page.evaluate(p=>applyAppAppearance(p),{mode,accent});
  assert(await page.locator('[data-background-default]').evaluate(el=>getComputedStyle(el).backgroundImage.includes('forest/')));
  await page.screenshot({path:'test-results/home-appearance-picker-'+mode+'-'+accent+'.jpg'});
 }
 await click('[data-background-cancel]');
 await click('[data-home-arrange-cancel]');
 await page.evaluate(()=>{tab='home';render()});
 assert.equal(await page.locator('.glow-rings [data-arc]').count(),6);
 await page.evaluate(()=>{tab='more';render()});
 await click('.profile-preferences>summary');
 for(const [mode,accent] of [['light','emerald'],['dark','lavender'],['dark','emerald']]){
  await page.evaluate(p=>applyAppAppearance(p),{mode,accent});
  const units=page.locator('.profile-preferences .unit-choices');
  await units.scrollIntoViewIfNeeded();
  assert.equal(await units.locator('[aria-pressed=true]').count(),1);
  assert(await units.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.screenshot({path:'test-results/home-appearance-profile-'+mode+'-'+accent+'.jpg'});
 }
 await click('.profile-preferences>summary');
 await shot('more');await click('[data-go=my-account]');await shot('account');
 await click('#ez-settings summary');await click('#change-save');await shot('confirmation');await click('dialog.ez-confirm button[value=cancel]');
 assert.equal(await page.evaluate(()=>localStorage.getItem(EzpzEntry.key+':consent')),'allow');
 await page.evaluate(()=>{tab='more';render()});await click('[data-go=membership]');await page.waitForSelector('.ez-scenery');
 await click('#preview-membership');await page.locator('#another-reason img').evaluate(img=>img.decode());await shot('offers');
 for(const [kind,price] of [['annual','$29.99'],['monthly','$3.99']]){
  await click('#rate-'+kind);
  const lines=await page.evaluate(()=>Array.from({length:26},()=>{
   const b=document.querySelector('#another-reason'),line=b.querySelector('strong').textContent;b.click();return line;
  }));
  assert.equal(new Set(lines.slice(0,25)).size,25);
  assert.notEqual(lines[24],lines[25]);
  assert(lines.every(line=>line.includes(price)));
 }
 await click('#rate-monthly');await click('#choose-plan');await page.getByText('Preview only. No purchase was made.').waitFor();
 await click('#end-preview');await page.getByText('Full access').waitFor();
 await page.evaluate(()=>{tab='more';render()});await click('[data-go=account-privacy]');await shot('privacy');
 await page.evaluate(()=>state.logs.push({date:'2026-10-20',title:'Leg Day A',exercises:[{name:'Goblet squat',reps:'11, 11, 11'}]}));
 await click('#view-records');await page.locator('.ez-records summary').filter({hasText:'Training'}).click();
 await page.getByText(/Leg Day A.*Goblet squat/).waitFor();assert.equal(await page.locator('.ez-records pre').count(),0);
 await click('.ez-confirm button');
 await page.evaluate(()=>{tab='more';render()});await click('.more-personalize summary');
 await page.locator('#rename-ghost img').evaluate(img=>img.decode());
 await page.screenshot({path:'test-results/home-appearance-more-friends.jpg'});
 await click('#rename-ghost');
 assert.equal(await page.inputValue('#nickname'),'Boo');
 assert.equal(await page.inputValue('#fox-name'),'Scout');
 await page.locator('.walker img').evaluate(img=>img.decode());
 await page.screenshot({path:'test-results/home-appearance-companions.jpg',quality:95});
 await click('#guide-on');await click('#with');assert.equal(await page.evaluate(()=>tab==='more'&&state.sleepSpace.ghost===false),true);
 await page.evaluate(()=>{tab='home';render()});
 assert(await page.locator('.header-more').isVisible());
 assert.equal(await page.locator('.editor-gear,.home-settings').count(),0);
 await page.evaluate(()=>{tab='more';render()});
 await page.evaluate(()=>EzpzEntry.flush());
 await page.evaluate(()=>{delete localStorage.cloud;localStorage.testUser='userB'});
 await page.reload();await click('#local');await page.waitForSelector('#intro-setup-first-name');
 assert.equal(await page.inputValue('#intro-setup-first-name'),'');
 await page.addInitScript(()=>{window.EzpzWalkthrough=localStorage.build});
 const normal=await page.evaluate(()=>{localStorage.build='one';localStorage.cloud='protected';return localStorage.getItem('ezpz.android.userA')});
 await page.reload();await page.waitForSelector('.google-start');
 await page.evaluate(()=>localStorage['ezpz.walk.auth']='userA');
 await page.reload();await click('#local');await page.waitForSelector('#intro-setup-first-name');
 assert.equal(await page.inputValue('#intro-setup-first-name'),'');
 await page.fill('#intro-setup-first-name','New');await choose('sex','female');await click('#ownMode');
 for(const [k,v] of Object.entries({age:34,height:176,weight:75}))await page.fill('#intro-setup-'+k,String(v));
 for(const [k,v] of Object.entries({protein:150,carbs:230,fat:80}))await page.fill('#ownMacros [name='+k+']',String(v));
 await click('#advance');await click('[data-review=calories]');
 await page.fill('.startMacro [name=protein]','160');await click('.startMacro .startCTA');
 await click('#accept180');
 assert.deepEqual(await page.evaluate(()=>[target().calories,state.nutritionTargets.source,state.nutritionAssessment]),[2280,'manual',null]);
 await click('#guide-on');await click('#with');await page.reload();await page.waitForFunction(()=>EzpzEntry.ready);
 assert.equal(await page.evaluate(()=>state.firstName),'New');
 assert.equal(await page.getAttribute('#forest-intro .fi-dots','aria-label'),'Slide 1 of 3');
 assert.equal(await page.locator('#forest-intro .fi-art img').getAttribute('src'),'./fitness-app/forest/g179-6.webp');
 await click('#forest-intro .fi-skip');
 assert.equal(await page.locator('.first196').count(),0);
 for(const [guide,fox,total] of [[false,false,2],[true,false,6],[false,true,3]]){
  await page.evaluate(([guide,fox])=>{
   state.sleepSpace.ghost=guide;state.foxEnabled=fox;tab='more';render();
   document.querySelector('#replay-welcome').click();
  },[guide,fox]);
  assert.equal(await page.getAttribute('#forest-intro .fi-dots','aria-label'),'Slide 1 of '+total);
  if(!guide&&!fox){
   assert(await page.locator('.fi-manual').isVisible());
   await click('.fi-manual');await click('.fi-main');
  }else await click('#forest-intro .fi-skip');
  assert.equal(await page.locator('.first196').count(),0);
 }
 assert.equal(await page.locator('#forest-intro').count(),0);
 await page.evaluate(()=>localStorage.build='two');await page.reload();await page.waitForSelector('.google-start');
 assert.equal(await page.evaluate(()=>localStorage.getItem('ezpz.walk.ezpz.android.userA')),null);
 assert.equal(await page.evaluate(()=>localStorage.getItem('ezpz.android.userA')),normal);
 assert.equal(await page.evaluate(()=>localStorage.cloud),'protected');
 console.log('PASS: Android welcome, consent, setup, companion, recovery and account switching with mocked services');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
