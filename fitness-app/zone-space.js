(() => {
  const options = [['voice','Voice'],['breath','Breath sounds'],['silent','Silent']];
  function choices(selected) {
    return '<fieldset class="breath-audio-choices"><legend>Breathing audio</legend>'+
      options.map(([value,label])=>'<label><input type="radio" name="breath-audio" value="'+value+'" '+
        (value===selected?'checked':'')+'><span>'+label+'</span></label>').join('')+'</fieldset>';
  }

  function createSound() {
    let context, source;
    const buffers = new Map();
    function bufferFor(seconds,inhale){
     const key=seconds+'-'+inhale;
     if(buffers.has(key))return buffers.get(key);
     const rate=16000,buffer=context.createBuffer(1,seconds*rate,rate),samples=buffer.getChannelData(0);
     let fast=0,slow=0;
     for(let frame=0;frame<samples.length;frame++){
      const noise=Math.random()*2-1,progress=frame/(samples.length-1);
      fast+=(noise-fast)*(inhale?.38:.23);
      slow+=(fast-slow)*.08;
      const envelope=Math.pow(Math.sin(Math.PI*progress),1.5)*(inhale?.65+.35*progress:1-.5*progress);
      samples[frame]=(fast-slow*.85)*envelope*(inhale?.38:.46);
     }
     buffers.set(key,buffer);
     return buffer;
    }

    function stop() {
      if (!source) return;
      source.stop();
      source.disconnect();
      source = null;
    }

    return {
      get ready() {return context?.state==='running'},
      async enable() {
        context ||= new (window.AudioContext || window.webkitAudioContext)();
        await context.resume();
      },
      play(phase, seconds, offset, remaining) {
        stop();
        const length = Math.min(seconds-offset,remaining);
        if (context?.state!=='running' || phase==='Hold' || length<=0) return;
        source = context.createBufferSource();
        source.buffer = bufferFor(seconds, phase!=='Breathe out');
        source.connect(context.destination);
        source.start(0,offset,length);
      },
      stop,
      close() {
        stop();
        context?.close().catch(()=>{});
        context = null;
        buffers.clear();
      }
    };
  }

  const nativeVoice = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.EzpzWorkoutAudio : null;

  async function speak(message) {
    const native = nativeVoice();
    if (native) return (await native.speakSleepCue({message})).spoken;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return false;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 0.8;
    utterance.volume = 0.75;
    window.speechSynthesis.speak(utterance);
    return true;
  }

  function stopVoice() {
    const native = nativeVoice();
    if (native) native.stopSleepCue().catch(()=>{});
    else window.speechSynthesis?.cancel();
  }

  const tracks = {
    slow: 'slow-paced',
    box: 'box-breathing',
    sigh: 'cyclic-sighing',
    fourSevenEight: 'guided-counting',
    breathe: 'sleep-breathing',
    meditation: 'sleep-meditation',
    body: 'body-scan',
    stress: 'quick-reset',
    relaxation: 'guided-relaxation'
  };

  const recordingPath = file => './fitness-app/zone-audio/'+file+'.m4a';

  function createRecording() {
    let audio;
    return {
      get position() {return audio?.currentTime || 0},
      get duration() {return audio?.duration || 0},
      stop() {
        if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); }
        audio = null;
      },
      play(id, status) {
        this.stop();
        const current = new Audio(recordingPath(tracks[id]));
        current.loop = true;
        audio = current;
        current.play().catch(()=>{
          if (audio === current && status?.isConnected) status.textContent = 'Recording could not play. Stop and start to try again.';
        });
      }
    };
  }

  // Times are seconds in the bundled recordings, including their intros and loop tails.
  const recordedCues = {
    box:[[2.6,'in'],[6.35,'holdIn'],[10.3,'out'],[14.25,'holdOut'],
      [18.8,'in'],[22.35,'holdIn'],[26.65,'out'],[30.43,'holdOut'],[34.72,'']],
    fourSevenEight:[[0.04,'in'],[6.08,'holdIn'],[19.09,'out'],[31.17,'']],
    // Align the original slow track to its recorded breath onsets.
    slow:[[1.15,'in'],[2.09,'out'],[6.8,'in'],[11.09,'out'],[16.4,'in'],[20.11,'out'],
      [24.8,'in'],[29.11,'out'],[34.2,'in'],[38.15,'out'],[43,'in'],[47.15,'out'],
      [51.8,'in'],[56.17,'out'],[61.1,'in']],
    // This recording invites self-paced breathing between its explicit prompts.
    breathe:[[147.1,'in'],[151.84,''],[229.98,'in'],[237.12,'holdIn'],
      [239.92,'secondIn'],[244.84,'out'],[252.4,'']]
  };

  const phaseShapes = {
    in:['Breathe in',.82,1], holdIn:['Hold',1,1], out:['Breathe out',1,.82],
    holdOut:['Hold',.82,.82], firstIn:['Breathe in',.82,.94], secondIn:['Second inhale',.94,1]
  };

  function phaseAt(cues, time, duration) {
    const index=time>0?cues.findLastIndex(([start])=>time>=start):-1;
    const shape=phaseShapes[cues[index]?.[1]];
    if(!shape)return {label:'Follow the recording',scale:.82,phase:''};
    const start=cues[index][0],end=cues[index+1]?.[0]||duration;
    const progress=end>start?Math.min(1,(time-start)/(end-start)):0;
    return {label:shape[0],scale:shape[1]+(shape[2]-shape[1])*progress,phase:cues[index][1]};
  }

  window.ezpzBreathAudio = {recordedCues,phaseAt,choices,createSound,speak,stopVoice,tracks,createRecording,recordingPath};
})();

