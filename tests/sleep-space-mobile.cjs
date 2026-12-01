const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml'};
const server = http.createServer(async (request, response) => {
  try {
    const file = path.join(root, new URL(request.url, 'http://localhost').pathname);
    const content = await readFile(file);
    response.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'}).end(content);
  } catch {
    response.writeHead(404).end();
  }
});

(async () => {
 await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.env.EZPZ_TEST_CHROMIUM});
 try {
  for(const [width,mode,accent] of [[320,'dark','emerald'],[390,'light','emerald'],[430,'dark','ocean']]){
   const page=await browser.newPage({viewport:{width,height:850},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
   const errors=[];
   page.setDefaultTimeout(5000);
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(({mode,accent})=>{
    if(localStorage.getItem('ezpz-fitness-pilot-1'))return;
    localStorage.setItem('ezpz-fitness-pilot-1',JSON.stringify({profile:{goal:'maintain',level:'Beginner',equipment:'home',days:3,age:35,weight:80,height:180,sex:'male'},logs:[],weights:[],workoutLayoutVersion:2,hiitLayoutVersion:3,appAppearance:{mode,accent}}));
   },{mode,accent});
   await page.goto('http://127.0.0.1:'+server.address().port+'/fitness.html');
   await page.locator('.nav [data-tab=sleep]').click();
   const panel=page.locator('.sleep-pod-panel');
   const choose=async(label)=>page.getByRole('button',{name:label,exact:true}).click();
   const back=async()=>page.evaluate(()=>window.ezpzAndroidBack());
   assert.equal(await page.locator('.sleep-pod-cover.is-centered').innerText(),'Sleep Better');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   const deck=page.locator('.sleep-pod-deck');
   await deck.locator('.is-centered').focus();
   await page.keyboard.press('ArrowRight');
   await deck.locator('.is-centered').filter({hasText:'Your Insights'}).waitFor();
   await page.evaluate(()=>{
    const date=foodDate();
    state.wellnessSettings={trackerSource:'samsung-health-connect'}; state.sleepLog={[datePlus(date,-1)]:420,[datePlus(date,-2)]:430};
    state.wellnessRecords=[{metric:'sleep',source:'samsung-health-connect',date,externalId:'sleep-one',unit:'minutes',value:425,lightMinutes:269,remMinutes:93,deepMinutes:63,awakeMinutes:60,inBedMinutes:485,updatedAt:new Date().toISOString()}];
    sleepPage();
   });
   assert.match(await page.locator('.sleep-pod-last').innerText(),/7h 5m/);
   await choose('Overview');
   await choose('Sleep stages & trends');
   assert.match(await panel.locator('.sleep-stage-grid').innerText(),/4h 29m/);
   await panel.getByRole('button',{name:'Month',exact:true}).click();
   assert.equal(await panel.getByRole('button',{name:'Month',exact:true}).getAttribute('aria-pressed'),'true');
   await back();
   await panel.locator('[data-open-sleep-editor]').click();
   assert(await page.locator('#sleep-editor').evaluate(d=>d.open));
   await page.locator('#sleep-hours').fill('6');
   await page.locator('#sleep-minutes').fill('30');
   page.once('dialog', dialog=>dialog.accept());
   await page.locator('#sleep-form button.primary').click();
   assert.equal(await page.evaluate(()=>effectiveSleepLog()[foodDate()]),390);
   await page.locator('.nav [data-tab=sleep]').click();
   assert.equal(await panel.count(),0);
   await choose('Plan');
   await panel.locator('input[name=wake]').fill('05:45');
   assert.match(await panel.locator('output').innerText(),/9:45|21:45/);
   await choose('Save Plan');
   assert.equal(await page.evaluate(()=>state.sleepSpace.wake),'05:45');
   await choose('Sleep Journal');
   await panel.getByText('Good',{exact:true}).click();
   await panel.getByText('Caffeine',{exact:true}).click();
   await panel.locator('textarea').fill('A test sleep note.');
   await choose('Save Entry');
   assert.equal(await panel.locator('[role=status]').innerText(),'Entry saved.');
   await page.reload();
   await page.locator('.nav [data-tab=sleep]').click();
   assert.equal(await page.evaluate(()=>state.sleepSpace.wake),'05:45');
   await choose('Sleep Journal');
   assert.equal(await panel.locator('textarea').inputValue(),'A test sleep note.');
   await back();
   await choose('Insights');
   assert(await panel.getByRole('heading',{name:'Key insights'}).isVisible());
   assert(await panel.getByRole('heading',{name:'Your trends'}).isVisible());
   await back();
   await choose('Tools');
   const tools = panel.locator('.sleep-tools-deck');
   assert.match(await tools.locator('.is-centered').innerText(),/Sleep Sounds/);
   await panel.locator('[data-sleep-tool-index="2"]').click();
   await tools.locator('.is-centered').filter({hasText:'Wind Down'}).waitFor();
   await panel.locator('[data-sleep-tool-index="0"]').click();
   await tools.locator('.is-centered').filter({hasText:'Sleep Sounds'}).click();
   assert.equal(await panel.locator('.sleep-sound-grid button').count(),6);
   const gradient=await panel.evaluate(el=>getComputedStyle(el).backgroundImage);
   assert.match(gradient,/radial-gradient/);
   await choose('Ambient');
   assert.equal(await panel.locator('.sleep-sound-grid button').count(),2);
   assert.match(await panel.locator('.sleep-sound-meta').innerText(),/Campfire/);
   await choose('All');
   await choose('Rain');
   await panel.getByRole('button',{name:'Pause',exact:true}).waitFor();
   await choose('Open Bedtime Mode');
   assert.match(await panel.evaluate(el=>getComputedStyle(el).backgroundImage),/sleep-moon-lake.webp/);
   assert(await panel.getByRole('button',{name:'Pause',exact:true}).isVisible());
   await choose('End');
   await back();
   assert.match(await tools.locator('.is-centered').innerText(),/Sleep Sounds/);
   await back();
   await choose('Bedtime Mode');
   assert.equal(await panel.locator('[data-sleep-clock]').innerText(),'30:00');
   await choose('Start');
   await panel.getByRole('button',{name:'Pause',exact:true}).waitFor();
   await choose('Pause');
   await choose('End');
   assert.equal(await panel.count(),0);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width,mode,accent,'passed');
  }
 } finally {await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
