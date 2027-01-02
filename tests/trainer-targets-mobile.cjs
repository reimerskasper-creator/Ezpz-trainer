const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '../native/www');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp4':'video/mp4','.jpg':'image/jpeg'};
const server = http.createServer((request,response) => {
 const file = path.resolve(root, '.' + new URL(request.url,'http://localhost').pathname);
 if(!file.startsWith(root + path.sep)){response.writeHead(403).end();return}
 fs.readFile(file,(error,contents) => response.writeHead(error?404:200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(error?'Missing':contents));
});

(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.env.EZPZ_TEST_CHROMIUM||undefined});
 try {
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('dialog',dialog=>dialog.dismiss());
  await page.addInitScript(()=> {
   if(!localStorage.getItem('ezpz-fitness-pilot-1'))localStorage.setItem('ezpz-fitness-pilot-1',JSON.stringify({
    profile:{weight:80,height:180,age:35,sex:'male',days:3,goal:'maintain',level:'Beginner',equipment:'home'},
    logs:[],weights:[],foodLog:[],workoutLayoutVersion:2
   }));
  });
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
  await page.waitForFunction(()=>window.EzpzExerciseMedia&&window.EZPZTrainerSpace);
  await page.evaluate(()=>{tab='train';startBuilder(null)});
  await page.locator('#builder-title').fill('Easy cardio');
  await page.locator('[data-builder-picker="0"]').click();
  const picker=page.locator('#builder-exercise-picker');
  await picker.getByRole('button',{name:'Browse all exercises',exact:true}).click();
  await picker.getByRole('searchbox').fill('runn');
  await page.locator('[data-builder-movement="Running"]').click();
  await page.locator('.builder-exercise-summary').click();
  for(const [mode,accent] of [['dark','emerald'],['light','emerald'],['dark','lavender']]){
   await page.evaluate(([mode,accent])=>applyAppAppearance({mode,accent}),[mode,accent]);
   const all=page.locator('.builder-cardio-target label').filter({hasText:/^Both$/});
   await all.click();
   assert(await page.locator('#builder-distance-0').isVisible());
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await page.locator('#builder-time-0').fill('12');
  await page.locator('#builder-distance-0').fill('1.5');
  await page.locator('.builder-target-options label').filter({hasText:/^Miles$/}).click();
  await page.locator('[data-destination="train"]').click();
  assert.equal(await page.locator('[data-training-card="0"] .session-exercise-head p').textContent(),'12 min · 1.5 mi');
  assert.equal(await page.locator('[data-set-distance="0-0"]').inputValue(),'1.5');
  assert(await page.locator('.trainer-media img').first().evaluate(el=>el.src.endsWith('/running.jpg')));
  await page.locator('[data-trainer-video="0"]').click();
  const video=page.locator('#trainer-dialog video');
  await video.waitFor();
  assert(await video.evaluate(el=>el.loop&&el.src.endsWith('/running.mp4')));
  await page.locator('#trainer-dialog [data-trainer-close]').first().click();
  assert.equal(await video.count(),0);
  await page.locator('[data-add-session-set="0"]').click();
  assert.equal(await page.locator('[data-set-reps="0-1"]').inputValue(),'');
  assert.equal(await page.evaluate(()=>workoutPlan().exercises[0].sets),1);
  await page.locator('[data-set-reps="0-1"]').fill('8.5');
  await page.locator('[data-set-distance="0-1"]').fill('1.1');
  await page.locator('[data-set-done="0-1"]').check();
  await page.reload();
  await page.waitForFunction(()=>window.EZPZTrainerSpace);
  await page.evaluate(()=>{tab='train';render()});
  assert.equal(await page.locator('[data-set-distance="0-1"]').inputValue(),'1.1');
  await page.locator('[data-action="finish"]').click();
  const choice=page.getByRole('dialog',{name:/completed 1 of 2 sets/});
  await choice.waitFor();
  assert.equal(await page.evaluate(()=>state.logs.length),0);
  await choice.getByRole('button',{name:'Mark all sets complete'}).click();
  assert.deepEqual(await page.evaluate(()=>state.logs.at(-1).exercises[0].sets.map(s=>[s.reps,s.distance])),[['12','1.5'],['8.5','1.1']]);
  assert.equal(await page.evaluate(()=>state.customWorkouts.at(-1).exercises[0].sets),1);
  assert.match(await page.evaluate(()=>performanceText(state.logs.at(-1).exercises[0])),/8\.5 min · 1\.1 mi/);
  await page.evaluate(()=>{tab='more';render();tab='shopping';render()});
  const arrow=page.locator('.shopping-back');
  assert.equal(await arrow.textContent(),'←');
  assert.equal(await arrow.getAttribute('aria-label'),'Back to More');
  await arrow.click();
  assert.equal(await page.evaluate(()=>tab),'more');
  assert.deepEqual(errors,[]);
  console.log('PASS Trainer search, cardio targets, media, session-only sets, workout history and Shopping List return');
 } finally {await browser.close();server.close()}
})().catch(error=>{console.error(error);server.close();process.exitCode=1});
