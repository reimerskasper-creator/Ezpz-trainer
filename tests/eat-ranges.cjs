const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=path=>fs.readFileSync(path,'utf8');
const html=read('fitness.html'),progress=read('fitness-app/progress-design.js'),food=read('fitness-app/food-flow-design.js');
for(const [,code] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(code.trim()&&!code.trim().startsWith('{'))new vm.Script(code);
const between=(s,a,b)=>s.slice(s.indexOf('function '+a+'('),s.indexOf('function '+b+'(',s.indexOf('function '+a+'(')));
const line=name=>html.split('\n').find(x=>x.startsWith('function '+name+'('));
const goals={calories:2320,protein:170,carbs:230,fat:80},totals=[2314,173,221,84];
const state={includeStepsInOverall:true,profile:{days:3},progressGoals:{targets:{zone:4}},workoutSchedule:{}};
const ctx={state,foodDate:()=> '2026-12-30',target:()=>goals,weeklyWorkoutTarget:()=>3,validPlanDate:()=>true,
 effectiveSleepLog:()=>({'2026-12-30':460}),effectiveSleepGoal:()=>450,stepCompletion:()=>100,zonePercent:()=>100,
 plannedRecovery:d=>state.workoutSchedule[d]==='rest',activeGoalPlan:()=>null,wellnessIndex:()=>({}),
 stepBankLedger:()=>({applied:credits}),effectiveStepGoal:()=>10000,trendMeasurement:()=>({value:9000}),nutritionSource:()=>'local',
 dailyTrainingSummary:(now,d,rows)=>({percent:!rows||rows.logs.length?100:0}),currentTrendContext:()=>context};
const credits={},context={sleep:{},zone:{},rows:d=>({logs:state.workoutSchedule[d]==='gym'?[{}]:[],imports:[],food:[{macros:totals}]})};
vm.runInNewContext([between(html,'eatRange','habitRing'),...['datePlus','foundationParts','foundationScore','summarizeFoodRows'].map(line),between(html,'macroBadge','macroHint'),html.slice(html.indexOf('function macroHint('),html.indexOf('\n}',html.indexOf('function macroHint('))+2),between(food,'chefAdvice201','chefMenu201'),between(progress,'badgeDayResults','streakAchievements')].join('\n'),ctx);
const summary={totals,missing:[false,false,false,false],entries:[{}]},h={food:summary,goals};
assert.equal(ctx.foundationScore(ctx.foundationParts(h)),100);
assert.equal(ctx.macroHint(h,[100,100,100,100,100]),null);
assert.match(ctx.chefAdvice201(summary,goals,[],()=>[]).text,/All targets in range/);
for(const [i,lo,hi] of [[0,2204,2436],[1,162,310],[2,207,253],[3,72,88]]){
 for(const v of [lo-1,lo,hi,hi+1]){
  const t=totals.slice();t[i]=v;
  const ok=v>=lo&&(i===1||v<=hi);
  assert.equal(ctx.macroCompletion(t,goals)===100,ok);
  if(i)assert.equal(ctx.macroBadge({totals:t},Object.values(goals)[i],i,true).includes('✓'),ok);
 }
 const missing=[];missing[i]=true;assert.ok(ctx.macroCompletion(totals,goals,missing)<100);
}
for(let i=0;i<7;i++){
 const date=ctx.datePlus('2026-12-23',i);
 state.workoutSchedule[date]=[0,2,4].includes(i)?'gym':'rest';
 context.zone[date]=i<4;context.sleep[date]=460;credits[date]=1000;
}
const days=ctx.badgeDayResults('2026-12-23');
const earned=(id,rows=days,saved=[])=>ctx.badgeStreak(rows,id,saved,'2026-12-29').earned.length;
for(const id of ['calories','training','zone','steps'])assert.equal(earned(id),1,id);
assert.equal(earned('ezpz'),0);
assert.equal(earned('ezpz',days.map(d=>({...d,ezpz:true}))),1);
assert.equal(earned('steps',days,['2026-12-29']),1);
assert.equal(earned('training',days.map(d=>({...d,sessions:0}))),0);
assert.equal(earned('zone',days.map(d=>({...d,zone:false}))),0);
credits['2026-12-24']=999;
assert.equal(earned('steps',ctx.badgeDayResults('2026-12-23')),0);
console.log('Eat, chef, Overall, weekly goals, recovery and Step Bank passed');
