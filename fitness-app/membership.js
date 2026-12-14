(()=>{
'use strict';
if(!window.Capacitor?.isNativePlatform?.())return;
const live=document.currentScript.dataset.release==='public';
const play=live?Capacitor.registerPlugin('EzpzMembership'):null;
const day=86400000;
let client,access={state:live?'checking':'closed'},timer,prices={},busy=false,plan='annual',index=0,until=0;
const reasons=[
 'A year of EZPZ for about two pizzas. You can still have the pizza!',
 'Your gym membership probably doesn’t come with a ghost.',
 'One home for your meals, sleep, workouts and quiet moments.',
 'Turn a favorite meal into a quick log for tomorrow.',
 'Train at home, at the gym or wherever your day takes you.',
 'Build your own cookbook, one good meal at a time.',
 'See how your week adds up, even when a day goes sideways.',
 'No need to remember what you lifted last Tuesday.',
 'Make a plan that fits your week. Change it when life happens.',
 'Give your bedtime routine a little breathing room.',
 'Save a workout you love and come back to it anytime.',
 'Even your rest days have a place here.',
 'A shopping list that starts with your meal plan? Yes, please.',
 'Log a snack before the crumbs hit the floor.',
 'You pick the goals. I’ll bring the encouragement.',
 'Keep your favorite foods a tap away.',
 'Your training history can help you choose your next challenge.',
 'A minute to breathe counts, too.',
 'Make a little space for how you feel today.',
 'Check your steps without losing sight of the bigger picture.',
 'See the patterns in your sleep, one night at a time.',
 'Your goals can change. Your plan can change with them.',
 'Give your favorite recipes a home of their own.',
 'Track your progress without making it all about weight.',
 'Build a workout from the exercises you actually enjoy.',
 'Your next meal and your next workout can share a calendar.',
 'From your first rep to your last stretch, I’m cheering for you.',
 'Your check-ins tell a story that numbers alone can’t.',
 'You can even give me a name. I’m flexible.',
 'One membership covers all four parts of EZPZ.'
];
const demo={monthly:{label:'$3.99',micros:3990000,currency:'USD'},annual:{label:'$29.99',micros:29990000,currency:'USD'}};
const days=()=>Math.max(0,Math.ceil((until-Date.now())/day));
const locked=()=>live&&!['trial','paid'].includes(access.state);
function repaint(){if(window.EzpzEntry?.ready&&(tab==='membership'||locked()))render()}
async function refresh(token){
 const {data,error}=await client.functions.invoke('ezpz-membership',{body:token?{token}:{}});
 if(error||!['paid','trial','expired'].includes(data?.state)||!Number.isFinite(data.end)||!Number.isFinite(data.now))throw Error();
 access=data;until=Date.now()+data.end-data.now;clearTimeout(timer);
 if(!locked())timer=setTimeout(()=>{access={state:'checking'};repaint();check()},Math.max(1000,Math.min(until-Date.now(),day)));
}
async function check(){
 if(!live||busy||!client)return;
 busy=true;
 try{
  await refresh();
  if(access.state!=='paid'){
   const purchase=await play.restore().catch(()=>null);
   if(purchase?.token)await refresh(purchase.token);
   prices=await play.prices().catch(()=>({}));
  }
 }catch{if(access.state==='checking'||Date.now()>=until)access={state:'offline'}}
 finally{busy=false;repaint()}
}
function draw(box,preview=false,notice=''){
 const status=preview?'trial':access.state,offers=preview?demo:prices;
 box.innerHTML='<h2>Membership</h2>';
 const put=markup=>box.insertAdjacentHTML('beforeend',markup);
 const button=(id,label)=>'<button type="button" id="'+id+'">'+label+'</button>';
 const hero=(headline,subtitle)=>put('<div class="ez-scenery"><h2>'+safe(headline)+'</h2>'+safe(subtitle)+'</div>');
 const on=(id,fn)=>{const b=box.querySelector('#'+id);if(b)b.onclick=fn};
 if(preview)put('<strong class="demo-label">Preview only · No charges or trial</strong>');
 if(status==='paid'){
  hero('Active membership',access.plan==='annual'?'Annual · Full access':'Monthly · Full access');
  put('<div class="ez-note">'+(access.grace?'Check your payment in Google Play. ':access.renew?'Next renewal ':'Access until ')+new Date(access.end).toLocaleDateString()+'</div>'+button('manage-play','Manage in Google Play'));
  on('manage-play',()=>play.manage().catch(()=>draw(box,false,'Could not open Google Play.')));
 }else if(status==='offline'||status==='checking'){
  hero('Check membership','Connect to the internet to verify access.');
  put(button('retry-access','Try again'));on('retry-access',check);
 }else{
  const left=preview?5:days();
  hero(status==='trial'?'Free trial · '+left+' day'+(left===1?'':'s')+' left':'Your free trial has ended',preview?'Example of a seven-day trial.':'You haven’t been charged.');
  if(!offers[plan])plan=offers.annual?'annual':'monthly';
  const m=offers.monthly,a=offers.annual;
  const discount=a&&m&&a.currency===m.currency?Math.floor(100*(1-a.micros/(12*m.micros))):0;
  for(const key of ['monthly','annual']){
   const offer=offers[key];if(!offer)continue;
   const annual=key==='annual';
   put('<button class="rate" aria-pressed="'+(plan===key)+'" id="rate-'+key+'"><span>'+(annual?'Annual':'Monthly')+'<small>'+safe(offer.label)+(annual?' / year':' / month')+'</small></span>'+(annual&&discount>0?'<em>Save '+discount+'%</em>':'')+'</button>');
   on('rate-'+key,()=>{plan=key;draw(box,preview)});
  }
  if(state.sleepSpace?.ghost!==false){
   const quote=()=>index===0&&(!a||a.currency!=='USD'||a.micros!==29990000||plan!=='annual')?'One little ghost. Four ways to work on your goals.':reasons[index];
   put('<button id="another-reason"><img src="./brand/zone-companion.webp" alt=""><span><strong aria-live="polite"></strong><small>↻ Tap for another reason</small></span></button>');
   const line=box.querySelector('#another-reason strong');line.textContent=quote();
   on('another-reason',()=>{index=(index+1)%reasons.length;line.textContent=quote()});
  }
  if(offers[plan]){
   put(button('choose-plan','Continue with '+plan)+'<small class="terms">'+safe(offers[plan].label)+' billed '+(plan==='annual'?'yearly':'monthly')+'. Starts on purchase. Renews automatically until canceled in Google Play.</small>');
   on('choose-plan',()=>preview?draw(box,true,'Preview only. No purchase was made.'):purchase(false));
  }else{put('<p>Plans are temporarily unavailable.</p>'+button('retry-access','Refresh plans'));on('retry-access',check)}
  put(button('restore-plan','Restore purchases'));on('restore-plan',()=>preview?draw(box,true,'Preview only. No purchases were checked.'):purchase(true));
 }
 if(notice)put('<p role="status">'+safe(notice)+'</p>');
 if(preview){put(button('end-preview','Back to closed testing'));on('end-preview',()=>render())}
 else if(locked())put('<button data-go="account-privacy">View or export my data</button><button data-account="signout">Sign out</button>');
 async function purchase(restore){
  if(!live||preview||busy)return;
  busy=true;box.querySelectorAll('button').forEach(b=>b.disabled=true);
  let msg='';
  try{
   const result=restore?await play.restore():await play.buy({plan,hash:access.hash});
   if(result?.token){await refresh(result.token);if(access.state!=='paid')msg='No active membership found.'}
   else msg=result?.pending?'Payment pending. Access begins after confirmation.':restore?'No purchases found for this Play account.':'Checkout canceled.';
  }catch{msg='Unable to verify. Check your Google account and try Restore purchases.'}
  finally{busy=false;if(box.isConnected)draw(box,false,msg)}
 }
}
window.EzpzMembership={live,locked,draw,async start(c){if(!live)return;client=c;await check()},
 get label(){return ({closed:'Free during closed testing',paid:'Active membership',trial:'Free trial · '+days()+' days left',expired:'Trial ended'})[access.state]||'Check membership'}};
document.addEventListener('visibilitychange',()=>{if(live&&!document.hidden)check()});
window.addEventListener('online',()=>{if(locked())check()});
})();
