/* Progress detail visuals use the existing recorded-data boundary. */
function progressPhotoLabel(id){return ({eatIntake:'Daily intake',calories:'Eat banner',sleep:'Sleep',zone:'Zone',training:'Training',steps:'Steps',overall:'Overall'})[id]||'Category'}
function cameraPhotoButton(id,extra=''){return '<button type="button" class="photo-camera-control '+extra+'" data-progress-background="'+id+'" aria-label="Change '+progressPhotoLabel(id)+' photo" title="Change photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6h4l2-3h4l2 3h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg></button>'}
function progressDefaultPhoto(id){if(id==='sleep')return './home-images/sleep-bedroom.jpg';if(id==='zone')return './home-images/zone-lotus-hero.jpg';if(id==='eatIntake')return './home-images/nutrition.jpg';return './home-images/progress-'+({sleep:'sleep',calories:'calories',training:'training',zone:'zone',steps:'steps',overall:'overall'}[id]||'zone')+'.jpg'}
function progressHero(d){const c=trendCategories.find(c=>c.id===d.category),b=cleanHomeBackground(cleanProgressBackgrounds(state.progressBackgrounds)[d.category]),photo=personalPhoto(b.photoId)||'./home-images/history-'+d.category+'.webp',zone=d.category==='zone',count=zone?d.points.filter(p=>p.value>0).length:0,ratio=Math.round(count/d.length*100),value=zone?(d.recorded?count+' / '+d.length:'—'):trendUnitValue(d.category,d.value),title=d.category==='calories'?'Nutrition':c.label;return '<div class="progress-photo-hero"><img class="progress-hero-photo" src="'+safe(photo)+'" alt="" style="object-position:'+b.x+'% '+b.y+'%;transform:scale('+b.zoom+')"><div class="progress-hero-shade"></div>'+cameraPhotoButton(d.category,'progress-change-photo')+'<div class="progress-hero-copy trend-main-value"><h3>'+safe(title)+'</h3><strong>'+safe(value)+'</strong><span>'+safe(zone?'Check-in days':d.category==='training'?'Total this period':d.periodRecords?'Average per recorded day / period':'Average per recorded day')+'</span><p class="trend-comparison">'+safe(trendChange(d))+'</p></div>'+(zone&&d.recorded?'<div class="progress-zone-ring" style="--zone-percent:'+ratio+'%"><span><b>'+ratio+'%</b><small>of days</small></span></div>':'')+'</div>'}
function progressChartValue(category,bar,index,selected,step,chartWidth,barTop){
 if(bar.value===null)return '';
 const value=category==='overall'?trendUnitValue(category,bar.value):trendValue(category,bar.value);
 const width=Math.max(28,value.length*8+14),half=width/2;
 const anchor=(index+.5)*step,center=Math.min(chartWidth-half-2,Math.max(half+2,anchor));
 const tip=Math.min(center+half-7,Math.max(center-half+7,anchor));
 const y=barTop-28;
 return `<g class="progress-chart-value" data-progress-chart-value="${index}" visibility="${index===selected?'visible':'hidden'}" aria-hidden="true">
  <rect x="${center-half}" y="${y}" width="${width}" height="20" rx="5"/>
  <path d="M${tip-4} ${y+19}h8l-4 5z"/>
  <text x="${center}" y="${y+14}" text-anchor="middle">${safe(value)}</text>
 </g>`;
}
const originalProgressChart=trendChart;
const originalTrendBars=trendBars;
trendBars=function(d,mini=false){
 if(mini||d.points.length!==180)return originalTrendBars(d,mini);
 // Align complete weeks with the end of the selected date range.
 return Array.from({length:26},(_,index)=>{
  const points=d.points.slice(Math.max(0,index*7-2),(index+1)*7-2);
  const valid=points.filter(point=>point.value!==null);
  const total=valid.reduce((sum,point)=>sum+point.value,0);
  const divisor=['training','zone'].includes(d.category)?1:valid.length;
  return {start:points[0].date,end:points.at(-1).date,points,recorded:valid.length,value:valid.length?total/divisor:null};
 });
};
const originalTrendPointMarkup=trendPointMarkup;
trendPointMarkup=function(d,bar){
 const markup=originalTrendPointMarkup(d,bar);
 if(d.category!=='steps')return markup;
 return markup.replace(/<\/small><small>([^<]*)<\/small>$/, '</small><details class="progress-source-details"><summary>Source details</summary><small>$1</small></details>');
};
function progressZoneDays(d,bars,selected){
 const month=d.length>7;
 const dates=bars.map(bar=>new Date(bar.start+'T12:00:00'));
 const offset=month?(dates[0].getDay()+6)%7:0;
 const weekdays=month?'<div class="progress-zone-weekdays" aria-hidden="true">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>'<span>'+day+'</span>').join('')+'</div>':'';
 const cells=bars.map((bar,index)=>{
  const date=dates[index];
  const state=bar.value===null?'is-missing':bar.value>0?'is-checked':'is-zero';
  const status=bar.value===null?'No record':trendUnitValue('zone',bar.value);
  const glyph=bar.value>0?'✓':bar.value===0?'−':'';
  const weekday=month?'':'<span>'+safe(date.toLocaleDateString(undefined,{weekday:'short'}))+'</span>';
  return '<button type="button" data-trend-point="'+index+'" aria-pressed="'+(index===selected)+'" tabindex="'+(index===selected?'0':'-1')+'" aria-label="'+safe(trendBarLabel(bar)+': '+status)+'"><i class="'+state+'" aria-hidden="true">'+glyph+'</i><span class="zone-date-label">'+weekday+'<span>'+date.getDate()+'</span></span></button>';
 }).join('');
 return weekdays+'<div class="progress-zone-days'+(month?' progress-zone-calendar':'')+'" role="group" aria-label="Daily check-ins" style="--zone-first-day:'+(offset+1)+'">'+cells+'</div>';
}
trendChart=function(d,mini=false){
 if(mini||!Object.hasOwn(progressGhostLabels,d.category))return originalProgressChart(d,mini);
 const dailyZone=d.category==='zone'&&d.length<=31;
 let markup=originalProgressChart(d,false,!dailyZone);
 if(dailyZone){
  const bars=trendBars(d);
  markup=markup.replace('Each bar = one day','Each circle = one day');
  markup=markup.replace(/<div class="habit-trend-chart is-contextual">[\s\S]*?<\/svg><\/div>/,progressZoneDays(d,bars,trendSelectionIndex(d,bars)));
 }
 return '<div class="progress-plot">'+markup+'</div>';
};
const originalProgressView=progress;
progress=function(){originalProgressView();const detail=document.querySelector('.habit-trend-detail');if(!detail||!['sleep','calories','training','zone','steps','overall'].includes(trendCategory))return;const d=trendData(trendCategory);detail.classList.add('soft-progress-detail');const summary=detail.querySelector('.trend-summary');if(summary)summary.outerHTML=progressHero(d);const stats=detail.querySelector('.trend-detail-stats');if(stats){const checked=d.points.filter(p=>p.value>0).length;stats.innerHTML='<span><strong>'+d.recorded+' / '+d.length+'</strong> '+(d.category==='zone'?'days with a saved check-in response':'dates recorded')+'</span>'+(d.category==='zone'?'<span><strong>'+checked+'</strong> days checked in</span>':d.goal?'<span><strong>'+d.met+'</strong> days '+(d.category==='calories'?'within target ±10%':'goal met')+'</span>':'')+'<small class="trend-comparison-context">'+safe(trendComparisonContext(d))+'</small><small class="trend-coverage">Previous period: '+d.priorRecorded+' / '+d.length+' dates recorded. Missing dates stay blank.</small>'}};
// The same category photo is also editable from its main page, not only its chart.
function applyCategoryBackground(id,selector){const hero=document.querySelector(selector);if(!hero)return;const b=cleanHomeBackground(cleanProgressBackgrounds(state.progressBackgrounds)[id]),photo=personalPhoto(b.photoId),surface=hero.querySelector('.rest-photo-heading')||hero;if(photo){surface.style.setProperty('background-image','linear-gradient(105deg,#062b20c9,#062b2060),url("'+photo+'")','important');surface.style.setProperty('background-position','center,'+b.x+'% '+b.y+'%','important');surface.style.setProperty('background-size','cover,'+(b.zoom===1?'cover':b.zoom*100+'% auto'),'important')}const markup=cameraPhotoButton(id,'category-background-open');if(id==='training')hero.querySelector('.training-options-body')?.insertAdjacentHTML('beforeend',markup);else{hero.style.position='relative';hero.insertAdjacentHTML('beforeend',markup)}}
const categoryEatView=eat;eat=function(){categoryEatView();applyCategoryBackground('calories','.eat-photo-banner');applyCategoryBackground('eatIntake','.food-diary-overview')};
const categorySleepView=sleepPage;sleepPage=function(){categorySleepView();applyCategoryBackground('sleep','.sleep-summary-hero')};
const categoryZoneView=zonePage;zonePage=function(){categoryZoneView();applyCategoryBackground('zone','.zone-summary-hero')};
const categoryTrainView=train;train=function(){categoryTrainView();applyCategoryBackground('training','.training-header')};
// Choosing a menu action dismisses the overlay even when its confirmation is cancelled.
document.addEventListener('click',event=>{if(event.target.closest('.training-options-body [data-action="save-partial"]')){const menu=document.querySelector('.training-options');if(menu)menu.open=false}},true);

/* Independent photo surfaces for the six Progress overview cards. */
function progressCardPhotoLabel(id){return ({overall:'Overall',calories:'Eat',sleep:'Sleep',training:'Train',zone:'Zone',steps:'Steps'})[id]||'Progress'}
function progressCardDefaultPhoto(id){return id==='zone'?'./home-images/progress-zone.jpg':progressDefaultPhoto(id)}
function progressCardVeil(dim){return 'linear-gradient(90deg,rgba(4,28,20,'+Math.min(.94,dim+.23)+'),rgba(4,28,20,'+Math.max(.15,dim-.20)+')),linear-gradient(0deg,rgba(4,28,20,'+Math.min(.94,dim+.12)+'),transparent 75%)'}
(()=>{
 let editing=false;
 const previous=progress;
 progress=function(){
  previous();const grid=screen.querySelector('.ezpz-progress-grid');if(!grid)return;
  const heading=screen.querySelector('.habit-progress-heading');heading.classList.add('progress-photo-heading');
  heading.insertAdjacentHTML('beforeend','<button type="button" class="progress-photo-edit" data-edit-progress aria-pressed="'+editing+'">'+(editing?'Done':'Edit Progress')+'</button>');
  if(editing)heading.insertAdjacentHTML('afterend','<p class="progress-photo-edit-note">Tap a card to change its photo.</p>');
  grid.classList.toggle('progress-photos-editing',editing);
  for(const card of grid.querySelectorAll('[data-trend-category]')){
   const id=card.dataset.trendCategory,b=progressCardBackground(id),photo=personalPhoto(b.photoId)||progressCardDefaultPhoto(id);
   const img=document.createElement('img');img.className='progress-card-photo';img.src=photo;img.alt='';img.style.objectPosition=b.x+'% '+b.y+'%';img.style.transform='scale('+b.zoom+')';
   const veil=document.createElement('span');veil.className='progress-card-veil';veil.setAttribute('aria-hidden','true');veil.style.background=progressCardVeil(b.dim);card.prepend(img,veil);
   if(editing){card.dataset.progressBackground=id;card.dataset.progressCard=id;card.removeAttribute('data-trend-category');card.setAttribute('aria-label','Change '+progressCardPhotoLabel(id)+' Progress card photo');card.setAttribute('aria-haspopup','dialog');card.querySelector('.progress-card-arrow').textContent='▧'}
  }
 };
 document.addEventListener('click',event=>{if(event.target.closest?.('[data-edit-progress]')){editing=!editing;const y=scrollY;progress();scrollTo(0,y);screen.querySelector('[data-edit-progress]')?.focus({preventScroll:true});return}if(editing&&event.target.closest?.('[data-tab],[data-go]'))editing=false},true);
 // Refresh a Progress screen that was rendered before this enhancement loaded.
 if(tab==='progress'&&state.profile)progress();
})();

const progressGhostTopics=['overall','calories','sleep','training','zone','steps'];
const progressGhostLabels={overall:'Overall',calories:'Eat',sleep:'Sleep',training:'Train',zone:'Zone',steps:'Steps'};

function weeklyWorkoutProgress(context){
 const today=foodDate();
 const plan=activeGoalPlan(),workouts=Array.from({length:plan?.training?plan.day%7+1:7},(_,i)=>trendDayData(datePlus(today,-i),context).training||0);
 return {count:workouts.reduce((sum,count)=>sum+count,0),target:weeklyWorkoutTarget()};
}


