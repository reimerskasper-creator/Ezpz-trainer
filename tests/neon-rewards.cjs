const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-results');fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.svg')?'image/svg+xml':'image/jpeg'});res.end(e?'':b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();try{for(const width of [390]){
 const context=await browser.newContext({viewport:{width,height:900},timezoneId:'America/New_York',isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[];page.setDefaultTimeout(6500);page.on('pageerror',e=>{console.error(e.stack?.slice(0,500));errors.push(e.message)});page.on('dialog',d=>d.dismiss());
 await page.addInitScript(()=>{if(!localStorage.getItem('ezpz-fitness-pilot-1'))localStorage.setItem('ezpz-fitness-pilot-1',JSON.stringify({profile:{goal:'maintain',level:'Beginner',equipment:'gym',days:3,age:35,weight:80,height:180,sex:'male'},logs:[],weights:[],foodLog:[],sleepLog:{},zoneLog:{},workoutLayoutVersion:2}))});
 await page.goto('http://127.0.0.1:'+server.address().port+'/fitness.html');
 assert.equal(await page.locator('.ring-canvas [data-ring-id]').count(),6);assert.equal(await page.locator('.home-week-card [data-home-background]').count(),0);assert.equal(await page.locator('.home-week-card .home-tracker-note').count(),0);assert(!(await page.locator('.home-week-card').innerText()).includes('How scores work'));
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
 await page.evaluate(()=>{
 const date=foodDate();state={...state,workoutSchedule:{[date]:'rest'},sleepLog:{[date]:499},sleepGoal:480,zoneLog:{[date]:true},includeStepsInOverall:false}
 macroCompletion=()=>100;stepCompletion=()=>50;render()
 })
 await page.waitForSelector('#main-nav [data-tab=eat][data-earned]')
 assert.equal(await page.locator('#main-nav [data-earned]').count(),4)
 await page.waitForTimeout(3800)
 await page.evaluate(()=>{stepCompletion=()=>100;render()})
 await page.waitForSelector('#main-nav[data-all-lit]')
 await page.waitForSelector('canvas[data-reward-flight=overall]')
 await page.waitForTimeout(800);await page.screenshot({path:'/tmp/neon-final.jpg'})
 await page.waitForSelector('.home-grove:not(.grove-celebrate)')
 await page.waitForTimeout(200)
 console.log('PASS 4 then 5')
 await grove.locator('[data-activate=eat]').click()
 await page.waitForSelector('canvas[data-reward-flight=eat]')
 await page.waitForTimeout(300);await page.screenshot({path:'/tmp/neon-eat.jpg'})
 await page.waitForTimeout(1700)
 const snapshot=await claimState()
 await holdRing('eat')
 await grove.locator('[data-replay=eat]').click()
 await page.waitForSelector('canvas[data-reward-flight=eat]')
 assert.equal(snapshot,await claimState())
 console.log('PASS eat & replay')
 await page.waitForTimeout(1900)
 await holdRing('overall')
 await grove.locator('[data-replay=overall]').click()
 await page.waitForSelector('canvas[data-reward-flight=overall]')
 await page.evaluate(()=>{tab='sleep';render()})
 await page.waitForSelector('#main-nav [data-tab=sleep][aria-current=page]')
 assert.equal(await page.locator('canvas[data-reward-flight]').count(),0)
 assert.equal(await page.locator('#main-nav [data-earned]').count(),5)
 await page.evaluate(()=>{macroCompletion=()=>0;render()})
 await page.waitForSelector('#main-nav:not([data-all-lit])')
 assert.deepEqual(errors,[])
 console.log('PASS finale replay, tab change and corrected score')
 }}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
