const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-results'),key='ezpz-fitness-pilot-1';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':({'.html':'text/html','.json':'application/json','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'image/jpeg'});res.end(e?'':b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();try{for(const width of [320,390,430]){const context=await browser.newContext({viewport:{width,height:width===390?784:844},timezoneId:'America/New_York',isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await context.addInitScript(({key})=>{localStorage.setItem(key,JSON.stringify({profile:{goal:'maintain',level:'Beginner',equipment:'home',days:3,age:35,weight:80,height:180,sex:'male'},logs:[],weights:[],foodLog:[],workoutLayoutVersion:2}))},{key});await page.goto('http://127.0.0.1:'+server.address().port+'/fitness.html');await page.evaluate(()=>{saveNutritionTargets({protein:190,carbs:225,fat:80,calories:2380,source:'manual'});state.importedNutrition=[{source:'com.cronometer.android.gold',date:foodDate(),macros:[129,1,30,0],updatedAt:new Date().toISOString()}];state.nutritionSource='com.cronometer.android.gold';logRecipeFood(0);logRecipeFood(4);logCustomFood(parseCustomFood({name:'My custom meal',protein:'50',carbs:'50',fat:'50',calories:'850',photoKey:'plate'}),1,true);state.mealPlan={[foodDate()]:{breakfast:0,lunch:4,dinner:5}};tab='eat';render()});const before=await page.evaluate(()=>JSON.stringify(state));const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Fits '+width);await fits();
await page.locator('.eat-hub-slide[data-eat-shortcut=learn]').click();
const learn=page.locator('.ez-school');
{
const press=async sel=>page.locator(sel).first().click({timeout:5000});
const exitLesson=()=>page.evaluate(()=>window.ezpzAndroidBack());
assert(await learn.isVisible());
await page.evaluate(async()=>{const img=new Image();img.src='./home-images/learn-kitchen.webp';await img.decode()});
await fits();
await press('[data-try]');
assert.match(await page.locator('.ez-demo output').innerText(),/225 kcal/);
await press('[data-oats="80"]');
assert.match(await page.locator('.ez-demo output').innerText(),/300 kcal/);
await exitLesson();
await press('.ez-dots button:nth-child(2)');
assert.match(await page.locator('[data-try]').innerText(),/Build a meal/i);
await press('[data-try]');await fits();await exitLesson();
for(const key of ['track','macros','weigh','simple']){
 await press('[data-lesson="'+key+'"]');await fits();
 if(key==='simple')for(const item of ['plate','prep','method','out','reset']){
  await press('[data-lesson="'+item+'"]');await fits();
  assert(await page.locator('.ez-cta').isVisible());
  await exitLesson();assert(await page.locator('.ez-simple').isVisible());
 }
 await exitLesson();
}
}

const click=sel=>page.locator(sel).first().click({timeout:6000});
const back=()=>page.evaluate(()=>window.ezpzAndroidBack());
for(const topic of ['basics','goal','styles','practical','research']){
 await click('.ez-library summary');await click('[data-eat-learn-topic='+topic+']');
 assert.equal(await page.locator('.eat-learn-guides a[href^="https://"]').count(),3);
 assert(await page.locator('.ez-reading .ez-art').isVisible());
 await fits();await back();
}
await click('[data-learn-hydration]');
await click('.hydration-tracker [data-hydration-plus]');
assert.match(await page.locator('.hydration-tracker [data-hydration-total]').innerText(),/250/);
await click('[data-hydration-guide=water]');await fits();
assert(await page.locator('.hydration-guide-points a').isVisible());
await back();await back();await click('[data-lesson=simple]');await click('[data-lesson=prep]');await click('.ez-cta');
assert(await page.locator('.eat-destination-cookbook').isVisible());
await back();await click('.eat-hub-slide[data-eat-shortcut=learn]');await click('[data-lesson=simple]');await click('[data-lesson=plate]');await click('.ez-cta');
assert(await page.evaluate(()=>mealBuilderActive&&tab==='custom-food'));
await page.evaluate(async()=>{
 for(const file of ['learn222','goals222']){
  const img=new Image();img.src='./home-images/'+file+'.webp';await img.decode();
 }
 document.documentElement.style.setProperty('--ezpz-safe-top','42px');
 tab='planner';render();
 const b=document.createElement('button');b.dataset.planManage='export';screen.append(b);b.click();
});
const actions=page.locator('#plan-manager-dialog .export-options button');
assert.equal(await actions.count(),2);
assert(await actions.evaluateAll(([a,b])=>b.getBoundingClientRect().top-a.getBoundingClientRect().bottom>=10));
await click('[data-plan-dialog-close]');await click('[data-my-goals]');await click('[data-adjust=calories]');
for(const id of ['sleep','training','zone','steps','calories']){
 await click('.glTabs [data-pick='+id+']');
 assert(await page.locator('.glEdit .glTop').evaluate(n=>n.getBoundingClientRect().top>=41));
 assert(await page.locator('.glStage.glIllustrated').isVisible());
 assert(await page.locator('.glTabs [aria-pressed=true]').evaluate(n=>getComputedStyle(n).backgroundColor==='rgba(0, 0, 0, 0)'));
 await fits();
}
console.log('PASS five research pages, export spacing and goal scenes '+width);
assert.deepEqual(errors,[]);await context.close();console.log('PASS kitchen Learn '+width);
}}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
