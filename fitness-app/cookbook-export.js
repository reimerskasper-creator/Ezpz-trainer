// PDF preview and output share the same paginated artwork.
const pageWidth=816,pageHeight=1056,margin=62,green='#133b30',ink='#242b27',gold='#a56e24';
const encoder=new TextEncoder();
const decode=value=>Uint8Array.from(atob(value.slice(value.indexOf(',')+1)),c=>c.charCodeAt(0));
const jpeg=canvas=>canvas.toDataURL('image/jpeg',.84);

function sheet(){
 const canvas=document.createElement('canvas');
 canvas.width=pageWidth*2;canvas.height=pageHeight*2;
 const g=canvas.getContext('2d',{alpha:false});
 g.scale(2,2);
 g.fillStyle='#fffdf6';g.fillRect(0,0,pageWidth,pageHeight);
 g.strokeStyle='#c0a26d';g.strokeRect(24,24,pageWidth-48,pageHeight-48);
 return {canvas,g};
}

function wrap(g,value,width){
 const result=[];
 for(const paragraph of String(value).split(/\r?\n/)){
  let line='';
  for(const word of paragraph.split(/\s+/).filter(Boolean)){
   if(line&&g.measureText(line+' '+word).width>width){result.push(line);line=''}
   if(g.measureText(word).width<=width){line+=(line?' ':'')+word;continue}
   for(const char of word){
    if(g.measureText(line+char).width>width){result.push(line);line=''}
    line+=char;
   }
  }
  result.push(line);
 }
 return result;
}

function photo(url){
 if(!url)return Promise.resolve(null);
 return new Promise(resolve=>{
  const image=new Image();
  image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=url;
 });
}

function crop(g,image,x,y,w,h){
 if(!image)return;
 const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 const iw=image.naturalWidth*scale,ih=image.naturalHeight*scale;
 g.drawImage(image,x+(w-iw)/2,y+(h-ih)/2,iw,ih);g.restore();
}

function numbered(page,n){
 const {g}=page;
 g.font='17px sans-serif';g.textAlign='center';g.fillStyle=green;
 g.fillText(String(n),pageWidth/2,pageHeight-45);
 g.textAlign='left';
 return {image:jpeg(page.canvas),label:page.label};
}

