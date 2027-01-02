const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('fitness.html','utf8');
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
const code=html.slice(html.indexOf('function validSplit151'),html.indexOf('function previewCover151'));
const test= new Function('assert',code+`
const day={breakfast:0,lunch:1,dinner:2,'extra-a':3,breakfastLocked:true,lunchLocked:true,dinnerLocked:true};
const state={mealPlan:{'01':{...day},'02':{...day},'03':{...day}}},source=JSON.stringify(state);
const planSettings=()=>({date:'02'}),plannedMeals=()=>state.mealPlan,foodDate=()=>'02',scheduleDays=()=>['01','02','03'],planMealSlots=()=>['breakfast','lunch','dinner','extra-a'],plannedRecipe=n=>Number.isInteger(n),planPortion=(d,s)=>d[s+'Portion']||1,plannedMealNutrition=(n,v=1)=>[[486,600,700,280][n]*v,30*v,55*v,20*v],planDayNutritionTargets=()=>({calories:2400,protein:160,carbs:250,fat:80}),foodEntries=()=>[{date:'03',plannedMealKey:'breakfast'}],homeMealKey=(k,s)=>s,mealPhoto=()=>'',safe=x=>x,planSlotLabel=s=>s;
const root={},err={},d={querySelector:s=>s==='.balance212'?root:err,setAttribute(){},close(){}},sheet150=()=>d,planner=()=>{};
let ok=false;const save=()=>ok;
const click=dataset=>root.onclick({target:{closest:()=>({dataset})}}),uncheck=slot=>root.onchange({target:{dataset:{slot},checked:false}});
preferences151();assert.match(root.innerHTML,/2,066/);uncheck('breakfast');uncheck('extra-a');click({preview:''});assert.match(root.innerHTML,/Protein/);assert.match(root.innerHTML,/Keep 1 serving/);assert.match(root.innerHTML,/data-apply/);click({cancel:''});assert.equal(JSON.stringify(state),source);
preferences151();click({mode:'all'});click({nav:'1'});assert.match(root.innerHTML,/data-slot="breakfast" disabled/);uncheck('lunch');click({preview:''});click({apply:''});assert.equal(JSON.stringify(state),source);assert.match(err.textContent,/Could not save/);ok=true;click({apply:''});assert.deepEqual(state.mealPlan['01'],day);assert.equal(state.mealPlan['03'].breakfastPortion,undefined);assert.equal(state.mealPlan['03'].lunchPortion,undefined);assert.ok(state.mealPlan['02'].dinnerPortion);
const a=draft151({breakfast:0,lunch:1},'02',[0,50,50,0]);assert.equal(a.breakfast,0);assert.equal(a.breakfastPortion,undefined);assert.equal(a.dinner,undefined);
preferences151();click({preview:''});state.mealPlan['02'].breakfastPortion=2;click({apply:''});assert.match(err.textContent,/changed/);
console.log('Checks passed');
`);
test(assert);
