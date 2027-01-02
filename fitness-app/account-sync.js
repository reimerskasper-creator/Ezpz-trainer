// Account-owned Android saves. The local record is the durable offline queue.
// Version checks are server-side. A divergent device must never replace a newer save.
(function(root){
'use strict';
const localOnly=new Set(['accountBackup','sessionClock','exerciseClock','restTimer','trackerSyncTimes','importedNutrition','importedWorkouts','personalPhotos','nutritionSource']);
function split(record){
 const parts=Object.create(null);
 for(const [key,value] of Object.entries(record)){
  if(localOnly.has(key))continue;
  if(key==='wellnessRecords'){parts[key]=value.filter(r=>r.source==='manual');continue}
  if(key==='wellnessSettings'){parts[key]={stepBank:value?.stepBank,stepGoal:value?.stepGoal};continue}
  parts[key]=value;
 }
 return {parts,photos:record.personalPhotos||{}};
}
function combine(local,remote){
 const device=Object.fromEntries(Object.entries(local).filter(([k])=>localOnly.has(k)));
 delete device.accountBackup;
 const next={...device,...remote.parts,personalPhotos:remote.photos};
 next.wellnessRecords=[...(local.wellnessRecords||[]).filter(r=>r.source!=='manual'),...(next.wellnessRecords||[])];
 next.wellnessSettings={...local.wellnessSettings,...next.wellnessSettings};
 if(!Array.isArray(next.logs)||!Array.isArray(next.weights))throw Error('Incomplete record');
 return next;
}
function stable(value){
 return JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
  ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
}
async function hashes(values){
 // Keep at most two encoded values alive when the profile contains large photos.
 const entries=Object.entries(values),out=Object.create(null),encoder=new TextEncoder();
 let cursor=0;
 async function worker(){
  while(cursor<entries.length){
   const [k,v]=entries[cursor++];
   const bytes=encoder.encode(stable(v));
   out[k]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).join('.');
  }
 }
 await Promise.all([worker(),worker()]);
 return out;
}
function changes(data,previous,current){
 return [Object.fromEntries(Object.entries(data).filter(([k])=>previous[k]!==current[k])),
 Object.keys(previous).filter(k=>!Object.hasOwn(current,k))];
}
function create({id,client,key,notify,replace,active}){
 const stamp=key+':sync';
 let timer,running,again=false,retry=3000;
 const read=()=>JSON.parse(localStorage.getItem(key)||'null');
 const signature=async d=>({parts:await hashes(d.parts),photos:await hashes(d.photos)});
 function schedule(delay=900){clearTimeout(timer);timer=setTimeout(flush,delay)}
 async function rpc(name,params){
  if(!active())throw Error('Account changed');
  const request=client.rpc(name,{expected_owner:id,...params});
  const {data,error}=await (request.abortSignal&&AbortSignal.timeout?request.abortSignal(AbortSignal.timeout(15000)):request);
  if(error||data==null)throw error||Error('No result');
  if(!active())throw Error('Account changed');
  return data;
 }
 async function sync(){
  if(!active())return;
  if(navigator.onLine===false){
   notify('Saved on this device. Waiting for internet.');
   return; // The online listener will flush the durable local record.
  }
  const raw=localStorage.getItem(key);
  const record=JSON.parse(raw||'null');
  if(!record?.profile)return;
  const meta=JSON.parse(localStorage.getItem(stamp)||'null')||{revision:0,parts:{},photos:{}};
  const snapshot=split(record), sig=await signature(snapshot);
  const [edits,removed]=changes(snapshot.parts,meta.parts,sig.parts);
  const [images,discarded]=changes(snapshot.photos,meta.photos,sig.photos);
  const dirty=Object.keys(edits).length+removed.length+Object.keys(images).length+discarded.length;
  if(!active())return;
  if(!navigator.onLine)throw Error('Offline');
  notify('Saving changes…');
  let revision=meta.revision;
  if(dirty){
   try{
    revision=await rpc('ezpz_push',{known:revision,edits,removed,images,discarded});
   }catch(error){
    if(error.code!=='40001')throw error;
    // A response can be lost after a successful commit. Acknowledge only an exact match.
    const remote=await rpc('ezpz_pull',{known:revision});
    if(!remote.parts||stable(remote.parts)!==stable(snapshot.parts)||stable(remote.photos)!==stable(snapshot.photos))throw error;
    revision=remote.revision;
   }
  }else{
   const remote=await rpc('ezpz_pull',{known:revision});
   if(remote.revision!==revision){
    if(!remote.parts||localStorage.getItem(key)!==raw)throw {code:'40001'};
    return restore(remote,record);
   }
  }
  if(!active())return;
  localStorage.setItem(stamp,JSON.stringify({...sig,revision}));
  retry=3000;
  if(!again&&localStorage.getItem(key)===raw)notify('All changes saved');
 }
 async function restore(remote,local){
  const next=combine(local,remote);
  const sig=await signature({parts:remote.parts,photos:remote.photos});
  if(!active()||JSON.stringify(read()||{})!==JSON.stringify(local))throw {code:'40001'};
  replace(next);
  localStorage.setItem(stamp,JSON.stringify({...sig,revision:remote.revision}));
  notify('All changes saved');
 }
 async function recover(){
  const remote=await rpc('ezpz_pull',{known:0});
  if(remote.parts)return restore(remote,{});
  const {data,error}=await client.from('fitness_backups').select('payload').eq('user_id',id).maybeSingle();
  if(error)throw error;
  if(data?.payload&&active()&&!read())replace(data.payload);
 }
 function flush(){
  if(running){again=true;return running}
  clearTimeout(timer);running=sync().catch(error=>{
   if(!active())return;
   if(error.code==='40001'){notify('Sync paused. Another device has changes. Both copies kept.');return}
   notify(navigator.onLine?'Couldn’t sync. Retrying automatically.':'Saved on this device. Waiting for internet.');
   schedule(retry);retry=Math.min(120000,retry*2);
  }).finally(()=>{running=null;if(again){again=false;schedule()}});
  return running;
 }
 return {schedule,flush,recover};
}
if(typeof module==='object'&&module.exports)module.exports={create,split,combine};
else root.EzpzSync={create};
})(globalThis);
