const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'..');
const packaged=path.join(root,'native/www');
const web=fs.existsSync(path.join(packaged,'index.html'))?packaged:root;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const file=path.resolve(web,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(web+path.sep)){res.writeHead(403);res.end();return}
 fs.readFile(file,(error,bytes)=>{res.writeHead(error?404:200,{'Content-Type':mime[path.extname(file)]||'image/jpeg'});res.end(error?'':bytes)});
});

(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch();
 try{
  for(const width of [320,390,430]){
   const page=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true});
   page.on("pageerror",error=>console.error(error));
   await page.addInitScript(()=>localStorage.setItem('ezpz-fitness-pilot-1',JSON.stringify({
    profile:{goal:'maintain',level:'Beginner',equipment:'home',days:3,age:35,weight:80,height:180,sex:'male'},
    logs:[],weights:[],foodLog:[],units:'metric',workoutLayoutVersion:2
   })));
   await page.goto('http://127.0.0.1:'+server.address().port+'/'+(web===root?'fitness.html':'index.html'),{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{
    const id='ezpz-workout';
    state.selectedWorkout=id;
    state.homeWorkoutChoice={id,date:foodDate()};
    const canvas=document.createElement('canvas');
    canvas.width=64;canvas.height=64;canvas.getContext('2d').fillRect(0,0,64,64);
    window.customThumb=canvas.toDataURL('image/jpeg');
    pendingPersonalPhotos['photo-test-squat']=window.customThumb;
    state.trainerMedia={
     [id+'|Bodyweight Squat']:{photoId:'photo-test-squat'},
     'guided-home-full-body-a|Goblet Squat':{photoId:'photo-test-squat'}
    };
    tab='home';render();
   });
   const custom=await page.evaluate(()=>window.customThumb);
   assert.equal(await page.locator('.home-exercise-preview img').count(),6);
   assert.equal(await page.locator('.home-exercise-preview img').first().getAttribute('src'),custom);
   await page.evaluate(()=>{
    window.testSpeech=[];
    const voice={name:'Test English',voiceURI:'test-en',lang:'en-US',localService:true};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
     getVoices:()=>[voice],speak:message=>window.testSpeech.push([message.text,message.voice?.voiceURI??null]),cancel:()=>{}
    }});
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
   });
   await page.evaluate(width=>applyAppAppearance({mode:width===390?'light':'dark',accent:width===430?'ocean':'emerald'}),width);
   await page.evaluate(()=>{window.testProfile=state.profile;state.profile=null;render()});
   assert.equal(await page.locator('#fitness-account-panel').count(),0);
   for(const [name,option,value] of [['goal','Build muscle','gain'],['level','Advanced','Advanced'],['equipment','At a gym','gym'],['days','5','5'],['sex','Female formula','female']]){
    await page.locator('#setup-'+name+'-picker').click();
    const picker=page.locator('.ez-choice-dialog[open]');
    const choice=picker.getByRole('button',{name:option,exact:true});
    assert(await choice.isVisible());
    assert(await choice.evaluate(button=>{
     const style=getComputedStyle(button);
     const light=color=>color.match(/\d+/g).slice(0,3).map(channel=>{
      const v=Number(channel)/255;
      return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
     }).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],.05);
     const foreground=light(style.color),background=light(style.backgroundColor);
     return Math.max(foreground,background)/Math.min(foreground,background)>=4.5;
    }));
    await choice.click();
    await picker.waitFor({state:'hidden'});
    assert.equal(await page.locator('#setup-'+name).inputValue(),value);
   }
   await page.locator('#setup-days-picker').click();
   await page.keyboard.press('Escape');
   await page.locator('.ez-choice-dialog').waitFor({state:'detached'});
   assert.equal(await page.locator('#setup-days').inputValue(),'5');
   await page.evaluate(()=>{state.profile=window.testProfile;render()});
   await page.getByRole('button',{name:'Manage workouts'}).click();
   const chooser=page.locator('#workout-chooser');
   assert(await chooser.isVisible());
   assert.equal(await chooser.locator('.premade-art .recap-anatomy').count(),6);
   assert(await chooser.locator('.premade-art').evaluateAll(panels=>panels.every(panel=>{
    const art=panel.querySelector('.recap-anatomy').getBoundingClientRect(),frame=panel.getBoundingClientRect();
    return art.height>0&&art.top>=frame.top&&art.bottom<=frame.bottom;
   })));
   assert.equal(await chooser.getByRole('list',{name:'Included exercises'}).count(),0);
   await chooser.locator('[data-premade-preview="ezpz-workout"]').click();
   const program=chooser.locator('.chooser-preset-preview .program-card');
   assert(await program.getByRole('heading',{name:'EZPZ Anywhere',exact:true}).isVisible());
   const cover=program.locator('.program-photo .hybrid-workout-cover');
   assert(await cover.locator('.recap-anatomy').isVisible());
   assert(await cover.evaluate(el=>el.offsetHeight<=el.offsetWidth+1));
   assert.equal(await cover.evaluate(el=>getComputedStyle(el).backgroundImage),'none');
   const grid=program.getByRole('list',{name:'Included exercises'});
   assert.equal(await grid.locator('li').count(),6);
   assert.equal(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),1);
   assert(await grid.locator('img').count()>0);
   assert(await grid.getByRole('link',{name:/Watch .* demo/}).count()>0);
   await program.locator('.program-details>summary').click();
   assert(await program.getByText('Training notes',{exact:true}).isVisible());
   await chooser.getByRole('button',{name:'Close workout preview'}).click();
   await chooser.getByRole('button',{name:'Close workout chooser'}).click();
   await page.getByRole('button',{name:'Start workout',exact:true}).click();
   assert.equal(await page.locator('body').getAttribute('data-view'),'train');
   assert.equal(await page.locator('.workout-countdown').count(),0);
   assert(await page.locator('#workout-elapsed-clock').isVisible());
   assert(await page.locator('.session-footer .footer-rest').isVisible());
   assert(await page.locator('.session-footer [data-action="finish"]').isVisible());
   await page.evaluate(()=>render());
   assert(await page.locator('#workout-elapsed-clock').isVisible());
   assert.deepEqual(await page.evaluate(()=>window.testSpeech),[]);
   assert.deepEqual(await page.locator('.set-head').first().locator('span').allTextContents(),['Set','Last time','Load','Reps','Done']);
   const inputOrder=await page.locator('.set-row').first().locator('input').evaluateAll(inputs=>inputs.map(input=>Object.keys(input.dataset)[0]));
   assert.deepEqual(inputOrder,['setReps','setDone']);
   const beforeTimerChecks=await page.evaluate(()=>JSON.stringify(state));
   await page.locator('#workout-elapsed-clock').click();
   assert.equal(await page.evaluate(()=>sessionClock().since),0);
   await page.locator('#workout-elapsed-clock').click();
   assert(await page.evaluate(()=>sessionClock().since>0));
   await page.locator('[data-rest-options]').click();
   assert(await page.locator('#r-auto').isChecked());
   if(width===390)await page.screenshot({path:path.join(root,'test-results/compact-workout-settings.jpg')});
   await page.locator('[data-duration="90"]').click();
   await page.locator('[data-timer-save]').click();
   await page.locator('[data-set-done="0-0"]').check();
   assert.equal(await page.evaluate(()=>state.restTimer?.duration),90);
   await page.locator('[data-adjust-rest="15"]').click();
   assert(await page.evaluate(()=>restTimerState().left>90));
   if(width===390)await page.screenshot({path:path.join(root,'test-results/compact-workout-rest.jpg')});
   await page.locator('.skip149').click();
   assert.equal(await page.evaluate(()=>state.restTimer),null);
   await page.locator('[data-set-done="0-0"]').uncheck();
   await page.locator('[data-add-session-set="0"]').click();
   await page.locator('[data-remove-added]').first().click();
   assert.equal(await page.locator('[data-remove-added]').count(),0);
   await page.locator('[data-rest-options]').click();
   await page.locator('.training-rest-options summary').click();
   await page.locator('[data-open-rest-voices]').click();
   const voices=page.locator('#rest-voice-picker');
   await voices.getByRole('button',{name:'Preview American English · Voice 1'}).click();
   assert.deepEqual(await page.evaluate(()=>window.testSpeech.pop()),['Five seconds left.','test-en']);
   await voices.getByRole('button',{name:'American English · Voice 1',exact:true}).click();
   await page.locator('[data-rest-options-close]').click();
   await page.evaluate(()=>startRestTimer(6));
   await page.waitForFunction(()=>window.testSpeech.some(([text,voice])=>text==='Five seconds left.'&&voice==='test-en'));
   await page.evaluate(()=>{state.restTimer=null;syncRestAudio()});
   await page.locator('.training-options>summary').click();
   await page.locator('[data-open-exercises]').click();
   assert.equal(await page.locator('[data-exercise-pick] img').count(),6);
   assert.equal(await page.locator('[data-exercise-pick] img').first().getAttribute('src'),custom);
   await page.locator('[data-close-exercises]').click();

   if(width===390){
    await page.evaluate(()=>{
     window.preCardio=JSON.stringify(state);
     const id='custom-timed-test';
     state.customWorkouts=[{id,title:'Cardio test',level:'Beginner',category:'Cardio',equipment:'Gym',exercises:[{name:'Incline Treadmill Walk',sets:1,unit:'min',reps:'30',rest:60,load:false}]}];
     state.selectedWorkout=id;if(activeWorkoutId()!==id)throw Error('Treadmill fixture unavailable');beginSession();train();
    });
    await page.locator('[data-interval-action=toggle]').first().click();
    await page.evaluate(()=>{state.exerciseClock.since=Date.now()-696000;paintSession()});
    await page.locator('[data-interval-action=toggle]').first().click();
    assert.equal(await page.evaluate(()=>state.exerciseClock.since),0);
    await page.locator('[data-interval-action=plus]').first().click();
    assert.equal(await page.evaluate(()=>state.exerciseClock.goal),1860000);
    await page.screenshot({path:path.join(root,'test-results/compact-workout-cardio.jpg')});
    await page.locator('[data-interval-action=end]').first().click();
    assert(await page.locator('[data-set-done="0-0"]').isChecked());
    assert(Math.abs(Number(await page.locator('[data-set-reps="0-0"]').inputValue())-11.6)<.2);
    assert.equal(await page.evaluate(()=>state.restTimer),null);
    await page.evaluate(()=>{state=JSON.parse(window.preCardio);save();train()});
   }
   // Undoing a completion preserves entered reps. Restore the clean workout for the unrelated home swap test.
   await page.evaluate(snapshot=>{state=JSON.parse(snapshot);save();train()},beforeTimerChecks);
   // An older saved workout still needs its photos, volume and muscle map.
   await page.evaluate(()=>{
    lastSessionRecap={
     date:new Date().toISOString(),title:'Full Body A · Squat & Press',workoutId:'guided-home-full-body-a',elapsedMinutes:39,
     exercises:[
      {name:'Goblet Squat',sets:[{reps:8,kg:24,done:true},{reps:8,kg:200,done:false}]},
      {name:'Single-Arm Dumbbell Row',prescription:'8 reps / side',sets:[{reps:8,kg:20,done:true}]},
      {name:'Dead Bug',sets:[{reps:8,kg:'',done:true}]},
      {name:'Forearm Plank',unit:'sec',sets:[{reps:45,kg:10,done:true}]},
      {name:'Dumbbell Shrug',sets:[{reps:10,kg:10,done:true}]},
      {name:'My custom lift',sets:[{reps:7,kg:0,done:true}]},
      {name:'Lying Machine Leg Curl',sets:[{reps:0,kg:25,done:true}]},
     ]
    };state.logs.push(lastSessionRecap);tab='progress';render();
   });
   if(width===390){
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:path.join(root,'test-results/compact-workout-celebration.jpg')});
    await page.locator('[data-dismiss-recap]').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(root,'test-results/compact-workout-muscles.jpg')});
   }
   const metrics=await page.locator('.workout-recap .recap-numbers strong').allTextContents();
   assert.deepEqual(metrics,['6','39 min','612 kg']);
   assert.equal(await page.locator('.recap-muscles [data-anatomy-region="hamstrings"]').count(),0);
   assert((await page.locator('.recap-muscle-note').first().textContent()).includes('1 completed exercise'));
   await page.locator('[data-recap-muscle="glutes"]').click();
   assert.equal(await page.locator('.recap-muscles [data-anatomy-region]:not([hidden])').count(),1);
   await page.locator('[data-recap-muscle="glutes"]').click();
   assert(await page.locator('.recap-muscles [data-anatomy-region]:not([hidden])').count()>1);
   await page.locator('[data-recap-muscle="traps"]').click();
   const trapLayer=page.locator('.recap-muscles [data-anatomy-region="traps"].anatomy-primary');
   assert(await trapLayer.isVisible());
   assert((await trapLayer.evaluate(layer=>getComputedStyle(layer).clipPath)).startsWith('polygon('));
   assert.equal(await page.locator('.recap-muscles [data-anatomy-region]:not([hidden])').count(),1);
   await page.locator('[data-recap-muscle="traps"]').click();
   await page.locator('.recap-completed summary').click();
   assert.equal(await page.locator('.recap-completed li').count(),6);
   assert.equal(await page.locator('.recap-completed img').first().getAttribute('src'),custom);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(width===390)await page.locator('.workout-recap').screenshot({path:'/tmp/ezpz-recap-mobile-test.jpg'});
   await page.locator('[data-recap-done]').click();
   assert.equal(await page.locator('body').getAttribute('data-view'),'home');
   assert.equal(await page.locator('.home-exercise-sets').first().textContent(),'0 / 2 sets');
   await page.locator('[data-edit-home-exercise="0"]').click();
   assert(await page.locator('#workout-edit-search').isVisible());
   await page.keyboard.press('Escape');
   await page.evaluate(width=>applyAppAppearance({mode:width===390?'light':'dark',accent:width===430?'ocean':'emerald'}),width);
   await page.getByRole('button',{name:'Manage workouts'}).click();
   const createOwn=page.getByRole('button',{name:'Create a workout',exact:true}).first();
   await createOwn.click();
   assert.equal(await page.locator('#workout-builder').count(),0);
   await page.locator('#builder-exercise-picker').getByRole('button',{name:'Close exercise picker'}).click();
   assert(await chooser.getByRole('heading',{name:'Find your workout'}).isVisible());
   await page.getByRole('button',{name:'Create a workout',exact:true}).first().click();
   const builder=page.locator('#builder-exercise-picker');
   assert(await builder.isVisible());
   assert(await builder.locator('[data-builder-muscle="traps"] [data-anatomy-region="traps"]').isVisible());
   for(const appearance of [{mode:'dark'},{mode:'light'},{mode:'dark',accent:'lavender'}]){
    await page.evaluate(prefs=>applyAppAppearance(prefs),appearance);
    const tile=builder.locator('[data-builder-muscle="chest"]');
    assert.equal(await tile.locator('strong').evaluate(el=>getComputedStyle(el).color),'rgb(242, 255, 247)');
    assert.match(await tile.evaluate(el=>getComputedStyle(el).backgroundImage),/linear-gradient/);
    assert(await tile.locator('.recap-anatomy').evaluate(el=>el.offsetWidth>=el.parentElement.clientWidth-6));
   }
   await builder.locator('[data-builder-muscle="chest"]').click();
   const movement=builder.locator('[data-builder-movement="Dumbbell Bench Press"]');
   for(const appearance of [{mode:'dark'},{mode:'light'},{mode:'dark',accent:'lavender'}]){
    await page.evaluate(prefs=>applyAppAppearance(prefs),appearance);
    const palette=await movement.evaluate(el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el.querySelector('strong')).color]);
    assert.deepEqual(palette,['rgb(11, 49, 37)','rgb(242, 255, 247)']);
   }
   await builder.getByRole('searchbox').fill('dumbbell bench press');
   assert(await movement.locator('img').isVisible());
   assert.equal(await movement.locator('[data-anatomy-region="chest"]').count(),1);
   await movement.click();
   assert.equal(await page.locator('#builder-name-0').inputValue(),'Dumbbell Bench Press');
   const selectedRow=page.locator('.builder-exercise').first();
   assert.equal(await selectedRow.evaluate(el=>el.open),false);
   assert(await selectedRow.locator('summary img').isVisible());
   await selectedRow.locator('.builder-exercise-summary').click();
   assert(await selectedRow.locator('.builder-exercise-fields>img').isVisible());
   const timing = selectedRow.locator('.own-exercise-options');
   const remove = selectedRow.getByRole('button',{name:'Remove exercise 1'});
   const timingBox = await timing.boundingBox(), removeBox = await remove.boundingBox();
   assert(timingBox.width >= 120 && timingBox.height <= 72,'Timing label has room for a compact footer');
   assert(timingBox.x + timingBox.width <= removeBox.x,'Remove stays alongside timing options');
   await timing.locator('summary').click();
   assert(await timing.evaluate(el=>el.open));
   assert((await timing.boundingBox()).width > timingBox.width,'Expanded timing uses the full footer width');
   await timing.locator('summary').click();

   await page.locator('[data-builder-picker="0"]').click();
   await builder.getByRole('button',{name:'Create an exercise'}).click();
   const name='Kasper’s Push-Up';
   await builder.getByLabel('Exercise name').fill(name);
   const groups=builder.locator('.builder-create-choices').first();
   const units=builder.locator('.builder-create-choices').last();
   for(const appearance of [{mode:'dark',accent:'emerald'},{mode:'light',accent:'emerald'},{mode:'dark',accent:'lavender'}]){
    await page.evaluate(prefs=>applyAppAppearance(prefs),appearance);
    for(const picker of [groups,units]){
     await picker.locator('summary').click();
     const option=picker.getByRole('button',{pressed:true});
     assert(await option.isVisible());
     for(const row of [option,picker.getByRole('button',{pressed:false}).first()]){
      const contrast=await row.evaluate(el=>{
       const luminance=color=>color.match(/\d+/g).slice(0,3).map(Number).map(value=>{
        const channel=value/255;
        return channel<=.04045?channel/12.92:((channel+.055)/1.055)**2.4;
       }).reduce((total,channel,i)=>total+channel*[.2126,.7152,.0722][i],0);
       const style=getComputedStyle(el);
       const colors=[luminance(style.color),luminance(style.backgroundColor)];
       return [(Math.max(...colors)+.05)/(Math.min(...colors)+.05),style.color,style.backgroundColor,el.outerHTML];
      });
      assert(contrast[0]>=4.5,JSON.stringify({appearance,contrast}));
     }
     assert.equal(await picker.locator('select').count(),0);
     await option.click();
    }
   }
   await groups.locator('summary').click();
   await groups.getByRole('button',{name:'Chest',exact:true}).click();
   await units.locator('summary').click();
   await units.getByRole('button',{name:'Hold (seconds)',exact:true}).click();
   const workoutCount=await page.evaluate(()=>state.customWorkouts?.length||0);
   await builder.getByRole('button',{name:'Save exercise',exact:true}).click();
   assert.equal(await page.locator('#builder-name-0').inputValue(),'Dumbbell Bench Press');
   assert.equal(await page.evaluate(()=>state.customWorkouts?.length||0),workoutCount);
   assert(await builder.getByRole('heading',{name:'What do you want to train?'}).isVisible());
   assert(await builder.getByText(name+' saved to your exercise library.').isVisible());
   await builder.getByRole('button',{name:'Browse all exercises',exact:true}).click();
   await builder.getByRole('button',{name:'Close exercise picker'}).click();
   assert(await builder.getByRole('heading',{name:'What do you want to train?'}).isVisible());
   await builder.getByRole('button',{name:'Browse all exercises',exact:true}).click();
   await page.evaluate(()=>window.ezpzAndroidBack());
   assert(await builder.getByRole('heading',{name:'What do you want to train?'}).isVisible());
   await builder.getByRole('button',{name:'Browse all exercises',exact:true}).click();
   await builder.getByRole('searchbox').fill(name);
   await builder.locator('[data-builder-movement]').filter({hasText:name}).click();
   assert.equal(await page.locator('#builder-name-0').inputValue(),name);
   assert.equal(await page.locator('[name="unit0"]').inputValue(),'sec');
   await page.locator('.builder-exercise-summary').first().click();
   await page.locator('[data-builder-picker="0"]').click();
   await builder.getByRole('button',{name:'Muscle groups'}).click();
   assert.equal(await builder.getByRole('searchbox').count(),0);
   assert.equal(await builder.locator('.builder-picker-body').locator('button').first().innerText(),'Browse all exercises');
   await builder.getByRole('button',{name:'Browse all exercises',exact:true}).click();
   await builder.getByRole('searchbox').fill(name);
   const customResult=builder.locator('[data-builder-movement]').filter({hasText:name});
   const customCardRow=builder.locator('.builder-custom-row').filter({hasText:name});
   assert((await customResult.locator('img').getAttribute('src')).endsWith('/custom-exercise-gym.jpg'));
   assert(await customResult.locator('[data-anatomy-region="chest"]').isVisible());
   const editCustom=customCardRow.getByRole('button',{name:'Edit '+name,exact:true});
   const deleteCustom=customCardRow.getByRole('button',{name:'Delete '+name,exact:true});
   for(const action of [editCustom,deleteCustom]){
    const offset=await action.evaluate(button=>{
     const rect=button.getBoundingClientRect(),icon=button.querySelector('svg').getBoundingClientRect();
     return [rect.left+rect.width/2-icon.left-icon.width/2,rect.top+rect.height/2-icon.top-icon.height/2];
    });
    assert(offset.every(delta=>Math.abs(delta)<1),'Card action icon is centered within its button');
   }
   await builder.getByRole('searchbox').fill('Kasper');
   await editCustom.click();
   await builder.getByLabel('Exercise name').fill('Unsaved edit');
   await builder.getByRole('button',{name:'Close exercise picker'}).click();
   assert(await builder.getByRole('heading',{name:'Browse all exercises'}).isVisible());
   assert.equal(await builder.getByRole('searchbox').inputValue(),'Kasper');
   assert(await editCustom.isVisible()&&await deleteCustom.isVisible());
   assert.equal(await page.evaluate(n=>customExercise(n)?.name,name),name);
   await editCustom.click();
   await page.evaluate(()=>window.ezpzAndroidBack());
   assert.equal(await builder.getByRole('searchbox').inputValue(),'Kasper');
   assert(await editCustom.isVisible());
   await customCardRow.getByRole('button',{name:'Edit '+name,exact:true}).click();
   assert(await builder.getByRole('heading',{name:'Edit exercise'}).isVisible());
   assert.equal(await builder.getByLabel('Exercise name').inputValue(),name);
   assert.equal(await builder.locator('input[name="unit"]').inputValue(),'sec');
   assert.equal(await builder.locator('input[name="muscle"]').inputValue(),'chest');
   await builder.locator('.builder-create-choices').first().locator('summary').click();
   await builder.getByRole('button',{name:'Back / lats',exact:true}).click();
   await builder.getByRole('button',{name:'Save changes',exact:true}).click();
   assert(await customResult.locator('[data-anatomy-region="back"]').isVisible());
   assert.equal(await page.locator('#builder-name-0').inputValue(),name);
   page.once('dialog',dialog=>dialog.dismiss());
   await customCardRow.getByRole('button',{name:'Delete '+name,exact:true}).click();
   assert(await customResult.isVisible());
   await customResult.click();
   await page.locator('.builder-exercise-summary').first().click();
   await page.locator('[data-builder-picker="0"]').click();
   await builder.getByRole('button',{name:'Muscle groups'}).click();
   await builder.locator('[data-builder-muscle="forearms"]').click();
   await builder.getByRole('searchbox').fill('dead hang');
   const hang=builder.locator('[data-builder-movement="Dead Hang"]');
   assert.equal(await hang.locator('[data-anatomy-region="forearms"]').count(),1);
   await hang.locator('img').evaluate(img=>img.decode());
   await hang.click();
   assert.equal(await page.locator('#builder-name-0').inputValue(),'Dead Hang');
   assert.equal(await page.locator('[name="unit0"]').inputValue(),'sec');
   assert.equal(await page.locator('[name="reps0"]').inputValue(),'30');
   await page.getByRole('button',{name:'Add exercise',exact:false}).last().click();
   await page.locator('[data-builder-picker="1"]').click();
   await builder.getByRole('button',{name:'Browse all exercises',exact:true}).click();
   await builder.getByRole('searchbox').fill(name);
   await customResult.click();
   await page.locator('#builder-title').fill('Expansion smoke test');
   await page.getByRole('button',{name:'Save & start workout'}).click();
   assert.equal(await page.locator('body').getAttribute('data-view'),'train');
   assert.equal(await page.locator('.workout-media-repair').count(),0);
   assert(await page.locator('[data-training-card="0"] img').first().isVisible());

   assert(await page.locator('[data-training-card="1"]').isVisible());
   const customCard=page.locator('[data-training-card="1"]');
   assert(await customCard.locator('.uses-default-gym img').evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));
   const actions=customCard.locator('.trainer-media-actions button');
   assert.equal(await actions.count(),4);
   for(const action of await actions.all())assert(await action.isVisible());
   await customCard.locator('[data-trainer-view]').last().click();
   assert(await page.getByRole('heading',{name:'Exercise photo',exact:true}).isVisible());
   const upload=page.locator('#trainer-dialog [data-trainer-file]').first();
   if(width===390){
    await upload.setInputFiles(path.join(root,'train-images/custom-exercise-gym.jpg'));
    await customCard.locator('.has-personal-reference').waitFor();
    assert(await page.evaluate(n=>!!personalPhoto(customExercise(n).photoId),name));
   }else await page.locator('#trainer-dialog [data-trainer-close]').first().click();
   await page.evaluate(()=>{tab='library';librarySelected=null;render()});
   await page.getByRole('button',{name:'Create an exercise',exact:true}).click();
   const standalone='My library exercise';
   await builder.getByLabel('Exercise name').fill(standalone);
   assert.equal(await builder.getByRole('button',{name:'Save & add to workout'}).count(),0);
   await builder.getByRole('button',{name:'Save exercise',exact:true}).click();
   assert(await page.locator('.library-grid').getByRole('button',{name:new RegExp(standalone)}).isVisible());
   const results=page.locator('.library-grid');
   await results.getByRole('button',{name:new RegExp(standalone)}).click();
   page.once('dialog',dialog=>dialog.dismiss());
   await page.getByRole('button',{name:'Delete exercise',exact:true}).click();
   assert(await page.evaluate(n=>!!customExercise(n),standalone));
   page.once('dialog',dialog=>dialog.accept());
   await page.getByRole('button',{name:'Delete exercise',exact:true}).click();
   assert(await page.getByText(standalone+' deleted from your exercise library.').isVisible());
   assert.equal(await page.evaluate(n=>!!customExercise(n),standalone),false);
   await page.locator('#library-search').fill(name);
   await results.getByRole('button',{name:new RegExp(name)}).click();
   page.once('dialog',dialog=>dialog.accept());
   await page.getByRole('button',{name:'Delete exercise',exact:true}).click();
   const retained=await page.evaluate(n=>{
    const workout=state.customWorkouts.find(w=>w.exercises.some(exercise=>exercise.name===n));
    return {listed:!!customExercise(n),retained:!!workout,photo:!!workoutExercisePhoto(n,workout?.id)};
   },name);
   assert.deepEqual(retained,{listed:false,retained:true,photo:width===390});
   await page.close();
   console.log('PASS workout recap, photo precedence and muscle selection at '+width);
  }
 }finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);server.close();process.exitCode=1});