/* Zone activities are optional. Only an explicit check-in changes the Zone ring. */
(()=>{
'use strict';
zoneAffirmationIndex=1;
const prompts=['What is one small thing you appreciated today?','What can you leave until tomorrow?','What would make tomorrow a little lighter?','What do you want to make room for?','What went well, however small?','What can you be gentle with today?'];
const icons={book:'<path d="M24 12c-5-5-12-6-19-4v29c8-2 14-1 19 3 5-4 11-5 19-3V8c-7-2-14-1-19 4ZM24 12v28M10 4v27c5-1 9 0 14 4 5-4 9-5 14-4V4"/>',history:'<circle cx="24" cy="24" r="17"/><path d="m16 24 6 6 12-14"/>',leaf:'<path d="M24 42V22M24 32C10 32 7 21 8 17c11-1 17 5 16 15ZM24 26C23 14 33 8 41 8c1 12-6 22-17 22ZM24 22c-8-4-10-12-6-18 7 4 10 11 6 18Z"/>',breathe:'<circle cx="24" cy="24" r="17"/>',clear:'<path d="M4 19q10-12 20 0t20 0M4 30q10-12 20 0t20 0"/>',reflect:'<path d="M30 8H8v34h27V28M14 18h12M14 26h8M27 32l4-10L41 12l5 5-10 10Z"/>'};
const icon=key=>'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
const oldZone=zonePage;
zonePage=function(){
 oldZone();const root=screen.querySelector('.zone-dashboard');if(!root)return;root.classList.add('zone-space');
 const heading=root.querySelector('.rest-photo-heading');heading.querySelector('p').textContent='A little space for yourself.';if(heading.style.backgroundImage)heading.style.setProperty('background-image','linear-gradient(0deg,#082d22ed 0%,#082d224d 35%,#082d2200 68%),'+heading.style.backgroundImage.slice(heading.style.backgroundImage.indexOf('url(')),'important');
 const date=foodDate(),done=cleanZoneLog(state.zoneLog)[date]===true,card=root.querySelector('.rest-today-card');
 card.className='zone-checkin-strip'+(done?' is-checked':'');
 card.innerHTML='<button type="button" class="zone-check-button" data-zone-today="check" data-zone-today-date="'+date+'" aria-pressed="'+done+'"><span class="zone-check-target" aria-hidden="true">'+(done?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m5 12 5 5L20 6"/></svg>':'')+'</span><span class="zone-check-copy"><strong>'+(done?'You made time today':'I made time today')+'</strong><small>'+(done?'A moment for yourself, recorded.':'Tap to check in')+'</small></span></button>'+(done?'<button type="button" class="zone-check-undo" data-zone-today="undo" data-zone-today-date="'+date+'">Undo</button>':'')+'<p class="zone-page-status" role="status"></p>';
 const space=cleanZoneSpace(state.zoneSpace);
 const activities=document.createElement('section');activities.className='zone-activities';activities.setAttribute('aria-labelledby','zone-need');
 activities.innerHTML='<h3 id="zone-need">What do you need right now?</h3><div class="zone-activity-choices">'+[['breathe','Breathe'],['clear','Clear my head'],['reflect','Reflect']].map(([key,label])=>'<button type="button" data-zone-activity="'+key+'">'+icon(key)+'<span>'+label+'</span></button>').join('')+'</div>';
 root.querySelector('.zone-summary-hero').after(card);card.after(activities);
 const flower=root.querySelector('.affirmation-orbit').outerHTML,thought=root.querySelector('.zone-affirmation-card');thought.classList.add('zone-daily-thought');thought.innerHTML='<span class="zone-eyebrow">TODAY’S THOUGHT</span>'+flower+'<p id="zone-affirmation" class="affirmation-copy" aria-live="polite">'+safe(zoneAffirmations[zoneAffirmationIndex])+'</p><p class="zone-reflection-prompt">'+prompts[zoneAffirmationIndex%prompts.length]+'</p><button class="primary" data-zone-activity="reflect">'+icon('reflect')+' Write a thought</button><button class="affirmation-next" data-next-affirmation>Another thought ↻</button>';
 activities.after(thought);
 const week=root.querySelector('.zone-moments');week.querySelector('h3').textContent='Your week of moments';week.querySelector('small').textContent=zonePageData().count+' moments · Last 7 days';
 const stats=root.querySelector('.rest-dashboard-stats');const detail=document.createElement('details');detail.className='zone-week-details';detail.innerHTML='<summary>Weekly details</summary>';detail.append(stats);week.append(detail);
 const past=document.createElement('details');past.className='rest-collapse zone-reflections';past.innerHTML='<summary>'+icon('book')+'<span class="zone-summary-label">Past reflections</span><span class="zone-reflection-count">'+space.entries.length+'</span></summary><p class="note">Saved with your app data, including backups and account sync when enabled.</p>'+(space.entries.length?space.entries.slice().reverse().map(e=>'<article class="zone-reflection-entry"><small>'+safe(planDayLabel(e.date))+' · '+(e.kind==='clear'?'Clear my head':'Reflect')+'</small><p>'+safe(e.text)+'</p><div><button data-zone-edit="'+e.id+'">Edit</button><button data-zone-delete="'+e.id+'">Delete</button></div></article>').join(''):'<p>Your saved thoughts will appear here.</p>');
 week.after(past);
 const recent=[...root.querySelectorAll('details.rest-collapse')].find(el=>el.querySelector('summary')?.textContent==='Recent check-ins');
 if(recent){recent.classList.add('zone-recent-moments');recent.querySelector('summary').innerHTML=icon('history')+'<span>Recent check-ins</span>';const note=recent.querySelector('.note');if(note)note.textContent='Time for yourself, not a measure of calm.'}
 const ideas=[...root.querySelectorAll('details.rest-collapse')].find(el=>el.querySelector('summary')?.textContent==='Ideas for a pause');
 if(ideas){ideas.classList.add('zone-pause-ideas');ideas.querySelector('summary').innerHTML=icon('leaf')+'<span>Ideas for a pause</span>'}

 const scene=document.createElement('section');scene.className='zone-botanical-panel';scene.setAttribute('aria-label','Zone activities and today’s thought');activities.before(scene);scene.append(activities,thought);
};
const breathingMethods={
 slow:{photo:'zone-breath-resonance.jpg',goal:'Wind down',choice:'Wind down after a stressful day',label:'Slow paced breathing',steps:[4,0,5,0],minutes:1,source:'https://pubmed.ncbi.nlm.nih.gov/35623448/'},
 box:{photo:'zone-breath-box.jpg',goal:'Find a steady rhythm',choice:'Equal inhale, hold, exhale and hold',label:'Box breathing',steps:[4,4,4,4],minutes:1},
 fourSevenEight:{photo:'zone-pod-long-exhale.jpg',goal:'Try a longer exhale',choice:'4 seconds in, 7 hold, 8 out',label:'4-7-8 breathing',steps:[4,7,8,0],minutes:1},
 sigh:{photo:'zone-breath-sigh.jpg',goal:'Take a mood break',choice:'Take a five-minute mood break',label:'Cyclic sighing',minutes:5,source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/'},
 custom:{photo:'zone-pod-custom.jpg',goal:'Use your own rhythm',choice:'Use your own rhythm',label:'Custom timing',minutes:1}
};
const timingKey=window.EzpzWalkthrough?'ezpz.walk.breathing':'ezpz.zone.custom-breathing';
let customTiming=[4,0,6,0];
try{
 const saved=JSON.parse(localStorage.getItem(timingKey));
 if(Array.isArray(saved)&&saved.length===4&&saved.every((value,i)=>Number.isInteger(value)&&value>=(i%2?0:1)&&value<=(i%2?10:20)))customTiming=saved;
}catch{}
const timingLabels=['Inhale','Hold after inhale','Exhale','Hold after exhale'];
function breathPattern(){
 if(activity.method==='sigh')return [['Breathe in',2,.82,.94],['Second inhale',1,.94,1],['Breathe out',6,1,.82]];
 const [inhale,holdIn,exhale,holdOut]=breathingMethods[activity.method].steps||customTiming;
 return [['Breathe in',inhale,.82,1],['Hold',holdIn,1,1],['Breathe out',exhale,1,.82],['Hold',holdOut,.82,.82]].filter(step=>step[1]>0);
}
function methodCopy(method,choice=false){
 return '<span><strong>'+(choice?method.choice:method.goal)+'</strong><small>'+method.label+'</small></span>';
}
function paintBreathingCover(dialog,method){
 dialog.style.setProperty('--zone-breath-cover','url("'+new URL('./home-images/'+breathingMethods[method].photo,document.baseURI).href+'")');
}
function breathControls(){
 return '<button type="button" class="zone-breath-method-row" data-breath-method-menu aria-haspopup="dialog" aria-controls="zone-method-list">'+methodCopy(breathingMethods[activity.method])+'</button>'+
 '<div class="zone-method-panel zone-custom-timing" id="zone-custom-timing"'+(activity.method==='custom'?'':' hidden')+'>'+
 '<div class="zone-custom-intro"><strong>Build your rhythm</strong><small>Seconds per phase · 0 skips a hold</small></div>'+
 timingLabels.map((label,i)=>'<label><span><small>0'+(i+1)+'</small> '+label+'</span><input aria-label="'+label+' in seconds" type="number" inputmode="numeric" data-custom-breath="'+i+'" min="'+(i%2?0:1)+'" max="'+(i%2?10:20)+'" step="1" required value="'+customTiming[i]+'"></label>').join('')+
 '<button type="button" data-breath-preview>Preview one cycle</button></div>';
}
function openBreathMethods(trigger){
 const sheet=document.createElement('dialog');
 sheet.id='zone-method-list';
 sheet.setAttribute('aria-labelledby','zone-method-title');
 sheet.innerHTML='<div class="zone-method-heading"><h3 id="zone-method-title">Choose a breathing method</h3><button type="button" data-breath-method-close autofocus>Close</button></div>'+
 Object.entries(breathingMethods).map(([id,method])=>'<button type="button" data-breath-method="'+id+'" aria-pressed="'+(id===activity.method)+'">'+'<img src="./home-images/'+method.photo+'" alt="">'+methodCopy(method,true)+'</button>').join('')+
 '<details><summary>Research behind these methods</summary><ul><li>Slow breathing has been studied for effects on heart rate variability. <a href="'+breathingMethods.slow.source+'" target="_blank" rel="noopener noreferrer">Read the review ↗</a></li><li>One trial found improved mood with five minutes of cyclic sighing daily over a month. <a href="'+breathingMethods.sigh.source+'" target="_blank" rel="noopener noreferrer">Read the study ↗</a></li></ul></details>';
 sheet.addEventListener('close',()=>{sheet.remove();trigger.focus({preventScroll:true})},{once:true});
 sheet.addEventListener('click',event=>{if(event.target===sheet){
  const box=sheet.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)sheet.close();
 }});
 document.body.append(sheet);
 sheet.showModal();
}
function startBreathTimer(preview=false){
 if(activity.method==='custom'&&[...document.querySelectorAll('[data-custom-breath]')].some(input=>!input.reportValidity()))return;
 if(preview||(!loopingBreathing()&&elapsed()>=breathLimit()))activity.elapsed=0;
 activity.preview=preview;
 activity.started=performance.now();
 activity.running=true;
 if(breathMode==='breath'&&!breathPlayer.ready)enableBreathAudio(document.getElementById('zone-activity-dialog'));
 activity.phase='';
 syncBreathRecording();
 updateBreathing();
 tick=setInterval(updateBreathing,75);
}
let customCue;
let activity=null,tick=null,breathMode='voice',opener=null;
const breathAudio = window.ezpzBreathAudio;
const breathPlayer = breathAudio.createSound();
const breathRecording = breathAudio.createRecording();
function stopTick(){
 if(tick)clearInterval(tick);
 tick=null;
 stopCustomCue();
 breathRecording.stop();
 breathPlayer.stop();
 if(activity?.kind==='breathe'&&breathMode==='voice')breathAudio.stopVoice();
}
function pauseBreathing(){if(!activity||activity.kind!=='breathe'||!activity.running)return;activity.elapsed=loopingBreathing()?0:activity.elapsed+Math.max(0,performance.now()-activity.started);activity.running=false;if(activity.preview){activity.preview=false;activity.elapsed=0}stopTick();updateBreathing()}
async function enableBreathAudio(dialog){
 try {
  await breathPlayer.enable();
  if(dialog.isConnected&&breathMode==='breath'&&activity?.running){activity.phase='';updateBreathing()}
 } catch {
  if(dialog.isConnected&&breathMode==='breath')dialog.querySelector('[data-breath-audio-status]').textContent='Could not play breathing sounds.';
 }
}
function stopCustomCue(){
 if (!customCue) return;
 customCue.pause(); customCue.removeAttribute('src'); customCue.load();
 customCue = undefined;
}
function syncBreathRecording(){
 breathRecording.stop();
 if(activity?.running&&breathMode==='voice'&&!activity.preview&&breathAudio.tracks[activity.method]){
  breathRecording.play(activity.method,document.querySelector('[data-breath-audio-status]'));
 }
}
function cueBreath(dialog,phase,seconds,offset,remaining){
 stopCustomCue();
 if(breathMode==='breath'&&activity.method==='custom'&&phase!=='Hold'){
  const out=phase==='Breathe out';
  const cue=new Audio(breathAudio.recordingPath('custom'+(out?'-exhale':'-inhale')));
  customCue=cue;
  cue.playbackRate=(out?4.18:4)/Math.max(2,seconds);
  cue.currentTime=offset*cue.playbackRate;
  cue.play().catch(()=>{if(customCue===cue)breathPlayer.play(phase,seconds,offset,remaining)});
 } else if(breathMode==='breath')breathPlayer.play(phase,seconds,offset,remaining);
 if(breathMode==='voice'&&!activity.preview&&!breathAudio.tracks[activity.method]){
  const feedback=dialog.querySelector('[data-breath-audio-status]');
  const report=ok=>{if(feedback.isConnected&&breathMode==='voice')feedback.textContent=ok?'':'Voice guidance is unavailable. You can choose Breath sounds or use the visual cues.'};
  breathAudio.speak(phase).then(report).catch(()=>report(false));
 }
}
function loopingBreathing(){
 return !activity.preview&&breathMode==='voice'&&Boolean(breathAudio.tracks[activity.method]);
}
function breathLimit(){return activity.preview?breathPattern().reduce((total,step)=>total+step[1]*1000,0):activity.duration*60000}
function elapsed(){return Math.min(loopingBreathing()?Infinity:breathLimit(),activity.elapsed+(activity.running?Math.max(0,performance.now()-activity.started):0))}
function updateBreathing(){
 const dialog=document.getElementById('zone-activity-dialog');if(!dialog||activity?.kind!=='breathe')return;
 const looping=loopingBreathing(),limit=looping?Infinity:breathLimit(),ms=elapsed(),complete=ms>=limit,preview=activity.preview;
 if(complete){activity.elapsed=preview?0:limit;activity.preview=false;activity.running=false;stopTick()}
 const pattern=breathPattern(),cycleLength=pattern.reduce((total,step)=>total+step[1]*1000,0);
 let offset=ms%cycleLength,scale=.82,phase='',index=0;
 for(const [label,seconds,from,to] of pattern){
  if(offset<seconds*1000){phase=label;scale=from+(to-from)*offset/(seconds*1000);break}
  offset-=seconds*1000;
  index++;
 }
 const recordingOnly=looping&&activity.method==='sigh';
 dialog.toggleAttribute('data-breath-running',activity.running);
 dialog.toggleAttribute('data-breath-recording-only',recordingOnly);
 const phaseKey=Math.floor(ms/cycleLength)+'-'+index;
 if(activity.running&&!looping&&activity.phase!==phaseKey){
  activity.phase=phaseKey;
  cueBreath(dialog,phase,pattern[index][1],offset/1000,(limit-ms)/1000);
 }
 if(looping&&!recordingOnly&&activity.running){
  const position=breathRecording.position;
  const cues=breathAudio.recordedCues[activity.method];
  const frame=breathAudio.phaseAt(cues,position,breathRecording.duration);
  phase=frame.label;
  scale=frame.scale;
 }
 dialog.querySelector('.zone-breath-circle').style.setProperty('--zone-breath-scale',activity.running?scale:.82);
 const phaseEl=dialog.querySelector('[data-breath-phase]'),label=recordingOnly?'':activity.running?phase:complete&&!preview?'A moment for you':activity.elapsed?'Paused':'Find your rhythm';if(phaseEl.textContent!==label)phaseEl.textContent=label;
 const remaining=looping?Math.floor(ms/1000):Math.max(0,Math.ceil((preview&&complete?activity.duration*60000:limit-ms)/1000));dialog.querySelector('[data-breath-time]').textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
 dialog.querySelector('[data-breath-start]').textContent=activity.running?(preview?'Stop preview':looping?'Stop':'Pause'):complete&&!preview?'Start again':activity.elapsed?'Resume':'Start breathing';
 dialog.querySelector('.zone-duration-choices').hidden=looping;
 dialog.querySelector('[data-breath-preview]').disabled=activity.running;
 dialog.querySelectorAll('[data-breath-method-menu],[data-breath-method],[data-custom-breath]').forEach(control=>control.disabled=activity.running);
 dialog.querySelector('[data-breath-finish]').hidden=!(complete&&!preview);
 dialog.querySelector('.zone-breath-help').textContent=recordingOnly?'Follow the recording at your own pace.':complete&&!preview?'You made a little space. You can record this moment below.':'Breathe comfortably. Stop whenever you need.';
 dialog.querySelectorAll('[data-breath-duration]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.breathDuration)===activity.duration)));
}
function closeActivity(force=false){const dialog=document.getElementById('zone-activity-dialog');if(!dialog)return;const text=dialog.querySelector('textarea');if(!force&&text&&text.value!==activity.original&&!confirm('Discard this unsaved thought?'))return;stopTick();breathPlayer.close();dialog.close();dialog.remove();activity=null;opener?.focus({preventScroll:true})}
function openActivity(kind,id='',method='slow'){
 if(!['breathe','clear','reflect'].includes(kind))return;const entry=cleanZoneSpace(state.zoneSpace).entries.find(e=>e.id===id);if(id&&!entry)return;
 opener=document.activeElement;const dialog=document.createElement('dialog');dialog.id='zone-activity-dialog';dialog.className='zone-activity-dialog';dialog.dataset.zoneKind=kind;dialog.setAttribute('aria-labelledby','zone-activity-title');
 activity={kind,id,date:entry?.date||foodDate(),original:entry?.text||'',duration:breathingMethods[method].minutes,method,preview:false,elapsed:0,running:false,started:0,phase:''};
 const journalModes=kind==='reflect'?'<div class="zone-segments zone-journal-modes" role="group" aria-label="Writing prompt">'+['Journal','Gratitude','Reflect'].map(mode=>'<button type="button" data-zone-journal="'+mode+'" aria-pressed="'+(mode==='Reflect')+'">'+mode+'</button>').join('')+'</div>':'';
 const title=kind==='breathe'?'Breathing session':kind==='clear'?'Clear your head':'Journaling';
 dialog.innerHTML='<div class="zone-dialog-heading"><span>ZONE · A MOMENT FOR YOU</span><button type="button" data-zone-activity-close aria-label="Close activity">×</button></div><h2 id="zone-activity-title">'+title+'</h2>'+(kind==='reflect'?journalModes:'')+(kind==='breathe'?'<div class="zone-breath-circle"><span data-breath-phase role="status" aria-live="polite">Find your rhythm</span></div><p class="zone-breath-clock" data-breath-time>1:00</p>'+breathControls()+'<div class="zone-duration-choices" aria-label="Duration">'+[1,3,5].map(n=>'<button type="button" data-breath-duration="'+n+'" aria-pressed="'+(n===1)+'">'+n+' min</button>').join('')+'</div>'+breathAudio.choices(breathMode)+'<p class="zone-audio-status" data-breath-audio-status role="status"></p><p class="zone-breath-help">Breathe comfortably. Follow your own rhythm; stop whenever you need.</p><button class="primary" data-breath-start>Start breathing</button><button class="primary" data-breath-finish hidden>I made time today →</button>':'<form id="zone-reflection-form"><div class="zone-writing-prompt"><span class="zone-writing-eyebrow">Today’s reflection</span><label for="zone-thought-input">'+(kind==='clear'?'What’s on your mind?':prompts[zoneAffirmationIndex%prompts.length])+'</label></div><textarea id="zone-thought-input" name="thought" maxlength="2000" rows="7" placeholder="Write whatever’s on your mind…" required>'+safe(entry?.text||'')+'</textarea><p class="zone-writing-count">'+(entry?.text.length||0)+' / 2,000</p><p class="note zone-writing-notice">Saved with your app data. Write & discard saves nothing.</p><details class="zone-saving-details"><summary>How saving works</summary><p>Your saved reflections are included in backups and account sync when enabled. Writing and discarding saves nothing.</p></details><div class="zone-writing-actions"><button class="primary" type="submit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg>Save privately</button><button type="button" data-zone-discard><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>Write & discard</button></div></form>')+'<p class="zone-activity-status" role="status"></p>';
 if(kind==='breathe') paintBreathingCover(dialog,method);
 if(kind==='clear') dialog.style.setProperty('--zone-breath-cover','url("'+new URL('./home-images/zone-clear-notebook.jpg',document.baseURI).href+'")');
 document.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();closeActivity()});dialog.showModal();if(kind==='breathe')updateBreathing();dialog.querySelector('[data-zone-activity-close]').focus();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseBreathing()});window.addEventListener('pagehide',pauseBreathing);
document.addEventListener('input',e=>{
 if(e.target.matches('[data-custom-breath]')){
  if(e.target.validity.valid){customTiming[Number(e.target.dataset.customBreath)]=e.target.valueAsNumber;
   try{localStorage.setItem(timingKey,JSON.stringify(customTiming))}catch{}
   activity.elapsed=0;updateBreathing()}
  return;
 }
 if(e.target.id==='zone-thought-input')document.querySelector('.zone-writing-count').textContent=e.target.value.length+' / 2,000'});
document.addEventListener('change',event=>{
 const input=event.target,dialog=input.closest('#zone-activity-dialog');
 if(!dialog||input.name!=='breath-audio'||activity?.kind!=='breathe')return;
 if(breathMode==='voice')breathAudio.stopVoice();
 stopCustomCue();
 breathPlayer.stop();
 const wasRecording=loopingBreathing();
 breathMode=input.value;
 if(activity.running&&wasRecording!==loopingBreathing()){
  activity.elapsed=0;
  activity.started=performance.now();
 }
 dialog.querySelector('[data-breath-audio-status]').textContent='';
 if(breathMode==='breath'&&!breathPlayer.ready)enableBreathAudio(dialog);
 syncBreathRecording();
 if(activity.running)activity.phase='';
 updateBreathing();
});
document.addEventListener('submit',e=>{if(e.target.id!=='zone-reflection-form')return;e.preventDefault();const text=e.target.elements.thought.value;if(!saveZoneReflection(activity.date,text,activity.kind,activity.id)){document.querySelector('.zone-activity-status').textContent='Could not save. Keep this window open and check storage. Up to 200 reflections can be saved.';return}closeActivity(true);zonePage();const message=document.querySelector('.zone-page-status');if(message)message.textContent='Your thought is saved. Record a moment whenever you’re ready.'});
document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 if(Object.hasOwn(breathingMethods,button.dataset.zonePodBreath)){openActivity('breathe','',button.dataset.zonePodBreath);return}
 if(button.hasAttribute('data-zone-activity')){openActivity(button.dataset.zoneActivity);return}
 if(button.hasAttribute('data-zone-edit')){const entry=cleanZoneSpace(state.zoneSpace).entries.find(x=>x.id===button.dataset.zoneEdit);if(entry)openActivity(entry.kind,entry.id);return}
 if(button.hasAttribute('data-zone-delete')){
  const dialog=document.createElement('dialog');
  dialog.className='zone-delete-dialog';
  dialog.setAttribute('aria-labelledby','zone-delete-title');
  dialog.innerHTML='<h2 id="zone-delete-title">Delete this reflection?</h2><form method="dialog"><button value="cancel" autofocus>Cancel</button><button value="delete">Delete</button></form><p role="status"></p>';
  dialog.addEventListener('submit',event=>{
   if(event.submitter?.value!=='delete')return;
   if(!deleteZoneReflection(button.dataset.zoneDelete)){
    event.preventDefault();
    dialog.querySelector('[role=status]').textContent='Could not delete this reflection.';
   }
  });
  dialog.addEventListener('close',()=>{
   dialog.remove();
   if(dialog.returnValue==='delete'){
    const history=button.closest('#zone-pod-tool');
    if(history)history.dispatchEvent(new Event('zonereflectiondeleted'));
    else{zonePage();const list=document.querySelector('.zone-reflections');list.open=true;list.querySelector('summary')?.focus()}
   }else if(button.isConnected)button.focus();
  });
  document.body.append(dialog);
  dialog.showModal();
  return;
 }
 if(button.hasAttribute('data-zone-today')){
  const date=button.dataset.zoneTodayDate,undo=button.dataset.zoneToday==='undo';
  if(date!==foodDate()){zonePage();document.querySelector('.zone-page-status').textContent='A new day has started. Tap to check in for today.';return}
  if(!undo&&cleanZoneLog(state.zoneLog)[date]===true)return;
  if(!saveZone(date,!undo)){document.querySelector('.zone-page-status').textContent='Could not save. Your previous check-in was kept. Please try again.';return}
  const y=window.scrollY;zonePage();window.scrollTo(0,y);document.querySelector('.zone-check-button')?.focus({preventScroll:true});return
 }
 if(button.hasAttribute('data-next-affirmation')){const p=document.querySelector('.zone-reflection-prompt');if(p)p.textContent=prompts[zoneAffirmationIndex%prompts.length];return}
 if(button.hasAttribute('data-zone-activity-close')){closeActivity();return}
 if(button.dataset.zoneJournal){
  const kind=button.dataset.zoneJournal, dialog=button.closest('dialog');
  dialog.querySelectorAll('[data-zone-journal]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  dialog.querySelector('label[for="zone-thought-input"]').textContent=kind==='Journal'?'What stood out today?':kind==='Gratitude'?prompts[0]:prompts[zoneAffirmationIndex%prompts.length];
  return;
 }
 if(button.hasAttribute('data-zone-discard')){closeActivity(true);return}
 if(button.hasAttribute('data-breath-method-menu')){openBreathMethods(button);return}
 if(button.hasAttribute('data-breath-method-close')){button.closest('dialog').close();return}
 if(button.dataset.breathMethod){
  const dialog=document.getElementById('zone-activity-dialog'),method=breathingMethods[button.dataset.breathMethod];
  if(activity.method!==button.dataset.breathMethod){
   pauseBreathing();
   activity.method=button.dataset.breathMethod;
   paintBreathingCover(dialog,activity.method);
   activity.duration=method.minutes;
   activity.elapsed=0;
   dialog.querySelector('[data-breath-method-menu]').innerHTML=methodCopy(method);
   dialog.querySelector('#zone-custom-timing').hidden=activity.method!=='custom';
   updateBreathing();
  }
  button.closest('dialog').close();
  return;
 }
 if(button.hasAttribute('data-breath-preview')){startBreathTimer(true);return}
 if(button.hasAttribute('data-breath-duration')){pauseBreathing();activity.duration=Number(button.dataset.breathDuration);activity.elapsed=0;activity.phase='';updateBreathing();return}
 if(button.hasAttribute('data-breath-start')){if(activity.running)pauseBreathing();else startBreathTimer();return}
 if(button.hasAttribute('data-breath-finish')){if(activity?.kind!=='breathe'||elapsed()<activity.duration*60000)return;if(activity.date!==foodDate()){document.querySelector('.zone-activity-status').textContent='A new day has started. Close this activity to check in for today.';return}if(saveZone(foodDate(),true)){closeActivity(true);zonePage()}return}
});
})();

