'use strict';
/* bruh — a personalizable replica of a teen setup notebook.
   Privacy by design: no account, no server, no analytics.
   Everything a person enters stays in their own browser (localStorage)
   until they choose to export it. */
const STORE_KEY = 'bruh-app-v1';
const $ = (s, r=document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
const today = () => new Date().toISOString().slice(0,10);

const MODULES = [
 {id:'mood', title:'Mood & Symptoms', blurb:'Mood 1–5, tags, symptoms or no symptoms, intensity, 14-day patterns. What lifts you counts as data too.', fields:[
   {k:'mood',label:'Mood (1–5)',type:'mood'},{k:'tags',label:'Tags',type:'text',ph:'school, tired, good hair day'},
   {k:'symptoms',label:'Symptoms — or “none”',type:'text'},{k:'intensity',label:'Intensity (0–10)',type:'number',min:0,max:10},
   {k:'lifted',label:'What helped or lifted you?',type:'textarea'},{k:'note',label:'Anything else',type:'textarea'}]},
 {id:'sleep', title:'Sleep', blurb:'Sleepy tap at night, morning confirm, what kept you up, wake time, gap averages.', fields:[
   {k:'bedtime',label:'Went to bed',type:'time'},{k:'wake',label:'Woke up',type:'time'},
   {k:'hours',label:'Hours slept (approx.)',type:'number',step:'0.25',min:0,max:24},
   {k:'keptUp',label:'What kept you up?',type:'select',opts:['Nothing much','Phone / social media','Thoughts racing','Noise','Pain or discomfort','Homework','Other']},
   {k:'note',label:'Morning note',type:'textarea'}]},
 {id:'social', title:'Social Media Time', blurb:'Log chunks, daily total, 7-day chart, by-app breakdown, optional daily target.', fields:[
   {k:'app',label:'App',type:'text'},{k:'minutes',label:'Minutes',type:'number',min:0},
   {k:'felt',label:'How did it leave you feeling?',type:'select',opts:['Fine','Better','Worse','Numb','Wired','Unsure']},
   {k:'note',label:'Note',type:'textarea'}]},
 {id:'homework', title:'Homework', blurb:'Class, assignment, due date, progress, link field. One thing at a time.', fields:[
   {k:'className',label:'Class',type:'text'},{k:'assignment',label:'Assignment',type:'text'},
   {k:'due',label:'Due',type:'date'},{k:'progress',label:'Progress %',type:'number',min:0,max:100},
   {k:'link',label:'Link',type:'text'},{k:'nextStep',label:'Next tiny step',type:'text'}]},
 {id:'appointments', title:'Appointments', blurb:'Next-up, today / tomorrow / week / later, and a needs-booking pile.', fields:[
   {k:'what',label:'What',type:'text'},{k:'when',label:'Date',type:'date'},{k:'time',label:'Time',type:'time'},
   {k:'where',label:'Where',type:'text'},{k:'status',label:'Status',type:'select',opts:['Booked','Needs booking','Done','Cancelled']},
   {k:'bring',label:'Bring / prepare',type:'textarea'}]},
 {id:'session', title:'Session Log', blurb:'For therapy, IOP, counseling or support sessions. Private and separate. Date, hour, people or solo, incident/feeling, cause, said/done, reaction, emotion, keep-my-power reflection.', fields:[
   {k:'date',label:'Date',type:'date'},{k:'hour',label:'Hour / segment',type:'text'},
   {k:'people',label:'People or solo',type:'text'},{k:'feeling',label:'Incident / feeling',type:'textarea'},
   {k:'cause',label:'Cause, as far as you know',type:'textarea'},{k:'saidDone',label:'Said / done',type:'textarea'},
   {k:'reaction',label:'Reaction',type:'textarea'},{k:'emotion',label:'Emotion word',type:'text'},
   {k:'power',label:'Keep-my-power reflection',type:'textarea'}]},
 {id:'relationship', title:'Relationship Tracker', blurb:'Person button → emotion → what happened → make-it-again or fix-it, keep-my-power reflection. Labels are yours to rename; a role label like “MyBuddy” means the data survives a breakup.', fields:[
   {k:'person',label:'Person',type:'people'},{k:'emotion',label:'Emotion',type:'select',opts:['Happy','Excited','Thankful','Sad','Mad','Scared','Unsure','Mixed']},
   {k:'happened',label:'What happened',type:'textarea'},{k:'again',label:'Make it again, or fix it?',type:'select',opts:['Make it again','Fix it','Let it go','Unsure yet']},
   {k:'power',label:'Keep-my-power reflection',type:'textarea'}]},
 {id:'safety', title:'Safety Log', blurb:'Screenshot-first: platform, handle, link, what happened, blocked/reported. Block reminder on every save. You review and share it yourself — nothing is ever sent automatically.', fields:[
   {k:'platform',label:'Platform',type:'text'},{k:'handle',label:'Handle',type:'text'},
   {k:'link',label:'Link',type:'text'},{k:'happened',label:'What happened',type:'textarea'},
   {k:'action',label:'Blocked / reported?',type:'select',opts:['Blocked','Reported','Blocked + reported','Not yet','Saving evidence first']},
   {k:'screenshot',label:'Screenshot saved?',type:'select',opts:['Yes','No','Could not']}]},
];
const SPECIAL = [
 {id:'meds',title:'Medication Taken',blurb:'Always-visible “I took it” button per med, undo, duplicate warning. Self-logged, no schedule, no dose advice. Names go in only after you verify them against your portal or labels.'},
 {id:'goals',title:'Goals',blurb:'2 short-term + 2 long-term slots, steps and timeline, halfway marker.'},
 {id:'restock',title:'Restock List',blurb:'Starter items loaded. Tap Stocked / Low / Out per item when you get a chance.'},
 {id:'affirmations',title:'Affirmations',blurb:'Original cards, favorites, custom cards, swap. Tone is your choice.'},
 {id:'psych',title:'Psych Learning',blurb:'Daily 3-minute card, weekly lesson prompts, keep-my-power reflections.'},
];
const ALL_MODULES = [...MODULES, ...SPECIAL];
const PROPOSED = ['General reminders','Daily weather card','Weekly recap','Inbox help','Social review help','Contact-count tracking','Homework / graduation / scholarship help','Work-exploration questions'];
const DECISIONS = [
 'Confirm your check-in schedule (sleep, mood, appointments, goals, session log) — and whether weekends count',
 'Pick one incident-log home: Safety Log only, so the weekly log never splits',
 'Add medication names — verified by you first, never guessed',
 'Pick your 4 goals (2 short-term, 2 long-term)',
 'Add a book title + author you are working from, when ready',
 'Confirm your Relationship Tracker person labels',
 'Set restock stock levels',
 'Enter your appointments',
 'Fill in homework classes and due dates',
 'Social media daily target — yes or no, and how much',
 'Choose your affirmation tone and daily times',
 'Decide who, if anyone, ever sees an export — and that you send it yourself',
];
const RESTOCK_STARTERS = ['Lip balm','Mascara','Lip liner','Concealer','Hair ties','Socks','Underwear','Bras / basics','Razors','2-pocket folder','Pencil','College-ruled notebook','Eraser','Plain paper notebook','Pen','Shampoo','Deodorant'];
const AFFIRMATIONS = {
 clean:['You do not have to earn rest.','One tiny step still counts as moving.','Your feelings are data, not a verdict.','You survived every hard day so far. That is a record.','Slow is still a speed.','You are allowed to change your mind.','Asking for help is a skill, not a weakness.','Your body is not a problem to solve.','Done is better than perfect.','You get to take up space.','A bad hour is not a bad life.','You are more than your worst moment.'],
 sarcastic:['Congrats, you are still here. Iconic behavior.','Hydrate. Yes, again. No, coffee does not count.','You do not need a personality overhaul. You need a snack and a nap.','Plot twist: you are allowed to log off.','Your brain is loud, not always right.','Resting is not quitting. It is maintenance.','Nobody is thinking about that awkward thing as much as you are.','You can be a work in progress and still be worth knowing.','Low battery mode is still on.','Do the small version. Future you says thanks.'],
 bold:['You are not hard to love. You were hard to control. There is a difference.','Take your power back, one boring little choice at a time.','You do not owe anyone access to you.','Soft heart, steel spine. Both can be true.','You are the main character. Act accordingly.','Nobody gets to shrink you to fit their comfort.','Your anger is information. Listen, then choose.','You have rebuilt before. You know how.'],
};
const PSYCH_CARDS = [
 ['Name it to tame it','Putting a word on a feeling lowers its volume. Pick the closest word, not the perfect one.'],
 ['Thoughts are not facts','A thought is a weather report from your brain, not a court ruling. Check the evidence.'],
 ['Keep your power','Ask: what part of this is mine to control? Put your energy only there.'],
 ['The 10-minute rule','Urge to send the text, quit, or spiral? Set a timer for 10 minutes first. Urges peak and pass.'],
 ['Sleep is a lever','One rough night makes everything louder. Protect the wind-down like it matters, because it does.'],
 ['Data over drama','Track what actually helps you. Patterns you can see are patterns you can repeat on purpose.'],
 ['Boundaries are information','A boundary tells people how to stay in your life. It is not a punishment.'],
 ['Repair beats perfection','You will mess up. Repairing it is the skill that builds trust.'],
 ['Your nervous system votes','Racing heart, tight jaw, shallow breath: your body is voting threat. Slow exhale, unclench, look around.'],
 ['Small steps compound','Motivation follows action more often than action follows motivation. Start embarrassingly small.'],
 ['Comparison is a thief','You are seeing their highlight reel and your behind-the-scenes. Unfair fight. Log off.'],
 ['Feelings have a lifespan','Most emotion waves crest and fall in about 90 seconds if you do not keep feeding them. Ride it.'],
 ['Ask for the specific thing','“Support me” is vague. “Sit with me, no advice” gets you what you actually need.'],
 ['You are not your diagnosis','A diagnosis is a map of patterns, not your identity and not your ceiling.'],
];

function defaultState(){
 return {
  profile:{name:'',appName:'bruh',tone:'lightly sarcastic',theme:'warm',quietStart:'22:00',quietEnd:'07:00',
    people:['Mom','Dad','Teacher','Classmate','MyBuddy','Friend','Other'],affirmationMode:'sarcastic',socialTarget:''},
  enabled:Object.fromEntries(ALL_MODULES.map(m=>[m.id,true])),
  entries:Object.fromEntries(MODULES.map(m=>[m.id,[]])),
  meds:[], medLog:[], goals:[{},{},{},{}],
  restock:RESTOCK_STARTERS.map(name=>({name,level:'not checked yet'})),
  decisions:DECISIONS.map(text=>({text,done:false,answer:''})),
  proposed:Object.fromEntries(PROPOSED.map(p=>[p,false])),
  favorites:[], customAffirmations:[], psychDone:[],
  schedules:[['7:00 AM','Affirmation — start the day'],['11:15 AM','Affirmation — lunch edition'],['3:15 PM','3-minute psych card'],['4:00 PM','Affirmation — home, decompress'],['Sat 6:00 PM','Deeper weekly psych lesson']],
  notes:''
 };
}
let state;
try{ state = Object.assign(defaultState(), JSON.parse(localStorage.getItem(STORE_KEY)||'{}')); }
catch(e){ state = defaultState(); }
state.profile = Object.assign(defaultState().profile, state.profile||{});
state.enabled = Object.assign(defaultState().enabled, state.enabled||{});
state.entries = Object.assign(defaultState().entries, state.entries||{});
let view = 'home';
function save(){ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),3200); }
function applyProfile(){
 document.body.dataset.theme = state.profile.theme;
 $('#brandName').textContent = state.profile.appName || 'bruh';
 $('#brandMark').textContent = (state.profile.appName||'b').trim().charAt(0).toLowerCase();
 document.title = `${state.profile.appName||'bruh'} — your setup notebook`;
}

