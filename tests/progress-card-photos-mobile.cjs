const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.html')?'text/html':f.endsWith('.svg')?'image/svg+xml':'application/octet-stream'});res.end(e?'':b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();try{for(const width of [320,390,430]){
 const page=await browser.newPage({viewport:{width,height:900},timezoneId:'America/New_York'}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.dismiss());await page.goto('http://127.0.0.1:'+server.address().port+'/fitness.html');
 await page.evaluate(()=>{state.profile={goal:'maintain',level:'Beginner',equipment:'gym',days:3,age:35,weight:80,height:180,sex:'male'};state.foodLog=[];for(let i=1;i<=14;i++){const date=datePlus(foodDate(),-i);state.sleepLog={...state.sleepLog,[date]:480};state.zoneLog={...state.zoneLog,[date]:i%3!==0};state.foodLog.push({id:'test-'+i,date,name:'Meal',servings:1,macros:[1900+i*10,150,200,60]})}save();tab='progress';trendCategory='';render()});
 assert(await page.locator('body > header.row').isHidden());
 const shortcut=index=>page.locator('[data-progress-shortcut="'+index+'"]');
 const track=page.locator('.progress-hub-track');
 const centered=()=>track.locator('.is-centered').getAttribute('data-progress-cover');
 const back=()=>page.locator('[data-trend-back]').click();
 assert.equal(await centered(),'2');
 await track.press('ArrowLeft');
 assert.equal(await centered(),'1');
 assert(await page.locator('.ezpz-progress-grid').isVisible());
 await track.evaluate(el=>{el.scrollLeft=0});
 await page.waitForFunction(()=>document.querySelector('.progress-hub-cover.is-centered')?.dataset.progressCover==='0');
 assert(await page.locator('.ezpz-progress-grid').isVisible());
 const capture182=async name=>{
  if(width!==390)return;
  fs.mkdirSync('test-results',{recursive:true});
  await page.locator('#screen img').evaluateAll(images=>Promise.all(images.filter(i=>i.getBoundingClientRect().width).map(i=>i.decode())));
  await page.waitForTimeout(170);
  await page.screenshot({path:'test-results/progress-card-'+name+'182.jpg',quality:93});
 };
 const original=await page.evaluate(()=>{
   const saved=structuredClone(state),today=foodDate();
   const dates=Array.from({length:16},(_,i)=>datePlus(today,i-16));
   const goal=target();
   assertBadgeStart();
   state.progressAchievements={'7h-sleep':dates[0]};
   state.progressStreakAwards={training:[dates[0]]};
   state.progressBadgeStart=dates[0];
   state.progressSeasonAwards={training:[dates[0]]};
   function assertBadgeStart(){if(saved.progressBadgeStart!==today)throw Error('Badge cutoff was not initialized at startup')}
   state.zoneLog=Object.fromEntries(dates.map(date=>[date,true]));
   state.sleepLog=Object.fromEntries(dates.map(date=>[date,cleanSleepGoal(state.sleepGoal)]));
   state.logs=dates.map(date=>({workoutId:'streak-'+date,date:date+'T12:00:00',title:'Workout',completionOnly:true,exercises:[]}));
   state.foodLog=dates.map((date,i)=>({id:'food-'+date,date,name:'Meal',servings:1,macros:[goal.calories,goal.protein+(i===15?goal.protein*.051:0),goal.carbs,goal.fat]}));
   state.wellnessRecords=dates.map(date=>({metric:'steps',date,source:'manual',externalId:'steps-'+date,unit:'count',value:10000,updatedAt:date+'T20:00:00Z'}));
   return saved;
 });
 await shortcut(4).click();
 assert(await page.getByRole('heading',{name:'Your Journey'}).isVisible());
 assert(await page.locator('.progress-page-companion').isVisible());
 assert.equal(await page.getByText('Recent badges',{exact:true}).count(),0);
 assert.equal(await track.count(),0);
 assert.equal(await page.evaluate(()=>state.progressSeasonAwards.ezpz.length),2);
 assert.equal(await page.locator('.progress-streak-grid [data-achievement="calories"] small').innerText(),'0 / 7 days');
 assert.equal(await page.locator('.progress-streak-grid [data-achievement="training"] small').innerText(),'2 / 7 days');
 await page.getByRole('button',{name:'Achievements',exact:true}).click();
 assert.equal(await page.locator('.progress-streak-grid [data-achievement]').count(),6);
 await capture182('trophy');
 await page.locator('.progress-streak-grid [data-achievement="calories"]').click();
 const badge=page.getByRole('dialog',{name:'Eat'});
 assert.match(await badge.innerText(),/within 5%/);
 assert(await badge.getByRole('progressbar').isVisible());
 await badge.getByRole('button',{name:'Close'}).click();
 await page.getByRole('button',{name:'Badge History',exact:true}).click();
 assert.equal(await page.getByText('Earlier badges',{exact:false}).count(),0);
 assert.equal(await page.locator('.progress-badge-month li:has(img)').count(),12);
 await capture182('collection');
 await page.locator('.progress-badge-month li button').first().click();
 assert.match(await page.locator('.progress-badge-dialog small').innerText(),/Earned/);
 await page.locator('.progress-badge-dialog button').click();
 if(width===390){
  await page.evaluate(()=>{
   state.progressBadgeStart=foodDate();state.progressSeasonAwards={};render();
  });
  await capture182('empty');
  await page.locator('[data-show-trails]').click();
  const assets={calories:'eat-chef-companion',sleep:'sleep-nightcap',training:'train-complete',zone:'zone-after',steps:'fox-5',ezpz:'zone-companion'};
  for(const [kind,art] of Object.entries(assets)){
   await page.evaluate(kind=>{
    const days=Array.from({length:5},(_,i)=>datePlus(foodDate(),-i-1)),g=target();
    const use=k=>kind===k||kind==='ezpz';
    state.progressBadgeStart=days.at(-1);
    state.logs=use('training')?days.map(date=>({workoutId:'demo-'+date,date:date+'T12:00:00',title:'Training',completionOnly:true,exercises:[]})):[];
    state.sleepLog=use('sleep')?Object.fromEntries(days.map(d=>[d,480])):{};
    state.foodLog=use('calories')?days.map(date=>({id:'food-'+date,date,name:'Food',servings:1,macros:[g.calories,g.protein,g.carbs,g.fat]})):[];
    state.zoneLog=use('zone')?Object.fromEntries(days.map(d=>[d,true])):{};
    state.wellnessRecords=use('steps')?days.map(date=>({metric:'steps',date,source:'manual',externalId:'steps-'+date,unit:'count',value:10200,updatedAt:date+'T20:00:00Z'})):[];
    render();
   },kind);
   assert.equal(await page.locator('.forestTrail').getAttribute('data-scene'),kind);
   assert.equal(await page.locator('.trailSteps .lit').count(),5);
   assert((await page.locator('.trailRunner').getAttribute('src')).endsWith('/'+art+'.webp'));
   await capture182(kind);
  }
  await page.evaluate(()=>{
   state.progressBadgeStart=datePlus(foodDate(),-7);
   for(const n of [6,7])state.zoneLog[datePlus(foodDate(),-n)]=true;
   render();
  });
  assert.equal(await page.locator('.trailWon[data-scene=zone]').count(),1);
  await page.evaluate(()=>render());
  assert.equal(await page.locator('.trailWon').count(),0);
  await page.evaluate(()=>{
   state.progressBadgeStart=datePlus(foodDate(),-380);
   state.progressSeasonAwards={calories:[1,4,7,10].map(m=>datePlus(foodDate(),-m*30)).sort()};
   render();
  });
  await page.locator('[data-milestone-tab=history]').click();
  assert.equal(await page.locator('[data-season]').evaluateAll(nodes=>new Set(nodes.map(n=>n.dataset.season)).size),4);
  await capture182('seasons');
 }
 await page.evaluate(saved=>{state=saved;save()},original);
 await back();
 assert.equal(await centered(),'4');
 await track.press('ArrowLeft');
 await track.locator('.is-centered').click();
 assert(await page.getByRole('heading',{name:'History',exact:true}).isVisible());
 await capture182('archive');
 await page.getByRole('button',{name:'Workout history',exact:true}).click();
 assert(await page.locator('.progress-workout-history-cover').isVisible());
 await page.getByRole('button',{name:'Back to History'}).click();
 await page.getByRole('button',{name:'Sleep history',exact:true}).click();
 assert(await page.locator('.progress-history-detail[data-pillar=sleep]').isVisible());
 await page.getByRole('button',{name:'Back to History'}).click();

 await page.getByRole('button',{name:'Body weight'}).click();
 assert(await page.getByRole('heading',{name:'Body',exact:true}).isVisible());
 assert.equal(await page.locator('[data-body-tab]').evaluateAll(tabs=>new Set(tabs.map(tab=>tab.offsetTop)).size),1);
 await page.locator('#body-weight-input').fill('78.9');
 await page.getByRole('button',{name:'Increase weight'}).click();
 assert.equal(await page.locator('#body-weight-input').inputValue(),'79');
 await page.getByRole('button',{name:'Log weight'}).click();
 assert(await page.locator('.progress-body-card svg').isVisible());
 await page.locator('.progress-weigh-ins > summary').click();
 const entry=page.locator('.progress-weigh-entry').first();
 assert.equal(await entry.locator('form').isVisible(),false);
 await entry.locator('summary').click();
 assert(await entry.getByRole('button',{name:'Save'}).isVisible());
 await page.getByRole('button',{name:'Measurements',exact:true}).click();
 await page.locator('.progress-measurement-date input').click();
 await page.locator('.progress-measurement-calendar [aria-current=date]').click();
 await page.locator("#app-calendar").waitFor({state:"detached"});
 await page.getByLabel('Waist (cm)').fill('83.5');
 await page.getByRole('button',{name:'Save measurements'}).click();
 assert(await page.getByText('Waist 83.5 cm',{exact:true}).isVisible());
 await page.getByRole('button',{name:'Photos',exact:true}).click();
 assert(await page.getByText('No progress photos yet.').isVisible());
 await page.locator('[data-photo-kind=body-progress] input').first().setInputFiles(path.join(root,'home-images/progress-steps.jpg'));
 await page.locator('[data-photo-apply]').click();
 await page.locator('.personal-photo-dialog').waitFor({state:'detached'});
 assert(await page.locator('.progress-body-photos img').isVisible());
 assert(await page.evaluate(()=>Boolean(state.personalPhotos[state.bodyPhotos[0].photoId])));
 await page.getByRole('button',{name:'Delete photo',exact:true}).click();
 const deletion=page.getByRole('dialog',{name:'Delete this progress photo?'});
 await deletion.getByRole('button',{name:'Cancel'}).click();
 assert(await page.locator('.progress-body-photos img').isVisible());
 await page.getByRole('button',{name:'Delete photo',exact:true}).click();
 await deletion.getByRole('button',{name:'Delete photo'}).click();
 assert(await page.getByText('No progress photos yet.').isVisible());


 await page.getByRole('button',{name:'Back to History'}).click();
 assert(await page.getByRole('heading',{name:'History',exact:true}).isVisible());

 await back();
 assert.equal(await centered(),'3');
 await shortcut(2).click();
 assert(await page.getByRole('heading',{name:'Insights'}).isVisible());
 const insight=page.locator('.ins156');
 for(const period of ['month','6months','week']){
  await insight.locator('[data-trend-period="'+period+'"]').click();
  assert(await insight.locator('[data-trend-period="'+period+'"][aria-pressed=true]').isVisible());
 }
 await insight.locator('[data-trend-shift="1"]').click();
 await insight.locator('[data-trend-shift="-1"]').click();
 await insight.locator('summary').click();
 assert.equal(await insight.locator('.break156 [data-trend-category]').count(),5);
 assert(await insight.locator('.break156').getByText('Eat',{exact:true}).isVisible());
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await insight.locator('.break156 [data-trend-category=sleep]').click();
 assert(await page.getByRole('button',{name:'Back to Insights'}).isVisible());
 await back();
 await back();
 assert.equal(await shortcut(0).count(),0);
 assert.deepEqual(await page.locator('[data-progress-shortcut]').evaluateAll(nodes=>nodes.map(node=>node.dataset.progressShortcut)),['1','4','2','3']);
 await track.locator('[data-progress-cover="0"]').click();
 assert(await page.locator('.soft-progress-detail').isVisible());
 await back();
 assert.equal(await centered(),'0');
 await track.press('ArrowRight');
 await track.press('ArrowRight');
 assert.equal(await page.locator('.progress-hub-metric').count(),5);
 assert.equal(await page.locator('.progress-hub-metric .trend-mini-wrap:visible').count(),0);
 assert.equal(await page.locator('.progress-hub-overall').count(),0);
 const ghost=page.getByRole('button',{name:'Another thought'});
 const speech=page.locator('[data-progress-insight]');
 const topics=[];
 for(let i=0;i<6;i++){topics.push((await speech.getAttribute('aria-label')).split(' insight.')[0]);await ghost.click()}
 assert.deepEqual([...topics].sort(),['Eat','Overall','Sleep','Steps','Train','Zone']);
 const ghostScenarios=await page.evaluate(()=>{
  const saved=JSON.stringify(state),today=foodDate(),latest=datePlus(today,-1),prior=datePlus(today,-2);
  try{
   const calories=target().calories;
   state.foodLog=[latest,prior].map(date=>({id:'eat-'+date,date,name:'Meal',servings:1,macros:[calories,150,200,60]}));
   state.logs=[{workoutId:'logged',date:prior+'T12:00:00',title:'Workout',completionOnly:true,exercises:[]}];
   state.zoneLog={};
   state.wellnessSettings={stepGoal:10000};
   const steps=(date,value)=>({metric:'steps',date,source:'manual',externalId:'steps-'+date,unit:'count',value,updatedAt:date+'T20:00:00Z'});
   state.wellnessRecords=[steps(prior,11000)];
   const cross=progressGhostMessages(trendData('overall'));
   state.wellnessRecords=[steps(latest,7200)];
   const short=progressGhostMessages(trendData('overall')).messages.steps;
   state.wellnessRecords=[steps(latest,10200)];
   const met=progressGhostMessages(trendData('overall')).messages.steps;
   return {first:cross.first,zone:cross.messages.zone,missing:cross.messages.steps,short,met};
  }finally{state=JSON.parse(saved)}
 });
 assert.equal(ghostScenarios.first,'zone');
 assert.match(ghostScenarios.zone,/Workouts logged and meals near target/);
 assert.equal(ghostScenarios.missing,await page.evaluate(()=>EzpzCoach.say('progress.noSteps')));
 assert.match(ghostScenarios.short,/2,800 steps shy/);
 assert.match(ghostScenarios.met,/Goal met/);
 await shortcut(1).click();
 assert(await page.getByRole('heading',{name:'My Goals',exact:true}).isVisible());
 assert.equal(await page.locator('.glTile').count(),5);
 if(width===390)await page.screenshot({path:'test-results/progress-card-goals.jpg'});
 await page.locator('[data-adjust=calories]').first().click();
 const goals=page.getByRole('dialog',{name:'Edit goals'});
 await goals.getByRole('button',{name:/Macro Adjuster/}).click();
 assert(await page.getByRole('heading',{name:'Your nutrition targets'}).isVisible());
 await page.locator('#nutrition-manual [name=protein]').fill('150');
 await page.locator('#nutrition-manual [name=carbs]').fill('230');
 await page.locator('#nutrition-manual [name=fat]').fill('80');
 await page.locator('#nutrition-manual button[type=submit],#nutrition-manual button.primary').click();
 assert.match(await page.locator('.glTile[data-adjust=calories]').innerText(),/2,240 kcal/);
 await page.locator('[data-adjust=sleep]').click();
 await goals.getByRole('checkbox',{name:'Sleep'}).uncheck();
 await goals.locator('[name=hours]').fill('7');
 await goals.locator('[name=minutes]').fill('30');
 await goals.getByRole('button',{name:'Save goal'}).click();
 for(const [key,n] of [['zone',4],['training',7]]){
  await page.locator('[data-adjust='+key+']').click();
  await goals.locator('[name=amount]').fill(String(n));
  await goals.getByRole('button',{name:'Save goal'}).click();
 }
 assert.match(await page.locator('[data-adjust=training]').innerText(),/7 workouts/);
 assert.equal(await page.evaluate(()=>progressGhostMessages(trendData('overall')).messages.training===EzpzCoach.say('progress.noTraining')),true);
 assert.match(await page.evaluate(()=>{
  const previous=state.sleepSpace;
  try{state.sleepSpace={...previous,ghost:false};return progressGhostMessages(trendData('overall')).messages.training}
  finally{state.sleepSpace=previous}
 }),/of 7 workouts logged/);
 assert.equal(await page.evaluate(()=>{onboarding();const days=screen.querySelector('#setup-days').value;render();return days}),'7');
 assert.equal(await page.locator('.glTile').count(),4);
 assert.match(await page.locator('[data-adjust=zone]').innerText(),/4 check-ins/);
 assert.equal(await page.evaluate(()=>state.sleepGoal),450);
 await page.locator('[data-adjust=steps]').click();
 if(width===390)await page.screenshot({path:'test-results/progress-card-goal-editor.jpg'});
 await goals.locator('[data-cancel]').click();
 await page.reload();
 await page.evaluate(()=>{tab='progress';trendCategory='';render()});
 await shortcut(1).click();
 assert.equal(await page.locator('.glTile').count(),4);
 await back();
 await page.evaluate(()=>{
  window.beforeCustom=JSON.stringify(state);
  state.planName='Summer Cut';state.planCard={sleep:480,steps:10000,gallery:1};
  state.plannerStart=foodDate();state.plannerDays=7;state.planDailyGoals={};
  tab='planner';render();
 });
 if(width===390)await page.screenshot({path:'test-results/progress-card-plan-link.jpg'});
 await page.locator('[data-my-goals]').click();
 assert.equal(await page.locator('.glHero strong').textContent(),'Summer Cut');
 assert(await page.locator('[data-locked=steps]').isDisabled());
 assert(await page.locator('[data-adjust=zone]').isEnabled());
 assert.equal(await page.evaluate(()=>effectiveSleepGoal()),480);
 if(width===390)await page.screenshot({path:'test-results/progress-card-custom-goals.jpg'});
 await page.locator('[data-live-plan]').click();
 assert.equal(await page.locator('[data-draft-save]').count(),1);
 await page.locator('[data-plan-dialog-close]').last().click();
 await page.locator('.pe-sheet[open] button[value=discard]').click();
 await page.locator('#plan-manager-dialog').waitFor({state:'detached'});
 assert.equal(await page.locator('.glHero strong').textContent(),'Summer Cut');
 await page.evaluate(()=>{state=JSON.parse(window.beforeCustom);render()});
 assert.equal(await page.evaluate(()=>effectiveSleepGoal()),450);
 await page.locator('.glTop [data-go=planner]').click();
 await page.evaluate(()=>{tab='progress';trendCategory='';render()});
 const before=await page.evaluate(()=>JSON.stringify(state));const ids=['overall','calories','sleep','training','zone','steps'];assert.equal(await page.locator('.progress-card-photo').count(),5);assert.equal(new Set(await page.locator('.progress-card-photo').evaluateAll(ns=>ns.map(n=>n.src))).size,5);
 const text=await page.locator('.progress-hub-metric .trend-card-copy,.progress-hub-metric .trend-mini-wrap').allTextContents();for(const id of ids){await page.locator('[data-trend-category='+id+']').click();assert(await page.locator('.soft-progress-detail').isVisible());assert(await page.locator('.progress-ghost-detail p').isVisible());{assert(await page.locator('.progress-pillar-detail .progress-plot .trend-detail-stats').isVisible());assert.equal(await page.locator('.trend-point-picker').count(),0);await page.locator('[data-trend-point="0"]').press('End');assert.equal(await page.locator('[data-trend-point="6"]').getAttribute('aria-pressed'),'true');}await page.locator('[data-trend-back]').click()}
 assert.equal(await page.evaluate(()=>JSON.stringify(state)),before,'Rendering/photos preserve existing data');
 const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow');await fits();
 if(width===390){fs.mkdirSync(path.join(root,'test-results'),{recursive:true});await page.screenshot({path:path.join(root,'test-results/progress-card-photos-390.jpg'),fullPage:true})}
 await page.locator('.progress-hub-settings:not([open]) > summary').click();await page.locator('[data-edit-progress]').click();assert.equal(await page.locator('[data-progress-card]').count(),6);await page.waitForFunction(()=>[...document.querySelectorAll('.progress-card-photo')].every(i=>i.complete&&i.naturalWidth>0));assert.equal(await page.locator('[data-trend-category]').count(),0,'Edit taps do not navigate into charts');
 const open=async id=>{await page.locator('[data-progress-card='+id+']').click();assert(await page.locator('#home-background-dialog').isVisible());assert.equal(await page.locator('body').getAttribute('data-view'),'progress');assert(await page.locator('[data-background-dim]').isVisible())};
 await open('sleep');await page.locator('[data-background-dim]').fill('0.4');await page.locator('[data-background-close]').click();assert.equal(await page.evaluate(()=>JSON.stringify(state)),before,'Cancel retains all data');
 const photo={name:'my-photo.jpg',mimeType:'image/jpeg',buffer:fs.readFileSync(path.join(root,'home-images/progress-steps.jpg'))};await open('sleep');await page.locator('[data-photo-kind=progress] input').setInputFiles(photo);await page.locator('[data-photo-apply]').click();await page.locator('.personal-photo-dialog').waitFor({state:'detached'});await page.locator('[data-background-crop] summary').click();await page.locator('[data-background-field=zoom]').fill('1.4');await page.locator('[data-background-field=x]').fill('25');await page.locator('[data-background-dim]').fill('0.4');assert.equal(await page.evaluate(()=>JSON.stringify(state)),before,'Upload/crop/dimming are a draft');
 if(width===390)await page.locator('#home-background-dialog').screenshot({path:path.join(root,'test-results/progress-card-photo-editor-390.jpg')});await page.locator('[data-background-save]').click();const saved=await page.evaluate(()=>JSON.parse(JSON.stringify(state.progressCardBackgrounds.sleep)));assert.equal(saved.zoom,1.4);assert.equal(saved.x,25);assert.equal(saved.dim,.4);assert(saved.photoId);assert((await page.locator('[data-progress-card=sleep] .progress-card-photo').getAttribute('src')).startsWith('data:image/jpeg'));assert((await page.locator('[data-progress-card=sleep] .progress-card-photo').getAttribute('style')).includes('scale(1.4)'));
 assert.equal(await page.evaluate(()=>state.progressBackgrounds?.sleep?.photoId||''),'','Main Sleep photo remains independent');assert.deepEqual(await page.locator('.progress-hub-metric .trend-card-copy,.progress-hub-metric .trend-mini-wrap').allTextContents(),text,'Values and chart text preserved');
 await open('zone');await page.locator('[data-background-dim]').fill('0.8');await page.locator('[data-background-save]').click();assert.equal(await page.evaluate(()=>state.progressCardBackgrounds.sleep.dim),.4);assert.equal(await page.evaluate(()=>state.progressCardBackgrounds.zone.dim),.8);
 await page.locator('.progress-hub-settings:not([open]) > summary').click();await page.locator('[data-edit-progress]').click();assert.equal(await page.locator('[data-trend-category]').count(),6);await page.reload();await page.evaluate(()=>{tab='progress';trendCategory='';render()});assert.deepEqual(await page.evaluate(()=>state.progressCardBackgrounds.sleep),saved);assert.deepEqual(await page.evaluate(()=>restoredState(JSON.parse(JSON.stringify(state))).progressCardBackgrounds),await page.evaluate(()=>state.progressCardBackgrounds));
 await page.locator('.progress-hub-settings:not([open]) > summary').click();await page.locator('[data-edit-progress]').click();await open('sleep');await page.locator('[data-background-default]').click();const stored=await page.evaluate(()=>JSON.stringify(state));await page.evaluate(()=>{window.oldSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')}});await page.locator('[data-background-save]').click();assert.equal(await page.evaluate(()=>JSON.stringify(state)),stored,'Failed save rolls back crop, photo and dimming');assert(await page.locator('#home-background-dialog').isVisible());await page.evaluate(()=>Storage.prototype.setItem=window.oldSet);await page.locator('[data-background-save]').click();assert.equal(await page.evaluate(()=>state.progressCardBackgrounds.sleep.photoId),'');assert.equal(await page.evaluate(()=>state.progressCardBackgrounds.sleep.dim),.65);assert.equal(await page.evaluate(id=>!!state.personalPhotos[id],saved.photoId),false);assert.equal(await page.evaluate(()=>state.progressCardBackgrounds.zone.dim),.8);await fits();await page.locator('.progress-hub-settings:not([open]) > summary').click();await page.locator('[data-edit-progress]').click();await page.locator('[data-trend-category=sleep]').click();assert(await page.locator('.soft-progress-detail').isVisible());assert.deepEqual(errors,[]);
 await page.evaluate(()=>{
  tab='movement';trendCategory='';movementSelectedDate='';
  const today=foodDate(),prior=datePlus(today,-1);
  state.wellnessSettings={stepGoal:8000,stepBank:{rules:{[prior]:{goal:8000,enabled:true}}}};
  state.foxEnabled=true;
  state.wellnessRecords=[9921,15716,11642,12350,11562,10400,4455].map((value,i)=>{
   const date=datePlus(today,i-6);
   return {metric:'steps',date,source:'manual',externalId:'steps-'+date,unit:'count',value,updatedAt:date+'T20:00:00Z'};
  });
  render();window.scrollTo(0,0);
 });
 const creekShot=async name=>{
  await page.waitForTimeout(300);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.screenshot({path:'test-results/progress-card-steps184-'+name+width+'.jpg',quality:92,fullPage:true});
 };
 assert.equal(await page.locator('.foxBars button').count(),7);
 assert.equal(await page.locator('.foxLandscape b').innerText(),'56%');
 await creekShot('ready');
 await page.locator('.foxBars button').first().click();
 assert.match(await page.locator('.creekSheet').innerText(),/9,921/);
 await creekShot('sheet');
 await page.locator('.creekSheet .creekSave').click();
 assert.equal(await page.locator('#movement-date').inputValue(),await page.evaluate(()=>datePlus(foodDate(),-6)));
 await creekShot('log');
 await page.locator('.creekCover button').click();
 assert.equal(await page.locator('.creekGrid button').count(),4);
 await page.locator('[data-use-step-bank="top-up"]').click();
 assert.equal(await page.locator('.foxLandscape b').innerText(),'86%');
 assert.equal(await page.locator('.foxLandscape strong').innerText(),'6,855');
 assert.equal(await page.locator('.foxBars button span').last().innerText(),'4,455');
 assert.equal(await page.locator('[data-use-step-bank]').count(),0);
 await creekShot('spent');
 const tile=n=>page.locator('[data-creek="'+n+'"]');
 await tile(2).click();
 assert(await page.locator('.progress-history-detail[data-pillar=steps]').isVisible());
 await page.locator('[aria-label="Back to Steps"]').click();
 await tile(3).click();
 await creekShot('source');
 await page.evaluate(()=>window.ezpzAndroidBack());
 await tile(0).click();
 const picker=page.locator('.glEdit[open]');
 await picker.locator('[name=amount]').fill('10000');
 await picker.locator('[name=overall]').click();
 const enabled=await picker.locator('[name=overall]').isChecked();
 await creekShot('goal');
 await picker.locator('[type=submit]').click();
 assert.deepEqual(await page.evaluate(()=>[tab,effectiveStepGoal(),stepBankLedger().capacity,state.includeStepsInOverall]),['movement',10000,4000,enabled]);
 await tile(2).click();
 await page.evaluate(()=>window.ezpzAndroidBack());
 assert(await tile(0).isVisible());
 assert.deepEqual(errors,[]);
 await page.close();console.log('PASS Progress card photos '+width+': default photos, original routes/values, edit/upload/crop/dimming, independent saves, Cancel/default/reload/backup/quota');
 }}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});


