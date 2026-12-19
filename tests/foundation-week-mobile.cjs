const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-results');fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}fs.readFile(file,(e,b)=>{if(e){res.writeHead(404);res.end();return}res.setHeader('Content-Type',file.endsWith('.html')?'text/html':file.endsWith('.json')?'application/json':file.endsWith('.css')?'text/css':file.endsWith('.js')?'application/javascript':file.endsWith('.webp')?'image/webp':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.png')?'image/png':file.endsWith('.jpg')?'image/jpeg':'text/plain');res.end(b)})});
const key='ezpz-fitness-pilot-1',fixture={profile:{goal:'maintain',level:'Beginner',equipment:'home',days:3,age:35,weight:80,height:180,sex:'male'},logs:[],weights:[],shopping:['Olive oil — 7 g'],workoutLayoutVersion:2,selectedWorkout:'push-a'};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();try{for(const width of [320,390,430]){const context=await browser.newContext({viewport:{width,height:844},timezoneId:'America/New_York',isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await context.addInitScript(({key,fixture})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(fixture))},{key,fixture});await page.goto('http://127.0.0.1:'+server.address().port+'/fitness.html');await page.waitForFunction(()=>document.querySelector('link[href$="home-background.css"]')?.sheet);await page.evaluate(()=>{const today=foodDate(),now=new Date(),monday=new Date(now);monday.setDate(now.getDate()-(now.getDay()+6)%7);const start=monday.toLocaleDateString('en-CA');state.foodLog=[];state.logs=[];state.sleepLog={};state.zoneLog={};state.sleepGoal=480;state.nutritionTargets={protein:100,carbs:200,fat:50};for(let i=0;i<7;i++){const date=datePlus(start,i);if(date>today)continue;const full=i%2===0;state.foodLog.push({id:'week-'+i,date,name:'Meal',servings:1,macros:[1000,full?100:50,full?200:100,full?50:25]});state.sleepLog[date]=full?480:360;if(full)state.zoneLog[date]=true;const timestamp=new Date(date+'T01:00:00').toISOString();state.logs.push({date:timestamp,title:'Session',exercises:[{name:'Squat',prescription:'2 × 8',sets:[{done:true,reps:'8'},{done:full,reps:full?'8':''}]}]})}save();render()});const snapshot=await page.evaluate(key=>localStorage.getItem(key),key);assert.equal(await page.locator('.foundation-week-cell').count(),28);assert.equal(await page.locator('.foundation-week-cell svg').count(),28);assert(await page.locator('.foundation-week-cell').evaluateAll(cells=>cells.every(cell=>{const arc=cell.querySelector('.foundation-week-arc'),label=cell.getAttribute('aria-label'),match=label.match(/(\d+)%/),percent=match?Number(match[1]):0;return Number(arc.getAttribute('stroke-dashoffset'))===100-percent&&getComputedStyle(cell).borderRadius==='50%'&&getComputedStyle(cell).backgroundImage==='none'})),'Weekly rings show the exact logged percentage without box fills');assert.equal(await page.locator('.foundation-week-grid .foundation-week-label').count(),4);assert.equal(await page.locator('#screen .overall-explanation').count(),0);assert.equal(await page.locator('.overall-ring').evaluate(x=>getComputedStyle(x).pointerEvents),'auto');await page.locator('.overall-ring').click();assert(await page.locator('#overall-info').evaluate(d=>d.open));await page.locator('#overall-info .score-how summary').click();assert((await page.locator('#overall-info').innerText()).includes('The four foundations share Overall equally'));assert(await page.locator('#overall-info').evaluate(d=>d.scrollWidth<=d.clientWidth+1));if(width===390)await page.locator('#overall-info').screenshot({path:path.join(out,'foundation-explanation.jpg'),type:'jpeg',quality:85});await page.keyboard.press('Escape');assert.equal(await page.locator('#overall-info').evaluate(d=>d.open),false);assert(await page.locator('.overall-ring').evaluate(d=>document.activeElement===d));await page.locator('.overall-ring').click();console.log('Overall layout',width,await page.locator('#overall-info').evaluate(d=>{const b=d.querySelector('.primary').getBoundingClientRect();return [getComputedStyle(d).display,b.y,b.height,document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.tagName]}));await page.locator('#overall-info [data-overall="close"]').last().click();assert.equal(await page.locator('#overall-info').evaluate(d=>d.open),false);assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),snapshot,'Weekly rendering and dialog must not change stored data');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert(await page.locator('.foundation-week').evaluate(x=>x.scrollWidth<=x.clientWidth+1));if(width===390){await page.locator('.home-week-card').screenshot({path:path.join(out,'foundation-week-home.jpg'),type:'jpeg',quality:85})}await page.reload();assert.equal(await page.locator('.foundation-week-cell').count(),28);assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),snapshot);assert.equal(await page.locator('button.foundation-week-cell').count(),28);const dates=await page.evaluate(()=>({today:foodDate(),past:datePlus(foodDate(),-1)}));const weekly=category=>page.locator('[data-week-foundation="'+category+'"][data-week-date="'+dates.today+'"]');
await weekly('eat').click();assert.equal(await page.locator('body').getAttribute('data-view'),'eat');assert.equal(await page.locator('#diary-date').inputValue(),dates.today);await page.locator('button[data-tab="home"]:not(.header-home-logo)').click();
// Tap the actual fixed control without Playwright scrolling the pillar deck first.
const tapFixedHome=async()=>{
 const home=page.locator('.nav [data-tab=home]');
 assert(await home.isVisible());
 const point=await home.evaluate(el=>{
  const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
  return {x,y,hit:el.contains(document.elementFromPoint(x,y))};
 });
 assert(point.hit,'The fixed Home button receives the touch');
 await page.touchscreen.tap(point.x,point.y);
 assert.equal(await page.locator('body').getAttribute('data-view'),'home');
};
await weekly('sleep').click();
assert(await page.locator('.sleep-pod-panel[open] .sleep-my-record').isVisible());
assert.equal(await page.locator('#sleep-date').inputValue(),dates.today);
assert.equal(await page.locator('#sleep-editor').evaluate(d=>d.open),false);
await page.locator('.sleep-pod-panel[open] [data-sleep-action=back]').click();
const check=page.locator('#zone-pod-tool[open]');
await weekly('zone').click();assert.equal(await check.getAttribute('data-date'),dates.today);
assert.equal(await check.locator('.day-moment').isVisible(),false);
assert(await check.evaluate(el=>getComputedStyle(el).backgroundImage.includes('radial-gradient')&&el.clientWidth>=innerWidth-2));
if(width===390)await page.screenshot({path:path.join(out,'home-appearance-week-checkin.jpg')});
await check.locator('[data-pod-back]').click();
await weekly('train').click();assert.equal(await page.locator('body').getAttribute('data-view'),'foundation-history');assert((await page.locator('.day-review').innerText()).includes('Training history'));await page.locator('button[data-tab="home"]:not(.header-home-logo)').click();
if(await page.locator('[data-week-foundation="eat"][data-week-date="'+dates.past+'"]').count()){
 await page.locator('[data-week-foundation="eat"][data-week-date="'+dates.past+'"]').click();assert.equal(await page.locator('#diary-date').inputValue(),dates.past);await page.locator('button[data-tab="home"]:not(.header-home-logo)').click();
 await page.locator('[data-week-foundation="sleep"][data-week-date="'+dates.past+'"]').click();assert.equal(await page.locator('#sleep-form').isVisible(),false);
 assert(await page.locator('.sleep-pod-panel[open] .sleep-my-record').isVisible());
 await page.locator('[data-open-sleep-editor]').press('Enter');assert.equal(await page.locator('#sleep-date').inputValue(),dates.past);assert.equal(await page.locator('#sleep-date').getAttribute('max'),dates.today);await page.locator('#sleep-hours').fill('7');await page.locator('#sleep-minutes').fill('15');await page.locator('#sleep-form button').press('Enter');assert.equal(await page.evaluate(date=>state.sleepLog[date],dates.past),435);
 if(await page.locator('.sleep-pod-panel[open]').count())await page.keyboard.press('Escape');
 await tapFixedHome();
 const pastZone=page.locator('[data-week-foundation="zone"][data-week-date="'+dates.past+'"]');
 const todayBefore=await page.evaluate(()=>JSON.stringify([state.zonePod?.checkins?.[foodDate()],state.zoneLog[foodDate()]]));
 await pastZone.click();assert.equal(await check.getAttribute('data-date'),dates.past);
 await check.locator('.moment-options summary').click();await check.locator('.day-moment').click();
 assert(await page.evaluate(date=>!state.zonePod?.checkins?.[date],dates.past));
 await pastZone.click();await check.getByText('Good',{exact:false}).click();
 await check.locator('textarea').fill('A previous day');
 await check.locator('[name=moment]').check();
 await check.getByRole('button',{name:'Save Check-in'}).click();
 await pastZone.click();assert.equal(await check.locator('.daily-save button').innerText(),'Save changes');await check.locator('.moment-options summary').click();await check.locator('.day-moment').click();
 assert(await page.evaluate(date=>!state.zoneLog[date]&&state.zonePod.checkins[date].note==='A previous day',dates.past));
 assert.equal(await page.evaluate(()=>JSON.stringify([state.zonePod?.checkins?.[foodDate()],state.zoneLog[foodDate()]])),todayBefore);
 await page.locator('[data-week-foundation="train"][data-week-date="'+dates.past+'"]').click();assert.equal(await page.locator('body').getAttribute('data-view'),'foundation-history');const logDate=await page.evaluate(date=>state.logs.find(x=>new Date(x.date).toLocaleDateString('en-CA')===date).date,dates.past);await page.locator('[data-edit-history]').click();assert.equal(await page.locator('body').getAttribute('data-view'),'history-edit');await page.locator('#history-edit-form [name="r0-1"]').fill('8');await page.locator('#history-edit-form [name="d0-1"]').check();await page.locator('#history-edit-form button.primary').click();assert.equal(await page.evaluate(date=>state.logs.find(x=>new Date(x.date).toLocaleDateString('en-CA')===date).date,dates.past),logDate);
 // Edits return to the selected day.
 assert.equal(await page.locator('body').getAttribute('data-view'),'foundation-history');
 await page.locator('[data-week-home]').click();
 assert(await page.locator('[data-week-foundation="train"][data-week-date="'+dates.past+'"]').evaluate(x=>x.classList.contains('is-complete')));
}
await page.locator('.habit-rings [data-go="zone"]').click();
assert.equal(await page.locator('body').getAttribute('data-view'),'zone');
assert(await page.getByRole('button',{name:'Explore Zone',exact:true}).isVisible());
assert.equal(await page.locator('dialog[open]').count(),0);
await tapFixedHome();
const future=await page.locator('.foundation-week-cell.is-future').all();for(const box of future)assert(await box.isDisabled());const beforeTap=await page.evaluate(key=>localStorage.getItem(key),key);assert.equal(await page.evaluate(()=>openWeeklyFoundation('zone',datePlus(foodDate(),1))),false);assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),beforeTap);
// Today's completed training opens its history instead of a retired pre-made workout draft.
await weekly('train').click();assert.equal(await page.locator('body').getAttribute('data-view'),'foundation-history');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
await page.evaluate(()=>{state.logs=[{date:new Date(Date.now()-50).toISOString(),title:'Walk',workoutId:'walk-test',completionOnly:true,exercises:[]}];render()});
assert.equal(await page.locator('[data-edit-history]').count(),0);
assert(await page.locator('.day-session').isVisible());
assert.deepEqual(errors,[]);await context.close();console.log('PASS foundations weekly mobile '+width)}}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
