/* Small, general-purpose plan tools. No client account or coach dashboard. */
(()=>{

 // Use the home chooser's card and workout preview renderers with the existing
 // planner date/extra-slot selection handlers. No second workout catalogue.
 const previousPlannerFilter=filterPlannerPicker;
 filterPlannerPicker=function(){
  if(planPicker?.kind!=='workout')return previousPlannerFilter();
  const body=document.getElementById('planner-picker-body');if(!body)return;
  const c=planPicker,selected=c.extraSlot?dayExtraWorkouts(c.date).find(x=>x.slot===c.extraSlot)?.workoutId||'':state.workoutSchedule?.[c.date]||'';
  const saved=cleanCustomWorkouts(state.customWorkouts);
  const workout=[ezpzWorkout,...saved].find(w=>w.id===c.sharedPreview);
  const dayActions=c.origin==='preview'?'':'<div class="picker-day-actions">'+(!c.extraSlot?'<button data-plan-picker-action="rest" aria-pressed="'+(selected==='rest')+'">○ Rest day</button>':'')+(selected?'<button data-plan-picker-action="clear">Remove workout</button>':'')+'</div>';
  body.closest('dialog').classList.toggle('showing-program',!!workout);
  if(workout){
   body.innerHTML=chooserPresetPreview(workout,selected===workout.id)
    .replace('id="workout-chooser-title"','id="planner-shared-workout-title"')
    .replace('data-action="workout-categories"','data-plan-shared-back')
    .replace('data-action="close-workouts"','data-plan-picker-action="close"')
    .replace('data-workout-pick=','data-plan-pick-workout=');
  }else{
   c.sharedPreview=null;
   body.innerHTML=dayActions+'<div class="chooser-focus-body planner-shared-grid">'+chooserWorkoutCards(saved,selected)
    .replace(/data-premade-preview=/g,'data-plan-shared-preview=')
    .replace(/data-own-preview=/g,'data-plan-shared-preview=')
    .replace(/data-action="create-my-workout"/g,'data-plan-picker-action="build"')+'</div>';
  }
  body.scrollTop=0;
 };
 document.addEventListener('click',event=>{
  if(planPicker?.kind!=='workout')return;
  const tile=event.target.closest('#planner-picker [data-plan-shared-preview]');
  const back=event.target.closest('#planner-picker [data-plan-shared-back]');
  if(!tile&&!back)return;
  planPicker.sharedPreview=tile?.dataset.planSharedPreview||null;
  filterPlannerPicker();
  document.getElementById('planner-shared-workout-title')?.focus();
 });
 const originalPlanner=planner;let sequence=0,busy=false,coverReturn='library';
 const range=()=>{const p=planSettings();return planDayLabel(p.start)+' – '+planDayLabel(datePlus(p.start,p.days-1))};
 const action=(id,label)=>'<button type="button" data-plan-manage="'+id+'">'+label+'</button>';
 function tools(){return '<details class="card plan-management"><summary>Current plan &amp; sharing</summary><p class="note">'+safe(state.planName||'My plan')+' · '+planSettings().days+' days · '+safe(range())+'</p><div class="plan-management-actions">'+action('save','Save current plan')+action('new','Start a new plan')+action('export','Export current plan')+action('import','Import a plan')+'</div></details>'}
 function plannerCompanion(message){return state.sleepSpace?.ghost===false?'':'<div class="starter-plan-companion"><img src="./brand/progress-companion.webp" alt=""><p>'+safe(message)+'</p></div>'}
 planner=function(){
  originalPlanner();if(builderDraft)return;
  const hero=screen.querySelector('.planner-hero'),view=screen.querySelector('.planner-day-view');if(!hero||!view)return;
  hero.querySelector('h2').textContent='My Plan';
  const tag=document.createElement('p');tag.className='plan-current-name';tag.textContent=state.planName||planSpanLabel(planSettings());hero.append(tag);
  hero.querySelector('p:not(.plan-current-name)')?.remove();
  hero.classList.add('planner-overhaul-hero');
  hero.insertAdjacentHTML('beforeend',plannerCompanion('Your daily plan, meals and training in one place.')+'<div class="planner-quick-actions">'+'<button type="button" class="plan-library-open" data-plan-manage="library">Plan library →</button>'+action('dates','Plan dates &amp; length')+'</div>');
  const meals=plannedMeals(),hasPlan=state.activeSavedPlanId||state.planName||scheduleDays().some(date=>state.workoutSchedule?.[date]||state.extraWorkouts?.[date]?.length||Object.keys(meals[date]||{}).length);
  if(hasPlan)view.insertAdjacentHTML('beforeend','<div class="plan-clear-direct">'+action('clear','Clear current plan')+'</div>');
  const total=view.querySelector('.day-plan-total');
  total?.insertAdjacentHTML('afterend','<button type="button" class="planner-shopping-link" data-action="planner-shop-day">'+homeIcon('cart')+' Update shopping for this day</button>');
  // Preserve week browsing in a compact dialog; the date field and arrows remain.
  view.querySelector('.day-date-nav')?.insertAdjacentHTML('afterend','<button type="button" class="planner-calendar-link" data-plan-manage="calendar">'+homeIcon('calendar')+' '+safe(planDayLabel(planSettings().date))+' · View week</button>');
  if(total){
   const details=document.createElement('details');
   details.className='plan-total-details';
   details.innerHTML='<summary>Nutrition targets</summary>';
   details.append(...view.querySelectorAll('.plan-nutrition-details :is(.plan-nutrients,.note)'));
   total.after(details);
  }
  screen.querySelector('.day-detail-tools')?.remove();
  screen.querySelector('.plan-settings')?.remove();
  window.EzpzAppearance?.refresh();
 };
 function planDateSettings(trigger){
  const p=planSettings(),values=[1,7,14,21,28,42,56,84,...(![1,7,14,21,28,42,56,84].includes(p.days)&&p.months!==3?[p.days]:[])],d=dialog('Plan dates & length','<form><label for="plan-options-start">Start date</label><input type="date" id="plan-options-start" required value="'+safe(p.start)+'"><fieldset class="planner-length-options"><legend>Plan length</legend>'+values.map(n=>'<label><input type="radio" name="length" value="'+n+'" '+(n===p.days&&p.months!==3?'checked':'')+'> '+planSpanLabel({days:n})+'</label>').join('')+'<label><input type="radio" name="length" value="3months" '+(p.months===3?'checked':'')+'> 3 months</label></fieldset><div class="plan-dialog-actions"><button type="button" data-plan-dialog-close>Cancel</button><button type="submit" class="primary">Save changes</button></div></form>',trigger);
  d.querySelector('form').onsubmit=e=>{e.preventDefault();const start=d.querySelector('#plan-options-start').value,length=new FormData(e.target).get('length');if(!validPlanDate(start)||!length){status(d,'Choose a valid start date and plan length.');return}try{commitPlanChange(()=>{state.plannerStart=start;state.plannerDays=length==='3months'?planSpanDays(start,0,3):Number(length);state.plannerMonths=length==='3months'?3:undefined;state.plannerOffset=0});close();refreshed('Plan dates updated. Your scheduled entries stay.')}catch(error){status(d,error.message)}};
 }
 function planCalendar(trigger){
  const p=planSettings(),d=dialog('Choose another date or week','<label for="planner-calendar-date">Choose date</label><input type="date" id="planner-calendar-date" value="'+safe(p.date)+'">'+plannerDayDates(p,scheduleDays(),Math.floor(p.offset/7)),trigger);
  d.querySelector('#planner-calendar-date').onchange=e=>{if(navigatePlannerDate(e.target.value)){close();planner();window.scrollTo(0,0)}};
  d.addEventListener('click',e=>{if(e.target.closest('[data-planner-offset],[data-plan-week]'))close()});
 }

 function resetTraining(trigger){
  const d=dialog('Start fresh with workouts','<p>Clear saved workouts, scheduled workouts, drafts and workout media on this device. Your completed logs, meals and saved plans stay available.</p><div class="plan-dialog-actions"><button type="button" data-plan-dialog-close>Cancel</button><button type="button" class="primary" data-confirm-training-reset>Reset workouts</button></div>',trigger);
  d.querySelector('[data-confirm-training-reset]').onclick=()=>{
   try{resetWorkoutSetup();close();tab='home';render();window.scrollTo(0,0)}
   catch(error){status(d,error.message)}
  };
 }
 function close(){sequence++;const d=document.getElementById('plan-manager-dialog');const trigger=d?._opener;if(d){d.close();d.remove()}if(trigger?.isConnected)trigger.focus({preventScroll:true})}
 function dialog(title,body,trigger){close();const d=document.createElement('dialog');d.id='plan-manager-dialog';d._opener=trigger;d.setAttribute('aria-labelledby','plan-manager-title');d.innerHTML='<div class="plan-dialog-heading"><h2 id="plan-manager-title">'+safe(title)+'</h2><button type="button" data-plan-dialog-close aria-label="Close">×</button></div>'+body+'<p class="plan-dialog-status" role="status" aria-live="polite"></p>';d.addEventListener('cancel',e=>{if(e.target!==d)return;e.preventDefault();if(!busy){if(d._discard)d._discard();else close()}});document.body.append(d);d.showModal();return d}
 const status=(d,text)=>{if(d?.isConnected)d.querySelector('.plan-dialog-status').textContent=text};
 function refreshed(message){plannerNotice=message;render()}
 function naming(kind,trigger,back=false){const fresh=kind==='new',d=dialog(fresh?'Start a new plan':'Save current plan','<p>'+safe(range())+' · '+planSettings().days+' days</p><p>'+(fresh?'Your current plan will be saved first. The scheduled meals and workouts in these dates will be cleared. Completed logs and saved content stay.':'Save a reusable copy of these dates, including the exercise photos and links.')+'</p><form><label for="plan-name">Plan name</label><input id="plan-name" maxlength="80" required value="'+safe(fresh?'':state.planName||'My plan')+'" placeholder="e.g. 12-week strength"><div class="plan-dialog-actions"><button type="button" data-plan-dialog-close>Cancel</button><button class="primary" type="submit">'+(fresh?'Save old & start new':'Save plan')+'</button></div></form>',trigger);d.querySelector('form').onsubmit=e=>{e.preventDefault();try{const name=d.querySelector('input').value.trim();if(fresh)startNewNamedPlan(name);else saveNamedPlan(name);close();refreshed(fresh?'Previous plan saved. Your new plan is empty and ready to build.':'Plan saved with its exercise photos and links.');if(back)library(document.querySelector('[data-plan-manage=library]'))}catch(error){status(d,error.message)}}}
 function confirmAction(kind,id,trigger){const saved=cleanSavedPlans(state.savedPlans).find(p=>p.id===id),isDelete=kind==='delete';if(isDelete&&!saved)return;const d=dialog(isDelete?'Delete saved plan?':'Clear current plan?',isDelete?'<p>Delete “'+safe(saved.name)+'” from saved plans? The active schedule and completed logs stay.</p>':'<p>Remove all scheduled meals and workouts in this plan: <strong>'+safe(range())+'</strong>?</p><p>This includes past and upcoming planned entries within these dates. Plan dates, completed workout and food logs, measurements, saved plans, saved meals/workouts, exercise photos and links stay.</p><p>To keep a copy of the current schedule, cancel and choose Save current plan first.</p>',trigger);d._opener=trigger;const row=document.createElement('div');row.className='plan-dialog-actions';row.innerHTML='<button type="button" data-plan-dialog-close>Cancel</button><button type="button" data-confirm-plan class="primary">'+(isDelete?'Delete saved plan':'Clear plan')+'</button>';d.insertBefore(row,d.querySelector('.plan-dialog-status'));row.querySelector('[data-confirm-plan]').onclick=()=>{try{if(isDelete)deleteNamedPlan(id);else clearCurrentPlan();close();refreshed(isDelete?'Saved plan deleted.':'Current plan cleared. You can train freestyle or build a new plan.');if(isDelete)library(document.querySelector('[data-plan-manage=library]'))}catch(error){status(d,error.message)}}}
 async function exportPlan(id,trigger){const d=dialog('Export plan','<p>Includes scheduled meals, workouts, exercise photos, backgrounds and video links. Personal logs, measurements, personal nutrition goals and connected accounts are excluded.</p><button type="button" data-plan-export-confirm class="primary">Save plan file</button>',trigger);d.querySelector('[data-plan-export-confirm]').onclick=async e=>{if(busy)return;busy=true;e.target.disabled=true;try{const saved=id&&cleanSavedPlans(state.savedPlans).find(p=>p.id===id),pack=saved?planPackageWithPhotos(saved):capturePlanPackage(state.planName||'My plan',true),json=JSON.stringify(pack),fileName='ezpz-plan-'+pack.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)+'.json',bridge=nativeBackupBridge();if(new TextEncoder().encode(json).length>2000000)throw Error('This plan file is too large. Use fewer photos or a shorter date range.');if(bridge){status(d,'Choose where to save your plan file.');const result=await bridge.exportPlan({json,fileName});if(result?.cancelled){status(d,'Save cancelled.');return}if(!result?.saved||!result.verified||result.bytes!==new TextEncoder().encode(json).length)throw Error('The plan file was not confirmed. Try saving again.');status(d,'Plan saved and verified: '+result.fileName)}else{const url=URL.createObjectURL(new Blob([json],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=fileName;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status(d,'Plan download requested. Check that the file was saved.')}e.target.textContent='Save another copy'}catch(error){status(d,error.message)}finally{busy=false;if(e.target.isConnected)e.target.disabled=false}}}
 function counts(p){return {workouts:p.entries.reduce((n,e)=>n+(e.workout&&e.workout!=='rest'?1:0)+(e.extraWorkouts?.length||0),0),meals:p.entries.reduce((n,e)=>n+Object.keys(e.meals).length,0)}}
 function cover(p){return p.photos?.[p.coverPhotoId]||personalPhoto(p.coverPhotoId)||p.workouts.map(w=>p.photos?.[w.photoId]||personalPhoto(w.photoId)).find(Boolean)||(counts(p).workouts?'./workout-images/neutral-full-body-3.jpg':'./home-images/nutrition.jpg')}
 function cameraButton(id){return '<button type="button" class="plan-cover-button" data-plan-manage="cover:'+safe(id)+'" aria-label="Change cover photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6h4l2-3h4l2 3h4v14H4Z"/><circle cx="12" cy="12" r="4"/></svg></button>'}
 function macroValues(values){
  return values.map((n,i)=>Math.round(n).toLocaleString()+(i?' g':' kcal')).join(' · ');
 }
 function nutritionComparison(pack,day){
  if(!pack.nutritionTargets)return '';
  const total=[0,0,0,0];
  for(const meal of Object.values(pack.entries[day].meals)){
   mealNutrition(pack,meal).forEach((value,i)=>{total[i]+=value});
  }
  return '<section class="coach-nutrition" aria-label="Daily nutrition"><strong>Daily target</strong><p>'+macroValues(pack.nutritionTargets)+'</p><strong>Planned total</strong><p>'+macroValues(total)+'</p><small>Calories · Protein · Carbs · Fat</small></section>';
 }
 function mealNutrition(pack,meal){
  const item=pack.meals.find(m=>m.id===meal.id);
  return item.kind==='recipe'?nutrition(recipes[item.index].ingredients,meal.portion):item.food.macros.map(n=>n*meal.portion);
 }
 function coachTile(name,description,photo,button=''){
  const body=(photo?'<img src="'+safe(photo)+'" alt="">':'')+'<span><strong>'+safe(name)+'</strong><small>'+safe(description)+'</small></span>';
  return button?'<button type="button" class="coach-tile" '+button+'>'+body+'</button>':'<div class="coach-tile">'+body+'</div>';
 }
 function coachPreview(trigger,day=0,full=false){
  const pack=coachSamplePackage(),week=Math.floor(day/7);
  const d=dialog(pack.name,'<p>14 days · Meals + training</p><div class="coach-weeks" role="group" aria-label="Week">'+[0,1].map(i=>'<button type="button" data-coach-day="'+i*7+'" aria-pressed="'+(week===i)+'">Week '+(i+1)+'</button>').join('')+'</div><div class="coach-days" role="group" aria-label="Day">'+coachWeekdays.map((name,i)=>'<button type="button" data-coach-day="'+(week*7+i)+'" aria-label="'+name+'" aria-pressed="'+(day%7===i)+'">'+name.slice(0,3)+'</button>').join('')+'</div><h3>'+coachWeekdays[day%7]+'</h3><div data-coach-content></div><div class="coach-actions">'+'<button type="button" class="primary" data-plan-manage="coach-activate">Activate plan</button>'+action('coach-copy','Copy &amp; edit')+action('library','Back to library')+'</div>',trigger);
  const entry=pack.entries[day],workout=pack.workouts.find(w=>w.id===entry.workout);
  function showContent(){
   const meals=Object.entries(entry.meals);
   d.querySelector('[data-coach-content]').innerHTML=(full?nutritionComparison(pack,day):'')+(full?meals:meals.slice(0,1)).map(([slot,meal])=>{
    const item=pack.meals.find(m=>m.id===meal.id),recipe=recipes[item.index];
    const description=planSlotLabel(slot,{[slot+'Label']:meal.label})+' · '+meal.portion+(meal.portion===1?' portion':' portions')+(full?' · '+macroValues(mealNutrition(pack,meal)):'');
    return coachTile(recipe.name,description,recipe.photo||(item.index<6?'./meal-images/meal-'+item.index+'.jpg':''));
   }).join('')+(workout?coachTile(workout.title,workout.exercises.length+' exercises',cover(pack),'data-coach-workout'):coachTile('Recovery day','No strength workout scheduled',''))+'<button type="button" data-coach-full aria-expanded="'+full+'">'+(full?'Show day summary':'View full day')+'</button>';
  }
  showContent();
  d.addEventListener('click',e=>{
   const button=e.target.closest('button');
   if(!button)return;
   if(button.hasAttribute('data-coach-day')){
    const next=Number(button.dataset.coachDay);
    coachPreview(trigger,next,full);
    document.querySelector('#plan-manager-dialog [data-coach-day="'+next+'"]')?.focus();
   }
   if(button.hasAttribute('data-coach-full')){full=!full;showContent();d.querySelector('[data-coach-full]').focus()}
   if(button.hasAttribute('data-coach-workout'))coachWorkout(trigger,day,full,pack,workout);
   if(button.dataset.planManage==='coach-activate')importPreview(pack,trigger,'',true,day);
   if(button.dataset.planManage==='coach-copy'){
    try{
     const id=storeReceivedPlan({...pack,name:pack.name+' copy'});
     planEditorSettings(trigger,cleanSavedPlans(state.savedPlans).find(p=>p.id===id));
    }catch(error){status(d,error.message)}
   }
  });
  window.EzpzAppearance?.refresh();
 }
 const coachWeekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 function coachWorkout(trigger,day,full,pack,workout){
  const d=dialog(workout.title,'<p>Week '+(Math.floor(day/7)+1)+' · '+coachWeekdays[day%7]+'</p><div data-coach-exercise></div><button type="button" data-coach-return>Back to plan</button>',trigger);
  function showExercise(index){
   const exercise=workout.exercises[index],media=pack.media[workout.id+'|'+exercise.name];
   d.querySelector('[data-coach-exercise]').innerHTML='<img class="coach-exercise-photo" src="'+safe(pack.photos[media.photoId])+'" alt="'+safe(exercise.name)+'"><h3>'+safe(exercise.name)+'</h3><p>'+exercise.sets+' sets × '+safe(exercise.reps)+' reps'+(exercise.side?' per side':'')+' · Rest '+exercise.rest+' sec</p><a class="coach-video" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="'+safe(media.videoUrl)+'">Watch demo</a>'+workout.exercises.map((item,i)=>i===index?'':coachTile(item.name,item.sets+' sets × '+item.reps+' reps',pack.photos[pack.media[workout.id+'|'+item.name].photoId],'data-coach-exercise-index="'+i+'"')).join('');
  }
  showExercise(0);
  d.addEventListener('click',e=>{
   const button=e.target.closest('button');
   if(button?.hasAttribute('data-coach-return'))coachPreview(trigger,day,full);
   if(button?.hasAttribute('data-coach-exercise-index')){showExercise(Number(button.dataset.coachExerciseIndex));d.querySelector('.coach-video').focus()}
  });
  window.EzpzAppearance?.refresh();
 }
 function starterLibraryIntro(){
  const cards=[['foundations','EZPZ Foundations','Beginner · Home','./home-images/progress-training.jpg','3 workouts / week','Balanced meals'],['performance','EZPZ Performance','Intermediate · Gym','./home-images/history-training.webp','4 workouts / week','Protein-focused meals']];
  return (state.sleepSpace?.ghost!==false?'<div class="starter-plan-companion"><img src="./brand/progress-companion.webp" alt=""><p>Start with one of our ready-to-go plans, or create your own.</p></div>':'')+'<h3 class="starter-section-heading">Explore EZPZ plans</h3><div class="starter-plan-grid">'+cards.map(([kind,name,level,photo,training,food])=>'<article class="starter-plan-card"><img class="starter-plan-cover" src="'+photo+'" alt=""><div class="starter-plan-copy"><small>28 days</small><h3>'+name+'</h3><p>'+level+'</p><ul><li>'+homeIcon('workout')+training+'</li><li><img src="./brand/pillar-eat-clear.svg" alt="">'+food+'</li><li><span class="starter-step-icon" aria-hidden="true">'+connectionIcon('steps')+'</span>Daily steps goal</li><li><img src="./brand/pillar-sleep-clean.png" alt="">Sleep routine</li><li><img src="./brand/pillar-zone-clean.png" alt="">Daily check-in</li></ul><button type="button" class="primary" data-plan-manage="starter:'+kind+'">Preview plan</button></div></article>').join('')+'</div><h3 class="starter-section-heading">My plans</h3>';
 }
 function starterPreview(kind,trigger){
  if(!['foundations','performance'].includes(kind))return;
  const pack=starterPlanPackage(kind);
  importPreview(pack,screen.querySelector('.plan-library-open')||trigger);
  const d=document.getElementById('plan-manager-dialog');
  d.classList.add('starter-preview-dialog');
  const cover=d.querySelector('.plan-preview-cover img');
  if(cover)cover.src=kind==='performance'?'./home-images/history-training.webp':'./home-images/progress-training.jpg';
  d.querySelector('.plan-preview-counts').insertAdjacentHTML('afterend','<div class="starter-preview-habits"><p><strong>Eat:</strong> Suggested portions based on your current goals. Adjust for your needs.</p><p><strong>Steps:</strong> Follow your personal daily walking goal.</p><p><strong>Sleep:</strong> '+(kind==='performance'?'Prioritize recovery and a regular bedtime.':'Build a consistent sleep routine.')+'</p><p><strong>Zone:</strong> '+(kind==='performance'?'Daily check-in and guided recovery.':'Take a moment for a daily check-in.')+'</p></div><div class="plan-dialog-actions"><button type="button" data-plan-manage="library">Back to library</button><button type="button" data-starter-customize>Customize plan</button></div>');
  const goals=target(),displayPack={...pack,nutritionTargets:[goals.calories,goals.protein,goals.carbs,goals.fat]};
  const summary=d.querySelector('.starter-preview-habits');
  const start=d.querySelector('#plan-import-start');
  const dayName=i=>new Date(datePlus(validPlanDate(start.value)?start.value:foodDate(),i)+'T12:00:00').toLocaleDateString(undefined,{weekday:'long'});
  summary.insertAdjacentHTML('beforebegin','<h3>What’s included?</h3><p><strong>Progress</strong> · '+(kind==='performance'?'4 intermediate gym workouts':'3 beginner home workouts')+' per week</p>');
  d.querySelector('.plan-preview-cover').insertAdjacentHTML('beforeend',plannerCompanion(kind==='performance'?'Build strength with upper and lower body sessions.':'Build a routine at home, one day at a time.'));
  d.querySelector('form button[type=submit]').textContent='Activate plan';
  start.addEventListener('input',showDay);
  start.addEventListener('change',showDay);
  summary.insertAdjacentHTML('afterend','<section class="starter-schedule"><h3>Explore your 28 days</h3><div class="starter-weeks" role="group" aria-label="Week">'+[0,1,2,3].map(i=>'<button type="button" data-starter-week="'+i+'">Week '+(i+1)+'</button>').join('')+'</div><div class="starter-days"></div><div class="starter-day-content"></div></section>');
  let day=0;
  function showDay(){
   const week=Math.floor(day/7),entry=pack.entries[day],workout=pack.workouts.find(w=>w.id===entry.workout);
   d.querySelectorAll('[data-starter-week]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.starterWeek)===week)));
   d.querySelector('.starter-days').innerHTML=Array.from({length:7},(_,i)=>'<button type="button" data-starter-day="'+(week*7+i)+'" aria-pressed="'+(day%7===i)+'">'+dayName(week*7+i).slice(0,3)+'</button>').join('');
   const guidance=kind==='performance'?(week===0?'Find comfortable starting weights.':week===1?'Add a rep when technique stays controlled.':week===2?'Increase weight slightly once you reach the top of your rep range.':'Repeat a manageable load or reduce it if recovery is poor.'):(week===0?'Start at a comfortable pace.':week===1?'Practice consistent technique.':week===2?'Add a few reps within the suggested range.':'Review progress and keep the routine manageable.');
   d.querySelector('.starter-day-content').innerHTML='<h4>Day '+(day+1)+' · '+dayName(day)+'</h4>'+ (workout?'<details class="plan-inside"><summary>'+safe(workout.title)+' · '+workout.exercises.length+' exercises</summary><ul>'+workout.exercises.map(x=>'<li>'+safe(x.name)+' · '+x.sets+' × '+safe(x.reps)+'</li>').join('')+'</ul></details>':'<p>Recovery day · easy movement if desired</p>')+'<p>'+safe(guidance)+'</p>'+Object.entries(entry.meals).map(([slot,m])=>{const item=pack.meals.find(x=>x.id===m.id),recipe=recipes[item.index];return coachTile(recipe.name,planSlotLabel(slot,{[slot+'Label']:m.label})+' · '+m.portion+' serving'+(m.portion===1?'':'s'),recipe.photo||(item.index<6?'./meal-images/meal-'+item.index+'.jpg':''))}).join('')+nutritionComparison(displayPack,day);
  }
  d.addEventListener('click',e=>{const w=e.target.closest('[data-starter-week]'),b=e.target.closest('[data-starter-day]');if(w||b){day=w?Number(w.dataset.starterWeek)*7:Number(b.dataset.starterDay);showDay()}});
  showDay();
  d.querySelector('[data-starter-customize]').onclick=()=>planEditorSettings(trigger,{...displayPack,name:pack.name+' copy'});
 }
 function library(trigger){const plans=cleanSavedPlans(state.savedPlans),d=dialog('Plan library',starterLibraryIntro()+'<button type="button" class="primary plan-create" data-plan-manage="create">+ Create a plan</button><div class="plan-management-actions">'+action('save','Save current plan')+action('export','Export current plan')+action('import','Import a plan')+action('new','Start a new plan')+'</div><div class="plan-library-list">'+plans.map(p=>{const n=counts(p),active=state.activeSavedPlanId===p.id;return '<article class="plan-library-card"><button type="button" class="plan-library-card-open" data-plan-manage="open:'+safe(p.id)+'"><img src="'+safe(cover(p))+'" alt="" width="360" height="230"><span class="plan-card-copy">'+(active?'<small class="plan-library-badge">Active</small>':p.origin==='imported'?'<small class="plan-library-badge">Imported</small>':'')+'<strong>'+safe(p.name)+'</strong><span>'+p.days+' days</span><span>'+n.workouts+' workouts · '+n.meals+' meals</span></span><span class="plan-card-arrow" aria-hidden="true">›</span></button>'+cameraButton(p.id)+'</article>'}).join('')+'</div>'+(plans.length?'<p class="note">Tap a plan to preview it.</p>':'<div class="plan-library-empty"><h3>Your plans live here</h3><p>Create a plan, save your current schedule, or import a plan you received.</p></div>'),trigger);d.classList.add('plan-library-dialog');window.EzpzAppearance?.refresh()}
 function planEditorSettings(trigger,saved){
  const d=dialog(saved?'Edit plan':'Create a plan','<form><label for="library-draft-name">Plan name</label><input id="library-draft-name" name="name" maxlength="80" required value="'+safe(saved?.name||'')+'" placeholder="e.g. Two-week strength"><label for="library-draft-days">Length in days</label><input id="library-draft-days" name="days" type="number" min="1" max="93" required value="'+(saved?.days||14)+'"><div class="plan-dialog-actions">'+action(saved?.id?'open:'+saved.id:'library','Back')+'<button class="primary" type="submit">'+(saved?'Edit days':'Build plan')+'</button></div></form>',trigger);
  if(saved?.nutritionTargets){
   const inputs=['Calories (kcal)','Protein (g)','Carbs (g)','Fat (g)'].map((label,i)=>'<label>'+label+'<input type="number" name="macro-'+i+'" min="'+(i?0:1)+'" max="'+(i?2000:20000)+'" step="0.1" required value="'+saved.nutritionTargets[i]+'"></label>');
   d.querySelector('.plan-dialog-actions').insertAdjacentHTML('beforebegin','<fieldset class="coach-target-fields"><legend>Daily plan targets</legend>'+inputs.join('')+'</fieldset>');
  }
  d.querySelector('form').onsubmit=e=>{
   e.preventDefault();
   const fields=new FormData(e.target),name=String(fields.get('name')).trim(),days=Number(fields.get('days'));
   if(!name||!Number.isInteger(days)||days<1||days>93){status(d,'Enter a name and a length from 1 to 93 days.');return}
   if(saved?.entries.slice(days).some(entry=>entry.workout||entry.extraWorkouts?.length||Object.keys(entry.meals).length)&&!confirm('Remove the meals and workouts after Day '+days+' from this draft?'))return;
   const pack=saved?validatePlanPackage(saved):{format:'ezpz-plan',entries:[],workouts:[],meals:[],media:{},backgrounds:{}};
   if(saved?.nutritionTargets)pack.nutritionTargets=[0,1,2,3].map(i=>Number(fields.get('macro-'+i)));
   Object.assign(pack,{version:2,name,days,entries:Array.from({length:days},(_,i)=>pack.entries[i]||{meals:{}})});
   editPlanDays(pack,saved?.id,trigger);
  };
 }
 function editPlanDays(pack,id,trigger){
  let day=0,owner=state;
  const {addWorkout,addMeal}=planPackageCatalog(pack);
  const d=dialog(pack.name,'<div class="plan-draft-days"><button type="button" data-draft-shift="-1" aria-label="Previous day">‹</button><label>Plan day<select data-draft-day>'+pack.entries.map((_,i)=>'<option value="'+i+'">Day '+(i+1)+' of '+pack.days+'</option>').join('')+'</select></label><button type="button" data-draft-shift="1" aria-label="Next day">›</button></div><div data-draft-content></div><div class="plan-dialog-actions"><button type="button" data-plan-dialog-close>Discard</button><button type="button" class="primary" data-draft-save>Save to library</button></div>',trigger);
  d.classList.add('plan-draft-dialog');
  d._discard=()=>{if(!confirm('Discard changes to this plan?'))return;library(document.querySelector('[data-plan-manage=library]')||trigger)};
  const daySelect=d.querySelector('[data-draft-day]'),content=d.querySelector('[data-draft-content]');
  const savedWorkouts=readySavedWorkouts().map(w=>[w.id,workoutTitle(w),w.equipment]);
  const savedMeals=cleanCustomFoods(state.customFoods).filter(f=>!f.archived).map(f=>[f.id,f.name]);
  const portionControl=(value,slot='')=>'<div class="plan-portion" role="group" aria-label="Portions" data-portion-slot="'+safe(slot)+'"><button type="button" data-portion-step="-0.5" aria-label="Decrease portions" '+(value<=.5?'disabled':'')+'>−</button><output aria-live="polite">'+value+'</output><button type="button" data-portion-step="0.5" aria-label="Increase portions" '+(value>=3?'disabled':'')+'>+</button></div>';
  function changePortion(button){
   const control=button.closest('.plan-portion'),output=control.querySelector('output');
   const value=Math.min(3,Math.max(.5,Number(output.value)+Number(button.dataset.portionStep)));
   output.value=value;
   control.firstElementChild.disabled=value===.5;
   control.lastElementChild.disabled=value===3;
   return value;
  }
  const slotId=()=> 'extra-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
  const remove=(kind,slot)=>'<button type="button" class="plan-item-remove" aria-label="Remove '+kind+'" data-draft-remove="'+kind+':'+safe(slot)+'">×</button>';
  const photo=id=>pack.photos?.[id]||personalPhoto(id);
  const image=(src,icon)=>src?'<img src="'+safe(src)+'" alt="" loading="lazy" decoding="async">':homeIcon(icon);
  function workoutVisual(workout,packaged=false){
   const cover=workout&&photo(workout.photoId);
   const previews=(workout?.exercises||[]).filter(x=>!/Warm-up|Cooldown/i.test(x.name)).slice(0,3).map(x=>{
    const saved=packaged&&pack.media[workout.id+'|'+x.name];
    return '<span>'+image(photo(saved?.photoId)||workoutExercisePhoto(x.name,packaged?null:workout.id),'workout')+'</span>';
   }).join('');
   return {
    cover:'<span class="plan-item-photo">'+(cover?image(cover,'workout'):workout?hybridWorkoutCover(workout,workout.exercises):homeIcon('workout'))+'</span>',
    previews:previews?'<span class="plan-item-previews">'+previews+'</span>':''
   };
  }
  function showDay(){
   const entry=pack.entries[day],extras=entry.extraWorkouts||[];
   daySelect.value=day;
   d.querySelector('[data-draft-shift="-1"]').disabled=day===0;
   d.querySelector('[data-draft-shift="1"]').disabled=day===pack.days-1;
   const workouts=[...(entry.workout?[['main',entry.workout,'']]:[]),...extras.map(x=>[x.slot,x.workout,x.label])];
   content.innerHTML=nutritionComparison(pack,day)+'<section class="plan-draft-section"><h3>Workouts</h3>'+workouts.map(([slot,wid,label])=>{
    const workout=pack.workouts.find(w=>w.id===wid);
    const visual=workoutVisual(workout,true);
    return '<div class="plan-draft-item">'+visual.cover+'<div><strong>'+safe(workout?.title||'Recovery day')+'</strong>'+
     (label?'<small>'+safe(label)+'</small>':'')+visual.previews+'</div><div class="plan-draft-item-actions">'+
     (pack.nutritionTargets&&wid!=='rest'?'<button type="button" data-draft-exercise="'+safe(slot)+'">Edit exercises</button>':'')+remove('workout',slot)+'</div></div>';
   }).join('')+
    (extras.length>=10?'':'<button type="button" data-draft-add="workout">+ Add workout</button>')+
    '</section><section class="plan-draft-section"><h3>Meals</h3>'+planMealSlots(entry.meals).filter(slot=>entry.meals[slot]).map(slot=>{
     const meal=entry.meals[slot],definition=pack.meals.find(item=>item.id===meal.id);
     const recipe=definition.kind==='recipe'?recipes[definition.index]:null;
     const src=recipe?(recipe.photo||(definition.index<6?'./meal-images/meal-'+definition.index+'.jpg':'')):photo(definition.food.photoId)||customFoodImage(definition.food);
     return '<div class="plan-draft-item"><span class="plan-item-photo">'+image(src,'food')+'</span><div><strong>'+safe((recipe||definition.food).name)+'</strong><small>'+
      safe(planSlotLabel(slot,{[slot+'Label']:meal.label}))+'</small>'+portionControl(meal.portion,slot)+'</div>'+remove('meal',slot)+'</div>';
    }).join('')+
    (Object.keys(entry.meals).length>=23?'':'<button type="button" data-draft-add="meal">+ Add meal</button>')+'</section>';
  }
  function pick(kind,opener){
   const meal=kind==='meal',entry=pack.entries[day],mine=meal?savedMeals:savedWorkouts;
   const builtIn=()=>meal?recipes.map((r,i)=>[i,r.name]):featuredWorkoutChoices().map(w=>[w.id,workoutTitle(w),w.equipment]);
   const choices=()=>source===0?mine:builtIn();
   let source=mine.length?0:1,selected=null;
   const picker=document.createElement('dialog');
   picker.className='plan-draft-picker';
   picker.setAttribute('aria-labelledby','plan-draft-picker-title');
   picker.innerHTML='<div class="plan-dialog-heading"><h2 id="plan-draft-picker-title">Add '+kind+' · Day '+(day+1)+'</h2><button type="button" data-picker-close aria-label="Close picker">×</button></div><div data-picker-body></div><p class="plan-dialog-status" role="status"></p>';
   d.append(picker);
   const body=picker.querySelector('[data-picker-body]'),message=picker.querySelector('[role=status]');
   function browse(){
    selected=null;
    body.innerHTML='<div class="plan-picker-sources" role="group" aria-label="Source"><button type="button" data-picker-source="0">'+(meal?'My meals':'My workouts')+'</button><button type="button" data-picker-source="1">'+(meal?'EZPZ recipes':'EZPZ workouts')+'</button></div><label>Search '+(meal?'meals':'workouts')+'<input type="search" data-picker-search></label><div class="plan-picker-results" data-picker-results></div>'+(!meal&&!entry.workout&&!entry.extraWorkouts?.length?'<button type="button" data-picker-rest>Recovery day</button>':'');
    if(!meal)body.querySelector('.plan-picker-sources').insertAdjacentHTML('afterend',workoutSettingMarkup('data-draft-workout-setting'));
    results();
   }
   function results(){
    const tabs=body.querySelector('.workout-setting-tabs');
    if(tabs){
     tabs.hidden=source===0;
     tabs.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.draftWorkoutSetting===workoutSetting())));
    }
    const query=body.querySelector('[data-picker-search]').value.trim().toLowerCase();
    const items=choices().filter(([,name,equipment])=>(name+' '+(equipment||'')).toLowerCase().includes(query));
    body.querySelectorAll('[data-picker-source]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.pickerSource)===source)));
    body.querySelector('[data-picker-results]').innerHTML=items.map(([id,name,equipment])=>{
     if(meal)return '<button type="button" data-picker-item="'+safe(id)+'">'+safe(name)+'</button>';
     const visual=workoutVisual(planWorkout(id));
     return '<button type="button" class="plan-picker-workout" data-picker-item="'+safe(id)+'">'+visual.cover+'<span><strong>'+safe(name)+'</strong>'+
      (equipment?'<small>'+safe(equipment)+'</small>':'')+visual.previews+'</span></button>';
    }).join('')||'<p>'+(query?'No matches.':meal?'No saved meals yet.':'No saved workouts yet.')+'</p>';
   }
   function confirmMeal(slot,name,accept){
    const label=planSlotLabel(slot);
    const confirmation=document.createElement('dialog');
    confirmation.className='plan-draft-picker plan-meal-confirmation';
    confirmation.setAttribute('aria-labelledby','plan-meal-confirm-title');
    confirmation.setAttribute('aria-describedby','plan-meal-confirm-message');
    confirmation.innerHTML='<h3 id="plan-meal-confirm-title">Replace '+safe(label.toLowerCase())+'?</h3>'+
     '<p id="plan-meal-confirm-message">Replace the planned '+safe(label.toLowerCase())+' on Day '+(day+1)+' with '+safe(name)+'?</p>'+
     '<form method="dialog" class="plan-dialog-actions"><button value="cancel" autofocus>Cancel</button><button class="primary" value="replace">Replace '+safe(label.toLowerCase())+'</button></form>';
    picker.append(confirmation);
    confirmation.addEventListener('close',()=>{
     confirmation.remove();
     if(confirmation.returnValue==='replace')accept();
    },{once:true});
    confirmation.showModal();
   }
   function add(item,slot,portion,confirmed=false){
    if(owner!==state){message.textContent='Your app data changed. Reopen the plan to continue.';return}
    try{
     if(meal){
      if(entry.meals[slot]&&!confirmed){confirmMeal(slot,selected[1],()=>add(item,slot,portion,true));return}
      entry.meals[slot==='extra'?slotId():slot]={id:addMeal(item),portion,...(slot==='extra'?{label:'Extra meal'}:{})};
     }else{
      const workout=addWorkout(item);
      if(!entry.workout||entry.workout==='rest')entry.workout=workout;
      else (entry.extraWorkouts??=[]).push({slot:slotId(),workout,label:'Extra workout'});
     }
     picker.close();showDay();content.querySelector('[data-draft-add="'+kind+'"]')?.focus({preventScroll:true});
    }catch(error){message.textContent=error.message}
   }
   picker.addEventListener('close',()=>{picker.remove();if(opener.isConnected)opener.focus({preventScroll:true})});
   picker.addEventListener('input',e=>{if(e.target.matches('[data-picker-search]'))results()});
   picker.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-picker-close'))picker.close();
    if(b.hasAttribute('data-picker-back')){browse();body.querySelector('[data-picker-search]').focus()}
    if(b.hasAttribute('data-draft-workout-setting')&&setWorkoutSetting(b.dataset.draftWorkoutSetting))results();
    if(b.hasAttribute('data-picker-source')){source=Number(b.dataset.pickerSource);results()}
    if(b.hasAttribute('data-picker-rest'))add('rest');
    if(b.hasAttribute('data-portion-step'))changePortion(b);
    if(b.hasAttribute('data-picker-item')){
     selected=choices().find(([id])=>String(id)===b.dataset.pickerItem);
     if(!meal){add(selected[0]);return}
     const slots=['breakfast','lunch','dinner',...(Object.keys(entry.meals).filter(validExtraSlot).length<20?['extra']:[])];
     const initial=slots.find(slot=>!entry.meals[slot])||slots[0];
     body.innerHTML='<button type="button" data-picker-back>← Choose another meal</button><h3>'+safe(selected[1])+'</h3><fieldset><legend>Meal slot</legend><div class="plan-picker-slots">'+slots.map(slot=>'<label><input type="radio" name="draft-meal-slot" value="'+slot+'" '+(slot===initial?'checked':'')+'><span>'+(slot==='extra'?'Extra meal':planSlotLabel(slot))+'</span></label>').join('')+'</div></fieldset><p>Portions</p>'+portionControl(1)+'<button class="primary" type="button" data-picker-add>Add to Day '+(day+1)+'</button>';
     body.querySelector('input:checked').focus({preventScroll:true});
    }
    if(b.hasAttribute('data-picker-add'))add(selected[0],body.querySelector('input:checked').value,Number(body.querySelector('output').value));
   });
   browse();picker.showModal();body.querySelector('[data-picker-source="'+source+'"]').focus({preventScroll:true});
  }
  function editExercises(slot,opener){
   const entry=pack.entries[day],extra=entry.extraWorkouts?.find(item=>item.slot===slot);
   const workout=pack.workouts.find(item=>item.id===(slot==='main'?entry.workout:extra?.workout));
   if(!workout)return;
   const picker=document.createElement('dialog');
   picker.className='plan-draft-picker';
   picker.innerHTML='<form><h3>'+safe(workout.title)+'</h3><p>Enter a replacement exercise. Other exercises keep their photos and videos.</p>'+workout.exercises.map((exercise,i)=>'<label>'+safe(exercise.name)+'<input name="exercise-'+i+'" maxlength="100" value="'+safe(exercise.name)+'" required></label>').join('')+'<p class="plan-dialog-status" role="status"></p><div class="plan-dialog-actions"><button type="button" data-exercise-cancel>Cancel</button><button type="submit" class="primary">Save exercises</button></div></form>';
   d.append(picker);
   picker.addEventListener('close',()=>{picker.remove();if(opener.isConnected)opener.focus()});
   picker.querySelector('[data-exercise-cancel]').onclick=()=>picker.close();
   picker.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const fields=new FormData(e.target);
    const names=workout.exercises.map((_,i)=>String(fields.get('exercise-'+i)).trim());
    if(names.some(name=>!name||/[|<>]/.test(name))||new Set(names.map(name=>name.toLowerCase())).size!==names.length){
     picker.querySelector('[role=status]').textContent='Enter a different valid name for each exercise.';
     return;
    }
    if(names.some((name,i)=>name!==workout.exercises[i].name)){
     const id='custom-'+newLibraryPlanId();
     const edited={...workout,id,exercises:workout.exercises.map((exercise,i)=>({...exercise,name:names[i]}))};
     pack.workouts.push(edited);
     for(const exercise of edited.exercises){
      if(!workout.exercises.some(original=>original.name===exercise.name))continue;
      const media=pack.media[workout.id+'|'+exercise.name];
      if(media)pack.media[id+'|'+exercise.name]={...media};
     }
     if(pack.backgrounds[workout.id])pack.backgrounds[id]=pack.backgrounds[workout.id];
     if(slot==='main')entry.workout=id;else extra.workout=id;
    }
    picker.close();showDay();content.querySelector('[data-draft-exercise="'+slot+'"]')?.focus();
   };
   picker.showModal();
  }
  daySelect.onchange=()=>{day=Number(daySelect.value);status(d,'');showDay()};
  d.addEventListener('click',e=>{
   if(e.target.closest('.plan-draft-picker'))return;
   const edit=e.target.closest('[data-draft-exercise]');
   if(edit){editExercises(edit.dataset.draftExercise,edit);return}
   const add=e.target.closest('[data-draft-add]'),step=e.target.closest('[data-portion-step]');
   if(add){pick(add.dataset.draftAdd,add);return}
   if(step){pack.entries[day].meals[step.closest('.plan-portion').dataset.portionSlot].portion=changePortion(step);const panel=content.querySelector('.coach-nutrition');if(panel)panel.outerHTML=nutritionComparison(pack,day);return}
   const shift=e.target.closest('[data-draft-shift]'),removed=e.target.closest('[data-draft-remove]');
   if(shift){day+=Number(shift.dataset.draftShift);status(d,'');showDay()}
   if(removed){
    const [kind,slot]=removed.dataset.draftRemove.split(':'),entry=pack.entries[day];
    if(kind==='meal')delete entry.meals[slot];
    else if(slot==='main'){
     delete entry.workout;
     if(entry.extraWorkouts?.length)entry.workout=entry.extraWorkouts.shift().workout;
    }else entry.extraWorkouts=entry.extraWorkouts.filter(workout=>workout.slot!==slot);
    showDay();
   }
   if(e.target.closest('[data-draft-save]')){
    if(owner!==state){status(d,'Your app data changed. Reopen the plan to continue.');return}
    try{saveLibraryPlanDraft(pack,id);library(document.querySelector('[data-plan-manage=library]')||trigger)}
    catch(error){owner=state;status(d,error.message)}
   }
  });
  showDay();window.EzpzAppearance?.refresh();
 }
 function planContents(p,kind){const names=new Map((kind==='workouts'?p.workouts:p.meals).map(x=>[x.id,kind==='workouts'?x.title:x.kind==='recipe'?recipes[x.index].name:x.food.name]));return p.entries.map((e,i)=>{const items=kind==='workouts'?[...(e.workout?[e.workout==='rest'?'Recovery day':names.get(e.workout)]:[]),...(e.extraWorkouts||[]).map(x=>names.get(x.workout))]:Object.values(e.meals).map(x=>(names.get(x.id)||'Meal')+' · '+x.portion+' '+(x.portion===1?'portion':'portions'));return items.length?'<li><strong>Day '+(i+1)+'</strong><span>'+items.map(safe).join('<br>')+'</span></li>':''}).join('')||'<li>No '+kind+' scheduled.</li>'}
 function importPreview(pack,trigger,savedId='',coach=false,coachDay=0){const n=counts(pack),saved=savedId&&cleanSavedPlans(state.savedPlans).find(p=>p.id===savedId),d=dialog('Plan preview','<div class="plan-preview-cover"><img src="'+safe(cover(pack))+'" alt="Plan cover" width="720" height="400">'+(savedId?cameraButton(savedId):'')+'</div><h3 class="plan-preview-name">'+safe(pack.name)+'</h3><p class="plan-preview-counts">'+pack.days+' days · '+n.workouts+' workouts · '+n.meals+' meals</p>'+nutritionComparison(pack,coachDay)+'<h4 class="plan-inside-heading">Inside this plan</h4><details class="plan-inside"><summary>'+homeIcon('workout')+'<span>Workouts<small>Sessions and recovery days</small></span></summary><ul>'+planContents(pack,'workouts')+'</ul></details><details class="plan-inside"><summary>'+homeIcon('food')+'<span>Meals<small>Daily meals and portions</small></span></summary><ul>'+planContents(pack,'meals')+'</ul></details><form><label for="plan-import-start">Start date</label><input id="plan-import-start" type="date" value="'+foodDate()+'" required><p class="plan-import-range"></p><p class="plan-import-conflicts"></p><label class="plan-replace-choice"><input type="checkbox" id="plan-import-replace"> Replace scheduled entries in these dates, including blank days</label><label class="plan-replace-choice"><input type="checkbox" id="plan-save-before"> Save a copy of my current plan before switching</label><div class="plan-dialog-actions"><button type="button" '+(coach?'data-coach-back':savedId?'data-plan-manage="library"':'data-plan-save-received')+'>'+(coach?'Back to preview':savedId?'Back to library':'Save to library')+'</button><button type="submit" class="primary">Activate plan →</button></div></form>'+(savedId?'<div class="plan-preview-actions">'+action('edit:'+safe(savedId),'Edit plan')+action('rename:'+safe(savedId),'Rename')+action('export:'+safe(savedId),'Export plan')+action('delete:'+safe(savedId),'Delete')+'</div>':'')+'<p class="note">Your logged history stays.</p>',trigger);d.classList.add('plan-preview-dialog');const input=d.querySelector('#plan-import-start'),choice=d.querySelector('#plan-import-replace');function update(){if(!validPlanDate(input.value))return;const count=planImportConflicts(pack,input.value);d.querySelector('.plan-import-range').textContent=planDayLabel(input.value)+' – '+planDayLabel(datePlus(input.value,pack.days-1));d.querySelector('.plan-import-conflicts').textContent=count?count+' dates already have planned entries. Review and confirm replacement below.':'These dates have no planned entries.';choice.closest('label').hidden=!count;if(!count)choice.checked=false}input.onchange=update;update();d.querySelector('[data-coach-back]')?.addEventListener('click',()=>coachPreview(trigger,coachDay));d.querySelector('[data-plan-save-received]')?.addEventListener('click',()=>{try{storeReceivedPlan(pack);close();refreshed('Received plan saved to your library. Your schedule was not changed.');library(document.querySelector('[data-plan-manage=library]'))}catch(error){status(d,error.message)}});d.querySelector('form').onsubmit=e=>{e.preventDefault();try{const saveBefore=d.querySelector('#plan-save-before').checked;if(savedId)activateSavedPlan(savedId,input.value,choice.checked,saveBefore);else applyPlanPackage(pack,input.value,choice.checked,{saveBefore,saveIncoming:!coach});close();plannerFoodOnly=false;tab='planner';refreshed('Plan activated. Follow each day and log your own progress.');window.scrollTo(0,0)}catch(error){status(d,error.message)}};window.EzpzAppearance?.refresh()}
 function rename(id,trigger){const p=cleanSavedPlans(state.savedPlans).find(x=>x.id===id);if(!p)return;const d=dialog('Rename plan','<form><label for="plan-library-name">Plan name</label><input id="plan-library-name" maxlength="80" required value="'+safe(p.name)+'"><div class="plan-dialog-actions"><button type="button" data-plan-manage="open:'+safe(id)+'">Cancel</button><button type="submit" class="primary">Save name</button></div></form>',trigger);d.querySelector('form').onsubmit=e=>{e.preventDefault();try{renameLibraryPlan(id,d.querySelector('input').value);refreshed('Plan renamed.');const updated=cleanSavedPlans(state.savedPlans).find(x=>x.id===id);importPreview(planPackageWithPhotos(updated),document.querySelector('[data-plan-manage=library]'),id)}catch(error){status(d,error.message)}}}
 function editCover(id,trigger){const p=cleanSavedPlans(state.savedPlans).find(x=>x.id===id);if(!p)return;coverReturn=trigger.closest('.plan-preview-dialog')?id:'library';dialog('Plan cover',personalPhotoControls('saved-plan',id,p.coverPhotoId)+'<button type="button" data-plan-manage="'+(coverReturn==='library'?'library':'open:'+safe(id))+'">Back</button>',trigger)}
 function importFile(trigger){const native=window.Capacitor?.isNativePlatform?.(),d=dialog('Import a plan','<p>Choose an EZPZ plan file. You will preview it and choose a start date before anything changes.</p><label for="plan-import-file">Plan file</label>'+(native?'<button type="button" id="plan-import-file">Choose plan file</button>':'<input id="plan-import-file" type="file" accept="application/json,.json">')+'<p class="note">For a full personal backup, use Restore backup instead.</p>',trigger),token=sequence,owner=state;
 const read=async e=>{try{let text;if(native){const result=await nativeBackupBridge().importDocument({kind:'plan'});if(result?.cancelled){status(d,'Selection cancelled.');return}text=result?.text}else{const file=e.target.files?.[0];if(!file)return;if(file.size>2000000)throw Error('Choose an EZPZ plan file up to 2 MB.');text=await file.text()}
 if(token!==sequence||!d.isConnected||owner!==state)return;
 const data=JSON.parse(validateImportText(text,2000000));
 if(Array.isArray(data?.logs)&&Array.isArray(data?.weights))throw Error('This is a personal backup. Use Restore backup instead.');
 const pack=validatePlanPackage(data,true);importPreview(pack,trigger)}catch(error){status(d,error instanceof SyntaxError?'This file is not a readable EZPZ plan.':error.message)}};
 const chooser=d.querySelector('#plan-import-file');if(native)chooser.onclick=async e=>{if(busy)return;busy=true;chooser.disabled=true;try{await read(e)}finally{busy=false;if(chooser.isConnected)chooser.disabled=false}};else chooser.onchange=read;
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-plan-dialog-close]')){if(!busy){const d=document.getElementById('plan-manager-dialog');if(d?._discard)d._discard();else close()}return}const b=e.target.closest('[data-plan-manage]');if(!b)return;e.preventDefault();const [kind,id]=b.dataset.planManage.split(':');try{if(kind==='reset-training')resetTraining(b);else if(kind==='library')library(b);else if(kind==='starter')starterPreview(id,b);else if(kind==='dates')planDateSettings(b);else if(kind==='calendar')planCalendar(b);else if(kind==='create')planEditorSettings(b);else if(kind==='edit'){const saved=cleanSavedPlans(state.savedPlans).find(p=>p.id===id);if(saved)planEditorSettings(b,saved)}else if(kind==='cover')editCover(id,b);else if(kind==='rename')rename(id,b);else if(kind==='save'||kind==='new')naming(kind,b,!!b.closest('.plan-library-dialog'));else if(kind==='clear'||kind==='delete')confirmAction(kind,id,b);else if(kind==='export')exportPlan(id,b);else if(kind==='import')importFile(b);else if(kind==='open'){const p=cleanSavedPlans(state.savedPlans).find(p=>p.id===id);if(p)importPreview(planPackageWithPhotos(p),b,id)}}catch(error){const d=dialog('Plan could not be opened','',b);status(d,error.message)}});
 window.EZPZPlans={refresh:()=>{if(tab==='planner')planner()},setCover:(id,photo)=>{try{setLibraryPlanCover(id,photo);refreshed('Plan cover saved.');const trigger=document.querySelector('[data-plan-manage=library]');if(coverReturn==='library')library(trigger);else{const p=cleanSavedPlans(state.savedPlans).find(x=>x.id===id);importPreview(planPackageWithPhotos(p),trigger,id)}return true}catch(error){status(document.getElementById('plan-manager-dialog'),error.message);return false}}};
})();
