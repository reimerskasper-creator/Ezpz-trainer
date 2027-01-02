/* Food flow presentation only: drafts, nutrition calculations and explicit saves remain owned by the existing handlers. */
(()=>{
 let baseline=Math.max(innerHeight,window.visualViewport?.height||0),width=innerWidth,frame=0,dock=null;
 const dockObserver=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}
 function update(){
  const root=document.getElementById('food-flow'),active=document.body.dataset.view==='custom-food'&&!!root;
  if(!active){document.body.classList.remove('food-keyboard');document.body.style.removeProperty('--food-keyboard-inset');dockObserver?.disconnect();dock=null;return}
  const vv=window.visualViewport,height=vv?.height||innerHeight;
  if(Math.abs(innerWidth-width)>100){width=innerWidth;baseline=innerHeight}
  baseline=Math.max(baseline,innerHeight,height);
  const editable=document.activeElement?.matches('input:not([type=hidden]),textarea,[contenteditable=true]');
  const keyboard=baseline-height>140&&(editable||document.body.classList.contains('food-keyboard'));
  document.body.classList.toggle('food-keyboard',keyboard);
  const inset=keyboard?Math.max(0,innerHeight-height-(vv?.offsetTop||0)):0;
  document.body.style.setProperty('--food-keyboard-inset',inset+'px');
  const nav=document.querySelector('.nav'),navHeight=keyboard?0:nav?.getBoundingClientRect().height||86;
  root.style.setProperty('--food-nav-height',navHeight+'px');
  const next=root.dataset.mode==='find'?root.querySelector('.food-meal-tray'):root.dataset.mode==='amount'?root.querySelector('.food-amount-actions'):null;
  if(dock!==next){dockObserver?.disconnect();dock=next;if(dock)dockObserver?.observe(dock)}
  root.style.setProperty('--food-dock-height',(dock?.getBoundingClientRect().height||0)+'px');
 }
 const screen=document.getElementById('screen');if(screen)new MutationObserver(schedule).observe(screen,{childList:true,subtree:true,attributes:true,attributeFilter:['data-mode']});
 window.visualViewport?.addEventListener('resize',schedule);window.visualViewport?.addEventListener('scroll',schedule);
 window.addEventListener('resize',schedule);document.addEventListener('focusin',schedule);document.addEventListener('focusout',schedule);
 schedule();
})();

// Estimated macro energy shares, not a replacement for labelled calories or daily targets.
function foodMacroShares(protein,carbs,fat){
 const energy=[carbs*4,protein*4,fat*9];
 if(energy.some(v=>!Number.isFinite(v)||v<0))return null;
 const total=energy.reduce((a,b)=>a+b,0);if(!total)return null;
 const exact=energy.map(v=>v/total*100),percent=exact.map(Math.floor);
 const order=exact.map((v,i)=>({i,remainder:v-percent[i]})).sort((a,b)=>b.remainder-a.remainder||a.i-b.i);
 const left=100-percent.reduce((a,b)=>a+b,0);for(let n=0;n<left;n++)percent[order[n].i]++;
 return {shares:energy.map(v=>v/total),percent};
}
function foodMacroRing(totals,showLabel=true){
 const result=foodMacroShares(...totals.slice(1));if(!result)return;
 const labels=['Carbs','Protein','Fat'],colors=['#f4ce63','#63edba','#80caff'];
 const segmented=result.shares.filter(Boolean).length>1;
 let offset=0;
 const circles=result.shares.map((share,i)=>{
  if(!share)return '';
  const length=share*100,gap=segmented?Math.min(.7,length*.4):0,start=offset+gap/2;
  offset+=length;
  return '<circle cx="50" cy="50" r="42" pathLength="100" fill="none" stroke="'+colors[i]+'" stroke-width="9" stroke-dasharray="'+(length-gap)+' '+(100-length+gap)+'" stroke-dashoffset="'+(-start)+'" transform="rotate(-90 50 50)"/>';
 }).join('');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('class','food-macro-ring');svg.setAttribute('role','img');svg.setAttribute('aria-label','Estimated macro energy split: '+labels.map((label,i)=>label+' '+result.percent[i]+'%').join(', '));svg.innerHTML=circles+(showLabel?'<text x="50" y="47" text-anchor="middle">Macro<tspan x="50" dy="13">split</tspan></text>':'');
 return {svg,percent:result.percent};
}
(()=>{
 const preview=previewIngredientAmount;
 previewIngredientAmount=function(){
  preview();const panel=document.getElementById('ingredient-amount-preview'),input=document.getElementById('ingredient-amount');
  if(!panel||!input||!ingredientSelected)return;panel.classList.remove('has-macro-ring');
  const totals=ingredientTotals([{food:ingredientSelected,grams:input.valueAsNumber}]);if(!totals)return;
  const ring=foodMacroRing(totals);if(!ring)return;
  const {svg,percent:shares}=ring;
  panel.append(svg);panel.classList.add('has-macro-ring');
  panel.querySelectorAll(':scope>div>span').forEach((tile,i)=>{const percent=document.createElement('small');percent.className='food-macro-percent';percent.textContent=shares[i]+'%';tile.append(percent)});
 };
})();

// Use the product name only. Uncertain matches offer a photo upload.
function scannedFoodIllustration(name) {
 const product = name.split(' · ')[0].trim().toLowerCase();
 const illustrations = [
  ['pizza', /^(?:classic crust )?pepperoni pizza$/],
  ['yogurt', /^(?:plain greek yogurt|greek yogurt[, -]+plain)$/],
  ['penne', /^(?:(?:dry|uncooked) )?penne(?: pasta)?$/],
  ['water', /^(?:(?:plain|unflavored) )?(?:sparkling|carbonated) (?:mineral )?water$/],
  ['apple', /^(?:fresh )?(?:red |gala |fuji )?apples?$/],
  ['banana', /^(?:fresh )?bananas?$/],
  ['bread', /^(?:white|whole wheat|wheat|sourdough) bread$/],
  ['eggs', /^(?:(?:large|fresh) )?(?:white |brown )?eggs?$/],
  ['oats', /^(?:plain )?(?:old fashioned |rolled )oats$/],
  ['cheese', /^(?:mild |sharp )?cheddar cheese$/],
  ['nuts', /^(?:unsalted )?mixed nuts$/],
  ['milk', /^(?:whole|skim|2%|1%) milk$/],
  ['orange', /^(?:fresh |navel )?oranges?$/],
 ];
 return illustrations.find(([, pattern]) => pattern.test(product))?.[0] || '';
}

(() => {
 const show = showIngredientAmount;
 const preview = previewIngredientAmount;
 const imageRoot = './fitness-app/food-details/';

 showIngredientAmount = function(food) {
  show(food);
  if (food[7] !== 'off' || customMealPlanContext) return;

  const panel = document.getElementById('ingredient-amount-panel');
  if (!panel) return;
  const amountCard = panel.querySelector('.food-amount-card');
  const input = panel.querySelector('#ingredient-amount');
  const unit = food[6] === 'ml' ? 'mL' : 'g';

  const split = document.createElement('div');
  split.className = 'scanned-food-split';
  split.dataset.unit = unit;
  const hero = panel.querySelector('.food-detail-hero');
  const identity = hero.querySelector('.food-identity-copy');
  const heading = identity.querySelector('h3');
  const brandSeparator = food[1].lastIndexOf(' · ');
  if (brandSeparator >= 0) {
   const brand = document.createElement('p');
   brand.className = 'scanned-food-brand';
   brand.textContent = food[1].slice(brandSeparator + 3);
   heading.textContent = food[1].slice(0, brandSeparator);
   heading.after(brand);
  }
  const actions = document.createElement('div');
  actions.className = 'scanned-food-actions';
  actions.append(...hero.querySelectorAll('[data-favorite-ingredient],[data-cookbook-ingredient]'));
  identity.append(actions);

  const reference = document.createElement('p');
  reference.textContent = 'Per 100 ' + unit + ' · ' + food[2] + ' kcal · Protein ' + food[3] +
   ' g · Carbs ' + food[4] + ' g · Fat ' + food[5] + ' g';
  identity.querySelector('summary').after(reference);

  const barcode = scannedFoodBarcode(food);
  const illustration = scannedFoodIllustration(food[1]);
  if (barcode) {
   const controls = document.createElement('div');
   controls.className = 'personal-photo-controls scanned-photo-controls';
   controls.dataset.photoKind = 'scanned-food';
   controls.dataset.photoItem = barcode;
   controls.innerHTML = '<button type="button" class="scanned-photo-tile" aria-haspopup="dialog">' +
    '<img class="scanned-food-art" alt="" hidden>' +
    '<span class="scanned-photo-prompt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3"/></svg><span>Add photo</span></span></button>' +
    '<dialog class="personal-photo-dialog scanned-photo-menu" aria-label="Food photo"><h2>Food photo</h2>' +
    '<div class="personal-photo-actions"><button type="button" data-photo-source="camera">Take photo</button>' +
    '<button type="button" data-photo-source="gallery">Choose from Photos</button>' +
    '<button type="button" data-remove-personal-photo>Remove food photo</button>' +
    '<button type="button" data-photo-source="cancel">Cancel</button></div></dialog>' +
    '<input type="file" hidden accept="image/*" capture="environment" aria-label="Take food photo" data-personal-photo-input>' +
    '<input type="file" hidden accept="image/jpeg,image/png,image/webp,image/heic,image/heif" aria-label="Choose food photo" data-personal-photo-input>' +
    '<p class="personal-photo-status" role="status"></p>';
   const tile=controls.querySelector('.scanned-photo-tile'),menu=controls.querySelector('dialog'),art=controls.querySelector('img');
   const refresh=()=>{
    const photo=personalPhoto(scannedFoodPhoto(food)),url=photo||(illustration?imageRoot+illustration+'.webp':'');
    if(url)art.src=url;else art.removeAttribute('src');
    art.hidden=!url;
    tile.querySelector('.scanned-photo-prompt').hidden=Boolean(url);
    tile.setAttribute('aria-label',photo?'Change food photo':'Add food photo');
    menu.querySelector('[data-remove-personal-photo]').hidden=!photo;
   };
   tile.onclick=()=>menu.showModal();
   menu.addEventListener('click',event=>{
    const source=event.target.closest('[data-photo-source]')?.dataset.photoSource;
    if(!source)return;
    menu.close();
    if(source!=='cancel')controls.querySelector(source==='camera'?'input[capture]':'input:not([capture])').click();
   });
   controls.addEventListener('scanned-photo-saved',()=>{if(menu.open)menu.close();refresh()});
   refresh();
   hero.prepend(controls);
  }

  amountCard.before(split);
  split.append(amountCard);
  const field = document.createElement('div');
  field.className = 'scanned-amount-field';
  field.innerHTML = '<span class="scanned-amount-unit" aria-hidden="true">' + unit + '</span>';
  input.before(field);
  field.append(input);
  input.setAttribute('aria-label', 'Amount in ' + (unit === 'mL' ? 'milliliters' : 'grams'));
  amountCard.querySelector('label').textContent = 'Amount';
  const nutrition=panel.querySelector('#ingredient-amount-preview');
  nutrition.classList.replace('food-macro-preview','scanned-nutrition-preview');
  split.after(nutrition);
  window.scrollTo(0,0);
  previewIngredientAmount();
 };

 previewIngredientAmount = function() {
  const split = document.querySelector('.scanned-food-split');
  if (!split || !ingredientSelected) return preview();
  const input = split.querySelector('#ingredient-amount');
  const output = document.getElementById('ingredient-amount-preview');
  const amount = input.valueAsNumber;
  const portion = input.validity.valid ? ingredientTotals([{food: ingredientSelected, grams: amount}]) : null;
  const totals = portion || [0, 0, 0, 0];
  split.closest('#ingredient-amount-panel').querySelectorAll('[data-ingredient-quick-log],[data-ingredient-confirm]')
   .forEach(button => { button.disabled = !portion; });
  const unit = split.dataset.unit;
  output.innerHTML = '<small class="food-nutrition-basis">' + 'For this amount' +
   '</small><div class="scanned-nutrition-body"><div class="scanned-energy"><span><strong>' + totals[0] + '</strong> <small>kcal</small></span></div><div class="scanned-nutrients">' +
   [['Protein', 1, 'protein'], ['Carbs', 2, 'carbs'], ['Fat', 3, 'fat']].map(([label, index, icon]) =>
    '<span class="scanned-macro-' + icon + '">' + foodNutrientIcon(icon) + label + '<b>' + totals[index] + ' g</b></span>'
   ).join('') + '</div></div>';
  const ring=foodMacroRing(totals,false);
  const energy = output.querySelector('.scanned-energy');
  if (ring) energy.prepend(ring.svg);
  else energy.insertAdjacentHTML('afterbegin', '<svg class="food-macro-ring empty-macro-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="9"/></svg>');
  const error = document.getElementById('ingredient-amount-error');
  error.textContent = (input.value || input.validity.badInput) && !portion ? 'Enter an amount from 0.1 to 10,000 ' + unit + '.' : '';
 };
})();

// Project the complete draft meal using the same portions and diary date as the logger.
function renderFoodDayProjection(){
 const panel=document.getElementById('ingredient-amount-panel');
 const input=panel?.querySelector('#ingredient-amount');
 const card=panel?.querySelector('.food-day-projection');
 if(!card||!input||!ingredientSelected)return;

 const valid=input.validity.valid&&input.valueAsNumber>=.1;
 const draft=valid?ingredientTotals([...ingredientRows,{food:ingredientSelected,grams:input.valueAsNumber}]):
  (panel.querySelector('.scanned-food-split')?null:ingredientTotals(ingredientRows)||[0,0,0,0]);
 const date=diaryDay();
 card.hidden=!draft||Boolean(customMealPlanContext);
 if(card.hidden)return;

 const summary=foodSummary(date),goals=target(date);
 const rows=[
  ['Calories',0,'calories','kcal'],['Protein',1,'protein','g'],
  ['Carbs',2,'carbs','g'],['Fat',3,'fat','g']
 ];
 const format=new Intl.NumberFormat(undefined,{maximumFractionDigits:1});
 card.querySelector('h4').textContent=date===foodDate()?'Today after adding':'After adding · '+date;
 card.querySelector('.food-day-rows').innerHTML=rows.map(([label,index,key,unit])=>{
  const logged=summary.entries.reduce((sum,entry)=>{
   const amount=entry.macros?.[index];
   return Number.isFinite(amount)?sum+amount:sum;
  },0);
  const goal=goals[key],projected=logged+draft[index];
  const before=goal>0?Math.min(100,logged/goal*100):0;
  const added=goal>0?Math.min(100-before,draft[index]/goal*100):0;
  return '<div class="food-day-row food-day-'+key+'"><span>'+label+'</span>'+
   '<div class="food-day-track" aria-hidden="true"><span style="width:'+before+'%"></span>'+
   '<span style="width:'+added+'%"></span></div><span class="food-day-value"><b>'+
   (summary.missing[index]?'≥':'')+format.format(projected)+'</b>'+
   (goal>0?' / '+format.format(goal):'')+' '+unit+'</span></div>';
 }).join('');
}

(()=>{
 const show=showIngredientAmount,preview=previewIngredientAmount;
 showIngredientAmount=function(food){
  show(food);
  const actions=document.querySelector('#ingredient-amount-panel .food-amount-actions');
  if(actions&&!customMealPlanContext&&food[7]!=='off'){
   const panel=actions.closest('#ingredient-amount-panel');
   const hero=panel.querySelector('.food-detail-hero'),buttons=document.createElement('div');
   buttons.className='recipe-list-actions';
   const source=hero.querySelector('.food-source-info summary');
   source.textContent=source.textContent.replace(/^ⓘ\s*/,'');
   const add=actions.querySelector('[data-ingredient-confirm]');
   if(add)add.textContent=add.textContent.replace('＋','+');
   buttons.append(...hero.querySelectorAll('[data-favorite-ingredient],[data-cookbook-ingredient]'));
   hero.append(buttons);
   panel.querySelector('#ingredient-amount-label').textContent='Amount';
   const banner=document.querySelector('#food-amount-view .food-flow-heading');
   if(banner){
    banner.querySelector('img')?.remove();
    const art=document.createElement('img');art.alt='';art.src=ingredientArt186(food);banner.append(art);
   }
   previewIngredientAmount();
  }
  actions?.insertAdjacentHTML('beforebegin','<section class="food-glass food-day-projection" aria-labelledby="food-day-title" hidden><h4 id="food-day-title">Today after adding</h4><div class="food-day-rows" aria-live="polite"></div></section>');
  if(actions&&!customMealPlanContext)detailKitchen200(actions.closest('#ingredient-amount-panel'),food,actions);
  renderFoodDayProjection();
 };
 previewIngredientAmount=function(){
  preview();
  const panel=document.getElementById('ingredient-amount-panel');
  const input=panel?.querySelector('#ingredient-amount');
  if(input&&!customMealPlanContext&&ingredientSelected?.[7]!=='off'){
   const valid=input.checkValidity()&&input.valueAsNumber>=.1;
   panel.querySelectorAll('[data-ingredient-quick-log],[data-ingredient-confirm]').forEach(b=>b.disabled=!valid);
   const out=panel.querySelector('#ingredient-amount-preview');
   if(!valid){
    out.innerHTML='<small class="food-nutrition-basis">Nutrition for 0 g</small><strong>0 kcal</strong><div>'+
     ['Carbs','Protein','Fat'].map(label=>'<span>'+foodNutrientIcon(label.toLowerCase())+label+'<b>0 g</b><small class="food-macro-percent">0%</small></span>').join('')+
     '</div><small class="hint186">Enter an amount to preview nutrition.</small>';
    if(input.value||input.validity.badInput)panel.querySelector('#ingredient-amount-error').textContent='Enter 0.1 to 10,000 g.';
   }
   if(!out.querySelector('.food-macro-ring')){
    out.classList.add('has-macro-ring');
    out.insertAdjacentHTML('beforeend','<svg class="food-macro-ring empty-macro-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="#81998e" stroke-opacity=".5" stroke-width="9"/><text x="50" y="47" text-anchor="middle">Macro<tspan x="50" dy="13">split</tspan></text></svg>');
   }
  }
  renderFoodDayProjection();
 };
})();

