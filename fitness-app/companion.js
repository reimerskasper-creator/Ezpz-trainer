// Recompute from today's diary and tracker selections. No extra records or network calls.
(()=>{
 let library;
 function protein(summary,goals){
  const value=summary.totals[1],goal=goals.protein;
  if(!summary.entries.length||summary.missing[1]||!Number.isFinite(value)||!(goal>0))return null;
  const left=Math.max(0,Math.ceil(goal-value)),percent=left?Math.min(99,Math.round(value/goal*100)):100;
  return {left,percent,summary:left?percent+'% of protein goal · '+left+' g left':'Protein goal met. Chef’s hat off to you!'};
 }
 function idea(summary,goals){
  const p=protein(summary,goals);
  if(!p?.left||summary.missing.some(Boolean))return null;
  const [kcal,,carbs,fat]=summary.totals;
  const budget=goals.calories-kcal;
  if(!(budget>0))return null;
  library??=recipes.map((r,i)=>({i,name:r.name,macros:nutrition(r.ingredients)}));
  const favorites=new Set(state.favouriteRecipes||[]);
  const eaten=new Set(summary.entries.map(e=>e.name));
  let best=null,rank=Infinity;
  for(const meal of library){
   const [k,g,c,f]=meal.macros;
   if(!g||k>budget||g>p.left+Math.max(4,p.left*.2)||eaten.has(meal.name))continue;
   const score=Math.abs(g-p.left)+(g<p.left?4:0)+Math.max(0,c+carbs-goals.carbs)*.4+Math.max(0,f+fat-goals.fat)-Number(favorites.has(meal.i))*3;
   if(score<rank){rank=score;best=meal}
  }
  return best&&{...best,after:Math.max(0,p.left-best.macros[1])};
 }
 function today(){
  const date=foodDate(),index=wellnessIndex(),bank=stepBankLedger(index);
  const steps=selectedWellnessRecord('steps',date,index)?.value,used=bank.applied[date]||0;
  const goal=bank.goals?.[date]||cleanWellnessSettings(state.wellnessSettings).stepGoal;
  const sleep=effectiveSleepLog()[date],sleepGoal=cleanSleepGoal(state.sleepGoal);
  const check=state.zonePod?.checkins?.[date];
  const training=dailyTrainingSummary();
  return {date,training,trained:training.percent===100,checked:!!(check||state.zoneLog?.[date]),
   sleep,sleepGoal,short:sleep>0&&sleep<sleepGoal,steps,used,goal,
   left:steps===undefined&&!used?null:Math.max(0,goal-(steps||0)-used)};
 }
 function sleepTip(d){
  if(!d.sleep)return d.trained?'How did you sleep before training? Log it to compare nights.':'What time did you wake up? Give the pillow an alibi.';
  if(d.short)return d.trained?'Workout done on a short night. Give the snooze button a head start tonight.':
   (d.sleepGoal-d.sleep)+' min short of your goal. Could you start winding down 10 minutes earlier?';
  return d.checked?'Sleep goal met and a check-in too. What helped you unwind?':'Sleep goal met. What worked last night that’s worth repeating?';
 }
 window.EzpzCoach={protein,idea,today,sleepTip};
})();
