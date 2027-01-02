const assert=require("node:assert/strict");
const src=require('fs').readFileSync(require('path').join(__dirname,'../fitness-app/home-background.js'),'utf8');
const {lightAt,forestState}=Function(src.slice(src.indexOf('function lightAt'),src.indexOf('const forestURL'))+';return {lightAt,forestState}')();
assert.deepEqual([0,299,300,389,390,479,480,959,960,1079,1080,1199,1200,1439].map(lightAt),'night night dawn dawn sunrise sunrise day day golden-hour golden-hour dusk dusk night night'.split(' '));
assert.deepEqual([0,1,24,25,49,50,74,75,99,100].map(n=>forestState(n).eat),'empty light light ingredients ingredients chop chop cook cook complete'.split(' '));
assert.deepEqual([null,0,49.9,50,74.99,75,99.99,100,115].map(n=>forestState(0,n).sleep),'missing low low yawn yawn rest rest complete complete'.split(' '));
assert.deepEqual([0,1,9,10,20,24,25,30,40,49,50,60,70,74,75,80,90,99,100,110].map(n=>forestState(0,0,false,false,false,n).flies),[0,12,12,16,20,20,20,24,28,28,32,40,48,48,48,52,56,56,64,64]);
for(const rest of [false,true])for(const done of [false,true])for(const check of [false,true]){
 const s=forestState(0,null,done,rest,check,0);
 assert.equal(s.train,done?'complete':rest?'rest':'ready');assert.equal(s.zone,check?'after':'before');
}
console.log('Forest boundaries and all training/rest/check-in combinations passed');
const forestLayout=Function(src.slice(src.indexOf('function forestLayout'),src.indexOf('function defaultRings'))+';return forestLayout')();
for(const w of [246,278,312,344,374,430])for(const h of [235,295,320,400,460])for(const details of [true,false]){
 const {art,small,large,top,row}=forestLayout(w,h,details);
 assert(art+row+8<=h,'Lower actors clear the ring row');
 assert(top>=0&&top+large+28<=art,'Overall and caption fit');
 assert(small<=w/5&&large<=w*.27,'Rings fit across the forest');
}
console.log('Forest ring spacing passed for 60 layouts');
const plan=Function(src.slice(src.indexOf('const mealStages'),src.indexOf('const colors='))+src.slice(src.indexOf('function momentPlan'),src.indexOf('function particles('))+';return momentPlan')();
for(const [n,stage] of ['light','ingredients','chop','cook','complete'].entries()){
 const next=plan('eat',stage,{eat:n});
 assert(next.ready);assert.equal(next.step,n+1);
 assert(!plan('eat',stage,{eat:n+1}).ready);
}
assert(plan('train','rest',{}).ready);
assert(plan('train','complete',{rest:true}).ready);
assert(!plan('train','rest',{rest:true}).ready);
assert(!plan('sleep','missing',{}).ready);
assert(plan('sleep','low',{}).ready);
assert(!plan('sleep','complete',{sleep:true}).ready);
assert(!plan('zone','before',{}).ready);
assert(plan('zone','after',{}).ready);
console.log('Forest milestone and recovery-to-training transitions passed');
const reconcile=Function(src.slice(src.indexOf('const mealStages'),src.indexOf('const colors='))+src.slice(src.indexOf('function reconcile('),src.indexOf('function refreshClaims('))+';return reconcile')();
const won={eat:5,sleep:true,sleepPose:'complete',manual:true,zone:true,complete:true,steps:true,finale:true};
const all=forestState(100,100,true,false,true,100);
const changed={...won};
assert(!reconcile(changed,all,true,true,true,false));
reconcile(changed,all,true,false,true,false);
assert(!changed.finale&&changed.zone&&changed.sleep&&changed.complete&&changed.eat===5);
reconcile(changed,forestState(53,100,false,true,false,0),false,true,false,true);
assert.equal(changed.eat,3);assert(!changed.sleep&&!changed.complete&&!changed.zone);
for(const id of ['eat','sleep','train','zone'])assert(plan(id,all[id],changed).ready);
const fallback={...won};
reconcile(fallback,forestState(100,85,true,false,true,100),false,true,true,false);
assert(!fallback.sleep&&!fallback.finale&&fallback.zone);
console.log('Reversible milestones, source switch and Steps participation passed');

// Loading an entire replay at once used to decode seven images before motion.
{
 const decoded=[];
 class FakeImage {
  decode(){decoded.push(this.src);return Promise.resolve()}
 }
 const makeWindow=Function('Image',src.slice(src.indexOf('function momentWindow('),src.indexOf('function addMoment('))+';return momentWindow')(FakeImage);
 const sequence=['quilt','missing','rest','low','yawn','jump','complete'];
 const queue=makeWindow(sequence,id=>'sleep-'+id);
 assert.deepEqual(decoded,['sleep-quilt']);
 sequence.forEach((pose,i)=>{
  assert.equal(queue.take(i),'sleep-'+pose);
  assert.equal(decoded.length,Math.min(i+2,sequence.length));
 });
 queue.clear();
 const single=makeWindow(['complete'],String);
 assert.equal(single.take(0),'complete');
 single.clear();
 console.log('Replay order, single pose and bounded lookahead passed');
}