function openHomemadeRecipe(food,back,draft=false){
 screen.innerHTML='<button type="button" class="back-link">'+(draft?'← Back to Create meal':'← Back to My Cookbook')+'</button>'+
  '<div class="meal-hero"><img src="'+safe(customFoodImage(food))+'" alt=""></div>'+
  '<section class="card meal-detail homemade-recipe"><h2>'+safe(food.name||'Your meal')+'</h2>'+
  '<div class="nutrition-grid">'+['kcal','Protein','Carbs','Fat'].map((label,i)=>
   '<div><strong data-homemade-macro></strong><small>'+label+'</small></div>').join('')+
  '</div><h3>Ingredients</h3><label for="homemade-servings">Serving size</label><select id="homemade-servings">'+
  [.5,1,1.5,2].map(n=>'<option value="'+n+'" '+(n===1?'selected':'')+'>'+n+(n===1?' serving':' servings')+'</option>').join('')+
  '</select><ul class="ingredient-list"></ul><section class="homemade-instructions"></section>'+
  (draft?'':'<label for="homemade-log-date">Log to date</label><input id="homemade-log-date" type="date" value="'+diaryDay()+'" max="'+foodDate()+'" required><button type="button" class="primary eat-recipe-action" data-log-homemade>Log this meal ✓</button><p role="status" data-homemade-status></p>')+'</section>';
 screen.querySelector('.back-link').onclick=back;
 const servings=screen.querySelector('#homemade-servings'),section=screen.querySelector('.homemade-instructions');
 styleAppChoice(servings);
 function refreshPortion(){
  const scale=Number(servings.value);
  screen.querySelectorAll('[data-homemade-macro]').forEach((el,i)=>{el.textContent=Math.round(food.macros[i]*scale*10)/10+(i?'g':'')});
  screen.querySelector('.ingredient-list').innerHTML=(food.ingredients||[]).map(row=>
   '<li><span>'+safe(row.name)+'</span><strong>'+Math.round(row.amount*scale*100)/100+' '+safe(row.unit)+'</strong></li>').join('');
 }
 servings.onchange=refreshPortion;
 refreshPortion();
 function showInstructions(){
  const steps=food.steps||[],notes=food.notes||'';
  section.innerHTML='<div class="homemade-instructions-heading"><h3>Instructions</h3><button type="button" class="eat-recipe-action">'+(steps.length||notes?'Edit':'Add')+'</button></div>'+
   (steps.length?'<ol class="recipe-steps">'+steps.map(step=>'<li>'+safe(step)+'</li>').join('')+'</ol>':'')+
   (notes?'<h3>Notes</h3><p class="homemade-note">'+safe(notes)+'</p>':'');
  section.querySelector('button').onclick=editInstructions;
 }
 function editInstructions(){
  section.innerHTML='<h3>Instructions</h3><form><ol class="recipe-steps"></ol><button type="button" data-add-step>＋ Add step</button>'+
   '<label for="homemade-notes">Notes (optional)</label><textarea id="homemade-notes" name="notes" maxlength="3000">'+safe(food.notes||'')+'</textarea>'+
   '<div class="homemade-edit-actions"><button type="button" data-cancel-steps>Cancel</button><button type="submit" class="eat-recipe-action">Save instructions</button></div><p role="status"></p></form>';
  const form=section.querySelector('form'),list=form.querySelector('ol'),add=form.querySelector('[data-add-step]');
  function appendStep(text=''){
   const item=document.createElement('li');
   const input=document.createElement('textarea');
   input.name='step';input.maxLength=1000;input.value=text;
   input.setAttribute('aria-label','Step '+(list.children.length+1));
   item.append(input);list.append(item);
   add.disabled=list.children.length>=50;
   return input;
  }
  (food.steps?.length?food.steps:['']).forEach(appendStep);
  add.onclick=()=>appendStep().focus();
  form.querySelector('[data-cancel-steps]').onclick=()=>draft?back():showInstructions();
  form.onsubmit=event=>{
   event.preventDefault();
   const data=new FormData(form),steps=data.getAll('step').map(step=>step.trim()).filter(Boolean),notes=data.get('notes').trim();
   if(draft){mealRecipeDraft={steps,notes};back();return}
   const items=cleanCustomFoods(state.customFoods);
   if(!items.some(row=>row.id===food.id)||!updateCollection('customFoods',items.map(row=>row.id===food.id?{...row,steps,notes}:row))){
    form.querySelector('[role="status"]').textContent='Could not save instructions. Try again.';
    return;
   }
   Object.assign(food,{steps,notes});
   showInstructions();
   section.querySelector('button').focus({preventScroll:true});
  };
 }
 if(draft){editInstructions();section.scrollIntoView({block:'start'});return}
 showInstructions();
 screen.querySelector('[data-log-homemade]').onclick=()=>{
  const date=screen.querySelector('#homemade-log-date'),status=screen.querySelector('[data-homemade-status]');
  if(!date.reportValidity())return;
  status.textContent=logCustomFood(food,Number(servings.value),false,date.value)?'Meal logged.':'Could not log this meal. Try again.';
 };
 window.scrollTo(0,0);
}

function decorateMealReview(form,status,rows){
 const review=form.parentElement,add=review.querySelector(':scope>[data-food-find]');
 const photos=form.querySelector('.personal-photo-controls');
 const photoActions=photos.querySelector('.personal-photo-actions');
 const icons=[
  ['Choose photo','<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 17 5-5 4 4 3-3 4 4"/><circle cx="15" cy="9" r="1"/>'],
  ['Take photo','<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>'],
  ['Use default photo','<path d="M4 10a8 8 0 1 1 1 7M4 5v5h5"/>']
 ];
 [...photoActions.children].forEach((control,i)=>{
  const [label,shape]=icons[i],input=control.querySelector('input');
  control.title=label;
  (input||control).setAttribute('aria-label',label);
  control.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+shape+'</svg>';
  if(input)control.append(input);
 });
 photos.querySelector('strong').innerHTML='Meal photo <small>Optional</small>';
 form.insertAdjacentHTML('afterbegin','<section class="food-review-summary food-glass"><div class="food-review-top"><div><small data-review-caption></small><strong class="food-review-energy"><span data-review-total>—</span> <small>kcal</small></strong></div></div><div class="food-review-macros">'+['Protein','Carbs','Fat'].map(name=>'<div>'+name+'<strong><span data-review-total>—</span> g</strong></div>').join('')+'</div></section><section class="food-review-items food-glass"><div class="food-review-items-heading"><h3>Foods</h3></div></section>');
 form.querySelector('.food-review-top').append(photos);
 const items=form.querySelector('.food-review-items');
 items.append(rows,status,add);
 const name=form.elements.namedItem('name');
 const nameCard=document.createElement('div');
 nameCard.className='food-review-name food-glass';
 const nameLabel=form.querySelector('label[for="custom-food-name"]');
 nameCard.append(nameLabel,name);
 nameLabel.textContent='Meal name';
 form.prepend(nameCard);
 nameCard.append(photos);
 const ghost=document.createElement('aside');
 ghost.className='meal-builder-ghost';
 ghost.innerHTML='<img src="./brand/eat-chef-companion.webp" alt=""><p aria-live="polite"></p>';
 items.after(ghost);
 const advanced=document.createElement('details');
 advanced.className='food-review-advanced';
 advanced.innerHTML='<summary>Nutrition overrides</summary>';
 ghost.after(advanced);
 for(const selector of ['.custom-food-macro-fields','.custom-food-calorie-total','.custom-food-calorie-option','.custom-food-photo-choice'])advanced.append(form.querySelector(selector));
 items.insertAdjacentHTML('beforebegin','<button type="button" class="meal-builder-add primary" data-food-find>＋ Add ingredients</button>');
 advanced.insertAdjacentHTML('beforeend','<button type="button" data-review-manual-meal>Review meal</button>');
 for(const note of form.querySelectorAll(':scope > p.note')){
  if(note.textContent.startsWith('Logging to')||note.textContent.startsWith('Enter the nutrition'))note.hidden=true;
 }
 const primary=form.querySelector('.custom-food-submit');
 if(mealBuilderActive&&mealBuilderDestination==='cookbook'){
  const instructions=document.createElement('button');
  instructions.type='button';
  instructions.textContent=mealRecipeDraft.steps?.length||mealRecipeDraft.notes?'Edit instructions':'Add instructions';
  instructions.className='eat-recipe-action';
  instructions.onclick=()=>{
   const fields=collectMealFields();
   const food={...fields,macros:['calories','protein','carbs','fat'].map(key=>Number(fields[key])||0),ingredients:mealBuilderIngredients(),...mealRecipeDraft};
   const previous=[...screen.childNodes],scroll=window.scrollY;
   const back=()=>{screen.replaceChildren(...previous);window.scrollTo(0,scroll);instructions.textContent=mealRecipeDraft.steps?.length||mealRecipeDraft.notes?'Edit instructions':'Add instructions';instructions.focus({preventScroll:true});};
   openHomemadeRecipe(food,back,true);
  };
  primary.before(instructions);
  primary.textContent='Save to My Cookbook';
  primary.setAttribute('data-save-custom-only','');
  form.querySelector('.custom-food-remember').hidden=true;
 }else{
  primary.textContent='Log meal ✓';
  if(mealBuilderActive&&!mealPlacement&&!planMealReturn&&!customMealPlanContext){
   const saveMeal=document.createElement('button');
   saveMeal.type='submit';saveMeal.className='book209';
   saveMeal.textContent='Save to My Cookbook';
   saveMeal.dataset.book209='';
   primary.after(saveMeal);
   form.querySelector('.custom-food-remember').hidden=true;
  }
 }
 const photoLabels=['Upload photo','Take photo'];
 [...photoActions.children].slice(0,2).forEach((control,i)=>control.insertAdjacentHTML('beforeend','<span>'+photoLabels[i]+'</span>'));
 form.addEventListener('change',refreshMealBuilderGhost);
 reviewKitchen199(form,photos,rows);
}

/* The Eat hub arranges the existing diary, recipe browser and food flows. */
// Both the forest chef and Eat use the same diary and selected day.
function kitchenTitle(){
 return state.sleepSpace?.ghost===false?'Food diary':(window.EzpzEntry?.ghostName?.()||state.companionName||'Kaspy')+'’s Kitchen';
}
// Read only the same source-filtered entries and dated goals used by the diary.
function chefWeek201(today){
 const entries=effectiveNutritionEntries();
 return Array.from({length:7},(_,i)=>{
  const day=datePlus(today,-1-i),goals=target(day);
  const rows=entries.filter(e=>e.date===day);
  const {totals,missing}=summarizeFoodRows(rows,rows);
  const valid=rows.every(e=>Array.isArray(e.macros)&&e.macros.length===4&&e.macros.every(Number.isFinite));
  if(!valid||missing.some(Boolean)||!(goals.calories>0&&goals.protein>0)||
     totals[0]<.75*goals.calories||!(rows.length>=3||rows.some(e=>e.importedNutrition)))return null;
  return {kcal:totals[0],goal:goals.calories,protein:totals[1]/goals.protein};
 });
}
function chefWeekNote201(week){
 if(week.length!==7||!week.every(Boolean))return '';
 const over=week.filter(d=>d.kcal>d.goal).length;
 const ratio=week.reduce((a,d)=>a+d.kcal,0)/week.reduce((a,d)=>a+d.goal,0);
 if(Math.abs(ratio-1)<=.05)return 'Your previous 7 days averaged within 5% of your calorie target.';
 if(over>=4&&ratio>1.05)return 'Above target on '+over+' of the previous 7 days. Want to review your targets?';
 return '';
}
function chefAdvice201(s,g,week,menu){
 const line=text=>({text});
 const [k,p,c,f]=s.totals;
 const left=Math.round(g.calories-k);
 if(!s.entries.length)return line('What’s on the menu?');
 const status=eatStatus(s.totals,g,s.missing);
 if(status.complete)return line('All targets in range. Nice work, chef!');
 if(status.items.some(x=>x&&!x.known))return line('Some totals are missing. Let’s check the diary.');
 if(k>g.calories*1.15)return line('Unexpected total? Check portions and repeats.');
 // Keep the macro-specific coaching when calories are also above range.
 const excess=status.items.slice(1).map((x,i)=>x?.over?(x.value-x.high)*[4,4,9][i]:0);
 const largest=excess.indexOf(Math.max(...excess));
 if(excess[largest]>0)return line(['Protein','Carbs','Fat'][largest]+' above range. No need to compensate.');
 if(status.items[0].met)
  return line(macroHint({food:s,goals:g},[status.score]).line);
 const gaps=status.items.slice(1).map(x=>x?x.low-x.value:0);
 const names=['protein','carbs','fat'];
 if(p>=g.protein&&week[0]?.protein>=1&&week[1]?.protein>=1)
  return line('Protein goal met 3 days in a row!');
 if(left===0||gaps.every(n=>n<=0))return line(left===0?'Right on your calorie target, chef!':'All three macro goals met. Nice work!');
 const short=week.length>=3&&week.slice(0,3).every(d=>d&&d.protein<.9);
 const goals=[g.protein,g.carbs,g.fat];
 const idx=[0,1,2].filter(i=>gaps[i]>0).sort((a,b)=>gaps[b]/goals[b]-gaps[a]/goals[a])[0];
 const i=gaps[0]>0&&(short||gaps[0]>=.1*g.protein)?0:idx;
 const gap=Math.round(gaps[i]),name=names[i];
 if(left<=100||gap<=0)return line('Within '+left+' kcal of your goal, chef!');
 // Avoid trading one large gap for another. Rank extra grams by their energy contribution.
 const overshoot=n=>gaps.reduce((total,room,j)=>total+Math.max(0,n[j+1]-Math.max(0,room))*[4,4,9][j],0);
 const ideas=menu().filter(({n})=>n.every(v=>Number.isFinite(v)&&v>=0)&&n[0]>0&&n[0]<=left&&
  n[i+1]>=Math.min(gap,[15,25,7][i])&&n[i+1]<=gap*1.25)
  .sort((a,b)=>overshoot(a.n)-overshoot(b.n)||Math.abs(a.n[i+1]-gap)-Math.abs(b.n[i+1]-gap)||Number(b.favorite)-Number(a.favorite)||a.n[0]-b.n[0]).slice(0,3);
 const lead=i===0&&short?'Low protein lately.':gap+' g more to reach your '+name+' range.';
 if(ideas.length)return {text:lead+' See '+ideas.length+' recipe'+(ideas.length===1?'':'s')+' →',ideas,name};
 if(short&&i===0)return line('Protein’s been low. Try eggs at breakfast?');
 if(gap*[4,4,9][i]>left)return line(left+' kcal left. No need to hit every gram.');
 return line(lead+' '+['Maybe Greek yogurt?','Rice or fruit?','Avocado or nuts?'][i]);
}
function chefMenu201(){
 const favorites=new Set(cleanFavouriteRecipes(state.favouriteRecipes));
 return recipes.map((r,index)=>({index,n:nutrition(r.ingredients),favorite:favorites.has(index)}));
}

function mountKitchen(diary,day,plan,slots,summary,advice,showIdeas){
 const page=diary.closest('.eat-destination-diary');
 const enabled=state.sleepSpace?.ghost!==false;
 const count=summary.diaryEntries.length;
 const header=page.querySelector('.eat-destination-header');
 const logList=diary.querySelector('.food-log-list,.food-log-empty');
 const heading=diary.querySelector('.eat-diary-heading');
 const logged=slot=>foodEntries().some(e=>e.date===day&&e.plannedMealKey===homeMealKey(day,slot,plan[slot]));
 const clock=new Date(),minutes=clock.getHours()*60+clock.getMinutes();
 page.classList.add('kitchen187');
 if(enabled){
  page.classList.add('forest187');
  page.dataset.light=minutes<300||minutes>=1200?'night':minutes<480?'morning':minutes>=960?'evening':'day';
  const scene=document.createElement('div');
  scene.className='hearth187';
  header.before(scene);
  scene.append(header,diary.querySelector('.diary-calendar'));
  diary.before(scene);
  const calendar=document.createElement('button');
  calendar.type='button';calendar.setAttribute('aria-label','Choose diary date');
  calendar.innerHTML=scene.querySelector('.diary-date-display svg').outerHTML;
  calendar.onclick=()=>openAppCalendar(scene.querySelector('#diary-date'));
  header.append(calendar);
  diary.querySelectorAll('.food-macro-grid>div').forEach((tile,i)=>{
   tile.querySelector('span').insertAdjacentHTML('afterbegin',foodNutrientIcon(['protein','carbs','fat'][i]));
   tile.title=tile.innerText;
  });
  const loggedEntries=summary.diaryEntries.filter(entry=>!entry.importedNutrition);
  diary.querySelectorAll('.food-log-entry').forEach((row,i)=>{
   const entry=loggedEntries[i],img=row.querySelector('.food-log-photo img');
   if(img&&entry?.custom&&!entry.photoId&&!entry.customFoodId&&!entry.ingredientPortion&&entry.photoKey==='plate'){
    const art=scannedFoodIllustration(entry.name.replace(/, raw$/i,''));
    if(art){img.src='./fitness-app/food-details/'+art+'.webp';img.alt=entry.name}
   }
   const macros=row.querySelector('.food-log-macros');
   if(macros){
    const detail=document.createElement('details');detail.className='portion188';
    const summaryLine=document.createElement('summary');
    summaryLine.textContent=macros.previousElementSibling.textContent.replace('Custom food · ','');
    macros.previousElementSibling.replaceWith(detail);
    detail.append(summaryLine,macros);
   }
  });
  scene.insertAdjacentHTML('beforeend','<div class="station187"><img class="cook187" src="./fitness-app/forest/eat-cook.webp" alt=""><img class="plate187" src="./fitness-app/forest/eat-complete.webp" alt=""><i></i></div><p class="speech187"></p>');
  if(summary.entries.length&&summary.entries.some(e=>e.id&&String(e.id).startsWith('food-')&&Math.abs(Date.now()-parseInt(String(e.id).replace(/^food-(cf-)?/,'').split('-')[0],36))<3000)){
   scene.classList.add('served187');
  }
 }
 const tabs=document.createElement('div');
 tabs.className='tabs187';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Meals');
 tabs.innerHTML='<button type="button" aria-pressed="true">Logged · '+count+'</button><button type="button" aria-pressed="false">Planned · '+slots.length+'</button>';
 heading.before(tabs);
 heading.querySelector('h3').textContent='Logged foods';
 const planned=document.createElement('section');
 planned.className='plan187';planned.hidden=true;
 planned.innerHTML='<div><strong>From My Plan</strong><button type="button">View plan ↗</button></div>';
 planned.querySelector('button').onclick=()=>openHomeMealDate(day);
 const status=document.createElement('p');status.setAttribute('role','status');
 const select=(isPlan)=>{
  page.classList.toggle('planning187',isPlan);
  tabs.children[0].setAttribute('aria-pressed',String(!isPlan));
  tabs.children[1].setAttribute('aria-pressed',String(isPlan));
  planned.hidden=!isPlan;
  heading.hidden=isPlan;
  if(logList)logList.hidden=isPlan;
  const speech=page.querySelector('.speech187');
  if(!speech)return;
  const click=!isPlan&&advice?.ideas;
  const bubble=document.createElement(click?'button':'p');
  bubble.className='speech187';
  if(click){
   bubble.type='button';
   bubble.onclick=()=>showIdeas(advice);
  }
  bubble.textContent=isPlan?(slots.length?(slots.every(logged)?'Every planned meal is logged!':'Tap a meal to check your portion.'):'Add meals in My Plan to see them here.'):
   advice?.text||(!count?(slots.length?'Your planned meals are ready to review.':'What’s on the menu?'):eatChefInsight(summary,target(day),slots.length,false,false));
  speech.replaceWith(bubble);
 };
 tabs.children[0].onclick=()=>select(false);
 tabs.children[1].onclick=()=>select(true);
 const redraw=(saved=false)=>{
  const y=scrollY;
  refreshDiary();
  const fresh=screen.querySelector('.kitchen187');
  fresh?.querySelector('.tabs187 button:last-child')?.click();
  if(saved&&fresh){
   fresh.querySelector('.plan187 [role=status]').textContent='Meal logged. Daily intake updated.';
   fresh.querySelector('.hearth187')?.classList.add('served187');
  }
  window.scrollTo(0,y);
 };
 for(const slot of slots){
  const ref=plan[slot],recipe=plannedRecipe(ref),scale=planPortion(plan,slot),label=planSlotLabel(slot,plan);
  const kcal=plannedMealNutrition(ref,scale)[0];
  const row=document.createElement('article');
  const photo=recipe.custom?customFoodImage(recipe):recipe.photo||(ref<6?'./meal-images/meal-'+ref+'.jpg':'');
  row.innerHTML='<button type="button" class="dish187"><img alt="" loading="lazy"><span><small>'+safe(label)+'</small><strong>'+safe(recipe.name)+'</strong><span>'+scale+' serving'+(scale===1?'':'s')+' · '+Math.round(kcal)+' kcal</span></span></button><button type="button" class="log187"></button>';
  row.querySelector('img').src=photo&&photo!==customFoodPhoto('plate').src?photo:kitchenArt200(recipe.name);
  row.querySelector('.dish187').onclick=()=>show150(ref,{slot,date:day,scale,kitchen:redraw});
  const button=row.querySelector('.log187');
  button.disabled=logged(slot);
  button.textContent=button.disabled?'✓ Logged':'Log';
  button.setAttribute('aria-label',(button.disabled?'Logged ':'Log ')+label+' · '+recipe.name);
  button.onclick=()=>{
   if(logged(slot))return;
   if(plannedMeals()[day]?.[slot]!==ref){redraw();return}
   if(logHomeMeal(day,slot,day,scale))redraw(true);
   else status.textContent='Could not log this meal. Please try again.';
  };
  planned.append(row);
 }
 status.textContent=slots.length?'Planned meals count once logged.':'No meals planned for this day.';
 planned.append(status);tabs.after(planned);
 select(false);
}