/* Dedicated pod tools share the existing app state and activity engine. */
(() => {
  let panel;
  let returnFocus;
  let cycleMonth;
  let cycleDay;
  const moods = ['Great', 'Good', 'Okay', 'Stressed', 'Low'];
  const measures = ['Energy', 'Stress', 'Focus'];
  const moodIcons = ['😄','🙂','😐','😣','😔'];
  const scaleIcons = {Energy:'ϟ',Stress:'≋',Focus:'◎'};
  let planView = 'Today';
  let planEditor = '';
  const planTypes = {task:'Task', reminder:'Reminder', event:'Event', note:'Note'};
  const planIcons = {task:'✓', reminder:'◷', event:'▣', note:'✎'};
  const segments = (items,selected) => '<div class="zone-segments" role="group" aria-label="Planning view">'+items.map(item=>'<button type="button" data-plan-view="'+item+'" aria-pressed="'+(item===selected)+'">'+item+'</button>').join('')+'</div>';
  const companion = '<img class="zone-tool-companion" src="./brand/zone-companion.webp" alt="">';

  const titles = {checkin:'Daily Check-in', plan:'Plan & Organize',
    insights:'Your Zone Insight', scene:'Soundscape', stress:'60-second Reset', recover:'Wind Down', winddown:'Guided Relaxation', cycle:'Cycle Planner', 'cycle-calendar':'Cycle Calendar', 'cycle-log':'Symptoms & Mood', 'cycle-insights':'Your Cycle Insights', 'cycle-history':'Cycle History', 'cycle-settings':'Cycle Settings', 'cycle-phase':'Your Cycle Phase', 'cycle-plan':'Plan Around Your Cycle', 'cycle-trends':'Your Cycle Insights', history:'Zone History'};
  const data = () => state.zonePod && typeof state.zonePod === 'object' ? state.zonePod : {};
  const savePod = (key, value) => updateCollection('zonePod', {...data(), [key]: value});
  function addPlanTask(title, date, type='task', when='') {
    const text = title.trim();
    if (!text || text.length>120 || !validPlanDate(date) || !Object.hasOwn(planTypes,type) ||
      (when && (!Number.isFinite(new Date(when).getTime()) || when.slice(0,10)!==date))) return false;
    const tasks = Array.isArray(data().tasks) ? data().tasks : [];
    return savePod('tasks',[...tasks,{id:crypto.randomUUID(),date,title:text,done:false,type,when}]);
  }
  window.ezpzAddZoneTask = (title,date) => addPlanTask(title,date);

  const scenes = {
    beach: {label:'Ocean Waves', detail:'Rolling surf on the coast', photo:'zone-sunlit-coast.jpg'},
    forest: {label:'Quiet Forest', detail:'Leaves, wind and distant birds', photo:'zone-woodland.jpg'},
    rain: {label:'Soft Rain', detail:'Steady rainfall and soft drops', photo:'zone-soft-rain.jpg'},
    stream: {label:'Forest Stream', detail:'Water running over smooth stones', photo:'zone-stream.jpg'},
    fire: {label:'Soft Fireplace', detail:'Gentle crackles and glowing embers', photo:'zone-fire.jpg'}
  };
  const soundCredits = {
    beach:['Ocean coast by YevgVerh','827527'],
    forest:['Birds forest singing by SamsterBirdies','639984'],
    rain:['Rainy Night in Summer by bobgon55','398626'],
    stream:['Forest creek by Throndronis','799525'],
    fire:['Crackling fire by moxobna','145774']
  };
  function companionDay(date = foodDate()) {
    const now = new Date();
    const meals = plannedMeals()[date] || {};
    const slots = planMealSlots(meals).filter(slot => plannedRecipe(meals[slot]));
    const main = state.workoutSchedule?.[date];
    const extras = dayExtraWorkouts(date);
    const training = dailyTrainingSummary(now, date);
    const food = foodSummary(date);
    const index = wellnessIndex();
    const bank = stepBankLedger(index);
    const steps = selectedWellnessRecord('steps', date, index)?.value;
    const goals = target();
    return {
      hour: now.getHours(), date,
      plannedMeals: slots.length, loggedMeals: slots.filter(slot => homeMealLogged(date,slot,meals[slot])).length,
      plannedWorkouts: Number(main !== 'rest' && knownWorkout(main)) + extras.length,
      loggedWorkouts: training.logged, trained: training.percent === 100,
      foodLogged: food.entries.length > 0,
      macros: ['protein','carbs','fat'].flatMap((key,i) => food.entries.length && !food.missing[i+1] && goals[key]>0
        ? [{key, value:food.totals[i+1], goal:goals[key]}] : []),
      sleep: effectiveSleepLog()[date], sleepGoal: cleanSleepGoal(state.sleepGoal),
      steps, stepGoal: bank.goals?.[date] || cleanWellnessSettings(state.wellnessSettings).stepGoal,
      bankAvailable: bank.available, bankBalance: bank.balance, bankUsed: bank.applied[date] || 0,
      checked: Boolean(data().checkins?.[date]), zone: cleanZoneLog(state.zoneLog)[date] === true
    };
  }

  const companionActions = {
    food:'Open food diary', meals:'See planned meals', training:'See today’s plan',
    sleep:'View sleep', steps:'Open Steps', bank:'Open Step Bank', checkin:'Check in', recover:'Wind down'
  };
  const linePositions = new Map();
  function nextLine(key, lines) {
    const index = linePositions.get(key) ?? Math.floor(Math.random()*lines.length);
    linePositions.set(key,(index+1)%lines.length);
    return lines[index];
  }
  function companionOptions(day) {
    const rows = [];
    const add = (id, action, lines) => rows.push({id,action,lines});
    const meal = day.hour < 11 ? 'breakfast' : day.hour < 15 ? 'lunch' : 'a meal from today';
    const macro = day.macros.filter(m => m.value < m.goal).sort((a,b)=>a.value/a.goal-b.value/b.goal)[0];
    const left = day.stepGoal - day.steps - day.bankUsed;
    const number = value => value.toLocaleString();
    if (day.trained && (day.checked || day.zone) && !day.foodLogged) add('trained-zone','food',[
      'Training and Zone are in the books. Want to log '+meal+'?',
      'You got a workout in and made time for Zone. Anything to add to your food diary?',
      'You showed up for training and yourself. Want to log '+meal+'?',
      'Workout done, Zone time saved. Got a meal you’d like to remember?',
      'Two pillars got some attention today. Want to jot down what you ate?'
    ]);
    if (day.bankAvailable > 0) add('bank','bank',[
      'You can use '+number(day.bankAvailable)+' steps from your Step Bank today.',
      'Step Bank has '+number(day.bankBalance)+' steps in reserve. '+number(day.bankAvailable)+' are available today.',
      'You’ve got '+number(day.bankAvailable)+' banked steps ready to use if you’d like.',
      number(day.steps)+' steps logged today. You have '+number(day.bankAvailable)+' more available in Step Bank.',
      'Past you saved some steps. Present you can use '+number(day.bankAvailable)+' today.'
    ]);
    if (day.plannedWorkouts > 0) add('training','training',[
      day.plannedWorkouts+' workout'+(day.plannedWorkouts===1?' is':'s are')+' planned today. Want to see the plan?',
      day.loggedWorkouts+' workout '+(day.loggedWorkouts===1?'entry':'entries')+' logged today. Want to compare with your plan?',
      'Your training plan is here whenever you want a look.',
      'Want to see what you set aside for training today?',
      'Today’s workout plan is a tap away. Take a look when you’re ready.'
    ]);
    if (day.plannedMeals > 0) add('meals','meals',[
      day.loggedMeals+' of '+day.plannedMeals+' planned meals are logged. Want to see your menu?',
      'You have '+day.plannedMeals+' planned meal'+(day.plannedMeals===1?'':'s')+' today. What sounds good?',
      'Want to see what’s on your meal plan?',
      'Your meal plan is waiting if you want to see what’s next.',
      'Future you left a menu. Want to take a look?'
    ]);
    if (macro) add('macros','food',[
      'You’ve logged '+macro.value+' g of '+macro.key+' against a '+macro.goal+' g goal.',
      'Your '+macro.key+' target is '+macro.goal+' g. The diary has '+macro.value+' g logged today.',
      'Want a quick look at your macros? '+macro.key+' is at '+macro.value+' of '+macro.goal+' g.',
      'Your diary shows '+macro.value+' g of '+macro.key+' so far. Want to see the rest?',
      'Today’s '+macro.key+' check: '+macro.value+' g logged, '+macro.goal+' g planned.'
    ]);
    if (day.sleep > 0) add('sleep',day.hour>=18?'recover':'sleep',[
      'You logged '+sleepDuration(day.sleep).trim()+' of sleep. Your goal is '+sleepDuration(day.sleepGoal).trim()+'.',
      'Your sleep log shows '+sleepDuration(day.sleep).trim()+'. How rested do you feel?',
      'Sleep check: '+sleepDuration(day.sleep).trim()+' recorded, '+sleepDuration(day.sleepGoal).trim()+' goal.',
      'You made time to log your sleep. Want a quiet moment too?',
      'Your last night is in the sleep log. What did getting up feel like?'
    ]);
    if (day.steps !== undefined) add('steps','steps',[
      number(day.steps)+' steps recorded toward your '+number(day.stepGoal)+'-step goal.',
      'Your step log has '+number(day.steps)+' today. Want to see how the day adds up?',
      'Steps check: '+number(day.steps)+' logged, '+number(day.stepGoal)+' goal.',
      'Look at your feet, doing things. '+number(day.steps)+' steps logged today.',
      'Want a quick look at your recorded steps and goal?'
    ]);
    if (day.trained && !day.checked) add('trained','checkin',[
      'Workout in the books. How are you feeling now?',
      'You made time to train. Want a quick check-in?',
      'The workout is logged. How’s your battery?',
      'Training’s done. What kind of day is it on your side?',
      'Nice work getting your session in. Give yourself a moment to check in?'
    ]);
    if (day.checked || day.zone) add('zone','recover',[
      'You made time for Zone today. Want another quiet minute?',
      'You showed up for yourself today. Want a little wind-down?',
      'Zone time is in the books. The rest of the day can wait a moment.',
      'You made some space for yourself. Want to settle in for a minute?',
      'Zone is checked in. Permission to get comfy granted.'
    ]);
    if (!day.foodLogged) add('empty-food','food',[
      'Anything from '+meal+' you’d like to log?',
      'Want to jot down something you ate today?',
      'Your food diary is here if you want to record a meal.',
      'Got a meal you want to remember? The diary is open to suggestions.',
      'Want to add something to today’s food diary?'
    ]);
    return rows;
  }

  function openCompanionAction(action) {
    const date = foodDate();
    if (action === 'checkin' || action === 'recover') return window.openZonePod(action);
    if (action === 'food' || action === 'sleep') return openWeeklyFoundation(action === 'food' ? 'eat' : 'sleep',date);
    if (action === 'meals') return openHomeMealDate(date);
    if (action === 'training') {
      if (!navigatePlannerDate(date)) return;
      plannerFoodOnly = false;
      plannerReturnTo = 'zone';
      tab = 'planner';
      render();
    }
    if (action === 'steps' || action === 'bank') {
      movementSelectedDate = date;
      tab = 'movement';
      render();
      if (action === 'bank') document.getElementById('step-bank')?.focus();
    }
  }

  let welcomeVisit = 0;
  window.zoneCompanion = {
    welcome() {
      const options = companionOptions(companionDay());
      const option = options[welcomeVisit++ % (options.length+1)];
      return option && {text:nextLine(option.id,option.lines),action:option.action,label:companionActions[option.action]};
    },
    open:openCompanionAction
  };

  const checkinLines = [
    ['Love that. What would you bottle from today?','Okay, sparkle detected. What helped?','Give that good feeling a little credit.','What’s one bright spot you want to keep?','Look at you, having a day worth remembering.','If today had a highlight reel, what’s in it?','Take a second to enjoy how that feels.','Good mood, noted. Was there a little win?'],
    ['A good day deserves a little credit.','What helped today feel good?','Any small win you’d like to save?','Good is plenty. Let yourself enjoy it.','Today gets a little nod from me.','What part of today would you keep?','Sounds like there’s something worth noticing.','Give yourself a quiet high five.'],
    ['Okay is a real answer. How’s your battery?','A middle-of-the-road day counts too.','Anything that would make the next hour easier?','Take it one slider at a time.','A few words can capture an ordinary day.','No plot twist required. Just check in.','Want to name one thing you need?','What feels steady right now?'],
    ['That sounds like a lot. You can keep this short.','Take this one question at a time.','You can leave the note blank if you’d like.','What’s one thing that could wait a little?','Give yourself permission to take a minute.','You’re allowed to set something down for now.','A quick check-in is plenty today.','What would give you a little room right now?'],
    ['I’m glad you’re here. A few words are plenty.','You can take this slowly.','Logging how you feel is enough for now.','What would feel manageable right now?','You can save this with as much or as little detail as you like.','Thanks for taking a moment for yourself.','Let this be a small moment of kindness toward yourself.','We can keep it simple today.']
  ];
  const checkinOpeners = [
    'Quick vibe check. Still loading is a valid answer.','How’s your battery doing today?',
    'Pick whatever feels closest.','Check in with yourself before the next thing.',
    'What kind of day are we working with?','Your answer can be as messy as the day.',
    'One honest moment is plenty.','If today had a weather forecast, what would it be?',
    'Take a second and see what comes up.','It’s your check-in. Give it your own pace.'
  ];

  const cycleSymptoms = ['Cramps','Bloating','Headache','Fatigue','Acne','Tenderness','Mood swings','Backache'];
  const cycleDateLabel = (date, options = {month:'short',day:'numeric',year:'numeric'}) =>
    new Date(date+'T12:00:00').toLocaleDateString(undefined,options);
  const cycleNav = (page,label,icon) => '<button type="button" data-pod-action="'+page+'"><i aria-hidden="true">'+icon+'</i>'+label+'</button>';

  function cycleCoachLine(context, mood, period) {
    const replies = [
      'Feeling great? Save a little detail about what worked for you.',
      'A good day is worth remembering. What helped?',
      'Okay is an honest answer. A quick check-in is plenty.',
      'A lot on your mind? Even one word in your log is enough.',
      'I’m glad you checked in. Keep this as simple as you need.'
    ];
    const index = mood === '' || mood == null ? -1 : Number(mood);
    const reply = Number.isInteger(index) && index >= 0 && index < replies.length ? replies[index] : '';
    if (period) return reply
      ? 'Period day. '+reply
      : 'You’re logging a period day. Pick the mood and symptoms that fit, or just save the day.';
    if (context === 'estimate') return reply || 'This date is near your period estimate. Log how you actually feel today.';
    if (context === 'logged') return reply || 'Check in with how you feel on this cycle day. Even one detail can help you remember it later.';
    return reply || 'How does this day feel? Start with the mood that fits best, or leave it open.';
  }

  function renderCycle(page,values,today) {
    const entries = values.cycle || {};
    const logDates = Object.keys(entries).filter(date => validPlanDate(date) && date <= today).sort();
    const periodDays = logDates.filter(date => entries[date]?.period);
    // A gap in recorded days starts a new logged run. It may also be a gap in logging.
    const starts = periodDays.filter((date,i) => i === 0 || datePlus(periodDays[i-1],1) !== date);
    const latest = starts.at(-1);
    const spacing = (from,to) => Math.round((Date.parse(to) - Date.parse(from))/86400000);
    const cycleLength = Number(values.cycleSettings?.length);
    const periodLength = Number(values.cycleSettings?.period);
    const estimated = values.cycleSettings?.estimate === true && latest &&
      Number.isInteger(cycleLength) && cycleLength >= 15 && cycleLength <= 90 &&
      Number.isInteger(periodLength) && periodLength >= 1 && periodLength <= 15
        ? datePlus(latest,cycleLength) : '';
    const next = estimated >= today ? estimated : '';
    const showMood = values.cycleSettings?.mood !== false;

    const day = latest ? spacing(latest,today)+1 : 0;
    const phase = entries[today]?.period ? 'Period logged today' : latest ? 'Since your last logged start' : 'No period start logged';
    const insight = entries[today]?.period ? 'Your period day is saved. How are you feeling?' :
      entries[today]?.symptoms?.length ? 'You logged symptoms today. You can revisit them in History.' :
      'I’ll help you spot patterns as your entries add up.';
    const summary = '<button type="button" class="cycle-highlight" data-pod-action="cycle-phase"><span class="cycle-ring" aria-hidden="true"></span><span><strong>'
      +(day?'Cycle day '+day:'Your cycle at a glance')+'</strong><small>'+phase+'</small>'
      +(next?'<small>Estimated next start '+cycleDateLabel(next)+'</small>':'')+'</span><i aria-hidden="true">›</i></button>';
    const tabs = (items,current) => '<div class="cycle-tabs" role="group" aria-label="Cycle views">'+items.map(([id,label])=>
      '<button type="button" data-pod-action="'+id+'" aria-pressed="'+(current===id)+'">'+label+'</button>').join('')+'</div>';
    const logTabs = [['cycle-today','Today'],['cycle-trends','Trends'],['cycle-history','History']];
    const row = (label,value,icon) => '<div class="cycle-data-row"><i aria-hidden="true">'+icon+'</i><span>'+label+'</span><strong>'+value+'</strong></div>';
    if (page === 'cycle') {
      return '<section class="cycle-hero"><div><h3>Cycle Planner</h3><p>Understand your cycle and make plans around how you feel.</p></div>'+companion+'</section>'
        +summary+'<nav class="cycle-hub-nav" aria-label="Cycle Planner">'
        +cycleNav('cycle-calendar','Cycle Calendar','▦')+cycleNav('cycle-log','Symptoms & Mood','♡')
        +cycleNav('cycle-insights','Insights & Tips','◈')+cycleNav('cycle-plan','Plan Around Your Cycle','▣')
        +cycleNav('cycle-history','History & Trends','▥')+cycleNav('cycle-settings','Settings','⚙')+'</nav>'
        +'<button type="button" class="cycle-highlight" data-pod-action="cycle-insights"><span class="cycle-lotus" aria-hidden="true"></span>'
        +'<span><strong>Today’s Cycle Insight</strong><small>'+insight+'</small></span><i aria-hidden="true">›</i></button>';
    }
    if (page === 'cycle-phase' || page === 'cycle-plan') {
      const planning = page === 'cycle-plan';
      const entry = entries[today];
      const symptoms = Array.isArray(entry?.symptoms) ? entry.symptoms.filter(item=>cycleSymptoms.includes(item)) : [];
      return '<section class="cycle-phase-hero">'+companion+'<h3>'+(planning?'Make a plan around how you feel':phase)+'</h3>'
        +'<p>'+(day?'Cycle day '+day+' · Last logged start '+cycleDateLabel(latest):'Pick a date and log a period day to start.')+'</p></section>'
        +'<section class="zone-tool-card"><h3>Your check-in today</h3>'
        +row('Mood',moods[entry?.mood]||'—','♡')+row('Symptoms',safe(symptoms.join(', ')||'—'),'✦')
        +'</section><section class="zone-tool-card"><h3>Make it work for you</h3><nav class="cycle-hub-nav" aria-label="Cycle actions">'
        +cycleNav('cycle-log','Log today','♡')+cycleNav('cycle-calendar','Calendar','▦')
        +cycleNav('cycle-planning','Plan & Organize','✓')+'</nav></section>';
    }
    if (page === 'cycle-calendar') {
      const year=cycleMonth.getFullYear(), month=cycleMonth.getMonth();
      const first=(new Date(year,month,1).getDay()+6)%7;
      const count=new Date(year,month+1,0).getDate();
      const days=Array.from({length:count},(_,i)=>{
        const date=year+'-'+String(month+1).padStart(2,'0')+'-'+String(i+1).padStart(2,'0');
        const logged=Boolean(entries[date]?.period);
        const forecast=Boolean(next && date>=next && date<datePlus(next,periodLength));
        const tag=logged?'Period logged':forecast?'Estimated period':entries[date]?'Entry saved':'';
        return '<button type="button" data-pod-day="'+date+'" '+(date>today?'disabled':'')+' aria-pressed="'+(date===cycleDay)+'" '
          +(date===today?'aria-current="date" ':'')+'class="'+(logged?'cycle-period':forecast?'cycle-estimated':'')+'" aria-label="'+date+(tag?', '+tag:'')+'">'+(i+1)
          +(entries[date]&&!logged?'<i aria-hidden="true"></i>':'')+'</button>';
      });
      return '<section class="zone-tool-card cycle-calendar-card"><div class="zone-cycle-month"><button type="button" data-pod-month="-1" aria-label="Previous month">‹</button><strong>'
        +cycleMonth.toLocaleDateString(undefined,{month:'long',year:'numeric'})+'</strong><button type="button" data-pod-month="1" aria-label="Next month">›</button></div>'
        +'<div class="zone-cycle-grid">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>'<span>'+day+'</span>').join('')
        +'<span aria-hidden="true" style="grid-column:span '+first+'" '+(!first?'hidden':'')+'></span>'+days.join('')+'</div>'
        +'<div class="cycle-legend"><span>● Period logged</span><span>· Entry saved</span>'+(next?'<span>◌ Estimated period</span>':'')+'</div></section>'
        +(next?'<p class="cycle-note">Estimated dates use your settings and last logged start.</p>':'')
        +summary+action('cycle-today','Log today','Add or edit today’s period, symptoms, or mood.');
    }
    if (page === 'cycle-log') {
      const entry = entries[cycleDay] || {};
      const selected = Array.isArray(entry.symptoms) ? entry.symptoms : [];
      const previousStart = starts.findLast(date=>date<=cycleDay);
      const recordedDay = previousStart ? spacing(previousStart,cycleDay)+1 : 0;
      const nearEstimate = next && Math.abs(spacing(next,cycleDay))<=2;
      const context = nearEstimate ? 'estimate' : recordedDay ? 'logged' : 'open';
      const label = recordedDay ? 'Day '+recordedDay+' since logged start' : 'Cycle check-in';
      const coach = '<section class="cycle-log-companion">'+companion+'<div class="cycle-coach-copy"><small>'+label+'</small>'
        +'<p data-cycle-coach="'+context+'" aria-live="polite">'+cycleCoachLine(context,entry.mood,entry.period)+'</p></div></section>';
      return tabs(logTabs,cycleDay===today?'cycle-today':'')+'<form class="cycle-log-form" data-pod-form="cycle"><h3>'+cycleDateLabel(cycleDay,{weekday:'long',month:'long',day:'numeric',year:'numeric'})+'</h3>'+coach
        +'<label class="zone-tool-toggle"><input name="period" type="checkbox" '+(entry.period?'checked':'')+'> Period day</label>'
        +(showMood?'<fieldset class="cycle-inner-card"><legend>How are you feeling?</legend><div class="zone-tool-moods">'+moods.map((mood,i)=>'<label><input type="radio" name="mood" value="'+i+'" '+(entry.mood===i?'checked':'')+'><span><i aria-hidden="true">'+moodIcons[i]+'</i>'+mood+'</span></label>').join('')+'</div><label class="cycle-clear-mood"><input type="radio" name="mood" value="" '+(!Number.isInteger(entry.mood)?'checked':'')+'> No mood</label></fieldset>':'')
        +'<fieldset class="cycle-inner-card"><legend>Symptoms</legend><div class="cycle-symptoms">'+cycleSymptoms.map(symptom=>'<label><input type="checkbox" name="symptom" value="'+symptom+'" '+(selected.includes(symptom)?'checked':'')+'><span>'+symptom+'</span></label>').join('')+'</div></fieldset>'
        +'<label class="cycle-inner-card">Notes (optional)<textarea name="note" rows="3" maxlength="500">'+safe(entry.note||'')+'</textarea></label>'
        +'<button class="primary">Save Cycle Entry</button></form>';
    }
    if (page === 'cycle-settings') {
      return '<form class="cycle-settings-form" data-pod-form="cycle-settings"><section class="cycle-inner-card"><h3>Cycle & Predictions</h3>'
        +'<label class="zone-tool-toggle"><input type="checkbox" name="estimate" '+(values.cycleSettings?.estimate?'checked':'')+'> Show estimated period dates</label>'
        +'<label>Typical cycle length (days)<input name="length" type="number" min="15" max="90" value="'+safe(values.cycleSettings?.length ?? 28)+'" required></label>'
        +'<label>Typical period length (days)<input name="periodLength" type="number" min="1" max="15" value="'+safe(values.cycleSettings?.period ?? 5)+'" required></label>'
        +'</section><section class="cycle-inner-card"><h3>Tracking</h3><label class="zone-tool-toggle"><input type="checkbox" name="mood" '+(showMood?'checked':'')+'> Show mood tracking</label>'
        +'</section><button class="primary">Save Settings</button></form>';
    }
    if (page === 'cycle-history') {
      let month = '';
      const expanded = logDates.includes(cycleDay) ? cycleDay : logDates.at(-1);
      return tabs(logTabs,'cycle-history')+'<div class="cycle-history">'+(logDates.length ? logDates.slice().reverse().map(date=>{
        const entry=entries[date];
        const symptoms=Array.isArray(entry.symptoms)?entry.symptoms.filter(item=>cycleSymptoms.includes(item)):[];
        const nextMonth=date.slice(0,7);
        const heading=month!==nextMonth?'<h3 class="cycle-history-month">'+cycleDateLabel(date,{month:'long',year:'numeric'})+'</h3>':'';
        month=nextMonth;
        const tags=[entry.period?'<span class="cycle-history-period">Period day</span>':'',
          moods[entry.mood]?'<span>'+moodIcons[entry.mood]+' '+moods[entry.mood]+'</span>':'',
          ...symptoms.map(symptom=>'<span>'+symptom+'</span>')].filter(Boolean);
        return heading+'<details class="cycle-history-card" name="cycle-history-entries" '+(date===expanded?'open':'')+'>'
          +'<summary><span class="cycle-history-day" aria-hidden="true">'+Number(date.slice(-2))+'</span>'
          +'<span class="cycle-history-copy"><strong>'+cycleDateLabel(date,{weekday:'long',month:'short',day:'numeric'})+'</strong>'
          +'<span class="cycle-history-tags">'+(tags.join('')||(entry.note?'<span>Note saved</span>':''))+'</span></span>'
          +'<i aria-hidden="true">⌄</i></summary>'
          +'<div class="cycle-history-details">'+(entry.note?'<p>'+safe(entry.note)+'</p>':'')
          +'<button type="button" class="cycle-history-edit" data-pod-day="'+date+'">Edit entry <span aria-hidden="true">›</span></button></div></details>';
      }).join('') : '<p>Saved cycle entries will appear here.</p>')+'</div>';
    }

    const symptoms = cycleSymptoms.map(name => [name,logDates.filter(date=>Array.isArray(entries[date]?.symptoms) && entries[date].symptoms.includes(name)).length])
      .filter(([,count])=>count>0).sort((a,b)=>b[1]-a[1]);
    const trends = page === 'cycle-trends';
    const recentStarts=starts.slice(-4);
    const bars = symptoms.length ? '<ul class="cycle-trend-bars">'+symptoms.map(([name,count])=>
      '<li><span>'+name+'</span><meter min="0" max="'+symptoms[0][1]+'" value="'+count+'" aria-label="'+name+'"></meter><strong>'+count+'</strong></li>').join('')+'</ul>' : '<p>Log symptoms to see which ones recur.</p>';
    return tabs([['cycle-insights','This Cycle'],['cycle-trends','Trends']],page)
      +'<section class="cycle-companion-insight">'+companion+'<p>'+insight+'</p></section>'
      +(trends?'<section class="zone-tool-card"><h3>Recurring symptoms</h3>'+bars
        +(recentStarts.length>1?'<p>Days between recent logged starts: '+recentStarts.slice(1).map((date,i)=>spacing(recentStarts[i],date)).join(', ')+'. Gaps in logging can affect this.</p>':'')+'</section>'
        :'<section class="zone-tool-card"><h3>This Cycle at a Glance</h3>'
        +row('Last logged start',latest?cycleDateLabel(latest):'—','▦')
        +row('Period days logged',latest?String(periodDays.filter(date=>date>=latest).length):'—','◈')
        +row('Days with entries',latest?String(logDates.filter(date=>date>=latest).length):'—','♡')
        +row('Estimated next start',next?cycleDateLabel(next):'—','◷')+'</section>')
      +'<section class="zone-tool-card"><h3>Plan around how you feel</h3><nav class="cycle-hub-nav" aria-label="Cycle insights actions">'
      +cycleNav('cycle-plan','Planning','▣')+cycleNav('cycle-log','Check in','♡')+cycleNav('cycle-history','History','◷')+'</nav></section>';
  }

  function renderInsights(values) {
    const day = companionDay();
    const stats = zonePageData();
    const dates = [...stats.days].sort();
    const recent = dates.map(date => values.checkins?.[date]).filter(Boolean);
    const validRating = value => Number.isFinite(value) && value >= 0 && value <= 10;
    const measures = ['Energy','Stress','Focus'];
    const changes = measures.map(measure => {
      const readings = recent.map(entry => entry[measure]).filter(validRating);
      return {measure, change: readings.length > 1 ? readings.at(-1) - readings[0] : 0};
    });
    const signal = changes.reduce((largest, next) => Math.abs(next.change) > Math.abs(largest.change) ? next : largest);
    const direction = signal.change > 0 ? 'higher' : 'lower';
    const message = signal.change
      ? 'You rated your '+signal.measure.toLowerCase()+' '+Math.abs(signal.change)+' '+(Math.abs(signal.change) === 1 ? 'point' : 'points')+' '+direction+' on your latest reading than your first this week.'
      : recent.length > 1 ? 'Take a look at how you felt across your check-ins this week.'
      : 'I’ll help you compare how you feel as you add more check-ins.';
    const latest = measures.map(measure => {
      const rating = recent.map(entry => entry[measure]).filter(validRating).at(-1);
      return '<div data-zone-metric="'+measure+'"><strong>'+measure+'</strong><b>'+(rating==null?'—':rating+'/10')+'</b></div>';
    }).join('');
    const chart = '<div class="zone-score-summary" aria-label="Latest scores">'+latest+'</div>'+
      '<table class="zone-readings"><caption>Daily readings</caption><thead><tr><td></td>'+
      dates.map(date=>'<th scope="col">'+safe(new Date(date+'T12:00:00').toLocaleDateString(undefined,{weekday:'short'}))+'</th>').join('')+'</tr></thead><tbody>'+
      measures.map(measure=>'<tr data-zone-metric="'+measure+'"><th scope="row">'+measure+'</th>'+
        dates.map(date=>{
          const value=values.checkins?.[date]?.[measure];
          return validRating(value)?'<td>'+value+'</td>':'<td aria-label="No reading">—</td>';
        }).join('')+'</tr>').join('')+'</tbody></table>';
    const sleepLog = effectiveSleepLog();
    const paired = dates.filter(date => sleepLog[date] > 0 && validRating(values.checkins?.[date]?.Energy));
    const first = paired[0], last = paired.at(-1);
    const sleepEnergy = paired.length > 1
      ? '<div class="zone-sleep-pair" aria-label="Sleep and energy">'+[[first,'First'],[last,'Latest']].map(([date,label])=>
        '<div><span>'+label+'</span><strong>'+safe(sleepDuration(sleepLog[date]).trim())+'</strong><small>Energy '+values.checkins[date].Energy+'/10</small></div>').join('')+'</div>'
      : '';
    const lastStress = recent.map(entry => entry.Stress).filter(validRating).at(-1);
    const reset = lastStress >= 7;
    const context = companionOptions(day).find(option => option.id !== 'empty-food' && option.id !== 'trained');
    const contextStep = context ? '<button type="button" class="zone-tool-row" data-zone-companion-action="'+context.action+'">'
      +rowCopy(companionActions[context.action],safe(context.lines[0]))+'</button>' : '';
    const nextStep = reset
      ? action('stress','Try a 60-second reset','Take a moment to notice what’s around you.')
      : action('checkin','Check in today','Record how you feel and build your weekly view.');
    const consistency = stats.streak
      ? stats.streak+' consecutive '+(stats.streak===1?'day':'days')+' with a Zone moment'
      : 'Revisit your Zone moments and reflections.';
    return '<div class="zone-insight-voice">'+companion+'<p>'+message+'</p></div>'
      +'<section class="zone-tool-card zone-insight-week"><h3>Your last seven days</h3><div class="zone-insight-totals"><span><strong>'+stats.count+'</strong> Days with Zone moments</span><span><strong>'+recent.length+'</strong> Daily check-ins</span></div>'
      +'<div class="zone-insight-readings">'+chart+sleepEnergy+'</div>'
      +'</section><div class="zone-insight-actions">'+nextStep
      +(reset?action('checkin','Check in today','Record how you feel today.'):'')
      +contextStep+action('history','Review your Zone history',consistency)+'</div>';
  }

  let selectedScene = 'beach';
  let audioSession;
  let playbackEnd;
  let playbackTick;
  const routines = {
    winddown: {photo:'zone-botanical.jpg', seconds:24, steps:[
      ['Settle in','Sit or lie down wherever you feel comfortable. Let the surface beneath you take your weight. You can keep your eyes open or let your gaze soften.'],
      ['Soften your face','Notice your forehead, your eyes, and your jaw. Let your tongue rest and give your jaw a little room. Take an easy breath if that feels comfortable.'],
      ['Let the shoulders rest','Notice where your shoulders are. Let them settle a little. Follow the feeling down your arms to your hands. Let your fingers rest in their own shape.'],
      ['Notice your legs and feet','Feel the points where your legs or feet are supported. If your attention wanders, bring it gently back to one spot that feels steady.'],
      ['Come back slowly','Notice a sound around you. Move your fingers or toes when you’re ready. Take this last moment at your own pace.']
    ]},
    stress: {photo:'zone-reset-ripples.jpg', seconds:20, steps:[
      ['Find support','Feel your feet on the floor or the surface holding you. Let your hands rest.'],
      ['Look around','Pick one thing you can see. Notice its color, shape or texture.'],
      ['Hear the room','Notice one sound nearby. Let it come and go at its own pace.']
    ]},
    recover: {photo:'zone-wind-down.jpg', seconds:40, steps:[
      ['Get comfortable','Settle into a seat or lie down. Let the surface beneath you take your weight.'],
      ['Soften your shoulders','Let your shoulders drop a little. Unclench your jaw and let your hands rest.'],
      ['Leave the day here','If a thought needs your attention, make a mental note for tomorrow. Take this moment to rest.']
    ]}
  };
  let routineState;
  let routineTick;
  let routineAudio;

  function stopRoutineAudio() {
    if (!routineAudio) return;
    routineAudio.pause(); routineAudio.removeAttribute('src'); routineAudio.load();
    routineAudio = null;
  }

  function syncRoutineAudio() {
    const toggle = panel?.querySelector('[data-routine-fire]');
    if (!toggle?.checked || !routineState?.end) {
      stopRoutineAudio();
      return;
    }
    if (routineAudio) return;
    const player = new Audio('./fitness-app/zone-audio/fire.ogg');
    routineAudio = player;
    player.loop = true;
    player.volume = .24;
    player.play().catch(()=>{
      if (routineAudio !== player) return;
      stopRoutineAudio();
      toggle.checked = false;
      const feedback = panel?.querySelector('[data-pod-feedback]');
      if (feedback) feedback.textContent = 'Fireplace sound could not start.';
    });
  }
  let previousPages = [];
  const rowCopy = (label, description) => '<span class="zone-tool-row-copy"><strong>'+label+'</strong><small>'+description+'</small></span><span class="zone-tool-row-arrow" aria-hidden="true">›</span>';
  const action = (id, label, description) => '<button type="button" class="zone-tool-row" data-pod-action="'+id+'">'+rowCopy(label,description)+'</button>';

  function stopSound() {
    clearTimeout(playbackEnd);
    clearInterval(playbackTick);
    const status=panel?.querySelector('[data-zone-sound-countdown]');
    if(status) status.textContent='';
    if (audioSession) {
      audioSession.pause();
      audioSession.removeAttribute('src');
      audioSession.load();
      audioSession = null;
    }
    const control = panel?.querySelector('[data-zone-audio]');
    if (control) {
      control.textContent = 'Play sound';
      control.setAttribute('aria-pressed','false');
    }
  }

  function setSoundTimer(minutes) {
    clearTimeout(playbackEnd);
    clearInterval(playbackTick);
    const status=panel.querySelector('[data-zone-sound-countdown]');
    if (!minutes) { status.textContent=''; return; }
    const end=Date.now()+minutes*60000;
    function update() {
      const seconds=Math.max(0,Math.ceil((end-Date.now())/1000));
      status.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' left';
    }
    update();
    playbackTick=setInterval(update,1000);
    playbackEnd=setTimeout(stopSound,minutes*60000);
  }

  async function playSound(control) {
    if (audioSession) { stopSound(); return; }
    const feedback=panel.querySelector('[data-pod-feedback]');
    const session = new Audio('./fitness-app/zone-audio/'+selectedScene+'.ogg');
    audioSession = session;
    session.loop = true;
    session.volume = Number(panel.querySelector('[data-zone-volume]').value)/100;
    feedback.textContent = '';
    control.textContent = 'Cancel loading';
    try {
      await session.play();
      if (audioSession!==session) return;
      control.textContent='Pause sound';
      control.setAttribute('aria-pressed','true');
      setSoundTimer(Number(panel.querySelector('[data-zone-sound-timer]:checked').value));
    } catch {
      if(audioSession!==session) return;
      stopSound();
      feedback.textContent='Sound could not start. Try again.';
    }
  }

  const podRecording = window.ezpzBreathAudio.createRecording();
  const podTrack = page => page==='winddown'?'relaxation':page;
  let podRecordingPlaying = false;

  function pauseRoutine() {
    if (podRecordingPlaying) {
      podRecording.stop();
      podRecordingPlaying = false;
      const control = panel?.querySelector('[data-routine-toggle]');
      if (control) control.textContent = 'Start session';
      panel?.removeAttribute('data-routine-playing');
    }
    clearInterval(routineTick);
    if (!routineState?.end) return;
    routineState.left = Math.max(0,routineState.end-Date.now());
    routineState.end = 0;
    paintRoutine();
  }

  function paintRoutine() {
    if (!routineState || !panel?.open) return;
    const {routine,index,end,left} = routineState;
    const stage = routine.steps[index];
    panel.toggleAttribute('data-routine-playing',Boolean(end));
    const stepChanged = panel.dataset.routineStage !== String(index);
    if (stepChanged) {
      panel.dataset.routineStage = String(index);
      panel.style.setProperty('--routine-depth',String(Math.min(index,routine.steps.length-1)/(routine.steps.length-1)));
    }
    const remaining = Math.ceil(Math.max(0,end?end-Date.now():left)/1000);
    if (end && remaining===0) { advanceRoutine(); return; }
    if (stepChanged) {
      panel.querySelector('[data-routine-step]').textContent = stage ? 'Step '+(index+1)+' of '+routine.steps.length : 'Session complete';
      const cue = panel.querySelector('.zone-routine-cue');
      cue.querySelector('[data-routine-title]').textContent = stage?.[0] || 'Take your time';
      cue.querySelector('[data-routine-copy]').textContent = stage?.[1] || 'You can stay here a moment longer, or return to Zone.';
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        cue.getAnimations().forEach(animation=>animation.cancel());
        cue.animate([{opacity:.35},{opacity:1}],{duration:550});
        const ripple = panel.querySelector('.zone-step-ripple');
        if (ripple && stage && index>0) {
          ripple.getAnimations().forEach(animation=>animation.cancel());
          ripple.animate([{opacity:.55,transform:'translate(-50%,-50%) scale(.35,.18)'},{opacity:0,transform:'translate(-50%,-50%) scale(2.5,1.4)'}],{duration:2200,easing:'ease-out'});
        }
      }
      panel.querySelector('[data-routine-progress]').setAttribute('aria-valuenow',String(Math.min(index+1,routine.steps.length)));
      panel.querySelectorAll('.zone-routine-segment').forEach((segment,i)=>segment.classList.toggle('is-reached',i<=index));
    }
    const time = panel.querySelector('[data-routine-time]');
    const label = stage ? Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0') : '';
    if(time.textContent!==label) time.textContent = label;
    panel.querySelector('[data-routine-toggle]').textContent = !stage?'Back to Zone':end?'Pause':left===routine.seconds*1000?'Start session':'Resume';
    panel.querySelector('[data-routine-next]').hidden = !stage;
    syncRoutineAudio();
  }

  function advanceRoutine() {
    const {routine,index,end} = routineState;
    const next=index+1;
    if (next===routine.steps.length) clearInterval(routineTick);
    routineState={routine,index:next,left:routine.seconds*1000,end:end&&next<routine.steps.length?Date.now()+routine.seconds*1000:0};
    paintRoutine();
  }

  function show(page) {
    pauseRoutine();
    routineState=null;
    stopRoutineAudio();
    delete panel.dataset.routineStage;
    panel.removeAttribute('data-routine-playing');
    stopSound();
    const today = foodDate();
    const values = data();
    panel.dataset.page = page;
    let content;
    if (page === 'checkin') {
      const entry = values.checkins?.[today] || {};
      const day = companionDay(today);
      const opening = day.trained && !day.checked
        ? 'Workout in the books. How are you feeling now?'
        : nextLine('checkin-opening',checkinOpeners);
      content = '<div class="zone-checkin-intro"><div><h3>How are you feeling today?</h3><p class="zone-speech zone-speech-toward-ghost" data-checkin-companion aria-live="polite">'+safe(opening)+'</p></div>'+companion+'</div><form data-pod-form="checkin"><fieldset class="zone-mood-card"><legend>Mindset</legend><div class="zone-tool-moods">'+moods.map((mood,i)=>'<label><input type="radio" name="mood" value="'+i+'" required '+(entry.mood===i?'checked':'')+'><span><i aria-hidden="true">'+moodIcons[i]+'</i>'+mood+'</span></label>').join('')+'</div></fieldset>'
        +measures.map(key=>'<label class="zone-tool-rating"><span><i aria-hidden="true">'+scaleIcons[key]+'</i>'+key+'</span><output>'+safe(entry[key] ?? 5)+'/10</output><input type="range" aria-label="'+key+'" name="'+key+'" min="0" max="10" style="--zone-fill:'+((entry[key]??5)*10)+'%" value="'+safe(entry[key] ?? 5)+'"></label>').join('')
        +'<label class="zone-checkin-note">Anything on your mind? <textarea name="note" placeholder="Optional" maxlength="500" rows="3">'+safe(entry.note||'')+'</textarea></label><label class="zone-tool-toggle"><input type="checkbox" name="moment" '+(cleanZoneLog(state.zoneLog)[today]?'checked':'')+'> Mark today as a Zone moment</label><button class="primary">Save Check-in</button></form>';
    } else if (page === 'plan') {
      const tasks = Array.isArray(values.tasks) ? values.tasks : [];
      const items = planView==='Today' ? tasks.filter(task=>task.date===today) : tasks;
      const completed = items.filter(item=>item.done).length;
      const editor = planEditor && planEditor!=='note' ? '<form data-pod-form="task"><label>New '+planTypes[planEditor].toLowerCase()+'<input name="title" maxlength="120" required></label>'
        +(planEditor==='task'?'':'<label>Date and time<input type="datetime-local" name="when" value="'+today+'T18:00" required></label>')
        +'<button class="primary">Add '+planTypes[planEditor]+'</button></form>' : '';
      const note = '<form class="zone-tool-card" data-pod-form="note"><label>Today’s note<textarea name="note" rows="4" maxlength="1000">'+safe(values.notes?.[today]||'')+'</textarea></label><button class="primary">Save Note</button></form>';
      const planLine = planView === 'Notes'
        ? 'A thought worth keeping? Give it a little space here.'
        : items.length === 0
          ? 'Blank slate. What’s one thing you’d like to make time for?'
          : completed === items.length
            ? 'List cleared. You’re allowed to stop being productive now.'
            : completed === 1
              ? 'One down. I’d high-five you, but my hands are mostly vibes.'
              : completed > 1
                ? completed+' done. You’ve earned a little breather if you want one.'
                : 'Pick the easiest one and let’s get a tiny win.';
      content = '<div class="zone-plan-companion">'+companion
        +'<p class="zone-plan-speech zone-speech zone-speech-side">'+safe(planLine)+'</p></div>'
        +segments(['Today','My Plan','Tasks','Notes'],planView)
        +(planView==='Notes'?note:'<section class="zone-tool-card zone-plan-list"><div class="zone-plan-summary"><h3>'+(planView==='Today'?'Today’s plan':'Tasks')+'</h3><span>'+completed+' of '+items.length+' complete</span></div>'
        +'<progress aria-label="Tasks complete" value="'+completed+'" max="'+Math.max(1,items.length)+'"></progress>'
        +items.map(item=>'<div class="zone-task"><label><input type="checkbox" data-pod-task="'+safe(item.id)+'" '+(item.done?'checked':'')+'><span class="zone-task-marker" aria-hidden="true">✓</span><span>'+safe(item.title)+(item.when?'<small>'+safe(planTypes[item.type]||'Task')+' · '+safe(new Date(item.when).toLocaleString())+'</small>':'')+'</span></label><button type="button" data-pod-remove="'+safe(item.id)+'" aria-label="Remove '+safe(item.title)+'">×</button></div>').join('')
        +(items.length?'':'<p>No items yet.</p>')+(editor||'<button type="button" class="primary" data-plan-editor="task">Add Task</button>')+'</section>')
        +'<section class="zone-tool-card"><h3>Quick Add</h3><div class="zone-quick-add">'+Object.entries(planTypes).map(([key,label])=>'<button type="button" data-plan-editor="'+key+'"><i aria-hidden="true">'+planIcons[key]+'</i>'+label+'</button>').join('')+'</div></section>';
    } else if (page === 'insights') {
      content = renderInsights(values);
    } else if (page === 'scene') {
      const scene=scenes[selectedScene];
      const [credit,creditFile]=soundCredits[selectedScene];
      content='<div class="zone-scene-image" style="--zone-scene:url(../home-images/'+scene.photo+')" aria-hidden="true"></div><section class="zone-scene-control"><div class="zone-scene-track"><div><h3>'+scene.label+'</h3><p>'+scene.detail+'</p></div><button type="button" class="primary" data-zone-audio aria-pressed="false">Play sound</button></div><div class="zone-scene-options"><label>Volume<input type="range" min="0" max="100" value="30" data-zone-volume></label></div><fieldset class="zone-sound-timer"><legend>Stop after</legend><div>'+[0,5,15,30].map(minutes=>'<label><input type="radio" name="zone-sound-timer" data-zone-sound-timer value="'+minutes+'" '+(minutes===0?'checked':'')+'><span>'+(minutes?minutes+' min':'No timer')+'</span></label>').join('')+'</div></fieldset><p class="zone-scene-countdown" data-zone-sound-countdown></p><details class="zone-sound-credit"><summary>Recording credit</summary><a href="https://freesound.org/s/'+creditFile+'/" target="_blank" rel="noopener noreferrer">'+credit+'</a><p>Trimmed and crossfaded for looping. <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a></p></details></section>';
    } else if (Object.hasOwn(routines,page)) {
      const routine=routines[page];
      routineState={routine,index:0,left:routine.seconds*1000,end:0};
      content='<div class="zone-routine-art" aria-hidden="true"><img src="./home-images/'+routine.photo+'" alt="">'
        +'<div class="zone-scene-motion"></div>'+(page==='stress'?'<div class="zone-step-ripple"></div>':'')+'</div>'
        +'<section class="zone-routine-card"><div class="zone-routine-status"><p data-routine-step></p><p data-routine-time></p></div>'
        +'<div class="zone-routine-segments" data-routine-progress role="progressbar" aria-label="Session steps" aria-valuemin="0" aria-valuemax="'+routine.steps.length+'">'
        +routine.steps.map(()=>'<span class="zone-routine-segment" aria-hidden="true"></span>').join('')+'</div>'
        +'<div class="zone-routine-cue" aria-live="polite"><h3 data-routine-title></h3><p data-routine-copy></p></div>'
        +(page==='recover'?'<button type="button" data-shared-wind-down>Open Wind Down activities</button><label class="zone-routine-fire"><input type="checkbox" data-routine-fire> Soft Fireplace</label>':'')
        +'<div class="zone-routine-controls"><button type="button" class="primary" data-routine-toggle></button><button type="button" data-routine-next>Next step</button></div></section>';

    } else if (page === 'cycle' || page.startsWith('cycle-')) {
      content = renderCycle(page,values,today);
    } else {
      const stats = zonePageData();
      const weekdays = new Intl.DateTimeFormat(undefined,{weekday:'long'});
      const timeline = stats.days.slice().reverse().map(date => {
        const logged = stats.log[date] === true;
        return '<li><button type="button" data-zone-date="'+date+'"'+(logged?' class="is-logged"':'')+'>'
          +'<i aria-hidden="true">'+(logged?'✿':'')+'</i><span>'+safe(weekdays.format(new Date(date+'T12:00:00')))+'</span>'
          +'<small>'+(logged?'Logged':'No entry')+'</small></button></li>';
      }).join('');
      content = '<section class="zone-history-hero"><h3>Your week of moments</h3>'
        +'<strong>'+stats.count+' of 7</strong><p>days with a Zone moment</p></section>'
        +'<section class="zone-tool-card"><h3>Last seven days</h3><ol class="zone-history-timeline">'+timeline+'</ol></section>'
        +cleanZoneSpace(state.zoneSpace).entries.slice().reverse().map(entry=>
          '<details class="zone-tool-card zone-private-entry" name="zone-private-entries"><summary>'+
          '<span><strong>Journal entry</strong><small>'+safe(cycleDateLabel(entry.date,{weekday:'long',month:'short',day:'numeric',year:'numeric'}))+
          '</small></span><span aria-hidden="true">›</span></summary><p>'+safe(entry.text)+'</p>'+
          '<div><button type="button" data-zone-edit="'+safe(entry.id)+'">Edit</button>'+
          '<button type="button" data-zone-delete="'+safe(entry.id)+'">Delete</button></div></details>').join('');
    }
    panel.dataset.podPage = page;
    panel.innerHTML = '<header><button type="button" data-pod-back aria-label="Back to Zone">‹</button><h2 id="zone-tool-title">'+(page==='cycle'?'<img class="cycle-header-logo" src="./brand/ezpz-c1-lockup.png" alt="EZPZ Fitness"><span class="cycle-visually-hidden">Cycle Planner</span>':titles[page]||'Wind Down Ritual')+'</h2>'+(page==='cycle'?'<button type="button" data-pod-action="cycle-calendar" aria-label="Open calendar">▦</button><button type="button" data-pod-action="cycle-settings" aria-label="Open cycle settings">⚙</button>':'')+'</header><div class="zone-tool-body">'+content+'<p role="status" data-pod-feedback></p></div>';
    if(routineState) {
      paintRoutine();
      if (window.ezpzBreathAudio.tracks[podTrack(page)]) {
        panel.querySelector('[data-routine-next]').hidden = true;
        panel.querySelector('.zone-routine-status').hidden = true;
        panel.querySelector('[data-routine-progress]').hidden = true;
        panel.querySelector('.zone-routine-cue').hidden = true;
      }
    }
    panel.querySelector('[data-pod-back]').focus({preventScroll:true});
  }

  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSound();pauseRoutine();}});

  window.openZonePod = page => {
    if (panel?.open) { show(page); return; }
    previousPages = [];
    planView = page==='notes'?'Notes':'Today';
    if (page==='notes') page='plan';
    const scene = page.startsWith('scene-') ? page.slice(6) : null;
    if (scene && Object.hasOwn(scenes, scene)) {
      selectedScene=scene;
      page='scene';
    }
    planEditor = '';
    returnFocus = document.activeElement;
    if (page==='cycle') {
      cycleDay = foodDate();
      cycleMonth = new Date(cycleDay+'T12:00:00');
      cycleMonth.setDate(1);
    }
    panel = document.createElement('dialog');
    panel.className = 'zone-tool';
    panel.id = 'zone-pod-tool';
    panel.setAttribute('aria-labelledby','zone-tool-title');
    document.body.append(panel);
    const current = panel;
    current.addEventListener('close',()=>{stopSound();pauseRoutine();stopRoutineAudio();routineState=null;current.remove();if(panel===current) panel=null;returnFocus?.focus({preventScroll:true});},{once:true});
    function goBack() {
      if (previousPages.length) show(previousPages.pop()); else current.close();
    }
    current.addEventListener('cancel',event=>{
      event.preventDefault();
      goBack();
    });
    current.addEventListener('click',event=>{
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-pod-back')) {
        goBack();
        return;
      }
      if (button.dataset.planView){
        planView=button.dataset.planView;
        if (planView==='My Plan') { current.close(); tab='planner'; render(); window.scrollTo(0,0); return; }
        planEditor='';show('plan');return;
      }
      if (button.dataset.planEditor){
        planEditor=button.dataset.planEditor;
        planView=planEditor==='note'?'Notes':'Today';
        show('plan');
        current.querySelector('[data-pod-form] :is(input,textarea)')?.focus();
        return;
      }
      if (button.hasAttribute('data-shared-wind-down')) {
        pauseRoutine();
        window.openEzpzWindDown(button);
        return;
      }
      if (button.hasAttribute('data-routine-next')) { advanceRoutine(); return; }
      if (button.hasAttribute('data-routine-toggle')) {
        const track = podTrack(current.dataset.page);
        if (window.ezpzBreathAudio.tracks[track]) {
          if (podRecordingPlaying) pauseRoutine();
          else {
            const status = current.querySelector('[data-pod-feedback]');
            status.textContent = '';
            podRecording.play(track,status);
            podRecordingPlaying = true;
            button.textContent = 'Stop';
            current.setAttribute('data-routine-playing','');
          }
          return;
        }
        if (routineState.index===routineState.routine.steps.length) { current.close(); return; }
        if (routineState.end) pauseRoutine();
        else {
          routineState.end=Date.now()+routineState.left;
          routineTick=setInterval(paintRoutine,200);
          paintRoutine();
        }
        return;
      }
      if (button.hasAttribute('data-zone-audio')) { playSound(button); return; }
      const companionAction = button.dataset.zoneCompanionAction;
      if (companionAction) {
        if (companionAction === 'recover' || companionAction === 'checkin') {
          previousPages.push(current.dataset.page);
          show(companionAction);
        } else {
          current.close();
          openCompanionAction(companionAction);
        }
        return;
      }
      const target = button.dataset.podAction;
      if (target) {
        if (target===current.dataset.page) return;
        previousPages.push(current.dataset.page);
        if (target === 'cycle-log' || target === 'cycle-today') cycleDay=foodDate();
        show(target === 'cycle-today' ? 'cycle-log' : target === 'cycle-planning' ? 'plan' : target);
        return;
      }
      if (button.dataset.podMonth) {cycleMonth.setMonth(cycleMonth.getMonth()+Number(button.dataset.podMonth));show('cycle-calendar');return;}
      if (button.dataset.podDay) {
        cycleDay=button.dataset.podDay;
        previousPages.push(current.dataset.page);
        show('cycle-log');
        return;
      }
      if (button.dataset.podRemove && savePod('tasks',(data().tasks||[]).filter(task=>task.id!==button.dataset.podRemove))) show('plan');
      if (button.dataset.zonePodBreath || button.dataset.zoneDate || button.dataset.zoneEdit) current.close();

    });
    current.addEventListener('zonereflectiondeleted',()=>{if(current.open)show('history')});
    current.addEventListener('input',event=>{
      const control=event.target;
      if (control.hasAttribute('data-zone-volume')) {
        control.style.setProperty('--zone-fill',control.value+'%');
        if (audioSession) audioSession.volume=Number(control.value)/100;
      }
      const output=control.parentElement.querySelector('output');
      if(control.type==='range' && output) {
        output.value=control.value+'/10';
        control.style.setProperty('--zone-fill',Number(control.value)*10+'%');
      }
    });
    current.addEventListener('change',event=>{
      const control=event.target;
      if (control.hasAttribute('data-routine-fire')) syncRoutineAudio();
      if (control.hasAttribute('data-zone-sound-timer') && audioSession) {
        setSoundTimer(Number(control.value));
      }
      const cycleForm = control.closest('[data-pod-form="cycle"]');
      if (cycleForm && ['mood','period'].includes(control.name)) {
        const coach = cycleForm.querySelector('[data-cycle-coach]');
        const mood = cycleForm.querySelector('[name="mood"]:checked')?.value;
        coach.textContent = cycleCoachLine(coach.dataset.cycleCoach,mood,cycleForm.elements.period.checked);
      }
      if (control.name === 'mood' && control.checked) {
        const line = current.querySelector('[data-checkin-companion]');
        const lines = checkinLines[Number(control.value)];
        if (line && lines) line.textContent = nextLine('checkin-'+control.value,lines);
      }
      if (!control.dataset.podTask) return;
      const tasks=(data().tasks||[]).map(task=>task.id===control.dataset.podTask?{...task,done:control.checked}:task);
      if (savePod('tasks',tasks)) show('plan'); else control.checked=!control.checked;
    });
    current.addEventListener('submit',event=>{
      const kind=event.target.dataset.podForm;
      if (!kind) return;
      event.preventDefault();
      const form=new FormData(event.target),today=foodDate(),note=String(form.get('note')||'').trim();
      let ok=false;
      if(kind==='task'){
        const title=String(form.get('title')||'').trim();
        const when=String(form.get('when')||''), date=when?when.slice(0,10):today;
        ok=addPlanTask(title,date,planEditor,when);
        if(ok){planEditor='';if(date!==today) planView='Tasks';}
      }
      if(kind==='note') ok=savePod('notes',{...data().notes,[today]:note});
      if(kind==='cycle'){
        const entries={...data().cycle};
        const period=form.has('period');
        const symptoms=form.getAll('symptom').filter(symptom=>cycleSymptoms.includes(symptom));
        const selectedMood=form.get('mood');
        const mood=selectedMood===null ? entries[cycleDay]?.mood : selectedMood==='' ? undefined : Number(selectedMood);
        if(period || note || symptoms.length || moods[mood]) {
          entries[cycleDay]={period,note,symptoms,...(moods[mood]?{mood}:{})};
        } else delete entries[cycleDay];
        ok=savePod('cycle',entries);
      }
      if(kind==='cycle-settings'){
        const length=Number(form.get('length')),period=Number(form.get('periodLength'));
        if(Number.isInteger(length)&&length>=15&&length<=90&&Number.isInteger(period)&&period>=1&&period<=15)
          ok=savePod('cycleSettings',{length,period,estimate:form.has('estimate'),mood:form.has('mood')});
      }
      if(kind==='checkin'){
        const entry={mood:Number(form.get('mood')),note};
        for(const key of measures) entry[key]=Number(form.get(key));
        const previousPod=state.zonePod,previousLog=state.zoneLog;
        const log=cleanZoneLog(state.zoneLog);
        if(form.has('moment')) log[today]=true;
        else delete log[today];
        state.zonePod={...data(),checkins:{...data().checkins,[today]:entry}};
        state.zoneLog=log;
        if(save()) ok=true;
        else {state.zonePod=previousPod;state.zoneLog=previousLog;}
      }
      if (ok && (kind==='checkin' || kind==='cycle') && (previousPages.length || kind==='checkin')) {
        goBack();
        const confirmation=current.open ? current.querySelector('[data-pod-feedback]') : document.createElement('p');
        confirmation.classList.add('cycle-save-toast');
        confirmation.setAttribute('role','status');
        if(!current.open){
          document.querySelector('body > .cycle-save-toast')?.remove();
          document.body.append(confirmation);
        }
        confirmation.textContent=kind==='cycle'?'✓ Cycle entry saved':'✓ Check-in saved';
        setTimeout(()=>confirmation.remove(),3200);
        return;
      }
      if(ok) show(current.dataset.page);
      current.querySelector('[data-pod-feedback]').textContent=ok?'Saved.':'Could not save. Try again.';
    });
    current.showModal();
    show(page);
  };
})();

