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
 const id=localStorage.testUser, user=id?{id,email:'test@example.com'}:null;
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
 await page.evaluate(()=>{tab='more';render()});
 const shot=async name=>{if(process.env.REVIEW)await page.screenshot({path:'/tmp/'+name+'.png'})};
 await shot('more');await click('[data-go=my-account]');await shot('account');
 await click('#ez-settings summary');await click('#change-save');await shot('confirmation');await click('dialog.ez-confirm button[value=cancel]');
 assert.equal(await page.evaluate(()=>localStorage.getItem(EzpzEntry.key+':consent')),'allow');
 await page.evaluate(()=>{tab='more';render()});await click('[data-go=membership]');await page.waitForSelector('.ez-scenery');
 await page.evaluate(()=>{tab='more';render()});await click('[data-go=account-privacy]');await shot('privacy');
 await click('#view-records');await click('.ez-confirm button');
 await page.evaluate(()=>{tab='more';render()});await click('.more-personalize summary');await click('#rename-ghost');
 assert.equal(await page.inputValue('#nickname'),'Boo');await click('#without');assert.equal(await page.evaluate(()=>tab==='more'&&state.sleepSpace.ghost===false),true);
 await page.evaluate(()=>EzpzEntry.flush());
 await page.evaluate(()=>{delete localStorage.cloud;localStorage.testUser='userB'});
 await page.reload();await click('#local');await page.waitForSelector('#intro-setup-first-name');
 assert.equal(await page.inputValue('#intro-setup-first-name'),'');
 console.log('PASS: Android welcome, consent, setup, companion, recovery and account switching with mocked services');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
