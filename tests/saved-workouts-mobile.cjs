const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');const root=path.resolve(__dirname,'..'),out=path.join(root,'test-results');fs.mkdirSync(out,{recursive:true});const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':file.endsWith('.html')?'text/html':file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'image/jpeg'});res.end(e?'':b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();try{for(const width of [320,390,430]){const context=await browser.newContext({viewport:{width,height:844},timezoneId:'America/New_York',isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{const key='ezpz-fitness-pilot-1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({profile:{goal:'maintain',level:'Beginner',equipment:'home',days:3,age:35,weight:80,height:180,sex:'male'},logs:[],weights:[],shopping:[],foodLog:[],workoutLayoutVersion:2}))});await page.goto('http://127.0.0.1:'+server.address().port+'/fitness.html');await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=120;canvas.height=80;const ctx=canvas.getContext('2d');ctx.fillStyle='#466c54';ctx.fillRect(0,0,120,80);state.personalPhotos={'photo-saved-test':canvas.toDataURL('image/jpeg',.6)};state.customWorkouts=['Morning strength','Balanced strength — my version','My saved workout with a longer title to check wrapping'].map((title,i)=>({id:'custom-saved-'+i,title,category:'Full Body',level:'Beginner',equipment:'Home dumbbells',minutes:'30',photoId:i===2?'photo-saved-test':'',exercises:[{name:'Dumbbell Bench Press',sets:3,reps:'8–12',unit:'reps',rest:60,side:false}]}));state.workoutDrafts={'custom-saved-0':{'sr0-0':'7'}};state.workoutFilters={equipment:'gym',level:'Advanced',duration:'30'};state.selectedWorkout='guided-home-full-body-a';state.workoutSchedule={[foodDate()]:'guided-home-full-body-a',[datePlus(foodDate(),1)]:'pull-a'};save();tab='home';render()});
const data=()=>page.evaluate(()=>JSON.stringify({custom:state.customWorkouts,drafts:state.workoutDrafts,photos:state.personalPhotos,logs:state.logs,food:state.foodLog,filters:state.workoutFilters,future:state.workoutSchedule[datePlus(foodDate(),1)]})),before=await data();await page.locator('.home-change-workout').click();assert(await page.locator('#workout-chooser').evaluate(d=>d.open&&Math.abs(d.getBoundingClientRect().height-innerHeight)<=2));assert.equal(await page.locator('.saved-workouts-shortcut strong b').innerText(),'3');await page.getByRole('button',{name:'Choose from saved workouts',exact:true}).click();assert.equal(await page.locator('[data-workout-pick^="custom-"]').count(),3,'Saved workouts remain available regardless of built-in program filters');assert.equal(await data(),before);assert(await page.locator('#workout-chooser').evaluate(d=>d.scrollWidth<=d.clientWidth+1));if(width===390)await page.locator('#workout-chooser').screenshot({path:path.join(out,'home-saved-workout-chooser-390.jpg')});await page.keyboard.press('Escape');assert.equal(await data(),before);assert(await page.getByRole('heading',{name:'Find your workout'}).isVisible());await page.locator('.saved-workouts-shortcut').click();await page.locator('[data-workout-pick="custom-saved-2"]').click();assert.equal(await page.locator('body').getAttribute('data-view'),'home');assert.equal(await page.evaluate(()=>state.selectedWorkout),'custom-saved-2');assert.equal(await page.evaluate(()=>state.workoutSchedule[foodDate()]),'custom-saved-2');assert.equal(await page.locator('.home-workout :is(.home-workout-hero img),.home-workout>img').getAttribute('src'),await page.evaluate(()=>state.personalPhotos['photo-saved-test']));assert.equal(await data(),before);await page.reload();assert.equal(await page.evaluate(()=>state.selectedWorkout),'custom-saved-2');
await page.evaluate(()=>{startBuilder(null);builderSection='saved';workoutBuilder()});assert.equal(await page.locator('.own-saved-workout').count(),3);assert.equal(await page.locator('[data-own-start="custom-saved-0"]').innerText(),'Resume workout →');assert(await page.locator('.own-saved-workout').evaluateAll(cards=>cards.every(c=>c.scrollWidth<=c.clientWidth+1)));const contrasts=await page.locator('.own-saved-workout').evaluateAll(cards=>{const rgb=s=>(s.match(/[\d.]+/g)||[]).slice(0,3).map(Number),lum=v=>v.map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0),ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);return cards.flatMap(card=>{const colors=getComputedStyle(card).backgroundImage.match(/rgba?\([^)]+\)/g).map(rgb);return [...card.querySelectorAll(':scope>div>span>strong,:scope>div>span>small,:scope>.personal-photo-settings>summary')].flatMap(el=>colors.map(bg=>ratio(lum(rgb(getComputedStyle(el).color)),lum(bg))))})});assert(contrasts.every(r=>r>=4.5),'Titles, meta and Change photo have at least 4.5:1 contrast');assert.equal(await data(),before);if(width===390)await page.locator('.own-saved-list').screenshot({path:path.join(out,'saved-workout-cards-390.jpg')});await page.locator('.own-saved-workout').last().locator('.own-workout-menu>summary').click();await page.locator('[data-own-photo="custom-saved-2"]').click();assert(await page.locator('[data-photo-item="custom-saved-2"] [data-personal-photo-input]').first().count());assert.equal(await data(),before);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
await page.locator('#own-workout-dialog [aria-label="Close"]').click();
const savedCard=page.locator('.own-saved-workout').filter({has:page.locator('[data-own-preview="custom-saved-1"]')});
for(const theme of [{mode:'light',accent:'emerald'},{mode:'dark',accent:'emerald'},{mode:'dark',accent:'lavender'}]){
 await page.evaluate(theme=>applyAppAppearance(theme),theme);
 await savedCard.getByRole('button',{name:'View exercises'}).click();
 const sheet=page.locator('#own-workout-dialog');
 assert(await sheet.isVisible());
 assert.equal(await sheet.locator('.own-preview-exercises li').count(),await page.evaluate(()=>state.customWorkouts.find(x=>x.id==='custom-saved-1').exercises.length));
 assert(await sheet.locator('.own-preview-exercises .exercise-thumbnail').first().isVisible());
 await sheet.getByRole('button',{name:'Close',exact:true}).click();
}
await savedCard.getByRole('button',{name:'View exercises'}).click();
await page.locator('#own-workout-dialog').getByRole('button',{name:'Edit workout'}).click();
await page.locator('#builder-title').fill('Updated custom workout');
const discard=page.locator('#discard-workout-dialog');
for(const theme of [{mode:'light',accent:'emerald'},{mode:'dark',accent:'emerald'},{mode:'dark',accent:'lavender'}]){
 await page.evaluate(theme=>applyAppAppearance(theme),theme);
 await page.locator('#workout-builder [data-action="cancel-builder"]').click();
 await discard.getByRole('heading',{name:'Discard unsaved workout changes?'}).waitFor();
 assert.equal(await discard.getByRole('button',{name:'Keep editing'}).evaluate(button=>document.activeElement===button),true);
 await page.evaluate(()=>window.ezpzAndroidBack());
 await discard.waitFor({state:'detached'});
 assert.equal(await page.locator('#builder-title').inputValue(),'Updated custom workout');
}

await page.locator('[data-action="add-builder-exercise"]').click();
await page.locator('[data-builder-picker]').last().click();
const picker=page.locator('#builder-exercise-picker');
await picker.getByRole('button',{name:'Browse all exercises',exact:true}).click();
await picker.getByRole('searchbox').fill('Dead Bug');
await picker.locator('[data-builder-movement="Dead Bug"]').click();
await page.getByRole('button',{name:'Save changes',exact:true}).click();
assert.equal(await page.evaluate(()=>state.customWorkouts.length),3);
assert.equal(await page.evaluate(()=>state.customWorkouts.find(x=>x.id==='custom-saved-1').title),'Updated custom workout');
assert(await savedCard.getByText('Updated custom workout').isVisible());
await page.evaluate(()=>{
 const date=datePlus(foodDate(),2);
 state.workoutSchedule[date]='custom-saved-1';
 state.extraWorkouts={[date]:[{slot:'extra-check',workoutId:'custom-saved-1',label:'Extra workout'}]};
 state.logs.push({date:new Date().toISOString(),workoutId:'custom-saved-1',title:'Completed custom session',exercises:[]});
});
await savedCard.locator('.own-workout-menu>summary').click();
await savedCard.getByRole('button',{name:'Delete workout',exact:true}).click();
const confirmDelete=page.locator('#own-workout-dialog');
assert.match(await confirmDelete.innerText(),/Upcoming days using this workout/);
await confirmDelete.getByRole('button',{name:'Cancel',exact:true}).click();
assert.equal(await page.evaluate(()=>state.customWorkouts.length),3);
await savedCard.locator('.own-workout-menu>summary').click();
await savedCard.getByRole('button',{name:'Delete workout',exact:true}).click();
await confirmDelete.getByRole('button',{name:'Delete workout',exact:true}).click();
assert.equal(await page.evaluate(()=>state.customWorkouts.length),2);
assert(await page.evaluate(()=>!Object.values(state.workoutSchedule).includes('custom-saved-1')&&
 !Object.values(state.extraWorkouts).flat().some(x=>x.workoutId==='custom-saved-1')&&
 state.logs.some(x=>x.workoutId==='custom-saved-1')));
await page.evaluate(()=>{state.customWorkouts=[];state.selectedWorkout='push-a';state.workoutSchedule={};save();tab='home';render()});await page.locator('[data-overview-workout]').click();await page.locator('.saved-workouts-shortcut').click();assert((await page.locator('.chooser-empty').innerText()).includes('No saved workouts yet'));const createFromSaved=page.locator('.chooser-empty [data-action="create-my-workout"]');
const firstExercisePicker=page.locator('#builder-exercise-picker');
await createFromSaved.click();
assert(await firstExercisePicker.isVisible());
assert.equal(await page.locator('#workout-builder').count(),0);
await firstExercisePicker.getByRole('button',{name:'Close exercise picker'}).click();
assert(await createFromSaved.isVisible());
await createFromSaved.click();
await page.evaluate(()=>window.ezpzAndroidBack());
assert(await createFromSaved.isVisible());
await createFromSaved.click();
await firstExercisePicker.getByRole('button',{name:'Browse all exercises',exact:true}).click();
await firstExercisePicker.getByRole('searchbox').fill('Dead Bug');
await firstExercisePicker.locator('[data-builder-movement="Dead Bug"]').click();
assert.equal(await page.locator('#builder-name-0').inputValue(),'Dead Bug');
await page.locator('#builder-title').fill('Unsaved draft');
await page.locator('#workout-builder [data-action="cancel-builder"]').click();
await discard.getByRole('heading',{name:'Discard this unsaved workout?'}).waitFor();
await discard.getByRole('button',{name:'Keep editing'}).click();
assert.equal(await page.locator('#builder-title').inputValue(),'Unsaved draft');
await page.locator('#workout-builder [data-action="cancel-builder"]').click();
await discard.getByRole('button',{name:'Discard workout'}).click();
assert.equal(await page.locator('#workout-builder').count(),0);
assert(await page.getByRole('heading',{name:'Saved workouts',exact:true}).isVisible());
assert.deepEqual(errors,[]);await context.close();console.log('PASS Home Change → saved workout selection/reload/photos, filter isolation, cancel/read-only records, matching saved card contrast/wrapping and empty-state creation '+width)}}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
