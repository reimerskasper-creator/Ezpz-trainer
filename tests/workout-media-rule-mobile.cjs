const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const web=fs.existsSync(path.join(root,'native/www/index.html'))?path.join(root,'native/www'):root;
const server=http.createServer((request,response)=>{
 const file=path.resolve(web,'.'+new URL(request.url,'http://localhost').pathname);
 if(!file.startsWith(web+path.sep)){response.writeHead(403);response.end();return}
 fs.readFile(file,(error,data)=>{
  response.writeHead(error?404:200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'}[path.extname(file)]||'application/octet-stream'});
  response.end(error?'Missing':data);
 });
});
async function verify(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const failures=[];
  page.on('pageerror',error=>failures.push(error.message));
  page.on('dialog',dialog=>dialog.dismiss());
  await page.addInitScript(()=>{
   const key='ezpz-fitness-pilot-1';
   if(localStorage.getItem(key))return;
   const legacy={id:'custom-old',title:'Old personal workout',category:'Core',level:'Beginner',equipment:'Mat',minutes:'15',exercises:[{name:'Personal core drill',sets:2,reps:'10',unit:'reps',rest:60,side:false}]};
   localStorage.setItem(key,JSON.stringify({
    profile:{goal:'maintain',equipment:'home',level:'Beginner',days:3,age:35,weight:80,height:180,sex:'male'},
    selectedWorkout:legacy.id,customWorkouts:[legacy],workoutLayoutVersion:2,logs:[],weights:[],foodLog:[],
   }));
  });
  await page.goto('http://127.0.0.1:'+server.address().port+'/'+(web===root?'fitness.html':'index.html'));
  await page.waitForFunction(()=>window.EZPZPlans&&window.EZPZTrainerSpace);
  assert(await page.locator('.home-workout-empty').isVisible());
  assert.equal(await page.locator('#home-workouts-content .upcoming-row').count(),0);
  await page.evaluate(()=>{tab='library';render()});
  assert.equal(await page.locator('.library-tile').count(),195);
  assert.equal(await page.locator('.library-tile img').count(),195);
  const search=page.locator('#library-search');
  await search.pressSequentially('pulld');
  assert(await page.locator('[data-library-id="Lat Pulldown"]').isVisible());
  await search.fill('pulldwon');
  assert(await page.locator('[data-library-id="Lat Pulldown"]').isVisible());
  await search.fill('sit-to-stand');
  assert.equal(await page.locator('.library-tile').count(),1);
  await page.locator('[data-library-id="Chair Squat"]').click();
  await page.getByRole('link',{name:'Watch demo'}).click();
  assert.equal(await page.locator('video[autoplay][loop][playsinline]').getAttribute('src'),'./fitness-app/exercise-videos/chair-squat.mp4');
  await page.getByRole('button',{name:'Close',exact:true}).last().click();
  assert.equal(await page.locator('#trainer-dialog video').count(),0);
  await page.getByRole('button',{name:'All exercises'}).click();
  await search.fill('');
  await page.locator('[data-library-id="Goblet Squat"]').click();
  await page.locator('.strict-demo img').evaluate(img=>img.decode());
  const demo=page.getByRole('link',{name:'Watch demo'});
  const gobletVideo='./fitness-app/exercise-videos/goblet-squat.mp4';
  assert.equal(await demo.getAttribute('href'),gobletVideo);
  await demo.click();
  assert.equal(await page.locator('video[autoplay][loop][playsinline]').getAttribute('src'),gobletVideo);
  await page.getByRole('button',{name:'Close',exact:true}).last().click();
  await page.evaluate(()=>{state.planName='Blank test schedule';tab='planner';render()});
  await page.locator('[data-open-plan-picker="workout"]').click();
  await page.locator('#planner-picker [data-ez-tab="mine"]').click();await page.locator('[data-plan-shared-preview="custom-old"]').click();
  await page.locator('[data-plan-pick-workout="custom-old"]').click();
  assert.equal(await page.evaluate(()=>state.workoutSchedule[planSettings().date]),'custom-old');

  await page.evaluate(()=>{tab='home';render()});
  await page.getByRole('button',{name:'Manage workouts'}).click();
  await page.locator('#workout-chooser [data-ez-tab="mine"]').click();await page.locator('#workout-chooser [data-own-preview="custom-old"]').click();
  await page.locator('#own-workout-dialog [data-workout-pick="custom-old"]').click();
  assert.equal(await page.evaluate(()=>state.selectedWorkout),'custom-old');
  await page.getByRole('button',{name:'Close workout chooser'}).click();
  await page.evaluate(()=>{tab='train';render()});
  assert.equal(await page.locator('.workout-media-repair').count(),0);
  assert(await page.locator('[data-set-reps="0-0"]').isVisible());
  await page.locator('[data-trainer-video="0"]').click();
  await page.locator('#trainer-video-url').fill('https://www.youtube.com/watch?v=bxn9FBrt4-A');
  await page.locator('#trainer-video-form button[type=submit]').click();
  assert(await page.locator('[data-set-reps="0-0"]').isVisible());
  await page.locator('[data-trainer-photo="0"]').click();
  await page.locator('[data-trainer-file]').first().setInputFiles(path.join(root,'fitness-app/exercise-media/deadbug.jpg'));
  await page.waitForFunction(()=>!document.querySelector('.workout-media-repair')&&!document.querySelector('#trainer-dialog'));
  assert(await page.locator('[data-set-reps="0-0"]').isVisible());
  await page.evaluate(()=>{
   state.workoutSchedule={[foodDate()]:'custom-old'};
   state.workoutDrafts={'custom-old':{'sr0-0':'8'}};
   state.logs=[{date:new Date().toISOString(),workoutId:'custom-old',title:'Completed training',exercises:[]}];
   state.mealPlan={[foodDate()]:{breakfast:0,breakfastPortion:1}};
   state.foodLog=[];
   save();tab='more';render();
  });
  const other=await page.evaluate(()=>JSON.stringify([state.profile,state.logs,state.mealPlan,state.foodLog]));
  await page.locator('.more-plan details > summary').click();
  await page.getByRole('button',{name:'Start fresh with workouts'}).click();
  await page.getByRole('button',{name:'Reset workouts',exact:true}).click();
  const result=await page.evaluate(()=>({id:state.selectedWorkout,workouts:state.customWorkouts,schedule:state.workoutSchedule,drafts:state.workoutDrafts,media:state.trainerMedia}));
  assert.deepEqual(result,{id:undefined,workouts:[],schedule:{},drafts:{},media:{}});
  assert.equal(await page.evaluate(()=>JSON.stringify([state.profile,state.logs,state.mealPlan,state.foodLog])),other);
  await page.evaluate(()=>{
   const id='guided-gym-push-d';
   state.selectedWorkout=id;
   state.homeWorkoutChoice={id,date:foodDate()};
   state.workoutDrafts={[id]:{'sr0-0':'8'}};
   save();
  });
  await page.reload();
  assert(await page.locator('.home-workout-empty').isVisible());
  assert.equal(await page.evaluate(()=>activeWorkoutId()),'ezpz-workout');
  assert.equal(await page.evaluate(()=>state.workoutDrafts['guided-gym-push-d']['sr0-0']),'8');
  await page.evaluate(()=>{
   const date=foodDate(),id='guided-gym-push-d';
   state.workoutSchedule={[date]:id};
   state.activePlanDate=date;
   if(homeSession().plan?.id!==id||activeWorkoutId()!==id)throw Error('Scheduled legacy workout lost');
   state.workoutSchedule={};delete state.activePlanDate;
  });
  assert.equal(await page.locator('#home-workouts-content .upcoming-row').count(),0);
  await page.evaluate(()=>{tab='planner';render()});
  await page.locator('[data-open-plan-picker="workout"]').click();
  const plannerPicker=page.locator('#planner-picker');
  const presetIds=['ezpz-workout','ezpz-dumbbell-full-body','ezpz-core-express','ezpz-legs-glutes','ezpz-upper','ezpz-lower'];
  assert.deepEqual(await plannerPicker.locator('[data-plan-shared-preview^=ezpz-]').evaluateAll(es=>es.map(e=>e.dataset.planSharedPreview)),presetIds);
  const presets=await page.evaluate(()=>featuredWorkoutChoices().map(w=>({
   id:w.id,names:w.exercises.map(x=>x.name),gaps:workoutMediaGaps(w),known:knownWorkout(w.id)
  })));
  assert.deepEqual(presets.map(w=>w.id),presetIds);
  assert(presets.every(w=>w.names.length===6),'Every preset fills two exercise rows');
  const names=presets.flatMap(w=>w.names);
  assert.equal(names.length,36);for(const w of presets)assert.equal(new Set(w.names).size,6);
  assert(presets.every(w=>w.known&&!w.gaps.length),JSON.stringify(presets));
  const beforePreview=await page.evaluate(()=>JSON.stringify(state.workoutSchedule));
  await plannerPicker.locator('[data-plan-shared-preview="ezpz-workout"]').click();
  assert.equal(await page.evaluate(()=>JSON.stringify(state.workoutSchedule)),beforePreview);
  await plannerPicker.locator('[data-plan-shared-back]').click();
  await plannerPicker.locator('[data-plan-shared-preview="ezpz-workout"]').click();
  assert.equal(await plannerPicker.locator('.program-card').count(),1);
  assert(await plannerPicker.locator('[data-plan-pick-workout="ezpz-workout"]').isVisible());
  const ezpzCard=plannerPicker.locator('.chooser-preset-preview').filter({has:page.locator('[data-plan-pick-workout="ezpz-workout"]')});
  assert(await ezpzCard.isVisible(),'EZPZ workout card is visible in the current picker');
  assert((await ezpzCard.innerText()).includes('EZPZ Anywhere'),'EZPZ workout is named in the picker');
  await plannerPicker.locator('.chooser-preset-bar [data-plan-picker-action="close"]').click();
  await page.evaluate(()=>{tab='home';render()});
  await page.locator('[data-overview-workout]').click();
  const chooser=page.locator('#workout-chooser');
  assert(await chooser.isVisible());
  assert.equal(await chooser.locator('[data-premade-preview]').count(),6);
  const hero=chooser.locator('.trainer-banner');
  assert(await hero.isVisible());
  await hero.evaluate(async el=>{const img=new Image();img.src=getComputedStyle(el).backgroundImage.split('"')[1];await img.decode()});
  fs.mkdirSync(path.join(root,'test-results'),{recursive:true});
  await chooser.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
  await page.screenshot({path:path.join(root,'test-results/trainer-space-picker164.jpg')});
  assert.equal(await chooser.locator('.ez-create').count(),1);
  await chooser.locator('[data-premade-preview="ezpz-workout"]').click();
  const tiles=chooser.locator('.chooser-preset-preview .program-exercise-grid li');
  assert.equal(await tiles.count(),6);
  assert.equal(await tiles.locator('.program-exercise-photo img').count(),6);
  assert.equal(await tiles.locator('.program-exercise-photo .demo-badge svg').count(),6);
  assert.match(await tiles.last().locator('small.demo-dose').innerText(),/per side ·\s*45s rest/);
  assert((await chooser.locator('.chooser-preset-bar button').first().boundingBox()).y>=28);
  await page.screenshot({path:path.join(root,'test-results/trainer-space-preview164.jpg')});
  await chooser.locator('[data-map164]').click();
  assert(await page.locator('.trainer-map .recap-anatomy').isVisible());
  await page.locator('.trainer-map button').click();
  for(const tile of await tiles.all()){
   const photo=await tile.locator('img').boundingBox(),title=await tile.locator('strong').boundingBox();
   assert(photo.x+photo.width<=title.x+1,'Preview photo is beside the exercise name');
  }
  await page.evaluate(()=>window.ezpzAndroidBack());
  assert.equal(await chooser.locator('.ez-create').count(),1);
  await chooser.locator('[data-premade-preview="ezpz-workout"]').click();
  assert(await chooser.locator('[data-ez-plan]').isVisible());assert(await chooser.locator('[data-build-from]').isVisible());
  await chooser.locator('[data-ez-start="ezpz-workout"]').click();
  assert(!await chooser.isVisible());
  assert.equal(await page.evaluate(()=>activeWorkoutId()),'ezpz-workout');
  assert.equal(await page.evaluate(()=>state.workoutSchedule[foodDate()]),undefined);
  const quickSwap=page.locator('.trainer-photo-swap[data-compact-swap="0"]');
  await quickSwap.click();
  const swapDialog=page.locator('#trainer-swap-0');
  assert(await swapDialog.isVisible());
  await swapDialog.getByRole('searchbox').fill('Dead Bug Heel Taps');
  await swapDialog.locator('[data-exercise-name="Dead Bug Heel Taps"]').click();
  assert((await page.getByRole('heading',{name:'Dead Bug Heel Taps',exact:true}).innerText()).includes('Dead Bug Heel Taps'));
  await page.evaluate(()=>{state.selectedWorkout='guided-home-legs-a';state.activePlanDate=foodDate();state.workoutSchedule={[foodDate()]:state.selectedWorkout};tab='train';render();focusTrainingExercise(3)});
  await page.locator('.trainer-photo-swap[data-compact-swap="3"]').click();
  const calfSwap=page.locator('#trainer-swap-3');
  await calfSwap.getByRole('searchbox').fill('Seated Calf Raise');
  await calfSwap.locator('[data-exercise-name="Seated Calf Raise"]').click();
  assert(await page.getByRole('heading',{name:'Seated Calf Raise',exact:true}).isVisible());
  await page.evaluate(()=>{state.workoutDrafts={};tab='home';render()});

  await page.evaluate(()=>{
   state.homeWorkoutChoice.date=datePlus(foodDate(),-1);
   state.workoutSchedule={[foodDate()]:'guided-home-legs-a'};
   state.planName='Scheduled plan';tab='home';render();
  });
  assert((await page.locator('.home-workout').innerText()).includes('Legs A'));
  await page.evaluate(()=>{tab='planner';render()});
  await page.click(".plan-library-open");await page.click('.welcome157 .explore159');
  await page.click("[data-plan-manage=save]");
  await page.getByRole('button',{name:'End unsaved schedule',exact:true}).click();
  await page.locator('[data-confirm-plan]').click();
  await page.evaluate(()=>{tab='home';render()});
  assert(await page.locator('.home-workout-empty').isVisible());
  assert.equal(await page.locator('#home-workouts-content .upcoming-row').count(),0);
  await page.evaluate(()=>{state.workoutSchedule={[foodDate()]:'rest'};render()});
  assert((await page.locator('.home-workout').innerText()).includes('Make room for recovery'));
  await page.evaluate(()=>{
   state.workoutSchedule={};
   state.selectedWorkout='ezpz-workout';
   state.workoutDrafts={'ezpz-workout':{'sr0-0':'8'}};
   render();
  });
  assert(await page.locator('.overview-actions').getByRole('button',{name:'Resume workout'}).isVisible());
  await page.evaluate(()=>{
   state.workoutDrafts={};state.workoutSchedule={};
   state.selectedWorkout='ezpz-workout';
   state.homeWorkoutChoice={id:state.selectedWorkout,date:foodDate()};
   state.homePanels={...state.homePanels,todayWorkout:true};
   tab='home';render();
  });
  await page.locator('[data-edit-workout-exercises]').click();
  const editor=page.locator('#workout-edit-dialog');
  await editor.locator('[data-edit-index="0"]').click();
  await editor.locator('#workout-edit-search').fill('Glute');
  const bridge=editor.getByRole('button',{name:/^Glute Bridge\b/});
  assert(await bridge.isDisabled());
  assert((await bridge.innerText()).includes('Already in this workout'));
  await editor.getByRole('button',{name:/^Dumbbell Romanian Deadlift\b/}).click();
  await editor.getByRole('button',{name:'Apply changes'}).click();
  assert((await page.locator('.home-workout').innerText()).includes('Dumbbell Romanian Deadlift'));
  await page.evaluate(()=>{
   nutritionMode='calculator';nutritionStep=2;nutritionDraft={units:'metric',sex:'male',age:35,weight:80,height:180,context:'standard',goal:'maintain',pace:'gentle',activity:'moderate'};
   tab='nutrition-targets';render();
  });
  for(const theme of [{mode:'dark',accent:'emerald'},{mode:'light',accent:'emerald'},{mode:'dark',accent:'lavender'}]){
   await page.evaluate(theme=>{state.appAppearance=theme;nutritionStep=1;render()},theme);
   const goal=page.locator('.nutrition-routine-picker').first();
   const pace=page.locator('.nutrition-routine-picker').last();
   await goal.locator('summary').click();
   for(const option of await goal.locator('label').all())await checkSwapRowContrast(option);
   await goal.getByRole('radio',{name:'Lose fat'}).check();
   assert.match(await goal.locator('summary').innerText(),/Lose fat/);
   await pace.locator('summary').click();
   for(const option of await pace.locator('label').all())await checkSwapRowContrast(option);
   await pace.getByRole('radio',{name:'Steady adjustment'}).check();
   assert.match(await pace.locator('summary').innerText(),/Steady adjustment/);
   assert.equal(await page.locator('#nutrition-routine').evaluate(form=>new FormData(form).get('goal')),'lose');
   assert.equal(await page.locator('#nutrition-routine').evaluate(form=>new FormData(form).get('pace')),'steady');
  }
  await page.evaluate(()=>{nutritionStep=2;render()});
  await page.locator('#nutrition-result-protein').fill('280');
  assert.equal(await page.locator('[data-nutrition-macro=protein]').innerText(),'280 g');
  assert.match(await page.locator('[data-nutrition-macro=carbs]').innerText(),/^\d+ g$/);
  assert.equal(await page.locator('[data-adjusted-carbs]').innerText(),'');
  await page.locator('#nutrition-result button[type=submit]').click();
  assert.equal(await page.evaluate(()=>state.nutritionTargets.protein),280);
  await page.evaluate(()=>{state.workoutSchedule={};state.workoutDrafts={}});
  const sameMuscle=/Seated Leg Curl|Slider Hamstring Curl|Standing Single-Leg Machine Leg Curl/;
  async function checkSwapRow(row){
   assert.match(await row.innerText(),sameMuscle);
   assert.match(await row.innerText(),/Shared primary muscle/);
   await checkSwapRowContrast(row);
  }
  async function checkSwapRowContrast(row){
   const contrast=await row.evaluate(button=>{
    const rgb=text=>text.match(/[\d.]+/g).slice(0,3).map(Number);
    const luminance=text=>rgb(text).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
     .reduce((total,x,i)=>total+x*[.2126,.7152,.0722][i],0);
    const style=getComputedStyle(button),foreground=luminance(style.color),background=luminance(style.backgroundColor);
    return (Math.max(foreground,background)+.05)/(Math.min(foreground,background)+.05);
   });
   assert(contrast>=4.5,'Picker option contrast: '+contrast);
  }
  for(const appearance of [{mode:'dark',accent:'emerald'},{mode:'light',accent:'emerald'},{mode:'dark',accent:'lavender'}]){
   await page.evaluate(theme=>{
    state.appAppearance=theme;
    state.selectedWorkout='guided-gym-legs-a';state.activePlanDate=foodDate();state.workoutSchedule={[foodDate()]:state.selectedWorkout};tab='train';render();focusTrainingExercise(4);
   },appearance);
   await page.locator('.trainer-photo-swap[data-compact-swap="4"]').click();
   const trainerPicker=page.locator('#trainer-swap-4');
   await checkSwapRow(trainerPicker.locator('[data-exercise-name]').first());
   await trainerPicker.getByRole('searchbox').fill('hamstring curl');
   assert(await trainerPicker.locator('[data-exercise-name="Slider Hamstring Curl"]').isVisible());
   await trainerPicker.getByRole('button',{name:'Close',exact:true}).click();

   await page.evaluate(()=>{
    state.homeWorkoutChoice={id:state.selectedWorkout,date:foodDate()};tab='home';render();
   });
   await page.locator('[data-edit-workout-exercises]').click();
   const planEditor=page.locator('#workout-edit-dialog');
   await planEditor.locator('[data-edit-index="4"]').click();
   await checkSwapRow(planEditor.locator('[data-edit-results] button').first());
   await planEditor.getByRole('button',{name:'Close exercise editor'}).click();

   await page.evaluate(()=>startBuilder('guided-gym-legs-a'));
   const exerciseRows=page.locator('.builder-exercise');
   assert(await exerciseRows.count()>=5);
   for(let i=0;i<4;i++){
    assert.equal(await exerciseRows.nth(i).evaluate(row=>row.open),false);
    assert(await exerciseRows.nth(i).locator('.builder-exercise-summary img').isVisible());
   }
   await exerciseRows.nth(4).locator('.builder-exercise-summary').click();
   await page.locator('[data-builder-picker="4"]').click();
   const builderPicker=page.locator('#builder-exercise-picker');
   await checkSwapRow(builderPicker.locator('[data-builder-movement]').first());
   await builderPicker.getByRole('button',{name:'Close exercise picker'}).click();
  }
  await page.evaluate(()=>startBuilder(null));
  await page.locator('[data-builder-picker="0"]').click();
  const livePicker=page.locator('#builder-exercise-picker');
  await livePicker.getByRole('button',{name:'Browse all exercises',exact:true}).click();
  await livePicker.getByRole('searchbox').fill('trx');
  assert(await livePicker.locator('[data-builder-movement="Suspension Row"]').isVisible());
  await livePicker.getByRole('button',{name:'Muscle groups'}).click();
  await livePicker.getByRole('button',{name:'Cardio',exact:true}).click();
  await livePicker.locator('[data-builder-movement="Stair Machine"]').click();
  assert.equal(await page.locator('#builder-name-0').inputValue(),'Stair Machine');
  assert.equal(await page.locator('[name="timeunit0"]:checked').inputValue(),'sec');
  assert.equal(await page.locator('[name="time0"]').inputValue(),'180');
  await page.evaluate(()=>startBuilder(null));
  const cover=page.locator('.own-cover-preview .personal-workout-anatomy');
  const chest=cover.locator('.anatomy-primary[data-anatomy-region="chest"]');
  const pick=async name=>{
   const row=page.locator('.builder-exercise').first();
   if(!await row.evaluate(el=>el.open))await row.locator('summary').first().click();
   await page.locator('[data-builder-picker="0"]').click();
   if(await livePicker.getByRole('button',{name:'Muscle groups'}).count())await livePicker.getByRole('button',{name:'Muscle groups'}).click();
   await livePicker.getByRole('button',{name:'Browse all exercises',exact:true}).click();
   await livePicker.getByRole('searchbox').fill(name);
   await livePicker.locator('[data-builder-movement]').filter({hasText:name}).first().click();
  };
  await pick('Dumbbell Bench Press');
  assert(await chest.isVisible());
  await pick('Dead Bug');
  assert(await cover.locator('.anatomy-primary[data-anatomy-region="core"]').isVisible());
  await page.locator('#builder-title').fill('My anatomy workout');
  await page.locator('[data-destination="saved"]').click();
  const savedCover=page.locator('.own-saved-workout').filter({hasText:'My anatomy workout'});
  assert(await savedCover.locator('img.saved-gym').isVisible());
  await savedCover.locator('[data-own-preview]').click();
  assert(await page.locator('#own-workout-dialog .personal-workout-anatomy .anatomy-primary[data-anatomy-region="core"]').isVisible());
  assert.deepEqual(failures,[]);
  console.log('PASS: covered library, personal workout blocked until photo and video, and persistent workout-only reset.');
 }finally{await browser.close();server.close()}
}
verify().catch(error=>{console.error(error);server.close();process.exitCode=1});