/* Use the same route trail for the Android key and the shared in-app back controls. */
(() => {
  const androidBack = window.ezpzAndroidBack;
  if (!androidBack || typeof rememberPageOrigin !== 'function') return;
  rememberPageOrigin = function () {
    if (!state.profile || pageTrail.at(-1) === tab) return;
    pageTrail = tab === 'home' ? ['home'] : [...pageTrail.slice(-19),tab];
  };
  const customBack = '.library-detail-back,[data-action="cancel-builder"]';
  const commonBack = '[data-app-return],.planner-back[data-go],.back-link[data-go],.nutrition-back[data-go],.day-return[data-go]';
  window.ezpzAndroidBack = function () {
    if (!document.querySelector('dialog:modal')) {
      const local = tab === 'zone' ? screen.querySelector('.zone-arrival-icon:not([hidden])')
        : tab === 'progress' ? screen.querySelector('[data-trend-back]') : null;
      if (local) { local.click(); return; }
    }
    androidBack();
  };
  document.addEventListener('click',event=>{
    if (event.target.closest('[data-preview-back]') && tab === 'preview') {
      if (pageTrail.at(-2) === previewReturnTo) pageTrail.pop();
      return;
    }
    const back = event.target.closest(commonBack);
    if (!back || back.matches(customBack) || back.closest('dialog')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.ezpzAndroidBack();
  },true);
})();