function progressGhostMessages(overall){
 // Read the same completed dates as the cards, including when browsing older periods.
 const context=currentTrendContext();
 const days=overall.dates.map(date=>trendDayData(date,context));
 const number=n=>Math.round(n).toLocaleString(),unit=(n,label)=>number(n)+' '+label+(n===1?'':'s');
 const period=overall.length+' days',weekly=overall.length===7,goal=weeklyWorkoutTarget();
 const range=overall.start.slice(5).replace('-','/')+' – '+overall.end.slice(5).replace('-','/');
 const summary=key=>{
  const values=days.map(day=>day[key]).filter(Number.isFinite),total=values.reduce((a,b)=>a+b,0);
  return {values,total,n:values.length,average:values.length?Math.round(total/values.length):null};
 };
 const sleep=summary('sleep'),steps=summary('steps'),food=summary('calories'),training=summary('training'),zone=summary('zone');
 const sleepGoal=effectiveSleepGoal(),stepGoal=effectiveStepGoal();
 const nights=sleep.values.filter(v=>v>=sleepGoal).length,walks=steps.values.filter(v=>v>=stepGoal).length;
 const change=trendComparisonData(overall),delta=Math.round(change.difference);
 const messages={};
 const recorded=unit(overall.recorded,'recorded day');
 messages.overall=overall.value==null?overall.end===datePlus(foodDate(),-1)?'No logs for '+range+'. Today’s entries appear here tomorrow.':'No logs for '+range+'. Choose another period to see your history.':
  'Overall '+number(overall.value)+'% · '+range+'. '+(!change.available||change.coverageDiffers?recorded+' out of '+overall.length+'.':
   delta===0?'Steady compared with the previous '+period+'.':unit(Math.abs(delta),'percentage point')+(delta>0?' higher':' lower')+' than the previous '+period+'.');
 messages.calories=!food.n?'No calorie totals for '+range+'. Check your diary or selected food source.':
  food.n===1?number(food.total)+' kcal logged on one day in this period.':
  number(food.average)+' kcal per logged day · '+food.n+' of '+overall.length+' days. Partial logs can affect the average.';
 messages.sleep=!sleep.n?'No sleep records for '+range+'. Check your sleep source if you expected one.':
  sleep.n===1?sleepDuration(sleep.average).trim()+' on the one night recorded. '+(nights?'You met your sleep goal.':'Your goal is '+sleepDuration(sleepGoal).trim()+'.'):
  sleepDuration(sleep.average).trim()+' average sleep. You met your goal on '+nights+' of '+sleep.n+' recorded nights.';
 const rest=weekly?days.filter(day=>!day.training&&plannedRecovery(day.date)).length:0;
 messages.training=!training.total?(rest?unit(rest,'planned rest day')+'. Rest counts toward Overall and stays separate from workouts.':'No workouts recorded for '+range+'.'):
  weekly&&goal>0?unit(training.total,'workout')+' in 7 days. '+(training.total>=goal?'You met your weekly goal of '+goal+'!':'Your weekly goal is '+goal+'.'):
  unit(training.total,'workout')+' across '+unit(training.n,'training day')+' · '+range+'.';
 messages.zone=zone.total===overall.length?'You checked in on all '+period+'. That’s a little time for yourself every day.':
  zone.total?'You checked in on '+zone.total+' of '+overall.length+' days. Your Zone history has the details.':'No Zone check-ins recorded for '+range+'.';
 messages.steps=!steps.n?'No step records for '+range+'. Check your tracker if you expected a sync.':
  steps.n===1?number(steps.total)+' steps on the one recorded day. '+(walks?'Goal met!':'Your current goal is '+number(stepGoal)+'.'):
  number(steps.average)+' steps per recorded day. You reached your current goal on '+walks+' of '+steps.n+' days.';

 // Preserve useful weekly prompts only on the current seven completed dates.
 const currentWeek=weekly&&overall.end===datePlus(foodDate(),-1);
 if(currentWeek){
  const on=state.sleepSpace?.ghost!==false;
  if(!on)messages.training=training.total+' of '+goal+' workouts logged in 7 days.';
  else if(!training.total&&!rest)messages.training=EzpzCoach.say('progress.noTraining');
  const latest=days.at(-1);
  if(on&&steps.n===1&&latest.steps==null)messages.steps=EzpzCoach.say('progress.noSteps');
  if(steps.n===1&&latest.steps!=null&&latest.steps<stepGoal){
   messages.steps=number(latest.steps)+' steps yesterday, '+number(stepGoal-latest.steps)+' steps shy of your current goal.';
  }
  const recent=days.slice(-3),kcal=target().calories;
  const close=recent.filter(d=>d.calories!=null&&kcal>0&&Math.abs(d.calories-kcal)<=kcal*.1);
  if(on&&close.length>=2&&recent.some(d=>d.training>0)&&!recent.some(d=>d.zone===1)&&
     !context.zone[foodDate()]&&!state.zonePod?.checkins?.[foodDate()]){
   messages.zone='Workouts logged and meals near target. No Zone check-ins in the last 3 days. Want a minute for yourself?';
   return {messages,first:'zone'};
  }
 }

 // Lead with an actual achievement or a usable record. Keep all six topics available on tap.
 const wins=[weekly&&goal>0&&training.total>=goal&&'training',nights>=2&&'sleep',walks>=2&&'steps',zone.total>=3&&'zone',change.available&&!change.coverageDiffers&&delta>0&&'overall'].filter(Boolean);
 const available=[overall.value!=null&&'overall',food.n&&'calories',sleep.n&&'sleep',(training.total||rest)&&'training',zone.total&&'zone',steps.n&&'steps'].filter(Boolean);
 const choices=wins.length?wins:available;
 const first=choices.length?choices[Math.floor(Date.parse(overall.end)/86400000)%choices.length]:'overall';
 return {messages,first};
}


