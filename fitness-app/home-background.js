// The editor owns staged changes until Save. Other photo dialogs keep their normal save behavior.
let homePreview=null;
// Active settings remain in the original fields so all existing Home consumers
// and pre-swap installs use the same path. Cache only visual preferences.
function homeView(background,appearance,style){
 return {background:cleanHomeBackground(background),appearance:cleanHomeAppearance(appearance),style:style==='regular'?'regular':'glow'};
}
function homeViews(){
 const current=homeView(state.homeBackground,state.homeAppearance,state.homeRingStyle);
 const views={};
 for(const key of ['forest','personal']){
  const saved=state.homeSpaces?.[key];
  views[key]=homeView(key==='personal'?saved?.background:null,saved?.appearance,saved?.style??current.style);
 }
 views[current.background.photoId?'personal':'forest']=current;
 return views;
}
function switchHomeView(){
 const views=homeViews(),toPhoto=!homePhoto().photoId;
 const target=toPhoto?views.personal:views.forest;
 if(toPhoto&&!personalPhoto(target.background.photoId))return introduceSpace();
 const before={...state};
 Object.assign(state,{homeSpaces:views,homeBackground:target.background,homeAppearance:target.appearance,homeRingStyle:target.style});
 if(!save()){
  for(const k of Object.keys(state))if(!Object.hasOwn(before,k))delete state[k];
  Object.assign(state,before);return;
 }
 const y=scrollY;
 function repaint(){
  home();scrollTo(0,y);
  screen.querySelector('[data-swap-home]')?.focus({preventScroll:true});
 }
 if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.startViewTransition(repaint);
 }else repaint();
}
function introduceSpace(){
 const box=document.createElement('dialog');
 box.id='my-space-intro';box.setAttribute('aria-labelledby','space-title');
 box.innerHTML='<button type="button" class="space-close" aria-label="Close">×</button><div class="space-prints" aria-hidden="true"><img src="./fitness-app/forest/day.webp" alt=""><img src="./home-images/zone-sunlit-coast.jpg" alt=""></div><h2 id="space-title">My Space</h2><strong>What keeps you going?</strong><p>Choose a photo that motivates you. Move your rings to keep what matters in view.</p><button class="space-choose" type="button" data-editor-shortcut="appearance">Choose a photo</button><button type="button" class="space-stay">Stay in Forest</button>';
 document.body.append(box);
 box.onclose=()=>box.remove();
 box.querySelectorAll('.space-stay,.space-close').forEach(b=>b.onclick=()=>box.close());
 box.showModal();
}
function installHomeSwap(){
 const toggle=screen.querySelector('.home-week-card>[data-home-panel="overview"]');
 if(!toggle||homePreview||toggle.parentNode.querySelector('[data-swap-home]'))return;
 const button=document.createElement('button');
 button.type='button';button.dataset.swapHome='';
 button.setAttribute('aria-label',homePhoto().photoId?'Switch to Forest':'Switch to My Space');
 button.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h18l-4-4m4 4-4 4M21 17H3l4 4m-4-4 4-4"/></svg>';
 button.onclick=e=>{e.stopPropagation();switchHomeView()};
 toggle.before(button);
}

const homePhoto=()=>cleanHomeBackground(homePreview?.background??state.homeBackground);
const bannerPhotos=()=>cleanHomeBannerBackgrounds(homePreview?.banners??state.homeBannerBackgrounds);
function homeBannerVeil(dim){return 'linear-gradient(90deg,rgba(4,28,20,'+Math.min(.94,dim+.23)+'),rgba(4,28,20,'+Math.max(.15,dim-.20)+')),linear-gradient(0deg,rgba(4,28,20,'+Math.min(.94,dim+.12)+'),transparent 75%)'}
/* Overview photo changes stay in a dialog draft until Save background. */
(()=>{
 let savedPhoto=null,dialog=null,draft=null,opener=null,category=null,cardCategory=false,banner=null,restoreBanner=false,draftDim=.65;const temporary=new Set();
 const defaultPhoto='./fitness-app/forest/day.webp';
 function preview(){
  if(!dialog)return;const b=cleanHomeBackground(draft),src=personalPhoto(b.photoId)||(banner?window.EZPZHomeBanners.photo(banner):cardCategory?progressCardDefaultPhoto(category):category?progressDefaultPhoto(category):defaultPhoto),el=dialog.querySelector('.home-background-preview');
  el.style.backgroundImage=(cardCategory||banner)?(banner?homeBannerVeil(draftDim):progressCardVeil(draftDim))+',url("'+src+'")':(category?'linear-gradient(105deg,#062b20d9,#062b20b8),url("':'linear-gradient(105deg,#08261bb8,#08261ba6),url("')+src+'")';el.style.backgroundPosition=b.x+'% '+b.y+'%';el.style.backgroundSize=b.zoom===1?'cover':(b.zoom*100)+'% auto';
  if(!category&&!banner){
   if(b.photoId)savedPhoto={...b};
   el.setAttribute('aria-pressed',String(!!b.photoId));
   dialog.querySelector('[data-background-default]').setAttribute('aria-pressed',String(!b.photoId));
   el.style.setProperty('background-image',savedPhoto?'linear-gradient(90deg,#001c18bb,transparent),url("'+personalPhoto(savedPhoto.photoId)+'")':'none','important');
   if(savedPhoto){el.style.backgroundPosition=savedPhoto.x+'% '+savedPhoto.y+'%';el.style.backgroundSize=savedPhoto.zoom===1?'cover':savedPhoto.zoom*100+'% auto'}
   el.classList.toggle('no-photo',!savedPhoto);
  }
  dialog.querySelector('[data-background-crop]').hidden=!b.photoId&&!cardCategory&&!banner;
 }
 function close(){if(!dialog)return;const old=dialog;dialog=null;old.close();old.remove();for(const id of temporary)delete pendingPersonalPhotos[id];temporary.clear();savedPhoto=null;draft=null;opener?.focus({preventScroll:true})}
 function open(button){
  if(dialog)return;opener=button;banner=button.dataset.homeBannerBackground||null;restoreBanner=false;category=button.dataset.progressBackground||null;cardCategory=button.hasAttribute('data-progress-card');draftDim=banner?(bannerPhotos()[banner]?.dim??.65):cardCategory?progressCardBackground(category).dim:.65;draft=cleanHomeBackground(banner?bannerPhotos()[banner]:cardCategory?progressCardBackground(category):category?cleanProgressBackgrounds(state.progressBackgrounds)[category]:homePhoto());dialog=document.createElement('dialog');dialog.id='home-background-dialog';dialog.setAttribute('aria-labelledby','home-background-title');
  dialog.innerHTML='<span class="sheet-handle" aria-hidden="true"></span><div class="home-background-heading"><h2 id="home-background-title">Overview background</h2><button type="button" data-background-close aria-label="Close background settings">×</button></div><p class="home-background-help">Your photo. Your daily view.</p><div class="home-background-preview"><strong>Today’s overview</strong><span>White text stays readable</span></div><div class="personal-photo-controls" data-photo-kind="home"><label class="home-background-upload">↑ Upload photo<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" data-personal-photo-input></label><p class="personal-photo-status" role="status"></p></div><details data-background-crop><summary>Adjust crop</summary><label>Zoom<input type="range" data-background-field="zoom" min="1" max="2" step="0.05"></label><label>Move left / right<input type="range" data-background-field="x" min="0" max="100" step="1"></label><label>Move up / down<input type="range" data-background-field="y" min="0" max="100" step="1"></label></details><p class="home-background-status" role="status"></p><div class="home-background-actions"><button type="button" data-background-default>Restore default</button><button type="button" class="primary" data-background-save>Save background</button></div>';
  if(!category&&!banner){
   dialog.classList.add('forest-picker');
   const stored=homePreview?.views.personal.background;
   if(!draft.photoId&&personalPhoto(stored?.photoId))savedPhoto={...stored};
   dialog.querySelector('#home-background-title').textContent='Home background';
   const help=dialog.querySelector('.home-background-help');
   help.textContent='Choose the view you want to come home to.';
   const forest=dialog.querySelector('[data-background-default]');
   forest.className='scene-choice';forest.setAttribute('aria-label','Restore forest');
   forest.innerHTML='<span class="forest-sample" aria-hidden="true"></span><strong>Living Forest</strong><span>Changes with your day</span>';
   window.EZPZHomeEditor.sample(forest.firstChild);
   help.after(forest);
   const photo=document.createElement('button');
   photo.type='button';photo.className='scene-choice home-background-preview';
   photo.innerHTML='<strong>Your photo</strong><span>Replaces the forest and its four ghosts</span>';
   dialog.querySelector('.home-background-preview').replaceWith(photo);
   photo.onclick=()=>{
    if(!savedPhoto){dialog.querySelector('input[type=file]').click();return}
    draft={...savedPhoto};resetSliders();preview();
   };
   dialog.querySelector('.home-background-actions').insertAdjacentHTML('afterbegin','<button type="button" data-background-cancel>Cancel</button>');
  }
  if(category){dialog.querySelector('#home-background-title').textContent='Your photo';dialog.querySelector('.home-background-preview strong').textContent=progressPhotoLabel(category);dialog.querySelector('.personal-photo-controls').dataset.photoKind='progress'}
  if(category)dialog.querySelector('.home-background-help').textContent='Changes apply to this photo only.';
  if(banner){const label=window.EZPZHomeBanners.label(banner);dialog.querySelector('#home-background-title').textContent=label+' background';dialog.querySelector('.home-background-preview strong').textContent=label;dialog.querySelector('.home-background-help').textContent='Choose the photo for this homepage banner.';}
  if(cardCategory||banner){if(cardCategory)dialog.querySelector('#home-background-title').textContent=progressCardPhotoLabel(category)+' card photo';if(cardCategory){dialog.querySelector('.home-background-preview strong').textContent=progressCardPhotoLabel(category);dialog.querySelector('.home-background-help').textContent='Only this Progress card changes.';}dialog.querySelector('[data-background-crop]').insertAdjacentHTML('afterend','<label class="progress-card-dimming">Photo dimming <output data-dim-value></output><input type="range" data-background-dim min="0.35" max="0.85" step="0.05" value="'+draftDim+'"></label>')}
  document.body.append(dialog);resetSliders();preview();dialog.addEventListener('cancel',event=>{event.preventDefault();close()});
  dialog.addEventListener('input',event=>{if(event.target.matches('[data-background-dim]')){draftDim=Number(event.target.value);restoreBanner=false;preview();return}const field=event.target.dataset.backgroundField;if(!field)return;draft[field]=Number(event.target.value);restoreBanner=false;preview()});
  dialog.addEventListener('click',event=>{
   if(event.target.closest?.('[data-background-close],[data-background-cancel]'))return close();
   if(event.target.closest?.('[data-background-default]')){draft=cleanHomeBackground(null);draftDim=.65;restoreBanner=!!banner;if(cardCategory||banner)dialog.querySelector('[data-background-dim]').value=draftDim;resetSliders();preview();return}
   if(!event.target.closest?.('[data-background-save]'))return;
   if(homePreview&&!category){
    if(banner){
     if(restoreBanner)delete homePreview.banners[banner];
     else homePreview.banners[banner]={...draft,dim:draftDim};
    }else window.EZPZHomeEditor.background(draft);
    if(temporary.delete(draft.photoId))homePreview.photos.add(draft.photoId);
    close();homePreview.refresh();return;
   }
   if(!(banner?saveHomeBannerBackground(banner,restoreBanner?null:{...draft,dim:draftDim}):cardCategory?saveProgressCardBackground(category,{...draft,dim:draftDim}):category?saveProgressBackground(category,draft):saveHomeBackground(draft))){dialog.querySelector('.home-background-status').textContent='Could not save. Your previous background is kept.';return}
   const scroll=window.scrollY,wasProgress=category;
   const direct=opener?.hasAttribute('data-photo-shortcut');
   close();
   if(direct){tab='home';render();window.scrollTo(0,0);return}
   if(wasProgress){if(tab==='progress')progress();else render();window.scrollTo(0,scroll);document.querySelector('[data-progress-background="'+wasProgress+'"]')?.focus({preventScroll:true})}else if(tab==='home'){home();window.scrollTo(0,scroll);document.querySelector(banner?'[data-home-banner-background="'+banner+'"]':'[data-home-background]')?.focus({preventScroll:true})}
  });if(homePreview&&!category)dialog.querySelector("[data-background-save]").textContent="Apply to preview";dialog.showModal();
 }
 function resetSliders(){dialog.querySelectorAll('[data-background-field]').forEach(input=>{input.value=draft[input.dataset.backgroundField]})}
 window.EZPZHomeBackground={select(id){if(!dialog?.isConnected)return false;if(id&&!personalPhoto(id))return false;if(pendingPersonalPhotos[id])temporary.add(id);restoreBanner=false;draft=cleanHomeBackground({photoId:id});resetSliders();preview();return true}};
 window.EZPZProgressBackground={select(id){if(!category)return false;return window.EZPZHomeBackground.select(id)}};
 document.addEventListener('click',event=>{const button=event.target.closest?.('[data-home-background],[data-progress-background],[data-home-banner-background]');if(button)open(button)});
})();

/* Each Home banner owns an optional photo override; selected workout covers remain the default. */
(()=>{
 const specs=[['todayWorkout','.home-workout','Today’s workout',''],['nutrition','.home-nutrition','Today’s nutrition','./home-images/nutrition.jpg'],['steps','.home-steps-panel','Steps','./home-images/zone-woodland.jpg'],['workouts','.home-next','Your next workouts','./home-images/planning.jpg'],['meals','.home-meals','Your next meals','./home-images/nutrition.jpg'],['week','.foundation-week','Your week','./home-images/consistency.jpg'],['weight','.home-weight-card','Bodyweight','./home-images/weight.jpg']];
 function photo(id){const spec=specs.find(x=>x[0]===id);return id==='todayWorkout'?(screen.querySelector('.home-workout-hero img,.home-workout>img')?.getAttribute('src')||'./home-images/planning.jpg'):spec?.[3]||'./home-images/planning.jpg'}
 function paint(){const own=bannerPhotos();for(const [id,selector] of specs){const node=screen.querySelector(selector),b=own[id];if(!node||!b)continue;const src=personalPhoto(b.photoId)||photo(id);node.classList.add('home-banner-custom');const surface=id==='todayWorkout'?node.querySelector('.home-workout-hero')||node:node;surface.style.setProperty('background-image',homeBannerVeil(b.dim)+',url("'+src+'")','important');surface.style.setProperty('background-position','center,center,'+b.x+'% '+b.y+'%','important');surface.style.setProperty('background-size','cover,cover,'+(b.zoom===1?'cover':b.zoom*100+'% auto'),'important');}}
 function decorate(){for(const [id,selector,label] of specs){const node=screen.querySelector(selector);if(!node)continue;const button=document.createElement('button');button.type='button';button.className='home-banner-photo-button';button.dataset.homeBannerBackground=id;button.setAttribute('aria-label','Change '+label+' background');button.textContent='▧ Change background';node.prepend(button)}}
 const previous=home;home=function(){previous();paint()};window.EZPZHomeBanners={photo,label:id=>specs.find(x=>x[0]===id)?.[2]||'Banner',paint,decorate};
})();

