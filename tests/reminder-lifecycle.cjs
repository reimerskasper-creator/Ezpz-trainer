const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require.resolve('../fitness-app/workout-reminders.js'),'utf8');
const document=new EventTarget(),entry={ready:false},writes=[];
let pending=0;
const bridge={
 async sync({items}){writes.push(items)},
 async addListener(){},
 async getPending(){pending++;return {}}
};
const window={Capacitor:{Plugins:{EzpzWorkoutReminder:bridge}},EzpzEntry:entry};
const state={};
vm.runInNewContext(src,{window,document,state,tab:'home',planner(){},save(){return true},
 validPlanDate:()=>true,foodDate:()=>'2026-12-28',knownWorkout:()=>true,planWorkout:x=>x,workoutTitle:()=> 'Full Body'});
(async()=>{
 await window.syncZoneAlarms();
 assert.equal(writes.length,0);assert.equal(pending,0);
 entry.ready=true;
 state.profile={};state.workoutSchedule={'2026-12-28':'A'};
 state.workoutReminders={a:{date:'2026-12-28',id:'A',slot:'main',mode:'same',time:'17:30'}};
 document.dispatchEvent(new Event('ezpz-profile-ready'));
 await window.syncZoneAlarms();
 assert.equal(pending,1);assert.equal(writes.length,1);
 assert.equal(writes[0][0].when,'2026-12-28T17:30');
 document.dispatchEvent(new Event('visibilitychange'));
 await window.syncZoneAlarms();
 assert.equal(writes.length,1);
 state.workoutSchedule={};
 document.dispatchEvent(new Event('visibilitychange'));
 await window.syncZoneAlarms();
 assert.equal(writes.length,2);assert.equal(writes[1].length,0);
 console.log('PASS reminders: locked boot, pending tap, resume, removal');
})().catch(e=>{console.error(e);process.exitCode=1});
