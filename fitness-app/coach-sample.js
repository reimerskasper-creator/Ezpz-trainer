/* A built-in example uses the same package format as a coach's shared plan. */
function coachSamplePackage() {
 const movements=[
  ['Dumbbell bench press','bench','4_QuyfOCI5U',false],
  ['Goblet squat','squat','Elx2y-Qb1nM',false],
  ['Dumbbell Romanian deadlift','hinge','QFbZevA7dps',false],
  ['Single-arm dumbbell bench row','row','dFzUjzfih7k',true],
  ['Dead Bug','deadbug','bxn9FBrt4-A',true],
  ['Glute Bridge','bridge','SKOMwg1JLrU',false],
 ];
 const workouts=[],media={},backgrounds={};
 for(let week=0;week<2;week++){
  for(const [letter,order] of [['A',[0,1,3,2,4,5]],['B',[2,3,1,0,5,4]]]){
   const id='custom-coach-'+letter.toLowerCase()+'-'+(week+1);
   const exercises=order.map(index=>{
    const [name,photo,video,side]=movements[index];
    media[id+'|'+name]={photoId:'photo-coach-'+photo,videoUrl:'https://www.youtube.com/watch?v='+video};
    return {name,sets:index>=4?2:3,reps:String((index===1?12:index===4?8:10)+week),unit:'reps',rest:index>=4?45:90,side,...(index>=4?{load:false}:{})};
   });
   workouts.push({id,title:'Full-body strength '+letter,category:'Full Body',level:'Beginner',equipment:'Dumbbells and a flat bench',minutes:'45',photoId:'photo-coach-cover',exercises});
   backgrounds[id]='photo-coach-cover';
  }
 }
 const mealDays=[
  [[14,1.5],[16,1],[13,1.5],[0,.5]],
  [[14,1.5],[12,1],[13,1.5],[2,.5]],
  [[9,1.5],[6,1],[22,1.5],[14,.5]],
  [[14,1.5],[1,1],[5,1],[9,1]],
  [[14,1],[1,1],[22,1.5],[20,.5]],
 ];
 const meals=[...new Set(mealDays.flatMap(day=>day.map(([i])=>i)))].map(index=>({id:'meal-'+index,kind:'recipe',index,signature:JSON.stringify(recipes[index])}));
 const entries=Array.from({length:14},(_,day)=>{
  const weekday=day%7,week=Math.floor(day/7),training=[0,2,4].indexOf(weekday);
  const workout=training<0?'rest':'custom-coach-'+((week+training)%2?'b':'a')+'-'+(week+1);
  const slots=['breakfast','lunch','dinner','extra-snack'];
  const meals=Object.fromEntries(mealDays[[0,1,2,1,3,4,0][weekday]].map(([index,portion],i)=>[slots[i],{id:'meal-'+index,portion,...(i===3?{label:'Snack'}:{})}]));
  return {workout,meals};
 });
 return validatePlanPackage({
  format:'ezpz-plan',version:2,name:'Coach Sample Plan',days:14,
  nutritionTargets:[2400,190,230,80],
  entries,workouts,meals,media,backgrounds,coverPhotoId:'photo-coach-cover',
  photos:coachSamplePhotos,
 },true);
}

/* Built-in plans use the existing editable, shareable plan package format.
   Meals are portioned toward the user's own targets; they are not logged automatically. */
function starterWorkouts(performance){
 const gym=(id,title,category,names)=>planWorkoutDefinition({title,category,level:'Intermediate',equipment:'Gym equipment',minutes:'40–50',exercises:names.map((name,i)=>({name,sets:i<4?3:2,reps:i<3?'8–12':'10–15',unit:'reps',rest:i<3?90:60,side:false}))},id);
 return performance?[
  gym('custom-ezpz-performance-upper','Upper body strength','Full Body',['Dumbbell Bench Press','Lat Pulldown','Seated Dumbbell Shoulder Press','Chest-Supported Dumbbell Row','Standing Dumbbell Curl','Rope Triceps Pushdown']),
  gym('custom-ezpz-performance-lower','Lower body strength','Leg',['45-Degree Leg Press','Dumbbell Romanian Deadlift','Lying Machine Leg Curl','Machine Leg Extension','Seated Calf Raise','Dead Bug'])
 ]:[planWorkoutDefinition(ezpzWorkout,'custom-ezpz-foundations')];
}
function starterPlanPackage(kind){
 if(!['foundations','performance'].includes(kind))throw Error('Unknown EZPZ starter plan');
 const performance=kind==='performance';
 const workouts=starterWorkouts(performance);
 const media={},backgrounds={};
 const menu=[
  [0,1,5,15],[2,4,6,10],[23,3,7,15],[10,12,8,0],
  [14,16,13,15],[9,1,22,20],[0,4,21,10]
 ];
 const mealIds=[...new Set(menu.flat())];
 const meals=mealIds.map(index=>({id:'meal-'+index,kind:'recipe',index,signature:JSON.stringify(recipes[index])}));
 const goals=target(),targets=[goals.calories,goals.protein,goals.carbs,goals.fat];
 const portions=[.5,1,1.5,2,2.5,3];
 const optimized=new Map();
 const entries=Array.from({length:28},(_,day)=>{
  const weekday=day%7,week=Math.floor(day/7);
  const workout=performance?([0,3].includes(weekday)?workouts[0].id:[1,4].includes(weekday)?workouts[1].id:'rest'):([0,2,4].includes(weekday)?workouts[0].id:'rest');
  const indexes=menu[(weekday+week)%menu.length],nutrients=indexes.map(i=>nutrition(recipes[i].ingredients,1));
  let best=[1,1,1,.5],error=Infinity;
  // A bounded search over supported portion sizes, with extra emphasis on protein in Performance.
  if(optimized.has(indexes))best=optimized.get(indexes);
  else for(const a of portions)for(const b of portions)for(const c of portions)for(const d of portions){
   const candidate=[a,b,c,d],total=targets.map((_,i)=>nutrients.reduce((n,v,j)=>n+v[i]*candidate[j],0));
   const score=targets.reduce((n,g,i)=>n+(g>0?Math.pow((total[i]-g)/g,2)*([3,performance?2:1,1,1][i]):0),0)+.005*candidate.reduce((n,v)=>n+Math.pow(v-1,2),0);
   if(score<error){best=candidate;error=score}
  }
  optimized.set(indexes,best);
  const slots=['breakfast','lunch','dinner','extra-snack'];
  return {workout,meals:Object.fromEntries(indexes.map((index,i)=>[slots[i],{id:'meal-'+index,portion:best[i],...(i===3?{label:'Snack'}:{})}]))};
 });
 const raw={format:'ezpz-plan',version:2,card:{gallery:performance?1:0,level:performance?'Intermediate':'Beginner',glow:performance?'mint':'gold',subtitle:performance?'Strength & fitness':'Beginner friendly',zone:7},name:performance?'EZPZ Performance':'EZPZ Foundations',days:28,entries,workouts,meals,media,backgrounds,photos:{}};
 return validatePlanPackage(raw,true);
}