function eatChefInsight(summary, goals, plannedCount, today, hasRecent){
 const notice=today&&calorieAwareness(summary,goals,foodDate());
 if(notice?.level)return notice.seen?'Your diary is up to date.':notice.line;
 if(today&&!summary.entries.length&&state.sleepSpace?.ghost!==false&&new Date().getHours()<12)return 'Good morning! What’s on the menu for breakfast?';
 const mealCount=summary.entries.length;
 const protein=nutritionValue(summary,1);
 if(!today)return mealCount&&protein!=='—'
  ? eatNutritionNumber(summary,1)+' g of protein logged that day.'
  : 'There’s no protein total for this day yet.';
 if(eatScore(summary,goals)===100)return 'All nutrition goals achieved!';
 const gap=EzpzCoach.protein(summary,goals);
 const meal=gap?.left?EzpzCoach.idea(summary,goals):null;
 if(state.sleepSpace?.ghost===false){
  if(!mealCount)return 'No food logged today.';
  if(!gap)return mealCount+' '+(mealCount===1?'entry':'entries')+' logged today.';
  return gap.summary+(meal?(meal.after?' · Recipe idea →':' · One serving could do it!'):'');
 }
 const say=EzpzCoach.say;
 const hint=macroHint({food:summary,goals},[macroCompletion(summary.totals,goals)]);
 if(hint?.near||hint?.incomplete)return hint.line;
 if(!mealCount)return say(plannedCount?'eat.planned':hasRecent?'eat.recent':'eat.empty');
 if(gap&&!gap.left)return hint?.line||say('eat.met');
 if(meal&&!meal.after)return gap.summary+' · '+say('eat.matchFull');
 if(meal)return gap.summary+' · '+say('eat.match');
 const latest=summary.entries.at(-1);
 if(latest?.name&&latest.name.length<=45){
  const today=foodDate(),since=datePlus(today,-13),days=new Set();
  for(const entry of foodEntries()){
   if(entry.name===latest.name&&entry.date>=since&&entry.date<=today)days.add(entry.date);
  }
  if(days.size>=3)return say('eat.repeat',{n:days.size,meal:latest.name});
 }
 if(!gap)return say(mealCount===1?'eat.one':mealCount>=3?'eat.several':'eat.logged',{n:mealCount});
 if(gap.left<=10)return gap.percent+'% of protein goal · '+say('eat.smallGap',{n:gap.left});
 return gap.percent+'% of protein goal · '+say('eat.gap',{n:gap.left});
}

const eatLearnTopics=[
 {
  id:'basics',title:'Get the basics',guides:[
   ['Calories and portions','Calories describe how much energy food provides. On a package, the calorie and nutrient amounts are usually for one labeled serving. If you eat two servings, double those amounts.','FDA nutrition label guide','https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label'],
   ['Protein, carbs and fat','These are the three main energy-providing macronutrients. Foods often contain a mix, so think in meals: beans offer both protein and carbs, while nuts offer protein and fat.','MedlinePlus nutrition overview','https://medlineplus.gov/nutrition.html'],
   ['Fiber','Beans, lentils, whole grains, fruit and vegetables are practical places to find fiber. Check the fiber line on packaged foods when comparing similar products.','MedlinePlus fiber guide','https://medlineplus.gov/dietaryfiber.html']
  ]
 },
 {
  id:'goal',title:'Eat for your goal',guides:[
   ['Support strength training','Resistance training provides the stimulus for strength and muscle gains. Protein helps support that work. Start by noticing which of your regular meals already include a protein source.','Resistance training and protein review','https://pubmed.ncbi.nlm.nih.gov/28698222/'],
   ['Fuel endurance','Fueling depends on how long and hard you train. A brief easy session and a long endurance event call for different approaches to food and hydration. Practice a race-day routine during training.','Sports nutrition position statement','https://pubmed.ncbi.nlm.nih.gov/26920240/'],
   ['Build sustainable weight habits','Start with a specific habit you can repeat, such as planning a few lunches. Food, activity, sleep, and stress can all influence weight over time.','CDC weight habits guide','https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html']
  ]
 },
 {
  id:'styles',title:'Explore eating styles',guides:[
   ['Mediterranean-style eating','This style often builds meals around vegetables, beans, whole grains, nuts and olive oil. Fish and seafood can also be part of it. Try the pattern using foods you enjoy and can find locally.','American Heart Association guide','https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/nutrition-basics/mediterranean-diet'],
   ['Vegetarian eating','Vegetarian meals can draw on beans, lentils, tofu, nuts and seeds, alongside eggs or dairy if included. A varied pattern helps cover nutrients such as iron and vitamin B12.','NHS vegetarian guide','https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegetarian-diet/'],
   ['DASH eating pattern','DASH emphasizes vegetables, fruit, whole grains, beans and other nutrient-rich foods, with attention to sodium. The guide includes sample meals and a shopping list.','NIH DASH eating plan','https://www.nhlbi.nih.gov/health/dash-eating-plan']
  ]
 },
 {
  id:'practical',title:'Make it practical',guides:[
   ['Read a food label','Check the serving size first. Compare products on the same amount of food, then look at the nutrients that matter to you, such as fiber, sodium, or added sugar.','FDA label walkthrough','https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label'],
   ['Shop from a short plan','Pick a few meals, check what you already have, and make a list around ingredients that can work in more than one dish.','USDA shopping and meal planning','https://www.nutrition.gov/topics/shopping-cooking-and-meal-planning/food-shopping-and-meal-planning'],
   ['Prep and store leftovers','Divide large batches into smaller, shallow containers so they cool faster, and refrigerate leftovers promptly. Use the guide for storage and reheating details.','USDA leftovers guide','https://ask.fsis.usda.gov/article/How-do-I-handle-leftovers-safely/']
  ]
 },
 {
  id:'research',title:'What the research says',guides:[
   ['Low fat or low carb?','In DIETFITS, the two groups had similar average weight loss after 12 months. Both groups received guidance on food quality. Individual results varied.','DIETFITS randomized trial','https://jamanetwork.com/journals/jama/fullarticle/2673150'],
   ['Ultra-processed foods and intake','In a small, short inpatient trial, participants ate more calories during the ultra-processed phase. The study tested two whole menus under controlled conditions, so it cannot tell you how any one packaged food will affect you.','NIH inpatient feeding trial','https://pubmed.ncbi.nlm.nih.gov/31105044/'],
   ['Mediterranean eating and heart health','In the revised PREDIMED analysis, older adults at high cardiovascular risk assigned to Mediterranean-style diets with olive oil or nuts had fewer major cardiovascular events. The revised paper explains deviations from the original randomization plan.','PREDIMED revised analysis','https://pubmed.ncbi.nlm.nih.gov/29897866/']
  ]
 }
];

const hydrationGuides=[
 {id:'water',title:'Why water matters',source:'CDC · Water and healthier drinks',url:'https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/',points:[
  ['Temperature','Water helps your body regulate temperature.'],
  ['Joints','Water helps lubricate and cushion joints.'],
  ['Daily needs','Heat and activity can change how much fluid you need.']
 ]},
 {id:'fluids',title:'What counts as fluids?',source:'NHS · Water, drinks and hydration',url:'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/',points:[
  ['Water and sparkling water','Plain or unsweetened are easy options.'],
  ['Other drinks count','Tea, coffee and milk can count, too.'],
  ['Food contributes','Fruit, vegetables and soup also provide fluid.']
 ]},
 {id:'habit',title:'Build a drinking habit',source:'CDC · Tips to drink more water',url:'https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/',points:[
  ['Pair it with a routine','Try a glass with a meal you already eat.'],
  ['Keep it in sight','Put a bottle where you work or train.'],
  ['Make refills easy','Refill your bottle before you head out.']
 ]}
];
const hydrationPhoto=id=>'home-images/eat-hydration-'+id+'.webp';
const hydrationOzMl=29.5735295625;
const hydrationNumber=new Intl.NumberFormat(undefined,{maximumFractionDigits:1});
function hydrationVolume(ml,unit){
 return hydrationNumber.format(unit==='oz'?ml/hydrationOzMl:ml)+(unit==='oz'?' fl oz':' mL');
}
function hydrationBanner(title,photo,action){
 return '<button type="button" class="hydration-banner" '+action+'><img src="./'+photo+'" alt="" width="768" height="512"><span>'+safe(title)+' <b aria-hidden="true">→</b></span></button>';
}
function hydrationLogMarkup(compact){
 return (compact?'<button type="button" class="hydration-open" data-eat-shortcut="hydration" aria-label="Open hydration">':'<div class="hydration-art">')+
  '<span class="hydration-glass" aria-hidden="true"><span></span></span>'+
  (compact?'<strong>Hydration</strong></button>':'</div>')+
  '<div class="hydration-reading" aria-live="polite"><strong data-hydration-total></strong><small data-hydration-caption></small></div>'+
  '<div class="hydration-actions"><button type="button" data-hydration-minus aria-label="Undo the last drink">−</button><button type="button" data-hydration-plus></button></div>'+
  (compact?'<button type="button" class="hydration-more" data-eat-shortcut="hydration">Open hydration →</button>':'')+
  '<p class="hydration-status" role="status"></p>';
}
function bindHydrationLog(root,readDate){
 const plus=root.querySelector('[data-hydration-plus]'),minus=root.querySelector('[data-hydration-minus]');
 const refresh=()=>{
  const date=readDate(),{serving,goal,unit,days}=cleanHydration(state.hydration),entries=days[date]||[];
  const total=entries.reduce((sum,amount)=>sum+amount,0);
  root.querySelector('[data-hydration-total]').textContent=hydrationVolume(total,unit);
  root.querySelector('[data-hydration-caption]').textContent=goal?'of '+hydrationVolume(goal,unit)+' goal':date===foodDate()?'Logged today':'Logged that day';
  root.querySelector('.hydration-glass').style.setProperty('--hydration-fill',Math.min(100,total/(goal||1000)*100)+'%');
  plus.textContent='+ '+hydrationVolume(serving,unit);
  minus.disabled=!entries.length;
  const list=root.querySelector('.hydration-entries');
  if(list){
   const visible=entries.slice().reverse();
   list.innerHTML='<h3>Drinks logged</h3>'+(visible.length?'<ol>'+visible.map(amount=>'<li>'+hydrationVolume(amount,unit)+'</li>').join('')+'</ol>':'<p>No drinks logged for this day.</p>');
  }
 };
 const log=add=>{
  const date=readDate(),next=cleanHydration(state.hydration),entries=next.days[date]||[];
  if(!add&&!entries.length)return;
  if(add)next.days[date]=[...entries,next.serving];
  else if(entries.length===1)delete next.days[date];
  else next.days[date]=entries.slice(0,-1);
  const ok=updateCollection('hydration',next);
  root.querySelector('.hydration-status').textContent=ok?'':'Could not save. Try again.';
  if(ok)refresh();
 };
 plus.addEventListener('click',()=>log(true));
 minus.addEventListener('click',()=>log(false));
 refresh();
 return refresh;
}

