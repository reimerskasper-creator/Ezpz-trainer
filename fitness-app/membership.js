(()=>{
'use strict';
if(!window.Capacitor?.isNativePlatform?.())return;
const live=document.currentScript.dataset.release==='public';
const play=live?Capacitor.registerPlugin('EzpzMembership'):null;
const day=86400000;
let client,access={state:live?'checking':'closed'},timer,prices={},busy=false,plan='annual',until=0;
const jokes={
 annual:[
  'A year for @? About two pizzas. You can still have the pizzas!',
  '@ a year. My annual salary fits in a birthday card.',
  '@ for 365 days. My accountant keeps asking if I missed a zero.',
  'A year for @. Even my piggy bank said “Is that it?”',
  '@ a year. I’ve seen movie popcorn put up a good fight.',
  'My yearly fee is @. My Halloween costume budget? One bedsheet.',
  '@ for a year. That’s a very small pile of treasure for a haunted chest.',
  'A whole year for @. Somewhere, a printer cartridge is laughing.',
  '@ a year. Ever seen a delivery fee try to beat that in one night?',
  'A year for @. My annual raise was a pat on the sheet.',
  '@ for all twelve months. Even February pays its share.',
  '@ a year. I’ve seen a single airport sandwich get ambitious.',
  'A year for @. That’s one souvenir mug at a very confident gift shop.',
  '@ for a year. Imagine telling a parking meter it has to make that last.',
  'My annual fee is @. My annual dry cleaning bill is sadly higher.',
  '@ a year. Finally, a yearly expense that fits on a tiny receipt.',
  'A year for @. My financial advisor is a couch cushion.',
  '@ a year. That’s a lot of haunting per coin.',
  '@ for twelve months. My landlord prefers twelve payments of “BOO!”',
  'A year for @. Even a ghost can do the math on one payment.',
  '@ a year. A fancy candle might cost that and vanish by Tuesday.',
  '@ for a year. I once spent that trying to win a plush ghost.',
  'A year at @. My entire payroll fits inside a fortune cookie.',
  '@ for the year. My budget spreadsheet has just one very lonely cell.',
  'A whole year for @. The only thing thinner than my wallet is me.'
 ],
 monthly:[
  '@ a month. A fancy coffee just asked how I do it.',
  'A month for @. That’s a suspiciously affordable roommate.',
  '@ a month. Even ghosts have bills. Mostly for sheets.',
  '@ for a month. One vending machine trip has entered the chat.',
  'A month for @. My tip jar doubles as a retirement fund.',
  '@ a month. I’ve seen extra guac get close.',
  'A month for @. My pocket money would cover it. If I had pockets.',
  '@ a month. That’s one very short ride on a very expensive scooter.',
  '@ for a month. A café cookie might call that a fair fight.',
  '@ a month. Even my wallet has room to echo.',
  'A month for @. Somewhere, a claw machine is getting nervous.',
  '@ a month. My accountant gets paid in loose change and compliments.',
  'A month for @. A single greeting card can charge that just to say hi.',
  '@ a month. A bottle of airport water just called me cheap.',
  '@ for a month. That’s a pretty low cover charge for a haunted house.',
  'My monthly fee is @. The coin tray in your car wants an interview.',
  '@ a month. I spend more than that on invisible ink. I think.',
  'A month for @. A scoop of ice cream might give me a run for my money.',
  '@ a month. A photo booth might charge that for four awkward faces.',
  '@ for a month. Your spare change just put on a little business suit.',
  'A month for @. I asked for a signing bonus and got a coupon.',
  '@ a month. A bakery muffin and I are in the same tax bracket.',
  'My monthly rent is @. The attic has excellent ghost rates.',
  '@ for a month. A supermarket trolley full of coins would be overkill.',
  'A month for @. I’d shake on it, but my hand goes right through yours.'
 ]
};
const decks={};
function nextJoke(kind,offer,advance=false){
 if(!offer)return 'Waiting for a price from Google Play. My crystal ball is out of coins.';
 const deck=decks[kind]??={left:[],last:null};
 if(advance||deck.last===null){
  if(!deck.left.length){
   deck.left=[...jokes[kind]];
   for(let i=deck.left.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [deck.left[i],deck.left[j]]=[deck.left[j],deck.left[i]];
   }
   if(deck.left.at(-1)===deck.last)deck.left.unshift(deck.left.pop());
  }
  deck.last=deck.left.pop();
 }
 return deck.last.replace('@',()=>offer.label);
}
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
   put('<button id="another-reason"><img src="./brand/zone-companion.webp" alt=""><span><strong aria-live="polite"></strong><small>↻ Tap for another reason</small></span></button>');
   const line=box.querySelector('#another-reason strong');line.textContent=nextJoke(plan,offers[plan]);
   on('another-reason',()=>{line.textContent=nextJoke(plan,offers[plan],true)});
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