async function makeBook(settings,chapters,entries){
 const recipes=[],starts=new Map(),usable=pageWidth-2*margin;
 const ids=new Set(entries.map(entry=>entry.id));
 const rows=chapters.flatMap(chapter=>{
  const matching=chapter.entries.filter(entry=>ids.has(entry.id));
  return matching.length?[{heading:chapter.name},...matching.map(entry=>({entry}))]:[];
 });
 const rowsPerPage=23,contentsCount=Math.ceil(rows.length/rowsPerPage);
 const finish=page=>recipes.push(numbered(page,contentsCount+recipes.length+2));
 for(const entry of entries){
  starts.set(entry.id,recipes.length);
  const art=await photo(entry.photo);
  let page=sheet(),y=76;
  const setFont=(size,bold=false,serif=false)=>{
   page.g.font=(bold?'bold ':'')+size+'px '+(serif?'Georgia, serif':'sans-serif');
  };
  function text(value,{size=21,bold=false,serif=false,color=ink,indent=0}={}){
   setFont(size,bold,serif);
   const lines=wrap(page.g,value,usable-indent);
   for(const line of lines){
    if(y>pageHeight-103){
     finish(page);
     page=sheet();page.label=entry.name+' continued';y=78;
     setFont(20,true,true);page.g.fillStyle=green;
     page.g.fillText('Recipe continued',margin,y);y+=47;
     setFont(size,bold,serif);
    }
    page.g.fillStyle=color;page.g.fillText(line,margin+indent,y);y+=Math.ceil(size*1.38);
   }
  }
  const section=label=>{if(y>pageHeight-160)y=pageHeight-90;y+=12;text(label,{size:27,bold:true,serif:true,color:green})};
  page.label=entry.name;
  text(entry.name,{size:47,bold:true,serif:true,color:green});
  text([entry.minutes&&entry.minutes+' min prep','1 serving'].filter(Boolean).join(' · '),{size:19,color:green});
  if(art){
   crop(page.g,art,margin,y,usable,260);y+=289;
  }
  if(settings.macros&&entry.macros?.every(Number.isFinite)){
   const [energy,protein,carbs,fat]=entry.macros;
   text(energy+' kcal  ·  '+protein+' g protein  ·  '+carbs+' g carbs  ·  '+fat+' g fat',{size:19,bold:true,color:green});
   text('Estimated nutrition per serving',{size:16});
  }
  section('Ingredients');
  for(const item of entry.ingredients.length?entry.ingredients:['No ingredients added'])text(item);
  section('Instructions');
  if(!entry.steps.length)text('No instructions added.');
  entry.steps.forEach((step,i)=>{text((i+1)+'. '+step,{indent:4});y+=6});
  if(entry.notes){section('Notes');text(entry.notes)}
  if(entry.source)text(entry.source,{size:16,color:green});
  if(entry.illustration&&art)text('AI-generated serving illustration. Use listed weights for portions.',{size:16,color:green});
  finish(page);
 }
 const contents=[];
 for(let i=0;i<rows.length;i+=rowsPerPage){
  const toc=sheet();toc.label='Contents';
  const {g}=toc;g.font='bold 48px Georgia, serif';g.fillStyle=green;g.fillText('Contents',margin,100);
  let y=158;
  for(const row of rows.slice(i,i+rowsPerPage)){
   if(row.heading){g.font='bold 24px Georgia, serif';g.fillStyle=green;g.fillText(row.heading,margin,y,usable)}
   else{
    g.font='20px sans-serif';g.fillStyle=ink;
    g.fillText(row.entry.name,margin+12,y,usable-65);
    g.textAlign='right';g.fillText(String(2+contentsCount+starts.get(row.entry.id)),pageWidth-margin,y);g.textAlign='left';
   }
   y+=36;
  }
  contents.push(toc);
 }
 const cover=sheet();cover.label=settings.title;
 const {g}=cover;
 g.textAlign='center';g.fillStyle=gold;g.font='bold 20px Georgia, serif';
 if(settings.brand)g.fillText('EZPZ COOKBOOK',pageWidth/2,105);
 g.fillStyle=green;g.font='bold 69px Georgia, serif';
 let y=200;
 for(const line of wrap(g,settings.title,usable)){g.fillText(line,pageWidth/2,y);y+=81}
 const image=await photo(settings.cover||entries.find(entry=>entry.photo)?.photo);
 if(image)crop(g,image,margin,y,usable,Math.max(160,875-y));
 g.fillStyle=green;g.font='italic 29px Georgia, serif';
 if(settings.author)g.fillText('By '+settings.author,pageWidth/2,953,usable);
 return [{image:jpeg(cover.canvas),label:cover.label},...contents.map((p,i)=>numbered(p,i+2)),
  ...recipes];
}

function pdf(pages){
 const chunks=[],offsets=[0];
 let length=0;
 function push(value){
  const bytes=typeof value==='string'?encoder.encode(value):value;
  chunks.push(bytes);length+=bytes.length;
 }
 function object(id,header,stream){
  offsets[id]=length;push(id+' 0 obj\n'+header);
  if(stream){push('\nstream\n');push(stream);push('\nendstream')}
  push('\nendobj\n');
 }
 push('%PDF-1.4\n');
 object(1,'<< /Type /Catalog /Pages 2 0 R >>');
 object(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 pages.forEach(({image},i)=>{
  const id=3+i*3,bytes=decode(image);
  object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>');
  object(id+1,'<< /Type /XObject /Subtype /Image /Width '+pageWidth*2+' /Height '+pageHeight*2+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>',bytes);
  const paint='q 612 0 0 792 0 0 cm /Im Do Q';
  object(id+2,'<< /Length '+paint.length+' >>',encoder.encode(paint));
 });
 const xref=length;
 push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join(''));
 push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}

function fileData(blob){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result.split(',')[1]);
  reader.onerror=reject;reader.readAsDataURL(blob);
 });
}