function decorateEatHub(){
 const renderEat=eat;
 const cards=[
  ['shopping','Shopping list','Ingredients from your meal plan.','cart'],
  ['plan','My Plan','Meals, portions and daily targets.','clipboard'],
  ['recipes','Recipes','Find meals for your goals.','chef'],
  ['learn','Learn','Tips for everyday meals','notebook'],
  ['cookbook','My Cookbook','Foods and recipes you’ve saved with the chef hat.','bookmark'],
  ['hydration','Hydration','','fat']
 ];
 let selected=2;
 const iconPaths={
  bolt:'M13 2 4 14h8l-1 8 10-13h-8z',
  clipboard:'M8 4H5v18h14V4h-3M9 2h6v4H9zM8 12l2 2 4-4m-6 9 2-2h5',
  chef:'M6 13a4 4 0 1 1 1-8 5 5 0 0 1 10 0 4 4 0 1 1 1 8v7H6zm0 4h12',
  bars:'M4 20v-5m5 5v-8m5 8V8m5 12V4',
  notebook:'M12 6C9 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2zm0 0v15',
  export:'M12 16V3m-5 5 5-5 5 5M4 13v7h16v-7',
  bookmark:'M6 3h12v18l-6-4-6 4V3zm6 3 1 2 2 .5-1.5 1.5.3 2-1.8-1-1.8 1 .3-2L9 8.5l2-.5z',
  protein:'M3 16c1-5 3-8 6-10l3 2-1 3-2-1-1 4c4-4 7-2 10-2a4 4 0 0 1 0 8H7c-3 0-5-2-4-4z',
  carbs:'M5 21 19 4M7 17c-4 0-5-3-4-5 3 0 5 2 4 5zm5-5c-4 0-5-3-4-5 3 0 5 2 4 5zm5-5c-2-2-1-5 2-6 2 2 1 5-2 6zM7 17c2-3 5-3 7-1-2 3-5 3-7 1zm5-5c2-3 5-3 7-1-2 3-5 3-7 1z',
  temperature:'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zm2-5v8',
  joints:'M4 17l4-4a2 2 0 0 1 3-3l3-3a2 2 0 1 1 3-3l3 3a2 2 0 0 1-3 3l-3 3a2 2 0 0 1-3 3l-4 4z',
  cup:'M4 10h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zm13 1h2a2 2 0 0 1 0 4h-2M8 7V4m4 3V3',
  bowl:'M3 12h18a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8zm6-3V5m5 4V4',
  eye:'M2 12s3-6 10-6 10 6 10 6-3 6-10 6-10-6-10-6zm13 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
  refill:'M19 9a7 7 0 0 0-12-3L4 9m0-5v5h5m-4 6a7 7 0 0 0 12 3l3-3m0 5v-5h-5',
  fat:'M12 2C9 7 5 11 5 15a7 7 0 1 0 14 0c0-4-4-8-7-13zm-3 13c0 2 1 3 3 4',
  play:'M9 5l11 7-11 7z',
  gear:'M9 3h6l1 3 3 1 2 4-2 3v3l-4 3-3-1-3 1-4-3v-3l-2-3 2-4 3-1zm6 9a3 3 0 1 0-6 0 3 3 0 0 0 6 0z'
 };
 const icon=(name)=>{
  const path=iconPaths[name];
  const markup=name==='barcode'?foodScanIcon():path
   ? '<svg viewBox="0 0 24 24" fill="'+(name==='bolt'||name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
   : homeIcon(name);
  return markup.replace('<svg ','<svg width="20" height="20" ');
 };
 const shortcut=(id,label,symbol)=>'<button type="button" data-eat-shortcut="'+id+'">'+icon(symbol)+'<span>'+label+'</span></button>';
 let destination='hub',chefFilter201=null;
 let learnTopic=null,hydrationOrigin='hub',hydrationGuide=null,hydrationDay='';
 const titles={diary:'Food diary',recipes:'Recipes',cookbook:'My Cookbook',insights:'Your Eat Insights',learn:'Learn',hydration:'Hydration'};
 // The hub is rebuilt on return. Remember the trigger, never a detached DOM node.
 let hubReturn=null;
 function rememberHub(button){
  const group=button.closest('.eat-hub-carousel,.eat-hub-companion,.eat-hub-header-actions');
  const selector=button.matches('.eat-hub-insight')?'.eat-hub-insight':
   button.matches('.eat-hub-ghost')?'.eat-hub-ghost':
   button.matches('.hydration-more')?'.eat-hub-carousel .hydration-more':
   group&&'.'+group.classList[0]+' [data-eat-shortcut="'+button.dataset.eatShortcut+'"]';
  hubReturn=selector?{selector,y:window.scrollY}:null;
 }
 const openDestination=(next,ideas=null)=>{
  chefFilter201=ideas;
  recipeReturn=null;
  if(next!=='recipes'){cookbookRecipeFilter='';cookbookSaveCategory=''}
  destination=next;
  if(next!=='learn-topic')learnTopic=null;
  render();
  if(next==='hub'&&hubReturn){
   const {selector,y}=hubReturn;
   hubReturn=null;
   const trigger=screen.querySelector(selector);
   if(trigger){
    window.scrollTo(0,y);
    trigger.focus({preventScroll:true});
    return;
   }
  }
  window.scrollTo(0,0);
  screen.querySelector('.eat-destination-header h2')?.focus({preventScroll:true});
 };
 function closeEatSettings(restore=true){
  const menu=screen.querySelector('.eat-hub-settings[open]');
  if(!menu)return false;
  menu.open=false;
  if(restore)menu.querySelector('summary').focus({preventScroll:true});
  return true;
 }
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&tab==='eat'&&!document.querySelector('dialog:modal')&&closeEatSettings())event.preventDefault();
 });
 const openDiary=openFoodDiary;
 openFoodDiary=function(){
  destination='diary';
  return openDiary();
 };
 const openWeekly=openWeeklyFoundation;
 openWeeklyFoundation=function(category,date){
  if(category==='eat'&&validPlanDate(date)&&date<=foodDate())destination='diary';
  return openWeekly(category,date);
 };
 function weeklyDiary152(){
  return tab==='eat'&&destination==='diary'&&typeof weekReturn!=='undefined'&&weekReturn?.row==='eat';
 }
 const androidBack=window.ezpzAndroidBack;
 window.ezpzAndroidBack=function(){
  if(tab==='custom-food'&&screen.querySelector('.homemade-recipe')&&screen.querySelector('.back-link')?.onclick){screen.querySelector('.back-link').click();return}
  if(document.querySelector('.choose160[open]')){document.querySelector('.choose160[open]').close();return}
  if(tab==='eat'&&document.querySelector('dialog:modal'))return androidBack();
  if(tab==='eat'&&closeEatSettings())return;
  if(tab==='eat'&&destination==='recipes'&&cookbookRecipeFilter){openDestination('cookbook');return}
  if(tab==='eat'&&destination==='cookbook'&&cookbookMode==='edit'){cookbookMode='categories';openDestination('cookbook');return}
  if(tab==='eat'&&destination==='cookbook'&&!document.querySelector('dialog:modal')){
   const back=screen.querySelector('.back-link');
   if(back?.onclick){back.click();return}
   if(cookbookMode==='section'){cookbookMode='categories';openDestination('cookbook');return}
   if(mealPlacement){showPlannedFood();return}
  }
  if(tab==='eat'&&destination!=='hub'&&!document.querySelector('dialog:modal,.food-log-actions[open]')){
   if(weeklyDiary152()){returnToWeek();return}
   if(destination==='learn-topic')return backLesson();
   openDestination(destination==='hydration-guide'?'hydration':destination==='hydration'?hydrationOrigin:'hub');
   return;
  }
  return androidBack();
 };
 document.addEventListener('click',event=>{
  if(!event.target.closest('.eat-hub-settings'))closeEatSettings(false);
  if(event.target.closest('[data-tab],[data-go],[data-home-focus]'))hubReturn=null;
  const directEat=event.target.closest('[data-go="eat"]');
  if(event.target.closest('[data-tab="eat"]')||
   (directEat&&!['meal','custom-food','nutrition-targets'].includes(tab))){
   if(typeof weekReturn!=='undefined'&&weekReturn?.row==='eat')weekReturn=null;
   destination='hub';cookbookRecipeFilter='';cookbookSaveCategory='';
  }
  if(event.target.closest('[data-home-focus="diary"]'))destination='diary';
 },true);

 const renderMealDetail=mealDetail;
 mealDetail=function(index){
  const result=renderMealDetail(index);
  const back=screen.querySelector('.meal-hero')?.previousElementSibling;
  if(back?.matches('.back-link[data-go="eat"]')){
   back.textContent='← Back to '+(titles[destination]||'Eat');
  }
  return result;
 };

 const cookbookCover='./home-images/eat-cover-cookbook.webp';
 const cookbookDefaults=[
  {id:'breakfast',name:'Breakfast',cover:'./meal-images/meal-0.jpg'},
  {id:'lunch',name:'Lunch',cover:'./meal-images/meal-4.jpg'},
  {id:'dinner',name:'Dinner',cover:'./meal-images/meal-5.jpg'},
  {id:'snacks',name:'Snacks',cover:'./home-images/cookbook-snacks.webp'},
  {id:'desserts',name:'Desserts',cover:'./home-images/cookbook-desserts.webp'},
  {id:'bakery',name:'Bakery',cover:'./home-images/cookbook-bakery.webp'}
 ];
 let cookbookPage=0,cookbookMode='categories',cookbookCategory='';
 function cookbookCategories(){
  const edits=cleanCookbookCategories(state.cookbookCategories);
  const defaults=cookbookDefaults.map(item=>({...item,filter:item.id,...edits.find(edit=>edit.id===item.id)}));
  return [...defaults,...edits.filter(edit=>!defaults.some(item=>item.id===edit.id))];
 }
 function cookbookCategoryPhoto(item){
  return personalPhoto(item.photoId)||item.cover||cookbookCover;
 }
 window.EZPZCookbook={categories:()=>cookbookCategories().map(item=>({...item,src:cookbookCategoryPhoto(item)}))};
 function openCookbook(){
  cookbookPage=0;cookbookMode='categories';cookbookCategory='';mealQuickView='saved';
  openDestination('cookbook');
 }
 function openCookbookSection(id){
  cookbookPage=0;cookbookMode='section';cookbookCategory=id;mealQuickView='saved';
  openDestination('cookbook');
 }
 function cookbookExportChapters(){
  const categories=cookbookCategories().map(({id,name})=>({id,name,entries:[]}));
  const uncategorized={id:'',name:'Other recipes',entries:[]};
  const byId=new Map(categories.map(chapter=>[chapter.id,chapter]));
  function add(entry,ids){
   const assigned=[...new Set(ids.map(id=>byId.get(id)).filter(Boolean))];
   for(const chapter of assigned.length?assigned:[uncategorized])chapter.entries.push(entry);
  }
  for(const i of cookbookIds208()){
   const recipe=recipes[i],detail=document.createElement('template');
   detail.innerHTML=recipeSource(recipe);
   const photo=recipe.photo||(i<6?'./meal-images/meal-'+i+'.jpg':'');
   add({id:'recipe-'+i,name:recipe.name,minutes:recipe.minutes,photo,illustration:Boolean(photo),
    source:['EZPZ recipe. Weigh ingredients as labeled: raw, cooked, peeled, or drained.',detail.content.textContent].filter(Boolean).join(' '),
    ingredients:recipe.ingredients.map(([name,grams])=>name+' · '+grams+' g'),
    steps:String(recipe.instructions||'').split(/\.\s+/).filter(Boolean).map(step=>/[.!?]$/.test(step)?step:step+'.'),
    macros:nutrition(recipe.ingredients)},cookbookRecipeCategories(i));
  }
  for(const food of quickMealEntries('saved')){
   if(food.kind!=='saved')continue;
   add({id:food.id,name:food.name,photo:personalPhoto(food.photoId)||customFoodPhoto(food.photoKey)?.src||'',
    ingredients:(food.ingredients||[]).map(row=>row.name+' · '+row.amount+' '+row.unit),
    steps:food.steps||[],notes:food.notes,macros:food.macros},[food.cookbookCategory]);
  }
  return uncategorized.entries.length?[...categories,uncategorized]:categories;
 }
 function cookbookExportControl(category=null){
  const chapters=cookbookExportChapters();
  if(!chapters.some(chapter=>chapter.entries.length&&(!category||chapter.id===category)))return null;
  const button=document.createElement('button'),feedback=document.createElement('span');
  button.type='button';button.className='cookbook-export-launch';
  button.innerHTML=icon('export')+'<span>'+(category?'Export this chapter':'Export cookbook')+'</span>';
  feedback.setAttribute('role','status');
  button.addEventListener('click',async()=>{
   button.disabled=true;feedback.textContent='';
   try{
    const {openCookbookExport}=await import('./cookbook-export.js');
    if(button.isConnected)openCookbookExport(cookbookExportChapters(),category);
   }catch{feedback.textContent='Could not open cookbook export. Please try again.'}
   finally{button.disabled=false}
  });
  const row=document.createElement('div');
  row.className='cookbook-export-launch-row';
  row.append(button,feedback);
  return row;
 }
 function showCookbookCategories(){
  const editing=cookbookMode==='edit',content=document.createElement('div');
  const categories=cookbookCategories();
  const counts=new Map(categories.map(c=>[c.id,0]));
  const sections=cleanCookbookRecipeSections(state.cookbookRecipeSections);
  const bump=id=>{if(counts.has(id))counts.set(id,counts.get(id)+1)};
  for(const i of cookbookIds208())cookbookRecipeCategories(i,sections).forEach(bump);
  for(const food of quickMealEntries('saved'))if(food.kind==='saved')bump(food.cookbookCategory);
  content.className=editing?'cookbook-editor-list':'cookbook-category-grid';
  content.innerHTML=categories.map(item=>{
   const photo='<img src="'+safe(cookbookCategoryPhoto(item))+'" alt="">';
   if(editing)return '<div class="cookbook-editor-row">'+photo+'<strong>'+safe(item.name)+'</strong><button type="button" data-edit-cookbook-category="'+item.id+'" aria-label="Edit '+safe(item.name)+'">Edit</button></div>';
   const n=counts.get(item.id);
   return '<button aria-label="'+safe(item.name)+'" aria-describedby="count-'+item.id+'" class="cookbook-category-card" type="button" data-cookbook-category="'+item.id+'">'+photo+'<span>'+safe(item.name)+'<small id="count-'+item.id+'">'+n+(n===1?' recipe':' recipes')+'</small></span></button>';
  }).join('');
  content.insertAdjacentHTML('beforeend',editing?'<button class="primary cookbook-category-footer" type="button" data-add-cookbook-category>＋ Add category</button>':'<button class="cookbook-category-footer" type="button" data-cookbook-category="">All saved</button>');
  showDestination(editing?'Edit cookbook':'My Cookbook',cookbookCover,[content]);
  if(!editing&&!mealPlacement){
   const launch=cookbookExportControl();
   if(state.sleepSpace?.ghost!==false){
    const tip=document.createElement('div');
    tip.className='cookbook-companion';
    const empty=categories.find(row=>!counts.get(row.id));
    const suggestion=empty?'Try something new in '+empty.name+'.':'What should we cook today?';
    tip.innerHTML='<img src="./brand/eat-chef-companion.webp" alt=""><p>'+(launch?safe(new Date().getDay()%2?suggestion:'Pick a chapter to revisit a favorite recipe.'):'Pick a category, then tap the chef hat to save a recipe.')+'</p>';
    content.before(tip);
   }
   if(launch)content.before(launch);
  }
  const header=screen.querySelector('.eat-destination-header');
  header.classList.toggle('cookbook-category-heading',!mealPlacement);
  if(!mealPlacement)header.insertAdjacentHTML('beforeend','<button type="button" class="cookbook-edit-toggle" data-cookbook-edit>'+ (editing?'Done':'Edit') +'</button>');
 }
 function editCookbookCategory(id=''){
  const old=cookbookCategories().find(row=>row.id===id);
  const canDelete=old&&!cookbookDefaults.some(row=>row.id===id);
  const dialog=document.createElement('dialog');
  dialog.className='cookbook-category-dialog';
  dialog.setAttribute('aria-labelledby','cookbook-category-title');
  dialog.innerHTML='<form><h2 id="cookbook-category-title">'+(old?'Edit category':'Add category')+'</h2>'+
   '<label for="cookbook-category-name">Category name</label><input id="cookbook-category-name" name="name" maxlength="40" required value="'+safe(old?.name||'')+'">'+
   '<input type="hidden" name="photoId" value="'+safe(old?.photoId||'')+'">'+
   personalPhotoControls('food','',old?.photoId)+
   '<p role="status" data-cookbook-category-status></p><button type="submit" class="primary">Save category</button><button type="button" data-cancel-cookbook-category>Cancel</button>'+
   (canDelete?'<button type="button" class="cookbook-delete" data-delete-cookbook-category>Delete category</button>':'')+'</form>'+
   (canDelete?'<section data-confirm-category hidden><h2 id="cookbook-delete-title">Delete '+safe(old.name)+'?</h2><p>Your recipes and meals will stay in All saved.</p><button type="button" class="cookbook-delete" data-confirm-delete>Delete category</button><button type="button" data-keep-category>Keep category</button><p role="status" data-delete-status></p></section>':'');
  const form=dialog.querySelector('form'),photo=form.querySelector('.personal-photo-controls');
  photo.querySelector('strong').textContent='Cover photo';
  const upload=photo.querySelector('[data-personal-photo-input]:not([capture])').parentElement;
  upload.firstChild.replaceWith(document.createTextNode('Upload photo'));
  upload.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/></svg>');
  photo.querySelector('[data-personal-photo-input][capture]').parentElement.hidden=true;
  photo.querySelector('[data-remove-personal-photo]').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 17 5-5 4 4 3-3 5 5"/></svg>Use default cover';
  const updatePreview=()=>{
   const preview=photo.querySelector('.personal-photo-preview');
   if(!preview.firstElementChild)preview.insertAdjacentHTML('afterbegin','<img alt="Default cover" src="'+safe(old?.cover||cookbookCover)+'">');
  };
  updatePreview();
  photo.addEventListener('click',event=>{if(event.target.closest('[data-remove-personal-photo]'))queueMicrotask(updatePreview)});
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const values=new FormData(form),name=String(values.get('name')).trim(),error=form.querySelector('[data-cookbook-category-status]');
   if(!name){error.textContent='Enter a category name.';return}
   if(cookbookCategories().some(row=>row.id!==id&&row.name.toLowerCase()===name.toLowerCase())){error.textContent='That category name is already in use.';return}
   const category={id:old?.id||'custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),name,photoId:values.get('photoId'),filter:'all'};
   const rows=cleanCookbookCategories(state.cookbookCategories).filter(row=>row.id!==category.id);
   if(!updateCollection('cookbookCategories',[...rows,category])){error.textContent='Could not save this category.';return}
   dialog.close();openDestination('cookbook');
  });
  dialog.querySelector('[data-cancel-cookbook-category]').onclick=()=>dialog.close();
  if(canDelete){
   const remove=form.querySelector('[data-delete-cookbook-category]');
   const confirmation=dialog.querySelector('[data-confirm-category]');
   const keep=confirmation.querySelector('[data-keep-category]');
   const confirm=confirmation.querySelector('[data-confirm-delete]');
   function showConfirmation(show){
    form.hidden=show;
    confirmation.hidden=!show;
    dialog.setAttribute('aria-labelledby',show?'cookbook-delete-title':'cookbook-category-title');
    (show?keep:remove).focus();
   }
   remove.onclick=()=>showConfirmation(true);
   keep.onclick=()=>showConfirmation(false);
   dialog.addEventListener('cancel',event=>{
    if(!confirmation.hidden){event.preventDefault();showConfirmation(false)}
   });
   confirm.onclick=()=>{
    const before={cookbookCategories:state.cookbookCategories,customFoods:state.customFoods,cookbookRecipeSections:state.cookbookRecipeSections};
    state.cookbookCategories=cleanCookbookCategories(before.cookbookCategories).filter(row=>row.id!==id);
    state.customFoods=cleanCustomFoods(before.customFoods).map(food=>food.cookbookCategory===id?{...food,cookbookCategory:''}:food);
    state.cookbookRecipeSections=Object.fromEntries(Object.entries(cleanCookbookRecipeSections(before.cookbookRecipeSections)).map(([recipe,categories])=>[recipe,categories.filter(category=>category!==id)]));
    if(!save()){
     Object.assign(state,before);
     confirmation.querySelector('[data-delete-status]').textContent='Could not delete this category. Try again.';
     return;
    }
    dialog.close();openDestination('cookbook');
   };
  }
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal();
 }

 document.addEventListener('savedcookbookmeal',()=>{
  cookbookPage=0;mealQuickView='saved';tab='eat';openDestination('cookbook');
 });
 document.addEventListener('click',event=>{
  if(event.target.closest('[data-planned-cookbook]')){
   mealPlacement.fields=collectMealFields();mealPlacement.cookbook=true;tab='eat';openCookbook();return;
  }
  const back=event.target.closest('.eat-destination-header button');
  if(event.target.closest('[data-tab],[data-go]')&&mealPlacement&&tab==='eat'){clearMealPlacement();mealBuilderActive=false}
  if(mealPlacement&&tab==='eat'&&destination==='cookbook'&&back){
   event.stopImmediatePropagation();
   if(cookbookMode==='section'){cookbookMode='categories';openDestination('cookbook')}else showPlannedFood();
  }
 },true);
 function paintCookbook(){
  const page=screen.querySelector('.eat-destination-cookbook');
  const panel=page?.querySelector('[data-quick-panel]');
  if(!panel)return;
  const tabs=panel.querySelector('.quick-tabs');
  if(tabs)tabs.hidden=true;
  const recovery=mealQuickView==='archived';
  panel.querySelector('[data-cookbook-back]')?.remove();
  if(recovery)emptyChapter(page,false);
  if(recovery)tabs?.insertAdjacentHTML('afterend','<button type="button" data-cookbook-back data-quick-view="saved">← Back to My Cookbook</button>');
  panel.querySelector('.cookbook-page')?.remove();
  const shelf=mealQuickView==='saved'?cookbookIds208():null;
  const sections=cleanCookbookRecipeSections(state.cookbookRecipeSections);
  const savedEntries=quickMealEntries('saved');
  const entries=cleanFavouriteRecipes(shelf).filter(i=>!cookbookCategory||cookbookRecipeCategories(i,sections).includes(cookbookCategory));
  if(mealQuickView==='saved'&&!mealPlacement){
   savedEntries.forEach((food,i)=>{
    if(food.kind==='saved'&&(!cookbookCategory||food.cookbookCategory===cookbookCategory))entries.push({food,i});
   });
  }
  if(mealQuickView==='saved'){
   panel.querySelectorAll('.quick-meal').forEach(row=>{
    const i=Number(row.querySelector('[data-quick-expand]').dataset.quickExpand);
    row.hidden=(!mealPlacement&&savedEntries[i]?.kind==='saved')||Boolean(cookbookCategory&&savedEntries[i]?.cookbookCategory!==cookbookCategory);
   });
   panel.querySelector('[data-cookbook-category-empty]')?.remove();
   const empty=!entries.length&&!panel.querySelector('.quick-meal:not([hidden])');
   emptyChapter(page,empty);
   if(mealPlacement&&cookbookCategory&&empty){
    tabs?.insertAdjacentHTML('afterend','<p class="note" data-cookbook-category-empty>No meals saved in this category yet.</p>');
   }
  }
  if(mealPlacement&&mealQuickView==='saved'){
   quickMealEntries('saved').forEach((food,i)=>{
    const row=panel.querySelector('[data-quick-expand="'+i+'"]')?.closest('.quick-meal');
    if(row&&!row.querySelector('[data-place-cookbook-food]'))row.insertAdjacentHTML('beforeend','<button type="button" class="primary" data-place-cookbook-food="'+i+'">Add</button>');
   });
  }
  if(!entries.length)return;
  cookbookPage=Math.max(0,Math.min(entries.length-1,cookbookPage));
  const entry=entries[cookbookPage],food=entry.food,i=food?entry.i:entry,recipe=food||recipes[i];
  const photo=food?'<img src="'+safe(customFoodImage(food))+'" alt="">':mealPhoto(i,true);
  const actions=food?quickFavoriteButton(isQuickFavorite(food),food.name,'data-quick-star="'+i+'"')+cookbookButton(true,food.name,'data-quick-cookbook="'+i+'"'):recipeStarButton(i)+cookbookRecipeButton(i);
  const open=food?'data-open-homemade':mealPlacement?'data-preview-planned-recipe':'data-open-meal';
  const book=document.createElement('article');
  book.className='cookbook-page';
  book.setAttribute('aria-label','Cookbook recipe page');
  book.innerHTML='<div class="cookbook-photo">'+(photo||'<img src="./home-images/eat-cover-cookbook.webp" alt="">')+'</div>'+
    '<div class="cookbook-title"><h3>'+safe(recipe.name)+'</h3>'+actions+'</div>'+
    '<p>'+(food?food.macros[0]:nutrition(recipe.ingredients)[0])+' kcal'+(recipe.minutes?' · '+recipe.minutes+' min':'')+'</p>'+
    '<button type="button" class="cookbook-open" '+open+'="'+i+'">View recipe →</button>'+
    (mealPlacement?'<button type="button" class="primary cookbook-place" data-place-recipe="'+i+'">Add</button>':'')+
    '<div class="cookbook-pagination"><button type="button" data-cookbook-turn="-1" aria-label="Previous recipe" '+(cookbookPage===0?'disabled':'')+'>←</button>'+
    '<span role="status">'+(cookbookPage+1)+' of '+entries.length+'</span><button type="button" data-cookbook-turn="1" aria-label="Next recipe" '+(cookbookPage===entries.length-1?'disabled':'')+'>→</button></div>';
  if(food){
   const row=panel.querySelector('[data-quick-expand="'+i+'"]')?.closest('.quick-meal');
   const menu=row?.querySelector('[data-quick-menu]');
   const controls=row?.querySelector('[data-quick-manage]');
   if(menu&&controls)book.append(menu.cloneNode(true),controls.cloneNode(true));
  }
  panel.querySelector('.quick-tabs')?.after(book);
  if(mealQuickView==='saved')panel.querySelector('.quick-tabs ~ .note')?.remove();
 }
 const refreshMeals=refreshQuickMeals;
 refreshQuickMeals=function(){
  refreshMeals();
  paintCookbook();
 };
 document.addEventListener('click',event=>{
  if(event.target.closest('.eat-destination-cookbook [data-quick-view]'))cookbookPage=0;
 },true);
 function turnCookbook(amount){
  cookbookPage+=amount;
  paintCookbook();
  const book=screen.querySelector('.cookbook-page');
  const next=book?.querySelector('[data-cookbook-turn="'+amount+'"]:not(:disabled), .cookbook-open');
  if(document.activeElement===document.body)next?.focus({preventScroll:true});
 }
 function chapterName(id){return cookbookCategories().find(c=>c.id===id)?.name||'Cookbook'}
 function chooseChapter(index,commit,mealName){
  const dialog=document.createElement('dialog');
  dialog.className='choose160';
  dialog.setAttribute('aria-labelledby','choose-title160');
  const suggested=mealName?'':cookbookRecipeType(index);
  dialog.innerHTML='<form method="dialog"><h2 id="choose-title160">Add to Cookbook</h2><p>'+safe(mealName||recipes[index].name)+'</p>'+
   cookbookCategories().map(row=>'<label><input type="radio" name="chapter" required value="'+row.id+'" '+(row.id===suggested?'checked':'')+'><span>'+safe(row.name)+'</span></label>').join('')+
   '<footer><button type="button">Cancel</button><button type="submit">Save recipe</button></footer></form>';
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.querySelector('form').onsubmit=e=>{
   e.preventDefault();
   const choice=dialog.querySelector(':checked');
   if(choice){dialog.close();commit(choice.value)}
  };
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();
 }
 let feedback160;
 function recipeNotice(removed,id,undo){
  feedback160?.remove();
  const host=document.querySelector('dialog:modal:not(.choose160)')||document.body;
  const bar=document.createElement('aside');
  feedback160=bar;
  bar.className='saved160';
  const first=!removed&&!EzpzCoach.heard('cookbook-saved')&&state.sleepSpace?.ghost!==false;
  if(!removed){
   screen.querySelector('.guide160')?.remove();
   if(!EzpzCoach.heard('cookbook-saved'))EzpzCoach.mark('cookbook-saved');
  }
  bar.innerHTML='<span role="status">'+(first?'First recipe! ':'')+(removed?'Removed from ':'Saved to ')+safe(id?chapterName(id):'My Cookbook')+'</span><button>Undo</button>';
  bar.querySelector('button').onclick=()=>{bar.remove();undo()};
  if(!removed&&host===document.body&&tab==='eat'&&destination==='recipes'){
   const view=document.createElement('button');
   view.textContent='View cookbook';
   view.onclick=()=>{bar.remove();openCookbookSection(id||'')};
   bar.append(view);
  }
  host.append(bar);
  setTimeout(()=>bar.remove(),5200);
 }
 window.EZPZCookbook.choose=chooseChapter;
 window.EZPZCookbook.notice=recipeNotice;
 let recipeReturn=null,moreObserver;
 document.addEventListener('click',event=>{
  const link=event.target.closest('.eat-destination-recipes [data-open-meal]');
  if(link)recipeReturn={query:screen.querySelector('#recipe-search').value,focus:mealFocus,meal:mealFilter,limit:mealVisibleCount,y:scrollY,index:link.dataset.openMeal};
  if(event.target.closest('[data-tab],[data-eat-shortcut]')){
   chefFilter201=null;recipeReturn=null;cookbookSaveCategory='';cookbookRecipeFilter='';
  }
  if(!event.target.closest('.saved160'))feedback160?.remove();
 },true);
 function chapterRecipes(name){
  return /\brecipes?$/i.test(name.trim())?name:name+' recipes';
 }
 function browseRecipes(heading,sections){
  const chapter=cookbookSaveCategory?chapterName(cookbookSaveCategory):'';
  const scoped=cookbookRecipeFilter&&cookbookRecipeFilter!=='all';
  const picks=chefFilter201;
  showDestination(picks?'Chef’s picks':chapter?chapterRecipes(chapter):titles.recipes,'meal-images/collection-2026-10-dish-08.jpg',sections,picks?'diary':cookbookRecipeFilter?'cookbook':'hub');
  if(picks){
   const cards=new Map(Array.from(screen.querySelectorAll('[data-recipe-card]'),card=>[Number(card.dataset.recipeIndex),card]));
   const ordered=picks.ideas.map(pick=>cards.get(pick.index)).filter(Boolean);
   if(ordered.length){
    const first=cards.values().next().value;
    first.before(...ordered);
    for(const card of cards.values())if(!ordered.includes(card))card.remove();
   }
   const clear=document.createElement('button');
   clear.type='button';clear.className='clearChef201';
   clear.textContent='Fits remaining calories · Show all recipes ×';
   clear.onclick=()=>openDestination('recipes');
   heading.before(clear);
  }
  const search=heading.querySelector('#recipe-search'),filters=screen.querySelector('.meal-filter');
  if(scoped)filters.hidden=true;
  if(chapter){
   search.placeholder='Search '+chapterRecipes(chapter.toLowerCase());
   screen.querySelectorAll('[data-cookbook-recipe]').forEach(b=>{
    b.style.setProperty('--add-label',JSON.stringify('Add to '+chapter));
    b.style.setProperty('--saved-label',JSON.stringify('In '+chapter));
   });
  }
  const count=heading.querySelector('#meal-result-count');
  screen.querySelector('.eat-destination-header').append(count);
  if(!picks&&!chapter&&state.sleepSpace?.ghost!==false&&!EzpzCoach.heard('cookbook-saved')&&!state.cookbookRecipes?.length){
   filters.insertAdjacentHTML('afterend','<div class="cookbook-companion guide160"><img src="./brand/eat-chef-companion.webp" alt=""><p>Star for quick access. Tap the chef hat to save to My Cookbook.</p></div>');
  }
  const back=recipeReturn;recipeReturn=null;
  if(back){
   mealFocus=back.focus;mealFilter=back.meal;mealVisibleCount=back.limit;search.value=back.query;
   for(const button of screen.querySelectorAll('[data-meal-focus],[data-meal-filter]')){
    button.setAttribute('aria-pressed',String(button.dataset.mealFocus===mealFocus||button.dataset.mealFilter===mealFilter));
   }
  }
  filterRecipes(!back);
  const more=screen.querySelector('#recipe-show-more');
  moreObserver?.disconnect();
  if(window.IntersectionObserver){
   moreObserver=new IntersectionObserver(entries=>{
    if(more.isConnected&&!more.hidden&&entries.some(row=>row.isIntersecting)){
     mealVisibleCount+=8;filterRecipes(false);
    }
   },{rootMargin:'0px 0px 120px'});
   moreObserver.observe(more);
  }
  if(back)requestAnimationFrame(()=>{
   if(!search.isConnected)return;
   screen.querySelector('[data-open-meal="'+back.index+'"]')?.focus({preventScroll:true});
   window.scrollTo({top:back.y,behavior:'instant'});
  });
 }
 function emptyChapter(page,empty){
  const actions=page.querySelector('.cookbook-actions');
  if(!actions||mealPlacement)return;
  page.querySelector('.empty160')?.remove();
  page.classList.toggle('blank160',empty);
  const browse=actions.querySelector('[data-cookbook-browse]'),create=actions.querySelector('[data-cookbook-create]');
  if(!empty){browse.textContent='Browse recipes';create.textContent='＋ Create meal';return}
  const item=cookbookCategories().find(row=>row.id===cookbookCategory);
  const name=item?.name||'Cookbook';
  const hero=document.createElement('section');hero.className='empty160';
  hero.innerHTML=(state.sleepSpace?.ghost!==false?'<img src="./fitness-app/chef-book.webp" alt="">':'')+
   '<h3>'+safe(item?'Your '+name.toLowerCase()+' collection starts here':'Start your cookbook')+'</h3><p>Tap the chef hat to save a recipe, or create your own.</p>';
  actions.before(hero);
  browse.textContent=item?'Browse '+chapterRecipes(name.toLowerCase()):'Browse recipes';
  create.textContent='Create your own meal';
  browse.style.setProperty('--dish','url("'+new URL(item?.cover||'./meal-images/meal-0.jpg',document.baseURI).href+'")');
 }
 document.addEventListener('cookbookchange',()=>{ 
  const book=screen.querySelector('.cookbook-page'),star=document.activeElement?.closest('.recipe-star');
  const restore=Boolean(book&&star&&book.contains(star));
  paintCookbook();
  if(restore)screen.querySelector('.cookbook-page .recipe-star')?.focus({preventScroll:true});
 });
 document.addEventListener('click',event=>{
  const button=event.target.closest('.eat-destination-cookbook button');
  if(!button)return;
  if(button.hasAttribute('data-cookbook-category')){openCookbookSection(button.dataset.cookbookCategory);return}
  if(button.hasAttribute('data-cookbook-edit')){cookbookMode=cookbookMode==='edit'?'categories':'edit';openDestination('cookbook');return}
  if(button.hasAttribute('data-add-cookbook-category')||button.hasAttribute('data-edit-cookbook-category')){
   editCookbookCategory(button.dataset.editCookbookCategory);return;
  }
  if(button.hasAttribute('data-cookbook-browse')){
   if(mealPlacement)showPlannedFood();
   else{
    cookbookSaveCategory=cookbookCategory;
    cookbookRecipeFilter=cookbookCategories().find(row=>row.id===cookbookCategory)?.filter||'all';
    openDestination('recipes');
   }
   return;
  }
  if(button.hasAttribute('data-cookbook-create')){
   startFoodMealBuilder('cookbook',cookbookCategory);
  }
  if(button.hasAttribute('data-open-homemade')){
   const food=quickMealEntries('saved')[Number(button.dataset.openHomemade)];
   if(food)openHomemadeRecipe(food,()=>openDestination('cookbook'));
   return;
  }
  if(button.hasAttribute('data-preview-planned-recipe')){
   const index=Number(button.dataset.previewPlannedRecipe);
   const cookbookPageHtml=screen.firstElementChild;
   mealDetail(index);
   const back=screen.querySelector('.back-link'),log=screen.querySelector('[data-log-food]');
   back.removeAttribute('data-go');
   back.textContent='← Back to My Cookbook';
   back.onclick=()=>{screen.replaceChildren(cookbookPageHtml);refreshQuickMeals()};
   log.removeAttribute('data-log-food');
   log.textContent='Add';
   log.onclick=()=>placeSelectedFood(index,Number(screen.querySelector('[data-serving]').value));
   screen.querySelector('label[for="meal-log-date"]').hidden=true;
   screen.querySelector('#meal-log-date').hidden=true;
   return;
  }
  if(button.dataset.cookbookTurn)turnCookbook(Number(button.dataset.cookbookTurn));
 });
 let bookTouch=null;
 document.addEventListener('touchstart',event=>{
  bookTouch=event.target.closest('.cookbook-page')&&event.touches.length===1?[event.touches[0].clientX,event.touches[0].clientY]:null;
 },{passive:true});
 document.addEventListener('touchend',event=>{
  if(!bookTouch)return;
  const touch=event.changedTouches[0],dx=touch.clientX-bookTouch[0],dy=touch.clientY-bookTouch[1];
  bookTouch=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)turnCookbook(dx<0?1:-1);
 },{passive:true});
 document.addEventListener('touchcancel',()=>{bookTouch=null},{passive:true});

 const showDestination=(heading,photo,children,backTo='hub')=>{
  const page=document.createElement('section');
  page.className='eat-destination eat-destination-'+destination;
  page.innerHTML='<header class="eat-destination-header"'+
   (photo?' style="--eat-destination-photo:url('+safe(new URL(photo,document.baseURI).href)+')"':'')+'>'+
   '<button type="button" aria-label="Back to '+(titles[backTo]||'Eat')+'">'+icon('arrow')+'</button><h2 tabindex="-1">'+safe(heading)+'</h2></header>';
  if(weeklyDiary152())page.querySelector('button').setAttribute('aria-label','Back to your week');
  page.querySelector('button').addEventListener('click',()=>{
   if(weeklyDiary152()){returnToWeek();return}
   if(destination==='cookbook'&&(cookbookMode==='section'||cookbookMode==='edit')){
    cookbookMode='categories';openDestination('cookbook');return;
   }
   if(destination==='learn-topic')return backLesson();
   openDestination(backTo);
  });
  if(destination==='learn-topic'&&learnTrail.length)page.querySelector('button').setAttribute('aria-label','Back to '+learnTrail[learnTrail.length-1].title);
  page.append(...children);
  screen.replaceChildren(page);
 };

 const lessonArt={track:0,macros:1,weigh:2,simple:3,research:4,styles:5,practical:6,goal:7};
 const kitchenArt=key=>key==='basics'?art(2):art(lessonArt[key]).replace('ez-art','ez-art ez-illustration');
 // Short kitchen lessons share the existing Eat destinations. Demo controls
 // only update this view, never the diary or a user's targets.
 const kitchenLessons={
  grams:['Why grams?',1,'A scoop can vary. Grams tell you how much is in your bowl.',[
   ['Zero the scale','Set down the empty bowl and press tare.'],
   ['Match the units','Use grams for foods listed by weight. Use mL when the entry calls for volume.']
  ],'log'],
  track:['Track a meal',1,'From the scale to your diary',[
   ['Start with the bowl','Press tare before adding each ingredient. Note the weight before you zero it again.'],
   ['Raw or cooked?','Weighed cooked rice? Choose cooked rice in the log. Match the entry to what you weighed.'],
   ['Include the extras','Add the oil, dressing or sauce you used. Check the portion on the label.'],
   ['No scale nearby?','Use a serving on the package or your best estimate. You can edit it later.']
  ],'log'],
  macros:['Meet your macros',5,'Three numbers on your plate',[
   ['Protein','Chicken, eggs, beans or tofu can be your starting point.'],
   ['Carbs','Try rice, potatoes, fruit or bread.'],
   ['Fat','Avocado, olive oil and nuts are examples.'],
   ['Foods can overlap','Beans contribute both protein and carbs. Log the beans once and let the diary count both.']
  ],'diary'],
  weigh:['Weigh-ins',6,'Make comparisons easier',[
   ['Weighing is optional','You can also follow your habits, energy or workout progress.'],
   ['Keep the setup familiar','Use the same scale on a firm, level floor at a similar time of day.'],
   ['Look at the pattern','Compare several readings over time. A single number is only one part of the picture.']
  ],'weight'],
  simple:['Simple strategies',4,'Pick a kitchen shortcut',[
   ['Build a meal','One plate, five ideas','plate'],
   ['Meal prep','Four steps for a busy week','prep'],
   ['The EZPZ Method','Try one habit for two weeks','method'],
   ['Eating out','Estimate an unfamiliar meal','out'],
   ['Back on track','Return to your routine','reset']
  ]],
  plate:['Build a meal',2,'One plate, five ideas',[
   ['Protein','Chicken · tofu · eggs'],['Carbs','Rice · potatoes · pasta'],['Veggies','Broccoli · peppers · greens'],['Fats','Avocado · nuts · olive oil'],['Flavor','Salsa · lemon · herbs']
  ],'create'],
  prep:['Meal prep',3,'Prep once, eat easy',[
   ['Gather your tools','Set out containers and a kitchen scale if you use one.'],
   ['Pick a day','Choose a time to cook that fits your week.'],
   ['Cook in batches','Try chicken, rice and broccoli. Keep the sauce separate for variety.'],
   ['Pack and log','Divide the batch into portions. Save the meal to reuse the ingredients.']
  ],'cookbook'],
  method:['The EZPZ Method',4,'Your first two weeks',[
   ['Start','Pick one small habit. Try packing lunch before work.'],
   ['Track','For 14 days, notice when it fits your routine and when it feels difficult.'],
   ['Review','What helped? Keep it or change one thing, like packing the night before.']
  ],'progress'],
  out:['Eating out',5,'A useful estimate',[
   ['Find a close match','Check the menu for serving information or choose a similar dish.'],
   ['Estimate your portion','Shared a pizza? Log your share.'],
   ['Check what’s included','Add sides and sauces only if they are missing from the entry.']
  ],'log'],
  reset:['Back on track',0,'Start with the next meal',[
   ['Missed a day?','Leave the gap if you can’t remember what you ate.'],
   ['Choose something familiar','Open your cookbook and pick an easy favorite.'],
   ['Make tomorrow easier','Set aside the ingredients or add them to your shopping list.']
  ],'cookbook']
 };
 const tips=['grams','plate','prep','method'];
 let learnTipIndex=0,learnTrail=[];
 const art=(i)=>'<span class="ez-art" aria-hidden="true" style="--x:'+(i%2*100)+'%;--y:'+Math.floor(i/2)*100/3+'%"></span>';
 const visitLesson=(key)=>{
  if(destination==='learn-topic')learnTrail.push(learnTopic);
  learnTopic=kitchenLessons[key]?{id:key,title:kitchenLessons[key][0]}:eatLearnTopics.find(t=>t.id===key);
  openDestination('learn-topic');
 };
 function backLesson(){
  if(!learnTrail.length)return openDestination('learn');
  learnTopic=learnTrail.pop();openDestination('learn-topic');
 }
 const showLearn=()=>{
  learnTrail=[];
  const root=document.createElement('section');
  root.className='ez-school';
  root.innerHTML='<div class="ez-tip"><button type="button" data-try></button><div class="ez-dots"></div></div>'+
   '<h3>What do you want to learn?</h3><div class="ez-grid">'+
   ['track','macros','weigh','simple'].map(k=>'<button type="button" data-lesson="'+k+'">'+kitchenArt(k)+'<strong>'+kitchenLessons[k][0]+'</strong></button>').join('')+'</div>'+
   '<button type="button" class="ez-strip" data-learn-hydration>'+art(7)+'Hydration <span>›</span></button>'+
   '<details class="ez-library"><summary>'+kitchenArt('research')+'Food &amp; research<span aria-hidden="true">›</span></summary><div class="eat-learn-grid">'+
   eatLearnTopics.map(t=>'<button type="button" data-eat-learn-topic="'+t.id+'">'+kitchenArt(t.id)+'<strong>'+safe(t.title)+'</strong>'+'</button>').join('')+'</div></details>';
  const hero=root.querySelector('[data-try]'),dots=root.querySelector('.ez-dots');
  function selectTip(n){
   learnTipIndex=(n+tips.length)%tips.length;
   const [name,photo]=kitchenLessons[tips[learnTipIndex]];
   hero.innerHTML=art(learnTipIndex?photo:0)+'<span class="ez-caption"><small>EZPZ Tips &amp; Tricks</small><strong aria-live="polite">'+name+'</strong><b>Try it →</b></span>';
   [...dots.children].forEach((el,i)=>el.setAttribute('aria-current',String(i===learnTipIndex)));
  }
  tips.forEach((key,i)=>{
   const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',kitchenLessons[key][0]);b.onclick=()=>selectTip(i);dots.append(b);
  });
  selectTip(learnTipIndex);
  let start=null,suppress=false;
  hero.onpointerdown=e=>{start=[e.clientX,e.clientY];suppress=false;hero.setPointerCapture(e.pointerId)};
  hero.onpointercancel=()=>{start=null};
  hero.onpointerup=e=>{
   if(!start)return;
   const dx=e.clientX-start[0];
   if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(e.clientY-start[1])){suppress=true;selectTip(learnTipIndex+(dx<0?1:-1))}
   start=null;
  };
  hero.onclick=e=>{if(!suppress||!e.detail)visitLesson(tips[learnTipIndex]);suppress=false};
  hero.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();selectTip(learnTipIndex+(e.key==='ArrowRight'?1:-1))}};
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-learn-hydration'))return openHydration('learn');
   const key=b.dataset.lesson||b.dataset.eatLearnTopic;if(key)visitLesson(key);
  };
  showDestination(titles.learn,null,[root]);
 };
 function showKitchenLesson(key){
  const [title,picture,headline,rows,action]=kitchenLessons[key];
  const root=document.createElement('section');root.className='ez-school ez-lesson ez-'+key;
  const actions={
   create:['Create meal',()=>startFoodMealBuilder()],cookbook:['Open My Cookbook',openCookbook],
   diary:['Open food diary',()=>openDestination('diary')],log:['Open food log','data-go="custom-food"'],
   progress:['View progress','data-go="progress"'],weight:['View weigh-ins','data-home-focus="weight"']
  };
  const demo='<section class="ez-demo"><h4>Try it with oats</h4><p>Example label · 150 kcal per 40 g</p><div>'+[40,60,80].map(g=>'<button type="button" data-oats="'+g+'">'+g+' g</button>').join('')+'</div><output aria-live="polite"></output></section>';
  const extra={macros:'basics',track:'grams',prep:'practical',out:'practical',reset:'goal'}[key];
  root.innerHTML=art(picture)+'<h3>'+headline+'</h3>'+(key==='grams'?demo:'')+
   rows.map(([label,copy,next],i)=>{
    const item='<div><strong>'+label+'</strong><p>'+copy+'</p></div>';
    if(next)return '<button class="ez-row" type="button" data-lesson="'+next+'">'+art(kitchenLessons[next][1])+item+'<span>›</span></button>';
    return '<article class="ez-row"><b>'+(i+1)+'</b>'+item+'</article>';
   }).join('')+
   (key==='method'?'<p class="ez-note">One day is only part of the picture.</p>':'')+
   (key==='weigh'?'<a class="ez-source" href="https://www.england.nhs.uk/long-read/how-to-record-your-weight/" target="_blank" rel="noopener noreferrer">NHS England · Recording your weight ↗</a>':'')+
   (key==='grams'?'<a class="ez-source" href="https://www.fda.gov/food/nutrition-facts-label/serving-size-nutrition-facts-label" target="_blank" rel="noopener noreferrer">FDA · Serving sizes ↗</a>':'')+
   (extra?'<button class="ez-source" type="button" data-lesson="'+extra+'">'+(kitchenLessons[extra]?.[0]||eatLearnTopics.find(t=>t.id===extra).title)+' →</button>':'')+
   (action?'<button type="button" class="ez-cta" '+(typeof actions[action][1]==='string'?actions[action][1]:'')+'>'+actions[action][0]+' →</button>':'');
  if(action&&typeof actions[action][1]==='function')root.querySelector('.ez-cta').onclick=actions[action][1];
  root.onclick=e=>{const next=e.target.closest('[data-lesson]');if(next)visitLesson(next.dataset.lesson)};
  if(key==='grams'){
   const buttons=root.querySelectorAll('[data-oats]');
   function portion(b){
    buttons.forEach(el=>el.setAttribute('aria-pressed',String(b===el)));
    const servings=Number(b.dataset.oats)/40;
    root.querySelector('output').textContent=servings*150+' kcal · '+servings+(servings===1?' serving':' servings');
   }
   buttons.forEach(b=>b.onclick=()=>portion(b));portion(buttons[1]);
  }
  showDestination(title,null,[root],'learn');
 }
 const openHydration=(origin)=>{
  hydrationOrigin=origin;
  hydrationDay=foodDate();
  openDestination('hydration');
 };
 const showHydration=()=>{
  const details=document.createElement('div');
  details.className='hydration-page';
  details.innerHTML='<section class="hydration-tracker"><div class="hydration-date"><label for="hydration-day">Log date</label><input id="hydration-day" type="date" max="'+foodDate()+'" value="'+hydrationDay+'"></div>'+
   hydrationLogMarkup(false)+'<details class="hydration-settings"><summary>Change serving size</summary><form><fieldset class="hydration-units"><legend>Unit</legend><label><input type="radio" name="unit" value="ml"> mL</label><label><input type="radio" name="unit" value="oz"> fl oz</label></fieldset><label>Quick-add serving <input name="serving" required type="number" inputmode="decimal" step="any" min="0.1"></label><label>Daily goal (optional) <input name="goal" type="number" inputmode="decimal" step="any" min="0.1"></label><button type="submit">Save settings</button><p role="status"></p></form></details><details class="hydration-history"><summary>View drinks logged</summary><div class="hydration-entries"></div></details></section>'+
   '<div class="hydration-banners">'+hydrationGuides.map(guide=>hydrationBanner(guide.title,hydrationPhoto(guide.id),'data-hydration-guide="'+guide.id+'"')).join('')+'</div>';
  const refresh=bindHydrationLog(details,()=>hydrationDay);
  details.querySelector('#hydration-day').addEventListener('change',event=>{
   const date=event.target.value;
   if(validPlanDate(date)&&date<=foodDate())hydrationDay=date;
   event.target.value=hydrationDay;
   refresh();
  });
  const form=details.querySelector('form'),fields=form.elements,settings=cleanHydration(state.hydration);
  const inputValue=(amount,unit)=>amount?String(Math.round((unit==='oz'?amount/hydrationOzMl:amount)*100)/100):'';
  let unit=settings.unit;
  fields.unit.value=unit;
  fields.serving.value=inputValue(settings.serving,unit);
  fields.goal.value=inputValue(settings.goal,unit);
  const toMl=(value,from)=>Math.round(Number(value)*(from==='oz'?hydrationOzMl:1));
  form.addEventListener('change',event=>{
   if(event.target.name!=='unit')return;
   for(const field of [fields.serving,fields.goal])if(field.value)field.value=inputValue(toMl(field.value,unit),fields.unit.value);
   unit=fields.unit.value;
  });
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const serving=toMl(fields.serving.value,unit),goal=toMl(fields.goal.value,unit);
   const status=form.querySelector('[role=status]');
   if(!Number.isSafeInteger(serving)||serving<=0||!Number.isSafeInteger(goal)||(fields.goal.value&&goal<=0)){
    status.textContent='Enter a positive serving and an optional positive goal.';
    return;
   }
   if(!updateCollection('hydration',{...cleanHydration(state.hydration),serving,goal,unit})){
    status.textContent='Could not save settings. Try again.';
    return;
   }
   status.textContent='Settings saved.';
   refresh();
  });
  details.querySelector('.hydration-banners').addEventListener('click',event=>{
   const id=event.target.closest('[data-hydration-guide]')?.dataset.hydrationGuide;
   if(!id)return;
   hydrationGuide=hydrationGuides.find(guide=>guide.id===id);
   openDestination('hydration-guide');
  });
  showDestination('Hydration',null,[details],hydrationOrigin);
 };
 const showHydrationGuide=()=>{
  const guide=hydrationGuide;
  const points=document.createElement('section');
  points.className='hydration-guide-points';
  const symbols={water:['temperature','joints','fat'],fluids:['fat','cup','bowl'],habit:['calendar','eye','refill']};
  points.innerHTML=guide.points.map(([title,copy],index)=>
   '<article><span class="hydration-point-icon">'+icon(symbols[guide.id][index])+'</span><div><h3>'+safe(title)+'</h3><p>'+safe(copy)+'</p></div></article>').join('')+
   '<a href="'+guide.url+'" target="_blank" rel="noopener noreferrer"><span class="hydration-point-icon">'+icon('notebook')+'</span><div><strong>Learn more ↗</strong><p>'+safe(guide.source)+'</p></div></a>';
  const banner=document.createElement('div');
  banner.className='hydration-guide-banner ez-school ez-hydro';
  banner.style.setProperty('--hydration-guide-photo','url("./'+hydrationPhoto(guide.id)+'")');
  banner.innerHTML=art(7)+'<h3>'+safe(guide.title)+'</h3>';
  showDestination('Hydration',null,[banner,points],'hydration');
 };

 const showLearnTopic=()=>{
  if(kitchenLessons[learnTopic.id])return showKitchenLesson(learnTopic.id);
  const guides=document.createElement('div');
  guides.className='eat-learn-guides';
  const target=window.Capacitor?.isNativePlatform?.()?'':' target="_blank"';
  guides.innerHTML=learnTopic.guides.map(([title,summary,source,url],index)=>
   '<details'+(index===0?' open':'')+'><summary>'+safe(title)+'</summary><p>'+safe(summary)+'</p>'+
   '<a href="'+safe(url)+'"'+target+' rel="noopener noreferrer" referrerpolicy="no-referrer">'+safe(source)+' '+icon('arrow')+'</a></details>'
  ).join('');
  const suggestions={
   basics:[0,'New to labels? Start with the serving size. It tells you what the numbers apply to.'],
   goal:[0,'Training for strength? Start with the protein guide and pick one meal you can build on.'],
   styles:[0,'Start with the Mediterranean guide, then compare how the other styles fit foods you already enjoy.'],
   practical:[1,'Before you shop, look at what you already have. One ingredient can do double duty.'],
   research:[1,'Curious about how a food study works? Start with the feeding trial and see what researchers actually compared.']
  };
  const [index,message]=suggestions[learnTopic.id];
  const tip=document.createElement('section');
  tip.className='eat-learn-coach';
  tip.setAttribute('aria-label','Tips from your chef');
  tip.innerHTML='<img src="./brand/eat-chef-companion.webp" alt="" width="112" height="112"><div><p>'+safe(message)+'</p>'+
   '<div class="eat-learn-coach-actions"><button type="button">'+safe(learnTopic.guides[index][0])+' '+icon('arrow')+'</button></div></div>';
  tip.querySelector('button').addEventListener('click',()=>{
   const guide=guides.children[index],summary=guide.querySelector('summary');
   guide.open=true;
   summary.focus({preventScroll:true});
   guide.scrollIntoView({block:'start'});
  });
  const hero=document.createElement('div');
  hero.className='ez-school ez-reading';
  hero.innerHTML=kitchenArt(learnTopic.id);
  tip.querySelector('img').remove();
  tip.classList.add('ez-reading-tip');
  tip.querySelector('p').insertAdjacentHTML('beforebegin','<strong>Chef’s tip</strong>');
  showDestination(learnTopic.title,null,[hero,guides,tip],'learn');
  screen.querySelector('.eat-destination').classList.add('ez-article');
 };

 const labelIntake=(intake,today)=>{
  intake.querySelector('h3').textContent=today?'Today’s intake':'Daily intake';
  for(const macro of ['protein','carbs','fat'])intake.querySelector('.macro-'+macro+'>span').insertAdjacentHTML('afterbegin',icon(macro));
 };

 const showInsights=(intake,day,message,today)=>{
  labelIntake(intake,today);
  intake.querySelector('.eat-targets-open').remove();
  intake.querySelector('.category-background-open')?.remove();
  const days=Array.from({length:7},(_,i)=>{
   const date=datePlus(day,i-6),summary=foodSummary(date);
   const label=new Date(date+'T12:00:00').toLocaleDateString(undefined,{weekday:'short'});
   return {label,value:summary.entries.length&&!summary.missing[0]?summary.totals[0]:null};
  });
  const scale=Math.max(1,...days.map(d=>d.value??0));
  const content=document.createElement('div');
  content.className='eat-insights-content';
  content.innerHTML='<div class="eat-insights-chef"><img src="./brand/eat-chef-companion.webp" width="112" height="112" alt="Chef companion"><p>'+safe(message)+'</p></div>'+
   '<section class="eat-insights-trends"><h3>Last 7 days</h3><p>Calories logged</p><ul class="eat-insights-chart" aria-label="Calories logged for the last seven days">'+
   days.map(({label,value})=>'<li><div class="eat-insights-bar-area">'+
    (value===null?'<span class="eat-insights-dash" aria-hidden="true">—</span>':'<span class="eat-insights-bar" style="--eat-bar:'+Math.max(2,value/scale*100)+'%" aria-hidden="true"></span>')+
    '</div><span>'+safe(label)+'</span><small>'+ (value===null?'<span class="visually-hidden">No complete total</span><span aria-hidden="true">—</span>':Math.round(value).toLocaleString()+'<span class="visually-hidden"> kcal</span>')+'</small></li>').join('')+
   '</ul></section><button type="button" class="eat-insights-diary">'+icon('clipboard')+' Open '+safe(kitchenTitle())+' '+icon('arrow')+'</button>';
  const chef=content.querySelector('.eat-insights-chef');
  chef.after(intake);
  const todayFood=foodSummary(day),goals=target(day);
  const focus=today&&macroHint({food:todayFood,goals},[macroCompletion(todayFood.totals,goals)]);
  const meal=today&&state.sleepSpace?.ghost!==false&&!focus?.incomplete&&EzpzCoach.idea(todayFood,goals);
  if(meal&&(!focus?.near||focus.key===(meal.key||'protein'))){
   const [kcal,protein,carbs,fat]=meal.macros;
   const nutrient=meal.key||'protein';
   const effect=meal.after?'That would leave '+meal.after+' g to your '+nutrient+' goal.':'That would cover your remaining '+nutrient+'.';
   const tip=document.createElement('button');
   tip.type='button';tip.className='chef-match';tip.dataset.quickOpen=meal.i;
   const d=EzpzCoach.today();
   const prompt=d.trained?'Post-workout idea':d.short?'Short night? Here’s a meal idea':'Chef’s pick';
   tip.innerHTML='<small>'+prompt+'</small><strong>'+safe(meal.name)+' ›</strong><span>One serving · '+kcal+' kcal</span><span>'+protein+' g protein · '+carbs+' g carbs · '+fat+' g fat</span><small>'+effect+'</small>';
   chef.after(tip);
  }
  content.querySelector('.eat-insights-diary').addEventListener('click',()=>openDestination('diary'));
  showDestination(titles.insights,null,[content]);
 };

 eat=function(){
  renderEat();
  const banner=screen.querySelector('.eat-photo-banner');
  const diary=screen.querySelector('.food-diary');
  const saved=screen.querySelector('.quick-meals');
  const planner=screen.querySelector('.eat-planner');
  const recipesHeading=screen.querySelector('.recipe-discovery');
  const day=diaryDay(),today=day===foodDate();
  const intake=diary.querySelector('.food-diary-overview');
  const plan=plannedMeals()[day]||{};
  const slots=planMealSlots(plan).filter(slot=>plannedRecipe(plan[slot]));
  const summary153=foodSummary(day),goals153=target(day);
  const history201=today&&summary153.entries.length?chefWeek201(day):[];
  const note201=diary.querySelector('.kcal-note.kcal-over span');
  if(note201&&calorieAwareness(summary153,goals153,day)?.level===1){
   const context=chefWeekNote201(history201);
   if(context&&note201.lastChild.nodeType===3)note201.lastChild.textContent=context;
  }
  const insight=eatChefInsight(summary153,goals153,slots.length,today,recentFoodEntries().length>0);
  if(destination==='insights'){
   showInsights(intake,day,insight,today);
   return;
  }
  if(destination==='diary'){
   showDestination(kitchenTitle(),'home-images/nutrition.jpg',[diary.parentElement]);
   let advice=null;
   if(today&&state.sleepSpace?.ghost!==false&&summary153.entries.length){
    advice=chefAdvice201(summary153,goals153,history201,chefMenu201);
   }
   mountKitchen(diary,day,plan,slots,summary153,advice,picks=>{
    mealFilter='all';mealFocus='all';cookbookRecipeFilter='';cookbookSaveCategory='';
    openDestination('recipes',picks);
   });
   const empty=diary.querySelector('.food-log-empty');
   kitchenRows200(diary,summary153);
   if(empty)empty.textContent='Your next meal starts here';
   const shortcuts=document.createElement('div');shortcuts.className='start189';
   diary.querySelector('.tabs187').before(shortcuts);
   {
    for(const [label,mark,go] of [
     ['Favorites','☆',()=>{mealQuickView='favourites';tab='custom-food';render();foodFlowTab('saved')}],
     ['Recipes',icon('chef'),()=>openDestination('recipes')],
     ['Cookbook',icon('notebook'),openCookbook]
    ]){
     const link=document.createElement('button');
     link.type='button';link.innerHTML='<span aria-hidden="true">'+mark+'</span>'+label;
     link.onclick=go;shortcuts.append(link);
    }
   }
   return;
  }
  if(destination==='recipes'){
   const sections=[...screen.children].slice([...screen.children].indexOf(recipesHeading));
   browseRecipes(recipesHeading,sections);
   return;
  }
  if(destination==='hydration'){showHydration();return}
  if(destination==='hydration-guide'){showHydrationGuide();return}
  if(destination==='learn'){showLearn();return}
  if(destination==='learn-topic'){showLearnTopic();return}
  if(destination==='cookbook'){
   cookbookSaveCategory=cookbookMode==='section'?cookbookCategory:'';
   if(cookbookMode!=='section'){showCookbookCategories();return}
   saved.open=true;
   const actions=document.createElement('div');
   actions.className='cookbook-actions';
   actions.innerHTML=mealPlacement?'<button type="button" data-cookbook-browse>← Back to Add food</button>':'<button type="button" data-cookbook-browse>Browse recipes</button><button type="button" data-cookbook-create>＋ Create meal</button>';
   const name=cookbookCategories().find(row=>row.id===cookbookCategory)?.name||'All saved';
   showDestination(name,cookbookCover,[actions,saved],'cookbook');

   if(!mealPlacement&&cookbookCategory){
    const launch=cookbookExportControl(cookbookCategory);
    if(launch)actions.after(launch);
   }
   paintCookbook();
   return;
  }
  banner.querySelector('p').remove();
  banner.insertAdjacentHTML('afterbegin','<img class="eat-hub-brand" src="./brand/ezpz-c1-lockup.png" width="100" height="29" alt="EZPZ Fitness">');
  banner.insertAdjacentHTML('beforeend','<div class="eat-hub-header-actions"><button type="button" data-eat-shortcut="date" aria-label="Select food diary date">'+icon('calendar')+'</button><details class="eat-hub-settings"><summary aria-label="Eat settings">'+icon('gear')+'</summary><div><button type="button" data-go="nutrition-targets">Adjust targets</button></div></details></div>');
  const settings=banner.querySelector('.eat-hub-settings>div');
  for(const coverButton of [banner,diary].map(el=>el.querySelector('.category-background-open'))){
   if(coverButton)settings.append(coverButton);
  }
  banner.querySelector('h2').innerHTML='<button type="button" data-eat-shortcut="overview" aria-label="Eat overview">'+pillarTitle('eat','Eat')+'</button>';

  const hub=document.createElement('section');
  hub.className='eat-hub';
  hub.innerHTML='<div class="eat-hub-carousel" role="group" aria-label="Swipe to explore Eat">'+cards.map(([id,title,copy,symbol])=>id==='hydration'?
   '<div class="eat-hub-slide hydration-slide" tabindex="-1" aria-label="Hydration">'+hydrationLogMarkup(true)+'</div>':
   '<button type="button" class="eat-hub-slide" data-eat-shortcut="'+id+'"'+
   ' style="--eat-cover:url('+safe(new URL(id==='shopping'?'home-images/nutrition.jpg':'home-images/eat-cover-'+id+'.webp',document.baseURI).href)+')">'+
   icon(symbol)+'<strong>'+title+'</strong><small>'+copy+'</small>'+
   (id==='recipes'?'<span class="eat-hub-play">'+icon('play')+'</span>':'')+'</button>').join('')+'</div>'+
   '<div class="eat-hub-companion">'+shortcut('plan','Plan','clipboard')+shortcut('insights','Insights','bars')+
   '<span class="chef148"><button type="button" class="eat-hub-ghost" aria-label="Open '+safe(kitchenTitle())+'" ><img src="./brand/eat-chef-companion.webp" alt="" width="112" height="112"></button><button type="button" class="eat-hub-ghost rotate148" data-ghost-next aria-label="Another thought">'+EzpzCoach.nextMarkup()+'</button></span>'+
   shortcut('recipes','Recipes','chef')+shortcut('diary',state.sleepSpace?.ghost===false?'Diary':'Kitchen','notebook')+'</div>'+
   '<button type="button" class="eat-hub-insight" data-eat-shortcut="insights" aria-label="'+safe(insight+' Open Eat Insights')+'"><span aria-hidden="true">✦</span><span><strong>Your Eat Insight</strong><small aria-live="polite">'+safe(insight)+'</small></span>'+icon('arrow')+'</button>';
  diary.prepend(hub);

  const log=diary.querySelector('.diary-log-action');
  const calories=slots.reduce((sum,slot)=>sum+plannedMealNutrition(plan[slot],planPortion(plan,slot))[0],0);
  const previewSlots=slots.slice(0,3);
  const thumbnails=previewSlots.map(slot=>{
   const ref=plan[slot],meal=plannedRecipe(ref);
   const photo=meal.photo||(Number.isInteger(ref)&&ref<6?'./meal-images/meal-'+ref+'.jpg':null);
   return '<span class="eat-hub-plan-meal">'+plannerEntryThumb(photo,'')+
    '<span class="eat-hub-plan-meal-name">'+safe(meal.name)+'</span></span>';
  }).join('');
  planner.innerHTML='<span class="eat-hub-plan-label">'+icon('clipboard')+'<span><strong>'+
   (diaryDay()===foodDate()?'Today’s plan':'Selected day’s plan')+'</strong><small>'+
   (slots.length?slots.length+(slots.length===1?' meal':' meals')+' · '+Math.round(calories).toLocaleString()+' kcal':'No meals planned')+
   '</small></span>'+icon('arrow')+'</span>'+ (thumbnails?'<span class="eat-hub-plan-photos" style="--eat-plan-columns:'+previewSlots.length+'">'+thumbnails+'</span>':'');
  hub.append(intake,log,planner);
  log.insertAdjacentHTML('beforeend',shortcut('quick','Quick Log','bolt')+shortcut('barcode','Barcode','barcode')+shortcut('create','Create meal','chef'));
  labelIntake(intake,today);
  screen.replaceChildren(banner,hub);

  const thought=hub.querySelector('.eat-hub-insight'),chef=hub.querySelector('.eat-hub-ghost');
  const due=today&&state.sleepSpace?.ghost!==false&&!EzpzCoach.offered('home.mealDue')&&EzpzCoach.dueMeal(new Date());
  const awareness=today&&calorieAwareness(summary153,goals153,day);
  const focus=today&&state.sleepSpace?.ghost!==false&&macroHint({food:summary153,goals:goals153},[macroCompletion(summary153.totals,goals153)]);
  if(awareness?.level){
   thought.dataset.eatShortcut='diary';
   thought.querySelector('strong').textContent='Open '+kitchenTitle();
   thought.setAttribute('aria-label','Open '+kitchenTitle()+'. '+insight);
  }else if(focus?.key&&focus.key!=='protein'&&EzpzCoach.protein(summary153,goals153)?.left===0&&EzpzCoach.idea(summary153,goals153)){
   thought.dataset.eatShortcut='insights';
   thought.querySelector('strong').textContent='See a recipe for your '+focus.key+' goal';
   thought.setAttribute('aria-label',thought.querySelector('strong').textContent+'. '+insight);
  }else if(focus?.near||focus?.incomplete){
   thought.dataset.eatShortcut='diary';
   thought.querySelector('strong').textContent=focus.title;
   thought.setAttribute('aria-label',focus.title+'. '+insight+' Open '+kitchenTitle()+'.');
  }else if(due&&!awareness?.level){
   EzpzCoach.offer('home.mealDue');
   thought.dataset.eatShortcut='plan';
   thought.querySelector('strong').textContent='Open meal plan';
   const line=EzpzCoach.say('home.mealDue',{meal:due});
   thought.querySelector('small').textContent=line;
   thought.setAttribute('aria-label','Open meal plan. '+line);
  }
  chef.onclick=()=>{rememberHub(chef);diarySelectedDate=foodDate();openFoodDiary()};
  hub.querySelector('.rotate148').addEventListener('click',()=>{
   EzpzCoach.nextTap();
   const topics=[
    ['insights','Your Eat Insight',insight],
    ['diary','Open '+kitchenTitle(),foodSummary(day).entries.length?'Your diary has today’s entries ready to review.':EzpzCoach.say('eat.empty')],
    ['cookbook','Open My Cookbook',cookbookIds208().length?'Your saved recipes have a home in My Cookbook.':EzpzCoach.say('eat.cookbook')]
   ];
   const [id,label,line]=topics[(topics.findIndex(row=>row[0]===thought.dataset.eatShortcut)+1)%topics.length];
   thought.dataset.eatShortcut=id;
   thought.querySelector('strong').textContent=label;
   thought.querySelector('small').textContent=line;
   thought.setAttribute('aria-label',label+'. '+line);
  });

  const carousel=hub.querySelector('.eat-hub-carousel');
  const slides=[...carousel.children];
  bindHydrationLog(carousel.querySelector('.hydration-slide'),foodDate);
  const centerSlide=()=>{carousel.scrollLeft=slides[selected].offsetLeft-(carousel.clientWidth-slides[selected].offsetWidth)/2};
  const syncSelection=()=>{
   const midpoint=carousel.scrollLeft+carousel.clientWidth/2;
   selected=slides.reduce((nearest,slide,i)=>{
    const distance=(item)=>Math.abs(item.offsetLeft+item.offsetWidth/2-midpoint);
    return distance(slide)<distance(slides[nearest])?i:nearest;
   },0);
   slides.forEach((slide,i)=>{
    slide.classList.toggle('is-centered',i===selected);
    if(i===selected)slide.setAttribute('aria-current','true');
    else slide.removeAttribute('aria-current');
   });
  };
  centerSlide();
  syncSelection();
  carousel.addEventListener('scroll',syncSelection,{passive:true});
  carousel.addEventListener('keydown',event=>{
   if(event.defaultPrevented||event.target.closest('input,textarea,select,[contenteditable]'))return;
   if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
   event.preventDefault();
   selected=Math.max(0,Math.min(slides.length-1,selected+(event.key==='ArrowRight'?1:-1)));
   centerSlide();
   syncSelection();
   slides[selected].focus({preventScroll:true});
  });

  const actions={
   overview:()=>window.scrollTo(0,0),
   hydration:()=>openHydration('hub'),
   diary:()=>openDestination('diary'),
   date:()=>{openDestination('diary');openAppCalendar(screen.querySelector('#diary-date'))},
   shopping:()=>{tab='shopping';render();window.scrollTo(0,0)},
   plan:()=>planner.click(),
   recipes:()=>openDestination('recipes'),
   insights:()=>openDestination('insights'),
   learn:()=>openDestination('learn'),
   cookbook:openCookbook,
   quick:()=>{
    tab='custom-food';
    const favorites=quickMealEntries('favourites').length;
    mealQuickView=favorites?'favourites':'recent';
    const saved=favorites||recentFoodEntries().length;
    render();
    foodFlowTab(saved?'saved':'foods');
   },
   barcode:()=>{tab='custom-food';render();screen.querySelector('[data-barcode-open]')?.click()},
   create:()=>startFoodMealBuilder()
  };
  for(const root of [banner,hub])root.addEventListener('click',event=>{
   const button=event.target.closest('[data-eat-shortcut]');
   if(!button)return;
   if(['diary','date','recipes','insights','learn','cookbook','hydration'].includes(button.dataset.eatShortcut))rememberHub(button);
   actions[button.dataset.eatShortcut]();
  });
 };
}
decorateEatHub();