function navHTML(){
 const item=(id,label)=>`<button data-view="${id}" class="${view===id?'active':''}">${esc(label)}</button>`;
 return item('home','Home')+item('setup','Set Up / Personalize')+
  '<h3>Your spaces</h3>'+ALL_MODULES.filter(m=>state.enabled[m.id]).map(m=>item(m.id,m.title)).join('')+
  '<h3>Yours to decide</h3>'+item('decisions','Decisions ('+state.decisions.filter(d=>d.done).length+' of '+state.decisions.length+')')+
  item('guardrails','Guardrails')+item('data','Your Data');
}
function render(){
 applyProfile();
 $('#sideNav').innerHTML = navHTML();
 document.querySelectorAll('#sideNav button').forEach(b=>b.onclick=()=>{view=b.dataset.view;$('#sideNav').classList.remove('open');render();});
 const main=$('#app');
 if(view==='home') main.innerHTML=homeHTML(), wireHome();
 else if(view==='setup') main.innerHTML=setupHTML(), wireSetup();
 else if(view==='decisions') main.innerHTML=decisionsHTML(), wireDecisions();
 else if(view==='guardrails') main.innerHTML=guardrailsHTML();
 else if(view==='data') main.innerHTML=dataHTML(), wireData();
 else if(view==='meds') main.innerHTML=medsHTML(), wireMeds();
 else if(view==='goals') main.innerHTML=goalsHTML(), wireGoals();
 else if(view==='restock') main.innerHTML=restockHTML(), wireRestock();
 else if(view==='affirmations') main.innerHTML=affirmationsHTML(), wireAffirmations();
 else if(view==='psych') main.innerHTML=psychHTML(), wirePsych();
 else { const m=MODULES.find(x=>x.id===view); main.innerHTML=moduleHTML(m); wireModule(m); }
 main.focus({preventScroll:true}); window.scrollTo(0,0);
}
function homeHTML(){
 const p=state.profile, decided=state.decisions.filter(d=>d.done).length;
 const live=ALL_MODULES.filter(m=>state.enabled[m.id]).length;
 return `<section class="hero"><p class="muted">${esc(p.appName)}'s setup notebook</p>
  <h1>Everything lives here now.</h1>
  <p>${p.name?esc(p.name)+', all':'All'} of it — spaces, schedules, rules, and the decisions still in your hands — in one place, so the rest of your head can stay a little quieter. Private by design: nothing is posted, nothing is shared, no location, no account. Your data stays on this device until you export it yourself.</p>
  <p class="muted">Quiet hours ${esc(p.quietStart)}–${esc(p.quietEnd)} · no extra nudges · one question at a time · skip, pause, or switch anything off anytime</p></section>
  <div class="stats"><div class="stat"><strong>${live}</strong><span>spaces live</span></div>
  <div class="stat"><strong>${state.schedules.length}</strong><span>schedules you set</span></div>
  <div class="stat"><strong>${state.decisions.length-decided}</strong><span>decisions still yours</span></div></div>
  <h2>Your spaces</h2><div class="grid">${ALL_MODULES.map(m=>`
   <article class="card"><span class="badge ${state.enabled[m.id]?'':'off'}">${state.enabled[m.id]?'Live':'Off'}</span>
   <h3>${esc(m.title)}</h3><p>${esc(m.blurb)}</p>
   ${state.enabled[m.id]?`<button class="btn" data-open="${m.id}">Open</button>`:`<button class="btn secondary" data-enable="${m.id}">Turn on</button>`}
   </article>`).join('')}</div>
  <h2>Schedules</h2><div class="card">${state.schedules.map(s=>`<div class="switch-row"><strong>${esc(s[0])}</strong><span>${esc(s[1])}</span></div>`).join('')}
  <p class="muted">These are your chosen times, shown here as your plan. This web version does not send notifications or monitor anything in the background.</p></div>`;
}
function wireHome(){
 document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{view=b.dataset.open;render();});
 document.querySelectorAll('[data-enable]').forEach(b=>b.onclick=()=>{state.enabled[b.dataset.enable]=true;save();render();});
}
function setupHTML(){
 const p=state.profile;
 return `<h1>Set Up — make it yours</h1><p class="muted">Short cards, clear labels, quick choices, optional room to write more. Nothing here moves without you.</p>
 <form class="card" id="profileForm">
  <label><span>Your name (optional)</span><input name="name" value="${esc(p.name)}" autocomplete="off"></label>
  <label><span>Call your app</span><input name="appName" value="${esc(p.appName)}"></label>
  <label><span>Tone</span><select name="tone">${['lightly sarcastic','warm and direct','calm and plain','bold'].map(t=>`<option ${p.tone===t?'selected':''}>${t}</option>`).join('')}</select></label>
  <label><span>Coloring — cozy, less clinical</span><select name="theme">${[['warm','Warm peach (no blue)'],['rose','Rose'],['sage','Sage'],['plum','Plum'],['dark','Dark warm']].map(([v,l])=>`<option value="${v}" ${p.theme===v?'selected':''}>${l}</option>`).join('')}</select></label>
  <label><span>Quiet hours start</span><input type="time" name="quietStart" value="${esc(p.quietStart)}"></label>
  <label><span>Quiet hours end</span><input type="time" name="quietEnd" value="${esc(p.quietEnd)}"></label>
  <label><span>Affirmation mode</span><select name="affirmationMode">${[['clean','Clean'],['sarcastic','Lightly sarcastic'],['bold','Bold']].map(([v,l])=>`<option value="${v}" ${p.affirmationMode===v?'selected':''}>${l}</option>`).join('')}</select></label>
  <label><span>Social media daily target, minutes (blank = none)</span><input type="number" min="0" name="socialTarget" value="${esc(p.socialTarget)}"></label>
  <label class="full"><span>Relationship Tracker person labels (comma separated — role labels survive breakups)</span>
  <input name="people" value="${esc(p.people.join(', '))}"></label>
  <div class="full"><button class="btn" type="submit">Save my setup</button></div>
 </form>
 <h2>Spaces on / off</h2><div class="card">${ALL_MODULES.map(m=>`
  <div class="switch-row"><div><strong>${esc(m.title)}</strong><div class="muted">${esc(m.blurb)}</div></div>
  <label><input type="checkbox" data-module="${m.id}" ${state.enabled[m.id]?'checked':''} style="width:auto"> On</label></div>`).join('')}</div>
 <h2>Proposed — not enabled</h2><p class="muted">Ideas on the table. None of these run without your yes, and “no” is a complete answer. Turning one on here only records your choice; features that would need accounts or monitoring are never added silently.</p>
 <div class="card">${PROPOSED.map(name=>`<div class="switch-row"><strong>${esc(name)}</strong>
  <label><input type="checkbox" data-proposed="${esc(name)}" ${state.proposed[name]?'checked':''} style="width:auto"> Needs my yes — given</label></div>`).join('')}</div>
 <h2>Setup notes</h2><div class="card"><label><span>Anything else you want parked here</span>
 <textarea id="setupNotes">${esc(state.notes)}</textarea></label>
 <button class="btn" id="saveNotes">Save notes</button></div>`;
}
function wireSetup(){
 $('#profileForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
  Object.assign(state.profile,{name:f.get('name').trim(),appName:f.get('appName').trim()||'bruh',tone:f.get('tone'),
   theme:f.get('theme'),quietStart:f.get('quietStart'),quietEnd:f.get('quietEnd'),affirmationMode:f.get('affirmationMode'),
   socialTarget:f.get('socialTarget'),people:f.get('people').split(',').map(s=>s.trim()).filter(Boolean)});
  save();toast('Setup saved. Your notebook, your rules.');render();};
 document.querySelectorAll('[data-module]').forEach(c=>c.onchange=()=>{state.enabled[c.dataset.module]=c.checked;save();render();});
 document.querySelectorAll('[data-proposed]').forEach(c=>c.onchange=()=>{state.proposed[c.dataset.proposed]=c.checked;save();toast(c.checked?'Recorded as your yes.':'Off. No is a complete answer.');});
 $('#saveNotes').onclick=()=>{state.notes=$('#setupNotes').value;save();toast('Notes saved.');};
}
function fieldHTML(f){
 if(f.type==='mood') return `<div class="full"><span style="font-weight:bold;display:block;margin-bottom:6px">${esc(f.label)}</span>
  <div class="mood-row" role="radiogroup" aria-label="${esc(f.label)}">${[1,2,3,4,5].map(n=>`<button type="button" data-mood="${n}" aria-label="Mood ${n}">${n}</button>`).join('')}</div>
  <input type="hidden" name="${f.k}"></div>`;
 if(f.type==='people') return `<label><span>${esc(f.label)}</span><select name="${f.k}">${state.profile.people.map(p=>`<option>${esc(p)}</option>`).join('')}</select></label>`;
 if(f.type==='select') return `<label><span>${esc(f.label)}</span><select name="${f.k}"><option value=""></option>${f.opts.map(o=>`<option>${esc(o)}</option>`).join('')}</select></label>`;
 if(f.type==='textarea') return `<label class="full"><span>${esc(f.label)}</span><textarea name="${f.k}"></textarea></label>`;
 const attrs=[f.min!==undefined?`min="${f.min}"`:'',f.max!==undefined?`max="${f.max}"`:'',f.step?`step="${f.step}"`:'',f.ph?`placeholder="${esc(f.ph)}"`:''].join(' ');
 const val=f.type==='date'?today():'';
 return `<label><span>${esc(f.label)}</span><input type="${f.type}" name="${f.k}" value="${val}" ${attrs}></label>`;
}
function chartHTML(m){
 const entries=[...(state.entries[m.id]||[])].reverse();
 let vals=[],label='';
 if(m.id==='mood'){vals=entries.slice(-14).map(e=>Number(e.data.mood)||0);label='Mood, last 14 entries (1–5)';}
 if(m.id==='sleep'){vals=entries.slice(-14).map(e=>Number(e.data.hours)||0);label='Hours slept, last 14 entries';}
 if(m.id==='social'){const byDay={};entries.forEach(e=>{const d=e.ts.slice(0,10);byDay[d]=(byDay[d]||0)+(Number(e.data.minutes)||0);});
  vals=Object.values(byDay).slice(-7);label='Social minutes per day, last 7 days'+(state.profile.socialTarget?` · your target ${state.profile.socialTarget}/day`:'');}
 if(!vals.length||!vals.some(v=>v>0)) return '';
 const max=Math.max(...vals,1);
 return `<div class="card"><h3>${esc(label)}</h3><div class="bars">${vals.map(v=>`<div class="bar-wrap"><div class="bar" style="height:${Math.max(4,v/max*100)}px"></div>${v||''}</div>`).join('')}</div></div>`;
}
function moduleHTML(m){
 const entries=state.entries[m.id]||[];
 return `<h1>${esc(m.title)}</h1><p class="muted">${esc(m.blurb)}</p>
 ${m.id==='safety'?'<p class="notice"><strong>Immediate danger: call 911.</strong> Everything else can wait for the log. Every save here reminds you: block them in the app. You decide next steps.</p>':''}
 <form class="card" id="entryForm">${m.fields.map(fieldHTML).join('')}
 <div class="full"><button class="btn" type="submit">Save entry</button>
 <span class="muted">Skip anything. No lectures for missed check-ins.</span></div></form>
 ${chartHTML(m)}
 <h2>Entries (${entries.length})</h2><div class="card">${entries.length?entries.map(e=>`
  <article class="entry"><time>${esc(new Date(e.ts).toLocaleString())}</time>
  <dl>${m.fields.filter(f=>e.data[f.k]!==''&&e.data[f.k]!=null).map(f=>`<dt>${esc(f.label)}</dt><dd>${esc(e.data[f.k])}</dd>`).join('')}</dl>
  <button class="btn danger" data-del="${e.id}">Delete</button></article>`).join(''):'<p class="muted">Nothing logged yet. That is allowed.</p>'}</div>`;
}
function wireModule(m){
 document.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('[data-mood]').forEach(x=>x.classList.remove('selected'));
  b.classList.add('selected');document.querySelector('input[name="mood"]').value=b.dataset.mood;});
 $('#entryForm').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));
  state.entries[m.id].unshift({id:uid(),ts:new Date().toISOString(),data});save();
  toast(m.id==='safety'?'Saved. Reminder: block them in the app. You decide next steps.':'Saved.');render();};
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
  state.entries[m.id]=state.entries[m.id].filter(x=>x.id!==b.dataset.del);save();render();});
}

