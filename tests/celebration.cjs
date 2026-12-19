const fs=require('node:fs'),assert=require('node:assert/strict');const source=fs.readFileSync(require('node:path').join(__dirname,'../fitness.html'),'utf8'),scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n'),screen={innerHTML:''};
const seed={profile:{goal:'maintain',level:'Beginner',equipment:'gym',days:3,age:35,weight:80,height:180,sex:'male'},logs:[],weights:[],foodLog:[],workoutLayoutVersion:2,homePanels:{insights:false,steps:true},homeSectionOrder:['insights','steps','todayWorkout','nutrition','workouts','meals','week','weight']};
const doc={body:{dataset:{}},getElementById:id=>id==='screen'?screen:null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};const api=new Function('document','window','localStorage','fetch','console','alert',scripts+';return {calorieAwareness,trainingMode,foundationScore,macroCompletion,macroHint,recapTime,sessionRecapMarkup,recap(log){lastSessionRecap=log;state.logs.push(log);return sessionRecapMarkup()},foodDiary,home,render,cleanHomePanels,restoredState,get state(){return state},setTab(v){tab=v}}')(doc,{addEventListener(){},scrollTo(){}},{getItem:()=>JSON.stringify(seed),setItem(){throw Error('Rendering must not write')}},()=>new Promise(()=>{}),{error(){}},()=>{});
const h={food:{entries:[{}],totals:[2005,155,235,54]},goals:{calories:2000,protein:128,carbs:228,fat:64}},p=[(2+54/64)/3*100,100,100,100,100];
assert.equal(api.foundationScore(p),99);
assert.equal(api.foundationScore([99.99,100,100,100]),99);
assert.equal(api.foundationScore([100,100,100,100]),100);
assert.equal(api.macroCompletion(h.food.totals,h.goals),95);
assert.equal(api.macroCompletion([2000,128,228,63.99],h.goals),99);
assert.match(api.macroHint(h,p).line,/10 g of fat left. 5 kcal over/);
for(const [i,name] of ['protein','carbs','fat'].entries()){
 const t=structuredClone(h);t.food.totals=[1500,128,228,64];t.food.totals[i+1]-=10;
 assert(api.macroHint(t,p).line.includes('10 g of '+name));
}
assert.equal(api.recapTime(8),'8 sec');assert.equal(api.recapTime(1924),'32 min 4 sec');
const log={date:new Date().toISOString(),elapsedMinutes:8/60,title:'EZPZ Anywhere',exercises:[{name:'Bodyweight Squat',sets:[{reps:10,kg:0,done:true}]}]};
let result=api.recap(log);assert(result.includes('Exercises')&&!result.includes('0 kg')&&result.includes('Primary')&&result.includes('victory.webp'));
api.state.sleepSpace={ghost:false};assert(!api.sessionRecapMarkup().includes('victory.webp'));
assert(api.foodDiary().includes('g left'));console.log('PASS recap, macro tips, scoring, diary and ghost preference');

assert.equal(api.trainingMode(),'all');
const notice=(kcal,missing=false)=>api.calorieAwareness({entries:[{}],missing:[missing],totals:[kcal]},{calories:2000},'2026-12-18');
assert.deepEqual([1900,2005,2100,2101,2301,8553].map(n=>notice(n).level),[0,0,0,1,2,3]);
assert.equal(notice(8553,true),null);
api.state.calorieNoticeDay='2026-12-18';assert.equal(notice(8553).seen,true);
