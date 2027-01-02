const fs=require('fs'),assert=require('node:assert/strict');const scripts=[...fs.readFileSync('fitness.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).concat(['coach-sample-photos','coach-sample'].map(name=>fs.readFileSync('fitness-app/'+name+'.js','utf8'))).join('\n');let fail=false,disk='';const screen={innerHTML:''},doc={body:{dataset:{}},getElementById:id=>id==='screen'?screen:null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
const api=new Function('document','window','localStorage','fetch','console','alert',scripts+';return {personalWorkouts,starterPlanPackage,coachSamplePackage,nutrition,recipes,target,personalTarget,applyPlanPackage,saveLibraryPlanDraft,saveNamedPlan,capturePlanPackage,planPackageWithPhotos,cleanSavedPlans,activateSavedPlan,storeReceivedPlan,renameLibraryPlan,setLibraryPlanCover,clearCurrentPlan,deleteNamedPlan,startNewNamedPlan,planSettings,planPhotoRefs,validatePlanPackage,restoredState,save,foodDate,datePlus,pendingPersonalPhotos,get state(){return state},set state(v){state=v}}')(doc,{addEventListener(){},scrollTo(){}},{getItem:()=>JSON.stringify({profile:{goal:'maintain',level:'Beginner',equipment:'home',days:3,age:35,weight:80,height:180,sex:'male'},logs:[],weights:[],foodLog:[],workoutLayoutVersion:2}),setItem:(k,v)=>{if(fail)throw Error('quota');disk=v}},()=>new Promise(()=>{}),{error(){}},()=>{});
const today=api.foodDate();api.state.plannerStart=today;api.state.plannerDays=14;api.state.workoutSchedule={[today]:'push-a',[api.datePlus(today,2)]:'push-a'};api.state.mealPlan={[today]:{breakfast:0,breakfastPortion:1}};api.state.logs=[{date:today,private:'kept'}];const history=JSON.stringify([api.state.logs,api.state.weights,api.state.foodLog]);const photo='data:image/jpeg;base64,/9j/AA==';api.pendingPersonalPhotos['photo-cover']=photo;api.state.trainerMedia={'push-a|Barbell Bench Press':{photoId:'photo-cover',videoUrl:'https://example.com/demo'}};const id=api.saveNamedPlan('Kasper 2 week plan');assert.equal(api.state.activeSavedPlanId,id);api.pendingPersonalPhotos['photo-cover']=photo;assert(api.setLibraryPlanCover(id,'photo-cover'));assert.equal(api.state.personalPhotos['photo-cover'],photo);const pack=api.planPackageWithPhotos(api.state.savedPlans[0]);assert.equal(pack.coverPhotoId,'photo-cover');assert.equal(pack.photos['photo-cover'],photo);assert(!pack.logs&&!pack.profile);assert.equal(api.restoredState(JSON.parse(disk)).savedPlans[0].coverPhotoId,'photo-cover');assert.equal(api.restoredState(JSON.parse(disk)).activeSavedPlanId,id);assert.equal(api.restoredState({...JSON.parse(disk),activeSavedPlanId:'not-real'}).activeSavedPlanId,undefined);
const date=api.datePlus(today,30);assert(api.activateSavedPlan(id,date));const first=JSON.stringify([api.state.customWorkouts,api.state.customFoods,api.state.trainerMedia,api.state.personalPhotos]);assert.throws(()=>api.activateSavedPlan(id,date),/Confirm replacement/);assert(api.activateSavedPlan(id,date,true));assert.equal(JSON.stringify([api.state.customWorkouts,api.state.customFoods,api.state.trainerMedia,api.state.personalPhotos]),first,'Repeated activation reuses unchanged items');assert.equal(api.state.planCoverPhotoId,'photo-cover');assert.equal(JSON.stringify([api.state.logs,api.state.weights,api.state.foodLog]),history);
const originalWorkout=api.state.customWorkouts[0].id;api.state.trainerMedia[originalWorkout+'|Barbell Bench Press'].videoUrl='https://example.com/edited';api.activateSavedPlan(id,date,true);assert.equal(api.state.customWorkouts.length,2);assert.equal(api.state.trainerMedia[originalWorkout+'|Barbell Bench Press'].videoUrl,'https://example.com/edited','Activation never overwrites media edited on an existing workout');const before=JSON.stringify(api.state);fail=true;assert.throws(()=>api.renameLibraryPlan(id,'Changed'),/kept/);assert.equal(JSON.stringify(api.state),before);assert.throws(()=>api.activateSavedPlan(id,date,true,true),/kept/);assert.equal(JSON.stringify(api.state),before);assert.throws(()=>api.storeReceivedPlan(pack),/kept/);assert.equal(JSON.stringify(api.state),before);fail=false;
assert(api.renameLibraryPlan(id,'My renamed plan'));assert.equal(api.state.planName,'My renamed plan');const schedule=JSON.stringify([api.state.workoutSchedule,api.state.mealPlan,api.state.extraWorkouts,api.state.planName,api.state.activeSavedPlanId]);const imported=api.storeReceivedPlan(pack);assert.equal(JSON.stringify([api.state.workoutSchedule,api.state.mealPlan,api.state.extraWorkouts,api.state.planName,api.state.activeSavedPlanId]),schedule);const received=api.cleanSavedPlans(api.state.savedPlans).find(p=>p.id===imported);assert.equal(received.origin,'imported');assert.equal(api.planPackageWithPhotos(received).photos[received.coverPhotoId],photo);const savedBefore=api.state.savedPlans.length;api.activateSavedPlan(imported,api.datePlus(today,60),false,true);assert.equal(api.state.savedPlans.length,savedBefore+1);assert.equal(api.state.activeSavedPlanId,imported);assert.equal(api.state.customWorkouts.length,2);assert.equal(JSON.stringify([api.state.logs,api.state.weights,api.state.foodLog]),history);
api.clearCurrentPlan();assert.equal(api.state.activeSavedPlanId,undefined);assert.equal(api.state.savedPlans.length,savedBefore+1);api.activateSavedPlan(id,api.datePlus(today,90));api.deleteNamedPlan(id);assert.equal(api.state.activeSavedPlanId,undefined);assert(api.state.personalPhotos[api.state.planCoverPhotoId]);assert.throws(()=>api.activateSavedPlan(id,today),/no longer/);const invalid={...pack,coverPhotoId:'<img>'};assert.throws(()=>api.validatePlanPackage(invalid,true),/valid EZPZ/);assert.throws(()=>api.validatePlanPackage({...pack,photos:{}},true),/missing/);console.log('PASS library covers/backup/export, received-plan staging, rename, active markers, date conflicts, repeated activation without duplicates, atomic save-before/quota rollback, deletion and retained history');

const activeBeforeDraft=JSON.stringify({...api.state,savedPlans:undefined});
const authored=structuredClone(pack);
authored.name='Client draft';
authored.entries=authored.entries.map((entry,i)=>i===0?entry:{meals:{}});
const draftId=api.saveLibraryPlanDraft(authored);
assert.equal(JSON.stringify({...api.state,savedPlans:undefined}),activeBeforeDraft);
assert.equal(api.restoredState(JSON.parse(disk)).savedPlans.find(p=>p.id===draftId).name,'Client draft');
const stored=api.state.savedPlans.find(p=>p.id===draftId);
assert.equal(api.planPackageWithPhotos(stored).photos[stored.coverPhotoId],photo);
const prior=JSON.stringify(api.state);
fail=true;
assert.throws(()=>api.saveLibraryPlanDraft({...authored,name:'Failed draft edit'},draftId),/kept/);
assert.equal(JSON.stringify(api.state),prior);
fail=false;
assert.equal(api.saveLibraryPlanDraft({...authored,name:'Edited draft'},draftId),draftId);
assert.equal(api.state.savedPlans.filter(p=>p.id===draftId).length,1);
assert.equal(JSON.stringify({...api.state,savedPlans:undefined}),activeBeforeDraft);
console.log('PASS standalone plan draft save, backup, export, edit and quota rollback with active schedule preserved');

const sample=api.coachSamplePackage();
assert.deepEqual(sample.nutritionTargets,[2400,190,230,80]);
assert.equal(sample.entries.length,14);
assert(sample.workouts.every(workout=>workout.exercises.length===6));
assert.equal(sample.entries.filter(day=>day.workout!=='rest').length,6);
assert.equal(Object.keys(sample.photos).length,7);
assert.equal(Object.keys(sample.media).length,24);
for(const day of sample.entries){
 const total=[0,0,0,0];
 assert.equal(Object.keys(day.meals).length,4);
 for(const meal of Object.values(day.meals)){
  const item=sample.meals.find(item=>item.id===meal.id);
  api.nutrition(api.recipes[item.index].ingredients,meal.portion).forEach((n,i)=>total[i]+=n);
 }
 assert(total.every((n,i)=>Math.abs(n-sample.nutritionTargets[i])<=[35,7,10,5][i]),total.join(', '));
}
const goalsBefore=api.target();
const freshCopy=api.storeReceivedPlan({...sample,name:'Client sample'});
const copy=api.cleanSavedPlans(api.state.savedPlans).find(p=>p.id===freshCopy);
copy.nutritionTargets=[2300,180,215,80];
copy.entries[0].meals.breakfast.portion=1;
api.saveLibraryPlanDraft(copy,freshCopy);
const goodCopy=api.cleanSavedPlans(api.state.savedPlans).find(p=>p.id===freshCopy);
const exported=JSON.parse(JSON.stringify(api.planPackageWithPhotos(goodCopy)));
assert.deepEqual(api.coachSamplePackage().nutritionTargets,sample.nutritionTargets);
const originalState=api.state;
api.state={profile:originalState.profile,logs:[],weights:[],foodLog:[]};
const clientPlan=api.storeReceivedPlan(exported);
api.activateSavedPlan(clientPlan,today);
assert.deepEqual(api.state.planNutritionTargets,[2300,180,215,80]);
assert.equal(api.state.mealPlan[today].breakfastPortion,1);
assert.equal(Object.keys(api.state.trainerMedia).length,24);
assert.equal(Object.keys(api.state.personalPhotos).length,7);
assert.deepEqual(api.personalTarget(),goalsBefore);
assert.deepEqual(api.target(today),{calories:2300,protein:180,carbs:215,fat:80});
assert.deepEqual(api.target(api.datePlus(today,-1)),goalsBefore);
assert.deepEqual(api.target(api.datePlus(today,exported.entries.length)),goalsBefore);
assert.deepEqual(api.capturePlanPackage().nutritionTargets,exported.nutritionTargets);
console.log('PASS coach sample targets, recipe portions, media, editable copy, and a plan-file round trip into a clean profile');

for(const [kind,count] of [['foundations',3],['performance',4]]){
 const prior=structuredClone(api.state);
 api.state.nutritionTargets={source:'manual',calories:1800,protein:140,carbs:175,fat:60};
 const pack=api.starterPlanPackage(kind);
 api.state.nutritionTargets={source:'manual',calories:2800,protein:190,carbs:330,fat:80};
 const larger=api.starterPlanPackage(kind);
 assert.notDeepEqual(pack.entries,larger.entries);
 assert.equal(pack.entries.length,28);
 for(let i=0;i<28;i+=7)assert.equal(pack.entries.slice(i,i+7).filter(e=>e.workout!=='rest').length,count);
 const start=api.datePlus(today,150),logs=JSON.stringify(api.state.logs);
 api.applyPlanPackage(pack,start,true);
 if(kind==='foundations')assert.equal(api.state.workoutSchedule[start],'ezpz-workout');
 assert.equal(api.capturePlanPackage(pack.name,true).entries.length,28);
 assert.equal(JSON.stringify(api.state.logs),logs);
 api.state=prior;
}
console.log('PASS starter schedules, personalized portions, activation, export and retained logs');
{
 const prior=JSON.parse(JSON.stringify(api.state));
 const pack=api.starterPlanPackage('performance'),start=api.datePlus(today,230);
 const mine={...pack.workouts[0],id:'custom-made-by-me',title:'My upper body'};
 api.state.customWorkouts=[mine];
 pack.entries[0].goals={steps:9134,sleep:450,zone:7};
 api.applyPlanPackage(pack,start,true);
 const upper=api.state.workoutSchedule[start];
 assert.equal(upper,'ezpz-upper');
 assert.equal(api.state.workoutSchedule[api.datePlus(start,1)],'ezpz-lower');
 assert.deepEqual(api.state.customWorkouts.map(w=>w.id),[mine.id]);
 assert.deepEqual(api.personalWorkouts().map(w=>w.id),[mine.id]);
 assert.equal(api.capturePlanPackage(pack.name,true).entries[0].goals.steps,9134);
 const logs=JSON.stringify(api.state.logs);
 api.clearCurrentPlan();
 assert.deepEqual(api.personalWorkouts().map(w=>w.id),[mine.id]);
 assert.equal(JSON.stringify(api.state.logs),logs);
 // Simulate upgrading from Alpha 123. Never hide same-titled, user-edited sessions.
 const legacy={...pack.workouts[0],id:'custom-old-abc123-0',title:'Upper body strength',category:'Full Body',exercises:pack.workouts[0].exercises.map(({name},i)=>({name,sets:i<4?3:2,reps:i<3?'8–12':'10–15',unit:'reps',rest:i<3?90:60,side:false}))};
 api.state.customWorkouts.push(legacy);
 assert.deepEqual(api.personalWorkouts().map(w=>w.id),[mine.id]);
 legacy.exercises[0].sets=5;
 assert(api.personalWorkouts().some(w=>w.id===legacy.id));
 api.state=prior;
 console.log('PASS Performance activation and clear, personal and legacy ownership, day goals');
}

{
 const priorState=api.state;
 api.state={profile:priorState.profile,foodLog:[{date:today,name:'Logged lunch'}],logs:[{date:today,title:'Saved workout'}],weights:[],workoutLayoutVersion:2};
 const pack=api.starterPlanPackage('foundations');
 api.applyPlanPackage(pack,today,true,{saveIncoming:true});
 const id=api.state.activeSavedPlanId;
 const other=api.saveLibraryPlanDraft({...pack,name:'Another plan'});
 const before=JSON.stringify(api.state);
 assert.throws(()=>api.clearCurrentPlan(other),/changed/);
 assert.equal(JSON.stringify(api.state),before);
 fail=true;
 assert.throws(()=>api.clearCurrentPlan(id),/kept/);
 fail=false;
 assert.equal(JSON.stringify(api.state),before);
 api.clearCurrentPlan(id);
 const result=JSON.parse(disk);
 assert(!result.activeSavedPlanId&&!result.planName);
 assert.deepEqual(result.savedPlans.map(p=>p.id),[other]);
 assert.equal(Object.keys(result.mealPlan).length+Object.keys(result.workoutSchedule).length,0);
 assert.equal(result.logs[0].title,'Saved workout');
 assert.equal(result.foodLog[0].name,'Logged lunch');
 api.state=priorState;
 console.log('PASS end and delete only the active copy, reject stale IDs and roll back on failed storage');
}