// Keep every scanner flow and add the same visual cue wherever its camera opens.
function decorateEatScanner(){
 const decorate=decorateBarcodeScanner;
 decorateBarcodeScanner=function(scanner){
  decorate(scanner);
  scanner.classList.add('eat-scanner');
  scanner.querySelector('.food-camera-stage').insertAdjacentHTML('afterend',
   '<div class="eat-scanner-tip"><img src="./brand/eat-chef-companion.webp" alt="" width="54" height="54">'+
   '<p>Line up the barcode and hold still. If the wrapper shines, tilt it a little.</p></div>');
 };
}
decorateEatScanner();

// The chef reads the selected diary day and the current draft. A visit keeps one
// line until its context changes, so typing and list redraws never cycle the tip.
const foodChefLines = {
 empty: [
  'Search by food name or scan the package. I’ll help with the portion.',
  'Start with whatever’s on your plate. I’ll keep the fork out of your way.',
  'Logging a packaged snack? The barcode is a handy shortcut.',
  'A homemade bowl can go in ingredient by ingredient. One bowl, one log.',
  'Know the numbers already? Manual entry is my express lane.',
  'Had one of your usuals? Try Recent under Saved.',
  'Logging an app recipe? Open Recipes and pick the portion you had.',
  'Try a simple name like yogurt or rice. The search box speaks pantry.',
  'One food is a fine place to start. The chef hat is optional.'
 ],
 draft: [
  'Your meal draft is here. Review it whenever you’re happy with the portions.',
  'Still building that plate? Search for the next ingredient here.',
  'Got a splash of dressing or a side to add? It can join the same meal.',
  'Draft assembled. My fork is ready whenever you are.',
  'You can check each portion in the meal review before logging.',
  'Adding a packaged ingredient? Scan it right into this meal.',
  'This meal is in the tray. You can take a look before saving.',
  'One dish, several ingredients. The meal review brings them together.',
  'If this is a regular, you can save it for later from the review.'
 ],
 partial: [
  'Some entries have incomplete nutrition. The diary still keeps what you logged.',
  'A blank nutrient is an unknown. My fork doubles as a detective badge.',
  'Only have the package numbers? Manual entry is there when you want it.',
  'Some imported entries only have calories. The diary shows the details it received.',
  'Take a look at the package serving size if you want to fill in an entry.',
  'You can add the rest of the meal even if one item has limited details.',
  'The food name and portion can still help you recognize what you logged.',
  'If two entries look alike, the brand on the package can help you pick.',
  'The label for the product you used can clarify a missing number.'
 ],
 protein: [
  'If protein’s on your mind for your next meal, beans or lentils could fit.',
  'Building your next bowl? Tofu or edamame could join the cast.',
  'Want a protein option for later? Greek yogurt can go sweet or savory.',
  'If you’re making a snack anyway, yogurt and berries is one option.',
  'Planning another meal? Eggs or beans can be an easy starting point.',
  'If you want a protein option, try searching Recipes by an ingredient you have.',
  'Making soup later? Lentils could make a guest appearance.',
  'If fish is your thing, canned tuna can go into a sandwich or a bowl.',
  'A protein option for a meal you’re already planning could be cottage cheese or tofu.'
 ],
 logged: [
  'You’ve got food logged already. If you’re adding a regular, peek at Recent.',
  'Your diary has a start. Add whatever belongs with this meal.',
  'Same breakfast again? Recent can save you a little typing.',
  'Cooking from last night’s leftovers? Choose the portion you had this time.',
  'If this meal is new, search ingredients or try a recipe. I’ll do the tally.',
  'Favorite a regular from Saved and it’ll be easier to find next time.',
  'Logging a second helping? You can adjust its amount in the meal review.',
  'If it’s the same brand as last time, look in Recent before grabbing the package.',
  'Mixed plate? You can add the items to one meal and review them together.'
 ],
 history: [
  'You’re logging to a past day. Use the portion you remember.',
  'Adding a meal from an earlier day? Recent can help you find a familiar dish.',
  'Yesterday’s leftovers sometimes become yesterday’s paperwork. I can tally the portion.',
  'If you have the package handy, a scan can help fill in that earlier entry.',
  'You can check the selected day in the meal review before saving.',
  'Remaking a past plate in the diary? Add its ingredients to the same meal.',
  'If you cooked from an app recipe, look it up by name or ingredient.',
  'A saved meal can be a starting point. Use the amount you had that day.',
  'Adding a past snack? Manual entry works if you already have the label numbers.'
 ]
};

