const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'../native/www'),out=path.resolve(__dirname,'../test-results');fs.mkdirSync(out,{recursive:true});
const bridgeSource=fs.readFileSync(path.resolve(__dirname,'../native/node_modules/@capacitor/android/capacitor/src/main/assets/native-bridge.js'),'utf8');
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':file.endsWith('.js')?'application/javascript':file.endsWith('.json')?'application/json':file.endsWith('.png')?'image/png':'image/jpeg'});res.end(e?'':b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();try{const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'America/New_York',isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await context.addInitScript({content:`window.testAllowed=[];window.testRead=0;window.testNativeCalls=[];window.androidBridge={postMessage(raw){const call=JSON.parse(raw);window.testNativeCalls.push(call.methodName);let data={};if(call.pluginId==='EzpzHealthConnect'){if(call.methodName==='sync'){window.testRead++;data=window.testPayload}else if(call.methodName==='checkSteps'){data=window.testStepReport}else if(call.methodName==='checkCalories'){window.testCalorieDate=call.options.date;data=window.testCalorieReport}else data={available:true,metrics:window.testAllowed}}if(call.pluginId==='EzpzBackup'&&call.methodName==='importDocument'){if(window.testImportError){setTimeout(()=>window.Capacitor.fromNative({callbackId:call.callbackId,success:false,error:{message:window.testImportError}}),0);return}data=window.testImportResult||{cancelled:false,text:window.testExportJson};}else if(call.pluginId==='EzpzBackup'){window.testExportJson=call.options.json;if(window.testBackupMode==='cancel')data={saved:false,cancelled:true};else if(window.testBackupMode==='failure'){setTimeout(()=>window.Capacitor.fromNative({callbackId:call.callbackId,success:false,error:{message:'Backup could not be saved and verified.'}}),0);return}else if(window.testBackupMode==='unverified')data={saved:true,verified:false};else if(window.testBackupMode==='pending'){window.testPendingBackup=call;return}else data={saved:true,verified:true,bytes:new TextEncoder().encode(call.options.json).length,fileName:'ezpz-fitness-backup.json'}}setTimeout(()=>window.Capacitor.fromNative({callbackId:call.callbackId,success:true,data}),0)}};\n`+bridgeSource+`\nwindow.Capacitor.PluginHeaders=[{name:'EzpzBackup',methods:['exportBackup','importDocument'].map(name=>({name,rtype:'promise'}))},{name:'EzpzHealthConnect',methods:['status','requestPermissions','sync','openSettings','checkSteps','checkCalories'].map(name=>({name,rtype:'promise'}))}];`});
// Test identity only. Retain the packaged Capacitor bridge and account gate.
await page.route('**/vendor/supabase.js',r=>r.fulfill({contentType:'text/javascript',body:`
const testIdentity=localStorage.testLogin?{id:'fixture',email:'fixture@example.com'}:null;
window.supabase={createClient:()=>({auth:{
 getSession:async()=>({data:{session:testIdentity&&{user:testIdentity}}}),
 getUser:async()=>({data:{user:testIdentity}}),onAuthStateChange:()=>{}
}})};`}));
await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
await page.locator('.google-start').waitFor();
assert.equal(await page.locator('#setup').isVisible(),false);
await page.evaluate(()=>localStorage.testLogin='yes');await page.reload();
await page.locator('#local').click();
await page.locator('#intro-setup-first-name').waitFor();assert.equal(await page.evaluate(()=>typeof Capacitor.registerPlugin),'function');assert.deepEqual(errors,[]);

