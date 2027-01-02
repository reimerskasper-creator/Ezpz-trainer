const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-results'),key='ezpz-fitness-pilot-1';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':({'.html':'text/html','.json':'application/json','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'image/jpeg'});res.end(e?'':b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();try{for(const width of [320,390,430]){const context=await browser.newContext({viewport:{width,height:width===390?784:844},timezoneId:'America/New_York',isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await context.addInitScript(({key})=>{localStorage.setItem(key,JSON.stringify({profile:{goal:'maintain',level:'Beginner',equipment:'home',days:3,age:35,weight:80,height:180,sex:'male'},logs:[],weights:[],foodLog:[],workoutLayoutVersion:2}))},{key});await page.goto('http://127.0.0.1:'+server.address().port+'/fitness.html');await page.evaluate(()=>{saveNutritionTargets({protein:190,carbs:225,fat:80,calories:2380,source:'manual'});state.importedNutrition=[{source:'com.cronometer.android.gold',date:foodDate(),macros:[129,1,30,0],updatedAt:new Date().toISOString()}];state.nutritionSource='com.cronometer.android.gold';logRecipeFood(0);logRecipeFood(4);logCustomFood(parseCustomFood({name:'My custom meal',protein:'50',carbs:'50',fat:'50',calories:'850',photoKey:'plate'}),1,true);state.mealPlan={[foodDate()]:{breakfast:0,lunch:4,dinner:5}};tab='eat';render()});const before=await page.evaluate(()=>JSON.stringify(state));const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Fits '+width);await fits();assert.equal(await page.locator('.eat-hub-slide').count(),6);
if(width===390){
 const plan=await page.locator('.eat-hub .eat-planner').boundingBox();
 const nav=await page.locator('.nav').boundingBox();
 assert.equal(await page.locator('.eat-hub-plan-photos img').count(),3);
 const photos=await page.locator('.eat-hub-plan-photos').boundingBox();
 assert(photos.width>=plan.width-22,'Meal photos span the plan card');
 const mealNames=page.locator('.eat-hub-plan-meal-name');
 assert.equal(await mealNames.count(),3);
 assert((await page.locator('.eat-hub-plan-photos img').first().boundingBox()).height>=64);
 const actions=await page.locator('.eat-hub .diary-log-action').boundingBox();
 assert(actions.y+actions.height<=nav.y,'The quick actions fit above navigation');
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 await page.screenshot({path:path.join(out,'eat-polish-390.jpg'),type:'jpeg',quality:88});
 await page.evaluate(()=>{
  const day=state.mealPlan[foodDate()];
  delete day.dinner;
  render();
 });
 assert.equal(await mealNames.count(),2);
 assert((await page.locator('.eat-hub-plan-meal').first().boundingBox()).width>photos.width/3);
 await page.evaluate(()=>{
  state.mealPlan[foodDate()].dinner=5;
  render();
  window.scrollTo(0,0);
 });
}
assert.equal(await page.locator('#screen .food-log-list, #screen .quick-meals, #screen .recipe-discovery').count(),0);
const backToEat=page.getByRole('button',{name:'Back to Eat',exact:true});
if(width===390){
 const results=await page.evaluate(()=>{
  const goals={calories:2300,protein:100,carbs:250,fat:80};
  const meal=(totals,missing=[])=>EzpzCoach.idea({entries:[{name:'Fixture'}],totals,missing},goals);
  const count=foodEntries().length;
  const carb=meal([900,100,150,60]),fat=meal([1000,100,200,45]);
  return [carb?.key,fat?.key,meal([2300,100,150,60]),meal([900,100,150,60],[false,false,true]),foodEntries().length===count];
 });
 assert.deepEqual(results,['carbs','fat',null,null,true]);
}
const coach=page.locator('.eat-hub-insight');
assert.match(await coach.innerText(),/% of protein goal.*g left/i);
assert.deepEqual(await page.locator('.eat-hub-companion button:not(.eat-hub-ghost)').allTextContents(),['Plan','Insights','Recipes','Kitchen']);
for(const opener of [coach,page.locator('.eat-hub-companion button[data-eat-shortcut=insights]:not(.eat-hub-ghost)')]){
 await opener.click();
 assert(await page.locator('.eat-destination-insights').isVisible());
 assert.equal(await page.locator('[data-recipe-card]').count(),0);
 assert.equal(await page.locator('.eat-insights-chart li').count(),7);
 assert.equal(await page.locator('.eat-insights-chart .eat-insights-bar').count(),1);
 assert.equal(await page.locator('.eat-insights-chart .eat-insights-dash').count(),6);
 await fits();
 await backToEat.click();
}
await coach.click();
await page.locator('.eat-insights-diary').click();
assert(await page.locator('.eat-destination-diary').isVisible());
await backToEat.click();
if(width===390){
 await page.setViewportSize({width,height:690});
 const plan=page.locator('.eat-hub .eat-planner');
 await plan.scrollIntoViewIfNeeded();
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 const planBox=await plan.boundingBox(),navBox=await page.locator('.nav').boundingBox();
 assert(planBox.y+planBox.height<=navBox.y,'The full plan can scroll above the navigation');
 await page.setViewportSize({width,height:784});
 await page.evaluate(()=>window.scrollTo(0,0));
}
await page.locator('.eat-hub-companion [data-eat-shortcut=plan]').click();
assert.equal(await page.locator('.planner-hero h2').textContent(),'My Plan');
await page.locator('[data-flex-add]').click();
assert(await page.locator('[data-flex-add-kind="workout"]').isVisible());
await page.evaluate(()=>window.ezpzAndroidBack());
await page.getByRole('button',{name:/Back to Eat/}).first().click();
assert(await page.locator('.eat-hub').isVisible());
assert.equal(await page.locator('.eat-hub .diary-log-action button').count(),4);
assert.equal(await page.locator('.eat-hub-slide.is-centered strong').textContent(),'Recipes');
await page.locator('.eat-hub-slide.is-centered').press('ArrowRight');
await page.locator('.eat-hub-slide.is-centered', {hasText:'Learn'}).waitFor();
await page.locator('.eat-hub-slide.is-centered').click();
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
for(const topic of ['basics','goal','styles','practical','research']){
 await page.locator('.ez-library summary').click();
 await learn.locator('[data-eat-learn-topic="'+topic+'"]').click();
 const guides=page.locator('.eat-learn-guides');
 assert.equal(await guides.locator('details').count(),3);
 assert(await guides.locator('details').first().getByRole('link').isVisible());
 assert(await guides.locator('a').evaluateAll(links=>links.every(a=>a.protocol==='https:'&&a.rel.includes('noopener'))));
 await guides.locator('summary').last().click();
 assert(await guides.locator('details').last().getByRole('link').isVisible());
 const suggested=page.locator('.eat-learn-coach-actions button');
 assert(await suggested.isVisible());
 const recommendedText=(await suggested.textContent()).trim();
 await suggested.click();
 assert.equal(await guides.locator('details[open] summary').filter({hasText:recommendedText}).count(),1);
 await fits();
 if(width===390&&topic==='basics')await page.screenshot({path:path.join(out,'eat-learn-details-390.jpg'),type:'jpeg',quality:88});
 if(topic==='basics')await page.getByRole('button',{name:'Back to Learn',exact:true}).click();
 else await page.evaluate(()=>window.ezpzAndroidBack());
 assert(await learn.isVisible());
}
await backToEat.click();
await page.locator('[data-eat-shortcut=quick]').click();
assert.equal(await page.locator('[data-food-flow-tab=saved]').getAttribute('aria-selected'),'true');
assert.equal(await page.locator('#food-saved-slot [data-quick-view=favourites]').getAttribute('aria-pressed'),'true');
await page.getByRole('button',{name:'Back to food diary',exact:true}).click();
await page.getByRole('button',{name:'Log food',exact:true}).click();
const find=page.locator('#food-find-view');
const chef=find.locator('.food-chef-message');
assert(await chef.isVisible());
assert((await chef.textContent()).length>0);
assert.equal(await find.locator('input:visible').count(),1);
assert.equal(await page.evaluate(()=>{
 const lines=Object.values(foodChefLines).flat();
 return new Set(lines).size;
}),54);
assert.deepEqual(await page.evaluate(()=>{
 const empty={entries:[],diaryEntries:[],missing:[false,false,false,false],totals:[0,0,0,0]};
 const logged={...empty,entries:[{}],totals:[943,76,110,21]};
 return [
  foodChefContext(empty,190,true,0),
  foodChefContext(logged,190,true,0),
  foodChefContext(logged,80,true,0),
  foodChefContext({...logged,missing:[false,true,false,false]},190,true,0),
  foodChefContext(logged,190,false,0),
  foodChefContext(logged,190,true,1)
 ];
}),['empty','protein','logged','partial','history','draft']);
await find.getByRole('tab',{name:'Saved'}).click();
assert(await find.getByRole('searchbox',{name:'Search saved and recent foods'}).isVisible());
assert.equal(await find.locator('#food-search-slot input:visible').count(),1);
await find.getByRole('tab',{name:'Recipes'}).click();
const recipeSearch=find.getByRole('searchbox',{name:'Search recipes or ingredients'});
assert(await recipeSearch.isVisible());
await recipeSearch.fill('greek yogurt berry bowl');
assert.equal(await find.locator('.picker-results [data-open-meal]:visible').count(),1);
await find.getByRole('tab',{name:'Foods'}).click();
assert(await chef.isVisible());
await fits();
await page.locator('[data-tab=eat]').click();
await page.locator('[data-eat-shortcut=create]').click();
assert(await page.locator('#food-review-view').isVisible());
await page.locator('[data-tab=eat]').click();
await page.locator('[data-eat-shortcut=barcode]').click();
assert(await page.locator('#barcode-panel').isVisible());
assert(await page.locator('#barcode-panel .eat-scanner-tip').isVisible());
assert(await page.locator('#barcode-panel .food-camera-frame').evaluate(el=>getComputedStyle(el).pointerEvents==='none'));
await page.locator('[data-barcode-close]').click();
await page.locator('[data-tab=eat]').click();
await page.locator('.eat-hub-companion [data-eat-shortcut=recipes]').click();
assert.equal(await page.locator('.eat-destination-header h2').evaluate(el=>document.activeElement===el),true);
await page.locator('[data-recipe-card]:visible [data-open-meal]').first().click();
assert.equal(await page.locator('body').getAttribute('data-view'),'meal');
await page.evaluate(()=>window.ezpzAndroidBack());
assert(await page.locator('.eat-destination-recipes').isVisible());
await page.evaluate(()=>window.ezpzAndroidBack());
assert(await page.locator('.eat-hub').isVisible());
await page.locator('[data-eat-shortcut=diary]').click();

assert(await page.locator('.eat-destination-diary').isVisible());
assert.equal(Math.round((await backToEat.boundingBox()).width),44,'Destination back button retains its compact width');assert(await page.locator('.hearth187 .station187').isVisible());assert.equal(await page.locator('.food-macro-grid>div').count(),3);assert((await page.locator('.food-diary-overview').boundingBox()).height<240,'Compact summary');assert.equal(await page.locator('.home-energy-ring').count(),0);const colors=await page.locator('.food-macro-grid>div').evaluateAll(es=>es.map(e=>getComputedStyle(e).backgroundColor));assert.equal(new Set(colors).size,3);for(const el of await page.locator('.food-macro-grid>div').all())assert(await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Macro fits');assert.equal(await page.locator('.food-log-entry').count(),3);assert.equal(await page.locator('[data-edit-food]').first().isVisible(),false);
await page.locator('.food-log-actions>summary').first().focus();await page.keyboard.press('Enter');assert(await page.locator('[data-edit-food]').first().isVisible());await page.keyboard.press('Escape');assert.equal(await page.locator('[data-edit-food]').first().isVisible(),false);const today=await page.evaluate(()=>foodDate()),yesterday=await page.evaluate(()=>datePlus(foodDate(),-1));await page.locator('#diary-date').click();
const calendar=page.locator('#app-calendar');
assert(await calendar.isVisible());
assert.equal(await calendar.locator('.app-calendar-navigation strong').evaluate(el=>getComputedStyle(el).color),'rgb(241, 255, 245)');
await page.evaluate(()=>window.ezpzAndroidBack());
await calendar.waitFor({state:'detached'});
assert.equal(await page.locator('body').getAttribute('data-view'),'eat');
await page.locator('#diary-date').click();
if(today.slice(0,7)!==yesterday.slice(0,7))await calendar.locator('[data-calendar-month="-1"]').click();
await calendar.locator('[data-calendar-date="'+yesterday+'"]').click();
assert.equal(await page.locator('#diary-date').inputValue(),yesterday);
assert.equal(await page.locator('.food-log-entry').count(),0);await page.locator('[data-diary-today]').click();assert.equal(await page.locator('.food-log-entry').count(),3);await page.locator('.eat-targets-open').click();assert.equal(await page.locator('body').getAttribute('data-view'),'nutrition-targets');await page.evaluate(()=>window.ezpzAndroidBack());assert.equal(await page.locator('body').getAttribute('data-view'),'eat');assert.equal(await page.evaluate(()=>JSON.stringify(state)),before,'Navigation is read only');
if(width===390){await page.screenshot({path:path.join(out,'home-appearance-diary-390.jpg'),type:'jpeg',quality:85});await page.locator('.food-log-entry').first().scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'eat-hybrid-diary-390.jpg'),type:'jpeg',quality:85})}
const total=await page.evaluate(()=>foodSummary().totals[0]);await page.locator('.food-log-actions>summary').first().click();await page.locator('[data-nutrition-duplicate]').first().click();assert((await page.evaluate(()=>foodSummary().totals[0]))<total);await page.locator('.food-log-actions>summary').first().click();await page.locator('[data-nutrition-duplicate]').first().click();assert.equal(await page.evaluate(()=>foodSummary().totals[0]),total);await page.locator('.food-log-actions>summary').first().click();await page.locator('[data-edit-food]').first().click();await page.locator('.food-edit-form [name=servings]').fill('2');await page.locator('.food-edit-form button.primary').click();assert.equal(await page.evaluate(()=>foodEntries()[0].servings),2);await page.locator('.food-log-actions>summary').first().click();await page.locator('[data-remove-food]').first().click();assert.equal(await page.locator('.food-log-entry').count(),2);await page.locator('[data-undo-removal]').click();assert.equal(await page.locator('.food-log-entry').count(),3);
await page.locator('[data-tab=eat]').click();
const hydrationSlide=page.locator('.hydration-slide');
await hydrationSlide.locator('[data-hydration-plus]').click();
assert.match(await hydrationSlide.locator('[data-hydration-total]').innerText(),/250 mL/);
assert.equal(await hydrationSlide.locator('.hydration-glass').evaluate(el=>el.style.getPropertyValue('--hydration-fill')),'25%');
for(const height of [568,784]){
 const original=page.viewportSize();
 await page.setViewportSize({width,height});
 assert(await hydrationSlide.evaluate(cover=>{
  const outer=cover.getBoundingClientRect(),glass=cover.querySelector('.hydration-glass').getBoundingClientRect();
  return glass.top>=outer.top+2&&glass.bottom<=outer.bottom-2&&glass.height>=22;
 }),'The full hydration glass fits on a '+width+' × '+height+' screen');
 await page.setViewportSize(original);
}
await hydrationSlide.locator('.hydration-open').click();
const tracker=page.locator('.hydration-tracker');
assert.match(await tracker.locator('[data-hydration-total]').innerText(),/250 mL/);
await tracker.locator('.hydration-settings summary').click();
for(const appearance of [{mode:'light',accent:'emerald'},{mode:'dark',accent:'emerald'},{mode:'dark',accent:'lavender'}]){
 await page.evaluate(appearance=>applyAppAppearance(appearance),appearance);
 for(const themeOption of await tracker.locator('.hydration-units label').all()){
  assert(await themeOption.evaluate(el=>{
   const lum=s=>s.match(/\d+/g).slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
   const s=getComputedStyle(el),fg=lum(s.color),bg=lum(s.backgroundColor);
   return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)>=4.5;
  }));
 }
}
await tracker.locator('[name=unit][value=oz]').check();
assert.equal(await tracker.locator('[name=serving]').inputValue(),'8.45');
await tracker.getByRole('button',{name:'Save settings'}).click();
assert.match(await tracker.locator('[data-hydration-plus]').innerText(),/8.5 fl oz/);
assert.equal(await page.evaluate(()=>state.hydration.serving),250);
await tracker.locator('[name=unit][value=ml]').check();
await tracker.locator('[name=serving]').fill('500');
await tracker.locator('[name=goal]').fill('2000');
await tracker.getByRole('button',{name:'Save settings'}).click();
await tracker.locator('[data-hydration-plus]').click();
assert.match(await tracker.locator('[data-hydration-total]').innerText(),/750 mL/);
await tracker.locator('[data-hydration-minus]').click();
assert.match(await tracker.locator('[data-hydration-total]').innerText(),/250 mL/);
await tracker.locator('#hydration-day').fill(yesterday);
assert.match(await tracker.locator('[data-hydration-total]').innerText(),/^0 mL$/);
assert(await tracker.locator('[data-hydration-minus]').isDisabled());
await tracker.locator('[data-hydration-plus]').click();
assert.match(await tracker.locator('[data-hydration-total]').innerText(),/^500 mL$/);
for(const id of ['water','fluids','habit']){
 await page.locator('[data-hydration-guide="'+id+'"]').click();
 const guide=page.locator('.hydration-guide-points');
 assert.equal(await guide.locator('article .hydration-point-icon svg').count(),3);
 assert(await page.locator('.hydration-guide-banner').isVisible());
 assert.match(await guide.getByRole('link').getAttribute('href'),/^https:\/\/(www\.)?(cdc\.gov|nhs\.uk)\//);
 await page.evaluate(()=>window.ezpzAndroidBack());
 assert.equal(await tracker.locator('#hydration-day').inputValue(),yesterday);
}
await backToEat.click();
assert.match(await hydrationSlide.locator('[data-hydration-total]').innerText(),/250 mL/);
await page.locator('.eat-hub-slide[data-eat-shortcut=learn]').click();
await page.locator('[data-learn-hydration]').click();
await page.getByRole('button',{name:'Back to Learn',exact:true}).click();
assert(await learn.isVisible());
assert(await page.evaluate(()=>JSON.stringify(restoredState(state).hydration)===JSON.stringify(state.hydration)));
if(width===390){
 await page.locator('[data-learn-hydration]').click();
 await page.screenshot({path:path.join(out,'eat-hydration-390.png')});
}
await page.locator('[data-tab=eat]').click();
await page.locator('.eat-hub-companion [data-eat-shortcut=recipes]').click();
const recipeCards=page.locator('.recipe-list-entry:visible');
const firstHat=recipeCards.first().locator('[data-cookbook-recipe]');
if(width===390)await page.screenshot({path:path.join(out,'home-appearance-recipes160.jpg')});
await firstHat.click();
if(width===390)await page.screenshot({path:path.join(out,'home-appearance-picker160.jpg')});
const pick160=page.locator('.choose160[open]');
assert.equal(await pick160.locator('input:checked').getAttribute('value'),'breakfast');
await fits();
await pick160.locator('[type=submit]').click();
assert.equal(await firstHat.getAttribute('aria-pressed'),'true');
await page.locator('.saved160 button').first().click();
assert.equal(await firstHat.getAttribute('aria-pressed'),'false');
await firstHat.click();
await pick160.locator('[type=submit]').click();
await page.locator('.saved160').evaluate(el=>el.remove());
await recipeCards.nth(1).locator('[data-open-meal]').click();
await page.locator('.meal-detail [data-cookbook-recipe]').click();
await pick160.locator('[type=submit]').click();
await page.locator('[data-tab=eat]').click();
await page.locator('[data-eat-shortcut=cookbook]').click();
assert.equal(await page.locator('.cookbook-category-card').count(),6);
await page.locator('[data-cookbook-edit]').click();
await page.getByRole('button',{name:'Edit Breakfast'}).click();
const editor=page.locator('.cookbook-category-dialog');
await editor.getByLabel('Category name').fill('Morning meals');
await editor.locator('[data-personal-photo-input]:not([capture])').setInputFiles(path.join(root,'meal-images/meal-0.jpg'));
await page.locator('[data-photo-apply]').click();
await editor.getByRole('button',{name:'Save category'}).click();
await page.getByRole('button',{name:'Add category'}).click();
await editor.getByLabel('Category name').fill('Family Recipes');
await editor.getByRole('button',{name:'Save category'}).click();
await page.getByRole('button',{name:'Done',exact:true}).click();
assert.equal(await page.locator('.cookbook-category-card').count(),7);
assert((await page.getByRole('button',{name:'Morning meals',exact:true}).locator('img').getAttribute('src')).startsWith('data:image/'));
if(width===390)await page.screenshot({path:path.join(out,'home-appearance-cookbook160.jpg')});
await page.getByRole('button',{name:'Family Recipes',exact:true}).click();
assert(await page.locator('.empty160').isVisible());
assert.equal(await page.locator('[data-cookbook-browse]').textContent(),'Browse family recipes');
if(width===390)await page.screenshot({path:path.join(out,'home-appearance-empty160.jpg')});
await page.locator('[data-cookbook-browse]').click();
assert(await page.locator('.eat-destination-recipes [data-recipe-card]:visible').count()>0);
assert(await page.locator('.eat-destination-recipes [data-recipe-card]:visible').evaluateAll(cards=>cards.some(card=>card.dataset.mealCategory!=='dinner')));
await page.getByRole('button',{name:'Back to My Cookbook'}).click();
await page.getByRole('button',{name:'Back to My Cookbook'}).click();
await page.getByRole('button',{name:'All saved',exact:true}).click();
const book=page.locator('.cookbook-page');
// The fixture's remembered meal is personal. Only the two chef-hat saves belong here.
assert(await page.evaluate(()=>quickMealEntries('personal').some(f=>f.name==='My custom meal')&&
 !quickMealEntries('saved').some(f=>f.name==='My custom meal')));
assert.equal(await book.locator('.cookbook-pagination [role=status]').textContent(),'1 of 2');
if(width===390){
 await book.evaluate(el=>{
  const touch=(clientX,clientY)=>new Touch({identifier:1,target:el,clientX,clientY});
  el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[touch(280,410)]}));
  el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,changedTouches:[touch(120,416)]}));
 });
}else await book.locator('[data-cookbook-turn="1"]').click();
assert.equal(await book.locator('.cookbook-pagination [role=status]').textContent(),'2 of 2');
await book.locator('.recipe-star').click();
assert.equal(await book.locator('.recipe-star').getAttribute('aria-pressed'),'true');
assert.equal(await book.locator('.cookbook-pagination [role=status]').textContent(),'2 of 2');
const removed=Number(await book.locator('[data-cookbook-recipe]').getAttribute('data-cookbook-recipe'));
await book.locator('[data-cookbook-recipe]').click();
assert.equal(await book.locator('.cookbook-pagination [role=status]').textContent(),'1 of 1');
assert(await page.evaluate(i=>state.favouriteRecipes.includes(i)&&!state.cookbookRecipes.includes(i),removed));
assert(await page.locator('[data-cookbook-create]').isVisible());
await page.locator('[data-cookbook-browse]').click();
assert(await page.locator('.eat-destination-recipes').isVisible());
await page.getByRole('button',{name:'Back to My Cookbook'}).click();
await page.getByRole('button',{name:'Back to My Cookbook'}).click();
await page.getByRole('button',{name:'Bakery',exact:true}).click();
await page.locator('[data-cookbook-browse]').click();
const bakeryRecipe=page.locator('.eat-destination-recipes [data-recipe-card]:visible').first();
const bakeryIndex=Number(await bakeryRecipe.getAttribute('data-recipe-index'));
await bakeryRecipe.locator('[data-cookbook-recipe]').click();
assert(await page.evaluate(i=>cookbookRecipeCategories(i).includes('bakery'),bakeryIndex));
if(width===390)await page.screenshot({path:path.join(out,'home-appearance-chapter160.jpg')});
await page.getByRole('button',{name:'Back to My Cookbook'}).click();
await page.getByRole('button',{name:'Create meal'}).click();
await page.locator('#custom-food-name').fill('Homemade bowl');
await page.getByRole('button',{name:'Add instructions',exact:true}).click();
await page.getByRole('textbox',{name:'Step 1'}).fill('Slice a banana.');
await page.getByRole('button',{name:'Add step'}).click();
await page.getByRole('textbox',{name:'Step 2'}).fill('Serve chilled.');
await page.getByRole('textbox',{name:'Notes (optional)'}).fill('Use a ripe banana.');
await page.getByRole('button',{name:'Save instructions'}).click();
await page.getByRole('button',{name:'Add ingredients'}).click();
await page.locator('#ingredient-search').fill('banana');
await page.locator('[data-ingredient-food="173944"]').click();
await page.locator('#ingredient-amount').fill('100');
await page.locator('[data-ingredient-confirm]').click();
await page.locator("[data-food-review]").click();
await page.getByRole('button',{name:'Save to My Cookbook'}).click();
await book.locator('[data-cookbook-turn="1"]').click();
await book.getByRole('button',{name:'View recipe'}).click();
assert.match(await page.locator('.sheet150 .ingredient-list').innerText(),/Banana/i);
assert.deepEqual(await page.locator('.sheet150[open] .recipe-steps li').allTextContents(),['Slice a banana.','Serve chilled.']);
assert.equal(await page.locator('.sheet150 .note150 p').innerText(),'Use a ripe banana.');
await page.locator('.sheet150 [data-edit150]').click();
await page.locator('.sheet150 textarea[name=steps]').fill('Slice a banana.\nServe with yogurt.');
await page.locator('.sheet150 form button[type=submit]').click();
assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ezpz-fitness-pilot-1')).customFoods.find(f=>f.name==='Homemade bowl').steps[1]),'Serve with yogurt.');
assert.deepEqual(await page.locator('.sheet150[open] .recipe-steps li').allTextContents(),['Slice a banana.','Serve with yogurt.']);
await page.locator('.sheet150[open] header button').click();
await page.getByRole('button',{name:'Back to My Cookbook'}).click();
await page.getByRole('button',{name:'Edit',exact:true}).click();
const done=await page.getByRole('button',{name:'Done',exact:true}).evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth}));
assert(done.width>=56&&done.scroll<=done.width);
await page.getByRole('button',{name:'Edit Bakery',exact:true}).click();
assert.equal(await editor.getByRole('button',{name:'Delete category'}).count(),0);
await editor.getByRole('button',{name:'Cancel',exact:true}).click();
const categoryId=await page.getByRole('button',{name:'Edit Family Recipes'}).getAttribute('data-edit-cookbook-category');
await page.evaluate(({categoryId,bakeryIndex})=>{
 const other=recipes.findIndex((_,i)=>!state.cookbookRecipes.includes(i));
 state.cookbookRecipes.push(other);
 state.cookbookRecipeSections[bakeryIndex]=['bakery',categoryId];
 state.cookbookRecipeSections[other]=[categoryId];
 state.customFoods.find(food=>food.name==='Homemade bowl').cookbookCategory=categoryId;
 save();
},{categoryId,bakeryIndex});
await page.getByRole('button',{name:'Edit Family Recipes'}).click();
await editor.getByRole('button',{name:'Delete category',exact:true}).click();
await editor.getByRole('button',{name:'Keep category'}).click();
assert(await editor.getByRole('button',{name:'Save category'}).isVisible());
await editor.getByRole('button',{name:'Delete category',exact:true}).click();
await editor.getByRole('button',{name:'Delete category',exact:true}).click();
assert.equal(await page.getByRole('button',{name:'Edit Family Recipes'}).count(),0);
assert(await page.evaluate(({categoryId,bakeryIndex})=>{
 const saved=JSON.parse(localStorage.getItem('ezpz-fitness-pilot-1'));
 const sections=cleanCookbookRecipeSections(saved.cookbookRecipeSections);
 return !saved.cookbookCategories.some(row=>row.id===categoryId)&&
  JSON.stringify(sections[bakeryIndex])==='["bakery"]'&&
  saved.cookbookRecipes.some(i=>cookbookRecipeCategories(i,sections).length===0)&&
  !saved.customFoods.find(food=>food.name==='Homemade bowl').cookbookCategory;
},{categoryId,bakeryIndex}));
// The diary used to overflow horizontally when a full-width dismiss button
// competed with the message. Exercise all thresholds and an Android system bar.
await page.evaluate(()=>{
 state.nutritionSource='local';state.importedNutrition=[];state.foodLog=[];
 delete state.calorieNoticeDay;
 diarySelectedDate=foodDate();
 saveNutritionTargets({source:'manual',calories:2000,protein:128,carbs:228,fat:64});
 logCustomFood({name:'Diary test',macros:[1120,87,135,27.5],photoKey:'plate'},2);
 document.documentElement.style.setProperty('--diary-nav-overlap','48px');
});
for(const kcal of [1800,2000,2350,3220,2240]){
 await page.evaluate(n=>{
  state.foodLog=[{...state.foodLog[0],date:foodDate(),name:'Diary test',macros:[n,174,270,55]}];
  openFoodDiary();
 },kcal);
 const card=page.locator('.eat-destination-diary .food-diary-overview');
 assert(await card.isVisible());
 assert.equal(await card.locator('.kcal-note').count(),kcal>2100?1:0);
 if(kcal>=1900&&kcal<=2100)assert.equal(await card.locator('.eat-intake-remaining').innerText(),'Calories in range');
 assert.equal(await card.locator('[data-kcal-ok]').count(),kcal>2100?1:0);
 await fits();
 if(kcal<=2100)continue;
 assert(!(await card.locator('.eat-intake-remaining').isVisible()));
 assert(await card.evaluate(el=>{
  const note=el.querySelector('.kcal-over'),b=note.querySelector('button').getBoundingClientRect(),r=el.getBoundingClientRect();
  return b.right<=r.right && b.width>=43 && b.width<50 && note.scrollWidth<=note.clientWidth+1;
 }));
 assert(await page.locator('#main-nav').evaluate(n=>parseFloat(getComputedStyle(n).paddingBottom)>=60));
}
assert.equal(await page.locator('.kcal-over strong').textContent(),'240 kcal above target');
if(width===390)await page.screenshot({path:path.join(out,'home-appearance-diary-notice-390.jpg')});
await page.locator('[data-kcal-ok]').click();
assert(await page.locator('.eat-destination-diary .eat-intake-remaining').isVisible());
await page.evaluate(()=>openFoodDiary());
assert.equal(await page.locator('.kcal-over').count(),0);
assert(await page.evaluate(()=>state.calorieNoticeDay===foodDate()&&foodSummary().totals[0]===2240));
await page.evaluate(()=>{
 state.companionName='Bob';state.sleepSpace={...state.sleepSpace,ghost:true};
 state.foodLog=[];state.mealPlan={[foodDate()]:{breakfast:0,lunch:2,lunchPortion:1.5}};
 openFoodDiary();
});
assert.equal(await page.locator('.eat-destination-header h2').textContent(),'Bob’s Kitchen');
assert.equal(await page.locator('.start189 button').count(),3);
if(width===390){
 await page.screenshot({path:path.join(out,'home-appearance-kitchen-empty.jpg')});
 for(const label of ['Recipes','Cookbook','Favorites']){
  await page.locator('.start189 button').filter({hasText:label}).click();
  assert.equal(await page.locator('.start189').count(),0);
  if(label==='Favorites')assert.equal(await page.locator('#food-saved-slot [data-quick-view=favourites]').getAttribute('aria-pressed'),'true');
  await page.evaluate(()=>openFoodDiary());
 }
}
assert(await page.evaluate(()=>{
 const stage=document.querySelector('.hearth187');
 return stage.offsetHeight>=232&&getComputedStyle(stage,'::before').backgroundSize==='cover'
  &&Array.from(stage.querySelectorAll('.station187 img')).every(img=>getComputedStyle(img).objectFit==='contain');
}),'Kitchen uses a taller scene and preserves both chef poses');
const planned187=page.locator('.tabs187 button:last-child');
await planned187.click();
await fits();
assert.equal(await page.locator('.dish187').count(),2);
assert.equal(await page.evaluate(()=>foodEntries().length),0);
if(width===390)await page.screenshot({path:path.join(out,'home-appearance-kitchen-plan.jpg'),fullPage:true});
await page.locator('.log187').first().click();
assert(await page.locator('.log187').first().isDisabled());
assert.equal(await page.evaluate(()=>foodEntries().length),1);
await page.locator('.dish187').last().click();
assert.equal(await page.locator('.sheet150 #adjust150').inputValue(),'1.5');
await page.locator('.sheet150 [data-log150]').click();
assert.equal(await page.evaluate(()=>foodEntries().length),2);
assert(await page.locator('.log187').last().isDisabled());
await page.locator('.tabs187 button').first().click();
assert.equal(await page.locator('.food-log-entry').count(),2);
await page.evaluate(()=>window.scrollTo(0,0));
if(width===390)await page.screenshot({path:path.join(out,'home-appearance-kitchen-logged.jpg'),fullPage:true});
await page.evaluate(()=>{state.sleepSpace.ghost=false;openFoodDiary()});
assert.equal(await page.locator('.hearth187').count(),0);
assert.equal(await page.locator('.food-log-entry').count(),2);
await fits();
if(width===390){
 await page.setViewportSize({width:360,height:704});
 await page.evaluate(()=>{
  state.companionName='Kaspy';state.sleepSpace.ghost=true;
  saveNutritionTargets({source:'manual',calories:3029,protein:152,carbs:378,fat:101});
  state.foodLog=[['Turkey wrap',[1347,151,131,23]],['Spinach mushroom egg toast plate',[1275,85,63,79]],['Bananas, raw',[89,1,23,0]]].map(([name,macros],i)=>({id:'fixture-'+i,name,macros,date:foodDate(),servings:i===2?1:3,...(i===2?{custom:true,photoKey:'plate'}:{recipeIndex:recipes.findIndex(r=>r.name===name)})}));
  openFoodDiary();window.scrollTo(0,0);
 });
 await page.waitForTimeout(350);
 await page.screenshot({path:path.join(out,'home-appearance-kitchen-samsung.jpg')});
 assert(await page.evaluate(()=>document.querySelector('.food-log-entry').getBoundingClientRect().bottom<=document.querySelector('#main-nav').getBoundingClientRect().top));
 await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
 assert(await page.evaluate(()=>{
  const panel=document.querySelector('.kitchen187.forest187'),nav=document.querySelector('#main-nav').getBoundingClientRect();
  return panel.getBoundingClientRect().bottom>=nav.top-1&&Array.from(panel.querySelectorAll('.food-log-entry')).at(-1).getBoundingClientRect().bottom<=nav.top+1;
 }),'Last entry clears navigation while the forest reaches it');
 await page.screenshot({path:path.join(out,'home-appearance-kitchen-bottom.jpg')});
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await page.locator('.portion188 summary').first().click();
 assert(await page.locator('.portion188 .food-log-macros').first().isVisible());
 await page.setViewportSize({width,height:850});
}
console.log('PASS shared kitchen, custom companion name, plan portions, duplicate protection, companion off',width);
console.log('PASS diary notices, dismiss, system bar clearance '+width);
await fits();assert.deepEqual(errors,[]);await context.close();console.log('PASS Eat hybrid photo/color/compactness, real menu keyboard/edit/delete/undo, date/targets/source and retained records '+width)}}finally{await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});