export function openCookbookExport(chapters,initial){
 const panel=document.createElement('dialog');
 panel.className='cookbook-export';
 const entries=[...new Map(chapters.flatMap(chapter=>chapter.entries).map(entry=>[entry.id,entry])).values()];
 const selected=new Set((initial?chapters.find(chapter=>chapter.id===initial)?.entries||[]:entries).map(entry=>entry.id));
 const settings={title:'My Cookbook',author:'',cover:'',macros:true,brand:false};
 let pages=[],index=0,blob=null,encoded='',busy=false,renderTicket=0;
 panel.setAttribute('aria-label','Export cookbook');
 const label=(value)=>safe(value);
 const filename=()=>settings.title.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').slice(0,80)+'.pdf';
 const included=()=>entries.filter(entry=>selected.has(entry.id));
 function header(title){return '<header><button type="button" data-export-back aria-label="Back">←</button><h2>'+title+'</h2></header>'}
 function status(text){panel.querySelector('[data-export-status]').textContent=text}
 function setup(){
  panel.innerHTML=header('Export cookbook')+'<form class="cookbook-export-form">'+
   '<label>Title<input name="title" maxlength="80" required value="'+label(settings.title)+'"></label>'+
   '<label>Author<input name="author" maxlength="70" value="'+label(settings.author)+'"></label>'+
   '<div class="cookbook-export-cover">'+((settings.cover||included().find(row=>row.photo)?.photo)?'<img alt="Cover photo" src="'+label(settings.cover||included().find(row=>row.photo).photo)+'">':'')+
   '<label>Change cover<input type="file" accept="image/*" data-cover-file></label></div>'+
   '<fieldset><legend>Recipes and chapters</legend>'+chapters.map((chapter,i)=>'<div class="cookbook-export-chapter"><label><input type="checkbox" data-export-chapter="'+i+'" '+(chapter.entries.length?'':'disabled')+'>'+label(chapter.name)+' ('+chapter.entries.length+')</label>'+
    (chapter.entries.length?'<details><summary>Choose recipes</summary>'+chapter.entries.map(entry=>'<label><input type="checkbox" data-export-recipe="'+label(entry.id)+'">'+label(entry.name)+'</label>').join('')+'</details>':'')+'</div>').join('')+'</fieldset>'+
   '<label><input type="checkbox" name="macros" '+(settings.macros?'checked':'')+'> Show macros per serving</label>'+
   '<label><input type="checkbox" name="brand" '+(settings.brand?'checked':'')+'> Show EZPZ on cover</label>'+
   '<p role="status" data-export-status></p><button class="primary" type="submit" data-generate></button></form>';
  sync();
 }
 function sync(){
  panel.querySelectorAll('[data-export-chapter]').forEach(control=>{
   const rows=chapters[Number(control.dataset.exportChapter)].entries;
   const matched=rows.filter(entry=>selected.has(entry.id)).length;
   control.checked=rows.length>0&&matched===rows.length;
   control.indeterminate=matched>0&&matched<rows.length;
  });
  panel.querySelectorAll('[data-export-recipe]').forEach(control=>control.checked=selected.has(control.dataset.exportRecipe));
  const button=panel.querySelector('[data-generate]'),count=selected.size;
  button.disabled=!count||busy;
  button.textContent='Preview PDF · '+count+' '+(count===1?'recipe':'recipes');
  const incomplete=included().filter(entry=>!entry.steps.length).length;
  status(incomplete?incomplete+' selected '+(incomplete===1?'recipe has':'recipes have')+' no instructions added.':'');
 }
 function preview(){
  const page=pages[index];
  panel.innerHTML=header('PDF preview')+'<div class="cookbook-export-preview"><img src="'+page.image+'" alt="'+label(page.label)+'"></div>'+
   '<div class="cookbook-export-paging"><button type="button" data-page-step="-1" aria-label="Previous page" '+(!index?'disabled':'')+'>←</button><span aria-live="polite">'+(index+1)+' of '+pages.length+'</span>'+
   '<button type="button" data-page-step="1" aria-label="Next page" '+(index===pages.length-1?'disabled':'')+'>→</button></div>'+
   '<div class="cookbook-export-actions"><button type="button" class="primary" data-output="save">Save PDF</button>'+
   '<button type="button" data-output="share">Share PDF</button><button type="button" data-output="print">Print</button></div><p role="status" data-export-status></p>';
 }
 panel.addEventListener('input',event=>{
  const {name,value,checked}=event.target;
  if(name==='title'||name==='author')settings[name]=value;
  if(name==='macros'||name==='brand')settings[name]=checked;
 });
 panel.addEventListener('change',async event=>{
  const el=event.target;
  if(el.matches('[data-cover-file]')&&el.files[0]){
   const url=URL.createObjectURL(el.files[0]);
   try{
    const image=await photo(url);
    if(!image){status('This photo could not be opened. Try a JPEG or PNG.');return}
    const cover=document.createElement('canvas');cover.width=1050;cover.height=1000;
    crop(cover.getContext('2d'),image,0,0,1050,1000);
    settings.cover=jpeg(cover);if(panel.open)setup();
   }finally{URL.revokeObjectURL(url)}
  }
  if(el.matches('[data-export-chapter],[data-export-recipe]')){
   const ids=el.dataset.exportRecipe?[el.dataset.exportRecipe]:chapters[Number(el.dataset.exportChapter)].entries.map(entry=>entry.id);
   ids.forEach(id=>el.checked?selected.add(id):selected.delete(id));
   sync();
  }
 });
 panel.addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy||!selected.size||!settings.title.trim())return;
  busy=true;sync();status('Preparing your PDF…');
  const ticket=++renderTicket;
  try{
   pages=await makeBook({...settings,title:settings.title.trim()},chapters,included());
   if(!panel.open||ticket!==renderTicket)return;
   blob=pdf(pages);encoded='';index=0;preview();
  }catch{status('Could not prepare the PDF. Try fewer recipes or a different cover photo.')}
  finally{busy=false;const button=panel.querySelector('[data-generate]');if(button)button.disabled=!selected.size}
 });
 panel.addEventListener('click',async event=>{
  const control=event.target.closest('button');
  if(!control)return;
  if(control.matches('[data-export-back]')){
   if(blob){blob=null;pages=[];encoded='';setup()}else panel.close();
  }
  if(control.dataset.pageStep){index+=Number(control.dataset.pageStep);preview();panel.querySelector('[data-page-step="'+control.dataset.pageStep+'"]:not(:disabled)')?.focus()}
  const action=control.dataset.output;
  if(!action||busy||!blob)return;
  busy=true;
  try{
   const name=filename(),cap=window.Capacitor;
   if(cap?.isNativePlatform?.()){
    const bridge=cap.registerPlugin('EzpzCookbook');
    encoded||=await fileData(blob);
    const result=await bridge.output({name,action,pdf:encoded,pages:pages.length});
    if(panel.open&&action==='save'&&result.saved)status('PDF saved.');
   }else if(action==='save'){
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
   }else if(action==='share'){
    const files=[new File([blob],name,{type:'application/pdf'})];
    if(!navigator.canShare?.({files})){status('File sharing is unavailable here. Use Save PDF.');return}
    await navigator.share({files});
   }else{
    const url=URL.createObjectURL(blob);
    window.open(url,'_blank','noopener');status('Use Print in the opened PDF.');
    setTimeout(()=>URL.revokeObjectURL(url),120000);
   }
  }catch(error){if(error.name!=='AbortError'&&panel.open)status('Could not '+action+' the PDF. Please try again.')}
  finally{busy=false}
 });
 panel.addEventListener('cancel',event=>{
  if(blob){event.preventDefault();blob=null;pages=[];encoded='';setup()}
 });
 panel.addEventListener('close',()=>{renderTicket++;panel.remove()},{once:true});
 document.body.append(panel);setup();panel.showModal();
}
