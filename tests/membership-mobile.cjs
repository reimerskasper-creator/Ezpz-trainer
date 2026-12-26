const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:384,height:824}});
 page.setDefaultTimeout(8000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.host!=='localhost')return route.abort();
  const path='native/www'+u.pathname;
  if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:fs.readFileSync('native/www/index.html','utf8').replace('data-release="closed"','data-release="public"')});
  if(path.endsWith('capacitor-runtime.js'))return route.fulfill({contentType:'text/javascript',body:`
   window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>false,Plugins:{},registerPlugin:()=>({
    restore:async()=>({}),prices:async()=>({monthly:{label:'€4.19',currency:'EUR',micros:4190000},annual:{label:'€32.99',currency:'EUR',micros:32990000}}),
    buy:async()=>({token:'mock'})})};`});
  if(path.endsWith('vendor/supabase.js'))return route.fulfill({contentType:'text/javascript',body:`
   const user={id:'buyer',email:'mock@example.com'};
   window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{user}}}),getUser:async()=>({data:{user}}),onAuthStateChange:()=>{}},functions:{invoke:async(name,opts)=>({data:{state:opts.body?.token?'paid':localStorage.testStatus,now:Date.now(),end:Date.now()+86400000,plan:'annual',renew:true}})}})};`});
  if(!fs.existsSync(path))return route.abort();return route.fulfill({path});
 });
 await page.addInitScript(()=>{
  localStorage['ezpz.active']='buyer';localStorage['ezpz.android.buyer:consent']='local';
  localStorage['ezpz.android.buyer']=JSON.stringify({profile:{age:30,weight:75,height:180,goal:'gain',days:3,level:'Beginner',equipment:'home',sex:'male'},companionChosen:true,logs:[],weights:[]});
  localStorage.testStatus ||= 'trial';
 });
 await page.goto('https://localhost/');await page.waitForFunction(()=>window.EzpzEntry?.ready);
 assert.equal(await page.evaluate(()=>tab),'home');
 await page.evaluate(()=>localStorage.testStatus='expired');await page.reload();
 await page.getByText('Your free trial has ended').waitFor();
 await page.locator('#rate-annual').getByText(/32.99/).waitFor();
 await page.click('[data-tab="eat"]');assert.equal(await page.evaluate(()=>tab),'membership');
 await page.click('[data-go="account-privacy"]');await page.waitForSelector('#view-records');
 await page.click('[data-tab="home"]');await page.click('#choose-plan');
 await page.waitForSelector('#manage-play');await page.click('[data-tab="home"]');
 assert.equal(await page.evaluate(()=>tab),'home');assert.deepEqual(errors,[]);
 console.log('PASS mock trial, expiry, localized prices, data access and verified purchase');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
