const product='ezpz_membership',period=7*86400000;
const base='https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.ezpz.fitness/purchases/';
const bytes=s=>new TextEncoder().encode(s);
const encode=data=>btoa(String.fromCharCode(...new Uint8Array(data))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const part=o=>encode(bytes(JSON.stringify(o)));
export async function accountHash(uid){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(uid))),v=>v.toString(16).padStart(2,'0')).join('');
}
async function access(credentials,request){
 const {client_email,private_key}=JSON.parse(credentials);
 const now=Math.floor(Date.now()/1000),aud='https://oauth2.googleapis.com/token';
 const body=part({alg:'RS256',typ:'JWT'})+'.'+part({iss:client_email,aud,iat:now,exp:now+3600,scope:'https://www.googleapis.com/auth/androidpublisher'});
 const key=await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(private_key.replace(/-----[^-]+-----|\s/g,'')),c=>c.charCodeAt(0)),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
 const assertion=body+'.'+encode(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,bytes(body)));
 const res=await request(aud,{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
 const token=(await res.json()).access_token;if(!res.ok||!token)throw Error();return token;
}
export function verifyPlan(data,hash,now){
 if(data.externalAccountIdentifiers?.obfuscatedExternalAccountId!==hash)throw Error();
 const item=data.lineItems?.find(i=>i.productId===product&&['monthly','annual'].includes(i.offerDetails?.basePlanId));
 if(!item)throw Error();
 if(!['SUBSCRIPTION_STATE_ACTIVE','SUBSCRIPTION_STATE_IN_GRACE_PERIOD','SUBSCRIPTION_STATE_CANCELED'].includes(data.subscriptionState)||!(Date.parse(item.expiryTime)>now))return null;
 return {state:'paid',plan:item.offerDetails.basePlanId,end:Date.parse(item.expiryTime),renew:item.autoRenewingPlan?.autoRenewEnabled===true,grace:data.subscriptionState==='SUBSCRIPTION_STATE_IN_GRACE_PERIOD'};
}
export function handler(env,request=fetch,authorize=access){
 return async req=>{
  const headers={'Access-Control-Allow-Origin':'https://localhost','Access-Control-Allow-Headers':'apikey, authorization, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
  const reply=(body,status=200)=>Response.json(body,{headers,status});
  if(req.method==='OPTIONS')return new Response(null,{headers,status:204});
  if(req.method!=='POST')return reply({},405);
  if(env('EZPZ_PUBLIC_BILLING')!=='enabled'||!env('PLAY_SERVICE_ACCOUNT_JSON'))return reply({error:'Closed testing'},503);
  const auth=req.headers.get('authorization');
  if(!/^Bearer \S+$/i.test(auth||''))return reply({},401);
  try{
   const url=env('SUPABASE_URL'),apikey=env('SUPABASE_SERVICE_ROLE_KEY');
   const user=await request(url+'/auth/v1/user',{headers:{apikey,authorization:auth}});
   if(!user.ok)return reply({},401);
   const {id}=await user.json();if(!id)return reply({},401);
   const {token}=await req.json();
   if(token!==undefined&&(typeof token!=='string'||!token.length||token.length>4096))return reply({},400);
   const db=async(method,suffix,body)=>{
    const res=await request(url+'/rest/v1/ezpz_memberships'+suffix,{method,headers:{apikey,authorization:'Bearer '+apikey,'Content-Type':'application/json',Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(body)});
    if(!res.ok)throw Error();if(method==='GET')return (await res.json())[0];
   };
   const where='?user_id=eq.'+encodeURIComponent(id);
   let row=await db('GET',where);
   if(!row){await db('POST','',{user_id:id});row=await db('GET',where)}
   const now=Date.now(),end=Date.parse(row.started_at)+period,hash=await accountHash(id);
   const trial={state:now<end?'trial':'expired',end,now,hash};
   const purchase=token||row.purchase_token;
   if(!purchase)return reply(trial);
   const play={Authorization:'Bearer '+await authorize(env('PLAY_SERVICE_ACCOUNT_JSON'),request)};
   const ref=encodeURIComponent(purchase);
   const result=await request(base+'subscriptionsv2/tokens/'+ref,{headers:play});
   if(!token&&[404,410].includes(result.status))return reply(trial);
   if(!result.ok)throw Error();
   const data=await result.json(),plan=verifyPlan(data,hash,now);
   if(!plan)return reply(trial);
   if(purchase!==row.purchase_token)await db('PATCH',where,{purchase_token:purchase});
   if(data.acknowledgementState==='ACKNOWLEDGEMENT_STATE_PENDING'){
    const ok=await request(base+'subscriptions/'+product+'/tokens/'+ref+':acknowledge',{method:'POST',headers:{...play,'Content-Type':'application/json'},body:'{}'});
    if(!ok.ok)throw Error();
   }
   return reply({...plan,now,hash});
  }catch{return reply({error:'Could not verify membership'},503)}
 };
}