function foodChefContext(summary, proteinGoal, isToday, draftCount) {
 if (draftCount) return 'draft';
 if (!isToday) return 'history';
 if (!summary.entries.length && !summary.diaryEntries.length) return 'empty';
 if (!summary.entries.length || summary.missing.some(Boolean)) return 'partial';
 if (Number.isFinite(proteinGoal) && proteinGoal > 0 && summary.totals[1] < proteinGoal * .75) return 'protein';
 return 'logged';
}

const foodChefPicks = new Map();
function ingredientArt186(food){
 const art=scannedFoodIllustration(food[1].replace(/, raw$/i,'').replace(/^yogurt, greek, plain.*$/i,'plain greek yogurt'));
 return personalPhoto(scannedFoodPhoto(food))||(art?'./fitness-app/food-details/'+art+'.webp':kitchenArt200(food[1]));
}
function recentIngredients186(){
 const seen=new Set(),items=[];
 const rows=foodEntries().filter(e=>e.ingredientPortion&&validDiaryDay(e.date)).reverse().sort((a,b)=>b.date.localeCompare(a.date));
 for(const e of rows){
  const {food,amount}=e.ingredientPortion;
  if(!Array.isArray(food)||food.length<6||(food[7]==='off'&&typeof food[0]!=='string')||typeof food[1]!=='string'||!food.slice(2,6).every(n=>Number.isFinite(n)&&n>=0)||!Number.isFinite(amount))continue;
  const grams=Math.round(amount*e.servings*1000)/1000;
  if(!Number.isFinite(grams)||grams<.1||grams>10000)continue;
  const key=JSON.stringify([food[1].trim().toLowerCase(),food[6]||'g',scannedFoodBarcode(food)]);
  if(seen.has(key))continue;
  seen.add(key);items.push({food,grams,kcal:e.macros[0]});

 }
 return items;
}
function setupFoodHome186(root){
 root.dataset.kitchen=kitchenScene207(new Date().getHours());
 root.querySelector("#log-recipe-search").placeholder="Search recipes…";
 const mini=document.createElement("span");mini.className="mini207";mini.setAttribute("aria-hidden","true");
 root.querySelector(".food-chef img")?.replaceWith(mini);
 kitchenPicker199(root);
 const heading=root.querySelector('#food-find-view header'),source=root.querySelector('#food-find-view>.food-source-info');
 if(source){
  const info=document.createElement('button');
  info.type='button';info.className='source186';info.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v.2"/></svg>';info.setAttribute('aria-label','Food data');
  info.onclick=()=>sheet150('Food data',source.querySelector('p').outerHTML);
  heading.append(info);source.remove();
 }
 if(mealPlacement||mealBuilderActive)return;
 const shelf=document.createElement('section');
 shelf.className='recent186';
 root.querySelector('.food-chef').after(shelf);
 let last=null;
 root.updateRecents=()=>{
  if(last===state.foodLog||(!state.foodLog&&last))return;
  last=state.foodLog||[];
  const items=recentIngredients186();
  shelf.hidden=!items.length;
  shelf.innerHTML='<h3>Recently logged</h3>';
  let shown=0;
  const more=document.createElement('button');
  more.type='button';more.className='more202';more.textContent='Show more';
  const reveal=()=>{
   const first=shown;
   for(const {food,grams,kcal} of items.slice(shown,shown+6)){
   shown++;
   const button=document.createElement('button');
   button.type='button';
   button.innerHTML='<img alt="" width="46" height="42"><span><strong>'+safe(food[1])+'</strong><small>'+grams+' '+(food[6]==='ml'?'mL':'g')+'</small></span><b>'+kcal+' kcal</b><span aria-hidden="true">›</span>';
   button.querySelector('img').src=ingredientArt186(food);
   const short=kitchenLabel200(food[1]);
   button.querySelector('strong').textContent=short.title;
   if(short.detail)button.querySelector('small').prepend(short.detail+' · ');
   button.onclick=()=>{
    showIngredientAmount([...food]);
    const input=document.getElementById('ingredient-amount');
    input.value=String(grams);previewIngredientAmount();input.blur();
   };
   shelf.append(button);
   if(first&&shown===first+1)button.focus({preventScroll:true});
   }
   if(shown<items.length)shelf.append(more);
   else more.remove();
  };
  more.onclick=reveal;
  reveal();
 };
 root.updateRecents();
}
function guide186(summary,goals){
 if(!summary.entries.length&&!summary.diaryEntries.length)return 'Search, scan a barcode or enter nutrition by hand.';
 if(!summary.entries.length||summary.missing.some(Boolean))return '';
 const score=eatScore(summary,goals);
 return score===100?'All nutrition goals achieved!':macroHint({food:summary,goals},[score])?.line||'';
}

