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
   const snap=async name=>{
    await page.waitForTimeout(160);
    await page.screenshot({path:'test-results/kitchen-'+width+'-'+name+'.jpg',quality:85});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   };
   const favorites=()=>page.evaluate(()=>{
    state.favouriteRecipes=[0,1,2];
    mealQuickView='favourites';tab='custom-food';render();foodFlowTab('saved');
   });
   const count=()=>page.evaluate(()=>foodEntries().length);
   await snap('forest');
   await favorites();
   await snap('favorites');
   const first=page.locator('#food-saved-slot .card199').first();
   await first.locator('.step199 button').last().click();
   await first.locator('.now199').click();
   await snap('logged');
   assert.equal(await count(),1);
   assert.equal(await page.evaluate(()=>foodEntries()[0].servings),2);
   await page.locator('.logged199 button').click();
   assert.equal(await count(),0);
   await favorites();
   await first.locator('.add199').click();
   await snap('review');
   assert(await page.locator('.adjust199').first().evaluate(el=>el.getBoundingClientRect().width>100));
   await page.locator('.adjust199 button').last().click();
   assert.equal(await page.evaluate(()=>ingredientRows[0].grams),200);
   await page.locator('.food-review-items [data-food-find]').click();
   assert.equal(await first.locator('.now199').isVisible(),false);
   await first.locator('.add199').click();
   await snap('double');
   assert(await page.evaluate(()=>{const b=document.querySelector('.confirm199 .primary').getBoundingClientRect();return b.bottom<=document.querySelector('.nav').getBoundingClientRect().top&&b.top>0}));
   await page.locator('.confirm199 .primary').click();
   assert.equal(await count(),1);
   await favorites();
   await page.locator('[data-quick-view=saved]').click();
   await snap('saved');
   await page.locator('[data-quick-view=recent]').click();
   await snap('recent');
   await page.locator('[data-food-flow-tab=recipes]').click();
   await snap('recipes');
   await page.locator('[data-food-flow-tab=foods]').click();
   await page.locator('#ingredient-search').fill('apple');
   await page.locator('.ingredient-match .now199').first().waitFor();
   await snap('foods');
   await page.evaluate(()=>openPlannedFood('breakfast'));
   await snap('plan');
   assert.equal(await page.locator('.now199:visible').count(),0);
   await page.evaluate(()=>{clearMealPlacement();startFoodMealBuilder('cookbook');foodFlowView('find');foodFlowTab('saved')});
   assert.equal(await page.locator('.now199:visible').count(),0);
   assert.equal(await count(),1);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('Kitchen passed at',width);
  }
 } finally {await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
