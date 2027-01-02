/* Small, general-purpose plan tools. No client account or coach dashboard. */
(()=>{

 // Use the home chooser's card and workout preview renderers with the existing
 // planner date/extra-slot selection handlers. No second workout catalogue.
 const previousPlannerFilter=filterPlannerPicker;
 filterPlannerPicker=function(){
  if(planPicker?.kind!=='workout')return previousPlannerFilter();
  const body=document.getElementById('planner-picker-body');if(!body)return;
  const c=planPicker,selected=c.extraSlot?dayExtraWorkouts(c.date).find(x=>x.slot===c.extraSlot)?.workoutId||'':state.workoutSchedule?.[c.date]||'';
  const saved=personalWorkouts();
  const workout=[...premadeWorkouts,...saved].find(w=>w.id===c.sharedPreview);
  const dayActions=c.origin==='preview'?'':'<div class="picker-day-actions">'+(!c.extraSlot?'<button data-plan-picker-action="rest" aria-pressed="'+(selected==='rest')+'">○ Rest day</button>':'')+(selected?'<button data-plan-picker-action="clear">Remove workout</button>':'')+'</div>';
  body.closest('dialog').classList.toggle('showing-program',!!workout);
  if(workout){
   body.innerHTML=chooserPresetPreview(workout,selected===workout.id,true)
    .replace('id="workout-chooser-title"','id="planner-shared-workout-title"')
    .replace('data-action="workout-categories"','data-plan-shared-back')
    .replace('data-action="close-workouts"','data-plan-picker-action="close"')
    .replace('data-workout-pick=','data-plan-pick-workout=');
  }else{
   c.sharedPreview=null;
   body.innerHTML=dayActions+'<div class="chooser-focus-body planner-shared-grid">'+chooserWorkoutCards(saved,selected,true)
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
 // A library copy is independent of the active schedule. Keep unnamed day plans accessible.
 function structuredPlan(){return !!(state.planName?.trim()||state.activeSavedPlanId||state.planCard)}
 function hasSchedule(){
  if(structuredPlan())return true;
  const meals=plannedMeals();
  return scheduleDays().some(date=>state.workoutSchedule?.[date]||dayExtraWorkouts(date).length||
   planMealSlots(meals[date]||{}).some(slot=>plannedRecipe(meals[date]?.[slot])));
 }
 function welcome(trigger){
  const showGhost=state.sleepSpace?.ghost!==false;
  const d=dialog('Welcome to Plan Library',`<section class="welcome157">
   <p>Your routine, your way.</p>
   <div class="scene157">${showGhost?'<img src="./brand/progress-companion.webp" alt="">':''}</div>
   <div class="bubble157">Want a little structure? Pick a ready-made plan or build your own.</div>
   <button type="button" class="explore159" data-plan-manage="explore">${glyph('book')}Explore plans</button>
   <button type="button" data-plan-manage="create">${glyph('plus')}Create my own plan</button>
   <button type="button" data-plan-manage="import">${glyph('import')}Import a plan</button>
   <strong>You can use EZPZ without a plan.</strong>
   <button type="button" class="back159" data-plan-dialog-close>Back to My Plan</button>
  </section>`,trigger);
  d.classList.add('pc-page','library-welcome159');
  d.scrollTop=0;
  window.EzpzAppearance?.refresh();
 }
 planner=function(){
  originalPlanner();if(builderDraft)return;
  const hero=screen.querySelector('.planner-hero'),view=screen.querySelector('.planner-day-view');if(!hero||!view)return;
  hero.querySelector('h2').textContent='My Plan';
  const tag=document.createElement('p');tag.className='plan-current-name';tag.textContent=state.planName||planSpanLabel(planSettings());hero.append(tag);
  hero.querySelector('p:not(.plan-current-name)')?.remove();
  hero.classList.add('planner-overhaul-hero');
  hero.insertAdjacentHTML('beforeend',plannerCompanion('Your daily plan, meals and training in one place.')+'<div class="planner-quick-actions">'+'<button type="button" class="plan-library-open" data-plan-manage="library">Plan library →</button><button type="button" data-my-goals><svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="M11 13L22 2M17 7V3M17 7H21"/></svg>'+(activeGoalPlan()?'Plan Goals':'My Goals')+'</button>'+'</div>');
  view.querySelector('.day-date-select small').textContent=(planSettings().date===foodDate()?'Today · ':'')+'View week';
  if(plannerReturnTo==='home'||plannerReturnTo==='more')view.querySelector('.day-overview-toolbar')?.remove();
  else hero.prepend(view.querySelector('.day-overview-toolbar'));
  // A transparent date input would also trigger the app-wide calendar on tap.
  const dateControl=view.querySelector('.day-date-select');
  const dateInput=dateControl.querySelector('input');
  dateInput.style.pointerEvents='none';
  dateInput.tabIndex=-1;
  dateInput.setAttribute('aria-hidden','true');
  dateControl.setAttribute('role','button');
  dateControl.tabIndex=0;
  dateControl.onclick=()=>planCalendar(dateControl);
  dateControl.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();dateControl.click()}
  };
  const total=view.querySelector('.day-plan-total');
  total?.insertAdjacentHTML('afterend','<button type="button" class="planner-shopping-link" data-action="planner-shop-day">'+homeIcon('cart')+' Update shopping for this day</button>');
  // Preserve week browsing in a compact dialog; the date field and arrows remain.
  if(!structuredPlan()){
   tag.remove();
   const meals=plannedMeals()[planSettings().date]||{};
   const extras=planMealSlots(meals).filter(validExtraSlot);
   if(extras.length<20&&!extras.some(slot=>planSlotLabel(slot,meals).trim().toLowerCase()==='snack')){
    // Only create a real extra entry when the user asks to add one.
    const list=view.querySelector('.day-meal-list');
    const snack=document.createElement('div');
    snack.className='planner-meal day-plan-card';
    snack.innerHTML='<button type="button" class="plan-photo-trigger meal-plan-trigger" data-flex-add-kind="snack" aria-label="Add snack"><span class="plan-trigger-icon" aria-hidden="true">+</span><span><small class="day-item-label">Snack</small><strong>Add snack</strong></span><b>Add ›</b></button>';
    list?.append(snack);
   }
  }else view.querySelector('.day-date-nav')?.insertAdjacentHTML('afterend','<button type="button" class="planner-calendar-link" data-plan-manage="calendar">'+homeIcon('calendar')+' '+safe((scheduleDays().includes(planSettings().date)?(state.planName||'Plan')+' scheduled for ':'Outside active plan · ')+planDayLabel(planSettings().date))+'</button>');
  if(total){
   const details=document.createElement('details');
   details.className='plan-total-details';
   details.innerHTML='<summary>Nutrition targets</summary>';
   details.append(...view.querySelectorAll('.plan-nutrition-details :is(.plan-nutrients,.note)'));
   const daily=planDayGoals(state.planDailyGoals?.[planSettings().date]||state.planCard);
   if(daily){
    const goals=document.createElement('p');
    const rule=state.planCard?.checkIns,date=planSettings().date;
    goals.textContent=goalTypes.filter(([key])=>daily[key]).map(([key])=>{
     if(key==='zone'&&rule)return (rule.repeat||scheduleDays().indexOf(date)<7)&&rule.days.includes(new Date(date+'T12:00:00').getDay())?'Zone check-in '+rule.time:'';
     return goalText(key,daily[key])+(key==='sleep'&&daily.bedtime?' · Bedtime '+daily.bedtime:'');
    }).filter(Boolean).join(' · ');
    if(goals.textContent)details.append(goals);
   }
   details.append(view.querySelector('.planner-shopping-link'));
   details.querySelector('summary').innerHTML='<small>Nutrition &amp; shopping ⌄</small>';
   total.after(details);details.querySelector('summary').prepend(total);
  }
  const log=view.querySelector('.day-logged');
  if(log&&total)total.closest('details').after(log);
  screen.querySelector('.day-detail-tools')?.remove();
  screen.querySelector('.plan-settings')?.remove();
  window.EzpzAppearance?.refresh();
 };
 function planDateSettings(trigger){
  const p=planSettings(),values=[1,7,14,21,28,42,56,84,...(![1,7,14,21,28,42,56,84].includes(p.days)&&p.months!==3?[p.days]:[])],d=dialog('Plan dates & length','<form><label for="plan-options-start">Start date</label><input type="date" id="plan-options-start" required value="'+safe(p.start)+'"><fieldset class="planner-length-options"><legend>Plan length</legend>'+values.map(n=>'<label><input type="radio" name="length" value="'+n+'" '+(n===p.days&&p.months!==3?'checked':'')+'> '+planSpanLabel({days:n})+'</label>').join('')+'<label><input type="radio" name="length" value="3months" '+(p.months===3?'checked':'')+'> 3 months</label></fieldset><div class="plan-dialog-actions"><button type="button" data-plan-dialog-close>Cancel</button><button type="submit" class="primary">Save changes</button></div></form>',trigger);
  d.querySelector('form').onsubmit=e=>{e.preventDefault();const start=d.querySelector('#plan-options-start').value,length=new FormData(e.target).get('length');if(!validPlanDate(start)||!length){status(d,'Choose a valid start date and plan length.');return}try{commitPlanChange(()=>{state.plannerStart=start;state.plannerDays=length==='3months'?planSpanDays(start,0,3):Number(length);state.plannerMonths=length==='3months'?3:undefined;state.plannerOffset=0;delete state.plannerViewDate});close();refreshed('Plan dates updated. Your scheduled entries stay.')}catch(error){status(d,error.message)}};
 }
 function planCalendar(trigger){
  const p=planSettings(),d=dialog('Choose another date or week','<label for="planner-calendar-date">Choose date</label><input type="date" id="planner-calendar-date" value="'+safe(p.date)+'">'+plannerDayDates(p,scheduleDays(),Math.floor(p.offset/7))+action('dates','Edit schedule'),trigger);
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
 function dialog(title,body,trigger){close();const d=document.createElement('dialog');d.id='plan-manager-dialog';d._opener=trigger?.closest?.('.welcome157')?screen.querySelector('.plan-library-open'):trigger;d.setAttribute('aria-labelledby','plan-manager-title');d.innerHTML='<div class="plan-dialog-heading"><h2 id="plan-manager-title">'+safe(title)+'</h2><button type="button" data-plan-dialog-close aria-label="Close">×</button></div>'+body+'<p class="plan-dialog-status" role="status" aria-live="polite"></p>';d.addEventListener('cancel',e=>{if(e.target!==d)return;e.preventDefault();if(!busy){if(d._discard)d._discard();else close()}});document.body.append(d);d.showModal();return d}
 const status=(d,text)=>{if(d?.isConnected)d.querySelector('.plan-dialog-status').textContent=text};
 function refreshed(message){plannerNotice=message;render()}
 function copyTools156(){
  const plans=cleanSavedPlans(state.savedPlans);
  return (plans.length?'<details class="copy156"><summary>Save a copy of a saved plan</summary>'+plans.map(p=>action('duplicate:'+safe(p.id),safe(p.name)+' · Save as a copy')).join('')+'</details>':'')+
   (!plans.some(p=>p.id===state.activeSavedPlanId)&&hasSchedule()?action('clear','End unsaved schedule'):'');
 }
 function naming(kind,trigger,back=false){const fresh=kind==='new',archive=fresh&&hasSchedule(),d=dialog(fresh?'Start a new plan':'Save to My Plans','<p>'+safe(range())+' · '+planSettings().days+' days</p><p>'+(fresh&&!archive?'Choose a name for your blank schedule.':fresh?'Your current plan will be saved first. The scheduled meals and workouts in these dates will be cleared. Completed logs and saved content stay.':'Save a reusable copy of these dates, including the exercise photos and links.')+'</p><form><label for="plan-name">Plan name</label><input id="plan-name" maxlength="80" required value="'+safe(fresh?'':state.planName||'My plan')+'" placeholder="e.g. 12-week strength"><div class="plan-dialog-actions"><button type="button" data-plan-dialog-close>Cancel</button><button class="primary" type="submit">'+(archive?'Save old & start new':fresh?'Start plan':'Save plan')+'</button></div></form>'+(fresh?'':copyTools156()),trigger);d.querySelector('form').onsubmit=e=>{e.preventDefault();try{const name=d.querySelector('input').value.trim();if(fresh&&!archive){
    if(!name||name.length>80)throw Error('Enter a plan name up to 80 characters.');
    commitPlanChange(()=>{state.planName=name;state.plannerOffset=0;delete state.plannerViewDate});
   }else if(fresh)startNewNamedPlan(name);else saveNamedPlan(name);close();refreshed(fresh&&!archive?'Your new plan is ready to build.':fresh?'Previous plan saved. Your new plan is empty and ready to build.':'Plan saved with its exercise photos and links.');if(back)library(document.querySelector('[data-plan-manage=library]'))}catch(error){status(d,error.message)}}}
 function confirmAction(kind,id,trigger){
  const saved=cleanSavedPlans(state.savedPlans).find(p=>p.id===id);
  const isDelete=kind==='delete',activeId=state.activeSavedPlanId;
  if(isDelete&&!saved)return;
  const combined=isDelete&&id===activeId,dates=range();
  const label=combined?'End plan &amp; delete saved copy':isDelete?'Delete saved plan':'End active plan';
  const message=combined
   ?'<p><strong>'+safe(saved.name)+'</strong> is active.</p><p>This will remove scheduled meals and workouts for '+safe(dates)+' and delete the saved copy from My Plans.</p><p>Logged meals and completed workouts stay saved.</p>'
   :isDelete?'<p>Delete “'+safe(saved.name)+'” from My Plans? Your current schedule and logged entries stay saved.</p>'
   :'<p>Remove scheduled meals and workouts for <strong>'+safe(dates)+'</strong>, including past and upcoming entries?</p><p>Logged meals, completed workouts, measurements and saved plans stay saved.</p>'+
    (activeId?'':'<p>To keep a copy of this schedule, cancel and choose Save to My Plans first.</p>');
  const d=dialog(combined?'End and delete plan?':label+'?',message,trigger);
  d._opener=screen.querySelector('.plan-library-open')||trigger;
  const row=document.createElement('div');
  row.className='plan-dialog-actions'+(combined?' end-delete158':'');
  row.innerHTML='<button type="button" data-plan-dialog-close>Cancel</button><button type="button" data-confirm-plan class="primary">'+label+'</button>';
  d.insertBefore(row,d.querySelector('.plan-dialog-status'));
  row.querySelector('[data-confirm-plan]').onclick=()=>{
   try{
    if(activeId!==state.activeSavedPlanId||((combined||!isDelete)&&dates!==range()))throw Error('The active plan changed. Please reopen plan options.');
    if(combined)clearCurrentPlan(id);
    else if(isDelete)deleteNamedPlan(id);
    else clearCurrentPlan();
    close();
    refreshed(combined?'Plan ended and saved copy deleted.':isDelete?'Saved plan deleted.':'Current plan cleared. You can train freestyle or build a new plan.');
    if(isDelete&&!combined)library(document.querySelector('[data-plan-manage=library]'));
   }catch(error){status(d,error.message)}
  };
 }
 async function exportPlan(id,trigger){const d=dialog('Export plan','<p>Includes meals, workouts, plan goals, images, design and video links. Your logs, measurements and account stay private.</p><button type="button" data-plan-export-confirm class="primary">Save plan file</button>',trigger);{
   const share=document.createElement('button');share.textContent='Share plan';share.className='primary';
   share.onclick=async()=>{
    try{
     const pack=id?planPackageWithPhotos(cleanSavedPlans(state.savedPlans).find(x=>x.id===id)):capturePlanPackage(state.planName||'My plan',true),json=JSON.stringify(pack),bridge=nativeBackupBridge();
     if(new TextEncoder().encode(json).length>2000000)throw Error('Plan exceeds 2 MB. Use fewer photos.');
     if(bridge?.sharePlan)await bridge.sharePlan({json});
     else{
      const files=[new File([json],'ezpz-plan.json',{type:'application/json'})];
      if(navigator.canShare?.({files}))await navigator.share({files});
      else status(d,'Save the plan file below to share it.');
     }
    }catch(err){status(d,err.message)}
   };
   const file=d.querySelector('[data-plan-export-confirm]');
   const actions=document.createElement('div');
   actions.className='export-options';
   file.before(actions);actions.append(share,file);
   file.classList.remove('primary');
   for(const [button,shape] of [[share,'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M9 10.5 15 7M9 13.5 15 17"/>'],[file,'<path d="M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5"/>']]){
    button.innerHTML='<svg width="21" height="21" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shape+'</svg><span>'+button.textContent+'</span>';
   }
  }
  d.querySelector('[data-plan-export-confirm]').onclick=async e=>{if(busy)return;busy=true;const button=e.currentTarget;button.disabled=true;try{const saved=id&&cleanSavedPlans(state.savedPlans).find(p=>p.id===id),pack=saved?planPackageWithPhotos(saved):capturePlanPackage(state.planName||'My plan',true),json=JSON.stringify(pack),fileName='ezpz-plan-'+pack.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)+'.json',bridge=nativeBackupBridge();if(new TextEncoder().encode(json).length>2000000)throw Error('This plan file is too large. Use fewer photos or a shorter date range.');if(bridge){status(d,'Choose where to save your plan file.');const result=await bridge.exportPlan({json,fileName});if(result?.cancelled){status(d,'Save cancelled.');return}if(!result?.saved||!result.verified||result.bytes!==new TextEncoder().encode(json).length)throw Error('The plan file was not confirmed. Try saving again.');status(d,'Plan saved and verified: '+result.fileName)}else{const url=URL.createObjectURL(new Blob([json],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=fileName;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status(d,'Plan download requested. Check that the file was saved.')}button.querySelector('span').textContent='Save another copy'}catch(error){status(d,error.message)}finally{busy=false;if(button.isConnected)button.disabled=false}}}
 function counts(p){return {workouts:p.entries.reduce((n,e)=>n+(e.workout&&e.workout!=='rest'?1:0)+(e.extraWorkouts?.length||0),0),meals:p.entries.reduce((n,e)=>n+Object.keys(e.meals).length,0)}}
 function cover(p){return p.photos?.[p.coverPhotoId]||personalPhoto(p.coverPhotoId)||(p.card&&picture(p.card.gallery))||p.workouts.map(w=>p.photos?.[w.photoId]||personalPhoto(w.photoId)).find(Boolean)||(counts(p).workouts?'./workout-images/neutral-full-body-3.jpg':'./home-images/nutrition.jpg')}
 function cameraButton(id){return '<button type="button" class="plan-cover-button" data-plan-manage="cover:'+safe(id)+'" aria-label="Change cover photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6h4l2-3h4l2 3h4v14H4Z"/><circle cx="12" cy="12" r="4"/></svg></button>'}
 function macroValues(values){
  return values.map((n,i)=>Math.round(n).toLocaleString()+(i?' g':' kcal')).join(' · ');
 }
 function nutritionComparison(pack,day){
  const goals=planTargetValues(pack,day);if(!goals)return '';
  const total=[0,0,0,0];
  for(const meal of Object.values(pack.entries[day].meals)){
   mealNutrition(pack,meal).forEach((value,i)=>{total[i]+=value});
  }
  return '<section class="coach-nutrition" aria-label="Daily nutrition"><strong>Daily target</strong><p>'+macroValues(goals)+'</p><strong>Planned total</strong><p>'+macroValues(total)+'</p><small>Calories · Protein · Carbs · Fat</small></section>';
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
 const palette={mint:'#38ffac',gold:'#ffdf34',blue:'#3cafff',violet:'#c15aff',pink:'#ff52c7',orange:'#ff9428'};
 const gallery=['Sunlit home','Emerald gym','Ocean sunrise','Forest path'];
 const picture=i=>'./home-images/plan-'+i+'.webp';
 const icons={
  send:'M2 10 22 2l-8 20-3-9-9-3zM11 13 22 2',
  calendar:'M3 5h18v16H3zM7 2v6m10-6v6M3 11h18',
  bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0M12 2v1',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
  workout:'M2 9v6m3-9v12m3-9v6m0-3h8m0-3v6m3-9v12m3-9v6',
  food:'M4 3v6q0 3 3 3t3-3V3M7 3v18M19 3q-5 2-4 10h4m0-10v18',
  steps:'M6 14c-5-2-2-11 1-10s3 8 1 10zM5 17h3v2H5zM16 11c-3-4-2-10 1-9s6 7 2 9zM17 14h3v2h-3z',
  sleep:'M19 18A10 10 0 0 1 8 3a10 10 0 1 0 11 15Z',
  zone:'M12 20Q1 19 1 11q8 0 11 9Q23 19 23 11q-8 0-11 9Zm0-3Q5 9 12 3q7 6 0 14Z',
  save:'M4 3h13l4 4v14H3V3h1M7 3v6h9V3M7 21v-8h10v8',
  export:'M8 17H6a5 5 0 0 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1-2 8M12 21V10l-4 4m4-4 4 4',
  import:'M12 3v12l-4-4m4 4 4-4M4 15v6h16v-6',
  camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  gallery:'M3 4h18v16H3Zm1 13 6-7 4 5 3-3 4 5M16 8h1',
  edit:'M4 16 17 3l4 4-13 13-5 1Z',
  book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15',
  plus:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12h10M12 7v10',
  trophy:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 8 6 8m10-8h4q0 8-6 8M12 15v6m-5 0h10'
 };
 const glyph=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='sleep'||k==='steps'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>';
 const orb=i=>'<i class="pc-orb pc-i'+i+'">'+glyph(['workout','food','steps','sleep','zone'][i])+'</i>';
 const row=labels=>'<div class="pc-pillars">'+labels.map((v,i)=>'<div>'+orb(i)+'<span>'+safe(v)+'</span></div>').join('')+'</div>';
 const starters={
  foundations:{name:'EZPZ Foundations',sub:'Beginner · Home',photo:0,glow:'gold',n:3,food:'Balanced meals'},
  performance:{name:'EZPZ Performance',sub:'Intermediate · Gym',photo:1,glow:'mint',n:4,food:'Protein focus'}
 };
 function features(p){
  const c=p.card||{},n=counts(p),avg=n.workouts*7/p.days;
  const freq=p.days>=7&&Number.isInteger(avg)?avg+' workouts/wk':n.workouts+(n.workouts===1?' workout':' workouts');
  const kcal=planTargetValues(p,0)?.[0];
  return [freq,kcal?kcal.toLocaleString('en-US')+' kcal/day':n.meals+' meals',c.steps?c.steps.toLocaleString('en-US')+' steps':'Daily steps goal',c.sleep?+(c.sleep/60).toFixed(2)+' hours sleep':'Sleep routine',c.zone===7?'Daily check-in':c.zone?c.zone+' check-ins/wk':'Zone check-in'];
 }
 function card(p,kind){
  const preset=starters[kind],c=p.card||{},stats=preset?[preset.n+' workouts/week',preset.food,'Daily steps goal','Sleep routine','Zone check-in']:features(p);
  const id=p.id,active=id&&id===state.activeSavedPlanId,sub=preset?p.sub:c.subtitle||c.level||'Personal plan';
  return '<article class="pc-card '+(preset?'starter-plan-card pc-official':'plan-library-card')+'" style="--glow:'+palette[preset?p.glow:c.glow||'mint']+'">'+
   '<img class="pc-photo" src="'+safe(preset?picture(p.photo):cover(p))+'" alt="" loading="lazy"><small class="pc-days">'+(p.days||28)+(p.days===1?' day':' days')+'</small>'+
   (preset?'':'<button class="pc-more" aria-label="Options for '+safe(p.name)+'" data-plan-manage="options:'+id+'">•••</button>')+
   (active?'<b class="plan-library-badge">Active</b>':'')+
   '<h3>'+(preset?safe(p.name).replace('EZPZ ','EZPZ<br>'):safe(p.name))+'</h3><p>'+safe(sub)+'</p><ul>'+stats.map((v,i)=>'<li>'+orb(i)+safe(v)+'</li>').join('')+'</ul>'+
   '<button type="button" class="pc-gold '+(preset?'':'plan-library-card-open')+'" data-plan-manage="'+(preset?'starter:'+kind:'open:'+id)+'">Preview plan <b>›</b></button></article>';
 }
 const plus='<b aria-hidden="true" class="pc-plus"></b>';
 function library(trigger){
  const plans=cleanSavedPlans(state.savedPlans),empty=!plans.length;
  const d=dialog('Plan library',plannerCompanion('Start with a ready-to-go plan or create your own.')+
   '<h3 class="pc-divider">Explore EZPZ plans</h3><div class="pc-grid">'+Object.entries(starters).map(([k,v])=>card(v,k)).join('')+'</div>'+
   '<h3 class="pc-divider">My plans</h3><div class="pc-grid">'+plans.map(p=>card(p)).join('')+
   '<button data-plan-manage="create" class="pc-create '+(empty?'pc-wide':'')+'">'+plus+'<span><strong>'+(empty?'Create your own plan':'Create a plan')+'</strong><small>Build a routine around your life</small></span></button></div>'+
   '<div class="pc-tools library156">'+action('import',glyph('import')+'Import plan')+action('export',glyph('export')+'Export plan')+action('save',glyph('save')+'Save to My Plans')+'</div>',trigger);
  d.classList.add('plan-library-dialog','pc-page');
  window.EzpzAppearance?.refresh();
 }
 function planOptions(id,b){
  const plan=cleanSavedPlans(state.savedPlans).find(p=>p.id===id);
  if(!plan)return;
  const active=id===state.activeSavedPlanId,config=planSettings(),length=active?config.days:plan.days;
  const index=1+Math.round((Date.parse(foodDate())-Date.parse(config.start))/86400000);
  const current=active&&index>0&&index<=length;
  const percentage=Math.round(100*Math.min(length,Math.max(0,index))/length);
  const info=current?'Day '+index+' of '+length:active&&index>length?'Plan ended':length+' days';
  const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
  const row=(key,title,path)=>action(key+':'+safe(id),icon(path)+'<span>'+title+'</span><b aria-hidden="true">›</b>');
  const d=dialog('Plan options','<section class="plan148-cover"><img alt="" src="'+safe(cover(plan))+'">'+
   (state.sleepSpace?.ghost===false?'':'<img alt="" class="plan148-p" src="./brand/progress-companion.webp">')+
   (active?'<small>ACTIVE PLAN</small>':'')+'<h3>'+safe(plan.name)+'</h3><strong>'+info+'</strong>'+
   (current?'<div><progress max="100" value="'+percentage+'" aria-label="Plan timeline"></progress> '+percentage+'%</div>':'')+'</section>'+
   row('edit','Edit plan','M4 16 16 4l4 4L8 20H4zM13 7l4 4')+
   '<div class="plan148-actions">'+row('cover','Change cover','M3 4h18v16H3zM4 18l6-6 3 3 3-4 5 5M8 8h1v1H8z')+
   row('rename','Rename plan','M3 18 8 5l5 13M5 14h6m9 4v-7m0 4a3 3 0 1 0 0 .1')+
   (active?row('clear','End active plan<small>Keep the saved copy in My Plans.</small>','M12 2v10M6 5a9 9 0 1 0 12 0'):'')+'</div>'+
   row('delete',active?'End and delete plan<small>Remove the schedule and saved copy.</small>':'Delete saved plan<small>Remove it from your library.</small>','M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7')+'<p class="note">Diary entries and workout history stay saved.</p>',b);
  d.classList.add('plan-library-dialog','plan148');
 }
 document.querySelector('.plan-gear')?.addEventListener('click',e=>settings(e.currentTarget));
 function settings(b){
  const active=cleanSavedPlans(state.savedPlans).find(p=>p.id===state.activeSavedPlanId);
  if(active)planOptions(active.id,b);
  else library(b);
 }
 function duplicate(id,b){
  const p=cleanSavedPlans(state.savedPlans).find(x=>x.id===id);
  if(!p)return;
  saveLibraryPlanDraft({...p,name:p.name.slice(0,75)+' copy'});
  library(screen.querySelector('.plan-library-open')||b);
 }
 function pcHeader(d){
  d.classList.add('pc-page');
  d.querySelector('.plan-dialog-heading').insertAdjacentHTML('afterbegin','<button type="button" aria-label="Back to library" data-plan-manage="library">‹</button>');
 }
 function starterPreview(kind,trigger){
  if(starters[kind])preview(starterPlanPackage(kind),trigger,kind);
 }
 function preview(p,trigger,kind=''){
  const preset=starters[kind],c=p.card||{},n=counts(p),performance=kind==='performance';
  const labels=preset?[preset.n+' workouts/wk',preset.food,'Steps goal','Better sleep','Daily Zone']:features(p).map((v,i)=>i===4&&c.zone===7?'Daily Zone':v);
  const lines=preset?[preset.n+(performance?' gym':' home')+' workouts per week','Meals tailored to your goals','A daily walking goal','Sleep and recovery guidance','Daily Zone check-ins']:
   [labels[0].replace('/wk',' per week'),p.nutritionTargets?'Meals planned for '+labels[1]:n.meals+' planned meals',labels[2],labels[3],features(p)[4]];
  const d=dialog('Plan preview','<div class="plan-preview-cover"><img src="'+safe(cover(p))+'" alt="">'+plannerCompanion(preset?(performance?'Let’s build strength together.':'Let’s build a routine together.'):'Let’s make '+(p.days===1?'today':'these '+p.days+' days')+' count!')+'</div>'+
   '<h3 class="plan-preview-name">'+safe(p.name)+'</h3><div class="pc-description">'+p.days+(p.days===1?' day':' days')+' · '+safe(preset?(performance?'Intermediate · Gym':'Beginner friendly'):c.level||'Personal plan')+(!preset&&c.subtitle?'<br>'+safe(c.subtitle):'')+'</div>'+
   row(labels)+'<h3 class="pc-included">What’s included?</h3><ul class="pc-list">'+lines.map(x=>'<li>'+safe(x)+'</li>').join('')+'</ul>'+
   (preset?'<div class="pc-award">'+glyph('trophy')+(performance?'Ideal for building strength in the gym.':'Ideal for beginners building a routine.')+'</div>':'')+
   '<button class="pc-explore">Explore '+(p.days===1?'day 1':'all '+p.days+' days')+' ›</button><button class="pc-gold pc-use">Use this plan <b>›</b></button>'+
   (preset?'<button data-starter-customize>Customize before starting</button>':'<div class="pc-tools">'+action('edit:'+p.id,glyph('edit')+'Edit plan')+action('export:'+p.id,glyph('export')+'Export plan')+'</div>'),screen.querySelector('.plan-library-open')||trigger);
  pcHeader(d);d.classList.add('pc-preview');
  const goals=target(),pack=preset?{...p,nutritionTargets:[goals.calories,goals.protein,goals.carbs,goals.fat]}:p;
  d.querySelector('.pc-explore').onclick=()=>explore(pack,kind,trigger);
  d.querySelector('.pc-use').onclick=()=>{importPreview(p,trigger,p.id);const modal=document.querySelector('#plan-manager-dialog');modal.querySelector('.plan-dialog-heading').insertAdjacentHTML('afterbegin','<button aria-label="Back to preview" type="button" data-plan-manage="'+(preset?'starter:'+kind:'open:'+p.id)+'">‹</button>')};
  if(preset)d.querySelector('[data-starter-customize]').onclick=()=>planEditorSettings(trigger,{...pack,name:p.name+' copy'});
  window.EzpzAppearance?.refresh();
 }
 function explore(p,kind,trigger){
  const d=dialog('Explore your plan','<div class="px-body"></div>',screen.querySelector('.plan-library-open')||trigger);
  d.classList.add('pc-page','px-explore');
  const body=d.querySelector('.px-body'),header=d.querySelector('.plan-dialog-heading');
  header.insertAdjacentHTML('afterbegin','<button type="button" data-px-back>‹</button>');
  const back=header.querySelector('[data-px-back]'),n=counts(p);
  let day=0,weekly=false,workout=null,scroll=0;
  const sessions=e=>[e.workout,...(e.extraWorkouts||[]).map(x=>x.workout)].map(id=>p.workouts.find(w=>w.id===id)).filter(Boolean);
  const photo=id=>p.photos?.[id]||personalPhoto(id);
  const media=(w,x)=>p.media?.[w.id+'|'+x.name];
  const still=(w,x)=>photo(media(w,x)?.photoId)||workoutExercisePhoto(x.name)||customExerciseGymPhoto;
  const workoutImage=w=>photo(w.photoId)||(w.exercises.length?still(w,w.exercises[0]):cover(p));
  const landscape=i=>'./home-images/'+['sleep-moon-lake.webp','plan-3.webp','zone-lotus-hero.jpg'][i%3];
  const img=src=>'<img alt="" src="'+safe(src)+'">';
  const count=(v,label)=>v+' '+label+(v===1?'':'s');
  const hero=(src,name,sub,ghost)=>'<div class="px-hero">'+img(src)+'<div><strong>'+safe(name)+'</strong><span class="plan-preview-counts">'+safe(sub)+'</span></div>'+(ghost&&state.sleepSpace?.ghost!==false?img('./brand/progress-companion.webp'):'')+'</div>';
  const summary=count(p.days,'day')+' · '+count(n.workouts,'workout')+' · '+count(n.meals,'meal');
  function detail(title,html){
   const modal=sheet(d,safe(title),html+'<button data-dismiss>Close</button>');
   modal.classList.add('px-detail');
   modal.querySelector('.pe-badge').remove();
   modal.querySelector('[data-dismiss]').onclick=()=>modal.close();
   modal.addEventListener('close',()=>modal.querySelector('video')?.pause());
  }
  function mealInfo(slot){
   const ref=p.entries[day].meals[slot],item=p.meals.find(x=>x.id===ref.id);
   const food=item.kind==='recipe'?recipes[item.index]:item.food;
   const src=food.photo||photo(food.photoId)||(item.index<6?'./meal-images/meal-'+item.index+'.jpg':item.kind==='recipe'?'./home-images/nutrition.jpg':customFoodImage(food));
   const label=planSlotLabel(slot,{[slot+'Label']:ref.label})+' · '+count(ref.portion,'serving');
   return {food,src,label,values:mealNutrition(p,ref)};
  }
  function dayView(entry,week){
   const list=sessions(entry),g=entry.goals||p.card||{},rule=p.card?.checkIns;
   const sleep=g.sleep||cleanSleepGoal(state.sleepGoal),steps=g.steps||cleanWellnessSettings(state.wellnessSettings).stepGoal;
   const guidance=kind?['Start at a comfortable pace.','Practice consistent technique.',kind==='performance'?'Increase weight only when ready.':'Add reps within the suggested range.','Review your progress and recovery.'][week]:'';
   const goals=[['Sleep',+(sleep/60).toFixed(2)+' h',3],['Steps',steps.toLocaleString('en-US'),2],['Zone',rule&&!rule.repeat&&week?'Off':g.zone&&g.zone!==7?g.zone+'/wk':g.zone===7?'Daily':'Check-in',4]];
   return '<div class="starter-day-content"><h4 class="px-sr">Day '+(day+1)+' · Week '+(week+1)+'</h4>'+
    editorNutrition(p,day,true)+
    list.map((w,i)=>'<button class="px-row" data-session="'+i+'">'+img(workoutImage(w))+'<span><strong>'+safe(w.title)+'</strong><small>'+count(w.exercises.length,'exercise')+'</small></span></button>').join('')+
    (!list.length?'<div class="px-rest">'+img(landscape(day))+'<b>'+(entry.workout==='rest'?'Rest day':'No workout planned')+'</b></div>':'')+
    planMealSlots(entry.meals).filter(slot=>entry.meals[slot]).map(slot=>{
     const {food,src,label}=mealInfo(slot);
     return coachTile(food.name,label,src,'data-px-meal="'+safe(slot)+'"');
    }).join('')+
    '<div class="px-goals">'+goals.map(([label,value,i])=>'<button data-px-goal="'+i+'">'+orb(i)+'<span>'+label+'<small>'+value+'</small></span></button>').join('')+'</div>'+
    (guidance?'<small class="px-tip">'+guidance+'</small>':'')+'</div>';
  }
  function weekView(week,entries){
   const lists=entries.map(sessions),total=lists.flat().length;
   let rest=0;
   const recovery=entries.filter((e,i)=>!lists[i].length&&e.workout==='rest').length;
   return '<h3>'+count(total,'workout')+' · '+count(recovery,'rest day')+'</h3>'+entries.map((entry,i)=>{
    const list=lists[i],idx=week*7+i;
    const label=list.length?list[0].title+(list.length>1?' +'+(list.length-1):''):entry.workout==='rest'?'Rest day':'No workout planned';
    return '<button class="px-week-row" data-week-day="'+idx+'">'+img(list.length?workoutImage(list[0]):landscape(rest++))+'<b>Day '+(idx+1)+'</b><span>'+safe(label)+'</span></button>';
   }).join('');
  }
  function show(){
   const week=Math.floor(day/7),start=week*7,entries=p.entries.slice(start,start+7);
   header.querySelector('h2').textContent='Explore your plan';
   back.setAttribute('aria-label','Back to preview');
   body.innerHTML=hero(cover(p),p.name,summary,true)+
    '<div class="px-mode"><button data-mode="day" aria-pressed="'+!weekly+'">Day</button><button data-mode="week" aria-pressed="'+weekly+'">Week</button></div>'+
    '<div class="px-weeks">'+Array.from({length:Math.ceil(p.days/7)},(_,i)=>'<button data-starter-week="'+i+'" aria-pressed="'+(i===week)+'">Week '+(i+1)+'</button>').join('')+'</div>'+
    (weekly?weekView(week,entries):'<div class="px-days">'+entries.map((_,i)=>'<button data-starter-day="'+(start+i)+'" aria-pressed="'+(day===start+i)+'">'+(start+i+1)+'</button>').join('')+'</div>'+dayView(p.entries[day],week))+
    '<button class="pc-gold" data-customize>Customize plan</button>';
   const active=body.querySelector('.px-weeks [aria-pressed=true]');
   active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.offsetLeft;
   d.scrollTop=0;
  }
  const dose=x=>x.sets+' × '+x.reps+' '+(x.unit||'reps')+(x.side?' per side':'');
  function workoutView(w){
   scroll=d.scrollTop;workout=w;
   header.querySelector('h2').textContent='Workout preview';back.setAttribute('aria-label','Back');
   const map=reviewedMuscleMap(w.exercises);
   const names=[...new Set(map.primary.map(k=>({frontDelts:'Shoulders',rearDelts:'Shoulders',back:'Back',biceps:'Arms',triceps:'Arms'})[k]||workoutAtlasRegions[k]?.[0]).filter(Boolean))];
   body.innerHTML=hero(workoutImage(w),w.title,'Day '+(day+1)+' · '+count(w.exercises.length,'exercise'))+
    (names.length?'<div class="px-map"><strong>'+safe(names.join(', '))+'</strong>'+workoutAnatomy(map)+'</div>':'')+
    w.exercises.map((x,i)=>{
     const demo=window.EzpzExerciseMedia?.get(x.name)?.videoUrl||cleanTrainerVideoUrl(media(w,x)?.videoUrl);
     return '<button class="px-row" data-demo="'+i+'">'+img(still(w,x))+'<span><strong>'+safe(x.name)+'</strong><small>'+safe(dose(x))+'</small></span><b aria-hidden="true">'+(demo?'<svg width="17" height="17" viewBox="0 0 18 18" fill="currentColor"><path d="M3 2L16 9 3 16Z"/></svg>':'›')+'</b></button>';
    }).join('')+'<button data-return>Back to day</button>';
   d.scrollTop=0;back.focus({preventScroll:true});
  }
  function previous(){
   if(!workout){preview(p,trigger,kind);return}
   const index=sessions(p.entries[day]).indexOf(workout);
   workout=null;show();d.scrollTop=scroll;
   body.querySelector('[data-session="'+index+'"]')?.focus({preventScroll:true});
  }
  back.onclick=previous;
  // Android Back returns one level. The header close button exits the explorer.
  d._discard=previous;
  header.querySelector('[data-plan-dialog-close]').onclick=e=>{e.stopPropagation();close()};
  body.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const a=b.dataset;
   if(a.return!==undefined){previous();return}
   if(a.customize!==undefined){planEditorSettings(trigger,kind?{...p,name:p.name+' copy'}:p,day);return}
   if(a.session!==undefined){workoutView(sessions(p.entries[day])[+a.session]);return}
   if(a.demo!==undefined){
    const x=workout.exercises[+a.demo],guide=window.EzpzExerciseMedia?.get(x.name);
    const link=cleanTrainerVideoUrl(media(workout,x)?.videoUrl)||guide?.localVideoUrl||guide?.videoUrl;
    const movie=link&&link===guide?.localVideoUrl;
    detail(x.name,(movie?'<video autoplay muted controls playsinline loop poster="'+safe(still(workout,x))+'" src="'+safe(link)+'"></video>':img(still(workout,x)))+
     '<p>'+safe(dose(x))+(x.rest?' · Rest '+x.rest+' sec':'')+'</p>'+exerciseMuscleDetails([x])+
     (link&&!movie?'<a href="'+safe(link)+'" target="_blank" rel="noopener noreferrer">Watch demo</a>':''));
    return;
   }
   if(a.pxMeal!==undefined){
    const {food,src,label,values}=mealInfo(a.pxMeal);
    detail(food.name,img(src)+'<p>'+safe(label)+'</p><p>'+macroValues(values)+'</p><small>Calories · Protein · Carbs · Fat</small>');return;
   }
   if(a.pxGoal){
    const g=p.entries[day].goals||p.card||{},rule=p.card?.checkIns;
    const [key,label]=goalTypes.find(x=>x[3]===+a.pxGoal);
    const info=key==='zone'&&rule?zoneLabel(rule)+(rule.repeat?' · Weekly':' · First week only'):goalText(key,g[key]||(key==='steps'?cleanWellnessSettings(state.wellnessSettings).stepGoal:key==='sleep'?cleanSleepGoal(state.sleepGoal):0));
    detail(label,orb(+a.pxGoal)+'<p>'+safe(info)+(key==='sleep'&&g.bedtime?' · Bedtime '+safe(g.bedtime):'')+'</p>');return;
   }
   if(a.mode)weekly=a.mode==='week';
   else if(a.starterWeek!==undefined)day=Number(a.starterWeek)*7;
   else if(a.weekDay!==undefined||a.starterDay!==undefined){day=Number(a.weekDay??a.starterDay);weekly=false}
   else return;
   show();
  };
  show();
 }
 function planEditorSettings(trigger,saved,initialDay=0){
  const c=saved?.card||{gallery:2,glow:'violet',level:'Intermediate'},days=saved?.days||28;
  let index=c.gallery,photo=saved?.coverPhotoId||'',glow=c.glow;
  const number=(name,label,value,max,min=0)=>'<label>'+label+'<input type="number" step="any" name="'+name+'" min="'+min+'" max="'+max+'" value="'+(value??'')+'"></label>';
  const d=dialog(saved?.id?'Edit plan':'Create a plan',(saved?'':action('new','Start a new blank schedule'))+'<form class="pc-design">'+
   '<div data-photo-kind="plan-draft" class="personal-photo-controls pc-upload"><div class="pc-cover"><img alt=""><strong></strong><button type="button" aria-label="Change cover">'+glyph('camera')+'</button></div>'+
   '<input hidden type="file" accept="image/*" data-personal-photo-input><div class="pc-tools"><button type="button" data-upload>'+glyph('export')+'Upload photo</button><button type="button" data-gallery>'+glyph('gallery')+'EZPZ gallery</button></div><p role="status" class="personal-photo-status"></p></div>'+
   '<div class="pc-gallery">'+[2,0,1,3].map(i=>'<button type="button" data-picture="'+i+'"><img src="'+picture(i)+'" alt="'+gallery[i]+'"></button>').join('')+'</div>'+
   '<label>Plan name<input id="library-draft-name" name="name" required maxlength="80" placeholder="e.g. Summer Cut" value="'+safe(saved?.name||'')+'"></label>'+
   '<label>Subtitle<input name="subtitle" maxlength="64" placeholder="e.g. Strength &amp; conditioning" value="'+safe(c.subtitle||'')+'"></label>'+
   '<div class="pc-pair"><label>Duration<select id="library-draft-days" name="days">'+Array.from({length:93},(_,i)=>'<option value="'+(i+1)+'" '+(i+1===days?'selected':'')+'>'+(i+1)+(i?' days':' day')+'</option>').join('')+'</select></label><label>Difficulty<select name="level">'+['Beginner','Intermediate','Advanced','Custom'].map(l=>'<option '+(l===c.level?'selected':'')+'>'+l+'</option>').join('')+'</select></label></div>'+
   '<strong>Card glow</strong><div class="pc-colors">'+Object.entries(palette).map(([k,v])=>'<button type="button" aria-label="'+k+'" data-glow="'+k+'" style="--glow:'+v+'"></button>').join('')+'</div>'+
   '<details class="pc-goals"><summary>'+row(['','','','',''])+'Icons update from your plan <span>⌄</span></summary><p>Optional plan goals are included when sharing. Personal tracker data stays private.</p><div class="pc-pair">'+
   number('steps','Daily steps',c.steps||'',200000)+number('sleep','Sleep hours',c.sleep?c.sleep/60:'',24,1)+number('zone','Check-ins / week',c.zone||'',7)+'</div></details>'+
   '<button class="pc-gold" type="submit">'+(saved?.id?'Edit days':'Continue to days')+' <b>›</b></button></form>',trigger);
  pcHeader(d);d.classList.add('pc-editor');themedOptions(d);
  const form=d.querySelector('form'),field=form.elements.namedItem('name');
  function paint(){
   form.querySelector('.pc-cover img').src=personalPhoto(photo)||picture(index);
   form.querySelector('.pc-cover strong').textContent=field.value;
   form.style.setProperty('--glow',palette[glow]);
   form.querySelectorAll('[data-picture]').forEach(b=>b.setAttribute('aria-pressed',String(!photo&&+b.dataset.picture===index)));
   form.querySelectorAll('[data-glow]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.glow===glow)));
  }
  field.oninput=()=>form.querySelector('.pc-cover strong').textContent=field.value;
  const choose=id=>{if(photo&&photo!==saved?.coverPhotoId)delete pendingPersonalPhotos[photo];photo=id;paint()};
  form.querySelector('.pc-upload').addEventListener('plan-cover-chosen',e=>choose(e.detail));
  form.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.matches('[data-upload],.pc-cover button'))form.querySelector('input[type=file]').click();
   if(b.hasAttribute('data-gallery'))form.querySelector('.pc-gallery').classList.toggle('expanded');
   if(b.dataset.picture){index=+b.dataset.picture;choose('');form.querySelector('.pc-gallery').classList.remove('expanded')}
   if(b.dataset.glow){glow=b.dataset.glow;paint()}
  };
  paint();
  form.onsubmit=async e=>{
   e.preventDefault();
   const data=new FormData(form),name=data.get('name').trim(),days=+data.get('days');
   if(!name){status(d,'Enter a plan name.');return}
   if(saved?.entries.slice(days).some(entry=>entry.goals||entry.workout||entry.extraWorkouts?.length||Object.keys(entry.meals).length)&&!await askDiscard(d,'Remove later days','Entries after Day '+days+' will be removed from this draft.'))return;
   const pack=saved?validatePlanPackage(saved):{format:'ezpz-plan',entries:[],workouts:[],meals:[],media:{},backgrounds:{}};
   if(!['zone','steps'].every(k=>Number.isInteger(+data.get(k)))){status(d,'Use whole numbers for steps and check-ins.');return}
   pack.card=cleanPlanCard({...c,followEat:!saved?.id||c.followEat,gallery:index,glow,level:data.get('level'),subtitle:data.get('subtitle'),steps:+data.get('steps'),sleep:Math.round(+data.get('sleep')*60),zone:+data.get('zone')});
   if(pack.card.checkIns&&pack.card.zone!==c.zone)delete pack.card.checkIns;
   if(photo)pack.coverPhotoId=photo;else delete pack.coverPhotoId;
   Object.assign(pack,{version:2,name,days,entries:Array.from({length:days},(_,i)=>pack.entries[i]||{meals:{}})});
   editPlanDays(pack,saved?.id,trigger,initialDay);
  };
  window.EzpzAppearance?.refresh();
 }
 function sheet(parent,title,html){
  const modal=document.createElement('dialog');
  modal.className='pe-sheet';
  modal.setAttribute('aria-label',title);
  const badge=title.startsWith('Discard')||title.startsWith('Remove')?'<svg viewBox="0 0 24 24" stroke="white" stroke-width="2" fill="none"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>':glyph(title==='Preview changes'?'food':'workout');
  modal.innerHTML='<div class="pe-badge">'+badge+'</div><h3>'+safe(title)+'</h3>'+html;
  parent.append(modal);
  modal.addEventListener('close',()=>modal.remove(),{once:true});
  modal.showModal();
  return modal;
 }
 function askDiscard(d,action,message){
  return new Promise(resolve=>{
   const m=sheet(d,action+'?', '<p>'+safe(message)+'</p><form method="dialog"><button class="pe-gold" value="stay" autofocus>Keep editing</button><button class="pe-red" value="discard">'+safe(action)+'</button></form>');
   m.onclose=()=>resolve(m.returnValue==='discard');
  });
 }
 // Keep select semantics for form submission. Android never chooses the list palette.
 function themedOptions(parent){
  for(const select of parent.querySelectorAll('select:not([multiple])')){
   select.hidden=true;
   const b=document.createElement('button');
   b.type='button';b.className='pe-select';
   const title=select.labels?.[0]?.firstChild?.textContent?.trim()||'Choose an option';
   function refresh(){b.textContent=select.selectedOptions[0]?.textContent+'  ⌄';b.setAttribute('aria-label',title+' · '+b.textContent)}
   select.after(b);refresh();select.addEventListener('change',refresh);
   b.onclick=()=>{
    const m=sheet(parent,title,'<div class="pe-list">'+Array.from(select.options,(o,i)=>'<button data-choice="'+i+'" aria-pressed="'+o.selected+'">'+safe(o.textContent)+'</button>').join('')+'</div><button data-cancel>Cancel</button>');
    m.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'});
    m.onclick=e=>{
     const option=e.target.closest('[data-choice]');
     if(option){select.selectedIndex=+option.dataset.choice;select.dispatchEvent(new Event('change',{bubbles:true}));m.close()}
     if(e.target.closest('[data-cancel]'))m.close();
    };
   };
  }
 }
 function editorNutrition(pack,day,previewOnly=false){
  const totals=[0,0,0,0];
  for(const meal of Object.values(pack.entries[day].meals))mealNutrition(pack,meal).forEach((v,i)=>totals[i]+=v);
  const goal=planTargetValues(pack,day)||eatPlanTargets();
  return '<section class="coach-nutrition pe-total">'+(previewOnly?'':'<button data-targets type="button">✎ Edit targets</button>')+'<strong>'+Math.round(totals[0]).toLocaleString('en-US')+' kcal planned</strong>'+(goal[0]?'<small>Daily target · '+goal[0].toLocaleString('en-US')+' kcal</small>':'')+
   '<div>'+['Protein','Carbs','Fat'].map((label,i)=>'<span>'+label+'<b>'+Math.round(totals[i+1])+(goal[i+1]?' / '+goal[i+1]:'')+' g</b>'+(goal[i+1]?'<progress max="'+goal[i+1]+'" value="'+totals[i+1]+'"></progress>':'')+'</span>').join('')+'</div></section>';
 }
 const goalTypes=[['sleep','Sleep','sleep-moon-lake.webp',3],['steps','Steps','plan-3.webp',2],['zone','Zone','zone-lotus-hero.jpg',4]];
 function zoneLabel(rule){return (rule.days.length===7?'Daily':rule.days.map(n=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][n]).join(' · '))+(rule.time?' · '+rule.time:'')}
 function goalText(k,v){
  if(!v)return {sleep:'Sleep routine',steps:'Daily steps goal',zone:'Zone check-in'}[k];
  return k==='sleep'?+(v/60).toFixed(2)+' hours':k==='steps'?v.toLocaleString('en-US')+' steps':v===7?'Daily check-in':v+' check-ins/week';
 }
 function goalCards(pack,day){
  const goals=pack.entries[day].goals||pack.card;
  return '<section class="pe-goals"><h3>Daily goals</h3>'+goalTypes.map(([k,label,file,i])=>'<button data-goal="'+k+'" style="background-image:linear-gradient(90deg,#001910eb,transparent),url(./home-images/'+file+')">'+orb(i)+'<span>'+label+'<small>'+(k==='zone'&&pack.card.checkIns?zoneLabel(pack.card.checkIns):goalText(k,goals?.[k]||(k==='sleep'?cleanSleepGoal(state.sleepGoal):k==='steps'?cleanWellnessSettings(state.wellnessSettings).stepGoal:7)))+'</small></span>'+glyph('edit')+'</button>').join('')+'</section>';
 }
 function goalPage(parent,title,label,file,icon,contents){
  const m=document.createElement('dialog');
  m.className='pe-page goal-page';
  m.setAttribute('aria-label',title);
  m.innerHTML='<div class="plan-dialog-heading"><button aria-label="Back" data-close>‹</button><h2>'+safe(title)+'</h2><button aria-label="Close" data-close>×</button></div><div class="goal-banner" style="background-image:linear-gradient(transparent,#00241bbd),url(./home-images/'+file+')">'+orb(icon)+safe(label)+'</div><form>'+contents+'<p role="status"></p></form>';
  parent.append(m);m.onclose=()=>m.remove();
  m.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>m.close());
  m.showModal();return m;
 }
 function scopeButtons(pack,day){
  return '<div class="goal-scope"><label><input type="radio" name="range" value="day" checked><span>Day '+(day+1)+'</span></label><label><input type="radio" name="range" value="all"><span>All '+pack.days+' days</span></label></div>';
 }
 function goalButton(label){return '<button class="pe-gold" type="submit">'+label+'</button>'}
 function clockFields(name,value){
  const [hour,min]=value.split(':').map(Number);
  return '<div class="goal-clock"><input aria-label="Hour" type="number" name="'+name+'Hour" min="1" max="12" required value="'+(hour%12||12)+'"><b>:</b><input aria-label="Minutes" type="number" name="'+name+'Min" min="0" max="59" required value="'+String(min).padStart(2,'0')+'"><button type="button" data-meridian>'+ (hour<12?'AM':'PM')+'</button></div>';
 }
 function editGoals(pack,day,key,parent,done){
  const [k,label,file,icon]=goalTypes.find(([k])=>k===key),entry=pack.entries[day];
  const g=entry.goals||pack.card||{},rule=pack.card?.checkIns,zone=k==='zone',sleep=k==='sleep';
  const title=zone?'Zone check-in':label+' goal';
  let value=sleep?(g.sleep||cleanSleepGoal(state.sleepGoal)):(g.steps||cleanWellnessSettings(state.wellnessSettings).stepGoal);
  const days=rule?.days||[1,2,3,4,5,6,0].slice(0,g.zone||7);
  const clock=sleep?g.bedtime||'22:30':rule?.time||'20:00';
  const m=goalPage(parent,title,title,file,icon,zone?
   '<h3>Check-in days</h3><div class="goal-week">'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map((day,i)=>'<button type="button" data-weekday="'+((i+1)%7)+'" aria-label="'+day+'" aria-pressed="'+days.includes((i+1)%7)+'">'+day[0]+'</button>').join('')+'</div><label class="goal-switch">Reminder<input type="checkbox" name="alert" '+(rule?.time?'checked':'')+'></label>'+clockFields('at',clock)+'<label class="goal-switch">Repeat weekly<input type="checkbox" name="weekly" '+(rule?.repeat===false?'':'checked')+'></label><small>Turn on notifications when you activate this plan. Without repeat, only the first week is used.</small>'+goalButton('Save check-in'):
   (sleep?'<div class="goal-count"><button type="button" data-inc="-15">−</button><output></output><button type="button" data-inc="15">+</button></div><h3>Bedtime</h3>'+clockFields('at',clock):
   '<div class="goal-steps"><input type="number" name="steps" min="1" max="200000" required value="'+value+'"> steps</div><input type="range" aria-label="Step goal" min="0" max="'+Math.max(20000,value)+'" step="100" value="'+value+'"><div class="goal-presets">'+[5000,8000,10000,12000].map(v=>'<button type="button" data-count="'+v+'">'+v.toLocaleString('en-US')+'</button>').join('')+'</div>')+scopeButtons(pack,day)+goalButton(sleep?'Save sleep goal':'Save step goal'));
  const form=m.querySelector('form'),f=form.elements;
  function paint(){
   if(sleep)form.querySelector('output').textContent=Math.floor(value/60)+' h '+String(value%60).padStart(2,'0')+' min';
   else if(zone){
    form.querySelector('.goal-clock').hidden=!f.alert.checked;
    form.querySelectorAll('.goal-clock input').forEach(x=>x.disabled=!f.alert.checked);
   }else{
    const slider=form.querySelector('[type=range]');slider.max=Math.max(20000,Number(f.steps.value)||0);slider.value=f.steps.value;
    form.querySelectorAll('[data-count]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.count===f.steps.value));
   }
  }
  paint();
  form.oninput=e=>{if(e.target.type==='range')f.steps.value=Math.max(1,+e.target.value);paint()};
  form.onclick=e=>{
   const b=e.target.closest('button[type=button]');if(!b)return;
   if(b.dataset.inc)value=cleanSleepGoal(Math.max(60,Math.min(1440,value+Number(b.dataset.inc))));
   if(b.dataset.count)f.steps.value=b.dataset.count;
   if(b.hasAttribute('data-weekday'))b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
   if(b.hasAttribute('data-meridian'))b.textContent=b.textContent==='AM'?'PM':'AM';
   paint();
  };
  form.onsubmit=e=>{
   e.preventDefault();
   const time=()=>String((Number(f.atHour.value)%12)+(form.querySelector('[data-meridian]').textContent==='PM'?12:0)).padStart(2,'0')+':'+String(Number(f.atMin.value)).padStart(2,'0');
   let patch;
   if(zone){
    const days=Array.from(form.querySelectorAll('[data-weekday][aria-pressed=true]'),b=>+b.dataset.weekday);
    if(!days.length){form.querySelector('[role=status]').textContent='Choose a check-in day.';return}
    patch={zone:days.length,checkIns:{days,repeat:f.weekly.checked,time:f.alert.checked?time():''}};
   }else patch=sleep?{sleep:value,bedtime:time()}:{steps:Number(f.steps.value)};
   if(zone||f.range.value==='all'){
    pack.card=cleanPlanCard({...pack.card,...patch});
    for(const item of pack.entries)if(item.goals)item.goals=planDayGoals({...item.goals,...patch});
   }else entry.goals=planDayGoals({...g,...patch,...(!entry.goals?{followEat:false}:{})});
   m.close();done();
  };
 }
 function portionPreview(pack,entry,targets,adjust){
  const meals=Object.values(entry.meals),portions=meals.map(m=>m.portion);
  const macros=meals.map(m=>mealNutrition(pack,{...m,portion:1}));
  const sums=()=>targets.map((_,j)=>macros.reduce((n,v,i)=>n+v[j]*portions[i],0));
  const before=sums(),slots=Object.keys(entry.meals);
  if(adjust)portions.splice(0,meals.length,...fit151(meals.map((m,i)=>({group:group151(slots[i]),portion:m.portion,locked:m.locked,values:macros[i]})),targets,entry.split151));
  const changes=[];
  meals.forEach((meal,i)=>{
   if(portions[i]===meal.portion)return;
   const def=pack.meals.find(x=>x.id===meal.id);
   changes.push(safe(def.kind==='recipe'?recipes[def.index].name:def.food.name)+' · '+meal.portion+' → '+portions[i]);
  });
  return {before,after:sums(),changes,apply:()=>meals.forEach((meal,i)=>meal.portion=portions[i])};
 }
 function editTargets(pack,day,parent,done){
  const entry=pack.entries[day],personal=eatPlanTargets(),current=planTargetValues(pack,day)||personal;
  const linked=entry.goals?.followEat||(!entry.goals?.targets&&(pack.card?.followEat||!pack.nutritionTargets));
  const m=goalPage(parent,'Nutrition targets','Eat · Nutrition targets','nutrition.jpg',1,
   '<label class="goal-switch"><input type="radio" name="source" value="eat" '+(linked?'checked':'')+'>Use my personal goals</label><label class="goal-switch"><input type="radio" name="source" value="plan" '+(!linked?'checked':'')+'>Customize for this plan</label>'+
   '<div class="goal-count"><button type="button" data-kcal="-50">−</button><input name="kcal" aria-label="Calories" type="number" min="1000" max="10000" step="any" required> kcal<button type="button" data-kcal="50">+</button></div>'+
   '<div class="goal-macros">'+['Protein','Carbs','Fat'].map((l,i)=>'<label>'+l+' (g)<input type="number" required name="g'+i+'" min="0" step="any" max="'+[600,1500,500][i]+'"></label>').join('')+'</div>'+
   '<label class="goal-switch">Adjust meal portions<input type="checkbox" name="adjust" checked></label>'+scopeButtons(pack,day)+goalButton('Preview changes'));
  const form=m.querySelector('form'),f=form.elements,fields=[f.kcal,f.g0,f.g1,f.g2],read=()=>fields.map(x=>Number(x.value));
  let manual=current.slice();
  if(linked)manual[2]=Math.max(0,(manual[0]-manual[1]*4-manual[3]*9)/4);
  function refresh(){
   const eat=f.source.value==='eat';
   fields.forEach((x,i)=>{x.value=(eat?personal:manual)[i];x.disabled=eat});
   form.querySelectorAll('[data-kcal]').forEach(b=>b.disabled=eat);
  }
  refresh();
  function calories(){
   const next=Number(f.kcal.value);
   const c=(next-4*Number(f.g0.value)-9*Number(f.g2.value))/4;
   if(c>=0)f.g1.value=+c.toFixed(2);
   manual=read();
  }
  form.oninput=e=>{
   if(e.target.name==='source')refresh();
   else if(e.target===f.kcal)calories();
   else if(fields.includes(e.target)){f.kcal.value=macroCalories(...read().slice(1));manual=read()}
  };
  form.onclick=e=>{if(e.target.dataset.kcal){f.kcal.value=Math.min(10000,Math.max(1000,Number(f.kcal.value)+Number(e.target.dataset.kcal)));calories()}};
  form.onsubmit=e=>{
   e.preventDefault();
   const eat=f.source.value==='eat',targets=eat?personal:read(),all=f.range.value==='all';
   const [calories,protein,carbs,fat]=targets;
   if(!eat&&!cleanNutritionTargets({calories,protein,carbs,fat,source:'manual'})){
    form.querySelector('[role=status]').textContent='Check your macros. Calories must match protein, carbs and fat.';return;
   }
   const changes=pack.entries.flatMap((item,i)=>all||i===day?[{day:i+1,...portionPreview(pack,item,targets,f.adjust.checked)}]:[]);
   const review=sheet(m,'Preview changes','<p>Daily target · '+macroValues(targets)+'</p><div class="pe-list">'+changes.map(c=>'<section><strong>Day '+c.day+' · '+Math.round(c.before[0])+' → '+Math.round(c.after[0])+' kcal</strong><p>'+ (c.changes.join('<br>')||'No portion changes')+'</p></section>').join('')+'</div><button class="pe-gold">Apply changes</button><button data-back>Back</button>');
   review.querySelector('[data-back]').onclick=()=>review.close();
   review.querySelector('.pe-gold').onclick=()=>{
    if(all){
     if(eat)delete pack.nutritionTargets;else pack.nutritionTargets=targets;
     pack.card=cleanPlanCard({...pack.card,followEat:eat});
     pack.entries.forEach(item=>{if(item.goals){delete item.goals.followEat;delete item.goals.targets}});
    }else{
     const goals=planDayGoals(entry.goals||pack.card||{});
     delete goals.targets;delete goals.followEat;
     if(eat)goals.followEat=true;else goals.targets=targets;
     entry.goals=goals;
    }
    changes.forEach(c=>c.apply());review.close();m.close();done();
   };
  };
 }
 function editPlanDays(pack,id,trigger,initialDay=0,resume=null){
  let day=Math.min(initialDay,pack.days-1),owner=state;
  const {addWorkout,addMeal}=planPackageCatalog(pack);
  const d=dialog('Edit plan','<div class="pe-hero"><img src="'+safe(cover(pack))+'" alt=""><div><strong>'+safe(pack.name)+'</strong><span>'+safe(pack.card?.subtitle||'')+'</span></div>'+(state.sleepSpace?.ghost===false?'':'<img src="./brand/progress-companion.webp" alt="">')+'</div><nav data-draft-day></nav><div data-draft-content></div><button class="pe-gold" data-draft-save>Save to library</button><button data-plan-dialog-close>Discard changes</button>',trigger);
  d.classList.add('plan-draft-dialog','pe-page');
  const live=trigger?.hasAttribute('data-live-plan'),start=state.plannerStart;
  if(live)d.querySelector('[data-draft-save]').textContent='Apply to active plan';
  d.style.setProperty('--edge',palette[pack.card?.glow]||palette.mint);
  d._discard=async()=>{
   if(!await askDiscard(d,'Discard changes',live?'Your active plan will stay as it is.':'Your saved plan will stay as it is.'))return;
   if(live)close();else library(document.querySelector('[data-plan-manage=library]')||trigger);
  };
  const daySelect=d.querySelector('[data-draft-day]'),content=d.querySelector('[data-draft-content]');
  const savedWorkouts=readySavedWorkouts().map(w=>[w.id,workoutTitle(w),w.equipment]);

  const portionControl=(value,slot='')=>'<div class="plan-portion" role="group" aria-label="Portions" data-portion-slot="'+safe(slot)+'"><button type="button" data-portion-step="-0.5" aria-label="Decrease portions" '+(value<=.5?'disabled':'')+'>−</button><output aria-live="polite">'+value+'</output><button type="button" data-portion-step="0.5" aria-label="Increase portions" '+(value>=3?'disabled':'')+'>+</button></div>';
  function changePortion(button,current){
   const control=button.closest('.plan-portion'),output=control.querySelector('output');
   const value=Math.min(3,Math.max(.5,(current??Number(output.value))+Number(button.dataset.portionStep)));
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
   const week=Math.floor(day/7);
   const dayButton=(i,label,on)=>'<button data-jump="'+i+'" aria-pressed="'+on+'">'+label+'</button>';
   daySelect.innerHTML='<div class="pe-weeks">'+Array.from({length:Math.ceil(pack.days/7)},(_,i)=>dayButton(i*7,'Week '+(i+1),week===i)).join('')+'</div><div class="pe-days">'+Array.from({length:Math.min(7,pack.days-week*7)},(_,i)=>dayButton(week*7+i,week*7+i+1,day%7===i)).join('')+'</div><strong>Day '+(day+1)+' of '+pack.days+'</strong>';
   const active=daySelect.querySelector('[aria-pressed=true]');
   active.parentNode.scrollLeft=active.offsetLeft-active.parentNode.offsetLeft;
   const workouts=[...(entry.workout?[['main',entry.workout,'']]:[]),...extras.map(x=>[x.slot,x.workout,x.label])];
   content.innerHTML=editorNutrition(pack,day)+goalCards(pack,day)+'<section class="plan-draft-section"><h3>Workouts</h3>'+workouts.map(([slot,wid,label])=>{
    const workout=pack.workouts.find(w=>w.id===wid);
    const visual=workoutVisual(workout,true);
    const background=workout&&(photo(workout.photoId)||workoutExercisePhoto(workout.exercises[0].name)||cover(pack));
    if(background&&/^(data:image\/jpeg;base64,|\.\/|[a-z]+-images\/)[a-zA-Z0-9_./+=-]+$/.test(background))visual.cover='<span class="pe-photo" style="background-image:linear-gradient(transparent 12%,#001e19db 75%,#001e19),url('+safe(background)+')"></span>';
    return '<div class="plan-draft-item pe-workout">'+visual.cover+'<div><strong>'+safe(workout?.title||'Recovery day')+'</strong>'+
     (label?'<small>'+safe(label)+'</small>':'')+(workout?'<small>'+workout.exercises.length+' exercises</small>':'')+'</div><div class="plan-draft-item-actions">'+
     (wid!=='rest'?'<button type="button" data-draft-exercise="'+safe(slot)+'">Edit exercises</button>':'')+'<button data-change-workout="'+safe(slot)+'">Change workout ⇄</button>'+remove('workout',slot)+'</div></div>';
   }).join('')+
    (extras.length>=10?'':'<button type="button" data-draft-add="workout">+ Add workout</button>')+
    '</section><section class="plan-draft-section"><h3>Meals</h3>'+planMealSlots(entry.meals).filter(slot=>entry.meals[slot]).map(slot=>{
     const meal=entry.meals[slot],definition=pack.meals.find(item=>item.id===meal.id);
     const recipe=definition.kind==='recipe'?recipes[definition.index]:null;
     const src=recipe?(recipe.photo||(definition.index<6?'./meal-images/meal-'+definition.index+'.jpg':'')):photo(definition.food.photoId)||customFoodImage(definition.food);
     return '<div class="plan-draft-item"><span class="plan-item-photo">'+image(src,'food')+'</span><div><strong>'+safe((recipe||definition.food).name)+'</strong><small>'+
      safe(planSlotLabel(slot,{[slot+'Label']:meal.label}))+'</small>'+portionControl(meal.portion,slot)+'<button data-change-meal="'+safe(slot)+'">Change ›</button></div>'+remove('meal',slot)+'</div>';
    }).join('')+
    (Object.keys(entry.meals).length>=23?'':'<button type="button" data-draft-add="meal">+ Add meal</button>')+'</section>';
  }
  function pickMeal(opener,replaceSlot,created){
   const picker=document.createElement('dialog');
   picker.className='plan-draft-picker mp-page';
   picker.setAttribute('aria-labelledby','mp-title');
   picker.innerHTML='<div class="plan-dialog-heading"><button data-mp-back aria-label="Back">‹</button><h2 id="mp-title"></h2><button data-picker-close aria-label="Close picker">×</button></div><div class="mp-body"></div><p role="status"></p>';
   d.append(picker);
   const body=picker.querySelector('.mp-body'),message=picker.querySelector('[role=status]');
   const entry=pack.entries[day],categories=window.EZPZCookbook.categories();
   const slots=['breakfast','lunch','dinner','extra'];
   const slotName=s=>s==='extra'?'Extra meal':planSlotLabel(s);
   const recipeItem=i=>({ref:i,name:recipes[i].name,src:recipes[i].photo||(i<6?'./meal-images/meal-'+i+'.jpg':'./home-images/nutrition.jpg')});
   const custom=f=>({ref:f.id,name:f.name,src:customFoodImage(f)});
   const standalone=f=>({food:f,name:f.name,src:customFoodImage(f)});
   const saved=availableCustomFoods(),sections=cleanCookbookRecipeSections(state.cookbookRecipeSections);
   const books=cleanFavouriteRecipes(state.cookbookRecipes);
   const favorites=quickMealEntries('favourites').map(x=>x.kind==='recipe'?recipeItem(x.recipeIndex):x.kind==='saved'?custom(x):standalone(x));
   const extra=cleanFavoriteFoods(state.cookbookFoods).map(standalone);
   const training=e=>!!(e.workout&&e.workout!=='rest'||e.extraWorkouts?.length);
   const scopes=['This day only','Selected days','Every training day','Every rest day','Every day'];
   const targets=(mode,set)=>pack.entries.flatMap((e,i)=>[day===i,set.has(i),training(e),e.workout==='rest'&&!training(e),true][mode]?[i]:[]);
   const old=entry.meals[replaceSlot];
   let source=0,category=null,query='',items=[],selected,view='browse';
   let slot=replaceSlot||slots.find(s=>!entry.meals[s]),portion=old?.portion||1;
   let scope=0,days=new Set([day]),pending=0,picks;
   const heading=t=>{picker.querySelector('h2').textContent=t;message.textContent='';picker.scrollTop=0};
   function browse(){
    view='browse';
    heading((replaceSlot?'Change':'Add')+' meal · Day '+(day+1));
    body.innerHTML='<div class="mp-cover">'+image(cover(pack),'food')+'<strong>'+safe(pack.name)+'</strong>'+(state.sleepSpace?.ghost===false?'':'<img src="./brand/progress-companion.webp" alt="">')+'</div>'+
     '<div class="mp-tabs">'+['My Cookbook','Favorites','EZPZ recipes'].map((s,i)=>'<button data-book="'+i+'" aria-pressed="'+(source===i)+'">'+s+'</button>').join('')+'</div>'+
     '<input type="search" aria-label="Search meals" placeholder="Search meals" data-picker-search>'+
     '<div data-picker-results></div><div class="mp-actions">'+(source===0&&category===null?'<button data-category="">Other saved meals ›</button>':'')+'<button class="mp-primary" data-create-meal>＋ Create a meal</button></div>';
    const search=body.querySelector('input');
    search.value=query;search.oninput=()=>{query=search.value;results()};results();
   }
   function results(){
    const el=body.querySelector('[data-picker-results]'),q=query.trim().toLowerCase();
    if(!source&&category===null&&!q){
     el.innerHTML='<div class="mp-books">'+categories.map(c=>'<button data-category="'+safe(c.id)+'">'+image(c.src,'food')+'<strong>'+safe(c.name)+'</strong></button>').join('')+'</div>';return;
    }
    const belongs=ids=>category===null||(category?ids.includes(category):!categories.some(c=>ids.includes(c.id)));
    const list=source===2?recipes.map((_,i)=>recipeItem(i)):source===1?favorites:[
     ...saved.filter(f=>belongs(f.inCookbook===false?[]:[f.cookbookCategory])).map(custom),
     ...books.filter(i=>belongs(cookbookRecipeCategories(i,sections))).map(recipeItem),
     ...(!category?extra:[])
    ];
    items=list.filter(x=>x.name.toLowerCase().includes(q));
    const label=categories.find(c=>c.id===category)?.name||'Other saved meals';
    el.innerHTML=(category!==null?'<button data-shelves>‹ '+safe(label)+'</button>':'')+
     items.map((x,i)=>'<button class="mp-result" data-picker-item="'+safe(x.ref??('food-'+i))+'" data-choice-index="'+i+'">'+image(x.src,'food')+'<span>'+safe(x.name)+'</span></button>').join('');
    if(!items.length)el.innerHTML='<p>'+(category!==null?safe(label)+' · ':'')+(q?'No matches.':'No meals here yet.')+'</p><button data-book="2">Browse EZPZ recipes</button>';
   }
   function values(){return selected.food?selected.food.macros.map(x=>x*portion):plannedMealNutrition(selected.ref,portion)}
   const summary=()=>'<div class="mp-summary">'+image(selected.src,'food')+'<strong>'+safe(selected.name)+'</strong></div>';
   function totals(){
    const [kcal,...grams]=values();
    const unit=selected.food?.basis;
    body.querySelector('output').textContent=unit?portion*100+' '+unit:portion+(portion===1?' serving':' servings');
    body.querySelector('.mp-totals').innerHTML='<strong>'+Math.round(kcal)+' kcal</strong><div>'+['Protein','Carbs','Fat'].map((l,i)=>'<span>'+l+'<b>'+Math.round(grams[i]*10)/10+' g</b></span>').join('')+'</div>';
   }
   function review(){
    view='review';heading(validExtraSlot(slot)?old.label:slotName(slot));
    const dates=targets(scope,days),label=scope===0?'Day '+(day+1):dates.length+' days';
    const star=favorites.some(f=>selected.food?f.food&&favoriteFoodKey(f.food)===favoriteFoodKey(selected.food):selected.ref===f.ref);
    body.innerHTML='<div class="mp-photo">'+image(selected.src,'food')+'</div><h3>'+safe(selected.name)+(star?' <span style="color:gold">★</span>':'')+'</h3>'+
     portionControl(portion)+'<div class="mp-totals" aria-live="polite"></div>'+
     (!replaceSlot?'<button class="mp-link" data-slot-menu>Meal slot <strong>'+slotName(slot)+' ›</strong></button>':'')+
     (!validExtraSlot(slot)?'<button class="mp-link" data-schedule>Schedule <strong>'+label+' ›</strong></button>':'')+
     '<button class="mp-primary" data-picker-add>'+(replaceSlot?'Change on ':'Add to ')+label+'</button><small>Planned only · No food logged</small>';
    totals();
   }
   function schedule(){
    view='schedule';heading('Schedule meal');
    const dates=targets(pending,picks);
    body.innerHTML=summary()+'<h3>Add '+safe(slotName(slot).toLowerCase())+' to</h3>'+
     scopes.map((label,i)=>'<button data-scope="'+i+'" aria-pressed="'+(pending===i)+'">'+label+'</button>').join('')+
     (pending===1?'<div class="mp-grid">'+pack.entries.map((_,i)=>'<button data-date-index="'+i+'" aria-pressed="'+picks.has(i)+'">'+(i+1)+'</button>').join('')+'</div>':'')+
     (dates.length?'<button class="mp-primary" data-accept-dates>Confirm '+dates.length+(dates.length===1?' day':' days')+'</button>':'<p>'+(pending===1?'Choose one or more days.':'No matching days in this plan.')+'</p>');
   }
   function confirm(){
    const dates=targets(scope,days);
    if(slot==='extra'&&dates.some(i=>Object.keys(pack.entries[i].meals).filter(validExtraSlot).length>=20)){
     message.textContent='A selected day already has 20 extra meals. Choose fewer days.';return;
    }
    const conflicts=dates.filter(i=>pack.entries[i].meals[slot]);
    if(!conflicts.length){apply(dates);return}
    view='confirm';heading('Review changes');
    body.innerHTML=summary()+'<p>Replace '+safe(validExtraSlot(slot)?old.label:slotName(slot).toLowerCase())+' on '+conflicts.length+(conflicts.length===1?' day?':' days?')+'</p>'+
     '<div class="mp-conflicts">'+conflicts.map(i=>{
      const meal=pack.meals.find(m=>m.id===pack.entries[i].meals[slot].id);
      return '<p>Day '+(i+1)+' · '+safe(meal.kind==='recipe'?recipes[meal.index].name:meal.food.name)+'</p>';
     }).join('')+'</div>'+(dates.length>conflicts.length?'<p>Also add to '+(dates.length-conflicts.length)+' empty slots.</p>':'')+
     '<button data-replace class="mp-primary">Replace and apply</button><button data-cancel-meal>Cancel</button>';
   }
   function apply(dates){
    if(owner!==state){message.textContent='Your app data changed. Reopen the plan to continue.';return}
    try{
     let ref;
     if(selected.food){
      const f=selected.food;
      const food=cleanCustomFoods([{...f,name:f.name.slice(0,80),id:'cf-'+slotId()}])[0];
      if(!food)throw Error('This favorite could not be added.');
      ref='meal-'+pack.meals.length;
      let n=pack.meals.length;while(pack.meals.some(m=>m.id===ref))ref='meal-'+(++n);
      pack.meals.push({kind:'custom',food,id:ref});
     }else ref=addMeal(selected.ref);
     for(const i of dates){
      const target=pack.entries[i].meals;
      target[slot==='extra'?slotId():slot]={id:ref,portion,locked:true,...(slot==='extra'?{label:'Extra meal'}:validExtraSlot(slot)?{label:old.label}:{})};
     }
     picker.close();showDay();status(d,'Meal planned for '+dates.length+(dates.length===1?' day.':' days.'));
    }catch(error){message.textContent=error.message}
   }
   function back(){
    if(view==='browse'){
     if(category!==null){category=null;query='';browse()}else picker.close();
    }else if(view==='review')browse();
    else review();
   }
   picker.oncancel=e=>{e.preventDefault();back()};
   picker.onclose=()=>{picker.remove();if(opener?.isConnected)opener.focus({preventScroll:true})};
   picker.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const a=b.dataset;
    if('pickerClose' in a){picker.close();return}
    if('mpBack' in a||'shelves' in a){back();return}
    if('book' in a){source=+a.book;category=null;query='';browse();return}
    if('category' in a){category=a.category;query='';browse();return}
    if('createMeal' in a){
     picker.close();close();
     const previous=tab,trail=[...pageTrail],origin=lastMainView,priorRows=ingredientRows;
     planMealReturn=ref=>{
      planMealReturn=null;ingredientRows=priorRows;mealBuilderActive=false;pageTrail=trail;lastMainView=origin;tab=previous;render();
      if(owner===state)editPlanDays(pack,id,trigger,day,{ref,replaceSlot});
     };
     startFoodMealBuilder('cookbook',category||'');return;
    }
    if('choiceIndex' in a){
     selected=items[+a.choiceIndex];
     const filter=categories.find(c=>c.id===category)?.filter;
     if(!replaceSlot&&filter)slot=slots.includes(filter)?filter:filter==='all'?slot:'extra';
     review();return;
    }
    if('portionStep' in a){
     portion=changePortion(b,portion);totals();return;
    }
    if('slotMenu' in a){
     view='slot';heading('Meal slot');
     body.innerHTML=summary()+slots.map(s=>'<button data-slot="'+s+'" aria-pressed="'+(slot===s)+'">'+slotName(s)+'</button>').join('');return;
    }
    if('slot' in a){slot=a.slot;review();return}
    if('schedule' in a){pending=scope;picks=new Set(days);schedule();return}
    if('scope' in a){pending=+a.scope;schedule();return}
    if('dateIndex' in a){
     const i=+a.dateIndex;picks.has(i)?picks.delete(i):picks.add(i);
     const top=picker.scrollTop;schedule();picker.scrollTop=top;
     body.querySelector('[data-date-index="'+i+'"]').focus({preventScroll:true});return;
    }
    if('acceptDates' in a){days=picks;scope=pending;review();return}
    if('pickerAdd' in a){confirm();return}
    if('cancelMeal' in a){review();return}
    if('replace' in a)apply(targets(scope,days));
   };
   selected=saved.filter(f=>f.id===created).map(custom)[0];
   if(selected){
    const filter=categories.find(c=>c.id===saved.find(f=>f.id===created)?.cookbookCategory)?.filter;
    if(!replaceSlot&&slots.includes(filter))slot=filter;
    review();
   }else browse();
   picker.showModal();
  }
  function pick(kind,opener,replaceSlot){
   if(kind==='meal'){pickMeal(opener,replaceSlot);return}
   const entry=pack.entries[day],mine=savedWorkouts;
   const choices=()=>source===0?mine:featuredWorkoutChoices().map(w=>[w.id,workoutTitle(w),w.equipment]);
   let source=mine.length?0:1;
   const picker=document.createElement('dialog');
   picker.className='plan-draft-picker';
   picker.setAttribute('aria-labelledby','plan-draft-picker-title');
   picker.innerHTML='<div class="plan-dialog-heading"><h2 id="plan-draft-picker-title">'+(replaceSlot?'Change ':'Add ')+kind+' · Day '+(day+1)+'</h2><button type="button" data-picker-close aria-label="Close picker">×</button></div><div data-picker-body></div><p class="plan-dialog-status" role="status"></p>';
   d.append(picker);
   const body=picker.querySelector('[data-picker-body]'),message=picker.querySelector('[role=status]');
   function browse(){
    body.innerHTML='<div class="plan-picker-sources" role="group" aria-label="Source"><button type="button" data-picker-source="0">My workouts</button><button type="button" data-picker-source="1">EZPZ workouts</button></div><label>Search workouts<input type="search" data-picker-search></label><div class="plan-picker-results" data-picker-results></div>'+((!entry.workout||replaceSlot==='main')&&!entry.extraWorkouts?.length?'<button type="button" data-picker-rest>Recovery day</button>':'');

    results();
   }
   function results(){
    const query=body.querySelector('[data-picker-search]').value.trim().toLowerCase();
    const items=choices().filter(([,name,equipment])=>(name+' '+(equipment||'')).toLowerCase().includes(query));
    body.querySelectorAll('[data-picker-source]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.pickerSource)===source)));
    body.querySelector('[data-picker-results]').innerHTML=items.map(([id,name,equipment])=>{
     const visual=workoutVisual(planWorkout(id));
     return '<button type="button" class="plan-picker-workout" data-picker-item="'+safe(id)+'">'+visual.cover+'<span><strong>'+safe(name)+'</strong>'+
      (equipment?'<small>'+safe(equipment)+'</small>':'')+visual.previews+'</span></button>';
    }).join('')||'<p>'+(query?'No matches.':'No saved workouts yet.')+'</p>';
   }
   function add(item){
    if(owner!==state){message.textContent='Your app data changed. Reopen the plan to continue.';return}
    try{
      const workout=addWorkout(item);
      if(replaceSlot&&replaceSlot!=='main')entry.extraWorkouts.find(x=>x.slot===replaceSlot).workout=workout;
      else if(replaceSlot||!entry.workout||entry.workout==='rest')entry.workout=workout;
      else (entry.extraWorkouts??=[]).push({slot:slotId(),workout,label:'Extra workout'});
     picker.close();showDay();content.querySelector('[data-draft-add="'+kind+'"]')?.focus({preventScroll:true});
    }catch(error){message.textContent=error.message}
   }
   picker.addEventListener('close',()=>{picker.remove();if(opener.isConnected)opener.focus({preventScroll:true})});
   picker.addEventListener('input',e=>{if(e.target.matches('[data-picker-search]'))results()});
   picker.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-picker-close'))picker.close();
    if(b.hasAttribute('data-picker-back')){browse();body.querySelector('[data-picker-search]').focus()}
    if(b.hasAttribute('data-picker-source')){source=Number(b.dataset.pickerSource);results()}
    if(b.hasAttribute('data-picker-rest'))add('rest');
    if(b.hasAttribute('data-picker-item'))add(b.dataset.pickerItem);
   });
   browse();picker.showModal();body.querySelector('[data-picker-source="'+source+'"]').focus({preventScroll:true});
  }
  function editExercises(slot,opener){
   const entry=pack.entries[day],extra=entry.extraWorkouts?.find(item=>item.slot===slot);
   const workout=pack.workouts.find(item=>item.id===(slot==='main'?entry.workout:extra?.workout));
   if(!workout)return;
   const items=workout.exercises.map(x=>({...x}));
   const builder=document.createElement('dialog');
   builder.className='pe-page pe-builder';
   builder.style.setProperty('--edge',palette[pack.card?.glow]||palette.mint);
   builder.setAttribute('aria-label','Edit exercises');
   builder.innerHTML='<div class="plan-dialog-heading"><h2>What do you want to train?</h2><button aria-label="Back to plan" data-back>×</button></div><div class="pe-hero"><img alt="" src="'+safe(cover(pack))+'"><div><strong>'+safe(workout.title)+'</strong><span>'+safe(pack.name)+' · Day '+(day+1)+'</span></div>'+(state.sleepSpace?.ghost===false?'':'<img src="./brand/progress-companion.webp" alt="">')+'</div><h3>Workout builder</h3><div data-exercises></div><button data-add-exercise>＋ Add exercise</button><button data-keep>Save to my workouts</button><p role="status"></p><button class="pe-gold" data-save-session>Save changes</button>';
   d.append(builder);
   builder.onclose=()=>{builder.remove();if(opener.isConnected)opener.focus({preventScroll:true})};
   const list=builder.querySelector('[data-exercises]'),msg=builder.querySelector('[role=status]');
   const exercisePhoto=x=>photo(pack.media[workout.id+'|'+x.name]?.photoId)||workoutExercisePhoto(x.name)||customExerciseGymPhoto;
   function paint(){
    list.innerHTML=items.map((x,i)=>'<article data-pos="'+i+'"><button data-dose><img src="'+safe(exercisePhoto(x))+'" alt=""><span>'+safe(x.name)+'<small>'+safe(exerciseTarget(x))+'</small></span></button><button aria-label="Swap '+safe(x.name)+'" data-swap>⇄</button><button aria-label="Move or remove '+safe(x.name)+'" data-move>⠿</button></article>').join('');
    builder.querySelector('[data-add-exercise]').disabled=items.length>=30;
    msg.textContent='';
   }
   function dose(i){
    const x=items[i],m=sheet(builder,x.name,'<form>'+builderTargetFields(x,i)+'<label>Rest in seconds<input type="number" required min="0" max="600" name="rest" value="'+x.rest+'"></label><button class="pe-gold">Apply</button><button type="button">Cancel</button></form>');
    themedOptions(m);
    m.querySelector('form>button[type=button]').onclick=()=>m.close();
    m.querySelector('form').onsubmit=e=>{
     e.preventDefault();const f=new FormData(e.target);
     const updated={...x,...readBuilderTarget(f,i),sets:+f.get('sets'+i),rest:+f.get('rest')};
     if(!cleanCustomWorkouts([{...workout,exercises:[updated]}]).length){m.querySelector('h3').textContent='Check sets and target';return}
     items[i]=updated;m.close();paint();
    };
   }
   function move(i){
    const m=sheet(builder,items[i].name,'<button data-dir="-1" '+(!i?'disabled':'')+'>Move up</button><button data-dir="1" '+(i===items.length-1?'disabled':'')+'>Move down</button><button class="pe-red" data-delete '+(items.length===1?'disabled':'')+'>Remove exercise</button><button>Cancel</button>');
    m.onclick=e=>{
     const btn=e.target.closest('button');if(!btn)return;
     if(btn.hasAttribute('data-delete'))items.splice(i,1);
     if(btn.dataset.dir)items.splice(i+Number(btn.dataset.dir),0,items.splice(i,1)[0]);
     m.close();paint();
    };
   }
   function choose(index,button){
    openBuilderExercisePicker(button,{previous:items[index]||{name:'',sets:3,reps:'10',unit:'reps',rest:60,side:false},accept:exercise=>{
     if(items.some((x,j)=>j!==index&&x.name.toLowerCase()===exercise.name.toLowerCase())){
      msg.textContent='That exercise is already in this workout.';return true;
     }
     items[index]=exercise;paint();return true;
    }});
   }
   function definition(){
    const id='custom-'+newLibraryPlanId();
    const edited=planWorkoutDefinition({...workout,exercises:items},id);
    const clean=cleanCustomWorkouts([edited])[0];
    if(!clean)throw Error('Check the exercise targets before saving.');
    const media={};
    for(const x of edited.exercises){
     const m=pack.media[workout.id+'|'+x.name];
     if(m)media[id+'|'+x.name]={...m};
    }
    return {edited,media,background:pack.backgrounds[workout.id]};
   }
   function keep(){
    if(owner!==state){msg.textContent='Reopen this plan to continue.';return}
    try{
     const {edited,media,background}=definition();
     const saved=cleanCustomWorkouts(state.customWorkouts);
     const signature=w=>JSON.stringify(planWorkoutDefinition(w,'compare'));
     const same=saved.find(w=>signature(w)===signature(edited)&&w.exercises.every(x=>JSON.stringify(state.trainerMedia?.[w.id+'|'+x.name])===JSON.stringify(media[edited.id+'|'+x.name]))&&(state.trainerBackgrounds?.[w.id]||'')===(background||''));
     if(!same&&saved.length>=100)throw Error('Your workout library is full.');
     commitPlanChange(()=>{
      if(same)same.planOnly=false;
      else {
       saved.push({...edited,planOnly:false});
       state.trainerMedia={...state.trainerMedia,...media};
       if(background)state.trainerBackgrounds={...state.trainerBackgrounds,[edited.id]:background};
      }
      state.customWorkouts=cleanCustomWorkouts(saved);
     });
     savedWorkouts.splice(0,savedWorkouts.length,...readySavedWorkouts().map(w=>[w.id,workoutTitle(w),w.equipment]));
     msg.textContent='Saved to my workouts.';
    }catch(error){owner=state;msg.textContent=error.message}
   }
   function saveSession(){
    if(JSON.stringify(workout.exercises)===JSON.stringify(items)){builder.close();return}
    const matches=pack.entries.flatMap(e=>[e,...(e.extraWorkouts||[])]).filter(e=>e.workout===workout.id);
    function apply(all){
     try{
      const {edited,media,background}=definition();
      pack.workouts.push(edited);Object.assign(pack.media,media);
      if(background)pack.backgrounds[edited.id]=background;
      for(const e of all?matches:[slot==='main'?entry:extra])e.workout=edited.id;
      builder.close();showDay();
     }catch(error){msg.textContent=error.message}
    }
    if(matches.length===1){apply(false);return}
    const m=sheet(builder,'Apply workout changes','<p>'+safe(workout.title)+' appears '+matches.length+' times in '+safe(pack.name)+'.</p><form><label class="pe-choice"><input type="radio" name="scope" value="one" checked>Day '+(day+1)+' only</label><label class="pe-choice"><input type="radio" name="scope" value="all">All '+matches.length+' sessions in this plan</label><button class="pe-gold">Apply changes</button><button type="button">Cancel</button></form>');
    m.querySelector('[type=button]').onclick=()=>m.close();
    m.querySelector('form').onsubmit=e=>{e.preventDefault();const all=new FormData(e.target).get('scope')==='all';m.close();apply(all)};
   }
   function back(){
    if(JSON.stringify(items)===JSON.stringify(workout.exercises)){builder.close();return}
    askDiscard(builder,'Discard changes','The workout in your plan will stay as it is.').then(yes=>{if(yes)builder.close()});
   }
   builder.oncancel=e=>{if(e.target===builder){e.preventDefault();back()}};
   builder.onclick=e=>{
    const btn=e.target.closest('button');if(!btn||btn.closest('dialog')!==builder)return;
    const i=Number(btn.closest('article')?.dataset.pos);
    if(btn.hasAttribute('data-dose'))dose(i);
    if(btn.hasAttribute('data-move'))move(i);
    if(btn.hasAttribute('data-swap'))choose(i,btn);
    if(btn.hasAttribute('data-add-exercise'))choose(items.length,btn);
    if(btn.hasAttribute('data-save-session'))saveSession();
    if(btn.hasAttribute('data-keep'))keep();
    if(btn.hasAttribute('data-back'))back();
   };
   paint();builder.showModal();
  }
  d.addEventListener('click',e=>{
   if(e.target.closest('dialog')!==d)return;
   const btn=e.target.closest('button');
   if(btn?.dataset.jump!=null){day=Number(btn.dataset.jump);showDay();return}
   if(btn?.hasAttribute('data-targets')){editTargets(pack,day,d,showDay);return}
   if(btn?.dataset.goal){editGoals(pack,day,btn.dataset.goal,d,showDay);return}
   if(btn?.dataset.changeWorkout){pick('workout',btn,btn.dataset.changeWorkout);return}
   if(btn?.dataset.changeMeal){pick('meal',btn,btn.dataset.changeMeal);return}
   const edit=e.target.closest('[data-draft-exercise]');
   if(edit){editExercises(edit.dataset.draftExercise,edit);return}
   const add=e.target.closest('[data-draft-add]'),step=e.target.closest('[data-portion-step]');
   if(add){pick(add.dataset.draftAdd,add);return}
   if(step){const meal=pack.entries[day].meals[step.closest('.plan-portion').dataset.portionSlot];meal.portion=changePortion(step);meal.locked=true;const panel=content.querySelector('.coach-nutrition');if(panel)panel.outerHTML=editorNutrition(pack,day);return}
   const removed=e.target.closest('[data-draft-remove]');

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
    try{
     if(live){
      if(!activeGoalPlan()||state.plannerStart!==start||state.activeSavedPlanId!==id)throw Error('Reopen your active plan to continue.');
      applyPlanPackage(planPackageWithPhotos(referencedPlanDraft(pack)),start,true,{savedId:id,zoneAlerts:state.planZoneAlerts});
      close();render();return;
     }
     saveLibraryPlanDraft(pack,id);library(document.querySelector('[data-plan-manage=library]')||trigger)}
    catch(error){owner=state;status(d,error.message)}
   }
  });
  showDay();window.EzpzAppearance?.refresh();
  if(resume)pickMeal(content.querySelector('[data-draft-add=meal]'),resume.replaceSlot,resume.ref);
 }
 function planContents(p,kind){const names=new Map((kind==='workouts'?p.workouts:p.meals).map(x=>[x.id,kind==='workouts'?x.title:x.kind==='recipe'?recipes[x.index].name:x.food.name]));return p.entries.map((e,i)=>{const items=kind==='workouts'?[...(e.workout?[e.workout==='rest'?'Recovery day':names.get(e.workout)]:[]),...(e.extraWorkouts||[]).map(x=>names.get(x.workout))]:Object.values(e.meals).map(x=>(names.get(x.id)||'Meal')+' · '+x.portion+' '+(x.portion===1?'portion':'portions'));return items.length?'<li><strong>Day '+(i+1)+'</strong><span>'+items.map(safe).join('<br>')+'</span></li>':''}).join('')||'<li>No '+kind+' scheduled.</li>'}
 function reminderPanel(d,pack){
  const native=window.Capacitor?.Plugins?.EzpzWorkoutReminder;
  const panel=d.querySelector('.mp-alert'),toggle=panel.querySelector('input');
  const btn=panel.querySelector('[data-test-alert]'),info=panel.querySelector('[data-permission]'),note=panel.querySelector('[role=status]');
  const setup=panel.querySelector('[data-set-alert]'),edit=panel.querySelector('[data-edit-alert]');
  let enabled=false;
  function refresh(){
   const rule=pack.card?.checkIns,ready=!!rule?.time;
   setup.hidden=ready;
   edit.hidden=!ready;
   info.hidden=btn.hidden=!ready;
   panel.querySelector('[data-hint]').hidden=ready;
   if(ready){
    const [h,m]=rule.time.split(':');
    edit.innerHTML=safe(zoneLabel({...rule,time:''}))+' · '+(+h%12||12)+':'+m+(+h<12?' AM':' PM')+(rule.repeat?'':' · First week only')+' '+glyph('edit');
    check();
   }
  }
  function configure(){
   const local={...pack,entries:pack.entries.map(e=>({...e})),card:{...pack.card}};
   if(!local.card.checkIns?.time)local.card.checkIns={days:[1,2,3,4,5,6,0].slice(0,local.card.zone||7),repeat:true,...local.card.checkIns,time:'20:00'};
   editGoals(local,0,'zone',d,()=>{
    pack.card=local.card;pack.entries=local.entries;
    toggle.checked=!!pack.card.checkIns.time;
    note.textContent='';refresh();
   });
  }
  setup.onclick=edit.onclick=configure;
  toggle.onchange=()=>{
   note.textContent='';
   if(toggle.checked&&!pack.card?.checkIns?.time){toggle.checked=false;configure()}
  };
  function paint(ok){
   enabled=ok;info.textContent=ok?'● Notifications enabled':'Notifications off';
   btn.innerHTML=ok?glyph('send')+' Send test notification':'Enable notifications';
   btn.disabled=false;
  }
  async function check(){
   if(!pack.card?.checkIns?.time)return;
   btn.disabled=true;
   try{paint((await native.notificationStatus()).enabled)}
   catch{info.textContent='Notification status unavailable';btn.textContent='Enable notifications';btn.disabled=!native}
  }
  btn.onclick=async()=>{
   btn.disabled=true;note.textContent='';
   try{
    if(!enabled){
     paint((await native.enable()).enabled);
     note.textContent=enabled?(panel.querySelector('input').checked?'Ready to schedule on activation.':'Turn on Zone check-in above to schedule reminders.'):'Allow EZPZ Fitness notifications in Android settings, including Workout reminders.';
    }else{
     const result=await native.testNotification();
     paint(result.enabled);
     note.textContent=result.sent?'Test sent. Check your notifications.':'Check notification permissions in Android settings.';
    }
   }catch{note.textContent='Could not confirm notifications. Check Android settings.'}
   finally{btn.disabled=false}
  };
  refresh();
  window.addEventListener('focus',check);
  new MutationObserver(function(_,observer){
   if(!d.isConnected){window.removeEventListener('focus',check);observer.disconnect()}
  }).observe(document.body,{childList:true});
 }
 function importPreview(original,trigger,savedId='',coach=false,coachDay=0){
  const pack={...original},n=counts(pack),id=safe(savedId);
  const menu=savedId?'<details class="sp-menu"><summary aria-label="Plan options">•••</summary><div>'+
    action('cover:'+id,'Change cover photo')+action('rename:'+id,'Rename')+action('export:'+id,'Export plan')+action('delete:'+id,'Delete')+'</div></details>':'';
  const secondary=savedId?action('edit:'+id,glyph('edit')+' Edit plan'):coach?'<button type="button" data-coach-back>Back to preview</button>':'<button type="button" data-plan-save-received>'+glyph('save')+' Save to library</button>';
  const d=dialog('Start plan','<div class="sp-banner"><div class="plan-preview-cover"><img src="'+safe(cover(pack))+'" alt="Plan cover"></div>'+
   (state.sleepSpace?.ghost===false?'':'<img class="sp-ghost" src="./brand/progress-companion.webp" alt="">')+
   '<h3 class="plan-preview-name">'+safe(pack.name)+'</h3><p class="plan-preview-counts">'+pack.days+(pack.days===1?' day':' days')+' · '+n.workouts+' workouts · '+n.meals+' meals</p>'+menu+'</div>'+
   '<div class="sp-tiles"><details class="plan-inside"><summary>'+glyph('workout')+' Workouts ›</summary><ul>'+planContents(pack,'workouts')+'</ul></details>'+
   '<details class="plan-inside"><summary>'+glyph('food')+' Meals ›</summary>'+nutritionComparison(pack,coachDay)+'<ul>'+planContents(pack,'meals')+'</ul></details></div>'+
   '<form class="sp-form"><div class="sp-calendar"><label for="plan-import-start">'+glyph('calendar')+'<span>Start date<strong></strong></span>›<input id="plan-import-start" type="date" value="'+foodDate()+'" required></label>'+
   '<p class="plan-import-range"></p><p class="plan-import-conflicts"></p><label class="plan-replace-choice"><input type="checkbox" id="plan-import-replace"> Replace scheduled entries in these dates, including blank days</label></div>'+
   '<label class="goal-switch sp-save">Save a copy of my current plan<input type="checkbox" id="plan-save-before"></label>'+
   '<section class="mp-alert"><h3>'+glyph('bell')+' Plan reminders</h3><label class="goal-switch">'+glyph('zone')+' Zone check-in<input type="checkbox" data-zone-alerts></label>'+
   '<small data-hint>Choose a time to get a daily reminder.</small><button type="button" data-edit-alert></button><strong data-permission></strong>'+
   '<button type="button" data-set-alert>'+glyph('clock')+' Set reminder</button><button type="button" data-test-alert></button><p role="status"></p></section>'+
   '<button type="submit" class="pc-gold">Activate plan ›</button>'+secondary+'</form>'+
   '<p class="sp-history">'+glyph('shield')+' Your logged history stays safe.</p>',trigger);
  d.classList.add('plan-preview-dialog','sp-start','pe-page');
  const input=d.querySelector('#plan-import-start'),choice=d.querySelector('#plan-import-replace');
  const dateText=v=>new Date(v+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
  function update(){
   choice.checked=false;
   if(!validPlanDate(input.value))return;
   const count=planImportConflicts(pack,input.value);
   d.querySelector('.sp-calendar strong').textContent=dateText(input.value);
   d.querySelector('.plan-import-range').textContent='Ends '+dateText(datePlus(input.value,pack.days-1));
   d.querySelector('.plan-import-conflicts').textContent=count?count+(count===1?' date already has':' dates already have')+' planned entries. Review before replacing.':'✓  No scheduling conflicts';
   choice.closest('label').hidden=!count;
  }
  input.onchange=update;update();
  const menuDetails=d.querySelector('.sp-menu');
  if(menuDetails)d.addEventListener('click',event=>{if(!menuDetails.contains(event.target))menuDetails.open=false});
  const tiles=d.querySelectorAll('.plan-inside');
  tiles.forEach(tile=>tile.ontoggle=()=>{if(tile.open)for(const other of tiles)if(other!==tile)other.open=false});
  d.querySelector('[data-coach-back]')?.addEventListener('click',()=>coachPreview(trigger,coachDay));
  d.querySelector('[data-plan-save-received]')?.addEventListener('click',()=>{try{storeReceivedPlan(pack);close();refreshed('Plan saved to your library. Your schedule was not changed.');library(document.querySelector('[data-plan-manage=library]'))}catch(error){status(d,error.message)}});
  reminderPanel(d,pack);
 const submit=d.querySelector('.sp-form button[type=submit]');
 d.querySelector('.sp-form').onsubmit=async e=>{
 e.preventDefault();
 if(submit.disabled)return;
 submit.disabled=true;
 try{
 if(planImportConflicts(pack,input.value)&&!choice.checked)throw Error('Confirm replacement of the planned entries to continue.');
 const saveBefore=d.querySelector('#plan-save-before').checked;const zoneAlerts=!!d.querySelector('[data-zone-alerts]')?.checked;
 if(zoneAlerts){
  const granted=await window.Capacitor?.Plugins?.EzpzWorkoutReminder?.enable();
  if(!granted?.enabled){status(d,'Allow notifications or turn off Zone reminders to continue.');return}
  if(!d.isConnected)return;
 }
 applyPlanPackage(savedId?planPackageWithPhotos(pack):pack,input.value,choice.checked,{savedId,saveBefore,saveIncoming:!savedId&&!coach,zoneAlerts});close();plannerFoodOnly=false;tab='planner';refreshed('Plan activated. Follow each day and log your own progress.');window.scrollTo(0,0)
 }catch(error){status(d,error.message);d.querySelector('.plan-dialog-status').scrollIntoView({block:'nearest'})}
 finally{submit.disabled=false}
 };
 window.EzpzAppearance?.refresh()
 }
 function rename(id,trigger){const p=cleanSavedPlans(state.savedPlans).find(x=>x.id===id);if(!p)return;const d=dialog('Rename plan','<form><label for="plan-library-name">Plan name</label><input id="plan-library-name" maxlength="80" required value="'+safe(p.name)+'"><div class="plan-dialog-actions"><button type="button" data-plan-manage="open:'+safe(id)+'">Cancel</button><button type="submit" class="primary">Save name</button></div></form>',trigger);d.querySelector('form').onsubmit=e=>{e.preventDefault();try{renameLibraryPlan(id,d.querySelector('input').value);refreshed('Plan renamed.');const updated=cleanSavedPlans(state.savedPlans).find(x=>x.id===id);preview({...planPackageWithPhotos(updated),id:updated.id},trigger)}catch(error){status(d,error.message)}}}
 function editCover(id,trigger){const p=cleanSavedPlans(state.savedPlans).find(x=>x.id===id);if(!p)return;coverReturn=trigger.closest('.plan-preview-dialog')?id:'library';dialog('Plan cover',personalPhotoControls('saved-plan',id,p.coverPhotoId)+'<button type="button" data-plan-manage="'+(coverReturn==='library'?'library':'open:'+safe(id))+'">Back</button>',trigger)}
 function importFile(trigger){const native=window.Capacitor?.isNativePlatform?.(),d=dialog('Import a plan','<p>Choose an EZPZ plan file. You will preview it and choose a start date before anything changes.</p><label for="plan-import-file">Plan file</label>'+(native?'<button type="button" id="plan-import-file">Choose plan file</button>':'<input id="plan-import-file" type="file" accept="application/json,.json">')+'<p class="note">For a full personal backup, use Restore backup instead.</p>',trigger),token=sequence,owner=state;
 const read=async e=>{try{let text;if(native){const result=await nativeBackupBridge().importDocument({kind:'plan'});if(result?.cancelled){status(d,'Selection cancelled.');return}text=result?.text}else{const file=e.target.files?.[0];if(!file)return;if(file.size>2000000)throw Error('Choose an EZPZ plan file up to 2 MB.');text=await file.text()}
 if(token!==sequence||!d.isConnected||owner!==state)return;
 const data=JSON.parse(validateImportText(text,2000000));
 if(Array.isArray(data?.logs)&&Array.isArray(data?.weights))throw Error('This is a personal backup. Use Restore backup instead.');
 const pack=validatePlanPackage(data,true);importPreview(pack,trigger)}catch(error){status(d,error instanceof SyntaxError?'This file is not a readable EZPZ plan.':error.message)}};
 const chooser=d.querySelector('#plan-import-file');if(native)chooser.onclick=async e=>{if(busy)return;busy=true;chooser.disabled=true;try{await read(e)}finally{busy=false;if(chooser.isConnected)chooser.disabled=false}};else chooser.onchange=read;
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-plan-dialog-close]')){if(!busy){const d=document.getElementById('plan-manager-dialog');if(d?._discard)d._discard();else close()}return}const b=e.target.closest('[data-plan-manage]');if(!b)return;e.preventDefault();const [kind,id]=b.dataset.planManage.split(':');try{if(kind==='reset-training')resetTraining(b);else if(kind==='library'&&b.classList.contains('plan-library-open'))welcome(b);else if(kind==='explore')library(screen.querySelector('.plan-library-open')||b);else if(kind==='library')library(b);else if(kind==='options')planOptions(id,b);else if(kind==='duplicate')duplicate(id,b);else if(kind==='settings')settings(b);else if(kind==='starter')starterPreview(id,b);else if(kind==='dates')planDateSettings(b);else if(kind==='calendar')planCalendar(b);else if(kind==='create')planEditorSettings(b);else if(kind==='edit'){const saved=cleanSavedPlans(state.savedPlans).find(p=>p.id===id);if(saved)planEditorSettings(b,saved)}else if(kind==='cover')editCover(id,b);else if(kind==='rename')rename(id,b);else if(kind==='save'||kind==='new')naming(kind,b,kind==='new'||!!b.closest('.plan-library-dialog'));else if(kind==='clear'||kind==='delete')confirmAction(kind,id,b);else if(kind==='export')exportPlan(id,b);else if(kind==='import')importFile(b);else if(kind==='open'){const p=cleanSavedPlans(state.savedPlans).find(p=>p.id===id);if(p)preview({...planPackageWithPhotos(p),id:p.id},b)}}catch(error){const d=dialog('Plan could not be opened','',b);status(d,error.message)}});
 window.editActiveGoals=button=>{
  try{
   const plan=activeGoalPlan();
   if(!plan){render();return}
   editPlanDays(capturePlanPackage(state.planName||'My plan'),state.activeSavedPlanId,button,plan.day);
  }catch(error){dialog('Edit plan','<p>'+safe(error.message)+'</p><button data-plan-dialog-close>Close</button>',button)}
 };
 window.EZPZPlans={refresh:()=>{if(tab==='planner')planner()},setCover:(id,photo)=>{try{setLibraryPlanCover(id,photo);refreshed('Plan cover saved.');const trigger=document.querySelector('[data-plan-manage=library]');if(coverReturn==='library')library(trigger);else{const p=cleanSavedPlans(state.savedPlans).find(x=>x.id===id);importPreview(planPackageWithPhotos(p),trigger,id)}return true}catch(error){status(document.getElementById('plan-manager-dialog'),error.message);return false}}};
})();