/* Arrange the existing Home nodes; their contents and actions stay owned by Home. */
(()=>{
 const sections=[['todayWorkout','.home-workout','Today’s workout'],['nutrition','.home-nutrition','Today’s nutrition'],['steps','.home-steps-panel','Steps'],['workouts','.home-next','Your next workouts'],['meals','.home-meals','Your next meals'],['week','.foundation-week','Your week'],['weight','.home-weight-card,.weight-show','Bodyweight']];
 const ids=sections.map(s=>s[0]);
 function clean(value){const list=Array.isArray(value)?[...value]:[];return [...new Set(list.filter(id=>ids.includes(id))),...ids.filter(id=>!list.includes(id))]}
 let editing=false,draft=null,drag=null,frame=0;
 const originalHome=home,originalMore=more;
 function items(){return Array.from(screen.querySelectorAll('.section-list>[data-order]'),node=>({id:node.dataset.order,label:sections.find(s=>s[0]===node.dataset.order)?.[2],node}))}
 function arrange(order){
  const anchor=screen.querySelector('#workout-chooser');
  for(const id of clean(order)){
   const node=screen.querySelector(sections.find(x=>x[0]===id)[1]);
   if(!node||node.parentNode!==screen)continue;
   if(anchor&&!editing)screen.insertBefore(node,anchor);
   node.classList.toggle('section-off',!editing&&!!state.homeHidden?.includes(id));
  }
  const list=screen.querySelector('.section-list');
  if(list)for(const id of clean(order)){const row=list.querySelector('[data-order="'+id+'"]');if(row)list.append(row)}
 }
 function announce(message){const live=screen.querySelector('.home-arrange-status');if(live)live.textContent=message}
 function current(){return items().map(x=>x.id)}
 function move(id,to){const order=clean(draft),from=order.indexOf(id);if(from<0||to<0||to>=order.length||from===to)return;order.splice(from,1);order.splice(to,0,id);draft=order;arrange(draft);announce(sections.find(s=>s[0]===id)[2]+' moved to position '+(to+1))}
 function resetEditor(){
  stopDrag(false);window.EZPZHomeEditor?.cancel();
  for(const id of homePreview?.photos||[])delete pendingPersonalPhotos[id];
  homePreview=null;editing=false;draft=null;screen.classList.remove('home-arranging');
 }
 function decorate(){
  screen.classList.toggle('home-arranging',editing);
  const gear=screen.querySelector('.home-settings');
  const more=document.querySelector('body>header .header-more');
  if(!editing&&!more?.getClientRects().length&&(!gear||gear.closest('[hidden]'))){
   const heading=screen.querySelector('.home-overview-heading');
   if(heading)heading.insertAdjacentHTML('beforeend','<button class="editor-gear" data-go="more" aria-label="More tools and settings">⚙</button>');
  }
  if(!editing)return;
  const bar=document.createElement('section');
  bar.className='home-arrange-toolbar';
  bar.innerHTML='<p class="home-arrange-status" role="status"></p><button data-home-arrange-cancel>Cancel</button><button class="primary" data-home-arrange-done>Save changes</button>';
  screen.prepend(bar);
  bar.before(Object.assign(document.createElement('header'),{className:'custom-title',innerHTML:'<button data-go="more">‹ More</button><strong>Customize homepage</strong>'}));
  window.EZPZHomeEditor.decorate();
  const panel=screen.querySelector('.home-appearance-panel');
  const list=panel.querySelector('.section-list');
  for(const id of draft){
   const row=document.createElement('div'),label=sections.find(s=>s[0]===id)[2];
   row.dataset.order=id;row.dataset.homeOrderId=id;
   row.innerHTML='<button type="button" class="home-arrange-handle" data-home-arrange-handle="'+id+'" aria-label="Move '+label+' using drag or arrow keys"><span>⠿</span><img alt="">'+label+'</button><button data-visibility aria-label="Show '+label+'"><svg viewBox="0 0 24 24" width="21" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button><button data-home-banner-background="'+id+'" aria-label="Edit '+label+' background">✎</button>';
   const eye=row.querySelector('[data-visibility]');
   eye.setAttribute('aria-pressed',String(!homePreview.hidden.has(id)));
   eye.onclick=()=>{if(!homePreview.hidden.delete(id))homePreview.hidden.add(id);eye.setAttribute('aria-pressed',String(!homePreview.hidden.has(id)))};
   list.append(row);
  }
  panel.querySelector('[data-restore-order]').onclick=()=>{draft=[...ids];arrange(draft);announce('Default order restored in preview')};
  homePreview.refresh=()=>{
   for(const {id,node} of items())node.querySelector('img').src=personalPhoto(homePreview.banners[id]?.photoId)||EZPZHomeBanners.photo(id);
   const b=homePhoto(),photo=personalPhoto(b.photoId);
   panel.querySelector('[data-home-dim]').closest('label').hidden=!photo;
   panel.querySelector('[data-set-forest]').setAttribute('aria-pressed',String(!photo));
   panel.querySelector('[data-home-background]').setAttribute('aria-pressed',String(!!photo));
   panel.querySelector('[data-home-background]').textContent=photo?'Change photo & crop':'＋ Your photo';
   window.EZPZHomeEditor.paint();
  };
  homePreview.refresh();
 }
 home=function(){
  stopDrag(false);originalHome();
  if(state.sleepSpace?.ghost===false||homePhoto().photoId){
   screen.querySelector('.home-workout-actions')?.insertAdjacentHTML('beforeend','<button type="button" data-enter-gym>Gym</button>');
  }
  if(!editing&&screen.querySelector('.foundation-map'))window.EZPZHomeEditor?.paint();
  if(state.homeSectionOrder||state.homeHidden||editing)arrange(editing?draft:state.homeSectionOrder);
  decorate();
  if(!editing)installHomeSwap();
 };
 more=function(){resetEditor();originalMore();
  const layout=screen.querySelector('.more-personalize-options [data-home-arrange-open]');
  if(layout){
   const card=layout.closest('.more-control-card')||layout;
   card.classList.add('homepage-preview');
   const preview=document.createElement('img');
   preview.alt='';preview.src=window.EZPZHomeEditor.forestImage();
   card.prepend(preview);
  }
 };
 function finish(commit){
  stopDrag(false);
  if(commit){
   const before={...state};
   state.homeSectionOrder=clean(draft);if(homePreview.hidden.size||state.homeHidden)state.homeHidden=[...homePreview.hidden];
   if(JSON.stringify(cleanHomeBackground(state.homeBackground))!==JSON.stringify(homePreview.background))state.homeBackground=homePreview.background;
   if(JSON.stringify(cleanHomeBannerBackgrounds(state.homeBannerBackgrounds))!==JSON.stringify(homePreview.banners))state.homeBannerBackgrounds=homePreview.banners;
   if(homePreview.ghost!==(state.sleepSpace?.ghost!==false)||homePreview.name!==(window.EzpzEntry?.ghostName?.()||state.companionName||'Kaspy')){
    state.sleepSpace={...state.sleepSpace,ghost:homePreview.ghost};
    state.companionName=cleanFirstName(homePreview.name)||'Kaspy';state.companionChosen=true;
   }
   window.EZPZHomeEditor.stage();
   if(homePreview.background.photoId||before.homeBackground?.photoId||before.homeSpaces){
    const views={...homePreview.views};
    views[homePreview.background.photoId?'personal':'forest']=homeView(homePreview.background,state.homeAppearance,state.homeRingStyle);
    state.homeSpaces=views;
   }
   if(!save()){
    for(const k of Object.keys(state))if(!Object.hasOwn(before,k))delete state[k];
    Object.assign(state,before);announce('Could not save. Try again or cancel.');return;
   }
   window.EZPZHomeEditor.motion(homePreview.quiet);
   document.documentElement.classList.toggle('no-companion',!homePreview.ghost);
  }
  resetEditor();home();scrollTo(0,0);
 }
 function stopDrag(rollback){if(!drag)return;clearTimeout(drag.timer);cancelAnimationFrame(frame);if(rollback&&drag.active){draft=drag.before;arrange(draft)}drag.node?.classList.remove('home-section-moving');drag=null;document.body.classList.remove('home-section-dragging')}
 function tick(){if(!drag?.active)return;const edge=90,dy=drag.y<edge?-Math.ceil((edge-drag.y)/3):drag.y>innerHeight-edge?Math.ceil((drag.y-innerHeight+edge)/3):0;if(dy)scrollBy(0,Math.max(-18,Math.min(18,dy)));const target=items().filter(x=>x.id!==drag.id).find(x=>{const r=x.node.getBoundingClientRect();return drag.y<r.top+r.height/2});const visible=current().filter(id=>id!==drag.id),to=target?visible.indexOf(target.id):visible.length;const next=[...visible];next.splice(to,0,drag.id);const order=clean(next);if(JSON.stringify(order)!==JSON.stringify(clean(draft))){draft=order;arrange(draft)}frame=requestAnimationFrame(tick)}
 document.addEventListener('click',event=>{
  const open=event.target.closest?.('[data-home-arrange-open],[data-editor-shortcut]');
  if(open&&!editing){
   event.preventDefault();event.stopImmediatePropagation();
   const setup=open.closest('#my-space-intro');
   setup?.close();
   homePreview={views:homeViews(),background:homePhoto(),banners:bannerPhotos(),photos:new Set(),hidden:new Set(state.homeHidden||[]),name:window.EzpzEntry?.ghostName?.()||state.companionName||'Kaspy',ghost:state.sleepSpace?.ghost!==false,tab:open.dataset.editorShortcut||'rings'};
   window.EZPZHomeEditor.begin();editing=true;draft=clean(state.homeSectionOrder);tab='home';render();scrollTo(0,0);
   screen.querySelector('[data-editor-tab][aria-pressed=true]')?.focus({preventScroll:true});
   if(setup){
    screen.querySelector('[data-home-background]').click();
    document.querySelector('#home-background-dialog input[type=file]')?.click();
   }
   return;
  }
  if(event.target.closest?.('[data-home-arrange-done]'))return finish(true);
  if(event.target.closest?.('[data-home-arrange-cancel]'))return finish(false);
  if(event.target.closest?.('[data-home-arrange-handle]')){event.preventDefault();event.stopImmediatePropagation();return}
  if(editing&&!event.target.closest?.('.ring-canvas')&&event.target.closest?.('[data-tab],[data-go]'))resetEditor()
 },true);
 document.addEventListener('keydown',event=>{const handle=event.target.closest?.('[data-home-arrange-handle]');if(!editing||!handle||!['ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();move(handle.dataset.homeArrangeHandle,clean(draft).indexOf(handle.dataset.homeArrangeHandle)+(event.key==='ArrowUp'?-1:1));handle.focus({preventScroll:true})});
 document.addEventListener('contextmenu',event=>{if(editing&&event.target.closest?.('.home-arranging'))event.preventDefault()});
 document.addEventListener('selectstart',event=>{if(editing&&event.target.closest?.('.home-arranging'))event.preventDefault()});
 document.addEventListener('pointerdown',event=>{const handle=event.target.closest?.('[data-home-arrange-handle]');if(!editing||!handle||event.button!==0)return;stopDrag(false);const item=items().find(x=>x.id===handle.dataset.homeArrangeHandle);if(!item)return;event.preventDefault();window.getSelection()?.removeAllRanges();drag={id:item.id,node:item.node,pointer:event.pointerId,x:event.clientX,y:event.clientY,startY:event.clientY,before:clean(draft),active:false};drag.timer=setTimeout(()=>{if(!drag)return;drag.active=true;drag.node.classList.add('home-section-moving');document.body.classList.add('home-section-dragging');announce('Moving '+item.label);frame=requestAnimationFrame(tick)},250)});
 document.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.pointer)return;if(!drag.active&&Math.hypot(event.clientX-drag.x,event.clientY-drag.startY)>12){stopDrag(false);return}drag.y=event.clientY;if(drag.active)event.preventDefault()},{passive:false});
 document.addEventListener('pointerup',event=>{if(drag&&event.pointerId===drag.pointer){if(drag.active)announce('Section moved. Tap Save changes to keep it.');stopDrag(false)}});
 document.addEventListener('pointercancel',()=>stopDrag(true));
 window.addEventListener('blur',()=>stopDrag(true));
})();
// The core page can render before this enhancement loads.
if(tab==='home'&&state.profile)home();

/* Overview appearance is a single draft shared with the section-order editor. */
(()=>{
 let ringStyle,draft=null,mode='together',selected='overall',drag=null,groupSize=1,baseline=null;
 const keys=['eat','sleep','train','zone','steps','overall'];
 const prefs=()=>draft||cleanHomeAppearance(state.homeAppearance);
 const frame=()=>screen.querySelector('.home-week-card .foundation-map');
 function nodes(){const f=frame();return f?Array.from(f.querySelectorAll('.habit-item')):[]}
 function area(p=prefs()){const f=frame();if(p.ringArea!=='photo')return {x:0,y:0,w:f.clientWidth,h:f.clientHeight};const card=f.closest('.home-week-card'),a=card.getBoundingClientRect(),b=f.getBoundingClientRect();return {x:a.left-b.left+5,y:a.top-b.top+5,w:a.width-10,h:a.height-10}}
 // Reserve the full metric row before measuring the forest. Both the live editor
 // and Home use this geometry until a user explicitly moves or resizes a ring.
 function forestLayout(w,h,details){
  const small=Math.max(44,w*.16),row=small+(details?44:24);
  const gap=Math.max(9,Math.min(18,h*.04));
  const art=Math.max(90,h-row-gap);
  const large=Math.max(44,Math.min(w*.256,art*.45));
  const top=Math.max(0,Math.min(art-large-28,art*.37-large/2));
  return {art,small,large,top,row};
 }
 function defaultRings(p){
  return p.ringArea!=='photo'&&JSON.stringify(p.rings)===JSON.stringify(cleanHomeAppearance(null).rings);
 }
 function placeRings(f,p){
  const a=area({...p,ringArea:'photo'});
  const w=f.clientWidth,h=f.clientHeight;
  const {art,small,large,top,row}=forestLayout(w,h,p.details);
  for(const [i,id] of keys.entries()){
   const main=id==='overall',diameter=main?large:small;
   const x=main?w/2:w*(.1+.2*i);
   const y=main?top+(large+29)/2:h-row/2;
   p.rings[id]={x:(x-a.x)*100/a.w,y:(y-a.y)*100/a.h,size:Math.max(.8,diameter/w/(main?.32:.175))};
  }
  p.ringArea='photo';
 }
 function startCustomLayout(){
  if(draft&&defaultRings(draft)&&!homePhoto().photoId)placeRings(frame(),draft);
 }
 function geometry(id,p=prefs(),lift=0){
  const f=frame(),a=area(p),w=f.clientWidth,h=a.h,r=p.rings[id],diameter=Math.max(44,w*(id==='overall'?.32:.175)*r.size),height=diameter+(id==='overall'?29:p.details?44:24),width=diameter+4;
  return {width,height,diameter,x:a.x+Math.max(width/2,Math.min(a.w-width/2,a.w*r.x/100)),y:a.y+Math.max(height/2,Math.min(h-height/2,h*r.y/100-lift))};
 }
 // The forest reflects the rendered rings. It never writes health or plan data.
 // One Home destination. The existing picker, editor, logging and history own their data.
 let gym=null,origin=null,preview=null,exercise=-1,returnY=0,releaseGym=null;
 const gymName=()=>state.sleepSpace?.ghost===false?'Gym':(window.EzpzEntry?.ghostName?.()||state.companionName||'Kaspy')+'’s Gym';
 const gymArt=(id,cls='')=>state.sleepSpace?.ghost===false?'':'<img class="mascot191 '+cls+'" alt="" src="./fitness-app/forest/coach191-'+id+'.webp">';
 const gymButton=(action,copy,cls='')=>'<button type="button" class="'+cls+'" data-gym="'+action+'">'+copy+'</button>';
 const gymTime=p=>p.minutes?' · '+safe(String(p.minutes).replace(/\s*min$/i,''))+' min':'';
 const gymLabel=(date)=>date===datePlus(foodDate(),1)?'Tomorrow':date===foodDate()?'Today':planDayLabel(date);
 const gymMeta=p=>p.exercises.length+' exercise'+(p.exercises.length===1?'':'s')+gymTime(p);
 function gymClose(){
  if(!gym)return;
  gym.querySelector('video')?.pause();gym.remove();gym=null;preview=null;exercise=-1;
  releaseGym?.();releaseGym=null;
  if(origin?.isConnected&&tab==='home')origin.focus({preventScroll:true});
  origin=null;
 }
 function gymBack(){
  if(exercise>=0){const i=exercise;exercise=-1;gymDraw();gym.querySelector('[data-ex="'+i+'"]')?.focus();return}
  if(preview){preview=null;gymDraw();gym.scrollTop=returnY;return}
  gymClose();
 }
 function gymOpen(trigger){
  if(gym||tab!=='home')return;
  origin=trigger;gym=document.createElement('section');gym.id='gym191';
  gym.setAttribute('aria-label',gymName());gym.tabIndex=-1;
  document.getElementById('main-nav').before(gym);
  const observer=new MutationObserver(()=>{if(tab!=='home')gymClose()});
  observer.observe(document.body,{attributes:true,attributeFilter:['data-view']});
  const nav=document.getElementById('main-nav');
  const size=new ResizeObserver(()=>gym?.style.setProperty('--nav191',nav.offsetHeight+'px'));
  size.observe(nav);
  const escape=e=>{if(e.key==='Escape'&&!document.querySelector('dialog:modal')){e.preventDefault();gymBack()}};
  document.addEventListener('keydown',escape);
  releaseGym=()=>{observer.disconnect();size.disconnect();document.removeEventListener('keydown',escape)};
  gym.addEventListener('click',gymClick);
  gymDraw();gym.focus({preventScroll:true});
 }
 const previousGymBack=window.ezpzAndroidBack;
 window.ezpzAndroidBack=function(...args){
  if(gym&&tab==='home'&&!document.querySelector('dialog:modal')){gymBack();return}
  return previousGymBack.apply(this,args);
 };
 document.addEventListener('click',e=>{
  if(gym&&e.target.closest('#main-nav [data-tab]'))gymClose();
  const enter=e.target.closest('[data-enter-gym]');
  if(enter)gymOpen(enter);
 },true);
 function gymWeek(){
  const today=foodDate(),plan=activeGoalPlan(),start=plan?.training?plan.weekStart:datePlus(today,-6);
  const context=currentTrendContext();
  let count=0;
  const columns=Array.from({length:7},(_,i)=>{
   const d=datePlus(start,i),n=d<=today?trendDayData(d,context).training||0:0;
   count+=n;
   return '<span aria-label="'+safe(planDayLabel(d))+' · '+n+' workouts"><i class="'+(d===today?'now ':'')+(n?'done':'')+'">'+(n?'✓':'')+'</i>'+new Date(d+'T12:00:00').toLocaleDateString(undefined,{weekday:'narrow'})+'</span>';
  }).join('');
  return '<div class="week191"><div><b>'+(plan?.training?'This week':'Last 7 days')+'</b><span>'+count+' of '+weeklyWorkoutTarget()+' workouts</span></div><div>'+columns+'</div><div>'+
   gymButton('history',homeIcon('chart')+'History')+gymButton('manage',homeIcon('workout')+'Manage workouts')+'</div></div>';
 }
 function gymNext(){
  const next=upcomingWorkouts(1,datePlus(foodDate(),1))[0];
  if(next?.slot)next.workout=planWorkout(next.workout.id,next.date,next.slot);
  return next;
 }
 function gymLanding(h){
  const p=h.plan,rest=h.featured.rest,active=h.hasDraft||h.featured.resume;
  const logged=h.weekly.filter(l=>plannerLogDate(l)===foodDate()&&(!p||l.workoutId===p.id)&&(completedSetCount(l)||isCompletionOnly(l))).sort((a,b)=>new Date(b.date)-new Date(a.date))[0];
  const done=!rest&&!active&&(h.completedToday||!!logged);
  const saved=logged&&!isCompletionOnly(logged)?dailyTrainingSummary(new Date(),foodDate(),{logs:[logged],imports:[]}):null;
  const partial=saved&&saved.done<saved.total;
  const next=gymNext();
  const banner=next?gymButton('next','<small>'+safe(gymLabel(next.date))+'</small><b>'+safe(workoutTitle(next.workout))+'</b><span>'+(rest?gymMeta(next.workout):'Preview workout ›')+'</span>','next191'):'';
  const caption=rest?'☾ Planned recovery':done?'✓ Workout logged':active?'In progress':p?'Today’s workout':'Your training';
  const title=rest?'Rest day':done?(partial?'Session saved':'Workout complete'):p?workoutTitle(p):'Choose a workout';
  const meta=rest?'The weights can wait.':done?safe(p?workoutTitle(p):logged?.title||'Session logged')+(saved?' · '+(partial?saved.done+' of '+saved.total+' sets':saved.done+(saved.done===1?' set':' sets')):''):p?gymMeta(p)+(p.equipment?' · '+safe(p.equipment):''):'Pick a session that fits your day.';
  let actions='';
  if(rest)actions=banner+(next?gymButton('next','Preview next workout ›','cta191'):gymButton('calendar','View schedule ›','cta191'));
  else if(done)actions=gymButton('history','View workout history ›','cta191')+banner;
  else if(p)actions=(active?'<p>'+h.doneSets+' of '+h.totalSets+' sets checked</p>':'')+gymButton('start','▶  '+(active?'Resume':'Start')+' workout','cta191')+gymButton('preview','Preview exercises  ›','sub191')+banner;
  else actions=gymButton('manage','Find your workout ›','cta191')+banner;
  return '<div class="stage191">'+gymArt(rest?1:done?2:p?0:3)+'</div><div class="body191"><section class="'+(rest?'rest191':'')+'">'+
   (rest?'<i class="check191">✓</i>':'')+'<small>'+caption+'</small><h2>'+safe(title)+'</h2><p>'+meta+'</p>'+actions+'</section>'+gymWeek()+'</div>';
 }
 function gymVideo(x,p){
  const saved=cleanTrainerMedia(state.trainerMedia)[p.id+'|'+x.name],demo=window.EzpzExerciseMedia?.get(x.name);
  const own=cleanTrainerVideoUrl(saved?.videoUrl);
  return {local:own?null:demo?.localVideoUrl,external:own||demo?.videoUrl};
 }
 function prescription(x){
  const rest=Number(x.rest);
  return safe(x.sets+' × '+x.reps+' '+(x.unit||'reps')+(x.side?' / side':''))+(rest>0?' <em>· '+(rest%60?rest+' sec':rest/60+' min')+' rest</em>':'');
 }
 function gymPreview(h){
  const p=preview.workout,x=p.exercises[exercise];
  if(x){
   const video=gymVideo(x,p),photo=workoutExercisePhoto(x.name,p.id)||customExerciseGymPhoto;
   return '<div class="detail191"><small>Exercise '+(exercise+1)+' of '+p.exercises.length+'</small><h2>'+safe(x.name)+'</h2><p>'+prescription(x)+'</p>'+
    (video.local?'<video controls muted playsinline loop autoplay src="'+safe(video.local)+'"></video>':'<img src="'+safe(photo)+'" alt="">'+(video.external?'<a href="'+safe(video.external)+'" target="_blank" rel="noopener noreferrer">Watch demonstration ↗</a>':''))+
    '<h3>How to perform</h3><ol>'+exerciseTips(x).map(line=>'<li>'+safe(line)+'</li>').join('')+'</ol><h3>Muscles</h3>'+exerciseMuscleDetails([x])+gymButton('back','Back to exercises','cta191')+'</div>';
  }
  const total=p.exercises.reduce((n,x)=>n+Number(x.sets),0);
  const rows=p.exercises.map((x,i)=>{
   const vid=gymVideo(x,p);
   return '<button type="button" data-ex="'+i+'"><span>'+exerciseThumbnail(x.name,p.id,undefined,customExerciseGymPhoto)+(vid.local||vid.external?'<i>▶</i>':'')+'</span><span><b>'+safe(x.name)+'</b><span>'+prescription(x)+'</span></span>›</button>';
  }).join('');
  return '<div class="stage191 compact191">'+gymArt(3)+'<div><small>'+(preview.future?safe(planDayLabel(preview.date)):'Workout preview')+'</small><h2>'+safe(workoutTitle(p))+'</h2><p>'+p.exercises.length+' exercises · '+total+' sets'+gymTime(p)+'</p></div></div>'+
   '<div class="list191"><div><h3>Exercises</h3>'+(!preview.future&&!h.hasDraft&&!h.featured.resume?gymButton('edit','✎  Edit workout'):'')+'</div><section>'+rows+'</section><p>Tap an exercise to see how it’s done.</p></div>'+
   '<footer>'+ (preview.future?gymButton('back','Back to gym','cta191'):gymButton('start',h.hasDraft||h.featured.resume?'▶  Resume workout':'▶  Start workout','cta191'))+'</footer>';
 }
 function gymDraw(){
  if(!gym)return;
  const h=homeOverview(),now=new Date();
  gym.dataset.light=lightAt(now.getHours()*60+now.getMinutes());
  if(preview&&!preview.future){
   if(h.plan?.id!==preview.workout.id){preview=null;exercise=-1}
   else preview.workout=h.plan;
  }
  gym.classList.toggle('preview191',!!preview);
  gym.innerHTML='<header><button data-gym="back" aria-label="Back">‹</button><h1>'+safe(gymName())+'</h1>'+(preview?'<span></span>':'<button data-gym="calendar" aria-label="Training calendar">'+homeIcon('calendar')+'</button>')+'</header>'+(preview?gymPreview(h):gymLanding(h));
  gym.scrollTop=0;
 }
 function gymClick(event){
  const b=event.target.closest('button');if(!b)return;
  if(b.dataset.ex!==undefined){exercise=Number(b.dataset.ex);gymDraw();return}
  const action=b.dataset.gym;
  if(action==='back'){gymBack();return}
  if(action==='preview'||action==='next'){
   const session=action==='next'?gymNext():{workout:homeSession().plan};
   if(!session?.workout){gymDraw();return}
   returnY=gym.scrollTop;preview={...session,future:action==='next'};gymDraw();
  }else if(action==='edit'){
   openWorkoutExerciseEditor(b);
   document.getElementById('workout-edit-dialog')?.addEventListener('close',gymDraw,{once:true});
  }else if(action==='start'){
   if(!homeSession().plan||preview&&homeSession().plan.id!==preview.workout.id){gymDraw();return}
   gymClose();const start=document.createElement('button');start.dataset.homeStart='';start.hidden=true;screen.append(start);start.click();start.remove();
  }else if(action==='manage'){
   const picker=screen.querySelector('.home-workout [data-action="open-workouts"]');
   gymClose();picker?.click();
  }else if(action==='history'){
   gymClose();tab='workout-history';render();window.scrollTo(0,0);
  }else if(action==='calendar'){
   const input=document.createElement('input');input.type='date';input.hidden=true;input.value=foodDate();gym.append(input);
   input.onchange=()=>{if(navigatePlannerDate(input.value)){gymClose();tab='planner';render();window.scrollTo(0,0)}};
   openAppCalendar(input);
  }
 }

 function lightAt(minutes){
  return minutes<300?'night':minutes<390?'dawn':minutes<480?'sunrise':
   minutes<960?'day':minutes<1080?'golden-hour':minutes<1200?'dusk':'night';
 }
 function forestState(eat,sleep,trained,rest,checked,steps){
  return {
   eat:eat>=100?'complete':eat>=75?'cook':eat>=50?'chop':eat>=25?'ingredients':eat>0?'light':'empty',
   sleep:sleep==null?'missing':sleep>=100?'complete':sleep>=75?'rest':sleep>=50?'yawn':'low',
   train:trained?'complete':rest?'rest':'ready',zone:checked?'after':'before',
   flies:steps>0?[12,16,20,24,28,32,40,48,52,56,64][Math.min(10,Math.floor(steps/10))]:0
  };
 }
 // Only cosmetic unlocks live on this device. No tracker values or health logs.
 const mealStages=['empty','light','ingredients','chop','cook','complete'];
 const colors={eat:'#ffce41',sleep:'#50d9ff',train:'#66ff80',zone:'#f67aff'};
 const extras={'train-folded':0,'train-opening':1,'train-lift':2,'eat-light':3,'eat-ingredients':4,'eat-toss':5,'sleep-quilt':6,'sleep-jump':7,'zone-bud':8};
 const forestURL=name=>'./fitness-app/forest/'+(Object.hasOwn(extras,name)?'moment-'+extras[name]:name)+'.webp';
 const unlockKey=KEY+'.living-forest';
 let unlocks={};
 try{unlocks=JSON.parse(localStorage.getItem(unlockKey))||{}}catch{}
 function persistUnlocks(){
  try{localStorage.setItem(unlockKey,JSON.stringify(unlocks))}catch{} // In-memory fallback
 }
 function forDay(day){
  if(unlocks.day!==day)unlocks={day,quiet:unlocks.quiet===true};
  return unlocks;
 }
 window.rearmZoneLotus=day=>{
  if(day!==foodDate())return;
  delete forDay(day).zone;
  persistUnlocks();
 };
 // A consumed star only stays consumed while its milestone still holds.
 // Save-time reconciliation catches edits made without visiting Home in between.
 function reconcile(seen,poses,full,steps,manual,rest){
  const prior=JSON.stringify(seen);
  if(seen.eat>mealStages.indexOf(poses.eat))seen.eat=mealStages.indexOf(poses.eat);
  if(seen.sleep){
   if(poses.sleep==='missing'||(seen.sleepPose&&seen.sleepPose!==poses.sleep)||
      (seen.manual!==undefined&&seen.manual!==manual)){
    delete seen.sleep;delete seen.sleepPose;delete seen.manual;
   }else{seen.sleepPose=poses.sleep;seen.manual=manual}
  }
  if(poses.zone!=='after')delete seen.zone;
  if(poses.train!=='complete')delete seen.complete;
  if(!rest)delete seen.rest;
  if(!full||(seen.steps!==undefined&&steps!==seen.steps))delete seen.finale;
  seen.steps=steps;
  return prior!==JSON.stringify(seen);
 }
 function refreshClaims(day,poses,full){
  const seen=forDay(day);
  if(reconcile(seen,poses,full,state.includeStepsInOverall===true,
   seen.sleep&&selectedWellnessRecord('sleep',day)?.source==='manual',
   plannedRecovery(day)))persistUnlocks();
 }
 window.refreshForestClaims=()=>{
  try{
   const day=foodDate(),s=unlocks;
   if(s.day!==day||!(s.eat||s.sleep||s.zone||s.rest||s.complete||s.finale))return;
   const h=s.eat||s.finale?{food:foodSummary(),goals:target()}:null;
   const meal=s.eat?(eatScore(h.food,h.goals)||(h.food.entries.length ? .01 : 0)):0;
   const minutes=s.sleep?selectedWellnessRecord('sleep',day)?.value:null;
   const poses=forestState(meal,minutes==null?null:100*minutes/effectiveSleepGoal(),
    s.complete&&dailyTrainingSummary().percent===100,plannedRecovery(day),
    s.zone&&cleanZoneLog(state.zoneLog)[day]===true,0);
   refreshClaims(day,poses,s.finale&&foundationCompletion(h)===100);
  }catch{} // Never let decorative state interrupt a save. Home checks again on render.
 };
 function quiet(){return unlocks.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches}
 // Keep the same foundation calculation as Home. Round the displayed shares
 // together so their sum always equals the integer score on the ring.
 function sharePoints202(parts,score){
  const exact=parts.map(p=>p/parts.length),points=exact.map(Math.floor);
  const order=exact.map((x,i)=>i).sort((a,b)=>(exact[b]-points[b])-(exact[a]-points[a]));
  const extra=score-points.reduce((a,b)=>a+b,0);
  for(let n=0;n<extra;n++)points[order[n]]++;
  return points;
 }
 function teamArc202(value,i,count){
  const angle=360/count,start=-90+(i-1)*angle+6,length=angle-12;
  const point=a=>[50+45*Math.cos(a*Math.PI/180),50+45*Math.sin(a*Math.PI/180)].join(' ');
  const path='M'+point(start)+' A45 45 0 0 1 '+point(start+length);
  return '<path d="'+path+'" stroke="#28544c"/>'+(value?'<path class="energy202" d="'+path+'" pathLength="100" stroke-dasharray="'+value+' 100" stroke="currentColor"/>':'');
 }
 renderRingDetails=function(body,h){
  const dialog=body.closest('dialog'),today=foodDate(),parts=foundationParts(h).map(v=>Number.isFinite(v)?Math.min(100,Math.max(0,v)):0);
  const score=foundationScore(parts),points=sharePoints202(parts,score),count=parts.length;
  const rest=plannedRecovery(today)&&dailyTrainingSummary().percent!==100;
  const sleep=effectiveSleepLog()[today],hasGhost=state.sleepSpace?.ghost!==false;
  const bank=count===5?stepBankLedger():null,goal=bank?.goals?.[today]||effectiveStepGoal(today);
  const steps=count===5?(selectedWellnessRecord('steps',today)?.value||0)+(bank.applied[today]||0):0;
  const pct=i=>parts[i]===100?100:Math.min(99,Math.round(parts[i]));
  const names=['Eat','Sleep','Train','Zone','Steps'];
  const colors=['#ffdc50','#5edaff','#58ffb4','#e5a1ff','#ff9273'];
  const art=['brand/eat-chef-companion','brand/sleep-nightcap','fitness-app/forest/coach191-'+(rest?1:2),'fitness-app/forest/zone-after','fitness-app/forest/fox-0'];
  const notes=[parts[0]===100?'Nutrition goals met':pct(0)+'% of Eat goal',sleep?sleepDuration(sleep):'No sleep logged',
   rest?'Rest day':parts[2]===100?'Workout complete':parts[2]?pct(2)+'% complete':'Open gym',
   parts[3]===100?'Checked in':parts[3]?'Continue check-in':'Start check-in',steps.toLocaleString()+' of '+goal.toLocaleString()];
  const position=count===5?[[23,22],[77,22],[84,68],[50,88],[16,68]]:[[22,23],[78,23],[78,74],[22,74]];
  const style=i=>'--tone:'+colors[i]+';--delay:'+i*95+'ms;';
  const picture=i=>hasGhost?'<img alt="" src="./'+art[i]+'.webp">':'';
  const next=[3,4,2,0,1].find(i=>i<count&&parts[i]<100);
  let message='All '+(count===5?'five':'four')+' goals complete! What a day!';
  if(next!==undefined){
   const after=foundationScore(parts.map((p,i)=>i===next?100:p));
   message=['Review today’s macros in the Kitchen','Check your sleep log','Open the gym',
    after>score?'A Zone check-in takes you to '+after+'%.':'Finish your Zone check-in',
    Math.max(0,Math.ceil(goal-steps)).toLocaleString()+' steps to your goal'][next];
  }
  dialog.classList.add('team202');
  dialog.querySelector('#overall-info-title').textContent='Today’s Overall';
  dialog.querySelector(':scope > button[data-overall]')?.remove();
  const close=dialog.querySelector('.overall-info-head button');
  close.classList.add('primary');close.setAttribute('aria-label','Close Overall');
  const settings=body.querySelector('.steps-score-choice');
  const how=body.querySelector('.overall-explanation');
  const comparison=body.querySelector('.score-comparison');
  comparison.querySelector('p:last-child')?.remove();
  body.innerHTML='<section class="scene202 '+(quiet()?'still202 ':'')+(score===100?'won202':'')+'">'+
   '<div class="dial202"><svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke-width="7" stroke-linecap="round">'+
   parts.map((p,i)=>'<g style="'+style(i)+'">'+teamArc202(p,i,count)+'</g>').join('')+'</svg><strong>'+score+'%</strong></div>'+
   (hasGhost?parts.map((p,i)=>'<span class="mate202'+(i===3&&count===5?' bottom202':'')+'" style="'+style(i)+'left:'+position[i][0]+'%;top:'+position[i][1]+'%;--dx:'+(50-position[i][0])*2+'%;--dy:'+(46-position[i][1])+'%">'+picture(i)+(p?'<i></i>':'')+'</span>').join(''):'')+'</section>'+
   (next===undefined?'<p class="hint202">'+message+'</p>':'<button type="button" class="hint202" data-team="'+next+'">'+message+' <b>→</b></button>')+
   '<div class="rows202">'+parts.map((p,i)=>'<button type="button" data-team="'+i+'" style="'+style(i)+'">'+picture(i)+'<span>'+names[i]+'<small>'+safe(notes[i])+'</small></span><b>+'+points[i]+'%</b><em aria-hidden="true">›</em></button>').join('')+'</div>'+
   '<div class="options202"><details class="score-how"><summary>How scoring works</summary></details></div>';
  const details=body.querySelector('.score-how');
  details.before(settings);
  how.innerHTML='<p>The four foundations share Overall equally. With Steps on, each of the five goals contributes up to 20%. With Steps off, each of the four contributes up to 25%.</p><p>Missing goals count as zero. A planned rest day counts in full. Steps include any Step Bank credit applied today. Contributions are rounded to add up to your score.</p>';
  details.append(how,comparison);
  for(const button of body.querySelectorAll('[data-team]'))button.onclick=()=>{
   dialog.close();
   switch(+button.dataset.team){
    case 0:diarySelectedDate=today;openFoodDiary();break;
    case 1:window.openSleepHideaway('home');break;
    case 2:gymOpen(document.querySelector('[data-overall="open"]'));break;
    case 3:window.openZonePod('checkin',today,'home');break;
    case 4:movementSelectedDate=today;tab='movement';render();window.scrollTo(0,0);break;
   }
  };
 };
 function momentPlan(id,target,seen){
  const meal=id==='eat',step=meal?mealStages.indexOf(target):0;
  const idle={eat:'empty',sleep:'quilt',train:'ready',zone:'before'}[id];
  const waiting=meal?!step:id==='sleep'?target==='missing':target===idle;
  const done=meal?seen.eat>=step:id==='train'?seen[target]:seen[id];
  const start=meal?mealStages[seen.eat||0]:target==='rest'&&id==='train'?'folded':idle;
  return {start:waiting?idle:done?target:start,ready:!waiting&&!done,step};
 }
 function particles(parent,x,y,color,count,distance){
  for(let n=0;n<count;n++){
   const a=2*Math.PI*n/count,r=distance*(.6+.4*Math.random());
   const dot=document.createElement('span');
   dot.className='moment-spark';
   dot.style.cssText='left:'+x+'px;top:'+y+'px;color:'+color;
   parent.append(dot);
   const anim=dot.animate([{opacity:0,transform:'scale(.4)'},{opacity:1,offset:.2},{opacity:0,transform:'translate('+r*Math.cos(a)+'px,'+r*Math.sin(a)+'px) scale(.2)'}],{delay:n%5*44,duration:710,easing:'ease-out',fill:'both'});
   anim.onfinish=()=>dot.remove();
  }
 }
 const starShape='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2 Q27 20 46 24 Q27 28 24 46 Q21 28 2 24 Q21 20 24 2Z" stroke="#fffbdc" stroke-width="2" fill="#ffb500"/><path d="M24 9 28 20 39 24 28 28 24 39 20 28 9 24 20 20Z" fill="white"/></svg>';
 // Replay state belongs only to the mounted scene. Earning and saving use the original path.
 // Read the same values as the rings. Cosmetic state never writes to a user's log.
function refreshNeon(){
 const nav=document.getElementById('main-nav');
 if(!nav||nav.hidden||document.hidden)return;
 try{
  const values=state.profile?foundationParts({food:foodSummary(),goals:target()}):[0,0,0,0,0];
  if(values.length===4)values.push(stepCompletion());
  const scores=values.map(v=>Math.min(100,Math.max(0,Number.isFinite(v)?Math.round(v):0)));
  const full=values.every(v=>Number.isFinite(v)&&v>=100);
  nav.toggleAttribute('data-still',quiet());
  const signature=scores.join(',')+'-'+full;
  if(nav.dataset.neon===signature)return;
  nav.dataset.neon=signature;
  nav.toggleAttribute('data-all-lit',full);
  ['eat','sleep','progress','zone','home'].forEach((tab,i)=>{
   const button=nav.querySelector('[data-tab="'+tab+'"]');
   const level=i===4?Number(full):scores[i]/100;
   button.toggleAttribute('data-earned',level===1);
   button.toggleAttribute('data-lit',level>0);
   button.style.setProperty('--light',level===1?'1':String(level*.44));
  });
 }catch(error){console.warn('Navigation lighting unavailable',error)}
}
let neonFrame;
function scheduleNeon(){
 if(!neonFrame)neonFrame=requestAnimationFrame(()=>{neonFrame=0;refreshNeon()});
}
document.addEventListener('visibilitychange',scheduleNeon);
window.addEventListener('pageshow',scheduleNeon);
setInterval(()=>{if(!document.hidden)scheduleNeon()},60000);
scheduleNeon();

 const navChanges=new MutationObserver(scheduleNeon);
 navChanges.observe(document.body,{attributes:true,attributeFilter:['data-view']});
 navChanges.observe(document.getElementById('screen'),{childList:true});
 const rewardColors={eat:'#ffb21a',sleep:'#30caff',train:'#16ffad',zone:'#dc76ff',steps:'#ff9259'};
 const rewardTab=id=>document.querySelector('#main-nav [data-tab="'+({train:'progress',steps:'home'}[id]||id)+'"] img');
 function point(el){
  const r=el?.getBoundingClientRect();
  if(!r?.width||!r.height)return null;
  if(el.classList.contains('grove-actor')){
   const chef=el.classList.contains('grove-eat');
   return [r.left+r.width*(chef ? .69:.5),r.bottom-r.width*(chef ? .43:.50)];
  }
  return [r.left+r.width/2,r.top+r.height/2];
 }
 function rewardFlight(layer,id){
  if(quiet()||draft||layer!==activeForest||!layer.isConnected)return;
  refreshNeon();
  const nav=document.getElementById('main-nav'),final=id==='overall';
  const ring=key=>layer.parentElement.querySelector('[data-ring-id="'+key+'"] .habit-ring');
  const actor=key=>layer.querySelector(key==='steps'?'.trail-fox':'.grove-'+key);
  const full=nav.hasAttribute('data-all-lit');
  if(final&&!full||!final&&id!=='steps'&&!rewardTab(id)?.parentNode.hasAttribute('data-earned'))return;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const ratio=Math.min(devicePixelRatio,1.5),w=innerWidth,h=innerHeight;
  canvas.width=w*ratio;canvas.height=h*ratio;
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  canvas.dataset.rewardFlight=id;canvas.setAttribute('aria-hidden','true');
  document.body.append(canvas);ctx.scale(ratio,ratio);
  const paths=[],lights=[];
  function travel(from,to,color,start,duration,bend){
   const a=point(from),b=point(to);
   if(!a||!b)return;
   paths.push({a,b,color,start,duration,bend});
  }
  function light(el,color,start){
   const p=point(el);
   if(p)lights.push({p,color,start});
  }
  const center=ring('overall'),home=rewardTab('home');
  if(final){
   layer.animate([{filter:'brightness(1)'},{filter:'brightness(.65)',offset:.2},{filter:'brightness(.8)',offset:.68},{filter:'brightness(1)'}],{duration:2950});
   Object.keys(colors).forEach((key,i)=>{
    const c=rewardColors[key],icon=rewardTab(key);
    light(icon,c,i*165);
    travel(icon,actor(key),c,160+i*165,1180-i*120,(i-1.5)*28);
    light(actor(key),c,1240+i*45);
    travel(center,home,c,2890+i*40,855,(i-1.5)*42);
   });
   for(let i=0;i<9;i++)travel(actor('steps'),center,rewardColors.steps,1730+i*52,870,Math.sin(i*3.9)*31);
   light(center,'#ffefad',2690);light(home,'#80ffdd',3630);
  }else{
   const c=rewardColors[id],r=ring(id);
   travel(actor(id),r,c,0,645,-23);light(r,c,490);
   if(id!=='steps'||full){
    travel(r,rewardTab(id),c,715,540,25);
    light(rewardTab(id),c,1070);
   }
  }
  const epoch=performance.now(),initialY=scrollY;
  function spark(x,y,r,c){
   const l=ctx.createRadialGradient(x,y,0,x,y,r);
   l.addColorStop(0,'#ffffff');l.addColorStop(.19,c);l.addColorStop(1,c+'00');
   ctx.fillStyle=l;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function frame(now){
   const t=now-epoch;
   if(layer!==activeForest||!layer.isConnected||tab!=='home'||quiet()||document.hidden||w!==innerWidth||h!==innerHeight||Math.abs(scrollY-initialY)>5||t>(final?4800:1650)){
    canvas.remove();return;
   }
   ctx.clearRect(0,0,w,h);
   for(const {a,b,start,duration,bend,color} of paths){
    const q=(t-start)/duration;
    if(q<0||q>1.25)continue;
    let previous;
    for(let i=14;i>=0;i--){
     const u=q-i*.018;
     if(u<0||u>1)continue;
     const p=u*u*(3-2*u);
     ctx.globalAlpha=(1-i/15)*.86;
     const x=a[0]+(b[0]-a[0])*p+Math.sin(p*Math.PI)*bend,y=a[1]+(b[1]-a[1])*p;
     if(previous){
      ctx.strokeStyle=color;ctx.lineWidth=2.1-i*.12;
      ctx.beginPath();ctx.moveTo(...previous);ctx.lineTo(x,y);ctx.stroke();
     }
     previous=[x,y];
     if(i%3===0)spark(x,y,i?5-i*.18:10,color);
    }
   }
   for(const {p,color,start} of lights){
    const u=(t-start)/530;
    if(u<=0||u>=1)continue;
    ctx.globalAlpha=Math.sin(Math.PI*u)*.76;
    ctx.lineWidth=1.7;ctx.strokeStyle=color;ctx.beginPath();ctx.arc(...p,10+21*u,0,Math.PI*2);ctx.stroke();
    spark(p[0]+8,p[1]-9,16,color);
   }
   if(final&&t>=3870){
    const r=nav.getBoundingClientRect(),u=(t-3870)/930;
    ctx.globalAlpha=Math.sin(Math.PI*u);
    const x=r.left+16+(r.width-32)*u;
    spark(x,r.top+2,18,'#aeffed');
    ctx.fillStyle='#ffffff42';ctx.beginPath();ctx.moveTo(x,r.top);ctx.lineTo(x+14,r.top);ctx.lineTo(x-7,r.top+36);ctx.lineTo(x-21,r.top+36);ctx.fill();
   }
   requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 }

 function eligible(layer,id){
  if(!layer||!layer.isConnected||layer!==activeForest||draft||tab!=='home'||homePhoto().photoId||
     layer.dataset.day!==foodDate()||!layer.parentElement.classList.contains('ring-canvas'))return false;
  const item=layer.parentElement.querySelector('[data-ring-id="'+id+'"]');
  if(!item||(!item.hasAttribute('data-recovery')&&parseInt(item.querySelector('.habit-ring b')?.textContent,10)!==100))return false;
  if(id==='overall')return unlocks.finale&&layer.classList.contains('grove-full');
  if(id==='steps')return unlocks.fox===4&&layer.rewindFox&&state.foxEnabled!==false&&stepCompletion()===100;
  const pose=layer.querySelector('.grove-'+id)?.dataset.pose;
  return (pose==='complete'||id==='train'&&pose==='rest'||id==='zone'&&pose==='after')&&!momentPlan(id,pose,unlocks).ready;
 }
 function busy(layer){
  return layer.classList.contains('grove-celebrate')||!!layer.querySelector('.trail-fox:not(.resting),.moment-star:disabled,.grove-actor.playing');
 }
 function replayHint(layer,id){
  if(!eligible(layer,id)||state.sleepSpace?.ghost===false||layer.querySelector('.moment-star')||quiet())return;
  const key=unlockKey+'.replay-tip';
  try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1')}catch{return}
  const tip=document.createElement('span');
  tip.className='replay-hint';tip.setAttribute('role','status');
  tip.textContent=(window.EzpzEntry?.ghostName?.()||'Kaspy')+' · Hold a completed ring to bring its star back.';
  layer.append(tip);setTimeout(()=>tip.remove(),4800);
 }
 function clearPreview(layer){
  layer.querySelector('[data-replay]')?.remove();
  layer.cancelPreview?.();layer.cancelPreview=null;
 }
 function goldTrail(layer,ring,star){
  if(quiet())return;
  const base=layer.getBoundingClientRect(),a=ring.getBoundingClientRect(),b=star.getBoundingClientRect();
  const x=a.left+a.width/2,y=a.top+a.height/2,dx=b.left+b.width/2-x,dy=b.top+b.height/2-y;
  for(let i=0;i<10;i++){
   const spark=document.createElement('span');
   spark.className='moment-spark';spark.style.cssText='color:#ffb729;left:'+(x-base.left)+'px;top:'+(y-base.top)+'px';
   layer.append(spark);
   spark.animate([{opacity:0},{opacity:1,transform:'translate('+(dx*.5+Math.sin(i)*6)+'px,'+(dy*.5-18)+'px)'},{opacity:0,transform:'translate('+dx+'px,'+dy+'px)'}],{delay:i*21,duration:390,fill:'both'}).onfinish=()=>spark.remove();
  }
 }
 function armReplay(layer,item){
  const id=item.dataset.ringId;
  if(!eligible(layer,id)||busy(layer))return;
  const ring=item.querySelector('.habit-ring');
  let star=layer.querySelector('[data-replay]');
  if(star?.dataset.replay!==id){
   clearPreview(layer);
   if(id==='steps')layer.rewindFox();
   else if(id==='overall'){
    star=document.createElement('button');
    star.type='button';star.className='moment-star';star.dataset.replay=id;
    star.innerHTML=starShape;star.setAttribute('aria-label','Replay the forest finale');
    layer.append(star);
    // Place the finale star in open space next to the ring, including customized layouts.
    const base=layer.getBoundingClientRect(),r=ring.getBoundingClientRect();
    const obstacles=[...layer.parentElement.querySelectorAll('.habit-ring,.moment-star')].filter(el=>el!==star).map(el=>el.getBoundingClientRect());
    const x=r.left+r.width/2-base.left,y=r.top+r.height/2-base.top;
    let best=Infinity;
    for(let top=26;top<base.height-22;top+=12)for(let left=30;left<base.width-28;left+=12){
     const cost=Math.hypot(left-x,top-y)+(top>y?30:0)+Math.abs(left-x)*.6+
      1000*obstacles.filter(o=>left+base.left>o.left-25&&left+base.left<o.right+25&&top+base.top>o.top-25&&top+base.top<o.bottom+25).length;
     if(cost<best){best=cost;star.style.left=left+'px';star.style.top=top+'px'}
    }
    star.onclick=e=>{
     e.stopPropagation();
     if(!eligible(layer,id)||busy(layer))return;
     star.remove();playFinale(layer,ring,true);
    };
   }else addMoment(layer,layer.querySelector('.grove-'+id),id,layer.querySelector('.grove-'+id).dataset.pose,true);
   star=layer.querySelector('[data-replay]');
  }
  if(star)goldTrail(layer,ring,star);
 }
 // Watch the pointer without taking it away from scrolling, normal taps or the ring editor.
 let hold=null,suppress=null;
 function endHold(){
  if(!hold)return;
  clearTimeout(hold.timer);hold.halo?.remove();hold=null;
 }
 window.addEventListener('pointerdown',e=>{
  endHold();suppress=null;
  const item=e.target.closest?.('.ring-canvas [data-ring-id]');
  if(!item||e.button!==0||!e.isPrimary||!eligible(activeForest,item.dataset.ringId))return;
  const layer=activeForest;
  hold={pointer:e.pointerId,x:e.clientX,y:e.clientY,item};
  if(!quiet()&&!busy(layer)){
   const halo=hold.halo=document.createElement('span');halo.className='replay-halo';
   item.querySelector('.habit-ring').append(halo);
  }
  hold.timer=setTimeout(()=>{
   endHold();
   if(!item.isConnected||layer!==activeForest)return;
   suppress=item;armReplay(layer,item);
  },500);
 },true);
 window.addEventListener('pointermove',e=>{
  if(hold&&hold.pointer===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)endHold();
 },true);
 for(const type of ['pointerup','pointercancel','blur','scroll'])window.addEventListener(type,endHold,true);
 document.addEventListener('visibilitychange',endHold);
 window.addEventListener('contextmenu',e=>{
  if((hold?.item||suppress)?.contains(e.target))e.preventDefault();
 },true);
 window.addEventListener('click',e=>{
  if(suppress&&suppress.contains(e.target)&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();suppress=null;return}
  const star=e.target.closest?.('.moment-star');
  if(star&&activeForest&&(activeForest.replayPlaying||star.dataset.replay&&busy(activeForest))){
   e.preventDefault();e.stopImmediatePropagation();
  }
 },true);
 window.addEventListener('keydown',e=>{
  const item=e.target.closest?.('.ring-canvas [data-ring-id]');
  if(e.key==='Enter'&&e.shiftKey&&!e.repeat&&item&&eligible(activeForest,item.dataset.ringId)){
   e.preventDefault();armReplay(activeForest,item);activeForest.querySelector('[data-replay]')?.focus({preventScroll:true});
  }
 },true);
 // Follow the ring including applied credit. A claimed stop lasts until midnight.
 function foxProgress(walked,goal){
  const pct=goal>0?100*walked/goal:0;
  return Math.max(0,Math.min(4,Math.floor(pct/25)));
 }
 function foxJourney(layer,earned){
  const seen=forDay(layer.dataset.day);
  // A completed three-leg journey from the previous build stays complete.
  if(!seen.foxQuarters){
   if(seen.fox===3)seen.fox=4;
   seen.foxQuarters=true;persistUnlocks();
  }

  const world=document.createElement('div');
  world.className='spirit-trail';layer.append(world);
  const place=(el,x,y)=>{el.style.left=x+'%';el.style.top=y+'%'};
  function piece(name,x,y,width,asset){
   const el=document.createElement('span');
   el.className='trail-'+name;el.setAttribute('aria-hidden','true');
   place(el,x,y);el.style.width=width+'%';
   if(asset)el.style.backgroundImage='url("'+forestURL('fox-'+asset)+'")';
   world.append(el);return el;
  }
  const den=piece('den',29,60,19,'den');
  const lamp=document.createElement('span');den.append(lamp);
  piece('bank',76,103,20,'bank');
  piece('bank',60,84,16,'bank');
  piece('bank',38,88,16,'bank');
  piece('stone',50,89,9,'stone');
  piece('bank',37,74,17,'bank');
  piece('root',36,78,9,'root');
  // The route curves along the left bank, up over the root to the lantern.
  const path=[[39,84],[40,81],[40,78],[38,75],[36,72],[34,69],[32,67],[30,64],[29,61]];
  const prints=path.map(([x,y],i)=>{
   const p=piece('print',x+(i%2?.7:-.7),y,2.5);
   p.innerHTML='<svg viewBox="0 0 16 16" fill="#ffd279"><ellipse cx="8" cy="11" rx="5" ry="4"/><circle cx="2" cy="6" r="2"/><circle cx="7" cy="3" r="2.4"/><circle cx="13" cy="5" r="2"/></svg>';
   return p;
  });
  const fox=piece('fox',0,0,17);
  const lights=Array.from({length:5},(_,i)=>{
   const fly=piece('light',0,0,1);fly.style.animationDelay=-i*.63+'s';return fly;
  });
  const stops=[[76,103,2,17],[60,84,2,16],[38,88,2,16],[37,74,9,14.8],[29,59,8,11.2]];
  let frame=-1;
  function pose(x,y,n,width){
   place(fox,x,y);fox.style.width=width+'%';
   if(frame!==n){
    fox.style.setProperty('--pose','url("'+new URL(forestURL('fox-'+n),document.baseURI).href+'")');frame=n;
   }
  }
  let replayStop=null;
  layer.rewindFox=()=>{
   if(!quiet())particles(layer,layer.clientWidth*.29,layer.clientHeight*.54,'#ffd477',12,30);
   replayStop=0;
   layer.cancelPreview=()=>{replayStop=null;settle()};
   settle();
  };
  function settle(){
   const replay=replayStop!==null;
   const i=replay?replayStop:seen.fox||0,[x,y]=stops[i];
   world.dataset.stop=i;
   pose(...stops[i]);fox.style.removeProperty('transform');
   fox.classList.add('resting');
   den.classList.toggle('lit',i===4);
   prints.forEach((p,j)=>p.style.opacity=(i===4||(i===3&&j<4)) ? .54 : 0);
   lights.forEach((fly,j)=>{
    const onPath=i===2&&earned>i&&j>1;
    const [a,b]=onPath?path[2*j-3]:[x+(j%2?1:-1)*(6+j*.65),y-7-(j*7%9)];
    place(fly,a,b);fly.hidden=!onPath&&j>1+(earned>i?1:0);
   });
   if(i>=earned)return;
   const star=document.createElement('button');
   star.type='button';star.className='moment-star star-fox';if(replay)star.dataset.replay='steps';else star.dataset.activate='fox';
   star.setAttribute('aria-label',['Follow the fireflies','Jump across the river','Climb to the mossy ledge','Bring the fox home'][i]);
   star.innerHTML=starShape;
   place(star,...[[61,95],[48,83],[38,72],[22,67]][i]);
   layer.append(star);
   star.onclick=async e=>{
    e.stopPropagation();
    if(star.disabled||draft||activeForest!==layer||homePhoto().photoId)return;
    if(foodDate()!==seen.day){render();return}
    if(replay){
     if(!eligible(layer,'steps'))return;
     layer.replayPlaying=true;
    }
    star.disabled=true;
    // Decode only the poses used by this leg, plus its final resting pose.
    const needed=new Set([stops[i+1][2]]);
    if(!quiet())for(const [,,,action] of sequence[i]){
     if(action==='walk'||action==='trot'){for(const n of [3,4,5])needed.add(n)}
     else needed.add(action==='jump'?6:action==='wave'?0:typeof action==='number'?action:2);
    }
    const frames=Array.from(needed,n=>{const img=new Image();img.src=forestURL('fox-'+n);return img});
    await Promise.all(frames.map(img=>img.decode().catch(()=>{})));
    if(!alive())return;
    star.remove();fox.classList.remove('resting');
    if(!quiet())await play(i);
    if(!alive())return;
    if(replay){
     layer.replayPlaying=false;
     replayStop=i===3?null:i+1;
     if(replayStop===null)layer.cancelPreview=null;
    }else{
     seen.fox=i+1;persistUnlocks();
     window.EzpzEntry?.refreshFoxTip?.();
     if(i===3)replayHint(layer,'steps');
    }
    settle();
    if(!quiet()){
     if(i===3)rewardFlight(layer,"steps");
     const [x,y]=stops[i+1];particles(layer,x*layer.clientWidth/100,y*layer.clientHeight/100,'#ffbd82',10,24);
    }
    if(e.detail===0)layer.querySelector('.star-fox')?.focus({preventScroll:true});
   };
  }
  const alive=()=>layer===activeForest&&layer.isConnected&&unlocks===seen&&layer.dataset.day===foodDate();
  function splash(x,y){
   const ring=piece('ripple',x,y,10);
   ring.animate([{transform:'translate(-50%,-50%) scale(.3)'},{transform:'translate(-50%,-50%) scale(1.7)',opacity:0}],650).onfinish=()=>ring.remove();
   particles(layer,x*layer.clientWidth/100,y*layer.clientHeight/100,'#76eaff',9,17);
  }
  // Duration, foot position, pose or gait, jump height, optional arrival width.
  const sequence=[
   [[400,76,103,1],[220,76,103,2],[720,65,96,'trot'],[140,65,96,1],
    [530,60,84,'jump',6],[180,60,84,'land'],[260,60,84,2]],
   [[330,60,84,1],[560,50,89,'jump',10],[210,50,89,'land'],
    [610,38,88,'jump',11],[170,38,88,'land'],[420,38,88,'shake']],
   [[270,38,88,1],[550,40,82,'walk'],[330,39,79,'walk'],[140,39,79,1],
    [510,37,74,'jump',5,14.8],[170,37,74,'land',0,14.8],[320,37,74,9,0,14.8]],
   [[200,37,74,1,0,14.8],[570,32,66,'jump',5,14],[150,32,66,'land',0,14],
    [300,30,64,'walk',0,14],[630,30,64,'wave',0,14],[360,29,59,'walk',0,11.2],[250,29,59,8,0,11.2]]
  ];
  function play(i){
   let [x,y,,size]=stops[i],k=0,elapsed=0,previous;
   return new Promise(resolve=>{
    function tick(now){
     if(!alive()||quiet())return resolve();
     if(!document.hidden&&!layer.classList.contains('grove-off'))elapsed+=Math.min(80,now-(previous??now));
     previous=now;
     const [duration,tx,ty,action,arc=0,endSize=16]=sequence[i][k];
     const t=Math.min(1,elapsed/duration),stride=action==='trot'?3:action==='walk'?2:0;
     const phase=t*stride*Math.PI, lift=Math.abs(Math.sin(phase));
     const jump=action==='jump',land=action==='land',wave=action==='wave';
     const n=stride?[4,3,4,5][Math.floor(t*stride*2)%4]:jump?6:wave?0:
      land||action==='shake'?2:action;
     const travel=stride?t-.32*Math.sin(2*phase)/(2*Math.PI*stride):t;
     const a=x+(tx-x)*travel,b=y+(ty-y)*travel-4*arc*t*(1-t)-lift*.72;
     const pitch=jump?30*t-10:wave?5*Math.sin(t*4*Math.PI):action==='shake'?8*Math.sin(t*24)*(1-t):stride?3*Math.sin(phase):0;
     const squash=land?.16*Math.sin(Math.PI*t):stride?.05*(1-lift):0;
     pose(a,b,n,size+(endSize-size)*t);
     fox.style.transform='translate(-50%,-'+(jump?84:stride?92:95)+'%) rotate('+pitch+'deg) scale('+(1+squash*.55)+','+(1-squash)+')';
     if(wave)den.classList.add('lit');
     place(lights[0],a-6,b-9);
     if(i>=2)prints.forEach((p,j)=>{if((j<4)===(i===2)&&path[j][1]>=y+(ty-y)*t)p.style.opacity='.95'});
     if(t===1){
      if(i===1&&k===1)splash(tx,ty);
      x=tx;y=ty;size=endSize;elapsed=0;
      if(++k===sequence[i].length){return resolve()}
     }
     requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
   });
  }
  settle();
 }
 // Decode a moving window. Only the actor and its next pose need to stay live.
 function momentWindow(frames,src){
  let next=null;
  function prepare(i){
   if(i>=frames.length)return null;
   const image=new Image();
   image.src=src(frames[i]);
   return {image,ready:image.decode().catch(()=>{})};
  }
  next=prepare(0);
  return {
   ready:next.ready,
   take(i){
    const current=next.image;
    next=prepare(i+1);
    // On a cold cache let the visible image finish loading, just as it
    // would on first display. Keep the previous pose on a failed decode.
    return current.complete&&!current.naturalWidth?null:current.src;
   },
   clear(){next=null}
  };
 }
 function addMoment(layer,img,id,target,replay=false){
  const chef=replay&&id==='eat';
  const seen=forDay(layer.dataset.day),plan=momentPlan(id,target,seen);
  const src=pose=>forestURL(id+'-'+pose);
  if(!replay)img.src=src(plan.start);
  if(!replay&&!plan.ready){img.classList.toggle('asleep',plan.start!==target||['empty','before','ready'].includes(target));return}
  img.classList.add('moment-ready');
  const star=document.createElement('button');
  star.type='button';star.className='moment-star star-'+id;
  if(replay){
   star.dataset.replay=id;
   if(chef)img.src=src('empty');
   layer.cancelPreview=()=>{
    img.classList.remove('moment-ready');
    if(chef)img.src=src(target);
   };
  }else star.dataset.activate=id;
  const name={eat:'Cook with the chef',sleep:'Wake the sleeper',train:target==='rest'?'Unfold the chair':'Lift the weight',zone:'Open the lotus'}[id];
  star.setAttribute('aria-label',(replay?'Replay: ':'')+name);
  star.innerHTML=starShape;
  layer.append(star);
  star.onclick=async e=>{
   e.stopPropagation();
   if(draft||layer!==activeForest||homePhoto().photoId||star.disabled)return;
   if(foodDate()!==seen.day){render();return}
   if(replay){
    if(!eligible(layer,id))return;
    layer.replayPlaying=true;layer.cancelPreview=null;
   }
   img.classList.add('playing');
   star.disabled=true;
   const stages=replay?{
    eat:['light','ingredients','chop','cook','toss','complete'],
    sleep:['quilt','missing','rest','low','yawn','jump','complete'],
    train:target==='rest'?['folded','opening','rest']:['ready','lift','complete'],
    zone:['before','bud','after']
   }[id]:{
    sleep:target==='complete'?['yawn','jump','complete']:target==='low'?['low']:['yawn',target],
    eat:target==='complete'?['cook','toss','complete']:target==='cook'?['chop','toss','cook']:target==='chop'?['ingredients','chop']:target==='ingredients'?['light','ingredients']:['light'],
    train:target==='rest'?['opening','rest']:['lift','complete'],zone:['bud','after']
   }[id];
   if(!replay){
    if(id==='eat'&&!seen.eat&&plan.step>2)stages.unshift('light');
    if(id==='eat')seen.eat=plan.step;
    else seen[id==='train'?target:id]=true;
    if(id==='sleep'){seen.sleepPose=target;seen.manual=selectedWellnessRecord('sleep',seen.day)?.source==='manual'}
    persistUnlocks();
   }
   const reduced=quiet(),frames=reduced?[target]:stages;
   const poses=momentWindow(frames,src);
   if(e.detail===0)layer.querySelector('.hit-'+id)?.focus({preventScroll:true});
   star.remove();img.classList.remove('moment-ready');
   await poses.ready;
   if(!layer.isConnected||activeForest!==layer)return;
   const x=img.offsetLeft+img.offsetWidth/2,y=img.offsetTop+img.offsetHeight-img.offsetWidth*.52;
   const interval=replay?600:1600/Math.max(1,frames.length-1);
   const duration=replay&&frames.length>1?interval*(frames.length-1)+950:2500;
   function show(i){
    if(!layer.isConnected||activeForest!==layer){poses.clear();return}
    const url=poses.take(i);
    if(url)img.src=url;
    if(!reduced){
     const last=i===frames.length-1;
     if(last&&['complete','after','rest'].includes(target))rewardFlight(layer,id);
     particles(layer,x,y,colors[id],last?16:8,img.offsetWidth*.58);
     img.animate([{filter:'brightness(1.22) drop-shadow(0 0 8px '+colors[id]+')'},{filter:'brightness(1) drop-shadow(0 0 2px '+colors[id]+')'}],{duration:680,easing:'ease-out'});
    }
   }
   show(0);
   for(let i=1;i<frames.length;i++)setTimeout(()=>show(i),Math.round(interval*i));
   setTimeout(()=>{
    poses.clear();
    img.classList.remove('playing');
    img.src=src(target);
    if(replay)layer.replayPlaying=false;
    else replayHint(layer,id);
   },duration);
  };
 }
 function finishDay(f,layer){
  if(!layer||draft||!layer.classList.contains('grove-full')||!f.classList.contains('ring-canvas'))return;
  const ring=f.querySelector('[data-ring-id=overall] .habit-ring'),seen=forDay(layer.dataset.day);
  if(!ring||ring.classList.contains('forest-trophy'))return;
  const dialog=document.getElementById('overall-info');
  if(dialog?.open){
   dialog.addEventListener('close',()=>{if(layer===activeForest)finishDay(f,layer)},{once:true});
   return;
  }
  ring.classList.add('forest-trophy');
  const five=layer.hasAttribute('data-five');
  if(seen.finale&&(!five||seen.five))return;
  requestAnimationFrame(()=>{
   if(!layer.isConnected||layer!==activeForest||draft||(seen.finale&&(!five||seen.five))||!ring.offsetWidth)return;
   if(document.getElementById('overall-info')?.open){
    ring.classList.remove('forest-trophy');finishDay(f,layer);return;
   }
   seen.finale=true;if(five)seen.five=true;persistUnlocks();
   playFinale(layer,ring,false);
  });
 }
 function playFinale(layer,ring,replay){
   if(quiet()){
    if(replay){
     const note=document.createElement('span');note.className='replay-hint';note.setAttribute('role','status');
     note.textContent='Overall goal complete!';layer.append(note);setTimeout(()=>note.remove(),1800);
    }
    return;
   }
   if(replay)layer.replayPlaying=true;
   const box=layer.getBoundingClientRect(),r=ring.getBoundingClientRect();
   const cx=r.left+r.width/2-box.left,cy=r.top+r.height/2-box.top;
   layer.classList.add('grove-celebrate');
   rewardFlight(layer,'overall');
   const lead=document.getElementById('main-nav').hasAttribute('data-all-lit')?1350:0;
   ring.classList.add('gathering');
   for(const [id,color] of Object.entries(colors)){
    const actor=layer.querySelector('.grove-'+id);
    const x=actor.offsetLeft+actor.offsetWidth/2,y=actor.offsetTop+actor.offsetHeight-actor.offsetWidth/2;
    const a=Math.atan2(y-cy,x-cx),dx=cx+Math.cos(a)*r.width*.45-x,dy=cy+Math.sin(a)*r.height*.45-y;
    for(let i=0;i<12;i++){
     const dot=document.createElement('span');dot.className='moment-spark';dot.style.cssText='left:'+x+'px;top:'+y+'px;color:'+color;
     layer.append(dot);
     const flight=dot.animate([{opacity:0},{opacity:1,transform:'translate('+dx*.5+'px,'+(dy*.5-12+i%4*3)+'px)'},{opacity:0,transform:'translate('+dx+'px,'+dy+'px)'}],{duration:850,delay:lead+430+i*36,fill:'both'});
     flight.onfinish=()=>dot.remove();
    }
   }
   setTimeout(()=>{
    ring.classList.remove('gathering');
    if(!layer.isConnected)return;
    ring.animate([{filter:'brightness(1.65) drop-shadow(0 0 11px #ffefbf)'},{filter:'brightness(1)'}],1900);
    for(const color of Object.values(colors))particles(layer,cx,cy,color,9,r.width*1.18);
   },lead+1500);
   setTimeout(()=>{
    layer.classList.remove('grove-celebrate');
    if(replay)layer.replayPlaying=false;
    else replayHint(layer,'overall');
   },lead+3500);
 }

 function stylePicker(style,change){
  const picker=document.createElement('div');
  picker.className='home-ring-style';
  picker.setAttribute('role','group');picker.setAttribute('aria-label','Ring style');
  picker.innerHTML='<strong>Ring style</strong><button type="button" data-style="regular">Regular</button><button type="button" data-style="glow">Glow</button>';
  function update(value){for(const b of picker.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.style===value))}
  update(style==='regular'?'regular':'glow');
  picker.onclick=e=>{
   const button=e.target.closest('button');
   if(button&&change(button.dataset.style)!==false)update(button.dataset.style);
  };
  return picker;
 }
 // Leave the original SVG and its accessible label intact. The luminous layer
 // follows exactly the same arc, including zero progress and the Zone checkmark.
 function ringFinish(f,glow){
  f.classList.toggle('glow-rings',glow);
  if(!glow)return;
  for(const node of f.querySelectorAll('.habit-ring:not([data-arc])')){
   const arc=node.querySelector('circle+circle');
   if(!arc)continue;
   const value=Math.round(100*(1-parseFloat(arc.style.strokeDashoffset)/207.35));
   if(!Number.isFinite(value))continue;
   node.dataset.arc=String(value);
   node.style.setProperty('--arc',value+'%');
  }
 }
 function forestImage(now=new Date()){return forestURL(lightAt(now.getHours()*60+now.getMinutes()))}
 function sample(el){
  const h=homeOverview(),d=EzpzCoach.today(),now=h.now;
  const poses=forestState(eatScore(h.food,h.goals),d.sleep==null?null:100*d.sleep/d.sleepGoal,
    d.trained,plannedRecovery(d.date),cleanZoneLog(state.zoneLog)[d.date]===true,0);
  const score=foundationCompletion(h);
  el.parentNode.style.setProperty('background-image','linear-gradient(90deg,#021c18ea,transparent 80%),url("'+forestImage(now)+'")','important');
  for(const id of ['eat','sleep','zone','train']){
   const actor=new Image();actor.alt='';actor.src=forestURL(id+'-'+poses[id]);el.append(actor);
  }
  const ring=document.createElement('b');ring.textContent=score+'%';ring.style.setProperty('--score',score+'%');el.append(ring);
 }
 let activeForest=null,clockTimer,observer;
 // Release a detached scene promptly, including when the app is backgrounded
 // before the next lighting tick. Reordering a connected card is harmless.
 const forestLifetime=new MutationObserver(()=>{
  if(activeForest&&!activeForest.isConnected)stopForest();
 });
 function stopForest(){
  document.querySelectorAll("canvas[data-reward-flight]").forEach(el=>el.remove());
  endHold();
  clearTimeout(clockTimer);observer?.disconnect();forestLifetime.disconnect();activeForest=null;
 }
 // The scenery belongs to the card. It must scroll and clip with the actors.
 function backdrop(){
  const card=activeForest.closest('.home-scene')||activeForest.closest('.home-week-card');
  let sky=card.querySelector('#forest-viewport');
  if(!sky){
   sky=document.createElement('div');
   sky.id='forest-viewport';sky.setAttribute('aria-hidden','true');
  }
  if(sky.parentNode!==card)card.prepend(sky);
  return sky;
 }
 function lighting(){
  clearTimeout(clockTimer);
  const layer=activeForest;
  if(!layer)return;
  if(!layer.isConnected||tab!=='home'){stopForest();return}
  if(document.hidden)return;
  if(layer.dataset.day!==foodDate()&&!draft){stopForest();render();return}
  const now=new Date(),stage=lightAt(now.getHours()*60+now.getMinutes());
  if(layer.dataset.stage!==stage||!document.getElementById('forest-viewport')){
   const viewport=backdrop(),previous=viewport.querySelector('.grove-light');
   layer.dataset.stage=stage;
   if(previous?.getAttribute('src')===forestURL(stage)){
    clockTimer=setTimeout(lighting,60030-now.getSeconds()*1000-now.getMilliseconds());
    return;
   }
   const sky=new Image();
   sky.className='grove-light';sky.alt='';sky.fetchPriority='high';sky.decoding='async';
   layer.dataset.stage=stage;
   if(previous){
    sky.onload=()=>{
     if(layer.dataset.stage!==stage||layer!==activeForest)return;
     previous.classList.add('grove-fade');viewport.prepend(sky);
     setTimeout(()=>previous.remove(),3100);
    };
   }else viewport.prepend(sky);
   sky.onerror=()=>{if(layer===activeForest&&layer.dataset.stage===stage){
    sky.remove();delete layer.dataset.stage;
   }};
   sky.src=forestURL(stage);
  }
  clockTimer=setTimeout(lighting,60030-now.getSeconds()*1000-now.getMilliseconds());
 }
 document.addEventListener('visibilitychange',lighting);
 for(const event of ['focus','pageshow','timechange','timezonechange'])window.addEventListener(event,lighting);
 window.addEventListener('pagehide',()=>clearTimeout(clockTimer));
 function paintForest(f,enabled,p){
  if(activeForest&&activeForest.parentNode!==f)stopForest();
  if(!enabled){stopForest();f.querySelector('.home-grove')?.remove();document.getElementById('forest-viewport')?.remove();return}
  const day=foodDate(),items=nodes();
  if(items.length!==6)return;
  const pct=i=>parseInt(items[i].querySelector('.habit-ring b')?.textContent,10)||0;
  const minutes=effectiveSleepLog()[day],score=pct(5);
  const index=wellnessIndex(),walked=selectedWellnessRecord('steps',day,index)?.value||0;
  const bank=stepBankLedger(index),goal=bank.goals?.[day]||effectiveStepGoal(day);
  const poses=forestState(pct(0)||(foodSummary().entries.length ? .01 : 0),minutes==null?null:100*minutes/effectiveSleepGoal(),
   !items[2].hasAttribute('data-recovery')&&pct(2)===100,plannedRecovery(day),cleanZoneLog(state.zoneLog)[day]===true,goal>0?walked*100/goal:0);
  if(!draft)refreshClaims(day,poses,score===100);
  const fox=state.foxEnabled===false?null:foxProgress(walked+(bank.applied[day]||0),goal);
  const five=score===100&&stepCompletion()===100;
  const signature=JSON.stringify([day,poses,fox,minutes,five,score===100,!!draft,state.includeStepsInOverall]);
  if(activeForest?.dataset.key!==signature){
   stopForest();f.querySelector('.home-grove')?.remove();
   const layer=document.createElement('div');
   layer.className='home-grove';
   layer.dataset.key=signature;layer.dataset.day=day;
   if(score===100)layer.classList.add('grove-full');
   layer.toggleAttribute('data-five',five);
   layer.classList.toggle('grove-quiet',quiet());
   for(const id of ['eat','sleep','train','zone']){
    const img=new Image();img.alt='';img.className='grove-actor grove-'+id;
    img.dataset.pose=poses[id];layer.append(img);
    if(draft){img.src=forestURL(id+'-'+poses[id]);continue}
    const hit=document.createElement('button');
    hit.type='button';hit.className='grove-link hit-'+id;hit.dataset.forestLink=id;
    hit.setAttribute('aria-label','Open '+({eat:typeof kitchenTitle==='function'?kitchenTitle():'Kitchen',sleep:'Sleep Hideaway',train:gymName(),zone:'Find your Zone'})[id]);
    let start=null,skip=false;
    hit.onpointerdown=e=>{start=[e.clientX,e.clientY];skip=false};
    hit.onpointermove=e=>{if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>10)skip=true};
    hit.onpointercancel=()=>{skip=true;start=null};
    hit.onclick=e=>{
     if((e.detail&&skip)||draft||homePhoto().photoId)return;
     if(id==='sleep'){window.openSleepHideaway('home');return}
     if(id==='eat'){diarySelectedDate=foodDate();openFoodDiary();return}
     if(id==='train'){gymOpen(hit);return}
     const check=id==='zone';
     if(check){window.openZonePod('checkin',foodDate(),'home');return}
     document.querySelector('nav.nav [data-tab="'+id+'"]')?.click();
    };
    layer.append(hit);
    addMoment(layer,img,id,poses[id]);
   }
   if(!draft&&fox!==null)foxJourney(layer,fox);
   // Stable scatter across the habitat. New groups bloom in place without a path.
   let seed=1973;
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const points=[],prior=unlocks.flies||0,animate=!draft&&!quiet()&&!document.hidden;
   for(let i=0;i<poses.flies;i++){
    let x,y;
    for(let attempt=0;attempt<80;attempt++){
     x=4+random()*92;y=6+random()*87;
     if(Math.abs(x-50)<18&&y>41&&y<77)continue;
     if(Math.abs(x-50)>20&&((y>54&&y<73)||(y>15&&y<33)))continue;
     if(points.every(([a,b])=>Math.hypot(x-a,1.45*(y-b))>5.3))break;
    }
    points.push([x,y]);
    const fly=document.createElement('i'),size=2+random()*3;
    fly.style.cssText='left:'+x+'%;bottom:'+y+'%;width:'+size+'px;height:'+size+'px;--period:'+(3+random()*5)+'s;--delay:-'+random()*8+'s;--drift:'+(random()-.5)*17+'px;--shine:'+(.62+random()*.36)+';background:#fff7b5;box-shadow:0 0 4px 1px #ffc440,0 0 10px 3px #ffb52670';
    layer.append(fly);
    if(animate&&i>=prior&&fly.animate)fly.animate([{scale:'0',opacity:0},{scale:'1.35',opacity:1,offset:.72},{scale:'1',opacity:.85}],{duration:1450,delay:((i*83)%11)*87,fill:'backwards'});
   }
   if(!draft&&poses.flies>prior){
    unlocks.flies=poses.flies;persistUnlocks();
    if(animate)items[4]?.querySelector('.habit-ring')?.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.6) drop-shadow(0 0 8px #ffad78)'},{filter:'brightness(1)'}],1400);
   }
   if(poses.eat==='cook'||poses.eat==='complete')layer.append(document.createElement('em'));
   f.prepend(layer);activeForest=layer;
   forestLifetime.observe(screen,{childList:true,subtree:true});
   if(window.IntersectionObserver){
    observer??=new IntersectionObserver(entries=>{
     for(const e of entries)if(e.target===activeForest)e.target.classList.toggle('grove-off',!e.isIntersecting);
    });
    observer.observe(layer);
   }
   lighting();
  }
  if(!backdrop().firstElementChild)lighting();
  backdrop().style.setProperty('--shade',Math.max(0,(p.dim-.65)*2).toFixed(2));
 }
 function paint(){
  if(tab!=='home')return;
  const f=frame();if(!f)return;const p=prefs();
  f.closest('.home-week-card').querySelector('.home-week-footer')?.remove();
  ringFinish(f,(draft?ringStyle:state.homeRingStyle)!=='regular');
  const expanded=f.closest('.home-week-card').dataset.folded!=='true';f.classList.toggle('ring-canvas',expanded);f.classList.toggle('ring-editing',!!draft&&!!screen.querySelector('[data-ring-controls][open]'));
  if(expanded){if(draft&&draft.ringArea!=='photo'&&(!defaultRings(draft)||homePhoto().photoId)){const old=Object.fromEntries(keys.map(id=>[id,geometry(id,draft)]));draft.ringArea='photo';const a=area(draft);for(const id of keys){draft.rings[id].x=(old[id].x-a.x)/a.w*100;draft.rings[id].y=(old[id].y-a.y)/a.h*100}baseline=JSON.stringify(draft)}}
  const heading=screen.querySelector('.home-heading');
  heading.hidden=!p.greeting||!!draft&&!homePreview.ghost;
  // One photo surface. The overview remains the independent coordinate space for rings.
  const overview=f.closest('.home-week-card');
  let scene=overview.closest('.home-scene');
  if(heading.matches('.home-friend:not([hidden])')){
   if(!scene){
    scene=document.createElement('div');
    scene.className='home-scene';
    heading.before(scene);
    scene.append(heading,overview);
   }
   const crop=homePhoto();
   const photo=personalPhoto(crop.photoId)||new URL('./home-images/zone-woodland.jpg',document.baseURI).href;
   scene.style.setProperty('--scene-photo','url("'+photo+'")');
   scene.style.setProperty('--scene-position',crop.x+'% '+crop.y+'%');
   scene.style.setProperty('--scene-zoom',crop.zoom);
   scene.style.setProperty('--scene-dim',p.dim);
  }else if(scene)scene.replaceWith(heading,overview);
  const forest=!homePhoto().photoId;
  paintForest(f,forest,p);
  f.style.removeProperty('--home-ring-canvas-height');
  let compactBy=0;
  if(expanded&&!draft){
   const actions=screen.querySelector('.overview-actions');
   const nav=document.querySelector('nav.nav');
   if(actions&&nav){
    const overflow=actions.getBoundingClientRect().bottom+window.scrollY+8-nav.getBoundingClientRect().top;
    const fullHeight=f.clientHeight;
    compactBy=Math.max(0,Math.min(Math.ceil(overflow),fullHeight-235));
    // Let the artwork use spare height on tall phones. Never cover the actions.
    if(forest&&overflow<0)f.style.setProperty('--home-ring-canvas-height',(fullHeight+Math.min(-overflow,f.clientWidth*.32))+'px');
    if(compactBy)f.style.setProperty('--home-ring-canvas-height',(fullHeight-compactBy)+'px');
   }
  }

  const automatic=expanded&&forest;
  // Older saved photo coordinates can sit on the heading after the greeting wraps.
  // Use safe positions for this render only, leaving the personal layout intact.
  const overlap=automatic&&!draft&&keys.some(id=>{
   const g=geometry(id,p,id==='overall'&&p.rings.overall.y<p.rings.train.y?compactBy/2:0);
   return g.y-g.height/2< -1;
  });
  const standard=automatic&&(overlap||defaultRings(p));
  f.classList.toggle('grove-default',standard);
  const w=f.clientWidth,h=f.clientHeight;
  const layout=forestLayout(w,h,p.details);
  const artHeight=standard?layout.art:Math.max(100,h-Math.max(44,w*.175)-(p.details?51:25));
  f.style.setProperty('--grove-height',artHeight+'px');
  f.classList.toggle('ring-details-hidden',!p.details);
  nodes().forEach((node,i)=>{
   const id=keys[i];node.dataset.ringId=id;if(!expanded){for(const field of ['left','top','width','height','--ring-diameter','--ring-number'])node.style.removeProperty(field);return}
   // Preserve space between the overall ring and the row underneath it on shorter displays.
   const lift=id==='overall'&&p.rings.overall.y<p.rings.train.y?compactBy/2:0;
   const g=geometry(id,p,lift);
   if(standard){
    const main=id==='overall';
    g.diameter=main?layout.large:layout.small;
    g.width=main?Math.max(74,g.diameter+4):w*.199;
    g.height=main?g.diameter+29:layout.row;
    g.x=main?w/2:w*(.1+.2*i);
    g.y=main?layout.top+g.height/2:h-g.height/2;
   }
   Object.assign(node.style,{left:g.x+'px',top:g.y+'px',width:g.width+'px',height:g.height+'px'});node.style.setProperty('--ring-diameter',g.diameter+'px');node.style.setProperty('--ring-number',Math.max(14,g.diameter*.29)+'px');
   node.classList.toggle('ring-selected',!!draft&&(selected===id));
   if(draft){node.setAttribute('aria-label',id+'. Drag or use arrow keys to move.');node.setAttribute('aria-pressed',String(selected===id))}
  });
  if(forest){
   if(!expanded&&activeForest&&!activeForest.replayPlaying)clearPreview(activeForest);
   finishDay(f,activeForest);
  }
  const card=f.closest('.home-week-card'),b=homePhoto(),src=personalPhoto(b.photoId)||'./home-images/zone-woodland.jpg';
  // Keep default photo/crop markup untouched until an appearance preference is saved.
  if(forest){card.style.removeProperty('background-image');card.style.removeProperty('background-position');card.style.removeProperty('background-size')}else if(draft||state.homeAppearance){card.style.backgroundImage='linear-gradient(rgba(4,28,20,'+p.dim+'),rgba(4,28,20,'+p.dim+')),url("'+src+'")';card.style.backgroundPosition='center,'+b.x+'% '+b.y+'%';card.style.backgroundSize='cover,'+(b.zoom===1?'cover':(b.zoom*100)+'% auto')}
 }
 function controls(){
  const panel=screen.querySelector('.home-appearance-panel');if(!panel)return;
  panel.querySelectorAll('[data-ring-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ringMode===mode)));
  panel.querySelector('[data-ring-size]').value=mode==='together'?groupSize:draft.rings[selected].size;
  panel.querySelector('[data-ring-size-label]').textContent=mode==='together'?'Group size':selected[0].toUpperCase()+selected.slice(1)+' size';
  panel.querySelector('[data-home-dim]').value=draft.dim;
  panel.querySelector('[data-dim-value]').textContent=Math.round(draft.dim*100)+'%';
  panel.querySelectorAll('input[type=range]').forEach(r=>r.style.setProperty('--fill',100*(r.value-r.min)/(r.max-r.min)+'%'));
  panel.querySelector('[data-home-details]').checked=draft.details;
  panel.querySelector('[data-home-greeting]').checked=draft.greeting;
 }
 function decorate(){
  if(!draft)return;
  const f=frame();if(!f)return;f.closest('.home-week-card').dataset.folded='false';
  const panel=document.createElement('section');panel.className='home-appearance-panel';panel.setAttribute('aria-label','Homepage appearance');
  panel.innerHTML='<details data-ring-controls><summary>Arrange rings</summary><div class="ring-mode" role="group" aria-label="Move rings"><button type="button" data-ring-mode="together">Together</button><button type="button" data-ring-mode="individual">Individually</button></div><p>Drag to move · Tap a ring to select</p><label><span data-ring-size-label>Group size</span><input type="range" data-ring-size min="0.8" max="1.4" step="0.05" aria-label="Ring size"></label><button type="button" data-ring-reset>Reset rings</button></details><details><summary>Background</summary><button type="button" data-home-background>Change photo & crop</button><label>Photo dimming <output data-dim-value></output><input type="range" data-home-dim min="0.2" max="0.85" step="0.05" aria-label="Photo dimming"></label></details><details><summary>Display</summary><label class="home-display-toggle">Show ring details<input type="checkbox" data-home-details></label><label class="home-display-toggle">Show greeting<input type="checkbox" data-home-greeting></label></details>';
  panel.querySelector('.ring-mode').before(stylePicker(ringStyle,value=>{ringStyle=value;paint()}));
  const [rings,appearance,display]=panel.querySelectorAll('details');
  rings.append(display.querySelector('[data-home-details]').closest('label'));
  appearance.append(display.querySelector('[data-home-greeting]').closest('label'));display.remove();
  appearance.querySelector('[data-home-background]').before(Object.assign(document.createElement('button'),{textContent:'Living Forest',type:'button'}));
  const forest=appearance.querySelector('button');forest.dataset.setForest='';
  forest.onclick=()=>{window.EZPZHomeEditor.background(null);homePreview.refresh()};
  appearance.insertAdjacentHTML('beforeend','<label class="home-display-toggle">Reduce forest motion<input type="checkbox" data-quiet></label><label class="home-display-toggle">Show companion<input type="checkbox" data-preview-ghost></label><label>Companion name<input type="text" maxlength="32" data-preview-name></label>');
  const ghost=appearance.querySelector('[data-preview-ghost]'),name=appearance.querySelector('[data-preview-name]');
  const motion=appearance.querySelector('[data-quiet]');
  motion.checked=homePreview.quiet=!!unlocks.quiet;motion.onchange=()=>homePreview.quiet=motion.checked;
  ghost.checked=homePreview.ghost;ghost.onchange=()=>{homePreview.ghost=ghost.checked;paint()};
  name.value=homePreview.name;name.oninput=()=>homePreview.name=name.value;
  const sections=document.createElement('details');
  sections.innerHTML='<summary>Sections</summary><p>Hold a grip and drag to reorder</p><div class="section-list"></div><button data-restore-order>Restore order</button>';
  const tabs=document.createElement('div');tabs.className='editor-tabs';panel.prepend(tabs);panel.append(sections);
  const pages={rings,appearance,sections};
  function select(key){
   homePreview.tab=key;
   for(const [id,page] of Object.entries(pages)){
    page.hidden=key!==id;page.open=key===id;
    tabs.querySelector('[data-editor-tab="'+id+'"]').setAttribute('aria-pressed',String(key===id));
   }
   if(panel.isConnected)paint();
  }
  for(const key of Object.keys(pages)){
   const b=document.createElement('button');b.dataset.editorTab=key;b.textContent=key[0].toUpperCase()+key.slice(1);
   b.onclick=()=>{select(key);if(key==='sections')panel.scrollIntoView({block:'start',behavior:'instant'})};tabs.append(b);
  }
  select(homePreview.tab);
  (f.closest('.home-scene')||f.closest('.home-week-card')).after(panel);controls();paint();
  panel.querySelector('[data-ring-controls]').addEventListener('toggle',paint);
 }
 function translate(ids,dx,dy,base){
  const f=frame(),a=area(base),gs=ids.map(id=>geometry(id,base));
  dx=Math.max(Math.max(...gs.map(g=>a.x+g.width/2-g.x)),Math.min(Math.min(...gs.map(g=>a.x+a.w-g.width/2-g.x)),dx));
  dy=Math.max(Math.max(...gs.map(g=>a.y+g.height/2-g.y)),Math.min(Math.min(...gs.map(g=>a.y+a.h-g.height/2-g.y)),dy));
  ids.forEach((id,i)=>{draft.rings[id].x=(gs[i].x+dx-a.x)/a.w*100;draft.rings[id].y=ids.length===1&&dy>=0&&gs[i].y+dy+gs[i].height/2>=a.y+a.h-.01?100:(gs[i].y+dy-a.y)/a.h*100});paint();
 }
 function stop(rollback=false){if(!drag)return;if(rollback){draft=drag.before;paint()}drag=null}
 window.EZPZHomeEditor={
  background(value){
   const next=cleanHomeBackground(value),old=homePhoto();
   if(!!old.photoId!==!!next.photoId){
    homePreview.views[old.photoId?'personal':'forest']=homeView(old,draft,ringStyle);
    const view=homePreview.views[next.photoId?'personal':'forest'];
    draft=cleanHomeAppearance(view.appearance);ringStyle=view.style;
    mode='together';selected='overall';groupSize=1;
    for(const b of screen.querySelectorAll('.home-ring-style [data-style]'))b.setAttribute('aria-pressed',String(b.dataset.style===ringStyle));
    controls();
   }
   homePreview.background=next;
  },
  foxStop(day){return unlocks.day===day?(unlocks.fox===3&&!unlocks.foxQuarters?4:unlocks.fox||0):0},motion(value){unlocks.quiet=value;persistUnlocks()},stylePicker,forestImage,sample,begin(){ringStyle=state.homeRingStyle;draft=cleanHomeAppearance(state.homeAppearance);baseline=JSON.stringify(draft);mode='together';selected='overall';groupSize=1},cancel(){stop();draft=null},stage(){if(draft&&ringStyle)state.homeRingStyle=ringStyle;if(draft&&(state.homeSpaces||state.homeBackground?.photoId||homePreview.views.personal.background.photoId||JSON.stringify(draft)!==baseline))state.homeAppearance=cleanHomeAppearance(draft)},paint,decorate};
 // Section order wrapper has already rendered before this module is defined.
 if(tab==='home'&&state.profile)paint();
 window.addEventListener('resize',()=>{stop(true);paint()});window.addEventListener('load',paint);
 document.addEventListener('click',event=>{
  const b=event.target.closest?.('[data-ring-mode]');if(b&&draft){mode=b.dataset.ringMode;controls();paint();return}
  if(event.target.closest?.('[data-ring-reset]')&&draft){draft.rings=cleanHomeAppearance(null).rings;if(!homePhoto().photoId)delete draft.ringArea;groupSize=1;controls();paint();return}
  if(event.target.closest?.('[data-home-sync]')){
   const dialog=document.createElement('dialog');dialog.className='home-sync-dialog';dialog.setAttribute('aria-label','Tracker sync');dialog.innerHTML='<h2>Tracker sync</h2>'+homeTrackerStatus()+'<p data-home-sync-result role="status"></p><button type="button" data-home-refresh>Refresh now</button><button type="button" data-home-sync-close>Done</button>';const opener=event.target.closest?.('button');let refreshed=false;document.body.append(dialog);dialog.querySelector('[data-home-sync-close]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{dialog.remove();if(refreshed&&tab==='home'){const y=scrollY;home();scrollTo(0,y);screen.querySelector('[data-home-sync]')?.focus({preventScroll:true})}else opener?.focus({preventScroll:true})});dialog.querySelector('[data-home-refresh]').onclick=async()=>{const button=dialog.querySelector('[data-home-refresh]');button.disabled=true;button.textContent='Refreshing…';try{const ok=await refreshConnectedData('tracker');refreshed=refreshed||ok;dialog.querySelector('.home-tracker-note').outerHTML=homeTrackerStatus();dialog.querySelector('[data-home-sync-result]').textContent=ok?'Updated. See sync time above.':nativeHealthLastMessage||'Could not refresh. Try again.'}catch{dialog.querySelector('[data-home-sync-result]').textContent='Could not refresh. Try again.'}finally{button.disabled=false;button.textContent='Refresh now'}};dialog.showModal();return;
  }
  if(draft&&event.target.closest?.('.ring-canvas .habit-item')){event.preventDefault();event.stopImmediatePropagation();selected=event.target.closest?.('[data-ring-id]').dataset.ringId;screen.querySelector('[data-ring-controls]').open=true;controls();paint()}
 },true);
 document.addEventListener('input',event=>{
  if(!draft)return;const e=event.target;
  if(e.matches('[data-ring-size]')){startCustomLayout();const size=Number(e.value);if(mode==='together'){const ratio=size/groupSize;for(const r of Object.values(draft.rings)){r.size=Math.min(1.4,Math.max(.8,r.size*ratio));r.x=50+(r.x-50)*ratio;r.y=60+(r.y-60)*ratio}groupSize=size}else draft.rings[selected].size=size;controls();paint()}
  if(e.matches('[data-home-dim]')){draft.dim=Number(e.value);controls();paint()}
  if(e.matches('[data-home-details]')){draft.details=e.checked;paint()}
  if(e.matches('[data-home-greeting]')){draft.greeting=e.checked;paint()}
 });
 document.addEventListener('pointerdown',event=>{
  const node=event.target.closest?.('.ring-editing [data-ring-id]');if(!draft||!node||event.button!==0)return;
  event.preventDefault();startCustomLayout();selected=node.dataset.ringId;controls();paint();node.focus({preventScroll:true});node.setPointerCapture(event.pointerId);drag={pointer:event.pointerId,x:event.clientX,y:event.clientY,before:cleanHomeAppearance(draft),ids:mode==='together'?keys:[selected]};
 });
 document.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.pointer)return;event.preventDefault();translate(drag.ids,event.clientX-drag.x,event.clientY-drag.y,drag.before)},{passive:false});
 document.addEventListener('pointerup',()=>stop());document.addEventListener('pointercancel',()=>stop(true));window.addEventListener('blur',()=>stop(true));
 document.addEventListener('keydown',event=>{if(!draft||!event.target.closest?.('.ring-editing [data-ring-id]')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();event.stopImmediatePropagation();startCustomLayout();selected=event.target.closest?.('[data-ring-id]').dataset.ringId;translate(mode==='together'?keys:[selected],event.key==='ArrowLeft'?-4:event.key==='ArrowRight'?4:0,event.key==='ArrowUp'?-4:event.key==='ArrowDown'?4:0,cleanHomeAppearance(draft));controls()},true);
})();

// Reuse the dialog, focus management, and all existing Home entry points.
(function installMethodGuide(){
 const dialog=document.getElementById('ezpz-method');
 if(!dialog)return;
 const rows=[
  ['eat','Eat','#ffd638','Log meals to see how much energy and protein you’re getting to fuel training and support recovery.'],
  ['sleep','Sleep','#55ddff','Track your sleep to see how rested you feel and how you train after shorter nights.'],
  ['train','Progress','#41efad','Record sets, reps and weights to see when you’re getting stronger and when progress slows.'],
  ['zone','Zone','#df9bff','Check in with your mood and stress to spot what helps you stick to your routine.']
 ];
 const guide=document.createElement('section');
 guide.className='method-guide';
 guide.innerHTML=`
  <div class="method-waterfall"></div>
  <img class="method-mark" src="./brand/ezpz-wordmark-clean.png" alt="EZPZ">
  <h2>The work is yours.<br><span>The simplicity is ours.</span></h2>
  <p>Your training, nutrition, sleep and mental well-being influence each other. Tracking them together helps you understand what drives your progress.</p>
  <h3>Why track all four?</h3>
  <ul>${rows.map(([id,name,color,copy])=>`<li><img src="${pillarLetterAsset(id)}" alt=""><div><h4 style="--ink:${color}">${name}</h4><p>${copy}</p></div></li>`).join('')}</ul>
  <div class="method-river"></div>
  <h3>See the pattern</h3>
  <p>Had a tough workout? Look back at your meals, sleep and stress before changing your plan.</p>`;
 const done=dialog.querySelector('.method-done');
 done.textContent='Got it';
 dialog.replaceChildren(dialog.querySelector('.method-head'),guide,done);
})();
