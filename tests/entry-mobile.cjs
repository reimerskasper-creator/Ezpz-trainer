const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:384,height:824}});
 page.setDefaultTimeout(4500);
 page.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,100))});
 page.on('pageerror',e=>console.error(e.message.slice(0,130)));
 await page.route('**/*',async route=>{
 const u=new URL(route.request().url());
 if(u.host!=='localhost')return route.abort();
 const path='native/www'+(u.pathname==='/'?'/index.html':u.pathname);
 if(path.endsWith('capacitor-runtime.js'))return route.fulfill({contentType:'text/javascript',body:`window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>false,Plugins:{}}`});
 if(path.endsWith('vendor/supabase.js'))return route.fulfill({contentType:'text/javascript',body:`
 const id=window.EzpzWalkthrough?localStorage['ezpz.walk.auth']:localStorage.testUser, user=id?{id,email:'test@example.com'}:null;
 window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:user&&{user}}}),getUser:async()=>({data:{user}}),onAuthStateChange:()=>{}},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:null})})})}),rpc:async(name,p)=>{
 if(name==='ezpz_push'){localStorage.cloud=JSON.stringify({parts:p.edits,photos:p.images,revision:1});return {data:1}}
 return {data:JSON.parse(localStorage.cloud||'{"revision":0}')}
 }})};`});
 if(!fs.existsSync(path))return route.abort();
 return route.fulfill({path});
 });
 await page.goto('https://localhost/');
 const click=s=>page.locator(s).click();
 await page.waitForSelector('.google-start');
 if(process.env.REVIEW)await page.screenshot({path:'/tmp/welcome.png'});
 await page.evaluate(()=>localStorage.testUser='userA');
 await page.reload();
 await click('#allow');
 await page.locator('#intro-setup-first-name').fill('Alex');
 if(process.env.REVIEW)await page.screenshot({path:'/tmp/setup.png'});
 await click('#advance');await click('#previous');await click('#advance');if(process.env.REVIEW)await page.screenshot({path:'/tmp/step2.png'});await click('#advance');if(process.env.REVIEW)await page.screenshot({path:'/tmp/step3.png'});
 for(const [k,v] of Object.entries({age:35,height:180,weight:80}))await page.fill('#intro-setup-'+k,String(v));
 await click('#advance');await page.fill('#nickname','Boo');if(process.env.REVIEW)await page.screenshot({path:'/tmp/meet.png'});await click('#with');
 await page.waitForFunction(()=>window.EzpzEntry.ready&&localStorage.cloud);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.cloud).parts.companionName),'Boo');
 await page.evaluate(()=>{localStorage.removeItem(EzpzEntry.key);localStorage.removeItem(EzpzEntry.key+':sync')});
 await page.reload();await page.waitForFunction(()=>window.EzpzEntry.ready);
 assert.equal(await page.evaluate(()=>state.firstName),'Alex');
 await page.evaluate(()=>{state.firstName='Kasper';saveManualMovement(foodDate(),{steps:6791,stepGoal:8000});render()});
 await page.locator('[data-next-tip] img').evaluate(img=>img.decode());
 if(process.env.REVIEW)await page.screenshot({path:'/tmp/home114.png'});
 assert.match(await page.innerText('.home-speech'),/1,209/);
 for(const route of ['movement','eat','sleep','progress','zone']){
  assert.equal(await page.getAttribute('.home-speech','data-go'),route);
  await click('.home-speech');assert.equal(await page.evaluate(()=>tab),route);
  await page.evaluate(()=>{tab='home';render()});await click('[data-next-tip]');
 }
 // The photo and its movable rings stay independent of the companion.
 await page.evaluate(()=>{
  const canvas=document.createElement('canvas');
  state.personalPhotos={'photo-test':canvas.toDataURL('image/jpeg')};
  state.homeBackground={photoId:'photo-test',x:24,y:38,zoom:1.3};
  state.homeAppearance=cleanHomeAppearance({ringArea:'photo',rings:{overall:{x:32,y:45,size:1}}});
  render();
 });
 const overall=page.locator('.home-week-card [data-ring-id="overall"]');
 const position=async()=>overall.evaluate(el=>el.style.left);
 const left=await position();assert(left);
 const toggle='[data-home-panel="overview"]';
 await click(toggle);await page.waitForSelector('.home-week-card[data-folded=true]');
 assert.equal(await page.locator('.home-week-card [data-ring-id]').count(),6);
 await click(toggle);await page.waitForSelector('.home-week-card[data-folded=false]');
 assert.equal(await position(),left);
 assert(await page.evaluate(()=>document.querySelector('.home-week-card').style.backgroundPosition.includes('24% 38%')&&!getComputedStyle(document.querySelector('.home-friend')).backgroundImage.includes('data:image')));
 await click('.home-settings');assert.equal(await page.evaluate(()=>tab),'more');
 await page.evaluate(()=>{tab='home';render()});
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:824});
  await page.evaluate(()=>{state.firstName='AlexandriaJosephineLongname';render()});
  assert(await page.locator('.home-friend').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.getBoundingClientRect().bottom<=document.querySelector('.home-week-card').getBoundingClientRect().top));
 }
 await page.setViewportSize({width:384,height:824});
 await page.evaluate(()=>{state.firstName='Alex';state.sleepSpace.ghost=false;render()});
 assert.equal(await page.locator('.home-friend').count(),0);
 assert.match(await page.innerText('.home-greeting'),/Alex/);
 await page.evaluate(()=>{state.sleepSpace.ghost=true;render()});
 await page.evaluate(()=>{tab='more';render()});
 const shot=async name=>{if(process.env.REVIEW)await page.screenshot({path:'/tmp/'+name+'.png'})};
 await shot('more');await click('[data-go=my-account]');await shot('account');
 await click('#ez-settings summary');await click('#change-save');await shot('confirmation');await click('dialog.ez-confirm button[value=cancel]');
 assert.equal(await page.evaluate(()=>localStorage.getItem(EzpzEntry.key+':consent')),'allow');
 await page.evaluate(()=>{tab='more';render()});await click('[data-go=membership]');await page.waitForSelector('.ez-scenery');
 await click('#preview-membership');await page.locator('#another-reason img').evaluate(img=>img.decode());await shot('offers');
 for(const [kind,price] of [['annual','$29.99'],['monthly','$3.99']]){
  await click('#rate-'+kind);
  const lines=await page.evaluate(()=>Array.from({length:26},()=>{
   const b=document.querySelector('#another-reason'),line=b.querySelector('strong').textContent;b.click();return line;
  }));
  assert.equal(new Set(lines.slice(0,25)).size,25);
  assert.notEqual(lines[24],lines[25]);
  assert(lines.every(line=>line.includes(price)));
 }
 await click('#rate-monthly');await click('#choose-plan');await page.getByText('Preview only. No purchase was made.').waitFor();
 await click('#end-preview');await page.getByText('Full access').waitFor();
 await page.evaluate(()=>{tab='more';render()});await click('[data-go=account-privacy]');await shot('privacy');
 await page.evaluate(()=>state.logs.push({date:'2026-10-20',title:'Leg Day A',exercises:[{name:'Goblet squat',reps:'11, 11, 11'}]}));
 await click('#view-records');await page.locator('.ez-records summary').filter({hasText:'Training'}).click();
 await page.getByText(/Leg Day A.*Goblet squat/).waitFor();assert.equal(await page.locator('.ez-records pre').count(),0);
 await click('.ez-confirm button');
 await page.evaluate(()=>{tab='more';render()});await click('.more-personalize summary');await click('#rename-ghost');
 assert.equal(await page.inputValue('#nickname'),'Boo');await click('#without');assert.equal(await page.evaluate(()=>tab==='more'&&state.sleepSpace.ghost===false),true);
 await page.evaluate(()=>EzpzEntry.flush());
 await page.evaluate(()=>{delete localStorage.cloud;localStorage.testUser='userB'});
 await page.reload();await click('#local');await page.waitForSelector('#intro-setup-first-name');
 assert.equal(await page.inputValue('#intro-setup-first-name'),'');
 await page.addInitScript(()=>{window.EzpzWalkthrough=localStorage.build});
 const normal=await page.evaluate(()=>{localStorage.build='one';localStorage.cloud='protected';return localStorage.getItem('ezpz.android.userA')});
 await page.reload();await page.waitForSelector('.google-start');
 await page.evaluate(()=>localStorage['ezpz.walk.auth']='userA');
 await page.reload();await click('#local');await page.waitForSelector('#intro-setup-first-name');
 assert.equal(await page.inputValue('#intro-setup-first-name'),'');
 await page.fill('#intro-setup-first-name','New');await click('#advance');await click('#advance');
 for(const [k,v] of Object.entries({age:34,height:176,weight:75}))await page.fill('#intro-setup-'+k,String(v));
 await click('#advance');await click('#without');await page.reload();await page.waitForFunction(()=>EzpzEntry.ready);
 assert.equal(await page.evaluate(()=>state.firstName),'New');
 await page.evaluate(()=>localStorage.build='two');await page.reload();await page.waitForSelector('.google-start');
 assert.equal(await page.evaluate(()=>localStorage.getItem('ezpz.walk.ezpz.android.userA')),null);
 assert.equal(await page.evaluate(()=>localStorage.getItem('ezpz.android.userA')),normal);
 assert.equal(await page.evaluate(()=>localStorage.cloud),'protected');
 console.log('PASS: Android welcome, consent, setup, companion, recovery and account switching with mocked services');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