/* The Progress hub keeps the existing detail views and their recorded-data rules. */
(()=>{
 const sections=[
  {id:'overview',label:'Overview',icon:'M4 20h16M7 16v-4m5 4V8m5 8V4',photo:'progress-training.jpg',copy:'Track, analyze and see your growth.'},
  {id:'goals',label:'Goals',icon:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-5a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-5h.01',photo:'zone-plan-checklist.jpg',copy:'Set targets and stay accountable.'},
  {id:'insights',label:'Insights',icon:'m3 17 6-6 4 4 7-8m-6 0h6v6',photo:'progress-overall.jpg',copy:'Trends, patterns and personalized feedback.'},
  {id:'history',label:'History',icon:'M4 6h16v15H4zM4 10h16M8 3v5m8-5v5m-8 6h2m4 0h2m-8 4h2',photo:'zone-reflection-journal.jpg',copy:'See your progress over time.'},
  {id:'milestones',label:'Milestones',icon:'M8 21h8m-4-5v5M7 4h10v7a5 5 0 0 1-10 0ZM7 6H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4',photo:'progress-steps.jpg',copy:'Celebrate wins and build momentum.'}
 ];
 const icon=s=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+s.icon+'"/></svg>';
 const metrics=[['calories','Food calories'],['training','Training'],['sleep','Sleep'],['steps','Steps'],['zone','Zone']];
 const detailLink=(id,label)=>'<button type="button" data-trend-category="'+id+'">'+safe(label)+' <span aria-hidden="true">›</span></button>';
 const targetRow=(label,value)=>'<p class="progress-hub-target"><span>'+safe(label)+'</span><strong>'+safe(value)+'</strong></p>';
 let selected=2,destination=null,ghostTopic=null,ghostRange='';
 const goalDefinitions=[
  {id:'calories',name:'Nutrition goal',pillar:'Eat',unit:'kcal',color:'#ffcb6b',max:20000,defaultValue:()=>target().calories},
  {id:'sleep',name:'Sleep goal',pillar:'Sleep',unit:'minutes',color:'#56d5ff',max:1440,defaultValue:()=>effectiveSleepGoal()},
  {id:'training',name:'Weekly workouts',pillar:'Train',unit:'workouts',color:'#45ffc4',max:99,defaultValue:weeklyWorkoutTarget},
  {id:'zone',name:'Zone check-ins',pillar:'Zone',unit:'check-ins',color:'#e3a4ff',max:7,defaultValue:()=>7},
  {id:'steps',name:'Daily steps',pillar:'Steps',unit:'steps',color:'#ffaf89',max:200000,defaultValue:()=>effectiveStepGoal()}
 ];
 let fromPlan=false;
 const scene=i=>'./fitness-app/forest/g179-'+i+'.webp';
 const portrait=(n,hero=false)=>{
  const fox=n===4;
  if(fox?state.foxEnabled===false:state.sleepSpace?.ghost===false)return '';
  const src=hero?'./brand/progress-companion.webp':'./fitness-app/forest/'+['eat-complete','sleep-complete','train-complete','zone-after','fox-0'][n]+'.webp';
  return '<img class="glFriend" alt="" src="'+src+'">';
 };
 function goalPreferences(){
  const saved=state.progressGoals;
  return {tracked:Array.isArray(saved?.tracked)?saved.tracked:goalDefinitions.map(g=>g.id),targets:saved?.targets||{}};
 }
 function goalTarget(g,prefs){
  if(activeGoalPlan()?.[g.id])return activeGoalPlan()[g.id];
  if(g.id==='training'||g.id==='calories'||g.id==='sleep')return g.defaultValue();
  const v=Number(prefs.targets[g.id]);
  return Number.isInteger(v)&&v>0&&v<=g.max?v:g.defaultValue();
 }
 function progressGoalsContent(){
  const prefs=goalPreferences(),today=foodDate(),plan=activeGoalPlan(),context=currentTrendContext(),daily=trendDayData(today,context);
  const credit=stepBankLedger(context.index).applied[today]||0;
  const values={sleep:daily.sleep,calories:daily.calories,steps:((selectedWellnessRecord('steps',today,context.index)?.value??0)+credit),
   training:weeklyWorkoutProgress(context).count,zone:Array.from({length:7},(_,i)=>datePlus(today,-i)).filter(d=>(!plan?.zone||d>=plan.weekStart)&&trendDayData(d,context).zone===1).length};
  let met=0;
  const cards=goalDefinitions.map((g,i)=>{
   const locked=!!plan?.[g.id],on=prefs.tracked.includes(g.id),v=values[g.id],t=goalTarget(g,prefs);
   if(!plan&&!on)return null;
   const nutrition=i===0?eatScore(foodSummary(today),target(today)):0;
   const done=i===0?nutrition===100:v!=null&&v>=t;
   if(done&&(on||locked))met++;
   const fmt=x=>x==null?'—':i===1?sleepDuration(Math.round(x)):Math.round(x).toLocaleString();
   const pct=i===0?nutrition:Math.min(100,Math.round(100*v/t));
   const unit=[' kcal','',' workouts',' check-ins',''][i];
   const readout=plan?fmt(t)+[' kcal','',' / week',' / week',' / day'][i]:fmt(v)+' / '+fmt(t)+unit;
   const art=i===4?7:i;
   const badge=plan?(locked?'':'<span class="glPen">✎</span>'):'<span class="glPct" style="--pct:'+pct+'%">'+(done?'✓':v==null?'—':pct+'%')+'</span>';
   return {locked,html:'<button type="button" class="glTile" style="--tint:'+g.color+';background-image:url('+scene(art)+')" '+(locked?'disabled data-locked':'data-adjust')+'="'+g.id+'">'+(i===4?portrait(i):'')+badge+(plan?'':'<small>'+(['training','zone'].includes(g.id)?'Weekly':'Today')+'</small>')+'<b>'+g.pillar+'</b><small>'+(!locked&&!on?'Off · ':'')+readout+'</small></button>'};
  }).filter(Boolean);
  const grid=rows=>'<div class="glGrid glN'+rows.length+'">'+rows.map(x=>x.html).join('')+'</div>';
  const saved=plan&&state.savedPlans?.find(p=>p.id===state.activeSavedPlanId);
  const name=state.planName||saved?.name||'My Plan',gallery=state.planCard?.gallery??saved?.card?.gallery;
  const cover=plan?(personalPhoto(state.planCoverPhotoId||saved?.coverPhotoId)||(/^(EZPZ Performance)$/i.test(name)||gallery==null?scene(5):'./home-images/plan-'+gallery+'.webp')):scene(4);
  const back=fromPlan?'data-go="planner"':'data-trend-back data-progress-hub-back';
  const head='<div class="glTop"><button type="button" '+back+' aria-label="Back">‹</button><h2>'+(plan?'Plan Goals':'My Goals')+'</h2></div>';
  const hero='<div class="glHero" style="background-image:url(&quot;'+safe(cover)+'&quot;)">'+head+portrait(0,true)+(plan?'<strong>'+safe(name)+'</strong><small>ACTIVE PLAN</small>':'<strong>'+met+' of '+cards.length+'</strong><small>goals met</small>')+'</div>';
  const group=(locked,title)=>{const rows=cards.filter(x=>x.locked===locked);return rows.length?'<h3>'+title+'</h3>'+grid(rows):''};
  return '<section class="glView '+(plan?'glPlan':'')+'">'+hero+(plan?
   group(true,'🔒 Set by your plan')+group(false,'Your personal goals')+(cards.some(x=>x.locked)?'<p>Your personal goals return when the plan ends.</p>':'')+'<button class="glPrimary" data-live-plan>Edit plan</button>':
   grid(cards)+'<button class="glPrimary" data-adjust="calories">Edit goals</button>')+'</section>';
 }
 function bindProgressGoals(){
  screen.querySelectorAll('[data-adjust]').forEach(b=>b.onclick=()=>goalEditor(b.dataset.adjust));
  const edit=screen.querySelector('[data-live-plan]');
  if(edit)edit.onclick=()=>window.editActiveGoals(edit);
 }
 window.editStartingGoal=(id,values,apply)=>goalEditor(id,{values,apply});
 window.editSleepGoal=onSaved=>{
  if(!activeGoalPlan()?.sleep)goalEditor('sleep',null,onSaved);
 };
 function goalEditor(id,draft,onSleepSaved){
  const d=document.createElement('dialog');
  d.className='glEdit';d.setAttribute('aria-label','Edit goals');
  const viaSteps=!draft&&tab==='movement',standalone=draft||viaSteps||onSleepSaved;
  const host=standalone?document.createElement('div'):screen;
  if(standalone){host.id='startGoalHost';document.body.append(host)}
  host.append(d);d.onclose=()=>standalone?host.remove():d.remove();
  function show(id){
   const i=goalDefinitions.findIndex(x=>x.id===id),g={...goalDefinitions[i]},prefs=goalPreferences(),plan=draft?null:activeGoalPlan();
   if(draft&&id==='training')g.max=7;
   const locked=viaSteps&&!!plan?.steps;
   if(plan?.[id]&&!locked)return;
   const value=draft?draft.values[id]:goalTarget(g,prefs),min=i===1?60:1,step=[1,15,1,1,500][i];
   const fields=i===1?'<input type="number" aria-label="Sleep target hours" name="hours" min="0" max="24" required>h<input type="number" aria-label="Sleep target minutes" name="minutes" min="0" max="59" required>m':'<input type="number" aria-label="'+g.pillar+' target" min="1" max="'+g.max+'" name="amount" required>';
   const selector=goalDefinitions.map((x,j)=>'<button type="button" data-pick="'+x.id+'" '+(plan?.[x.id]?'disabled':'')+' aria-pressed="'+(i===j)+'" style="--tint:'+x.color+'"><img alt="" src="'+(j===4?scene(state.foxEnabled===false?7:6):scene(j))+'">'+x.pillar+'</button>').join('');
   const illustrated=i===4?state.foxEnabled!==false:state.sleepSpace?.ghost!==false;
   const stage=illustrated?'class="glStage glIllustrated" style="--gx:'+(i%2*100)+'%;--gy:'+Math.floor(i/2)*50+'%"':'class="glStage" style="background-image:url('+scene(i===4?7:i)+')"';
   d.innerHTML='<form class="glView" style="--tint:'+g.color+'"><div class="glTop"><button type="button" data-cancel aria-label="Back">‹</button><h2>Edit Goals</h2></div><div class="glTabs">'+selector+'</div>'+
    '<div '+stage+' aria-hidden="true"></div>'+
    '<div class="glControls"><label>'+g.name+'<input type="checkbox" aria-label="'+g.pillar+'" name="enabled" '+(prefs.tracked.includes(id)?'checked':'')+'></label>'+
    (i===0?'<button type="button" data-progress-macro>'+value.toLocaleString()+' kcal · Macro Adjuster ›</button>':
    '<div class="glAmount"><button type="button" data-delta="-1" aria-label="Decrease">−</button>'+fields+'<button type="button" data-delta="1" aria-label="Increase">+</button></div><small>'+['','per night','workouts per week','check-ins per week','steps per day'][i]+'</small><input type="range" aria-label="Adjust '+g.pillar+'" min="'+min+'" max="'+Math.min(g.max,Math.max(value,[1,900,14,7,20000][i]))+'">')+
    '<output role="alert"></output><button type="submit" class="glPrimary">Save goal</button>'+(i?'<button type="button" data-reset>Restore default</button>':'')+'</div></form>';
   const f=d.querySelector('form'),el=f.elements,slider=f.querySelector('[type=range]');
   if(onSleepSaved){
    f.querySelector('.glTabs').remove();
    f.querySelector('h2').textContent='Sleep goal';
    f.querySelector('.glControls label').firstChild.nodeValue='Show in Progress';
   }
   if(!draft&&i===4){
    f.querySelector('.glControls label').firstChild.nodeValue='Show in Progress';
    slider.insertAdjacentHTML('afterend','<label>Count steps toward Overall<input name="overall" type="checkbox" '+(state.includeStepsInOverall?'checked':'')+'></label>');
    if(viaSteps){
     f.querySelector('.glTabs').remove();f.querySelector('h2').textContent='Step goals';
     if(locked){
      f.querySelectorAll('.glAmount button,.glAmount input,[type=range],[data-reset]').forEach(b=>b.disabled=true);
      slider.hidden=true;f.querySelector('[data-reset]').remove();
      slider.insertAdjacentHTML('beforebegin','<p>Daily goal set by your active plan</p>');
     }
    }
   }
   if(draft){
    f.querySelector('.glTabs').hidden=true;
    el.enabled.remove();
    f.querySelector('h2').textContent=g.pillar+' goal';
   }
   f.querySelector('[data-cancel]').onclick=()=>d.close();
   f.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>show(b.dataset.pick));
   const read=()=>i===1?+el.hours.value*60+Number(el.minutes.value):+el.amount.value;
   function set(v){
    v=Math.max(min,Math.min(g.max,v));
    if(i===1){el.hours.value=Math.floor(v/60);el.minutes.value=v%60}else el.amount.value=v;
    slider.value=v;
   }
   if(i){
    set(value);
    slider.oninput=()=>set(+slider.value===min?min:Math.round(slider.value/step)*step);
    f.querySelectorAll('[type=number]').forEach(x=>x.oninput=()=>slider.value=read());
    f.querySelectorAll('[data-delta]').forEach(b=>b.onclick=()=>set(read()+step*b.dataset.delta));
    f.querySelector('[data-reset]').onclick=()=>set([0,480,Number(state.profile?.days)||3,7,8000][i]);
   }else f.querySelector('[data-progress-macro]').onclick=()=>d.close();
   f.onsubmit=async e=>{
    e.preventDefault();
    const v=i?read():value,error=f.querySelector('output');
    if(!draft&&Boolean(activeGoalPlan()?.[id])!==locked){error.textContent='Set by your plan. Reopen Goals.';return}
    if(v<min||v>g.max||!Number.isInteger(v)){error.textContent='Check the target and try again.';return}
    if(draft){d.close();draft.apply(id,v);return}
    const reschedule=i===1&&state.sleepSpace?.reminder&&v!==effectiveSleepGoal()&&window.EzpzSleepCompanion?.scheduleGoal;
    const priorGoal=effectiveSleepGoal();
    if(reschedule){
     if(d.dataset.busy)return;
     d.dataset.busy='true';d.oncancel=event=>event.preventDefault();
     const controls=[...f.querySelectorAll('button:enabled,input:enabled')];
     controls.forEach(control=>control.disabled=true);
     try{
      await reschedule(v);
      if(activeGoalPlan()?.sleep||!d.open){await reschedule(effectiveSleepGoal());error.textContent='Set by your plan. Reopen Goals.';return}
     }catch{error.textContent='Could not update the bedtime reminder. Try again.';return}
     finally{delete d.dataset.busy;d.oncancel=null;controls.forEach(control=>control.disabled=false)}
    }
    const before={includeStepsInOverall:state.includeStepsInOverall,progressGoals:state.progressGoals,sleepGoal:state.sleepGoal,wellnessSettings:state.wellnessSettings};
    const latest=goalPreferences(),tracked=new Set(latest.tracked),targets={...latest.targets};
    if(el.enabled.checked)tracked.add(id);else tracked.delete(id);
    if(i===1){state.sleepGoal=v;delete targets.sleep}
    if(i===4){state.includeStepsInOverall=el.overall.checked;if(!locked){state.wellnessSettings=stepSettingsWithGoal(v);delete targets.steps}}
    if(i===2||i===3)targets[id]=v;
    state.progressGoals={tracked:[...tracked],targets};
    if(!save()){
     Object.assign(state,before);error.textContent='Could not save. Try again.';
     if(reschedule)try{await reschedule(priorGoal)}catch{error.textContent='Check your bedtime reminder before trying again.'}
     return
    }
    d.close();if(onSleepSaved){onSleepSaved();return}if(viaSteps)movementPage();else progress();
   };
  }
  show(id);d.showModal();
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-my-goals]')){
   fromPlan=true;destination=1;bodyTab=null;trendCategory='';progressArchiveOpen=false;tab='progress';render();window.scrollTo(0,0);
  }else if(fromPlan&&e.target.closest('[data-go="planner"]')){destination=null;fromPlan=false}
 });
 function badgeSeasonStart(){
  if(validPlanDate(state.progressBadgeStart))return state.progressBadgeStart;
  state.progressBadgeStart=foodDate();
  save();
  return state.progressBadgeStart;
 }
 badgeSeasonStart();
 const achievementDefinitions=[
  {id:'calories',name:'Eat',rule:'Close Eat for seven days. Calories ±5%, protein at least 95%, carbs and fat ±10%.'},
  {id:'sleep',name:'Sleep',rule:'Log sleep and meet your sleep goal for seven consecutive days.'},
  {id:'training',name:'Train',rule:'Complete your weekly workout goal in seven days. Your active plan sets the goal when it has workouts. Extra sessions count. Rest days do not. Progress includes today. Awards post after day seven.'},
  {id:'steps',name:'Steps',rule:'Meet your step goal for seven days. Applied Step Bank steps count.'},
  {id:'zone',name:'Zone',rule:'Meet your Zone check-in goal over seven days. Progress includes today. Awards post after day seven.'},
  {id:'ezpz',name:'EZPZ',rule:'Meet all your Overall goals for seven consecutive days. Planned recovery counts toward Overall, without adding a workout.'}
 ];
 let milestoneTab='journey';
 function pillarMark(id){
  const assets={calories:'eat',sleep:'sleep',training:'train',zone:'zone'};
  return assets[id]?'<img src="'+pillarLetterAsset(assets[id])+'" alt="">':id==='overall'
   ?'<img src="./brand/ezpz-c1-swirl.png" alt="">':goalIcon(id);
 }
 function goalIcon(id){
  const paths={
   training:'M2 10v4m4-7v10m12-10v10m4-7v4M6 12h12M2 12h4m12 0h4',
   calories:'M5 3v6a3 3 0 0 0 6 0V3M8 3v18m11-18c-3 2-4 6-4 10h4m0-10v18',
   sleep:'M21 15.2A9 9 0 1 1 8.8 3a7 7 0 0 0 12.2 12.2Z',
   zone:'M2 8c3.3-4 6.7-4 10 0s6.7 4 10 0M2 15c3.3-4 6.7-4 10 0s6.7 4 10 0'
  };
  if(paths[id])return icon({icon:paths[id]});
  if(id==='steps')return icon({icon:'M8 3c-2-1-4 1-4 4s2 5 4 5 3-2 3-5-1-4-3-4Zm-1 12h4v3a2 2 0 0 1-4 0Zm10-8c2-1 4 1 4 4s-2 5-4 5-3-2-3-5 1-4 3-4Zm-2 11h4v2a2 2 0 0 1-4 0Z'});
  return icon(sections[4]);
 }
 function badgeDayResults(start){
  const today=foodDate(),index=wellnessIndex();
  const context=currentTrendContext(),{sleep,zone}=context;
  const bank193=stepBankLedger(index);
  const dates=[];
  for(let date=start>today?today:start;date<=today;date=datePlus(date,1))dates.push(date);
  return dates.map(date=>{
   const rows=context.rows(date),diary=rows.food,steps=trendMeasurement('steps',date,index);
   const stepsGoal=bank193.goals?.[date]||effectiveStepGoal(date),sleepGoal=effectiveSleepGoal(date);
   const plan=activeGoalPlan(date),rest=plannedRecovery(date,today);
   const training=dailyTrainingSummary(context.now,date,rows).percent===100;
   const sessions=rows.logs.filter(log=>dailyTrainingSummary(context.now,date,{logs:[log],imports:[]}).percent===100).length+
    rows.imports.filter(log=>Date.parse(log.end)<=context.now.getTime()).length;
   const result={
    calories:diary.length>0&&eatScore(summarizeFoodRows(diary,[]),target(date))===100,
    sleep:Number.isFinite(sleep[date])&&sleep[date]>=sleepGoal,
    training:training||rest,
    steps:(steps?.value||0)+(bank193.applied[date]||0)>=stepsGoal,
    zone:zone[date]===true
   };
   const ezpz=result.calories&&result.sleep&&result.zone&&result.training&&(!state.includeStepsInOverall||result.steps);
   return {date,...result,ezpz,sessions,rest,weekStart:plan?.weekStart,planTraining:!!plan?.training,planZone:!!plan?.zone,
    zoneTarget:plan?.zone??state.progressGoals?.targets?.zone??7,
    trainTarget:date===today?weeklyWorkoutTarget():plan?.training||Number(state.progressGoals?.targets?.training)||Number(state.profile?.days)||3};
  });
 }
 function badgeStreak(days,id,savedDates,last,todayRow){
  const earned=[...new Set((Array.isArray(savedDates)?savedDates:[]).filter(date=>validPlanDate(date)&&date<=last))].sort();
  const lockedDates=new Set(earned);
  const blocked=new Set(earned.flatMap(date=>Array.from({length:7},(_,i)=>datePlus(date,-i))));
  if(id==='training'||id==='zone'){
   // A rolling seven-day window, excluding days used by an earned badge.
   let window=[];
   const progress=()=>{
    const end=window.at(-1),zone=id==='zone';
    const goal=zone?end.zoneTarget:end.trainTarget;
    const planWeek=zone?end.planZone:end.planTraining;
    // Only an active plan can limit the eligible dates to its current week.
    const eligible=planWeek?window.filter(d=>d.date>=end.weekStart):window;
    const done=eligible.reduce((n,d)=>n+(zone?Number(d.zone):d.sessions),0);
    return {done,goal,daysLeft:7-eligible.length};
   };
   for(const day of days){
    if(blocked.has(day.date)){window=[];continue}
    window.push(day);
    if(window.length<7)continue;
    const {done,goal,daysLeft}=progress();
    if(!daysLeft&&goal>0&&done>=goal){earned.push(day.date);window=[]}else window.shift();
   }
   // Preview today without issuing an award before the seventh day closes.
   window.push(todayRow);
   const {done,goal,daysLeft}=progress();
   const label=goal?Math.min(done,goal)+' / '+goal+(id==='zone'?' check-ins':' workouts'):'Off this week';
   return {label,daysLeft,remaining:Math.max(0,goal-done),count:goal?Math.min(7,Math.floor(7*done/goal)):0,earned:earned.sort()};
  }
  let previous='',count=0;
  for(const day of days){
   if(previous&&day.date!==datePlus(previous,1))count=0;
   previous=day.date;
   if(lockedDates.has(day.date)||blocked.has(day.date)||!day[id]){count=0;continue}
   if(++count===7){earned.push(day.date);count=0}
  }
  return {count:previous===last?count:0,earned:earned.sort()};
 }
 function streakAchievements(){
  const start=badgeSeasonStart(),last=datePlus(foodDate(),-1),days=badgeDayResults(start),todayRow=days.pop();
  const previous=state.progressSeasonAwards;
  const badges=achievementDefinitions.map(badge=>({...badge,...badgeStreak(days,badge.id,(Array.isArray(previous?.[badge.id])?previous[badge.id]:[]).filter(date=>validPlanDate(date)&&date>=datePlus(start,6)),last,todayRow)}));
  const awards=Object.fromEntries(badges.filter(badge=>badge.earned.length).map(badge=>[badge.id,badge.earned]));
  if(JSON.stringify(awards)!==JSON.stringify(previous||{})){
   state.progressSeasonAwards=awards;
   if(!save()){
    if(previous===undefined)delete state.progressSeasonAwards;
    else state.progressSeasonAwards=previous;
   }
  }
  const events=badges.flatMap(badge=>badge.earned.map(date=>({...badge,date}))).sort((a,b)=>b.date.localeCompare(a.date));
  return {badges,events};
 }
 const achievementDate=date=>new Date(date+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
 const badgeArt=badge=>'<img class="progress-streak-art" src="./home-images/streak-'+badge.id+'.webp" alt="">';
 // The scene is independent of the original, unmodified companion artwork.
 const trailFriends={
  calories:'brand/eat-chef-companion.webp',sleep:'brand/sleep-nightcap.webp',
  training:'fitness-app/forest/train-complete.webp',steps:'fitness-app/forest/fox-5.webp',
  zone:'fitness-app/forest/zone-after.webp',ezpz:'brand/zone-companion.webp'
 };
 function trailFriend(id,cls){
  if(id==='steps'?state.foxEnabled===false:state.sleepSpace?.ghost===false)return '';
  return '<img class="'+cls+'" alt="" src="./'+trailFriends[id]+'">';
 }
 const awardKey=suffix=>(window.EzpzEntry?.key||KEY)+':milestone:'+suffix;
 let featured='',played='',finaleTimer;
 function closestBadge(badges){
  const top=Math.max(...badges.map(b=>b.count));
  const tied=badges.filter(b=>b.count===top);
  try{featured=localStorage.getItem(awardKey('focus'))||featured}catch{}
  const next=tied.find(b=>b.id==='ezpz')||tied.find(b=>b.id===featured)||tied[0];
  if(next.id!==featured){
   featured=next.id;
   try{localStorage.setItem(awardKey('focus'),featured)}catch{}
  }
  return next;
 }
 function pathScene(b,won=false){
  const n=won?7:b.count;
  const stones=Array.from({length:7},(_,i)=>'<i class="'+(i<n?'lit':'')+'" style="--rise:'+([1,4,2,6,10,16,23][i])+'%"></i>').join('');
  return '<div class="forestTrail'+(won?' trailWon':'')+'" data-scene="'+b.id+'" style="--distance:'+(n*8.1)+'%">'+
   '<div class="trailSky"></div><div class="trailWords"><h3 aria-label="Your Journey">'+(won?b.name+' earned!':b.name)+'</h3><strong>'+(!won&&b.label?b.label:n+' of 7 days')+'</strong><small>'+(won?'Badge unlocked':b.label?'Includes today.':'Streaks through yesterday.')+'</small></div>'+
   '<div class="trailFinish">'+badgeArt(b)+'</div><div class="trailSteps" aria-hidden="true">'+stones+'</div>'+trailFriend(b.id,'trailRunner')+'</div>';
 }
 function celebrateYesterday(){
  clearTimeout(finaleTimer);
  const path=screen.querySelector('.forestTrail');
  if(!path)return;
  const yesterday=datePlus(foodDate(),-1);
  const recent=streakAchievements().events.filter(e=>e.date===yesterday);
  if(!recent.length)return;
  const stamp=yesterday+':'+recent.map(e=>e.id).join(',');
  try{played=localStorage.getItem(awardKey('celebrated'))||played}catch{}
  if(played===stamp)return;
  const win=recent.find(b=>b.id==='ezpz')||recent[0];
  const reward=document.createElement('div');
  reward.className='trailReward';reward.setAttribute('role','status');
  reward.innerHTML=pathScene(win,true);
  const parent=path.parentElement;
  parent.append(reward);
  played=stamp;
  try{localStorage.setItem(awardKey('celebrated'),stamp)}catch{}
  finaleTimer=setTimeout(()=>reward.remove(),3000);
 }
 function badgeHistoryMarkup(events){
  const month=foodDate().slice(0,7);
  const groups=new Map([[month,[]]]);
  for(const event of events){
   const key=event.date.slice(0,7);
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(event);
  }
  return [...groups].map(([key,items])=>{
   const label=new Date(key+'-01T12:00:00').toLocaleDateString(undefined,{month:'long',year:'numeric'});
   const season=['winter','spring','summer','autumn'][Math.floor(Number(key.slice(5))%12/3)];
   const opening='<section class="progress-badge-month" data-season="'+season+'"><div class="seasonView"><h3>'+safe(label)+'</h3><p>'+items.length+' earned · Monthly goal 4</p></div>';
   if(items.length)return opening+'<ul>'+items.map(item=>'<li><button type="button" data-scene="'+item.id+'" data-achievement="'+item.id+'" data-earned-date="'+item.date+'">'+badgeArt(item)+'<span><strong>'+item.name+'</strong><small>'+achievementDate(item.date)+'</small></span></button></li>').join('')+'</ul></section>';
   return opening+'<div class="emptyAwards"><div class="emptyShelf" aria-hidden="true">'+('<i></i>'.repeat(4))+'</div><h4>'+(events.length?'A new month awaits':'Your first badge starts here')+'</h4><p>Reach a goal 7 days in a row to earn a badge.</p>'+
    (events.length?'':'<div class="emptyFriends">'+trailFriend('ezpz','emptyGhost')+'<i></i>'+trailFriend('steps','emptyFox')+'</div>')+
    '<button type="button" data-show-trails>View my streaks</button></div></section>';
  }).join('');
 }
 function progressCompanion(message,asset='progress-companion.webp'){
  if(state.sleepSpace?.ghost===false)return '';
  return '<aside class="progress-ghost-detail progress-page-companion"><img src="./brand/'+asset+'" alt=""><p>'+safe(message)+'</p></aside>';
 }
 function milestoneContent(){
  const {badges,events}=streakAchievements();
  const currentMonth=foodDate().slice(0,7);
  const earnedThisMonth=events.filter(item=>item.date.startsWith(currentMonth)).length;
  const closest=closestBadge(badges),left=7-closest.count;
  const tip=closest.label&&closest.count
   ?closest.remaining
    ?closest.remaining+' more '+(closest.id==='zone'?'check-in':'workout')+(closest.remaining===1?'':'s')+' to meet your weekly goal.'
    :closest.daysLeft?'Goal met! Your seven-day badge period ends in '+closest.daysLeft+(closest.daysLeft===1?' day.':' days.'):'Goal met! Your badge unlocks tomorrow.'
   :closest.count?left+' more '+(left===1?'day':'days')+' to earn your '+closest.name+' badge!':'Pick a badge to see how to earn it. I’ll light the trail as you go!';
  const monthly=earnedThisMonth>=4?'Monthly goal reached! You’ve earned '+earnedThisMonth+' badges.':earnedThisMonth===0?'Tap a badge to see what counts. Train and Zone include today. Other streaks run through yesterday.':(earnedThisMonth===2?'Halfway there! ':'')+(4-earnedThisMonth)+' more '+(earnedThisMonth===3?'badge':'badges')+' to reach your monthly goal.';
  const buttons=(journey=false)=>badges.map(badge=>'<button type="button" data-achievement="'+badge.id+'" class="progress-streak-card">'+badgeArt(badge)+'<strong>'+badge.name+'</strong><small>'+(badge.label||badge.count+' / 7 days')+'</small>'+(!journey&&badge.earned.length?'<span class="earnedMark" aria-label="'+badge.earned.length+' earned">×'+badge.earned.length+'</span>':'')+'</button>').join('');
  const diamonds=Array.from({length:4},(_,i)=>'<i class="'+(i<earnedThisMonth?'lit':'')+'"></i>').join('');
  const note=text=>'<div class="gladeNote">'+progressCompanion(text,'zone-companion.webp')+'</div>';
  const panel=milestoneTab==='journey'
   ?'<div class="trailHost">'+pathScene(closest)+'</div><div class="progress-streak-grid is-journey">'+buttons(true)+'</div>'+note(tip)
   :milestoneTab==='history'?badgeHistoryMarkup(events)
   :'<div class="trophyCabin"><strong>'+earnedThisMonth+' / 4</strong> Badges this month<div aria-hidden="true">'+diamonds+'</div></div><div class="progress-streak-grid onShelf">'+buttons()+'</div>'+note(monthly);
  return '<div class="progress-goal-switch progress-streak-tabs" role="group" aria-label="Milestones views">'+[['journey','Journey'],['achievements','Achievements'],['history','Badge History']].map(([id,label])=>'<button type="button" data-milestone-tab="'+id+'" aria-pressed="'+(id===milestoneTab)+'">'+label+'</button>').join('')+'</div>'+panel+
   '<dialog class="progress-goal-dialog progress-badge-dialog" aria-labelledby="progress-badge-title"><div class="progress-badge-portrait"></div><h2 id="progress-badge-title"></h2><p></p><small></small><progress max="7" value="0" aria-label="Badge progress"></progress><form method="dialog"><button>Close</button></form></dialog>';
 }
 function bindMilestones(){
  celebrateYesterday();
  const jump=screen.querySelector('[data-show-trails]');
  if(jump)jump.onclick=()=>screen.querySelector('[data-milestone-tab=journey]').click();
  const dialog=screen.querySelector('.progress-badge-dialog');
  screen.querySelectorAll('[data-milestone-tab],[data-achievement]').forEach(button=>button.addEventListener('click',()=>{
   const {milestoneTab:tabId,achievement:id,earnedDate}=button.dataset;
   if(tabId){
    milestoneTab=tabId;
    progress();
    window.scrollTo(0,0);
    screen.querySelector('[data-milestone-tab="'+tabId+'"]').focus({preventScroll:true});
    return;
   }
   const badge=streakAchievements().badges.find(item=>item.id===id);
   if(!badge)return;
   dialog.querySelector('.progress-badge-portrait').innerHTML=badgeArt(badge);
   dialog.querySelector('progress').value=earnedDate?7:badge.count;
   dialog.querySelector('h2').textContent=badge.name;
   dialog.querySelector('p').textContent=badge.rule;
   dialog.querySelector('small').textContent=earnedDate?'Earned '+achievementDate(earnedDate):badge.label||'Current streak: '+badge.count+' / 7 days';
   dialog.showModal();
  }));
 }
 function insights156(overall){
  const data=Object.fromEntries(progressGhostTopics.map(id=>[id,id==='overall'?overall:trendData(id)]));
  const {sleep,steps,training,zone,calories}=data;
  const n=overall.length,week=n===7,previous=week?'last week':'the previous '+n+' days';
  const fmt=x=>Math.round(x).toLocaleString(),goal=weeklyWorkoutTarget();
  const hits=(d,g)=>d.points.filter(p=>p.value!=null&&p.value>=g).length;
  const nights=hits(sleep,effectiveSleepGoal()),walks=hits(steps,effectiveStepGoal());
  const count=(x,word)=>fmt(x)+' '+word+(x===1?'':'s');
  const checked=zone.value||0;
  const comparable=d=>d.recorded===n&&d.priorRecorded===n&&d.periodRecords===d.priorPeriodRecords&&
    d.points.every((p,i)=>p.basis===d.prior[i].basis&&p.source===d.prior[i].source);
  const score=overall.value==null?'—':fmt(overall.value)+'%';
  const improved=comparable(overall)&&Math.round(overall.value)>Math.round(overall.priorValue);
  const coverage=overall.recorded+' of '+n+' days recorded';
  const change=comparable(overall)?(improved?'Up from ':Math.round(overall.value)<Math.round(overall.priorValue)?'Down from ':'Steady at ')+fmt(overall.priorValue)+'% '+previous:coverage;
  const walked='You met your step goal on '+walks+' of '+count(steps.recorded,'recorded day')+'.';
  const slept='You reached your sleep goal on '+nights+' of '+count(sleep.recorded,'recorded night')+'.';
  const win=week&&goal>0&&training.value>=goal?['training',count(training.value,'workout')+'. Your weekly goal was '+goal+'.']:
   improved?['overall','Your score rose from '+fmt(overall.priorValue)+'% to '+score+'.']:
   walks?['steps',walked]:nights?['sleep',slept]:checked?['zone','You made time for '+count(checked,'check-in')+'.']:
   training.value?['training','You recorded '+count(training.value,'workout')+'.']:calories.recorded?['calories','You logged food on '+count(calories.recorded,'day')+'.']:null;
  const lead=steps.recorded&&win?.[0]!=='steps'?walked:
   sleep.recorded&&win?.[0]!=='sleep'?'You averaged '+trendValue('sleep',sleep.value)+' across '+count(sleep.recorded,'night')+'.':
   checked&&win?.[0]!=='zone'?'You checked in on '+checked+' of '+n+' days.':overall.recorded?coverage+'.':'Choose a period with recorded days to see your trends.';
  const tip=sleep.recorded&&nights<sleep.recorded?['sleep',slept+' Want to plan your bedtime?','Set bedtime']:
   calories.recorded&&calories.recorded<n?['calories','Food was logged on '+calories.recorded+' of '+n+' days. Review the gaps before comparing averages.','Review food']:
   steps.recorded&&walks<steps.recorded?['steps','See which days you reached your step goal.','Review steps']:
   checked<n?['zone','Pick a time for your next check-in.','View Zone history']:['overall','See which days felt most repeatable.','View trends'];
  const reasons={
   calories:'Average across '+count(calories.recorded,'logged day')+'. Partial logs can affect this.',
   sleep:'Average across '+count(sleep.recorded,'night')+'.',
   training:'Across '+count(training.recorded,'training day')+'.',
   zone:'You checked in on '+checked+' of '+n+' days.',
   steps:'Average across '+count(steps.recorded,'recorded day')+'.'
  };
  const labels={calories:'Eat',sleep:'Sleep',training:'Train',zone:'Zone',steps:'Steps'};
  const row=id=>{
   const d=data[id],total=id==='training'||id==='zone';
   let note=reasons[id],value='—';
   if(!d.recorded)note='No records in these '+n+' days.';
   else{
    value=total?count(d.value,id==='training'?'workout':'check-in'):trendValue(id,d.value)+(id==='calories'?' kcal':'');
    if((id==='sleep'||id==='steps')&&d.priorRecorded&&(d.periodRecords!==d.priorPeriodRecords||d.recorded===n&&d.priorRecorded===n&&!comparable(d)))note+=' Tracking periods differ, so we skipped the comparison.';
    else if(total&&d.priorRecorded)note+=' '+count(d.priorValue,id==='training'?'workout':'check-in')+' logged '+previous+'.';
    else if(comparable(d)){
     const delta=trendComparisonData(d).percent;
     if(delta!=null)note+=' '+(delta===0?'Steady':(delta>0?'Up ':'Down ')+Math.abs(delta)+'%')+' compared with '+previous+'.';
    }
   }
   return `<button class="tile156" data-trend-category="${id}"><span class="emblem156">${pillarMark(id)}${labels[id]}</span><span><strong>${safe(value)}</strong>${safe(note)}</span><b>›</b></button>`;
  };
  const bars=Array.from({length:week?7:10},(_,i)=>{
   const k=week?7:10,values=overall.points.slice(Math.floor(i*n/k),Math.floor((i+1)*n/k)).map(p=>p.value).filter(Number.isFinite);
   return '<i style="height:'+(values.length?Math.max(3,values.reduce((a,b)=>a+b,0)/values.length):0)+'%"></i>';
  }).join('');
  return `<div class="ins156">
   <div class="period156">${[['week','7D'],['month','1M'],['6months','6M']].map(([id,label])=>`<button data-trend-period="${id}" aria-pressed="${trendPeriod===id}">${label}</button>`).join('')}</div>
   <div class="dates156"><button data-trend-shift="1" aria-label="Previous period" ${trendOffset>=120?'disabled':''}>‹</button><strong>${safe(trendShortDate(overall.start))} – ${safe(trendShortDate(overall.end))}</strong><button data-trend-shift="-1" aria-label="Next period" ${!trendOffset?'disabled':''}>›</button></div>
   <div class="lead156">${state.sleepSpace?.ghost===false?'':'<img src="./brand/progress-companion.webp" alt="">'}<div><strong>${week?'Your week':n===30?'Your month':'Your six months'}</strong>${safe(lead)}</div></div>
   <button class="tile156" data-trend-category="overall"><span><b>Overall</b><strong>${score}</strong>${safe(change)}</span><span class="bars156" aria-hidden="true">${bars}</span><b>›</b></button>
   ${win?`<button class="tile156 win156" data-trend-category="${win[0]}">${icon(sections[4])}<span><strong>Biggest win</strong>${safe(win[1])}</span><b>›</b></button>`:''}
   <button class="tile156 tip156" ${tip[0]==='sleep'?'data-bedtime156':'data-trend-category="'+tip[0]+'"'}><span><strong>One thing to try</strong>${safe(tip[1])}<em>${tip[2]} ›</em></span></button>
   <details class="break156"><summary>Your breakdown</summary>${Object.keys(labels).map(row).join('')}</details>
  </div>`;
 }


 function destinationContent(index,overall){
   const panel=sections[index].id;
   let content='';
   if(panel==='insights')return insights156(overall);
   if(panel==='history'){
    const {messages,first}=progressGhostMessages(overall);
    const cards=[['training','<button type="button" data-progress-workout-history>Workout history <span aria-hidden="true">›</span></button>'],
     ...metrics.filter(([id])=>id!=='training').map(([id,label])=>[id,detailLink(id,label+' history')]),
     ['overall','<button type="button" data-progress-body-history>Body weight <span aria-hidden="true">›</span></button>']];
    content='<div class="recordFalls">'+progressCompanion(messages[first],'zone-companion.webp')+'</div>'+
     cards.map(([id,link])=>'<div class="progress-history-card" data-pillar="'+id+'" data-scene="'+id+'">'+(id==='steps'?trailFriend('steps','historyFox'):'')+link+'</div>').join('');

   }
   return content;
  }

 function compactPillarDetail(detail,d,message){
  const id=d.category,label=progressGhostLabels[id],goal=goalDefinitions.find(item=>item.id===id);
  const iconId={calories:'eat',sleep:'sleep',overall:'train',training:'train',zone:'zone'}[id];
  const mark=iconId?'<img src="'+pillarLetterAsset(iconId)+'" alt="">':goalIcon(id);
  detail.classList.add('progress-pillar-detail','progress-goals-page');
  detail.dataset.pillar=id;
  const fromHistory=destination===3;
  detail.classList.toggle('progress-history-detail',fromHistory);
  detail.style.setProperty('--trend-color',goal?.color||'#68f0c0');
  detail.querySelector('h2').outerHTML='<header><button type="button" data-trend-back aria-label="Back to '+(fromHistory?'History':destination===2?'Insights':'Progress')+'">‹</button><h2>'+mark+(id==='overall'?'Overall Progress':label+' History')+'</h2></header>';
  if(creekHistory&&id==='steps'){
   const back=detail.querySelector('[data-trend-back]');
   back.setAttribute('aria-label','Back to Steps');
   back.onclick=e=>{e.stopPropagation();returnCreek()};
  }
  screen.querySelector(':scope > .planner-back')?.remove();
  const dates=detail.querySelector('.trend-dates strong');
  dates.textContent=trendShortDate(d.start)+' – '+trendShortDate(d.end);
  detail.querySelector('.trend-period-context')?.remove();

  const hero=detail.querySelector('.progress-hero-copy');
  hero.querySelector('h3').innerHTML=mark;
  if(id==='overall'){
   hero.querySelector('h3').insertAdjacentHTML('beforeend','<span>Overall score</span>');
   const comparison=trendComparisonData(d);
   hero.querySelector('.trend-comparison').textContent=comparison.available&&!comparison.coverageDiffers?'Previous '+trendPeriodName(d)+' · '+Math.round(d.priorValue)+'%':'No comparable period yet';
  }
  if(id==='zone'){
   hero.querySelector('strong').textContent=trendUnitValue(id,d.value);
   hero.querySelector('span').textContent='Total this period';
   const comparison=trendComparisonData(d);
   if(comparison.available&&comparison.difference===0)hero.querySelector('.trend-comparison').textContent='Same as previous '+trendPeriodName(d);
   detail.querySelector('.progress-zone-ring')?.remove();
  }
  const plot=detail.querySelector('.progress-plot');
  plot.querySelector('.trend-point-picker')?.remove();
  const stats=detail.querySelector('.trend-detail-stats');
  const activeDays=id==='zone'?d.points.filter(point=>point.value===1).length:d.recorded;
  const target=id==='overall'?'100% daily goal':id==='training'||id==='zone'
   ?goalTarget(goal,goalPreferences()).toLocaleString()+' '+goal.unit+' weekly goal'
   :trendUnitValue(id,d.goal)+' '+(id==='calories'?'daily target':'daily goal');
  const help=detail.querySelector('#trend-help');
  for(const context of stats.querySelectorAll('.trend-comparison-context,.trend-coverage')){
   const paragraph=document.createElement('p');
   paragraph.className=context.className;
   paragraph.textContent=context.textContent;
   help.querySelector('.primary').before(paragraph);
  }
  stats.innerHTML='<span>'+activeDays+' of '+d.length+' days '+(id==='zone'?'checked in':'logged')+'</span><span>'+safe(target)+'</span>';
  if(stats.nextElementSibling?.tagName==='P')stats.nextElementSibling.remove();
  plot.append(stats);
  const banner=hero.closest('.progress-photo-hero');
  const scene=document.createElement('div');
  scene.className='progress-history-scene';
  banner.before(scene);
  scene.append(banner,plot);
  scene.prepend(banner.querySelector('.progress-hero-photo'),banner.querySelector('.progress-hero-shade'));
  detail.querySelector('header').append(banner.querySelector('.progress-change-photo'));
  if(id==='zone'&&d.length>7&&d.value>0){
   message=d.length===30?d.value+' times you made space for yourself.':d.value+' check-ins over six months. That adds up.';
  }
  if(id==='steps'){
   detail.querySelector('.steps-score-choice input')?.setAttribute('role','switch');
   if(d.length===180&&d.recorded)message='You logged '+d.recorded+' of '+d.length+' days. Keep building a steady habit.';
   if(d.length===30){
    const comparison=trendComparisonData(d);
    if(comparison.percent>0)message='Solid month! '+comparison.percent+'% higher than last month. Keep the momentum going.';
   }
  }
  const mascot={sleep:'sleep-nightcap.webp',calories:'eat-chef-companion.webp'}[id];
  plot.parentElement.insertAdjacentHTML('afterend',progressCompanion(message,mascot));

 }

 let bodyTab=null,keepHubSettingsOpen=false;
 const measurementFields=[['waist','Waist'],['hips','Hips'],['chest','Chest'],['arm','Upper arm'],['thigh','Thigh']];
 const bodyDates=key=>Array.isArray(state[key])?state[key].filter(record=>validPlanDate(record?.date)):[];
 function saveBodyRecords(key,records){
  const previous=state[key];
  state[key]=records;
  if(save())return true;
  if(previous===undefined)delete state[key];
  else state[key]=previous;
  return false;
 }
 function weightTrend(records){
  if(!records.length)return '<p>No weight entries yet. Log a weight to start your trend.</p>';
  const values=records.map(record=>displayBodyWeight(record.kg)),unit=bodyWeightUnit();
  const min=Math.min(...values), max=Math.max(...values), pad=Math.max(.5,(max-min)*.1),low=min-pad,high=max+pad;
  const time=record=>Date.parse(record.date),first=time(records[0]),duration=time(records.at(-1))-first;
  const coords=records.map((record,i)=>[55+(duration?((time(record)-first)/duration)*254:127),112-(values[i]-low)/(high-low)*90]);
  const path=coords.map(point=>point.join(',')).join(' ');
  const labels=[...new Set([0,Math.floor((records.length-1)/2),records.length-1])];
  return '<svg viewBox="0 0 320 145" role="img" aria-label="'+safe('Weight trend, '+values[0]+' to '+values.at(-1)+' '+unit)+'">'+
   [high,(high+low)/2,low].map((value,i)=>'<text x="0" y="'+(25+i*45)+'">'+value.toFixed(1)+'</text><line x1="51" x2="318" y1="'+(22+i*45)+'" y2="'+(22+i*45)+'"/>').join('')+
   (coords.length>1?'<polygon points="'+coords[0][0]+',112 '+path+' '+coords.at(-1)[0]+',112"/><polyline points="'+path+'"/>':'')+
   coords.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===coords.length-1?5:3)+'"><title>'+safe(values[i]+' '+unit)+'</title></circle>').join('')+
   labels.map(i=>'<text x="'+(i===records.length-1&&i!==0?318:coords[i][0])+'" y="137" text-anchor="'+(i===0?'start':i===records.length-1?'end':'middle')+'">'+safe(trendShortDate(new Date(time(records[i])).toLocaleDateString('en-CA')))+'</text>').join('')+'</svg>';
 }
 function compactWeighIns(){
  if(!state.weights.length)return '';
  const unit=bodyWeightUnit();
  return '<details class="weight-records progress-weigh-ins"><summary>Edit weigh-ins <small>'+state.weights.length+'</small></summary>'+
   state.weights.map((record,index)=>({record,index})).sort((a,b)=>Date.parse(b.record.date)-Date.parse(a.record.date)).map(({record,index})=>
    '<details class="progress-weigh-entry"><summary><span>'+safe(new Date(record.date).toLocaleDateString())+'</span><strong>'+displayBodyWeight(record.kg)+' '+unit+'</strong></summary>'+
    '<form data-weight-edit="'+index+'"><label>Weight ('+unit+')<input name="kg" type="number" inputmode="decimal" min="'+displayBodyWeight(30)+'" max="'+displayBodyWeight(350)+'" step="any" value="'+displayBodyWeight(record.kg)+'" required></label>'+
    '<div class="grid"><button>Save</button><button type="button" data-delete-weight="'+index+'">Remove</button></div></form></details>').join('')+'</details>';
 }
 function bodyWeightContent(){
  if(state.hideWeight===true)return showWeightButton();
  const records=progressData().weights,cutoff=datePlus(foodDate(),-27);
  const recent=records.filter(record=>new Date(record.date).toLocaleDateString('en-CA')>=cutoff);
  const first=recent[0],latest=records.at(-1),unit=bodyWeightUnit();
  const delta=recent.length>=2?displayBodyWeight(Number(latest.kg)-Number(first.kg)):null;
  const percent=delta===null?null:Math.round((Number(latest.kg)-Number(first.kg))/Number(first.kg)*1000)/10;
  const difference=delta===null?'—':(delta>0?'+':'')+delta+' '+unit;
  const message=delta===null?'Two weigh-ins in the trend window give me enough to compare.':
   delta===0?'Your recorded weight held steady across this window.':'Your recorded weight '+(delta>0?'rose':'fell')+' by '+Math.abs(delta)+' '+unit+' across this window. Keep logging to see how the trend develops.';
  return undoMarkup()+'<section class="progress-body-card"><h3>Weight trend</h3>'+weightTrend(recent)+'</section>'+
   '<div class="progress-body-stats"><section><strong>'+(latest?displayBodyWeight(latest.kg)+' '+unit:'—')+'</strong><small>Latest weight</small></section><section><strong>'+difference+'</strong><small>Change'+(percent===null?'':' · '+(percent>0?'+':'')+percent+'%')+'</small></section><section><strong>4 weeks</strong><small>Trend window</small></section></div>'+
   progressCompanion(message)+
   '<form id="weightform" class="progress-body-card progress-weight-entry"><label for="body-weight-input">Weight</label><div class="progress-weight-control"><button type="button" data-weight-step="-1" aria-label="Decrease weight">−</button><div><input id="body-weight-input" name="kg" type="number" inputmode="decimal" min="'+displayBodyWeight(30)+'" max="'+displayBodyWeight(350)+'" step="any" placeholder="'+(latest?displayBodyWeight(latest.kg):'0.0')+'" required><span>'+unit+'</span></div><button type="button" data-weight-step="1" aria-label="Increase weight">+</button></div><button class="primary">Log weight</button></form>'+
   compactWeighIns();
 }
 function bodyMeasurements(){
  const imperial=preferredUnits()==='imperial',unit=imperial?'in':'cm';
  const display=cm=>Math.round(cm/(imperial?2.54:1)*10)/10;
  const records=bodyDates('bodyMeasurements').slice().sort((a,b)=>b.date.localeCompare(a.date));
  return '<form data-body-measurements class="progress-body-card progress-measurement-form"><h3>Log measurements</h3><label class="progress-measurement-date"><span>Date</span><input type="date" name="date" max="'+foodDate()+'" value="'+foodDate()+'" required></label><div class="progress-measure-fields">'+
   measurementFields.map(([id,label])=>'<label><span>'+label+'</span><div><input aria-label="'+label+' ('+unit+')" name="'+id+'" type="number" inputmode="decimal" min="0.1" max="'+display(500)+'" step="any"><small>'+unit+'</small></div></label>').join('')+
   '</div><button class="primary">Save measurements</button><small role="status"></small></form>'+
   '<section class="progress-body-card"><h3>Measurement history</h3>'+(records.length?records.map(record=>'<article><strong>'+safe(achievementDate(record.date))+'</strong><p>'+measurementFields.filter(([id])=>Number.isFinite(record[id])).map(([id,label])=>label+' '+display(record[id])+' '+unit).join(' · ')+'</p></article>').join(''):'<p>No measurements logged yet.</p>')+'</section>';
 }
 function bodyPhotos(){
  const records=bodyDates('bodyPhotos').filter(photo=>personalPhoto(photo.photoId)).slice().reverse();
  return '<section class="progress-body-card"><h3>Progress photos</h3>'+personalPhotoControls('body-progress').replace('Your photo <small>Optional</small>','Add a progress photo').replace(/<button[^>]*data-remove-personal-photo[^>]*>[^<]*<\/button>/,'')+
   (records.length?'<div class="progress-body-photos">'+records.map(record=>'<figure><img src="'+safe(personalPhoto(record.photoId))+'" alt="Progress photo from '+safe(achievementDate(record.date))+'"><figcaption>'+safe(achievementDate(record.date))+'</figcaption><button type="button" data-body-remove-photo="'+safe(record.photoId)+'">Delete photo</button></figure>').join('')+'</div>':'<p>No progress photos yet.</p>')+'</section>';
 }
 window.EzpzBody={addPhoto(photoId){
  if(!personalPhoto(photoId))return false;
  if(!saveBodyRecords('bodyPhotos',[...bodyDates('bodyPhotos'),{photoId,date:foodDate()}]))return false;
  renderBody();
  screen.querySelector('[data-body-tab="photos"]').focus({preventScroll:true});
  return true;
 }};
 function renderBody(){
  const panels={weight:bodyWeightContent,measurements:bodyMeasurements,photos:bodyPhotos};
  screen.innerHTML='<section class="progress-goals-page progress-body-page"><header><button type="button" data-body-back data-trend-back aria-label="Back to History">‹</button><h2>Body</h2></header>'+
   '<div class="progress-goal-switch progress-body-tabs" role="group" aria-label="Body views">'+Object.keys(panels).map(id=>'<button type="button" data-body-tab="'+id+'" aria-pressed="'+(bodyTab===id)+'">'+id[0].toUpperCase()+id.slice(1)+'</button>').join('')+'</div>'+panels[bodyTab]()+'</section>';
  screen.querySelector('[data-body-back]').onclick=event=>{event.stopPropagation();bodyTab=null;progress();window.scrollTo(0,0)};
  screen.querySelectorAll('[data-body-tab]').forEach(button=>button.onclick=()=>{
   bodyTab=button.dataset.bodyTab;renderBody();screen.querySelector('[data-body-tab="'+bodyTab+'"]').focus({preventScroll:true});
  });
  screen.querySelector('[data-body-measurements]')?.addEventListener('submit',event=>{
   event.preventDefault();
   const form=new FormData(event.currentTarget),date=form.get('date');
   const values=Object.fromEntries(measurementFields.filter(([id])=>form.get(id)!=='').map(([id])=>[id,Number(form.get(id))*(preferredUnits()==='imperial'?2.54:1)]));
   if(!validPlanDate(date)||date>foodDate()||!Object.keys(values).length||Object.values(values).some(value=>!Number.isFinite(value)||value<=0||value>501)){event.currentTarget.querySelector('[role=status]').textContent='Enter at least one measurement for a valid date.';return;}
   const records=bodyDates('bodyMeasurements'),onDate=records.find(record=>record.date===date);
   if(saveBodyRecords('bodyMeasurements',[...records.filter(record=>record.date!==date),{...onDate,...values,date}]))renderBody();
  });
  screen.querySelectorAll('[data-weight-step]').forEach(button=>button.onclick=()=>{
   const input=screen.querySelector('#body-weight-input');
   const start=input.value===''?Number(input.placeholder)||Number(input.min):Number(input.value);
   const value=start+Number(button.dataset.weightStep)*.1;
   input.value=Math.min(Number(input.max),Math.max(Number(input.min),Number(value.toFixed(2))));
  });
  screen.querySelectorAll('[data-body-remove-photo]').forEach(button=>button.onclick=()=>{
   showChoiceDialog('Delete this progress photo?','<button value="">Cancel</button><button class="primary" value="delete">Delete photo</button>',button,()=>{
    if(saveBodyRecords('bodyPhotos',bodyDates('bodyPhotos').filter(photo=>photo.photoId!==button.dataset.bodyRemovePhoto))){
     renderBody();
     screen.querySelector('[data-body-tab="photos"]').focus({preventScroll:true});
    }
   });
   document.querySelector('.ez-choice-dialog[open]')?.classList.add('progress-photo-confirm');
  });
 }
 let historyWorkoutOpened=false;
 const previousAppCalendar=openAppCalendar;
 openAppCalendar=function(input){
  previousAppCalendar(input);
  if(input.closest('.progress-measurement-form'))document.getElementById('app-calendar')?.classList.add('progress-measurement-calendar');
 };
 const previousHistoryBack=window.ezpzAndroidBack;
 window.ezpzAndroidBack=function(){
  if(!document.querySelector('dialog:modal')&&((creekHistory&&tab==='progress'&&trendCategory==='steps')||(tab==='movement'&&screen.querySelector('.creekPage')))){returnCreek();return}
  const back=screen.querySelector('[data-progress-history-back]');
  if(tab==='workout-history'&&back&&!document.querySelector('dialog:modal')){back.click();return;}
  return previousHistoryBack?.();
 };
 const previousWorkoutHistory=workoutHistoryPage;
 workoutHistoryPage=function(){
  previousWorkoutHistory();
  const hero=screen.querySelector('.movement-hero');
  const back=screen.querySelector('.planner-back');
  const heading=document.createElement('header');
  heading.className='progress-workout-history-header';
  const title=hero.querySelector('h2');
  title.innerHTML=pillarMark('training')+'Workout History';
  back.before(heading);
  heading.append(back,title);
  if(historyWorkoutOpened){
   back.removeAttribute('data-go');
   back.setAttribute('data-progress-history-back','');
   back.setAttribute('aria-label','Back to History');
   back.textContent='‹ History';
   back.onclick=()=>{
    historyWorkoutOpened=false;
    tab='progress';
    destination=3;
    render();
    window.scrollTo(0,0);
   };
  }
  hero.classList.add('progress-workout-history-cover');
  hero.querySelector('.pillar-kicker').remove();
  const description=hero.querySelector('p');
  const summary=description.textContent.split(' · ')[0];
  const [count,...label]=summary.split(' ');
  const number=document.createElement('strong');
  number.textContent=Number(count).toLocaleString();
  description.replaceChildren(number,document.createTextNode(label.join(' ')));
  const list=screen.querySelector('.history-list');
  list.classList.add('progress-workout-history-list');
  for(const session of list.querySelectorAll('.history-connected')){
   const name=session.querySelector('.history-title > strong').textContent;
   const image=/\b(walk\w*|hik\w*|run\w*)\b/i.test(name)?'history-steps.webp':/\bbox/i.test(name)?'history-boxing.webp':'history-training.webp';
   session.style.setProperty('--history-photo','url("'+new URL('./home-images/'+image,document.baseURI).href+'")');
  }
 };
 const previous=progress;
 progress=function(){return withTrendSnapshot(drawProgress)};
 function drawProgress(){
  if(bodyTab){renderBody();return;}
  if(destination!==null&&destination!==0&&!trendCategory&&!progressArchiveOpen){
   if(destination===1){
    screen.innerHTML=progressGoalsContent();
    bindProgressGoals();
    return;
   }
   if(destination===4){
    screen.innerHTML='<section class="progress-goals-page progress-milestones-page view-'+milestoneTab+'"><header><button type="button" data-trend-back data-progress-hub-back aria-label="Back to Progress">‹</button><h2>'+(({achievements:'Achievements',history:'Badge History'})[milestoneTab]||'Milestones')+'</h2></header>'+milestoneContent()+'</section>';
    bindMilestones();
    return;
   }
   screen.innerHTML='<section class="progress-goals-page progress-hub-detail progress-'+sections[destination].id+'-page" aria-labelledby="progress-destination-title"><header><button type="button" data-trend-back data-progress-hub-back aria-label="Back to Progress">‹</button><h2 id="progress-destination-title">'+sections[destination].label+'</h2></header>'+destinationContent(destination,trendData('overall'))+'</section>';
   return;
  }
  const settingsOpen=keepHubSettingsOpen;
  keepHubSettingsOpen=false;
  previous();
  const grid=screen.querySelector('.ezpz-progress-grid');
  if(!grid){
   const detail=screen.querySelector('.soft-progress-detail');
   if(detail&&progressGhostTopics.includes(trendCategory)){
    const {messages}=progressGhostMessages(trendData('overall'));
    compactPillarDetail(detail,trendData(trendCategory),messages[trendCategory]);
   }
   return;
  }

  const heading=screen.querySelector('.habit-progress-heading');
  const controls=screen.querySelector('.habit-trend-controls');
  const note=screen.querySelector('.trend-data-note');
  const overall=trendData('overall');
  const feedback=progressGhostMessages(overall);
  const range=overall.start+'|'+overall.end;
  if(ghostRange!==range){ghostRange=range;ghostTopic=null}
  const showGhost=state.sleepSpace?.ghost!==false;
  const ghost=showGhost?'<button class="progress-hub-ghost-control" type="button" data-ghost-next aria-label="Another thought"><img src="./brand/progress-companion.webp" alt="">'+EzpzCoach.nextMarkup()+'</button>':'';
  const edit=heading.querySelector('[data-edit-progress]');
  const controlsPanel=document.createElement('details');
  controlsPanel.className='progress-hub-settings';
  controlsPanel.innerHTML='<summary aria-label="Progress settings">'+icon({icon:'M10 3h4l.7 2.6 2 .9 2.4-1.2 2 3.4-1.9 1.8.1 2.4 1.8 1.8-2 3.4-2.5-1.1-1.9 1L14 21h-4l-.7-2.6-2-.9-2.4 1.2-2-3.4 1.9-1.8-.1-2.4L3 9.3l2-3.4L7.5 7l1.9-1L10 3Zm2 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z'})+'</summary><div></div>';
  controlsPanel.open=settingsOpen;
  controlsPanel.lastElementChild.append(controls,note);
  if(edit)controlsPanel.lastElementChild.append(edit);
  controlsPanel.lastElementChild.insertAdjacentHTML('beforeend','<button type="button" data-tab="more">More</button>');
  const hub=document.createElement('section');
  hub.className='progress-hub';
  hub.setAttribute('aria-label','Progress sections');
  hub.innerHTML='<header class="progress-hub-header"><button type="button" data-tab="home" aria-label="EZPZ Fitness home"><img class="progress-hub-lockup" src="./brand/ezpz-c1-lockup.png" alt=""></button><h2 class="habit-progress-heading"><img src="./brand/pillar-train-clean.png" alt="">Progress</h2><div class="progress-hub-actions"></div></header>'+
   '<div class="progress-hub-track" tabindex="0" aria-label="Swipe to browse Progress sections">'+
   sections.map((section,i)=>'<button type="button" class="progress-hub-cover" data-progress-cover="'+i+'" style="--cover-index:'+i+';--cover-fallback:url(&quot;'+safe(new URL('./home-images/'+section.photo,document.baseURI).href)+'&quot;)">'+icon(section)+'<strong>'+(i===0?'Your Progress':section.label)+'</strong><small>'+section.copy+'</small></button>').join('')+
   '</div><div class="progress-hub-quickboard"><div class="progress-hub-ribbon" aria-hidden="true"></div><div class="progress-hub-shortcuts" role="group" aria-label="Quick options">'+
   [1,4,null,2,3].map(index=>index===null
    ?'<span class="progress-hub-mascot">'+ghost+'</span>'
    :'<button type="button" data-progress-shortcut="'+index+'">'+icon(sections[index])+sections[index].label+'</button>').join('')+
   '</div></div>';
  hub.querySelector('.progress-hub-actions').append(controlsPanel);
  const periodLabel=document.createElement('small');
  periodLabel.style.cssText='display:block;text-align:center;margin:8px 0;font-size:13px;color:inherit';
  periodLabel.textContent=overall.end===datePlus(foodDate(),-1)?'Last '+overall.length+' completed days · Through yesterday':trendShortDate(overall.start)+' – '+trendShortDate(overall.end);
  heading.before(hub,periodLabel);
  heading.remove();
  const companion=document.createElement('div');
  companion.className='progress-hub-companion';
  companion.classList.toggle('has-ghost',showGhost);
  companion.innerHTML='<button type="button" data-progress-insight><strong aria-hidden="true">✦</strong><span aria-live="polite"></span><b aria-hidden="true">›</b></button>';
  function speak(id){
   ghostTopic=id;
   const message=companion.querySelector('span');
   const bank=id==='steps'&&showGhost&&overall.end===datePlus(foodDate(),-1)&&overall.length===7?EzpzCoach.today():null;
   const discover=bank&&EzpzCoach.bankDiscovery(bank);
   const openBank=discover;
   message.textContent=discover?EzpzCoach.say('progress.bankIntro'):feedback.messages[id];
   if(id==='overall'&&overall.recorded===overall.length&&overall.priorRecorded===overall.length){
    message.textContent='Your overall score averaged '+Math.round(overall.value)+'%, compared with '+Math.round(overall.priorValue)+'% over the previous '+overall.length+' days.';
   }
   const title=document.createElement('em');
   title.textContent=discover?'Step Bank':({overall:overall.length===7?'Your week':'Your progress',sleep:'Your sleep',training:'Your training',steps:'Your steps',zone:'Time for you',calories:'Your food diary'})[id];
   message.prepend(title);
   const button=companion.querySelector('button');
   delete button.dataset.openSection;
   button.toggleAttribute('data-ghost-bank',openBank);
   button.toggleAttribute('data-progress-insight',!openBank);
   button.setAttribute('aria-label',progressGhostLabels[id]+' insight. '+message.textContent+(openBank?' Open Step Bank.':' Open details.'));

  }
  const first=showGhost&&overall.value!=null&&feedback.first==='steps'&&EzpzCoach.homeTopic('movement')?'overall':feedback.first;
  speak(ghostTopic||first);
  hub.querySelector('.progress-hub-ghost-control')?.addEventListener('click',()=>{
   EzpzCoach.nextTap();
   const next=(progressGhostTopics.indexOf(ghostTopic)+1)%progressGhostTopics.length;
   speak(progressGhostTopics[next]);
  });
  const overallCard=grid.firstElementChild;
  for(const card of [...grid.children].slice(1)){
   const id=card.dataset.trendCategory||card.dataset.progressCard;
   card.classList.add('progress-hub-metric');
   card.dataset.progressMetric=id;
   const caption=document.createElement('small');
   caption.className='period148';
   const d=trendData(id);
   const units=id==='sleep'?'night':'day';
   caption.textContent=['training','zone'].includes(id)?'Total · '+overall.length+' days':
    d.recorded?'Avg · '+d.recorded+' '+units+(d.recorded===1?'':'s')+(id==='calories'?' logged':''):'No records';
   card.querySelector('.trend-card-copy')?.append(caption);
   if(id)card.addEventListener('click',()=>{if(card.dataset.trendCategory)ghostTopic=id});
  }
  overallCard.classList.add('progress-hub-overall');
  overallCard.addEventListener('click',()=>{if(overallCard.dataset.trendCategory)ghostTopic='overall'});
  const steps=grid.lastElementChild;
  const stepMark=steps.querySelector('.progress-step-mark');
  const stepLabel=steps.querySelector('.trend-card-copy > strong');
  if(stepMark&&stepLabel){
   const stepHeading=document.createElement('span');
   stepHeading.className='progress-pillar-heading';
   stepMark.before(stepHeading);
   stepHeading.append(stepMark,stepLabel);
  }
  const summary=document.createElement('div');
  summary.className='progress-hub-summary';
  summary.append(companion);
  if(overallCard.hasAttribute('data-progress-card'))summary.append(overallCard);
  else {
   overallCard.remove();
   hub.querySelector('[data-progress-cover="0"]').dataset.trendCategory='overall';
  }
  grid.prepend(summary);
  // Reserve the tallest message for this width and period without truncating larger text.
  const reserve=document.createElement('span');
  reserve.className='reserve156';reserve.setAttribute('aria-hidden','true');
  for(const line of Object.values(feedback.messages)){
   const item=document.createElement('span');item.textContent=line;reserve.append(item);
  }
  companion.querySelector('button').append(reserve);
  const track=hub.querySelector('.progress-hub-track');
  const cards=[...track.children];
  const shortcuts=[...screen.querySelectorAll('[data-progress-shortcut]')];
  function highlight(index){
   if(index!==selected&&showGhost){
    const topics=['overall','training','sleep','zone','overall'];
    speak(topics[index]);
    if(index===4||index===3){
     const line=index===4?'See which seven-day badges you’ve earned and how close you are to the next one.':'Review your workouts, check-ins and daily logs in History.';
     const button=companion.querySelector('button');
     const message=button.querySelector('span');
     message.querySelector('em').textContent=sections[index].label;
     message.lastChild.textContent=line;
     button.setAttribute('aria-label',line);
     button.dataset.openSection=index;
    }
   }
   selected=index;
   cards.forEach((card,i)=>{
    card.classList.toggle('is-centered',i===index);
    card.classList.toggle('is-before',i<index);
    card.classList.toggle('is-after',i>index);
   });
  }
  function open(index){
   selected=index;
   destination=index;
   if(index===1)fromPlan=false;
   if(index===4)milestoneTab='journey';
   if(index===0)trendCategory='overall';
   progress();
   window.scrollTo(0,0);
  }
  function center(index,behavior){
   track.scrollTo({left:cards[index].offsetLeft+(cards[index].offsetWidth-track.clientWidth)/2,behavior});
  }
  shortcuts.forEach(button=>button.addEventListener('click',()=>open(Number(button.dataset.progressShortcut))));
  cards.forEach((card,index)=>card.addEventListener('click',()=>{if(!card.dataset.trendCategory)open(index);else selected=index}));
  companion.querySelector('button').addEventListener('click',event=>{
   if(event.currentTarget.hasAttribute('data-ghost-bank'))return;
   if(event.currentTarget.dataset.openSection)return open(Number(event.currentTarget.dataset.openSection));
   trendCategory=ghostTopic;destination=null;progress();window.scrollTo(0,0);
  });
  track.addEventListener('scroll',()=>{
   const middle=track.scrollLeft+track.clientWidth/2;
   const distance=card=>Math.abs(card.offsetLeft+card.offsetWidth/2-middle);
   const closest=cards.reduce((nearest,card)=>distance(card)<distance(nearest)?card:nearest);
   const index=cards.indexOf(closest);
   if(index!==selected)highlight(index);
  },{passive:true});
  track.addEventListener('keydown',event=>{
   if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
   event.preventDefault();
   const index=Math.max(0,Math.min(cards.length-1,selected+(event.key==='ArrowLeft'?-1:1)));
   highlight(index);
   center(index,'auto');
  });
  highlight(selected);
  center(selected,'auto');
 };
 document.addEventListener('click',event=>{
  if(event.target.closest('[data-bedtime156]')){window.EzpzSleepCompanion.open('plan');return}
  if(event.target.closest('.progress-hub-settings :is([data-trend-period],[data-trend-shift])'))keepHubSettingsOpen=true;
  if(event.target.closest('[data-tab],[data-go="workout-history"]'))historyWorkoutOpened=false;
  if(event.target.closest('[data-progress-workout-history]')){
   historyWorkoutOpened=true;
   tab='workout-history';
   render();
   window.scrollTo(0,0);
  }
  if(event.target.closest('[data-tab="progress"]')){
   selected=2;
   destination=null;
   bodyTab=null;
   ghostTopic=null;
   window.scrollTo(0,0);
  }
  if(event.target.closest('[data-tab]:not([data-tab="progress"])')){destination=null;bodyTab=null;}
  if(event.target.closest('[data-progress-hub-back]')||(destination===0&&event.target.closest('[data-trend-back]')))destination=null;
  if(nutritionFromProgress&&event.target.closest('[data-tab],[data-go]'))nutritionFromProgress=false;
  if(event.target.closest('[data-progress-macro]')){
   nutritionFromProgress=true;
   nutritionMode='manual';
   nutritionStep=0;
   nutritionDraft=null;
   tab='nutrition-targets';
   render();
   window.scrollTo(0,0);
  }
  if(event.target.closest('[data-progress-body-history]')){
   bodyTab='weight';
   progress();
   window.scrollTo(0,0);
  }
 },true);
 // Keep the movement forms, tracker pickers and Step Bank transactions owned by the core.
 const baseMovement=movementPage;
 let spending=false;
 document.addEventListener('click',e=>{
  if(e.target.closest?.('.foxVault [data-use-step-bank]')){
   spending=true;
   queueMicrotask(()=>{spending=false});
  }
 },true);
 movementPage=function(route){
  const page=route==='1'||route==='3'?route:screen.querySelector('.creekPage')?.dataset.creekPage;
  const before=screen.querySelector('.foxVault')?.dataset.applied;
  baseMovement();
  const q=s=>screen.querySelector(s);
  const date=q('#movement-date').value,today=foodDate(),index=wellnessIndex(),ledger=stepBankLedger(index);
  if(page){creekDetail(page,date,selectedWellnessRecord('steps',date,index));return}
  const fmt=n=>n.toLocaleString(),fox=state.foxEnabled!==false;
  const days=Array.from({length:7},(_,i)=>{
   const day=datePlus(date,i-6),record=selectedWellnessRecord('steps',day,index);
   return {day,record,count:record?.value??0,used:ledger.applied[day]||0,goal:ledger.goals?.[day]||effectiveStepGoal(day)};
  });
  const {count,used,goal,record}=days[6],total=count+used,pc=n=>Math.min(100,100*n/goal);
  const pct=pc(total),walk=pc(count),hit=total>=goal;
  const badge=hit?'Goal reached!':fmt(goal-total)+' steps to go';
  const active=used>0,pose=hit?7:pct>=75?6:pct>=50?5:pct>=25?3:0;
  const bank=q('#step-bank'),toggle=bank.querySelector('label'),help=bank.querySelector('.note');
  const actions=[...screen.querySelectorAll('[data-use-step-bank]')];
  const cap=ledger.capacity??Math.floor(effectiveStepGoal(today)*.4);
  const saved=ledger.balance,level=cap?Math.round(100*saved/cap):0;
  const scene=document.createElement('div');
  scene.className='foxFalls'+(active?' foxGold':'')+(fox?'':' noFox');
  const segment=(start,end,color)=>end>start?'<circle cx="50" cy="50" r="45" pathLength="100" stroke="'+color+'" stroke-dasharray="'+(end-start)+' 100" stroke-dashoffset="'+(-start)+'" transform="rotate(-90 50 50)"/>':'';
  scene.innerHTML=`
   <div class="foxTitle"><button data-go="home" aria-label="Back to Home">‹</button><h2>Steps</h2></div>
   ${date!==today?'<button class="foxToday">'+safe(planDayLabel(date))+' · Return to today</button>':''}
   <div class="foxLandscape">
    <div class="steps-hero-ring"><svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="45" stroke="#e9fff84a"/>${segment(0,walk,'#ffab88')}${segment(walk,pct,'#ffda61')}</svg>
    <div><b>${Math.round(pct)}%</b><strong style="font-size:${total>99999?9:11}cqw">${record||used?fmt(total):'—'}</strong>
    <small>${active?'steps counted':record?'steps walked':'No steps logged'}</small><span>${fmt(goal)} goal</span></div></div>
    ${fox?'<img src="./fitness-app/forest/fox-'+pose+'.webp" alt="">':''}
   </div>
   <div class="foxGap">${badge}</div>
   ${active?'<div class="foxLegend"><span>● '+fmt(count)+' walked</span> <span>● '+fmt(used)+' banked</span></div>':''}`;
  q('.steps-back').remove();
  q('.steps-hero').replaceWith(scene);
  scene.querySelector('.foxToday')?.addEventListener('click',()=>{movementSelectedDate=today;movementPage()});
  const status=q('#step-settings-status');
  scene.after(bank,status);
  bank.className='foxVault'+(date===today&&active?' foxGold':'');
  bank.dataset.applied=used;
  bank.style.setProperty('--light',.64+.36*level/100);
  bank.innerHTML=`<div class="foxChest"><h3>Step Bank</h3>
   <strong>${date===today&&active?fmt(used)+' applied':fmt(saved)+' / '+fmt(cap)}</strong>
   <span>${date===today&&active?fmt(saved)+' remaining':ledger.enabled?'steps saved':'Enable to save steps'}</span>
   <div><meter min="0" max="${cap||1}" value="${saved}" aria-label="Steps saved"></meter> ${level}%</div></div>
   <details><summary>How it works</summary></details>`;
  toggle.querySelector('strong').textContent='Enable Step Bank';
  const info=bank.querySelector('details');
  info.append(help);
  info.insertAdjacentHTML('beforeend','<p>Using banked steps adds them to your goal once. It does not change your recorded walking total or weekly chart.</p>');
  info.before(...actions,toggle);
  if(date!==today)info.before(Object.assign(document.createElement('p'),{textContent:'Current balance · Return to today to use steps.'}));
  if(spending&&used>Number(before)&&date===today){
   window.scrollTo(0,0);
   for(let i=0;i<18;i++){
    const spark=document.createElement('i');
    spark.style.cssText='--drift:'+(Math.random()*10-5)+'cqw;animation-delay:'+i*44+'ms';
    spark.onanimationend=()=>spark.remove();
    scene.append(spark);
   }
  }
  const measured=days.filter(d=>d.record);
  const sum=days.reduce((s,d)=>s+d.count,0),success=days.filter(d=>d.count+d.used>=d.goal).length;
  const peak=Math.max(goal,...days.map(d=>d.count)),avg=measured.length?fmt(Math.round(sum/measured.length)):'—';
  const chart=document.createElement('section');
  chart.className='foxChart';
  chart.innerHTML=`<h3>${date===today?'Your last 7 days':'7 days to '+safe(planDayLabel(date))}</h3>
   <div class="foxBars" style="--target:${goal/peak*100}%">
   ${days.map(({day,count,record},i)=>`<button type="button" data-fox-day="${i}" aria-pressed="${i===6}" aria-label="${safe(planDayLabel(day))}, ${record?fmt(count)+' steps':'not logged'}">
    <b style="height:${count/peak*100}%"><span>${record?fmt(count):'—'}</span></b>
    <small>${new Date(day+'T12:00:00').toLocaleDateString('en-US',{weekday:'short'})}</small></button>`).join('')}</div>
   <div class="foxStats"><div>${measured.length?fmt(sum):'—'}<small>total walked</small></div><div>${avg}<small>avg / logged day</small></div></div>
   `;
  const message=success?'You hit your goal '+success+(success===1?' day':' days')+' out of 7!':measured.length?'Every walk counts. One paw at a time!':'Log your first steps to start the trail.';
  const friend=fox?'<img src="./fitness-app/forest/fox-3.webp" alt="">':'';
  if(fox)chart.insertAdjacentHTML('beforeend','<div class="foxWeek">'+friend+'<strong>'+message+'</strong></div>');
  const grid=document.createElement('div');
  grid.className='creekGrid';
  grid.innerHTML=['Step goals','Log steps','Step history','Step sources'].map((label,i)=>'<button type="button" data-creek="'+i+'">'+label+'<span aria-hidden="true">›</span></button>').join('');
  status.after(chart,grid);
  grid.onclick=e=>{
   const action=e.target.closest('[data-creek]')?.dataset.creek;
   if(action==='0')goalEditor('steps');
   if(action==='2'){
    creekScroll=window.scrollY;creekHistory=true;
    bodyTab=null;destination=3;trendCategory='steps';trendPeriod='week';trendOffset=0;
    tab='progress';render();window.scrollTo(0,0);
   }
   if(action==='1'||action==='3')openCreek(action,date);
  };
  chart.onclick=e=>{
   const b=e.target.closest('[data-fox-day]');
   if(!b)return;
   chart.querySelectorAll('[data-fox-day]').forEach(el=>el.setAttribute('aria-pressed',el===b));
   const d=days[+b.dataset.foxDay],r=d.record,amount=d.count+d.used;
   const dialog=document.createElement('dialog');
   dialog.className='creekSheet';dialog.setAttribute('aria-label','Daily steps');
   dialog.innerHTML=`<button type="button" aria-label="Close">×</button>
    <h3>${safe(planDayLabel(d.day))}</h3><strong>${r?fmt(d.count)+' walked':'No steps logged'}</strong>
    <progress value="${Math.min(amount,d.goal)}" max="${d.goal}"></progress>
    <div>Daily goal <b>${fmt(d.goal)}</b></div>
    <div>Source <b>${r?safe(wellnessSourceLabel(r.source)):'—'}</b></div>
    <div>Banked steps <b>${fmt(d.used)}</b></div>
    <section>${friend}${amount>=d.goal?'Goal reached!':fmt(d.goal-amount)+(d.day===today?' steps to go':' below goal')}</section>
    <button class="creekSave">Log or edit steps</button>`;
   screen.append(dialog);
   dialog.onclose=()=>dialog.remove();
   dialog.querySelector('button').onclick=()=>dialog.close();
   dialog.querySelector('.creekSave').onclick=()=>{dialog.close();openCreek('1',d.day)};
   dialog.showModal();
  };
  // All source, date and manual controls are mounted only inside their respective views.
  while(grid.nextSibling)grid.nextSibling.remove();
 };
 let creekScroll=0,creekHistory=false;
 function openCreek(route,day){
  creekScroll=window.scrollY;
  movementSelectedDate=day;
  movementPage(route);window.scrollTo(0,0);
 }
 function returnCreek(){
  creekHistory=false;destination=null;trendCategory='';movementSelectedDate=foodDate();
  tab='movement';screen.querySelector('.creekPage')?.remove();
  render();window.scrollTo(0,creekScroll);
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-tab],[data-go],[data-progress-shortcut]'))creekHistory=false;
 },true);
 function creekDetail(route,date,record){
  const log=route==='1',q=s=>screen.querySelector(s),view=document.createElement('section');
  view.className='creekPage';view.dataset.creekPage=route;
  view.innerHTML='<div class="creekCover"><button aria-label="Back to Steps">‹</button><h2>'+(log?'Log steps':'Step sources')+'</h2></div>';
  view.querySelector('button').onclick=returnCreek;
  view.append(q('label[for="movement-date"]'),q('#movement-date'));
  const info=document.createElement('div');
  info.className='creekCount';
  info.innerHTML=record?'<b>'+safe(wellnessSourceLabel(record.source))+'</b><strong>'+record.value.toLocaleString()+' steps</strong>':'No steps logged for this day';
  if(log){
   const form=q('#movement-form'),input=q('#movement-steps');
   form.querySelector('label').textContent='Manual daily total';
   form.querySelector('.wellness-muted').remove();
   input.required=true;input.placeholder='Enter steps';
   input.insertAdjacentHTML('afterend','<small>Enter the full daily total. Saving selects Manual for this date.</small>');
   const submit=form.querySelector('button');
   submit.textContent='Save steps';submit.classList.add('creekSave');
   view.append(info,form);
  }else{
   const detail=q('.measurement-source-details'),manage=detail.querySelector('button[data-go]');
   detail.querySelector('summary').textContent='Reporting details';
   for(const el of detail.querySelectorAll(':scope > label,:scope > .app-choice-control,:scope > select'))view.append(el);
   if(record?.syncedAt)info.insertAdjacentHTML('beforeend','<small>Last imported '+safe(new Date(record.syncedAt).toLocaleString())+'</small>');
   manage.className='creekSave';manage.textContent='Manage connected apps';
   view.append(info);
   if(detail.querySelector('p'))view.append(detail);
   view.append(manage);
  }
  screen.replaceChildren(view);
 }
 if(tab==='progress'&&state.profile)progress();
})();