function refreshFoodChef(root, advance = false) {
 root?.updateRecents?.();
 const message = root?.querySelector('.food-chef-message');
 if (!message) return;
 const date = diaryDay();
 const context = foodChefContext(foodSummary(date), target(date).protein, date === foodDate(), ingredientRows.length);
 if(root.updateRecents&&date===foodDate()&&!ingredientRows.length){
  const hint=guide186(foodSummary(date),target(date));
  if(hint){message.dataset.context='guide';message.textContent=hint;return}
 }
 const lines = foodChefLines[context];
 if (!advance && message.dataset.context === context) return;
 const last = foodChefPicks.get(context);
 const index = last === undefined ? Math.floor(Math.random() * lines.length) : (last + 1) % lines.length;
 foodChefPicks.set(context, index);
 message.dataset.context = context;
 message.textContent = lines[index];
}

const mealBuilderTips={
 empty:[
  'Start with what’s already in the fridge. Leftovers love a comeback.',
  'Start with your main ingredient. My chef hat can wait.',
  'A few ingredients are plenty. This isn’t a cooking competition.',
  'Tap Add ingredients to search or scan whatever’s on the counter.',
  'Same lunch again? Give it a name you’ll recognize next time.',
  'Yesterday’s rice is volunteering for another shift.',
  'Start with the ingredient you have the most of.',
  'A photo is optional. I promise my hat won’t judge.',
  'Got a package handy? Scan the barcode to get started.',
  'Use the cooked or raw entry that matches what you weighed.'
 ],
 named:[
  'Great name. Now let’s give it an ingredient list.',
  'Name sorted. What’s first into the bowl?',
  'That name will make it easier to find this meal again.',
  'The name is on the menu. The ingredients are next.',
  'A familiar staple is a fine place to start.',
  'Add the main ingredient first, then the extras.',
  'Making your usual? Use Saved to find ingredients you reuse.',
  'Give each ingredient the portion you actually used.',
  'Tap Add ingredients when the cutting board is ready.',
  'I’ve memorized the name. My next trick is letting you cook.'
 ],
 photo:[
  'Photo’s in. My chef hat is taking credit.',
  'Looking good. Let’s add what went into it.',
  'Photo sorted. The ingredient list goes next.',
  'Picture perfect enough for a ghost. Let’s add the food.',
  'That photo will help you spot this meal next time.',
  'The camera has done its part. Now for the portions.',
  'Chef’s portrait? Maybe later. Ingredients first.',
  'The photo can stay while you look for foods.',
  'Nice cover shot. Every great bowl starts somewhere.',
  'The photo is in place. Tap Add ingredients when you’re ready.'
 ],
 first:[
  'One ingredient in! Add a side or keep it simple.',
  'First ingredient added. Want to include the sauce too?',
  'Check the portion against what you actually used.',
  'If you used a cooking oil, add it with the amount you used.',
  'Add whatever else went into this portion.',
  'One ingredient is enough if that’s the whole meal.',
  'A splash, a spoon, a handful. Pick the closest portion you know.',
  'The first ingredient is in. Go back for another if you need one.',
  'Making another serving? Review the portions before logging.',
  'The ingredient list has officially left the cutting board.'
 ],
 review:[
  'Portions look right? Let’s log it.',
  'Check your portions. I’ll handle the imaginary dishes.',
  'You can tap a portion to adjust it before logging.',
  'Check that the meal name will make sense tomorrow.',
  'Making this again? Save it for next time.',
  'Everything in the bowl accounted for? You’re ready.',
  'Forgot a topping? Add another food brings you back to the picker.',
  'Double-check what’s in your portion, then you’re good to go.',
  'The numbers are on the screen. The chef is off the clock.',
  'Review the totals and log when you’re ready. No drumroll needed.'
 ]
};
const mealBuilderTipPicks=new Map();
function refreshMealBuilderGhost(){
 const form=document.getElementById('custom-food-form'),bubble=form?.querySelector('.meal-builder-ghost p');
 if(!bubble)return;
 const context=ingredientRows.length>1?'review':ingredientRows.length===1?'first':form.elements.namedItem('photoId')?.value?'photo':form.elements.namedItem('name')?.value.trim()?'named':'empty';
 if(bubble.dataset.context===context)return;
 const lines=mealBuilderTips[context],last=mealBuilderTipPicks.get(context);
 const index=last===undefined?Math.floor(Math.random()*lines.length):(last+1)%lines.length;
 mealBuilderTipPicks.set(context,index);
 bubble.dataset.context=context;
 const hasPhoto=Boolean(form.elements.namedItem('photoId')?.value);
 bubble.textContent=!hasPhoto&&context==='named'?EzpzCoach.say('eat.named'):
  !hasPhoto&&context==='first'?EzpzCoach.say('eat.photo'):lines[index];
}

document.addEventListener('click',event=>{
 const target=event.target;
 const stop=()=>{event.preventDefault();event.stopImmediatePropagation()};
 if(target.closest('[data-review-manual-meal]')){
  stop();
  const form=document.getElementById('custom-food-form');
  if(!form.reportValidity())return;
  showingManualMealReview=true;
  form.querySelector('.food-review-advanced').open=false;
  foodFlowView('review');
  return;
 }
 if(target.closest('[data-start-planned-builder]')){
  stop();mealBuilderActive=true;showingManualMealReview=false;
  document.querySelectorAll('#food-recipes-slot .recipe-action').forEach(label=>label.textContent='Add to meal →');
  document.getElementById('food-flow').dataset.mealBuilder='true';foodFlowView('review');return;
 }
 if(target.closest('#food-find-view header [data-go="eat"]')){
  if(foodManualMode)return;
  if(mealBuilderActive){stop();foodFlowView('review');return}
  if(mealPlacement){stop();leavePlannedFood();return}
 }
 if(target.closest('#food-review-view header [data-food-find]')&&mealBuilderActive&&!foodManualMode){
  stop();if(planMealReturn){planMealReturn();return}if(mealPlacement){mealBuilderActive=false;showPlannedFood()}else{mealBuilderActive=false;ingredientRows=[];tab='eat';render()}return;
 }
 if(target.closest('[data-planned-remove]')&&mealPlacement){
  stop();placeSelectedFood(null);return;
 }
 const saved=target.closest('[data-place-cookbook-food]');
 if(saved&&mealPlacement){
  stop();
  const food=quickMealEntries('saved')[Number(saved.dataset.placeCookbookFood)];
  if(!food)return;
  if(food.kind==='saved')placeSelectedFood(food.id);
  else{
   showPlannedFood();
   showIngredientAmount(['off-'+(food.barcode||''),food.name,...food.macros,food.basis||'g',food.source]);
  }
  return;
 }
 const add=target.closest('[data-place-recipe]');
 if(add&&mealPlacement){stop();placeSelectedFood(Number(add.dataset.placeRecipe));return}
 const recipeButton=target.closest('#food-recipes-slot [data-open-meal],.eat-destination-cookbook [data-open-meal]');
 if(!recipeButton||(!mealPlacement&&!mealBuilderActive))return;
 stop();
 const index=Number(recipeButton.dataset.openMeal),recipe=recipes[index];
 if(!recipe)return;
 if(mealPlacement&&!mealBuilderActive){placeSelectedFood(index);return}
 if(ingredientRows.length>=50)return;
 ingredientRows.push({food:['recipe-'+index,recipe.name,...nutrition(recipe.ingredients),'portion'],grams:100});
 const name=document.getElementById('custom-food-name');
 if(!name.value)name.value=recipe.name.slice(0,80);
 renderIngredientRows();foodFlowView('review');
},true);