function medsHTML(){
 const t=today();
 return `<h1>Medication Taken</h1><p class="notice">This tracks and organizes only. Prescribers and pharmacists decide treatment — no diagnosis, no dose advice here. Add a medication name only after you have checked it against your portal or label. Never guessed.</p>
 <form class="card" id="medForm"><label><span>Verified medication name</span><input name="name" required></label>
 <label><span>When you usually take it (your words)</span><input name="when" placeholder="morning, bedtime…"></label>
 <div class="full"><label><input type="checkbox" required style="width:auto"> I checked this name against my portal or label</label></div>
 <div class="full"><button class="btn">Add medication</button></div></form>
 <div class="grid">${state.meds.map(med=>{const taken=state.medLog.filter(l=>l.medId===med.id&&l.day===t);
  return `<article class="card"><h3>${esc(med.name)}</h3><p>${esc(med.when||'')}</p>
  <p>${taken.length?`Logged today at ${taken.map(l=>esc(new Date(l.ts).toLocaleTimeString())).join(', ')}`:'Not logged today'}</p>
  <button class="btn" data-took="${med.id}">I took it</button>
  ${taken.length?`<button class="btn secondary" data-undo="${med.id}">Undo last</button>`:''}
  <button class="btn danger" data-delmed="${med.id}">Remove</button></article>`;}).join('')||'<p class="muted">No medications added yet.</p>'}</div>
 <div class="card"><h3>Unsure if you took it?</h3><p>Do not guess from this app. Check your pill organizer or bottle count, and if you are still unsure, ask your pharmacist or prescriber what to do. This log only shows what you tapped.</p></div>`;
}
function wireMeds(){
 $('#medForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
  state.meds.push({id:uid(),name:f.get('name').trim(),when:f.get('when').trim()});save();render();};
 document.querySelectorAll('[data-took]').forEach(b=>b.onclick=()=>{
  const already=state.medLog.some(l=>l.medId===b.dataset.took&&l.day===today());
  if(already&&!confirm('Already logged today. Log another dose? Only tap OK if you are sure.'))return;
  state.medLog.unshift({id:uid(),medId:b.dataset.took,day:today(),ts:new Date().toISOString()});save();toast('Logged.');render();});
 document.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>{
  const i=state.medLog.findIndex(l=>l.medId===b.dataset.undo&&l.day===today());
  if(i>=0)state.medLog.splice(i,1);save();render();});
 document.querySelectorAll('[data-delmed]').forEach(b=>b.onclick=()=>{
  if(confirm('Remove this medication from the tracker?')){state.meds=state.meds.filter(m=>m.id!==b.dataset.delmed);save();render();}});
}
function goalsHTML(){
 const labels=['Short-term 1','Short-term 2','Long-term 1','Long-term 2'];
 return `<h1>Goals</h1><p class="muted">2 short-term + 2 long-term. Sharpen each into steps on a timeline. Halfway counts.</p>
 <form id="goalsForm">${state.goals.map((g,i)=>`<div class="card" style="margin:14px 0"><h3>${labels[i]}</h3>
  <label><span>Goal</span><input name="title${i}" value="${esc(g.title||'')}"></label>
  <label><span>Why it matters</span><textarea name="why${i}">${esc(g.why||'')}</textarea></label>
  <label><span>Steps (one per line)</span><textarea name="steps${i}">${esc(g.steps||'')}</textarea></label>
  <label><span>Timeline / target date</span><input type="date" name="due${i}" value="${esc(g.due||'')}"></label>
  <label><span>Progress %</span><input type="number" min="0" max="100" name="progress${i}" value="${esc(g.progress||0)}"></label>
  <div class="bars" style="height:26px"><div class="bar" style="height:18px;width:${Math.min(100,Number(g.progress)||0)}%;margin:0"></div></div>
  ${Number(g.progress)>=50?'<p><strong>Halfway marker reached.</strong></p>':''}</div>`).join('')}
 <button class="btn">Save goals</button></form>`;
}
function wireGoals(){$('#goalsForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
 state.goals=state.goals.map((g,i)=>({title:f.get('title'+i),why:f.get('why'+i),steps:f.get('steps'+i),due:f.get('due'+i),progress:f.get('progress'+i)}));
 save();toast('Goals saved.');render();};}
