const assert=require('node:assert/strict');
const {create,split,combine}=require('../fitness-app/account-sync.js');
const record={profile:{age:30},logs:[],weights:[],personalPhotos:{one:'photo'},wellnessRecords:[{source:'manual'},{source:'whoop-health-connect'}],wellnessSettings:{stepGoal:9000,trackerSource:'device'},trackerSyncTimes:{},importedNutrition:[1]};
const parts=split(record);
assert.deepEqual(parts.parts.wellnessRecords,[{source:'manual'}]);
assert.equal(parts.parts.wellnessSettings.trackerSource,undefined);
assert.equal(parts.parts.importedNutrition,undefined);
assert.equal(combine({},parts).wellnessSettings.stepGoal,9000);
assert.equal(combine(record,parts).wellnessRecords.length,2);
const db=new Map();
global.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
Object.defineProperty(global,'navigator',{value:{onLine:true},configurable:true});
const store=()=>db.set('test',JSON.stringify(record));
let revision=0,status,remote={parts:{},photos:{}},pushes=[];
const client={async rpc(name,p){
 assert.equal(p.expected_owner,'me');
 if(name==='ezpz_pull')return {data:revision===p.known?{revision}:{...remote,revision}};
 if(p.known!==revision)return {error:{code:'40001'}};
 pushes.push(p);Object.assign(remote.parts,p.edits);Object.assign(remote.photos,p.images);
 for(const photo of p.discarded)delete remote.photos[photo];
 return {data:++revision};
}};
const sync=create({id:'me',client,key:'test',notify:s=>status=s,active:()=>true,replace:()=>assert.fail('unexpected overwrite')});
(async()=>{
 store();await sync.flush();assert.equal(revision,1);assert.equal(pushes[0].images.one,'photo');
 await sync.flush();assert.equal(revision,1);
 const get=localStorage.getItem;
 let reads=0;
 localStorage.getItem=k=>{reads++;return get(k)};
 navigator.onLine=false;record.weights=[{kg:76}];store();await sync.flush();assert.match(status,/Waiting/);
 assert.equal(reads,0,'Offline flush skips large records and photo work');
 localStorage.getItem=get;
 navigator.onLine=true;await sync.flush();assert.deepEqual(Object.keys(pushes[1].edits),['weights']);assert.deepEqual(pushes[1].images,{});
 delete record.personalPhotos.one;store();await sync.flush();assert.deepEqual(pushes[2].discarded,['one']);
 revision++;record.weights.push({kg:75});store();await sync.flush();
 assert.match(status,/paused/);assert.equal(remote.parts.weights.length,1);assert.equal(JSON.parse(db.get('test')).weights.length,2);
 // A failed push must not mark local changes as backed up. Retry after a restart.
 db.set('restart',JSON.stringify(record));
 const options={id:'me',key:'restart',notify:s=>status=s,active:()=>true,replace:()=>assert.fail('lost local change')};
 let calls=0;
 const retryClient={async rpc(name,args){
  calls++;assert.equal(name,'ezpz_push');
  if(calls===1)throw Error('lost connection');
  assert.deepEqual(args.edits.weights,record.weights);
  return {data:1};
 }};
 const failed=create({...options,client:retryClient});
 const oldTimer=global.setTimeout;
 global.setTimeout=()=>undefined;
 try{await failed.flush()}finally{global.setTimeout=oldTimer}
 assert(!db.has('restart:sync'));
 await create({...options,client:retryClient}).flush();
 assert.equal(JSON.parse(db.get('restart:sync')).revision,1);
 assert.equal(calls,2);
 console.log('PASS: offline replay, section changes, photo removal, device-only imports and conflicting saves');
})().catch(e=>{console.error(e);process.exitCode=1});
