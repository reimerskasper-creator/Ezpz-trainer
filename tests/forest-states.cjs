const assert=require("node:assert/strict");
const src=require('fs').readFileSync(require('path').join(__dirname,'../fitness-app/home-background.js'),'utf8');
const {lightAt,forestState}=Function(src.slice(src.indexOf('function lightAt'),src.indexOf('const forestURL'))+';return {lightAt,forestState}')();
assert.deepEqual([0,299,300,389,390,479,480,959,960,1079,1080,1199,1200,1439].map(lightAt),'night night dawn dawn sunrise sunrise day day golden-hour golden-hour dusk dusk night night'.split(' '));
assert.deepEqual([0,1,24,25,49,50,99,100].map(n=>forestState(n).eat),'empty ingredients ingredients chop chop cook cook complete'.split(' '));
assert.deepEqual([null,0,74.9,75,89.99,90,99.99,100,115].map(n=>forestState(0,n).sleep),'missing low low yawn yawn rest rest complete complete'.split(' '));
assert.deepEqual([0,1,24,25,49,50,74,75,99,100].map(n=>forestState(0,0,false,false,false,n).flies),[0,6,6,10,10,16,16,24,24,32]);
for(const rest of [false,true])for(const done of [false,true])for(const check of [false,true]){
 const s=forestState(0,null,done,rest,check,0);
 assert.equal(s.train,done?'complete':rest?'rest':'ready');assert.equal(s.zone,check?'after':'before');
}
console.log('Forest boundaries and all training/rest/check-in combinations passed');
const forestLayout=Function(src.slice(src.indexOf('function forestLayout'),src.indexOf('function defaultRings'))+';return forestLayout')();
for(const w of [246,278,312,344,374,430])for(const h of [235,295,320,400,460])for(const details of [true,false]){
 const {art,small,large,top,row}=forestLayout(w,h,details);
 assert(art+row+8<=h,'Lower actors clear the ring row');
 assert(top>=0&&top+large+28<=art,'Overall and caption fit');
 assert(small<=w/5&&large<=w*.27,'Rings fit across the forest');
}
console.log('Forest ring spacing passed for 60 layouts');