// Kitchen picker. Share portion controls across saved items, recipes and food search.
function kitchenPicker199(root){
 const find=root.querySelector('#food-find-view');
 const direct=()=>!(mealBuilderActive||mealPlacement||customMealPlanContext||planMealReturn||ingredientRows.length);
 const cards=new WeakMap();
 function showLogged(id){
  lastRemoval=null;
  openFoodDiary();
  const note=document.createElement('div');
  note.className='saved160 logged199';note.setAttribute('role','status');
  note.innerHTML='<span>Meal logged ✓</span><button type="button">Undo</button>';
  note.querySelector('button').onclick=()=>{
   if(!foodEntries().some(x=>x.id===id)){note.remove();return}
   if(updateCollection('foodLog',foodEntries().filter(x=>x.id!==id))){note.remove();openFoodDiary()}
   else note.firstChild.textContent='Could not undo. Try again.';
  };
  screen.append(note);
  setTimeout(()=>note.remove(),8000);
 }
 function decorate(card,item,source,raw){
  if(!item||!card||cards.has(card))return;
  cards.set(card,item);
  raw=raw||item.measuredFood;
  const unit=item.basis||'portions',amount=!!item.basis;
  const quick=card.querySelector('.quick-meal-open');
  const details=card.querySelector('[data-quick-details]');
  if(quick&&item.kind==='recipe'&&!quick.querySelector('img')&&item.recipeIndex<6){
   const image=new Image();image.alt='';image.src='./meal-images/meal-'+item.recipeIndex+'.jpg';quick.prepend(image);
  }
  let thumb=card.querySelector('img');
  const url=thumb?.getAttribute('src');
  const photo=personalPhoto(item.photoId)||(raw&&ingredientArt186(raw))||
   (url&&url!==customFoodPhoto('plate').src?url:kitchenArt200(item.name));
  if(!thumb&&quick){thumb=new Image();thumb.alt='';quick.prepend(thumb)}
  if(thumb&&url!==photo)thumb.src=photo;
  if(thumb){
   thumb.classList.toggle('category200',photo.includes('/k200-')||photo.includes('cloche199'));
   thumb.onerror=()=>{thumb.onerror=null;thumb.classList.add('category200');thumb.src=kitchenArt200(item.name)};
  }
  const values=card.querySelector('.quick-meal-open small,[data-ingredient-food] small,.meal-list-info b');
  const ref=item.kind==='recipe'?item.recipeIndex:item.kind==='saved'?item.savedId||item.id:null;
  const view=ref===null?null:document.createElement('button');
  if(view){
   view.type='button';view.textContent='View recipe';
   view.onclick=()=>{
    const sheet=show150(ref,{date:diaryDay(),scale:1});
    if(sheet&&!direct())for(const el of sheet.querySelectorAll('[data-log150],#meal-log-date,label[for=meal-log-date]'))el.hidden=true;
   };
  }
  const menu=card.querySelector('[data-quick-menu]');
  const actions=document.createElement('div');
  actions.className='actions199';
  const initial=amount?(item.initialAmount||100):item.servings||1;
  actions.innerHTML='<div class="line199"><span>'+ (amount?(unit==='ml'?'mL':'g'):'Portions')+'</span><div class="step199"><button type="button" aria-label="Decrease">−</button><input type="number" min="0.1" step="any" inputmode="decimal" required><button type="button" aria-label="Increase">+</button></div><button type="button" class="now199">Log now ✓</button></div><div class="links199"><button type="button" class="add199">+ Add to meal</button></div>';
  const input=actions.querySelector('input'),log=actions.querySelector('.now199'),links=actions.lastChild,add=links.firstChild;
  if(mealPlacement&&!mealBuilderActive)add.textContent=item.kind==="recipe"||item.kind==="saved"?"Add to plan":"Review portion";
  input.max=amount?10000:20;input.value=initial;
  const slotPortion=mealPlacement&&!mealBuilderActive&&!amount&&(item.kind==="recipe"||item.kind==="saved");
  if(slotPortion){input.min=.5;input.step=.25;input.max=3;input.value=Math.min(3,Math.max(.5,Math.round(initial*4)/4))}
  input.setAttribute('aria-label',unit+' for '+item.name);
  if(details){
   if(amount){const choose=details.querySelector('[data-use-quick]');if(choose)links.append(choose)}
   if(view)links.append(view);
   details.remove();
   quick.removeAttribute('data-quick-expand');quick.removeAttribute('aria-expanded');
   quick.onclick=()=>view?view.click():amount?input.select():input.focus();
  }
  if(menu)links.append(menu);
  if(source==='recipe'&&view)links.append(view);
  card.classList.add('card199');card.append(actions);
  const food=raw||[amount?'off-'+(item.barcode||'favorite'):item.kind==='recipe'?'recipe-'+item.recipeIndex:item.kind==='saved'?(item.savedId||item.id):'quick-'+Date.now(),item.name,...item.macros,amount?unit:'portion',item.source];
  function row(){return {food,grams:input.valueAsNumber*(amount?1:100),image199:photo}}
  function refresh(){
   const ok=input.validity.valid;
   log.disabled=add.disabled=!ok;
   if(!values)return;
   const fmt=n=>Math.round(n*input.valueAsNumber*(amount ? .01 : 1)*10)/10;
   const [k,p,c,f]=ok&&item.kind==='recipe'?nutrition(recipes[item.recipeIndex].ingredients,input.valueAsNumber):item.macros.map(fmt);
   values.textContent=ok?k+' kcal · P '+p+'g · C '+c+'g · F '+f+'g':'Check amount';
  }
  input.oninput=refresh;
  for(const [i,button] of actions.querySelectorAll('.step199 button').entries()){
   button.onclick=()=>{const n=(input.valueAsNumber||0)+(i?1:-1)*(amount?10:slotPortion ? .25 : 1);input.value=+Math.min(+input.max,Math.max(n,+input.min)).toFixed(2);refresh()};
  }
  add.onclick=()=>{
   if(!input.reportValidity())return;
   if(mealPlacement&&!mealBuilderActive&&(item.kind==='recipe'||item.kind==='saved')){
    placeSelectedFood(item.kind==='recipe'?item.recipeIndex:(item.savedId||item.id),input.valueAsNumber);return;
   }
   if(ingredientRows.length>=50){alert('Use up to 50 foods in a meal.');return}
   const next=row();
   if(!ingredientTotals([next]))return;
   ingredientRows.push(next);
   const name=root.querySelector('#custom-food-name');
   if(!name.value)name.value=item.name.slice(0,80);
   renderIngredientRows();foodFlowView('review');
  };
  log.onclick=()=>{
   if(!direct()||!root.isConnected||log.disabled||!input.reportValidity())return;
   log.disabled=true;
   const n=input.valueAsNumber,date=diaryDay();
   let ok;
   if(amount)ok=logCustomFood({name:item.name.slice(0,80),photoKey:'plate',photoId:item.photoId,ingredientPortion:{food:food.slice(0,10),amount:n},macros:ingredientTotals([row()])},1,false,date);
   else if(item.kind==='recipe')ok=logRecipeFood(item.recipeIndex,n,date);
   else if(source==='recent')ok=repeatFoodEntry(item.id,n,date);
   else ok=logCustomFood({...item,name:item.name.slice(0,80),photoKey:item.photoKey||'plate'},n,false,date);
   if(ok)showLogged(state.foodLog.at(-1).id);
   else{log.disabled=false;alert('Could not log this food. Check the amount and try again.')}
  };
  refresh();
 }
 function sync(){
  root.dataset.direct199=String(direct());
  const search=find.querySelector('#saved-food-search');
  search.placeholder=mealQuickView==='favourites'?'Search favorites':mealQuickView==='recent'?'Search recent foods':mealQuickView==='personal'?'Search other saved foods':'Search My Cookbook';
  if(mealQuickView!=='archived'){
   const entries=quickMealEntries(mealQuickView);
   for(const b of find.querySelectorAll('[data-quick-expand]'))decorate(b.closest('.quick-meal'),entries[+b.dataset.quickExpand],mealQuickView);
  }
  for(const c of find.querySelectorAll('[data-recipe-card]:not(.card199)')){
   const i=+c.dataset.recipeIndex,r=recipes[i];
   if(r)decorate(c,{kind:'recipe',name:r.name,recipeIndex:i,macros:nutrition(r.ingredients)},'recipe');
  }
  for(const b of find.querySelectorAll('.ingredient-match:not(.card199) [data-ingredient-food]')){
   const f=ingredientFoods?.find(x=>String(x[0])===b.dataset.ingredientFood);
   if(f)decorate(b.parentElement,favouriteIngredient(f),'food',f);
  }
 }
 const observer=new MutationObserver(sync);
 for(const panel of find.querySelectorAll('[data-quick-panel],#ingredient-results,#food-recipes-slot'))observer.observe(panel,{childList:true,subtree:true});
 observer.observe(root,{attributes:true,attributeFilter:['data-mode','data-meal-builder']});
 sync();
}

function reviewKitchen199(form,photos,rows){
 const header=form.parentElement.querySelector('header');
 const root=header.closest('#food-flow');
 const day=root.querySelector('#food-find-view time');
 if(day)header.append(day.cloneNode(true));
 const hero=document.createElement('div');
 hero.className='dish199';
 hero.innerHTML='<img class="plate199" alt=""><button type="button" aria-label="Meal photo options" aria-expanded="false"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg></button>';
 header.after(hero);
 const another=form.querySelector('.food-review-items [data-food-find]');
 if(another)another.textContent='+ Add another food';
 const btn=hero.lastChild,plate=hero.firstChild;
 photos.hidden=true;
 btn.onclick=()=>{photos.hidden=!photos.hidden;btn.setAttribute('aria-expanded',String(!photos.hidden))};
 const label=form.querySelector('label[for=custom-food-name]');
 label.textContent='✎';label.setAttribute('aria-label','Edit meal name');
 form.elements.namedItem('name').setAttribute('aria-label','Meal name');
 const originalName=form.elements.namedItem('name');
 const editName=document.createElement('textarea');
 for(const attr of originalName.attributes)editName.setAttribute(attr.name,attr.value);
 editName.value=originalName.value;editName.rows=1;editName.enterKeyHint='done';
 originalName.replaceWith(editName);
 function finishEdit(){
  if(!editName.isConnected||!editName.clientWidth)return;
  editName.style.height='auto';
  editName.style.height=Math.max(44,editName.scrollHeight+3)+'px';
 }
 editName.oninput=()=>{editName.value=editName.value.replace(/[\r\n]+/g,' ');finishEdit()};
 editName.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();editName.blur()}};
 let lastWidth=0;
 if(typeof ResizeObserver==="function")new ResizeObserver(()=>{if(form.clientWidth!==lastWidth){lastWidth=form.clientWidth;finishEdit()}}).observe(form);
 new MutationObserver(finishEdit).observe(root,{attributes:true,attributeFilter:['data-mode']});
 const preview=photos.querySelector('.personal-photo-preview');
 function update(){
  finishEdit();
  const first=ingredientRows[0];
  const src=preview?.querySelector('img')?.src||first?.image199||(first&&ingredientArt186(first.food));
  plate.classList.toggle('covered199',!src);
  plate.src=src||'./fitness-app/forest/cloche199.webp';
  for(const field of rows.querySelectorAll('[data-ingredient-grams]')){
   const holder=field.parentElement;
   if(holder.classList.contains('adjust199'))continue;
   const row=ingredientRows[+field.dataset.ingredientGrams];
   if(!row)continue;
   if(!row.image199&&row.food&&!scannedFoodPhoto(row.food))row.image199=ingredientArt186(row.food);
   if(row.image199){
    const img=new Image();img.alt='';img.src=row.image199;
    field.closest('.ingredient-row').prepend(img);
   }
   holder.classList.add('adjust199');
   for(const sign of [-1,1]){
    const control=document.createElement('button');control.type='button';
    control.textContent=sign<0?'−':'+';
    control.setAttribute('aria-label',(sign<0?'Decrease ':'Increase ')+row.food[1]);
    control.onclick=e=>{
     e.preventDefault();
     const value=(field.valueAsNumber||0)+sign*(row.food[6]==='portion'?1:10);
     field.value=+Math.min(+field.max,Math.max(.1,value)).toFixed(2);
     field.dispatchEvent(new Event('input',{bubbles:true}));
    };
    if(sign<0)field.before(control);else field.after(control);
   }
  }
 }
 const observer=new MutationObserver(update);
 observer.observe(rows,{childList:true});
 if(preview)observer.observe(preview,{childList:true});
 update();
 const primary=form.querySelector('.custom-food-submit'),cancel=form.querySelector('button[data-go=eat]');
 if(primary&&cancel&&!mealBuilderActive&&!mealPlacement&&!planMealReturn){
  const bar=document.createElement('footer');bar.className='confirm199';
  primary.before(bar);bar.append(cancel,primary);
  // Keep the native form controls, outside ancestors with a backdrop filter while docked.
  const dock=new MutationObserver(()=>{
   if(!root.isConnected){bar.remove();dock.disconnect();return}
   const active=root.dataset.mode==='review'&&root.dataset.manual!=='true'&&!document.body.classList.contains('food-keyboard');
   if(active&&bar.parentNode===form){
    primary.setAttribute('form',form.id);document.body.append(bar);
   }else if(!active&&bar.parentNode!==form){
    form.append(bar);primary.removeAttribute('form');
   }
   if(active)bar.style.bottom=(Math.max(70,document.querySelector('.nav')?.getBoundingClientRect().height||0)+5)+'px';
  });
  dock.observe(root,{attributes:true,attributeFilter:['data-mode','data-manual','style']});
  dock.observe(screen,{childList:true});
  dock.observe(document.body,{attributes:true,attributeFilter:['class']});
 }
}


// Match the product only. Keep database labels, IDs and nutrient values intact.
const kitchenCategories200=[
 ['queso',/\b(queso|cheese dip|cheese sauce)\b/],
 ['salsa',/\bsalsa\b/],
 ['peanut-butter',/\bpeanut butter\b/],
 ['cottage',/\bcottage cheese\b|\bcheese, cottage\b/],
 ['juice',/\borange juice\b/],
 ['protein',/\b(protein powder|whey protein|protein isolate)\b/],
 ['chips',/\b(tortilla chips|corn chips|nachos)\b/],
 ['burger',/\b(hamburger|cheeseburger|burger)s?\b/],
 ['sandwich',/\bsandwich(es)?\b/],
 ['pizza',/\bpizza\b(?! rolls?)/],
 ['salad',/\bsalad\b(?! dressing)/],
 ['pasta',/\b(pasta|spaghetti|penne|macaroni)\b/],
 ['yogurt',/\byogh?urt\b/],
 ['oats',/\b(oats|oatmeal|porridge)\b/],
 ['cereal',/\b(cereals?|corn ?flakes|granola)\b/],
 ['bread',/\b(bread|toast)\b/],
 ['mince',/\b(ground beef|beef,? ground|minced beef|beef mince)\b/],
 ['bacon',/\bbacon\b/],['sausage',/\bsausages?\b/],
 ['chicken',/\bchicken\b/],['turkey',/\bturkey\b/],
 ['steak',/\b(steak|beef|sirloin)\b/],['pork',/\bpork\b/],
 ['salmon',/\bsalmon\b/],['shrimp',/\b(shrimp|prawns?)\b/],
 ['eggs',/\beggs?\b/],['tofu',/\btofu\b/],['beans',/\b(black|kidney|pinto) beans?\b/],
 ['rice',/^(?:(?:white|brown|wild|cooked|jasmine|basmati|long grain|short grain) )*rice(?:,|$)/],
 ['coffee',/\b(coffee|espresso|americano)\b/],
 ['milk',/^(?:(?:whole|skim|lowfat|2%|1%) )?milk(?:,|$)/],
 ['cheese',/\b(cheese|cheddar|gouda)\b/],['nuts',/\b(nuts|almonds|cashews|walnuts|peanuts)\b/],
 ['banana',/\bbananas?\b/],['apple',/\bapples?\b/],['orange',/\boranges?\b/],['pear',/\bpears?\b/],
 ['berries',/\b(blueberr|strawberr|raspberr|blackberr|berr)(y|ies)\b/],
 ['grapes',/\bgrapes?\b/],['melon',/\bwatermelon\b/],['mango',/\b(mango|kiwi)/],
 ['avocado',/\bavocados?\b/],['tomato',/\btomato(es)?\b/],['broccoli',/\bbroccoli\b/],
 ['carrots',/\bcarrots?\b/],['potato',/\bpotato(es)?\b/],['corn',/\b(sweet corn|corn on the cob)\b/],
 ['mushrooms',/\bmushrooms?\b/]
];
function kitchenArt200(name){
 const product=String(name||'').split(' · ')[0].trim().toLowerCase();
 if(product==='honey')return './fitness-app/food-details/honey208.svg';
 const fallback='./fitness-app/forest/cloche199.webp';
 if(/\b(rolls?|oil|crackers?|seasoning|dressing|flavou?red|broth|soup|candy|cookies?|cake|ice cream|syrup|soda|sauce|juice)\b/.test(product)&&!/\b(orange juice|cheese sauce)\b/.test(product))return fallback;
 const key=kitchenCategories200.find(([,pattern])=>pattern.test(product))?.[0];
 return key?'./fitness-app/food-details/k200-'+key+'.webp':fallback;
}
function kitchenLabel200(raw){
 const [product,brand]=raw.split(' · ');
 let title=product,detail=brand||'';
 if(/^rice, white,/i.test(product))title='White rice';
 if(/^beef, ground,/i.test(product)){
  const lean=product.match(/(\d+)% lean/i);
  title='Ground beef'+(lean?' · '+lean[1]+'% lean':'');
 }
 if(title!==product)detail=/\braw\b/i.test(product)?'Raw':/\bcooked\b/i.test(product)?'Cooked':detail;
 if(product==='SALSA CON QUESO')title='Salsa Con Queso';
 return {title,detail};
}
function kitchenRows200(diary,summary){
 const entries=summary.diaryEntries.filter(e=>!e.importedNutrition);
 diary.querySelectorAll('.food-log-entry').forEach((row,i)=>{
  const item=entries[i];if(!item?.custom)return;
  const food=item.ingredientPortion?.food;
  const img=row.querySelector('.food-log-photo img');
  const saved=item.customFoodId&&saved150(item.customFoodId);
  const name=food?.[1]||item.name;
  if(img){
   const chosen=personalPhoto(saved?.photoId)||personalPhoto(item.photoId)||(food&&personalPhoto(scannedFoodPhoto(food)));
   const original=recipeCopy208(saved);
   if(chosen)img.src=chosen;
   else if(original)img.src=recipes[original.recipeIndex].photo||(original.recipeIndex<6?'./meal-images/meal-'+original.recipeIndex+'.jpg':kitchenArt200(name));
   else if(food||!(saved?.photoKey||item.photoKey)||(saved?.photoKey||item.photoKey)==='plate'){
    img.src=kitchenArt200(name);img.alt='';img.classList.add('category200');
   }
  }
  if(!food)return;
  const label=row.querySelector('.food-log-copy strong'),line=row.querySelector('.portion188 summary,.food-log-copy>small');
  if(!label||!line)return;
  const {title,detail}=kitchenLabel200(name);
  label.textContent=title;
  if(detail)line.prepend(detail+' · ');
  if(title!==name){
   const full=document.createElement('small');full.className='full200';full.textContent=name;
   const container=row.querySelector('.portion188');
   if(container)container.append(full);else label.title=name;
  }
 });
}
function detailKitchen200(panel,food,actions){
 const hero=panel.querySelector('.food-detail-hero');
 const amount=panel.querySelector('.food-amount-card'),input=amount.querySelector('input');
 const split=panel.querySelector('.scanned-food-split');
 const header=panel.closest('#food-amount-view')?.querySelector('header');
 if(!hero||!header)return;
 header.querySelector('img')?.remove();
 const banner=document.createElement('div');banner.className='counter200';
 if(state.sleepSpace?.ghost!==false)banner.classList.add('chef200');
 panel.prepend(banner);
 const dish=new Image();dish.alt='';dish.className='dish200';banner.append(dish);
 const controls=hero.querySelector('.scanned-photo-controls');
 function showDish(){
  const chosen=personalPhoto(scannedFoodPhoto(food));
  dish.src=chosen||ingredientArt186(food);dish.classList.toggle('personal200',!!chosen);
 }
 showDish();
 if(controls){
  banner.append(controls);controls.addEventListener('scanned-photo-saved',showDish);
 }
 const name=hero.querySelector('h3'),{title,detail}=kitchenLabel200(food[1]);
 if(name&&title!==name.textContent){
  const original=document.createElement('p');original.textContent=food[1];
  hero.querySelector('.food-source-info')?.append(original);
  name.textContent=title;
  if(detail&&!hero.querySelector('.scanned-food-brand'))name.append(' · '+detail);
 }
 const icons=hero.querySelector('.scanned-food-actions');
 if(icons)hero.append(icons);
 const quick=actions.querySelector('[data-ingredient-quick-log]');
 if(quick){quick.textContent='✓ Log now';if(ingredientRows.length)quick.remove()}
 const add=actions.querySelector('[data-ingredient-confirm]');
 if(add)add.textContent=add.textContent.replace('＋','+');
 (split||amount).after(actions);
 const field=input.closest('.scanned-amount-field')||document.createElement('div');
 if(!field.parentElement){input.before(field);field.append(input)}
 field.classList.add('adjust200');
 for(const sign of [-1,1]){
  const btn=document.createElement('button');btn.type='button';
  btn.setAttribute('aria-label',(sign===1?'Increase':'Decrease')+' amount');
  btn.textContent=sign===1?'+':'−';
  btn.onclick=()=>{
   input.value=+Math.max(0,Math.min(10000,(input.valueAsNumber||0)+sign)).toFixed(2);
   input.dispatchEvent(new Event('input',{bubbles:true}));
  };
  if(sign===1)field.append(btn);else field.prepend(btn);
 }
}

// The three panels of each sheet are Foods, Saved and Recipes, in that order.
function kitchenScene207(hour){
 return hour<5||hour>=18?'bakery':hour<11?'orchard':'forest';
}
function refreshKitchen207(){
 const root=document.getElementById('food-flow');
 if(!root)return;
 const scene=kitchenScene207(new Date().getHours());
 if(root.dataset.kitchen!==scene)root.dataset.kitchen=scene;
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshKitchen207()});
window.addEventListener('pageshow',refreshKitchen207);
function scheduleKitchen207(){
 const now=new Date(),hour=now.getHours();
 const next=new Date(now);
 next.setHours([5,11,18,29].find(h=>h>hour),0,0,0);
 setTimeout(()=>{refreshKitchen207();scheduleKitchen207()},Math.max(1000,next-now+100));
}
scheduleKitchen207();