function restockHTML(){
 return `<h1>Restock List</h1><p class="muted">Tap Stocked / Low / Out per item when you get a chance. All starter items begin “not checked yet.”</p>
 <form class="card" id="restockForm"><label><span>Add item</span><input name="name" required></label>
 <div><button class="btn">Add</button></div></form>
 <div class="card">${state.restock.map((r,i)=>`<div class="switch-row"><div><strong>${esc(r.name)}</strong>
 <div class="muted">${esc(r.level)}</div></div><div>${['Stocked','Low','Out'].map(l=>
  `<button class="btn ${r.level===l?'':'secondary'}" data-restock="${i}" data-level="${l}">${l}</button>`).join('')}
 <button class="btn danger" data-delrestock="${i}">Delete</button></div></div>`).join('')}</div>`;
}
function wireRestock(){
 $('#restockForm').onsubmit=e=>{e.preventDefault();state.restock.push({name:new FormData(e.target).get('name').trim(),level:'not checked yet'});save();render();};
 document.querySelectorAll('[data-restock]').forEach(b=>b.onclick=()=>{state.restock[Number(b.dataset.restock)].level=b.dataset.level;save();render();});
 document.querySelectorAll('[data-delrestock]').forEach(b=>b.onclick=()=>{state.restock.splice(Number(b.dataset.delrestock),1);save();render();});
}
let affirmationIndex=0;
function affirmationPool(){return [...(AFFIRMATIONS[state.profile.affirmationMode]||AFFIRMATIONS.clean),...state.customAffirmations];}
function affirmationsHTML(){
 const pool=affirmationPool(),card=pool[affirmationIndex%pool.length];
 return `<h1>Affirmations</h1><p class="muted">Mode: ${esc(state.profile.affirmationMode)} · times you chose: 7:00 AM / 11:15 AM / 4:00 PM (change them in your own reminders; this page does not ping you)</p>
 <div class="card affirmation">${esc(card)}</div>
 <p style="text-align:center"><button class="btn" id="nextAff">Swap</button>
 <button class="btn secondary" id="favAff">${state.favorites.includes(card)?'Favorited':'Favorite'}</button></p>
 <form class="card" id="customAff"><label class="full"><span>Write your own card</span><textarea name="text" required></textarea></label>
 <div class="full"><button class="btn">Add card</button></div></form>
 ${state.favorites.length?`<h2>Favorites</h2><div class="grid">${state.favorites.map(f=>`<article class="card"><p>${esc(f)}</p></article>`).join('')}</div>`:''}`;
}
function wireAffirmations(){
 $('#nextAff').onclick=()=>{affirmationIndex=Math.floor(Math.random()*affirmationPool().length);render();};
 $('#favAff').onclick=()=>{const card=affirmationPool()[affirmationIndex%affirmationPool().length];
  if(!state.favorites.includes(card))state.favorites.push(card);save();render();};
 $('#customAff').onsubmit=e=>{e.preventDefault();state.customAffirmations.push(new FormData(e.target).get('text').trim());
  affirmationIndex=affirmationPool().length-1;save();render();};
}
let psychIndex=new Date().getDate()%PSYCH_CARDS.length;
function psychHTML(){
 const [title,body]=PSYCH_CARDS[psychIndex%PSYCH_CARDS.length];
 return `<h1>Psych Learning</h1><p class="muted">Daily 3-minute card · deeper lesson Saturdays 6:00 PM, if you keep that schedule. General education only, not treatment advice for you personally.</p>
 <div class="card"><h2>${esc(title)}</h2><p style="line-height:1.6">${esc(body)}</p>
 <label><span>Keep-my-power reflection</span><textarea id="psychReflect" placeholder="What part of this is mine to control?"></textarea></label>
 <button class="btn" id="psychDone">Mark today done</button><button class="btn secondary" id="psychNext">Another card</button></div>
 <p class="muted">Cards completed: ${state.psychDone.length}</p>`;
}
function wirePsych(){
 $('#psychNext').onclick=()=>{psychIndex++;render();};
 $('#psychDone').onclick=()=>{state.psychDone.push({day:today(),card:PSYCH_CARDS[psychIndex%PSYCH_CARDS.length][0],reflection:$('#psychReflect').value});
  save();toast('Done. Small reps count.');render();};
}
function decisionsHTML(){
 return `<h1>Still to fill out / decide</h1><p class="muted">Nothing here moves without you. Check one off, write your answer on it, edit it, delete it — your notebook, your rules.</p>
 <p><strong>${state.decisions.filter(d=>d.done).length} of ${state.decisions.length} decided</strong></p>
 ${state.decisions.map((d,i)=>`<div class="card" style="margin:12px 0">
  <label><input type="checkbox" data-decision="${i}" ${d.done?'checked':''} style="width:auto"> <strong>${esc(d.text)}</strong></label>
  <label style="margin-top:10px"><span>Your answer</span><textarea data-answer="${i}">${esc(d.answer||'')}</textarea></label>
  <button class="btn secondary" data-savedecision="${i}">Save answer</button>
  <button class="btn danger" data-deldecision="${i}">Delete</button></div>`).join('')}
 <form class="card" id="addDecision"><label class="full"><span>Add a decision</span>
 <input name="text" placeholder="Something else still up in the air…" required></label>
 <div class="full"><button class="btn">Add</button></div></form>`;
}
function wireDecisions(){
 document.querySelectorAll('[data-decision]').forEach(c=>c.onchange=()=>{state.decisions[Number(c.dataset.decision)].done=c.checked;save();render();});
 document.querySelectorAll('[data-savedecision]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.savedecision);
  state.decisions[i].answer=document.querySelector(`[data-answer="${i}"]`).value;save();toast('Answer saved.');});
 document.querySelectorAll('[data-deldecision]').forEach(b=>b.onclick=()=>{state.decisions.splice(Number(b.dataset.deldecision),1);save();render();});
 $('#addDecision').onsubmit=e=>{e.preventDefault();state.decisions.push({text:new FormData(e.target).get('text').trim(),done:false,answer:''});save();render();};
}
function guardrailsHTML(){
 const rows=[
 ['Medical / safety stay separate','Kept out of school and general summaries unless you ask for a specific disclosure.'],
 ['Evidence over anecdotes','Health claims should come from real research, with what it does and does not show. No blogs, no anecdotes.'],
 ['No diagnosis, no dose advice','This app tracks and organizes. Prescribers and pharmacists decide treatment.'],
 ['Medication names: verified only','Only from a list you checked against your portal or labels. Never guessed.'],
 ['No background monitoring, no passwords','Private accounts stay private. This app never asks for passwords and has no server to send anything to.'],
 ['Block reminder, every screenshot','Every safety save reminds you to block them in the app. You decide next steps.'],
 ['Immediate danger: 911','Always. Everything else can wait for the log.'],
 ['Weekly safety log: review-first','You review it and pass it on yourself. Nothing is ever sent automatically.'],
 ['Your decisions stay yours','Proposed features stay off without your yes. “No” is a complete answer.'],
 ['Duplicates flagged, not deleted','Nothing gets deleted without your explicit action.'],
 ];
 return `<h1>Guardrails</h1><p class="muted">These don’t bend unless you bend them.</p>
 <div class="grid">${rows.map(([t,b])=>`<article class="card"><h3>${esc(t)}</h3><p>${esc(b)}</p></article>`).join('')}</div>`;
}
function dataHTML(){
 return `<h1>Your Data</h1><p class="notice">Everything you enter is stored only in this browser on this device (localStorage). No account, no server, no analytics, no location. Clearing browser data will erase it, so export anything you want to keep.</p>
 <div class="card"><h3>Export</h3><p>Download a full backup, or a safety-log export you review before sharing with anyone.</p>
 <button class="btn" id="exportAll">Export everything (JSON)</button>
 <button class="btn secondary" id="exportSafety">Export safety log only</button></div>
 <div class="card" style="margin-top:14px"><h3>Import</h3><p>Restore a backup you exported earlier.</p>
 <input type="file" id="importFile" accept="application/json"></div>
 <div class="card" style="margin-top:14px"><h3>Erase</h3><p>Delete everything this app stored on this device. This cannot be undone.</p>
 <button class="btn danger" id="eraseAll">Erase all my data</button></div>`;
}
function download(name,obj){const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));
 a.download=name;a.click();URL.revokeObjectURL(a.href);}
function wireData(){
 $('#exportAll').onclick=()=>download('bruh-backup.json',state);
 $('#exportSafety').onclick=()=>download('safety-log.json',{exported:new Date().toISOString(),entries:state.entries.safety});
 $('#importFile').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{
  try{state=Object.assign(defaultState(),JSON.parse(t));save();toast('Backup imported.');render();}
  catch(err){toast('That file could not be imported.');}});};
 $('#eraseAll').onclick=()=>{if(confirm('Erase everything stored on this device?')){localStorage.removeItem(STORE_KEY);state=defaultState();view='home';render();toast('Erased.');}};
}
$('#menuBtn').onclick=()=>$('#sideNav').classList.toggle('open');
$('#quickBtn').onclick=()=>{view='mood';render();};
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});}
render();
