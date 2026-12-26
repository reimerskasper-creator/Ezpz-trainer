const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-results'),key='ezpz-fitness-pilot-1';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':({'.html':'text/html','.json':'application/json','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'image/jpeg'});res.end(e?'':b)})});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(6000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/fitness.html');
  const match=await page.evaluate(()=>{
   state.profile={goal:'maintain',level:'Beginner',equipment:'home',days:3,age:35,weight:80,height:180,sex:'male'};
   const date=foodDate();
   state.nutritionTargets={protein:128,carbs:228,fat:64,calories:2000,source:'manual'};
   state.foodLog=[{id:'example',date,name:'Lunch',servings:1,macros:[1090,91,118,29]}];
   state.sleepLog={[date]:300};
   state.logs=[{date:new Date().toISOString(),title:'Example',completionOnly:true,exercises:[]}];
   tab='eat';render();
   const s=foodSummary(),g=target(),meal=EzpzCoach.idea(s,g);
   if(EzpzCoach.idea({...s,missing:[false,true,false,false]},g)||EzpzCoach.idea({...s,totals:[2000,91,118,29]},g)||EzpzCoach.idea({...s,totals:[1400,128,118,29]},g))throw Error('Unjustified match');
   return {meal,actual:nutrition(recipes[meal.i].ingredients)};
  });
  assert.deepEqual(match.meal.macros,match.actual);assert(match.actual[0]<=910);
  assert.equal(match.meal.after,Math.max(0,37-match.actual[1]));
  assert.match(await page.innerText('.eat-hub-insight'),/71%.*37 g/);
  await page.click('.eat-hub-insight');
  const card=page.locator('.chef-match');
  assert((await card.innerText()).includes(match.meal.name));
  if(process.env.REVIEW)await page.screenshot({path:'/tmp/chef115.png'});
  await card.click();assert.equal(await page.evaluate(()=>tab),'meal');
  assert.equal(await page.evaluate(()=>state.foodLog.length),1);
  await page.click('[data-tab="zone"]');
  const img=page.locator('.zone-arrival-companion img');
  await img.evaluate(el=>el.decode());
  assert.match(await img.getAttribute('src'),/lotus/);
  if(process.env.REVIEW)await page.screenshot({path:'/tmp/lotus115.png'});
  assert.deepEqual(errors,[]);console.log('PASS: protein gap, recipe macros, incomplete data, open without logging and lotus artwork',match);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
