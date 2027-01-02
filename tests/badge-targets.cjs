const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(process.argv[2]||'fitness-app/progress-design.js','utf8');
const datePlus=(date,n)=>new Date(Date.parse(date)+86400000*n).toISOString().slice(0,10);
const start='2026-12-01',day=i=>datePlus(start,i);
let today=day(6),plan=null;
const state={progressGoals:{targets:{training:6}},workoutSchedule:{[day(2)]:'old'},extraWorkouts:{},includeStepsInOverall:true};
const rows={},sleep={},zone={},bank={goals:{},applied:{}};
for(let i=0;i<15;i++){
 const d=day(i);
 rows[d]={logs:i<6?[{},{}]:[],imports:[],food:[{}]};
 sleep[d]=420;zone[d]=i!==0;bank.applied[d]=100;
}
const ctx={state,datePlus,validPlanDate:()=>true,foodDate:()=>today,activeGoalPlan:()=>plan,
 weeklyWorkoutTarget:()=>plan?.training||6,plannedRecovery:()=>true,wellnessIndex:()=>({}),
 currentTrendContext:()=>({rows:d=>rows[d],now:new Date('2026-12-31'),sleep,zone}),
 stepBankLedger:()=>bank,trendMeasurement:()=>({value:5900}),effectiveStepGoal:()=>6000,
 effectiveSleepGoal:()=>420,dailyTrainingSummary:(now,d,r)=>({percent:r.logs.some(x=>!x.partial)?100:0}),
 eatScore:()=>100,summarizeFoodRows:()=>({}),target:()=>({})};
vm.runInNewContext(src.slice(src.indexOf('function badgeDayResults'),src.indexOf('function streakAchievements')),ctx);
function read(id='training',saved=[]){
 const days=ctx.badgeDayResults(start),current=days.pop();
 return ctx.badgeStreak(days,id,saved,datePlus(today,-1),current);
}
assert.equal(read().label,'6 / 6 workouts');
assert.equal(read().earned.length,0);
assert.equal(read('zone').label,'6 / 7 check-ins');
assert.equal(read('ezpz').count,5);
zone[start]=true;
for(const id of ['sleep','steps','calories','ezpz'])assert.equal(read(id).count,6);
plan={training:3,weekStart:day(5)};
assert.equal(read().label,'2 / 3 workouts');
rows[today].imports.push({end:'2026-12-07T12:00:00Z'});
assert.equal(read().label,'3 / 3 workouts');
plan=null;
today=day(7);
const award=read();
assert.equal(award.earned.join(),day(6));
assert.equal(award.label,'0 / 6 workouts');
for(const id of ['sleep','steps','calories','ezpz'])assert.equal(read(id).earned.join(),day(6));
rows[today].logs=[{partial:true},...Array(8).fill({})];
assert.equal(read('training',award.earned).label,'6 / 6 workouts');
today=day(13);
assert.equal(read('training',award.earned).earned.length,1);
today=day(14);
assert.equal(read('training',award.earned).earned.join(),[day(6),day(13)].join());
rows[today].logs=[{partial:true}];
assert.equal(read('training',[day(6),day(13)]).label,'0 / 6 workouts');
console.log('All six badge calculations passed');
