import assert from 'node:assert/strict';
import {handler,accountHash,verifyPlan} from '../supabase/functions/ezpz-membership/handler.js';
const id='test-account',hash=await accountHash(id);
const data={subscriptionState:'SUBSCRIPTION_STATE_ACTIVE',externalAccountIdentifiers:{obfuscatedExternalAccountId:hash},lineItems:[{productId:'ezpz_membership',offerDetails:{basePlanId:'annual'},expiryTime:new Date(Date.now()+86400000).toISOString(),autoRenewingPlan:{autoRenewEnabled:true}}],acknowledgementState:'ACKNOWLEDGEMENT_STATE_PENDING'};
assert.throws(()=>verifyPlan(data,'other',Date.now()));
assert.equal(verifyPlan(data,hash,Date.now()+90000000),null);
assert.equal(verifyPlan({...data,subscriptionState:'SUBSCRIPTION_STATE_ON_HOLD'},hash,Date.now()),null);
assert.equal(verifyPlan({...data,subscriptionState:'SUBSCRIPTION_STATE_CANCELED'},hash,Date.now()).state,'paid');
let row,acks=0;
const request=async(url,options)=>{
 if(url.endsWith('/user'))return Response.json({id});
 if(url.includes('subscriptionsv2'))return Response.json(data);
 if(url.endsWith(':acknowledge')){acks++;return Response.json({})}
 if(options.method==='GET')return Response.json(row?[row]:[]);
 if(options.method==='POST'){assert(!row);row={started_at:new Date().toISOString()}}
 if(options.method==='PATCH')Object.assign(row,JSON.parse(options.body));
 return new Response(null,{status:204});
};
const handle=handler(()=> 'enabled',request,async()=> 'mock');
const req=token=>new Request('https://localhost',{method:'POST',headers:{Authorization:'Bearer mock'},body:JSON.stringify({token})});
assert.equal((await handler(()=>undefined)(req())).status,503);
const trial=await (await handle(req())).json();
assert.equal(trial.state,'trial');assert.equal(trial.end-Date.parse(row.started_at),604800000);
assert.equal((await (await handle(req())).json()).end,trial.end);
row.started_at='2020-01-01T00:00:00Z';
assert.equal((await (await handle(req())).json()).state,'expired');
const paid=await (await handle(req('test'))).json();
assert.equal(paid.plan,'annual');assert.equal(acks,1);assert.equal(row.purchase_token,'test');
data.acknowledgementState='ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED';
assert.equal((await (await handle(req())).json()).state,'paid');assert.equal(acks,1);
console.log('PASS membership trial, repeat sign-in, expiry, owner binding, cancellation, hold, acknowledgment and recovery');