await page.click('[data-field=sex] [data-val=male]');
await page.click('[data-field=goal] [data-val=maintain]');
assert.equal(await page.isVisible('#paceRow'),false);
await page.click('[data-field=days] [data-val="3"]');
await page.click('#startActivity summary');
await page.click('[data-field=activity] [data-val=moderate]');
for(const width of [320,390,430]){
 await page.setViewportSize({width,height:844});
 assert(await page.locator('#account-entry').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'one-page setup fits '+width);
}
for(const [field,value] of Object.entries({age:35,height:180,weight:80}))await page.fill('#intro-setup-'+field,String(value));
await page.click('#advance');
await page.click('#accept180');
assert.equal(await page.evaluate(()=>personalTarget().calories),2719);
await page.click('#with');await page.reload();
await page.waitForFunction(()=>window.EzpzEntry.ready);
// A reload during onboarding must resume the welcome tour before Home is interactive.
await page.locator('#forest-intro[open] .fi-skip').click();
assert.equal(await page.locator('#forest-intro').count(),0);
assert.equal(await page.evaluate(()=>tab),'home');
await page.waitForFunction(()=>!!document.querySelector('.foundation-steps'));
assert.equal(await page.locator('.home-edit-plan').count(),0);
await page.evaluate(()=>{tab='more';render()});
const beforeEdit=await page.evaluate(()=>JSON.stringify(state));
await page.locator('[data-action="reset"]').click();
await page.locator('#edit-plan-dialog').waitFor({state:'visible'});
assert.equal(await page.locator('#edit-plan-dialog').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(18, 61, 48)');
for(const width of [320,390,430]){await page.setViewportSize({width,height:844});assert(await page.locator('#edit-plan-dialog').evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}));}
await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(out,'edit-goals-dialog.jpg'),type:'jpeg',quality:90});
await page.locator('[data-edit-plan-cancel]').click();
assert.equal(await page.evaluate(()=>JSON.stringify(state)),beforeEdit);
await page.locator('[data-action="reset"]').click();await page.keyboard.press('Escape');
assert.equal(await page.evaluate(()=>JSON.stringify(state)),beforeEdit);
await page.locator('[data-action="reset"]').click();await page.locator('[data-edit-plan-continue]').click();
assert.equal(await page.inputValue('#intro-setup-goal'),'maintain');
await page.keyboard.press('Escape');
assert.equal(await page.evaluate(()=>JSON.stringify(state)),beforeEdit);
await page.locator('[data-action="reset"]').click();await page.locator('[data-edit-plan-continue]').click();
await page.click('#advance');await page.selectOption('#intro-setup-goal','gain');await page.click('#advance');await page.click('#advance');
assert.equal(await page.evaluate(()=>state.profile.goal),'gain');
assert.equal(await page.evaluate(()=>tab),'more');
await page.evaluate(raw=>{state=JSON.parse(raw);save();render()},beforeEdit);
await page.evaluate(()=>{tab='connected-apps';render()});
assert.equal(await page.locator('.connections-links [data-go=movement]').count(),0);
await page.locator('[data-connection-settings=tracker-settings]').click();await page.locator('[data-connection-help=permissions]').click();
await page.locator('[data-native-health="permissions"]').click();await page.waitForFunction(()=>document.getElementById('native-health-status').textContent.includes('No EZPZ access'));await page.keyboard.press('Escape');
await page.evaluate(()=>{window.testAllowed=['steps'];const date=foodDate();window.testPayload={version:1,from:date,through:date,metrics:['steps'],records:[{metric:'steps',value:8061,stepBasis:'whoop-period',periodStart:new Date(Date.now()-25*3600000).toISOString(),periodEnd:new Date(Date.now()-3600000).toISOString(),date,source:'whoop-health-connect',externalId:'native-package-'+date,unit:'count',updatedAt:new Date().toISOString()}]}});
await page.locator('[data-native-health="sync"]').click();await page.waitForFunction(()=>document.getElementById('native-health-status').textContent.includes('Imported 1'));
assert.equal(await page.evaluate(()=>selectedWellnessRecord('steps',foodDate()).value),8061);assert.deepEqual(errors,[]);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
// Native reads use a fresh updatedAt even when measurement content is unchanged.
await page.evaluate(()=>{window.testPayload.records[0].updatedAt=new Date(Date.now()+60000).toISOString()});
await page.locator('[data-native-health="sync"]').click();
await page.waitForFunction(()=>document.getElementById('native-health-status').textContent.includes('No new records'));
assert.equal(await page.evaluate(()=>state.wellnessRecords.filter(r=>r.source==='whoop-health-connect').length),1);
// A resume refresh and a manual refresh in the same turn share one native read.
assert.deepEqual(await page.evaluate(async()=>{
 const before=window.testRead;
 const first=refreshConnectedData('tracker'),second=refreshConnectedData('tracker');
 const ok=await first;
 return [first===second,ok,window.testRead-before,state.wellnessRecords.filter(r=>r.source==='whoop-health-connect').length];
}),[true,true,1,1]);
await page.evaluate(()=>{tab='home';render();window.beforeStepVisual=JSON.stringify(state)});
assert((await page.locator('.foundation-steps').innerText()).includes('Your steps'));
for(const width of [320,390,430]){
 await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.locator('.foundation-steps').screenshot({path:path.join(out,'steps-card-'+width+'.jpg'),type:'jpeg',quality:90});
}
await page.setViewportSize({width:390,height:844});
await page.evaluate(()=>{const today=foodDate(),prior=datePlus(today,-1),r=state.wellnessRecords.find(r=>r.metric==='steps');state.wellnessRecords=state.wellnessRecords.filter(r=>r.metric!=='steps');state.wellnessRecords.push({...r,date:prior});render()});
assert((await page.locator('.foundation-steps').innerText()).includes('Latest ·'));
assert((await page.locator('.foundation-steps').getAttribute('aria-label')).includes('No count shared for today yet.'));
await page.locator('.foundation-steps').screenshot({path:path.join(out,'steps-card-latest.jpg'),type:'jpeg',quality:90});
await page.evaluate(()=>{state.wellnessRecords=state.wellnessRecords.filter(r=>r.metric!=='steps');render()});
assert((await page.locator('.foundation-steps').innerText()).includes('Today · not logged'));
await page.locator('.foundation-steps').screenshot({path:path.join(out,'steps-card-empty.jpg'),type:'jpeg',quality:90});
await page.evaluate(()=>{state=JSON.parse(window.beforeStepVisual);render()});
if(await page.locator('.foundation-steps').getAttribute('aria-expanded')!=='true')await page.locator('.foundation-steps').click();await page.locator('[data-open-step-trend]').click();await page.waitForFunction(()=>tab==='progress'&&trendCategory==='steps');await page.locator('[data-go=movement]').click();await page.waitForFunction(()=>tab==='movement');
await page.evaluate(()=>{tab='movement';render()});
assert(!(await page.locator('.steps-hero-ring').innerText()).includes('calories'));
await page.locator('[data-creek="3"]').click();
await page.locator('.measurement-source-details > summary').first().click();assert((await page.locator('#screen').innerText()).includes('WHOOP reporting period'));
assert.equal(await page.locator('#movement-activeCalories,#movement-totalCalories').count(),0);
assert(!(await page.locator('#screen').innerText()).includes('2,608'));
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
await page.screenshot({path:path.join(out,'native-step-period.jpg'),type:'jpeg',quality:85,fullPage:true});
await page.evaluate(()=>{tab='connected-apps';render()});
assert((await page.locator('.native-health-card').filter({has:page.locator('[data-native-health="sync"]')}).innerText()).includes('Imports saved'));
assert.equal(await page.locator('.connection-heading').count(),0);
await page.evaluate(()=>{window.testStepReport={date:foodDate(),total:8061,text:'EZPZ step check v2\nSource filter: com.whoop.android only\nHealth Connect local-day steps: 7478\nWHOOP reporting-period steps: 8061'};window.beforeStepCheck=JSON.stringify(state)});
await page.locator('[data-connection-settings=tracker-settings]').click();await page.locator('[data-connection-help=permissions]').click();await page.locator('.native-health-details > details > summary').first().click();await page.locator('[data-native-health="check-steps"]').click();await page.waitForFunction(()=>!document.getElementById('native-step-report').hidden);
assert((await page.locator('#native-step-report-text').inputValue()).includes('EZPZ saved WHOOP steps'));assert.equal(await page.evaluate(()=>JSON.stringify(state)===window.beforeStepCheck),true);assert.equal(await page.evaluate(()=>window.testNativeCalls.includes('checkSteps')),true);
await page.screenshot({path:path.join(out,'native-step-check.jpg'),type:'jpeg',quality:85});
assert.equal(await page.locator('#native-calorie-check').count(),0);
await page.keyboard.press('Escape');
await page.evaluate(()=>{const date=foodDate();applyNativeHealthSnapshot({version:1,from:date,through:date,metrics:['sleep'],records:[{metric:'sleep',value:411,date,source:'whoop-health-connect',externalId:'generic-sleep-'+date,unit:'minutes',updatedAt:new Date().toISOString()}]});tab='sleep';render()});
await page.locator('.sleep-pod-last').click();
assert.match(await page.locator('.sleep-my-source').innerText(),/Synced from WHOOP/i);
await page.getByRole('button',{name:'Sleep stages & trends'}).click();
assert.equal(await page.locator('.sleep-stage-grid').count(),0);assert.equal(await page.evaluate(()=>selectedWellnessRecord('sleep',foodDate()).value),411);
await page.screenshot({path:path.join(out,'native-package-startup.jpg'),type:'jpeg',quality:85});
await page.keyboard.press('Escape');
await page.evaluate(()=>{tab='more';render();window.beforeBackup=JSON.stringify(state);window.testBackupMode='cancel'});await page.locator('[data-go="account-privacy"]').click();
await page.locator('.data-tools [data-action="export"]').click();await page.waitForFunction(()=>document.getElementById('backup-status').textContent.includes('cancelled'));
assert.equal(await page.evaluate(()=>readDeviceSafety().lastExportVerifiedAt),undefined);
for(const mode of ['failure','unverified']){
 await page.evaluate(mode=>window.testBackupMode=mode,mode);await page.locator('.data-tools [data-action="export"]').click();
 await page.waitForFunction(()=>!backupExportBusy);assert.equal(await page.evaluate(()=>readDeviceSafety().lastExportVerifiedAt),undefined);
 assert(!(await page.locator('#backup-status').innerText()).includes('saved and verified:'));
}
await page.evaluate(()=>{window.testBackupMode='pending'});await page.locator('.data-tools [data-action="export"]').click();
assert.equal(await page.locator('.data-tools [data-action="export"]').isDisabled(),true);
assert.equal(await page.evaluate(()=>readDeviceSafety().lastExportVerifiedAt),undefined);
await page.evaluate(()=>{const call=window.testPendingBackup;window.Capacitor.fromNative({callbackId:call.callbackId,success:true,data:{saved:true,verified:true,bytes:new TextEncoder().encode(call.options.json).length,fileName:'ezpz-fitness-backup.json'}})});
await page.waitForFunction(()=>document.getElementById('backup-status').textContent.includes('Backup saved and verified:'));
assert.equal(await page.evaluate(()=>JSON.stringify(state)===window.beforeBackup),true);
assert.equal(await page.evaluate(()=>JSON.stringify(JSON.parse(window.testExportJson))===JSON.stringify(state)),true);
assert(await page.evaluate(()=>Number.isFinite(Date.parse(readDeviceSafety().lastExportVerifiedAt))));
await page.locator('.data-tools').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'native-backup-save.jpg'),type:'jpeg',quality:85});
// Restore the exported bytes in this isolated browser; no real phone data is erased.
const exported=await page.evaluate(()=>window.testExportJson);
// Routine restore is automatic. Keep exercising the old native file reader
// through its legacy controls in the test harness only.
assert.equal(await page.locator('#restore-file').count(),0);
await page.evaluate(()=>{
 const host=document.createElement('section');
 host.innerHTML='<button id="restore-file" data-native-backup-select>Import</button><p id="restore-file-status"></p><button data-action="restore">Restore</button>';
 document.querySelector('.data-tools').append(host);
});
await page.evaluate(()=>{const el=document.getElementById('restore-file');for(let parent=el.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;window.beforeRestoreWellness=JSON.stringify(cleanWellnessRecords(state.wellnessRecords))});
for(const result of [{cancelled:true},{cancelled:false,text:''},{cancelled:false,text:'invalid'},{cancelled:false,text:'{"format":"ezpz-plan"}'}]){
 await page.evaluate(result=>{window.testImportResult=result},result);await page.locator('#restore-file').click();
 await page.waitForFunction(()=>document.getElementById('restore-file-status').textContent.length>0);
 assert.equal(await page.evaluate(()=>nativeRestoreFile),null);assert.equal(await page.evaluate(()=>JSON.stringify(state)===window.beforeBackup),true);
 await page.evaluate(()=>document.getElementById('restore-file-status').textContent='');
}
await page.evaluate(()=>{window.testImportError='This file is empty (0 bytes). Export a new copy.'});await page.locator('#restore-file').click();await page.waitForFunction(()=>document.getElementById('restore-file-status').textContent.includes('empty'));assert.equal(await page.evaluate(()=>nativeRestoreFile),null);
await page.evaluate(text=>{window.testImportError='';window.testImportResult={cancelled:false,text}},exported);
await page.locator('#restore-file').click();await page.waitForFunction(()=>nativeRestoreFile!==null);
await page.locator('[data-action="restore"]').click();
await page.locator('dialog.ez-confirm[open]').filter({hasText:"Replace all fitness data"}).locator('button[value="yes"]').click();
await page.waitForFunction(()=>tab==="home");
assert.equal(await page.evaluate(()=>JSON.stringify(cleanWellnessRecords(state.wellnessRecords))===window.beforeRestoreWellness),true);
assert.equal(await page.evaluate(()=>state.profile.age),35);assert.deepEqual(errors,[]);
// Plan import uses the same native reader, then previews before any schedule changes.
await page.evaluate(()=>{tab='planner';render();scheduleWorkout(foodDate(),'ezpz-workout');window.expectedPlanExercises=planWorkout('ezpz-workout').exercises.map(x=>({name:x.name,sets:x.sets,reps:String(x.reps)}));window.planImportSnapshot=JSON.stringify(state);window.testPlanText=JSON.stringify(capturePlanPackage('Transfer test',true));tab='more';render();window.planImportSnapshot=JSON.stringify(state)});
await page.evaluate(()=>{tab='planner';render()});await page.locator('[data-plan-manage="library"]').click();await page.click('.welcome157 .explore159');await page.locator('.plan-library-dialog [data-plan-manage="import"]').click();
for(const text of ['', 'broken JSON', exported]){
 await page.evaluate(text=>{window.testImportResult={cancelled:false,text}},text);
 await page.locator('#plan-import-file').click();await page.waitForFunction(()=>document.querySelector('.plan-dialog-status').textContent.length>0);
 assert.equal(await page.evaluate(()=>JSON.stringify(state)===window.planImportSnapshot),true);
 await page.evaluate(()=>document.querySelector('.plan-dialog-status').textContent='');
}
await page.evaluate(()=>window.testImportResult={cancelled:false,text:window.testPlanText});await page.locator('#plan-import-file').click();await page.waitForSelector('#plan-import-start');
assert.equal(await page.evaluate(()=>JSON.stringify(state)===window.planImportSnapshot),true);
const importStart = await page.evaluate(()=>datePlus(foodDate(),7));
await page.locator('#plan-import-start').fill(importStart);
await page.locator('#plan-import-start').dispatchEvent('change');
await page.locator('#plan-manager-dialog button[type=submit]').click();
await page.waitForFunction(date=>planSettings().start===date,importStart);
assert.equal(await page.locator('body').getAttribute('data-view'),'planner');assert.equal(await page.locator('.header-return').count(),0);assert(await page.locator('.planner-calendar-link>svg').first().evaluate(el=>el.getBoundingClientRect().width<=24));
assert.deepEqual(await page.evaluate(date=>planWorkout(state.workoutSchedule[date]).exercises.map(x=>({name:x.name,sets:x.sets,reps:String(x.reps)})),importStart),await page.evaluate(()=>window.expectedPlanExercises));assert.deepEqual(errors,[]);
console.log('PASS: actual packaged HTML boots setup/home and uses unmodified Capacitor native bridge + runtime for permission and sync calls. Android transport and test identity are simulated.');await context.close();}finally{await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});

