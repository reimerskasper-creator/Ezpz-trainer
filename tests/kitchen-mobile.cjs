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
   await page.evaluate(()=>document.querySelector('[data-ezpz-method="open"]').click());
   const method=page.locator('#ezpz-method');
   await method.locator('.method-guide img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
   assert.equal(await method.locator('li').count(),4);
   assert.equal(await method.locator(".method-guide").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(0, 37, 30)");
   assert.equal(await method.locator(".method-head button").evaluate(el=>getComputedStyle(el).color),"rgb(245, 255, 252)");
   assert(await method.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await snap('method');
   await method.evaluate(d=>d.scrollTop=d.scrollHeight);
   await snap('method-bottom');
   await method.locator('.method-done').click();
   assert(!await method.isVisible());
   await page.evaluate(()=>{tab='sleep';render()});
   await page.evaluate(()=>document.querySelector('[data-sleep-view="plan"]').click());
   await page.locator('.dream190').waitFor();
   await snap('planner');
   await page.evaluate(()=>{tab='home';render()});
   await favorites();
   await snap('favorites');
   assert.deepEqual(await page.evaluate(()=>[0,4,5,10,11,17,18,23].map(kitchenScene207)),['bakery','bakery','orchard','orchard','forest','forest','bakery','bakery']);
   for(const [scene,tabName] of [['orchard','foods'],['forest','saved'],['bakery','recipes']]){
    const visual=await page.evaluate(async ([scene,tabName])=>{
     const root=document.querySelector('#food-flow');
     root.dataset.kitchen=scene;foodFlowTab(tabName);
     const header=root.querySelector('#food-find-view header'),img=new Image();
     img.src='./fitness-app/forest/log207-'+scene+'.webp';await img.decode();
     const rect=header.getBoundingClientRect();
     return [getComputedStyle(header).backgroundImage.includes('log207-'+scene+'.webp'),rect.width>=innerWidth*.93,root.querySelector('#log-recipe-search').placeholder];
    },[scene,tabName]);
    assert.deepEqual(visual,[true,true,'Search recipes…']);
    await snap('scene-'+scene);
   }
   await page.evaluate(()=>{refreshKitchen207();foodFlowTab('saved')});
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
   assert.deepEqual(await page.evaluate(()=>[foodEntries()[0].recipeIndex,foodEntries()[0].servings]),[0,3]);
   assert.deepEqual(await page.evaluate(()=>{
    const old=state.customFoods,name=recipes[98].name;
    try{
     const copies=[2,3].map(n=>({id:'cf-'+n,name,photoKey:'plate',macros:[525,31,67,17].map(v=>v*n)}));
     state.customFoods=[...copies,{...copies[0],id:'cf-edited',notes:'Custom variation'}];
     const before=JSON.stringify(state);
     const rows=quickMealEntries('saved');
     return [rows.length,rows[0].recipeIndex,rows[0].macros[0],rows[1].id,before===JSON.stringify(state)];
    }finally{state.customFoods=old}
   }),[2,98,525,'cf-edited',true]);
   await page.locator('[data-quick-view=recent]').click();
   await snap('recent');
   assert.equal(await first.locator('img').first().evaluate(img=>getComputedStyle(img).boxShadow),'none');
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
   await page.evaluate(()=>{
    clearMealPlacement();mealBuilderActive=false;ingredientRows=[];
    state.foodLog=[];
    for(const [name,grams,kcal] of [
     ['Rice, white, short-grain, enriched, cooked',200,130],
     ["Beef, ground, 85% lean meat / 15% fat, raw (Includes foods for USDA's Food Distribution Program)",200,215],
     ['Chunky Salsa Medium · Tostitos',40,30.25],
     ['SALSA CON QUESO · Tostitos',40,117.75]
    ])logCustomFood({name:name.slice(0,80),photoKey:'plate',macros:[kcal*grams/100,1,2,3],ingredientPortion:{food:['test',name,kcal,1,2,3,'g'],amount:grams}});
    openFoodDiary();
   });
   await snap('four');
   assert.equal(await page.locator('.start189 button').count(),3);
   assert.equal(await page.locator('.food-log-entry img.category200').count(),4);
   assert.equal(await page.locator('.food-log-copy strong').nth(1).textContent(),'Ground beef · 85% lean');
   await page.locator('.start189 button').first().click();
   await page.evaluate(()=>{
    showIngredientAmount(['off-012345678905','SALSA CON QUESO · Tostitos',117.75,1.5,14.75,7.25,'g','off']);
    const input=document.querySelector('#ingredient-amount');
    input.value=40;previewIngredientAmount();input.blur();
   });
   await snap('queso');
   assert.match(await page.locator('.dish200').getAttribute('src'),/k200-queso/);
   assert(await page.evaluate(()=>{
    const box=s=>document.querySelector(s).getBoundingClientRect();
    const actions=box('.food-amount-actions');
    return actions.top>=box('.food-amount-card').bottom-1&&actions.bottom<=box('#ingredient-amount-preview').top+1&&actions.bottom<box('.nav').top;
   }));
   await page.locator('.adjust200 button').last().click();
   assert.equal(await page.locator('#ingredient-amount').inputValue(),'41');
   assert.match(await page.evaluate(()=>kitchenArt200('Mystery product')),/cloche199/);
   await page.evaluate(()=>{
    saveNutritionTargets({source:'manual',calories:3029,protein:152,carbs:378,fat:101});
    state.foodLog=[{id:'day',name:'Test meal',date:foodDate(),servings:1,macros:[3419,238,181,184]}];
    openFoodDiary();
   });
   await snap('above');
   assert.match(await page.locator('.speech187').innerText(),/Fat/);
   assert.equal(await page.locator('button.speech187').count(),0);
   assert.match(await page.locator('.kcal-over').innerText(),/390 kcal above target/);
   await page.evaluate(()=>{
    for(let i=1;i<=7;i++)for(let j=0;j<3;j++)state.foodLog.push({id:'history-'+i+'-'+j,name:'Logged',date:datePlus(foodDate(),-i),servings:1,macros:[1000,46,115,40]});
    openFoodDiary();
   });
   assert.match(await page.locator('.kcal-over').innerText(),/previous 7 days/);
   await page.evaluate(()=>{
    state.foodLog[0].macros=[2100,105,280,70];openFoodDiary();
   });
   await snap('suggest');
   await page.locator('button.speech187').click();
   await snap('picks');
   const matching=await page.evaluate(()=>Array.from(document.querySelectorAll('[data-recipe-card]:not([hidden])'),card=>nutrition(recipes[+card.dataset.recipeIndex].ingredients)));
   assert(matching.length>0&&matching.length<=3&&matching.every(n=>n[0]<=929&&n[1]>=15&&n[1]<=47*1.25));
   assert(matching[0][2]<=98&&matching[0][3]<=31);
   await page.locator('.clearChef201').click();
   assert(await page.locator('[data-recipe-card]').count()>3);
   assert.equal(await count(),22);
   await page.evaluate(()=>{
    state.foodLog=['White rice','Beef','Salsa','Queso','Whey','Apple','Pear'].map((name,index)=>({
     id:'recent-'+index,date:foodDate(),name,custom:true,servings:1,photoKey:'plate',macros:[index?130:1040,1,2,3],
     ingredientPortion:{food:['id'+index,name,130,1,2,3,'g'],amount:index?100:800}
    }));
    tab='custom-food';render();foodFlowTab('foods');
   });
   assert.equal(await page.locator('.recent186 button:not(.more202)').count(),6);
   await page.locator('.more202').click();
   assert.equal(await page.locator('.recent186 button').count(),7);
   await page.locator('.recent186 button').last().click();
   assert.equal(await page.locator('#ingredient-amount').inputValue(),'800');
   await page.evaluate(()=>{tab='home';render();window.scrollTo(0,0)});
   for(const [label,parts] of [['partial',[85,100,100,0,50]],['complete',[100,100,100,100,100]],['four-goals',[52,83,100,33]]]){
    const expected=await page.evaluate(values=>{
     state.includeStepsInOverall=values.length===5;
     const today=foodDate(),original=plannedRecovery;
     state.sleepGoal=450;state.sleepLog={[today]:values[1]===100?455:374};
     state.wellnessSettings={stepGoal:10000};
     state.wellnessRecords=[{metric:'steps',unit:wellnessMetricUnits.steps,value:values[4]===50?5000:10000,source:'manual',externalId:'fixture',date:today,updatedAt:new Date().toISOString()}];
     state.zoneLog={[today]:values[3]===100};
     state.zonePod={...state.zonePod,journeys:{[today]:{step:values[3]===33?1:0}}};
     const t=target(today);
     state.foodLog=[{id:'today',name:'Today',date:today,servings:1,macros:[t.calories,t.protein,t.carbs,t.fat].map(n=>Math.round(n*values[0]/100))}];
     plannedRecovery=()=>true;
     try{document.querySelector('[data-overall="open"]').click()}finally{plannedRecovery=original}
     // With 3029 kcal and 152/378/101 g targets, 85% and 52% of the
     // nominal intake reach 92% and 56% of the lower bounds respectively.
     const eat={85:92,100:100,52:56}[values[0]];
     return foundationScore([eat,...values.slice(1)]);
    },parts);
    await snap(label);
    assert.equal(await page.locator('.dial202 strong').textContent(),expected+'%');
    const shares=await page.locator('.rows202 b').allTextContents();
    assert.equal(shares.length,parts.length);
    assert.equal(shares.reduce((sum,v)=>sum+parseInt(v),0),expected);
    assert.equal(await page.locator('.dial202 g').count(),parts.length);
    if(label==='partial')assert.match(await page.locator('.rows202').innerText(),/5,000 of 10,000/);
    if(label==='partial')assert.match(await page.locator('.hint202').textContent(),/88%/);
    assert(await page.locator('#overall-info-content').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
    await page.locator('#overall-info [data-overall="close"]').click();
   }
   // A recipe in two chapters is still one loggable meal.
   await page.evaluate(()=>{
    const kiwi=recipes.findIndex(r=>r.name==='Kiwi mango honey yogurt bowl');
    state.cookbookRecipes=[98,kiwi];
    state.cookbookRecipeSections={[kiwi]:['breakfast','snacks'],98:['snacks']};
    state.customFoods=[{id:'cf-plan',name:'Plan only',macros:[100,5,10,4],photoKey:'plate',inCookbook:false}];
    mealBuilderActive=false;mealQuickView='saved';tab='custom-food';render();foodFlowTab('saved');
   });
   const cards=page.locator('#food-saved-slot .card199:visible');
   await cards.first().waitFor();
   await snap('cookbook');
   assert.equal(await cards.count(),2);
   await page.locator('[data-chapter209=breakfast]').click();
   assert.equal(await cards.count(),1);
   const chipColor=id=>page.locator('[data-chapter209='+id+']').evaluate(b=>getComputedStyle(b).backgroundColor);
   assert.notEqual(await chipColor('breakfast'),await chipColor('lunch'));
   assert.match(await cards.first().innerText(),/Kiwi mango/);
   await page.locator('[data-chapter209=snacks]').click();
   assert.equal(await cards.count(),2);
   await page.locator('#saved-food-search').fill('apple');
   assert.equal(await cards.count(),1);
   await cards.first().locator('.step199 input').fill('2');
   await cards.first().locator('.now199').click();
   assert.deepEqual(await page.evaluate(()=>[foodEntries().at(-1).recipeIndex,foodEntries().at(-1).servings,state.customFoods.length]),[98,2,1]);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('Kitchen passed at',width);
  }
 } finally {await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});

