const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const scripts=[...fs.readFileSync(path.join(__dirname,'../fitness.html'),'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n'),screen={innerHTML:''};let fail=false,writes=0,stored=JSON.stringify({profile:{goal:'maintain',level:'Beginner',equipment:'home',days:3,age:35,weight:80,height:180,sex:'male'},logs:[],weights:[],foodLog:[],workoutLayoutVersion:2});
const clickListeners=[];
const document={body:{dataset:{}},getElementById:id=>id==='screen'?screen:null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(type,handler){if(type==='click')clickListeners.push(handler)}};
const api=new Function('document','window','localStorage','fetch','console','alert',scripts+'\nreturn {withTrendSnapshot,trendData,datePlus,stepBankLedger,stepSettingsWithGoal,stepCompletion,movementMini,saveSleep,foodDate,home,sleepPage,movementPage,connectedAppsPage,restoredState,importWellnessBatch,previewWellnessImport,selectedWellnessRecord,effectiveSleepLog,chooseWellnessSource,saveManualMovement,normalizeWellnessRecord,get state(){return state}}')(document,{addEventListener(){},scrollTo(){}},{getItem:()=>stored,setItem:(k,v)=>{if(fail)throw Error('full');writes++;stored=v}},()=>new Promise(()=>{}),{error(){}},()=>{});
const date=api.foodDate(),older='2026-01-01T12:00:00Z',newer='2026-01-02T12:00:00Z';
const rec=(metric,value,extra={})=>({metric,date,source:'whoop',externalId:metric+'-'+date,unit:{steps:'count',sleep:'minutes',activeCalories:'kcal',totalCalories:'kcal'}[metric],value,updatedAt:older,...extra});
const batch=(...records)=>({version:1,records});
const before=JSON.stringify(api.state);api.home();assert(screen.innerHTML.includes('Your steps'));api.movementPage();assert(screen.innerHTML.includes('Not logged'));api.connectedAppsPage();assert(screen.innerHTML.includes('Health Connect imports require the EZPZ Android app'));assert(!screen.innerHTML.includes('Connection setup comes next.'));assert(screen.innerHTML.includes('data-account="whoop-connect"'));assert(!screen.innerHTML.includes('Apple Health'));assert.equal(JSON.stringify(api.state),before);assert.equal(api.selectedWellnessRecord('steps',date),null);
const incoming=batch(rec('steps',5000),rec('sleep',450,{deepMinutes:80,remMinutes:95}));
let n=writes;assert.equal(api.previewWellnessImport(incoming).added,2);assert.equal(writes,n);assert.equal(api.importWellnessBatch(incoming).added,2);assert.equal(api.selectedWellnessRecord('sleep',date).deepMinutes,80);assert.equal(api.effectiveSleepLog()[date],450);assert.equal(api.state.sleepLog,undefined);
n=writes;assert.equal(api.importWellnessBatch(incoming).unchanged,2);assert.equal(writes,n);assert.equal(api.state.wellnessRecords.length,2);
assert.equal(api.importWellnessBatch(batch(rec('steps',6000,{updatedAt:newer}))).updated,1);assert.equal(api.importWellnessBatch(batch(rec('steps',5000))).stale,1);assert.equal(api.selectedWellnessRecord('steps',date).value,6000);
let snapshot=JSON.stringify(api.state);assert.equal(api.importWellnessBatch(batch(rec('steps',9999,{updatedAt:newer}))).ok,false);assert.equal(JSON.stringify(api.state),snapshot);
for(const bad of [rec('activeCalories',410),rec('totalCalories',2100),rec('sleep',400,{deepMinutes:250,remMinutes:200}),rec('steps',2.5),rec('steps',-1),rec('steps',1,{date:'2999-01-01'}),rec('sleep',NaN),rec('steps',1,{unit:'minutes'}),rec('steps',1,{source:'manual'}),rec('steps',1,{source:'<script>'}),rec('activeCalories',1,{deepMinutes:0})]){snapshot=JSON.stringify(api.state);assert.equal(api.importWellnessBatch(batch(rec('steps',7000,{updatedAt:'2026-01-03T12:00:00Z'}),bad)).ok,false);assert.equal(JSON.stringify(api.state),snapshot)}
assert(api.saveManualMovement(date,{steps:'0',activeCalories:'0',totalCalories:'',stepGoal:'6500'}));assert.equal(api.selectedWellnessRecord('steps',date).value,0);assert.equal(api.state.wellnessSettings.stepGoal,6500);
assert(api.chooseWellnessSource('steps',date,'whoop'));assert.equal(api.selectedWellnessRecord('steps',date).value,6000);assert(api.chooseWellnessSource('steps',date,'manual'));assert.equal(api.selectedWellnessRecord('steps',date).value,0);
assert(api.saveSleep(date,7,0,8,0));assert.equal(api.effectiveSleepLog()[date],420);assert.equal(api.selectedWellnessRecord('sleep',date).deepMinutes,undefined);assert(api.chooseWellnessSource('sleep',date,'whoop'));assert.equal(api.effectiveSleepLog()[date],450);assert.equal(api.state.sleepLog[date],420);api.sleepPage();assert(screen.innerHTML.includes('Sleep stages'));assert(screen.innerHTML.includes('1h 20m'));assert(api.saveSleep(date,6,30,8,0));assert.equal(api.effectiveSleepLog()[date],390);assert.equal(api.state.wellnessRecords.find(r=>r.metric==='sleep').value,450);
assert(api.chooseWellnessSource('totalCalories',date,'manual'));assert.equal(api.selectedWellnessRecord('totalCalories',date),null);assert.equal(api.chooseWellnessSource('steps',date,'missing'),false);
const restored=api.restoredState(JSON.parse(stored));assert.deepEqual(restored.wellnessRecords,[...api.state.wellnessRecords].sort((a,b)=>(a.metric+'|'+a.date+'|'+a.source).localeCompare(b.metric+'|'+b.date+'|'+b.source)));assert.deepEqual(restored.wellnessChoices,api.state.wellnessChoices);assert.deepEqual(restored.wellnessSettings,api.state.wellnessSettings);
snapshot=JSON.stringify(api.state);fail=true;assert.equal(api.saveManualMovement(date,{steps:200,stepGoal:5000}),false);assert.equal(JSON.stringify(api.state),snapshot);assert.equal(api.importWellnessBatch(batch(rec('steps',8000,{updatedAt:'2026-01-04T12:00:00Z'}))).ok,false);assert.equal(JSON.stringify(api.state),snapshot);assert.equal(api.chooseWellnessSource('steps',date,'whoop'),false);assert.equal(JSON.stringify(api.state),snapshot);fail=false;
// Revised dates move a provider record rather than counting it on both days.
const yesterday=new Date(date+'T12:00:00Z');yesterday.setUTCDate(yesterday.getUTCDate()-1);const past=yesterday.toISOString().slice(0,10);
assert(api.importWellnessBatch(batch(rec('steps',2000,{source:'garmin',externalId:'moved',date:past}))).ok);assert(api.importWellnessBatch(batch(rec('steps',3000,{source:'garmin',externalId:'moved',updatedAt:newer}))).ok);assert(!api.state.wellnessRecords.some(r=>r.source==='garmin'&&r.date===past));assert.equal(api.state.wellnessRecords.find(r=>r.source==='garmin').value,3000);
snapshot=JSON.stringify(api.state);n=writes;api.home();api.sleepPage();api.movementPage();api.connectedAppsPage();assert.equal(JSON.stringify(api.state),snapshot);assert.equal(writes,n);
assert.equal(api.importWellnessBatch(batch(rec('steps',1),rec('steps',2))).ok,false);assert.equal(api.importWellnessBatch(batch(rec('steps',1,{externalId:'same',date:past}),rec('steps',1,{externalId:'same'}))).ok,false);assert.equal(api.normalizeWellnessRecord(rec('steps',1,{updatedAt:'2026-01-01T12:00:00'})),null);assert.equal(api.saveManualMovement(date,null),false);
console.log('PASS: wellness totals, optional stages, missing versus zero, source choices, manual preservation, revised imports, idempotency, atomic validation, backup, read-only views and storage rollback');

// Bank only completed dates, apply explicit credit and reconcile late source updates.
const dayBeforePast=new Date(past+'T12:00:00Z');
dayBeforePast.setUTCDate(dayBeforePast.getUTCDate()-1);
const start=dayBeforePast.toISOString().slice(0,10);
api.state.wellnessSettings={stepGoal:10000};
assert.equal(api.stepBankLedger().enabled,false);
assert(!api.movementMini().includes('data-open-step-bank'));
api.state.wellnessSettings={stepGoal:10000,stepBank:{rules:{[start]:{goal:10000,enabled:true}},requests:{}}};
assert(api.saveManualMovement(start,{steps:15000,stepGoal:10000}));
assert(api.saveManualMovement(past,{steps:12000,stepGoal:10000}));
assert(api.saveManualMovement(date,{steps:5999,stepGoal:10000}));
assert.equal(api.stepBankLedger().balance,4000);
assert.equal(api.stepBankLedger().available,4000);
assert(api.saveManualMovement(date,{steps:6000,stepGoal:10000}));
assert.equal(api.stepBankLedger().available,4000);
api.movementPage();
assert(screen.innerHTML.includes('Use 4,000 to reach goal</button></section>'));
assert.match(screen.innerHTML,/4,000 \/ 4,000<\/strong> steps saved/);
api.state.wellnessSettings.stepBank.requests[date]=4000;
assert.equal(api.stepBankLedger().balance,0);
assert.equal(api.stepCompletion(),100);
assert.equal(api.selectedWellnessRecord('steps',date).value,6000);
assert(api.movementMini().includes('0 left in Step Bank'));
api.movementPage();
assert(screen.innerHTML.includes('6,000 walked + <strong>4,000 banked'));
assert(!screen.innerHTML.includes('data-use-step-bank'));
assert(api.saveManualMovement(date,{steps:8000,stepGoal:10000}));
assert.equal(api.stepBankLedger().applied[date],2000);
assert.equal(api.stepBankLedger().balance,2000);
assert.deepEqual(api.restoredState(JSON.parse(stored)).wellnessSettings,api.state.wellnessSettings);
assert(api.saveManualMovement(date,{steps:12000,stepGoal:10000}));
assert.equal(api.stepBankLedger().balance,4000);
assert.equal(api.stepBankLedger().applied[date],undefined);
api.state.wellnessSettings=api.stepSettingsWithGoal(10000,false);
assert(!api.movementMini().includes('data-open-step-bank'));
assert.equal(api.stepBankLedger().balance,4000);
console.log('PASS: Step Bank opt-in, prior-day deposits, 40% balance cap, sync reconciliation, backup and Home badge');

const useBank=mode=>{
 const target={closest:selector=>selector==='[data-use-step-bank]'?{dataset:{useStepBank:mode}}:null};
 for(const listener of clickListeners)listener({target});
};
api.state.wellnessSettings=api.stepSettingsWithGoal(10000,true);
delete api.state.wellnessSettings.stepBank.requests[date];
assert(api.saveManualMovement(date,{steps:8000,stepGoal:10000}));
api.movementPage();
assert(screen.innerHTML.includes('Use 2,000 to reach goal'));
assert(screen.innerHTML.includes('Use all 4,000 banked steps'));
useBank('top-up');
assert.equal(api.stepBankLedger().balance,2000);
assert.equal(api.stepBankLedger().applied[date],2000);
assert(screen.innerHTML.includes('10,000</strong><small>steps counted'));
api.state.wellnessSettings=api.stepSettingsWithGoal(10000,false);
assert.equal(api.stepCompletion(),80);
assert.equal(api.stepBankLedger().balance,2000);
api.state.wellnessSettings=api.stepSettingsWithGoal(10000,true);
assert.equal(api.stepBankLedger().applied[date],2000);
assert(api.saveManualMovement(date,{steps:17858,stepGoal:10000}));
assert.equal(api.stepBankLedger().applied[date],2000);
useBank('all');
assert.equal(api.stepBankLedger().balance,0);
assert(screen.innerHTML.includes('21,858</strong><small>steps counted'));
assert(screen.innerHTML.includes('17,858 walked + <strong>4,000 banked'));
assert(api.movementMini().includes('21,858<small> steps'));assert(api.movementMini().includes('4,000 from Step Bank'));
assert.deepEqual(api.restoredState(JSON.parse(stored)).wellnessSettings,api.state.wellnessSettings);

api.state.wellnessSettings={stepGoal:10000,stepBank:{rules:{[start]:{goal:10000,enabled:true},[past]:{goal:10000,enabled:false},[date]:{goal:10000,enabled:true}},transfers:{[past]:4000}}};
assert(api.saveManualMovement(past,{steps:6000,stepGoal:10000}));
assert.equal(api.stepBankLedger().balance,0);
assert.equal(api.stepBankLedger().available,0);
assert.equal(api.stepBankLedger().applied[date],undefined);
console.log('PASS: Step Bank top-up, full withdrawal, toggle, later sync, combined display and next-day balance');

// A withdrawal blocks that day's deposit, even when the user walks well past goal.
const earned=api.datePlus(start,-1);
api.state.wellnessSettings={
 stepGoal:10000,
 stepBank:{rules:{[earned]:{goal:10000,enabled:true}},transfers:{[start]:4000}}
};
assert(api.saveManualMovement(earned,{steps:14000,stepGoal:10000}));
assert(api.saveManualMovement(start,{steps:19404,stepGoal:10000}));
assert(api.saveManualMovement(past,{steps:10000,stepGoal:10000}));
assert(api.saveManualMovement(date,{steps:514,stepGoal:10000}));
assert.equal(api.stepBankLedger().applied[start],4000);
assert.equal(api.stepBankLedger().balance,0);
assert.equal(api.stepBankLedger().available,0);
for(const period of ['week','month']){
 const data=api.trendData('steps',period);
 assert.equal(data.points.find(point=>point.date===start).value,19404);
}

api.state.wellnessSettings.stepBank.transfers[start]=2000;
assert.equal(api.stepBankLedger().balance,2000);
assert(api.saveManualMovement(past,{steps:12000,stepGoal:10000}));
assert.equal(api.stepBankLedger().balance,4000);
console.log('PASS: withdrawals pause deposits, unused steps carry forward, later surplus refills and averages use walked steps');

const period={periodStart:earned+'T00:00:00Z',periodEnd:start+'T00:00:00Z',stepBasis:'whoop-period',source:'whoop-health-connect'};
api.state.wellnessSettings={stepBank:{rules:{[earned]:{goal:10000,enabled:true}}}};
api.state.wellnessRecords=[earned,start].map(d=>rec('steps',11500,{...period,date:d,externalId:d}));
api.state.wellnessChoices={};
assert.equal(api.stepBankLedger().balance,1500);
assert.equal(api.stepBankLedger().balance,1500);

// The same closed WHOOP period can be dated differently by its two transports.
api.state.wellnessRecords[0]=rec('steps',11500,{date:earned,cycleOpen:false,cycleStart:period.periodStart,cycleEnd:period.periodEnd});
assert.equal(api.stepBankLedger().balance,1500);
api.state.wellnessRecords[0].value=12000;
assert.equal(api.stepBankLedger().balance,2000);
api.state.foodLog=[{date:past,macros:[420,20,40,20]}];
const read=()=>api.trendData('calories','week').value;
api.withTrendSnapshot(()=>{assert.equal(read(),420);assert.equal(read(),420)});
api.state.foodLog[0].macros[0]=510;
assert.throws(()=>api.withTrendSnapshot(()=>{assert.equal(read(),510);throw Error('interrupt')}),/interrupt/);
api.state.foodLog[0].macros[0]=620;
assert.equal(read(),620);
console.log('PASS: WHOOP cross-source period reconciliation and fresh Progress totals after edits and interrupted renders');

// Alpha 193. A selected day owns its targets, and corrected logs stay live.
{
 const sut=new Function('document','window','localStorage','fetch','console','alert',scripts+';return {get state(){return state},foodDate,datePlus,save,commitPlanChange,stepCompletion,workoutMatches,activeImportedWorkouts,saveManualMovement,trendDayData,foundationCompletion,foodSummary,target,effectiveSleepGoal,diary(day){diarySelectedDate=day;return foodDiary()}}')(document,{addEventListener(){},scrollTo(){}},{getItem:()=>JSON.stringify({profile:{goal:'maintain',equipment:'home',days:3,age:35,height:180,weight:80,sex:'male'},logs:[],weights:[],workoutLayoutVersion:2}),setItem(){}},()=>new Promise(()=>{}),{error(){}},()=>{});
 const s=sut.state,now=sut.foodDate(),past=sut.datePlus(now,-2);
 Object.assign(s,{plannerStart:past,plannerDays:7,planName:'Accuracy',planDailyGoals:{[past]:{targets:[2000,150,215,60],sleep:420},[now]:{targets:[2400,150,270,80],sleep:480,steps:10000}},
 foodLog:[{date:past,id:'old',name:'Meal',servings:1,macros:[1800,120,195,60]},{date:now,id:'new',name:'Meal',servings:1,macros:[2400,150,270,80]}],
 sleepLog:{[now]:480},zoneLog:{[now]:true},workoutSchedule:{[now]:'rest'},includeStepsInOverall:true,
 wellnessSettings:{stepGoal:10000,stepBank:{rules:{[past]:{goal:10000,enabled:true}},transfers:{[now]:2000}}}});
 assert.match(sut.diary(past),/200 kcal remaining/);
 assert(sut.saveManualMovement(past,{steps:12000,stepGoal:10000}));
 assert(sut.saveManualMovement(now,{steps:8000,stepGoal:10000}));
 assert.equal(sut.stepCompletion(),100);
 assert.equal(sut.foundationCompletion({food:sut.foodSummary(),goals:sut.target()}),100);
 assert.equal(sut.trendDayData(now).overall,100);
 assert.equal(sut.trendDayData(now).steps,8000);
 s.wellnessSettings.stepBank={};s.planDailyGoals[now].steps=8000;
 assert.equal(sut.trendDayData(now).overall,100);
 sut.commitPlanChange(()=>{delete s.planDailyGoals;delete s.planName});
 assert.equal(sut.target(past).calories,2000);
 assert.equal(sut.effectiveSleepGoal(past),420);
 s.foodLog[0].macros[0]=1700;
 assert.match(sut.diary(past),/300 kcal remaining/);
 const end=past+'T14:00:00Z';
 s.importedWorkouts=['whoop','whoop-health-connect'].map(source=>({source,externalId:'demo',date:past,start:past+'T13:30:00Z',end,title:'Upper Body',durationMinutes:30,updatedAt:end}));
 assert.equal(sut.activeImportedWorkouts().length,1);
 Object.assign(s.importedWorkouts[1],{end:past+'T14:00:01Z',durationMinutes:30+1/60});
 assert.equal(sut.activeImportedWorkouts().length,1);
 const mirror=sut.workoutMatches(true).pairs[0].id;
 s.workoutMatches={[mirror]:'both'};
 assert.equal(sut.activeImportedWorkouts().length,2);
 s.workoutMatches={};
 s.logs=[{date:end,title:'Upper Body',workoutId:'upper',exercises:[{sets:[{reps:'8',done:true}]}],elapsedMinutes:30}];
 const local=sut.workoutMatches(true).pairs.find(x=>x.local);
 assert.equal(sut.trendDayData(past).training,2);
 s.workoutMatches[local.id]='one';
 assert.equal(sut.trendDayData(past).training,1);
 assert.equal(s.importedWorkouts.length,2);
 s.logs=[];
 assert.equal(sut.activeImportedWorkouts().length,1);
 Object.assign(s.importedWorkouts[1],{start:past+'T14:00:00Z',end:past+'T14:30:00Z',durationMinutes:30});
 assert.equal(sut.activeImportedWorkouts().length,2);
 console.log('PASS daily targets, raw walking vs Overall, reversible workout matches');
}
