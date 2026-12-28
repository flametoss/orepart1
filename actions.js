'use strict';
const gradeMinutes=[0,10,1440,30,4320];
function delay(i,g){return gradeMinutes[g]}
function gradeLabel(minutes){return minutes<60?minutes+' min':minutes===1440?'1 day':(minutes/1440)+' days'}
function review(keep=false){
 const i=queue[at],c=F[i];
 let h='<div class="stack narrow"><div class="spread"><strong>Card '+(at+1)+' of '+queue.length+'</strong>'+button('End review','cards')+'</div>'+bar(at,queue.length);
 h+='<article class="box"><div class="spread"><span class="kicker">'+esc(c.cid)+'</span>'+button(S.fav[i]?'★ Saved':'☆ Save','fav',S.fav[i]?'gold':'')+'</div><h1 class="case">'+esc(c.front)+'</h1>';
 if(shown){
  h+='<div class="actions"><div class="kicker">Answer</div><p class="answer">'+esc(c.back)+'</p><details class="fold"><summary>'+(c.oxford?'Sources and handbook pages':'Subject references')+'</summary><p class="note">'+esc(c.topic)+' · '+esc(c.code)+'</p><p>'+esc(c.evidence)+'</p>'+handbookNote({oxford:c.oxford})+[[c.ref,c.label],...c.refURLs.map((u,j)=>[u,c.refTitles[j]]),...(c.support?[[c.support,c.supportLabel]]:[])].map(([u,t])=>'<p class="source">'+link(u,t)+'</p>').join('')+readingLabel(c)+'</details></div>';
  h+='<div class="actions stack"><h3>Review again in</h3><div class="grades">';
  for(let g=1;g<=4;g++){
   const days=delay(i,g);
   h+=button(['','Again','Hard','Good','Easy'][g]+'<small>'+gradeLabel(days)+'</small>','rate',g===3?'primary':g===1?'bad':'',g)
  }
  h+='</div></div>'
 }else h+=button('Show answer','flip','primary begin');
 page('cards',h+'</article></div>',keep)
}
function rate(g){
 if(view!=='review'||!shown||g<1||g>4)return;
 const i=queue[at],d=delay(i,g);
 S.days[i]=Math.floor(d/1440);S.due[i]=Date.now()+d*60000;
 save();at++;shown=false;
 if(at<queue.length)review();
 else{
  view='complete';
  page('cards','<div class="stack narrow"><section class="box stack"><p class="kicker">Session complete</p><h1>'+n(at)+' cards reviewed</h1><p>Review dates have been saved on this device. Choose New and due to continue with the next set.</p>'+button('Back to cards','cards','primary')+'</section></div>')
 }
}
function resources(about){
 let h=hero('Study library',about?'About this bank':'Resources',about?['Independent revision','UK dental ORE']:['Part 1 guidance','Practice sets','Study groups']);
 h+='<div class="stack library">';
 if(about){
  h+='<section class="box stack"><h2>Study cards · 4.9.1</h2><p>Review one mixed deck. Use Search to find a card by ID, answer, keyword or GDC code. Press Space to reveal it. The buttons set the next review on this device. Again means 10 minutes, Hard 1 day, Good 30 minutes and Easy 3 days. Choose New and due for scheduled practice. Expand the sources to check the teaching note and references. Anki keeps a separate schedule.</p><h2>Part 1 practice</h2><p>Practice keeps the original questions. Updated revisits the same topics in rewritten cases with a new mix of single best answer and extended matching questions. Each edition has its own scores, bookmarks and resumable session. Both share one study deck. Each contains 3,464 UK questions, including 100 new challenges per paper. Paper A covers applied science and human disease. Paper B covers clinical dentistry and professional practice. Search for a question number such as P1-3532 to return to a case.</p><p>A single best answer (SBA) question has five options. Extended matching questions (EMQs) group cases under a shared theme and option list. The order changes between sessions. Each option may be correct once, several times or never.</p><h2>Study and assessment</h2><p>Try Recall first to form an answer before seeing the options. After answering, open Key concepts to review the principles and how they apply to the case. Expand the explanations for every alternative. Where a choice fits another case, you can see the findings that support it. Comparison cases are unscored. In timed mode, feedback appears after submission. Select one paper and 200 questions for a three-hour practice session.</p><p>These are independent, AI-assisted revision materials. Public papers informed the format. Unofficial study lists suggested topics only. The questions and explanations are not official exam material. Check current clinical guidance using the references. There has been no independent clinical review or calibration against exam scores.</p><p>High-yield revision offers 200 questions across the two papers. The selection emphasises decision points in the Part 1 syllabus and sample papers. It does not predict exam frequency. A high-yield point appears after each answer in Study mode and after submission in Timed mode.</p><p>Under Reading list choose Edited in 4.5 to practise revised cases and feedback. Reviewed in 4.5 selects the 1,756 questions with direct Oxford support that received an additional subject review. Reviewed in 4.4 selects the other 1,975. Both groups include supplementary drills. Every question now has a subject reference and a review note after submission. The checks were AI-assisted. Shared options were reviewed together. Sources support the main reasoning and may not cover each detail. There is no independent clinical sign-off.</p><p>Version 4.5 uses the sixth edition of Clinical Dentistry, Applied Dental Sciences and the second edition of Integrated Dental Biosciences. Select Oxford pages under Reading list to limit practice to questions with specific page references. Page references identify the principle being tested. Use current guidance for clinical decisions and the linked sources for calculations. The Pink Book chapter menu follows the sixth edition. See Resources for the two Oxford handbooks, additional textbooks and current UK guidance. Some links provide publisher information only.</p><h2>Progress and privacy</h2><p>This app stores responses, bookmarks, the current quiz and local card review dates in this browser. Clearing site data removes progress. Progress does not sync with the portable app, another device or Anki. The standalone file works offline. External references require internet access. Use the same browser and location to retain access to your saved progress.</p><h2>Extra drills</h2><p>The supplementary questions are from MedMCQA, an Indian dataset. Keys can include errors or dated material. These questions are excluded from the UK practice deck. Pal, Umapathi and Sankarasubbu (2022), MedMCQA, Open Life Science AI. Training subset filtered, deduplicated, retagged and rewritten as supplementary prompts. AI-written explanations were added. The original IDs and answer keys are retained.</p><p>'+link('https://huggingface.co/datasets/openlifescienceai/medmcqa','MedMCQA dataset')+' · <a href="LICENSE.txt">Apache License 2.0</a></p></section>'
 }else{
  h+='<section class="box"><p>Use the official specification to plan revision and check clinical answers against current UK guidance. Third-party sets are linked separately. Avoid purported leaks and requests for personal documents or login details.</p></section>';
  for(const section of R){
   h+='<section class="box"><h2>'+esc(section.name)+'</h2>';
   if(section.name.includes('WhatsApp'))h+='<p class="note">Public listings only. Group availability and moderation can change. Protect your phone number and personal information.</p>';
   for(const entry of section.items)h+='<div class="detail"><strong>'+link(entry.url,entry.title)+'</strong><p>'+esc(entry.description)+'</p></div>';
   h+='</section>'
  }
 }
 page('resources',h+'</div>')
}
app.addEventListener('input',e=>{
 const f=e.target.dataset.field;if(!f)return;
 settings[view][f]=e.target.type==='checkbox'?e.target.checked:e.target.value;
 if((f==='priority'||f==='added')&&settings[view][f]){
  const other=f==='added'?'priority':'added';settings[view][other]=false;
  const control=app.querySelector('[data-field="'+other+'"]');if(control)control.checked=false
 }
 if(f==='book'||f==='chapter'){
  const c=settings[view];c.topic='All topics';c.added=false;c.priority=false;
  if(f==='book')c.chapter='All chapters';
  const scroll=window.scrollY;home(view==='cards');window.scrollTo(0,scroll);
  const field=app.querySelector('[data-field="'+f+'"]');if(field)field.focus({preventScroll:true});return
 }
 filter()
});
app.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
 const action=b.dataset.do,arg=b.dataset.arg,r=S.run;
 switch(action){
  case 'reload-updated':route();break;
  case 'group':Object.assign(settings[view],{group:arg,topic:'All topics',added:false,priority:false,book:'All sources',chapter:'All chapters',format:'All formats'});home(view==='cards');break;
  case 'start':start();break;
  case 'open-options':if(r&&covered(r)){r.opened[r.pos]=true;save();quiz(true);$('.answers button')?.focus({preventScroll:true})}break;
  case 'star':{const i=r.ids[r.pos];S.star[i]=!S.star[i];save();quiz(true);break}
  case 'fav':{const i=queue[at];S.fav[i]=!S.fav[i];save();review(true);break}
  case 'flip':shown=true;review(true);break;
  case 'rate':rate(Number(arg));break;
  case 'answer':answer(Number(arg));break;
  case 'jump':jump(Number(arg));break;
  case 'move':jump(r.pos+Number(arg));break;
  case 'finish':finish();break;
  case 'retry':begin(missed(),false);break;
  default:visit(action)
 }
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
 if(view==='review'){
  if(e.code==='Space'&&!shown&&e.target.tagName!=='BUTTON'){e.preventDefault();shown=true;review(true)}
  else if(/^[1-4]$/.test(e.key))rate(Number(e.key));
 }else if(view==='quiz'){
  const r=S.run;
  if(e.key==='ArrowRight')jump(r.pos+1);
  else if(e.key==='ArrowLeft')jump(r.pos-1);
  else if(/^[a-z]$/i.test(e.key)){
   const k=e.key.toUpperCase().charCodeAt(0)-65;
   if(!covered(r)&&k<Q[r.ids[r.pos]].options.length)answer(ordered(r,r.ids[r.pos])[k])
  }
 }
});
window.addEventListener('hashchange',route);
let pendingUpdated;
async function loadUpdated(){
 if(pendingUpdated)return;
 try{
  pendingUpdated=fetch('updated.json?v=491');
  const res=await pendingUpdated;
  if(!res.ok)throw Error('Updated');
  const next=await res.json();
  if(next.length!==original.length||!next.every((x,i)=>x.qid===original[i].qid.replace('P1-','U-')))throw Error('Updated data mismatch');
  updatedBank=next;
  if(view==='loading')route();
 }catch(e){
  if(view==='loading')page('updated','<section class="box stack"><h2>Could not load Updated</h2><p>Check your connection and try again. Practice remains available.</p>'+button('Try again','reload-updated','primary')+'</section>');
 }finally{pendingUpdated=null}
}
async function load(){
 try{
  if(window.ORE_DATA){[Q,F,R]=window.ORE_DATA}else [Q,F,R]=await Promise.all(['questions','cards','resources'].map(async file=>{const r=await fetch(file+'.json?v=491');if(!r.ok)throw Error(file);return r.json()}));
  original=Q;
  updatedBank=window.ORE_DATA?.[3]||null;
  try{const other=JSON.parse(localStorage.getItem(updateKey));if(other)Object.assign(updatedState,other)}catch{privateMode()}
  try{const previous=JSON.parse(localStorage.getItem(storeKey));if(previous)Object.assign(S,previous)}catch{privateMode()}
  loaded=true;route();tick();setInterval(tick,1000)
 }catch(err){
  console.error(err);app.innerHTML='<section class="box stack"><h2>Could not load the study materials</h2><p>Check your connection and try again.</p></section>';
  const b=document.createElement('button');b.textContent='Reload';b.onclick=()=>location.reload();app.firstChild.append(b)
 }
}
load();
