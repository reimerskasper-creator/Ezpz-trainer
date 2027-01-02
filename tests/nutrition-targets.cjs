const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../fitness.html'),'utf8'),scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n'),screen={innerHTML:''};
let stored=JSON.stringify({profile:{weight:80,height:180,age:35,sex:'male',days:3,goal:'maintain',level:'Beginner',equipment:'home'},logs:[],weights:[],foodLog:[{id:'kept',date:'2026-10-21',name:'Saved food',servings:1,macros:[300,20,40,7]}],workoutLayoutVersion:2}),fail=false;
const document={body:{dataset:{}},getElementById:id=>id==='screen'?screen:null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
const api=new Function('document','window','localStorage','fetch','console','alert',scripts+'\nreturn {splitMacros,target,adjustCalculatedProtein,cleanNutritionTargets,calculateNutritionTargets,normalizeNutritionAnswers,saveNutritionTargets,restoredState,nutritionActivities,nutritionTargetsPage,eat,foodDiary,home,get state(){return state}}')(document,{addEventListener(){},scrollTo(){}},{getItem:()=>stored,setItem:(k,v)=>{if(fail)throw Error('Storage full');stored=v}},()=>new Promise(()=>{}),{error(){}},()=>{});
const input={units:'metric',sex:'male',age:35,weight:80,height:180,context:'standard',goal:'maintain',pace:'gentle',activity:'moderate'};
const result=api.calculateNutritionTargets(input);assert.equal(result.resting,1755);assert.equal(result.maintenance,2720);assert.equal(result.factor,1.55);assert.equal(result.targets.protein,128);assert.equal(result.targets.calories,result.targets.protein*4+result.targets.carbs*4+result.targets.fat*9);
assert.equal(api.calculateNutritionTargets({...input,sex:'female'}).resting,1589);
assert.equal(api.calculateNutritionTargets({...input,age:45}).resting,1705);
assert.equal(api.calculateNutritionTargets({...input,height:190}).resting,1818);
assert.equal(api.calculateNutritionTargets({...input,weight:90}).resting,1855);
const imperial=api.calculateNutritionTargets({...input,units:'imperial',weight:80/0.45359237,height:180/2.54});assert.deepEqual(imperial.targets,result.targets);
let last=0;for(const activity of api.nutritionActivities){const r=api.calculateNutritionTargets({...input,activity:activity.id});assert(r.maintenance>last);last=r.maintenance;assert(r.targets.carbs>=0);assert(r.targets.calories>=1500)}
for(const activity of api.nutritionActivities)for(const sex of ['male','female'])for(const goal of ['lose','maintain','gain'])for(const pace of ['gentle','steady']){const r=api.calculateNutritionTargets({...input,activity:activity.id,sex,goal,pace});assert(r.targets);assert(api.cleanNutritionTargets(r.targets));assert.equal(r.targets.calories,r.targets.protein*4+r.targets.carbs*4+r.targets.fat*9)}
assert(api.calculateNutritionTargets({...input,goal:'lose'}).targets.calories<result.targets.calories);assert(api.calculateNutritionTargets({...input,goal:'gain'}).targets.calories>result.targets.calories);
for(const change of [{units:'wrong'},{sex:'other'},{age:17},{age:''},{height:0},{weight:'NaN'},{activity:''},{goal:'wrong'},{context:'wrong'}])assert.equal(api.calculateNutritionTargets({...input,...change}),null);
assert(api.calculateNutritionTargets({...input,context:'pregnancy'}).blocked);assert(api.calculateNutritionTargets({...input,context:'clinical'}).blocked);assert(api.calculateNutritionTargets({...input,weight:45,goal:'lose'}).blocked);
assert(api.calculateNutritionTargets({...input,sex:'female',weight:45,height:150,age:75,activity:'sedentary',goal:'maintain'}).floored);
const legacy=api.target();assert.equal(legacy.protein,128);const priorFood=JSON.stringify(api.state.foodLog),manual={protein:190,carbs:230,fat:80,calories:2400,source:'manual'};assert(api.saveNutritionTargets(manual));assert.deepEqual(api.target(),{protein:190,carbs:230,fat:80,calories:2400});assert.equal(JSON.stringify(api.state.foodLog),priorFood);
api.home();assert(screen.innerHTML.includes('2,400')||screen.innerHTML.includes('2400'));assert(api.foodDiary().includes(' / 2,400 kcal'));
assert.equal(api.cleanNutritionTargets({...manual,calories:2000}),null);assert.equal(api.cleanNutritionTargets({...manual,protein:-1}),null);assert.equal(api.cleanNutritionTargets({...manual,fat:Infinity}),null);assert.equal(api.cleanNutritionTargets({...manual,source:'arbitrary'}),null);
assert(api.saveNutritionTargets(result.targets,result.answers));assert.deepEqual(api.state.nutritionAssessment,result.answers);const restored=api.restoredState(JSON.parse(JSON.stringify(api.state)));assert.deepEqual(restored.nutritionTargets,result.targets);assert.deepEqual(restored.nutritionAssessment,result.answers);assert.equal(api.restoredState({...api.state,nutritionTargets:{...manual,calories:1}}).nutritionTargets,null);
const before=JSON.stringify(api.state);api.nutritionTargetsPage();api.eat();assert.equal(JSON.stringify(api.state),before,'Rendering and cancellation preserve state');assert(!screen.innerHTML.includes('eat-custom-open'));assert(screen.innerHTML.indexOf('diary-log-next')<screen.innerHTML.indexOf('recipe-search'));assert(screen.innerHTML.indexOf('data-home-diary')<screen.innerHTML.indexOf('recipe-search'));assert(screen.innerHTML.includes('data-go="nutrition-targets"'));
fail=true;assert.equal(api.saveNutritionTargets(manual),false);assert.equal(JSON.stringify(api.state),before,'Storage failure rolls back targets');
console.log('PASS: target math, activity/sex/age/size effects, unit conversion, goal adjustments, consistent calories, calculator limits, manual overrides, Home/diary integration, backups, no data loss, top logging and rollback');

const override=api.adjustCalculatedProtein(result.targets,280);
assert.equal(override.protein,280);
assert(override.protein*4/override.calories>.35);
assert.equal(override.calories,result.targets.calories);
assert.equal(override.fat,result.targets.fat);
assert.equal(override.carbs,result.targets.carbs+result.targets.protein-280);
assert.equal(api.adjustCalculatedProtein(result.targets,''),null);
assert.equal(api.adjustCalculatedProtein(result.targets,600),null);
fail=false;assert(api.saveNutritionTargets(override,result.answers));
assert.equal(api.target().protein,280);
console.log('PASS calculator protein override above 35%, carb balancing and saved targets');


const strength=api.calculateNutritionTargets({...input,activity:'high',focus:'strength'});
assert.deepEqual(strength.targets,{protein:176,fat:101,carbs:354,calories:3029,source:'calculator'});
assert.equal(api.splitMacros(3029,176,101).carbs,354);
assert.equal(api.splitMacros(3029,176,100).carbs,356.25);
assert.equal(api.splitMacros(1500,400,100),null);
for(const focus of ['strength','endurance','hybrid','general']){
 const x=api.calculateNutritionTargets({...input,focus});
 assert.equal(x.answers.focus,focus);
 assert.equal(x.maintenance,result.maintenance);
 assert(x.targets.protein*4<=x.targets.calories*.35+2);
}
console.log('PASS focus, fixed calories, carb remainder, negative carb rejection');
