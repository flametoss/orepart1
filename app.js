'use strict';
const app=document.querySelector('#app'), $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=i=>i.toLocaleString('en-GB'), key=i=>String.fromCharCode(65+i), kind=q=>q.theme?'EMQ':'SBA', paper=q=>q.paper==='X'?'Extra drills':'Paper '+q.paper;
const button=(name,id,cls='',args='',disabled=false)=>'<button type="button" class="'+cls+'" data-do="'+id+'" data-arg="'+esc(args)+'" '+(disabled?'disabled':'')+'>'+name+'</button>';
const link=(url,txt)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(txt)+'</a>';
const storeKey='ore.part1.2026.v2';
let Q=[],F=[],R=[],S={result:{},star:{},due:{},days:{},fav:{},run:null},loaded=false,view='',list=[],queue=[],at=0,shown=false;
let original=[],updatedBank=null,updatedMode=false,originalState=S;
const updateKey='ore.part1.updated.49';
const updatedState={result:{},star:{},run:null};
function activate(next){
 if(next===updatedMode)return;
 updatedMode=next; Q=next?updatedBank:original;
 S=next?updatedState:originalState;
 settings.practice=next?updatedSettings:originalSettings;
}
function privateMode(){
 $('#alert').textContent='Storage unavailable. Progress will last until this tab closes.';
 $('.local').textContent='Temporary session';
}
function save(){try{localStorage.setItem(updatedMode?updateKey:storeKey,JSON.stringify(S))}catch{privateMode()}}
const setText=(selector,text)=>{let target=$(selector);if(target)target.textContent=text};
function page(active,html,keep=false){
 if(updatedMode&&active==='practice')active='updated';
 document.querySelectorAll('nav a').forEach(a=>{a.classList.toggle('active',a.hash==='#'+active);if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 app.innerHTML=html;
 if(!keep){app.focus({preventScroll:true});window.scrollTo(0,0)}
}
function visit(where){
 if(updatedMode&&['practice','quiz','navigator','results'].includes(where))where=where==='practice'?'updated':'updated/'+where;
 if(location.hash==='#'+where)route();else location.hash=where}
function route(){
 if(!loaded)return;
 const path=location.hash.slice(1)||'practice';
 const useUpdated=/^updated(?:\/(?:quiz|results|navigator))?$/.test(path);
 if(useUpdated&&!updatedBank){
  view='loading';
  page('updated','<section class="box">Loading Updated…</section>');
  loadUpdated();return
 }
 activate(useUpdated);
 view=useUpdated?(path.split('/')[1]||'practice'):path;
 if(S.run?.timed&&!S.run.done&&timeLeft()===0){finish(true);if(['quiz','navigator'].includes(view))return}
 if(!S.run&&['quiz','results','navigator'].includes(view))view='practice';
 if(view==='results'&&!S.run.done)view='quiz';
 if(view==='review'&&(!queue.length||at>=queue.length))view='cards';
 if(view==='practice')home(false);
 else if(view==='cards')home(true);
 else if(view==='review')review();
 else if(view==='quiz')quiz();
 else if(view==='results')results();
 else if(view==='navigator')navigatorPage();
 else if(view==='resources'||view==='about')resources(view==='about');
 else{view='practice';home(false)}
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function clock(t){return [Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(x=>String(x).padStart(2,'0')).join(':')}
const hero=(eyebrow,title,items)=>'<section class="hero"><img src="anatomy.svg" alt=""><div class="kicker">'+eyebrow+'</div><h1>'+title+'</h1><div class="metrics">'+items.map(x=>'<span>'+x+'</span>').join('')+'</div></section>';
const bar=(current,total)=>'<div class="bar"><div style="width:'+current*100/total+'%"></div></div>';
const stat=(name,count,style)=>'<div class="stat spread"><span><i class="'+style+'"></i>'+name+'</span><b>'+n(count)+'</b></div>';
const settings={practice:{group:'Both',topic:'All topics',book:'All sources',chapter:'All chapters',format:'All formats',status:'All questions',mode:'Study',size:'20',search:'',added:false,priority:false,recall:false},
 cards:{group:'All cards',topic:'All topics',book:'All sources',chapter:'All chapters',status:'New and due',size:'20',search:''}};
const originalSettings=settings.practice,updatedSettings={...settings.practice};
function select(id,name,values){
 const pick=settings[view][id];
 return '<label>'+name+'<select data-field="'+id+'">'+values.map(s=>'<option '+(pick===s?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>'
}
function bank(flash,g){
 const data=flash?F:Q;
 return data.map((_,i)=>i).filter(i=>flash?g==='All cards'||F[i].kind===g:g==='Both'?Q[i].paper!=='X':paper(Q[i])===g)
}
function size(){
 const count=settings[view].size;
 return count==='All'?list.length:Math.min(list.length,Number(count))
}
function bookMatch(d,i,c){
 return c.book==='Edited in 4.6'?!!d.edited46:c.book==='Reviewed in 4.5'?!!d.direct45:c.book==='Edited in 4.5'?!!d.edited45:c.book==='Reviewed in 4.4'?!!d.evidence&&!d.direct45:c.book==='Edited in 4.4'?!!d.edited44:c.book==='Oxford pages'?!!d.oxford:c.book==='All sources'||c.book==='Handbook additions'&&!!d.book||c.book==='Earlier additions'&&i>=1271&&i<2231||c.book===d.book+' Book'
}
function readingLabel(item){return item.reading?'<p class="note reading">Revision topic · '+esc(item.reading)+'</p>':''}
function filter(){
 const c=settings[view],flash=view==='cards',find=c.search.toLowerCase().trim(),now=Date.now();
 list=bank(flash,c.group).filter(i=>{
  const item=flash?F[i]:Q[i];
  if(!bookMatch(item,i,c)||c.chapter!=='All chapters'&&item.reading!==c.chapter)return false;
  if(c.topic!=='All topics'&&c.topic!==item.topic)return false;
  if(flash){
   const d=S.due[i]||0;
   if(!({'New and due':d<=now,'All cards':true,New:!d,Due:d&&d<=now,Bookmarked:S.fav[i]}[c.status]))return false;
   return (item.cid+' '+item.front+' '+(item.oxford||'')+' '+item.back+' '+item.topic+' '+item.code).toLowerCase().includes(find)
  }
  if(c.priority&&!item.focus||c.added&&!item.challenge||c.format!=='All formats'&&kind(item)!==c.format)return false;
  if(!({'All questions':true,Unanswered:!S.result[i],Mistakes:S.result[i]<0,Bookmarked:S.star[i],Correct:S.result[i]===1}[c.status]))return false;
  return (item.qid+' '+(updatedMode?item.qid.replace('U-','P1-')+' ':'')+(item.oxford||'')+' '+item.stem+' '+item.topic+' '+item.options.join(' ')).toLowerCase().includes(find)
 });
 const count=size();
 if(!flash&&$('#recall-control'))$('#recall-control').style.display=c.mode==='Timed exam'?'none':'';
 setText('#matches',n(list.length)+' available'+(c.mode==='Timed exam'?' · '+clock(count*54):''));
 $('#start').disabled=!count;
 setText('#start',count?(flash?'Review '+n(count)+(count===1?' card':' cards'):'Start '+n(count)+(count===1?' question':' questions')):'No matches');
 setText('#hint',flash?'Due cards come first. Ratings set your next review on this device.':c.mode==='Timed exam'?'54 seconds per question. The timer continues if you leave. Explanations appear after submission.':'After you answer, expand the incorrect options or try a comparison case. For a full paper, select Paper A or B, Timed exam and 200 questions.')
}
function home(flash){
 if(flash) Object.assign(settings.cards,{group:'All cards',book:'All sources',chapter:'All chapters',topic:'All topics'});
 const c=settings[view],extra=c.group==='Extra drills',members=bank(flash,c.group),now=Date.now(),r=S.run;
 const groups=flash?[]:['Both','Paper A','Paper B','Extra drills'];
 const info=flash?{}:
 {Both:'Mixed UK practice across both papers.', 'Paper A':'Applied dental science and human disease.', 'Paper B':'Clinical dentistry, ethics, law, safety and communication.', 'Extra drills':'Supplementary MedMCQA questions from India. Keys can be dated or incorrect. Check current UK guidance.'};
 const intro=flash?hero('Active recall','Anki study cards',[n(F.length)+' cards','One deck','Single blanks']):hero('UK dentistry · ORE Part 1',updatedMode?'Updated':'Question bank',[n(bank(false,'Both').length)+' UK questions',updatedMode?'Separate progress':n(F.length)+' study cards']);
 let html=intro;
 if(updatedMode)html+='<p class="edition">Rewritten cases with more single best answer questions. Your Practice scores, bookmarks and unfinished session stay separate.</p>';
 if(!flash&&r&&!r.done)html+='<div class="spread resume"><div><strong>Continue '+(r.timed?'timed exam':'studying')+'</strong><div class="sub">'+r.choice.filter(x=>x>=0).length+' of '+r.ids.length+' answered'+(r.timed?' · Timer running':'')+'</div></div>'+button('Resume','quiz','primary')+'</div>';
 const data=flash?F:Q;
 const editions=['All sources'];if(members.some(i=>data[i].edited46))editions.push('Edited in 4.6');if(members.some(i=>data[i].oxford))editions.push('Oxford pages');if(members.some(i=>data[i].direct45))editions.push('Reviewed in 4.5');if(members.some(i=>data[i].edited45))editions.push('Edited in 4.5');if(members.some(i=>data[i].qid&&data[i].evidence&&!data[i].direct45))editions.push('Reviewed in 4.4');if(members.some(i=>data[i].edited44))editions.push('Edited in 4.4');
 const added=members.filter(i=>data[i].book);
 if(added.length)editions.push('Handbook additions',...['Pink Book','Blue Book'].filter(b=>added.some(i=>b===data[i].book+' Book')));
 if(!flash&&members.some(i=>i>=1271&&i<2231))editions.push('Earlier additions');
 const pool=members.filter(i=>bookMatch(data[i],i,c));
 const chapters=[...new Set(pool.map(i=>data[i].reading).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 const topics=[...new Set(pool.filter(i=>c.chapter==='All chapters'||data[i].reading===c.chapter).map(i=>data[i].topic))].sort();
 const seen=members.filter(i=>flash?S.due[i]:S.result[i]).length;
 const right=members.filter(i=>S.result[i]===1).length,due=flash?members.filter(i=>S.due[i]&&S.due[i]<=now).length:0;
 const pc=Math.round(100*seen/(members.length||1));
 if(flash)html+='<div class="layout"><section class="box"><h2>Review your cards</h2><p class="note">Recall the missing word or phrase. Reveal the answer, then choose when to see that card again.</p>';
 else html+='<div class="layout"><section class="box"><h2>'+(flash?'Choose a deck':'Build a session')+'</h2><div class="strip">'+groups.map(g=>button((g==='Both'?'Both papers':g)+'<small>'+n(bank(flash,g).length)+'</small>','group',c.group===g?'chosen':'',g)).join('')+'</div><p class="note '+(extra?'warn':'')+'">'+info[c.group]+'</p>';
 if(!flash&&editions.length>1)html+='<div class="bookgrid">'+select('book','Reading list',editions)+(chapters.length?select('chapter','Handbook chapter',['All chapters',...chapters]):'')+'</div>';
 if(c.chapter!=='All chapters')html+='<p class="note reading">'+esc(c.chapter)+'</p>';
 html+='<div class="grid">'+(flash?'':select('topic','Topic',['All topics',...topics]))+
 select('status','Review',flash?['New and due','All cards','New','Due','Bookmarked']:['All questions','Unanswered','Mistakes','Bookmarked','Correct'])+
 (flash?'':select('mode','Mode',['Study','Timed exam'])+select('format','Format',['All formats','SBA','EMQ']))+
 select('size',flash?'Cards':'Questions',['10','20','50','100',...(flash?[]:['200']),'All'])+
 '<label class="search">Search<input type="search" data-field="search" placeholder="'+(flash?'Keyword, card ID or GDC code':updatedMode?'Keyword, U or P1 number':'Keyword or P1 number')+'" value="'+esc(c.search)+'"></label></div>';
 if(!flash&&!extra&&c.book==='All sources'&&c.chapter==='All chapters')html+='<label class="check high"><input data-field="priority" type="checkbox" '+(c.priority?'checked':'')+'>High-yield revision ('+n(members.filter(i=>data[i].focus).length)+')</label>';
 if(!flash&&!extra&&c.book==='All sources'&&c.chapter==='All chapters')html+='<label class="check"><input data-field="added" type="checkbox" '+(c.added?'checked':'')+'>Only new challenge questions ('+n(members.filter(i=>data[i].challenge).length)+')</label>';
 if(!flash)html+='<label class="check" id="recall-control" '+(c.mode==='Timed exam'?'style="display:none"':'')+'><input data-field="recall" type="checkbox" '+(c.recall?'checked':'')+'>Recall first · hide answer options until requested</label>';
 html+='<div class="actions spread"><strong id="matches" class="good" aria-live="polite"></strong><button id="start" class="primary begin" data-do="start"></button></div><p class="note" id="hint"></p></section>';
 html+='<aside class="stack"><section class="box"><h2>Your progress</h2><div class="ringrow"><div class="ring" style="--pc:'+pc+'"><strong>'+pc+'%</strong></div><div><b>'+n(seen)+' / '+n(members.length)+'</b><p class="sub">'+(flash?'Cards studied':'Questions tried')+'</p></div></div>';
 html+=(flash?stat('New',members.length-seen,'')+stat('Due now',due,'bad'):stat('Correct',right,'')+stat('To revisit',seen-right,'bad'))+stat('Bookmarked',members.filter(i=>flash?S.fav[i]:S.star[i]).length,'gold');
 if(!flash&&r?.done)html+='<div class="actions">'+button('See last result','results','secondary')+'</div>';
 html+='</section>';
 if(flash)html+=downloads();
 else html+='<section class="box helper"><h2>Revise with Anki</h2><p>Practise recall here or download the cards and UK questions for your Anki app.</p>'+button('Open study cards','cards')+'<a class="btn secondary" download="ORE - '+(updatedMode?'Updated':'UK')+' questions.apkg" href="'+(updatedMode?(window.deckURLs?.updated||'updated.apkg?v=491'):(window.deckURLs?.practice||'practice.apkg?v=491'))+'">Export '+(updatedMode?'Updated':'UK')+' questions</a>'+'</section>';
 html+='</aside></div>';
 page(view,html);filter()
}
function downloads(){
 return '<section class="box"><h2>Download for Anki</h2><p class="note" style="margin-bottom:14px">One mixed deck with a short answer behind each blank. Anki schedules reviews independently.</p>'+
 [['study','ORE Part 1',F.length]].map(([f,name,count])=>'<div class="download"><div><b>'+name+'</b><p>'+n(count)+' cards</p></div><a class="btn secondary" download="ORE - '+name+'.apkg" href="'+(window.deckURLs?.[f]||f+'.apkg?v=491')+'" aria-label="Download '+name+'">Download</a></div>').join('')+'</section>'
}
// Store answers against the source indices so existing bookmarks and sessions still work.
const setId=i=>Q[i].theme?Q[i].paper+'|'+(Q[i].theme==='Ecology of dental plaque'?'Explain a caries-related ecological observation':Q[i].theme):String(i);
function begin(ids,timed){
 const order={};
 for(const i of ids)order[setId(i)]??=shuffle(Q[i].options.map((_,k)=>k));
 S.run={ids,order,choice:ids.map(()=>-1),pos:0,timed,done:false,until:Date.now()+54000*ids.length,
        recall:!timed&&settings.practice.recall,opened:{}};
 save();visit('quiz')
}
function ordered(r,i){return r.order?.[setId(i)]||Q[i].options.map((_,k)=>k)}
function covered(r){return r.recall&&!r.done&&!r.opened[r.pos]&&r.choice[r.pos]<0}
function practiceSet(pool,limit){
 const sba=[],sets=new Map();
 for(const i of shuffle(pool.slice())){
  if(!Q[i].theme){sba.push([i]);continue}
  const g=setId(i);
  if(!sets.has(g))sets.set(g,[]);
  sets.get(g).push(i)
 }
 // Draw several cases from a shared option list. Retain the pool's overall format mix.
 const target=updatedMode?Math.max(limit-(pool.length-sba.length),Math.min(sba.length,Math.round(limit*.6))):Math.min(sba.length,Math.round(limit*sba.length/pool.length));
 const blocks=sba.slice(0,target);
 let left=limit-target;
 if(left>0){
  const bins=shuffle(Array.from(sets.values())),packs=new Map();
  while(left>0&&bins.length){
   const set=bins.shift(),g=setId(set[0]);
   if(!packs.has(g))packs.set(g,[]);
   const take=Math.min(set.length,left,left===4?4:left===5?2:3);
   packs.get(g).push(...set.splice(0,take));left-=take;
   if(set.length)bins.push(set)
  }
  blocks.push(...packs.values())
 }
 return shuffle(blocks).flat()
}


function start(){
 filter();if(!list.length)return;
 if(view==='cards'){
  const now=Date.now(),rank=i=>S.due[i]&&S.due[i]<=now?0:1;
  queue=shuffle(list.slice()).sort((a,b)=>rank(a)-rank(b)).slice(0,size());at=0;shown=false;visit('review');return
 }
 if(S.run&&!S.run.done&&!confirm('Replace the unfinished session? Saved study answers and bookmarks remain. Unsubmitted timed answers will be lost.'))return;
 begin(practiceSet(list,size()),settings.practice.mode==='Timed exam')
}
function timeLeft(){return Math.max(0,Math.ceil((S.run.until-Date.now())/1000))}
function tick(){
 const r=S.run;if(!r||r.done||!r.timed)return;
 if(!timeLeft()){finish(true);return}
 setText('#timer',clock(timeLeft()))
}
function finish(auto=false){
 const r=S.run;if(r.done)return visit('results');
 const skipped=r.choice.filter(k=>k<0).length;
 if(!auto&&(skipped||r.timed)&&!confirm('Finish this session with '+skipped+' unanswered? You can then review all explanations.'))return;
 r.ids.forEach((i,j)=>{if(r.choice[j]>=0)S.result[i]=r.choice[j]===Q[i].correct?1:-1});
 r.done=true;save();if(!auto||['quiz','navigator'].includes(view))visit('results');else if(view==='practice')home(false)
}
function answer(k){
 const r=S.run,i=r.ids[r.pos],q=Q[i];
 if(covered(r)||r.done||(!r.timed&&r.choice[r.pos]>=0)||k>=q.options.length&&r.timed)return;
 if(r.timed&&!timeLeft())return finish(true);
 r.choice[r.pos]=k;
 if(!r.timed)S.result[i]=k===q.correct?1:-1;
 save();quiz(true);
 if(!r.timed&&$('#why'))$('#why').scrollIntoView({block:'start'})
}
function clinicalStem(q){
 return (q.instruction&&q.ask!==q.instruction?'<p class="task">'+esc(q.instruction)+'</p>':'')+
 (q.case?'<p class="findings">'+esc(q.case)+'</p>':'')+'<h1 class="case">'+esc(q.ask)+'</h1>'
}
function caseText(q){
 return (q.instruction&&q.ask!==q.instruction?'<p class="note">'+esc(q.instruction)+'</p>':'')+
 (q.case?'<p>'+esc(q.case)+'</p>':'')+'<p><strong>'+esc(q.ask)+'</strong></p>'
}
function comparison(q,r){
 const picked=r.choice[r.pos],selected=q.contrast[picked],peer=selected??q.compare,alt=Q[peer];
 let body='';
 if(q.pivot)body+='<p class="pivot">'+esc(q.pivot)+'</p>';
 if(q.changes){
  const k=q.changes[picked]?picked:q.changes.findIndex(Boolean);
  body+='<p class="pivot">'+esc(q.changes[k])+'<br><strong>'+esc(q.options[k])+'</strong></p>'
 }
 if(alt){
  const inSet=q.contrast.includes(peer);
  const pending=!r.done&&r.ids.some((id,p)=>peer===id&&r.choice[p]<0);
  body+='<p class="tagline">'+(selected!=null?'When your choice fits':inSet?'Different findings':'Related practice')+' · '+esc(alt.qid)+'</p>'+caseText(alt)
    +'<details class="worked"><summary>'+(pending?'Reveal answer to a question still in this session':'Reveal the comparison answer')+'</summary><b>'+esc(alt.options[alt.correct])+'</b><p>'+esc(alt.why)+'</p>'+handbookNote(alt)+'<div class="source">'+link(alt.ref,alt.label)+'</div></details>'
 }
 return '<details class="fold contrast"><summary>When would the answer change?</summary><div class="compare">'+body+'</div></details>'
}
function keyConcepts(q){
 const items=q.concepts.map(([title,body])=>'<div><dt>'+esc(title)+'</dt><dd>'+esc(body)+'</dd></div>').join('');
 const applied=q.evidence!==q.why?'<div class="application"><dt>In this case</dt><dd>'+esc(q.evidence)+'</dd></div>':'';
 return '<details class="fold concepts" open><summary>Key concepts</summary><dl>'+items+applied+'</dl></details>'
}
function feedback(q,r,picked,order){
 const letters=k=>key(order.indexOf(k));
 const reason=(j,title,cls)=>'<div class="explain '+cls+'"><b>'+title+' · '+letters(j)+'. '+esc(q.options[j])+'</b><p>'+esc(j===q.correct?q.why:q.wrong[j])+'</p></div>';
 let h='<section id="why" aria-label="Answer review" style="scroll-margin-top:16px">';
 h+=reason(q.correct,picked===q.correct?'Correct':picked<0?'Skipped · answer':picked===q.options.length?'Revealed':'Correct answer','right');
 if(q.focus)h+='<div class="yield-point"><strong>High-yield point</strong><p>'+esc(q.focus)+'</p></div>';
 if(picked!==q.correct&&picked>=0&&picked<q.options.length)h+=reason(picked,'Your choice','wrong');
 h+=keyConcepts(q);
 h+='<details class="fold"><summary>Explain all incorrect options <span class="count">'+(order.length-1)+'</span></summary>';
 for(const k of order){
  if(k===q.correct)continue;
  const alt=Q[q.contrast[k]],change=q.changes?.[k];
  h+='<div class="detail"><b>'+letters(k)+'. '+esc(q.options[k])+'</b>'+(picked===k?'<span class="choice-tag">Your choice</span>':'')+'<p>'+esc(q.wrong[k])+'</p>';
  if(change)h+='<p class="switch"><strong>What would change</strong> · '+esc(change)+'</p>';
  else if(alt){
   h+='<details class="worked"><summary>When this option fits</summary>'+caseText(alt)+'<p class="switch"><b>'+esc(alt.options[alt.correct])+'</b> · '+esc(alt.why)+'</p>'+handbookNote(alt)+'<div class="source">'+link(alt.ref,alt.label)+'</div></details>'
  }
  h+='</div>'
 }
 return h+'</details>'+comparison(q,r)+handbookNote(q,true)+'<div class="source">'+link(q.ref,q.label)+'</div>'+readingLabel(q)+(q.paper==='X'?'<p class="note warn">Supplementary non-UK material. Verify the source key before relying on it.</p>':'')+'</section>'
}


function quiz(keep=false){
 const r=S.run,i=r.ids[r.pos],q=Q[i],picked=r.choice[r.pos],last=r.pos===r.ids.length-1;
 if(r.timed&&!r.done&&!timeLeft())return finish(true);
 const show=r.done||(!r.timed&&picked>=0),count=r.choice.filter(x=>x>=0).length;
 let h='<div class="stack narrow"><div class="spread"><b>Question '+(r.pos+1)+' of '+r.ids.length+'</b><b class="good">'+(r.done?'Review':r.timed?'<span id="timer">'+clock(timeLeft())+'</span>':count+' answered')+'</b></div>'+bar(count,r.ids.length);
 h+='<div class="spread"><div class="row">'+button(S.star[i]?'★ Saved':'☆ Save','star',S.star[i]?'gold':'')+button('Navigator','navigator')+'</div>'+button(r.done?'Results':'Finish','finish')+'</div>';
 const order=ordered(r,i),hide=covered(r);
 h+='<article class="box"><div class="spread heading"><span class="kicker">'+paper(q)+' · '+kind(q)+(r.timed&&!show?'':' · '+esc(q.topic))+'</span><span class="item-id">'+(updatedMode?'Updated · ':'')+esc(q.qid)+'</span></div>';
 if(q.theme){
  const ids=r.ids.filter(id=>setId(id)===setId(i));
  h+='<div class="shared"><strong>'+esc(q.theme)+'</strong><p>'+(ids.length>1?'Case '+(ids.indexOf(i)+1)+' of '+ids.length+' · ':'')+'Select one answer. Each option may be used once, more than once or not at all.</p></div>'
 }
 h+=clinicalStem(q);
 if(hide)h+='<div class="recall"><p>Decide on an answer before looking at the options.</p>'+button('Show options','open-options','primary')+'</div>';
 else{
  h+='<div class="answers">';
  order.forEach((k,j)=>{
   const cls=show?k===q.correct?'right':picked===k?'wrong':'':picked===k?'pick':'';
   h+=button('<b>'+key(j)+'</b><span>'+esc(q.options[k])+(cls==='right'?' ✓':cls==='wrong'?' ✕':'')+'</span>','answer',cls,k,show)
  });
  h+='</div>';
 }
 if(show)h+=feedback(q,r,picked,order);


 h+='<div class="spread actions">'+button('Back','move','',-1,r.pos===0)+(!hide&&!show&&!r.timed?button('Show answer','answer','',q.options.length):!show&&picked>=0?button('Clear','answer','',-1):'')+button(last?r.done?'Results':'Finish':'Next',last?'finish':'move','primary',1)+'</div></article></div>';
 page('practice',h,keep)
}
function jump(p){if(p<0||p>=S.run.ids.length)return;S.run.pos=p;save();visit('quiz')}
function missed(){return S.run.ids.filter((i,j)=>S.run.choice[j]!==Q[i].correct)}
function results(){
 const r=S.run,bad=missed(),total=r.ids.length,score=total-bad.length,skip=r.choice.filter(v=>v<0).length,revealed=r.ids.filter((i,j)=>r.choice[j]===Q[i].options.length).length;
 let h=hero('Session review',score+' of '+total+' correct',[Math.round(100*score/total)+'%',bad.length-skip-revealed+' incorrect',revealed+' revealed',skip+' skipped']);
 h+='<div class="stack narrow"><div class="row">'+button('Review answers','jump','primary',0)+(bad.length?button('Retry missed','retry'):'')+button('Navigator','navigator')+button('New session','practice')+'</div><section class="box"><h2>By topic</h2><p class="note">Select a topic to open its first question.</p>';
 const stats=new Map();
 r.ids.forEach((i,j)=>{const q=Q[i],topic=paper(q)+' · '+q.topic;if(!stats.has(topic))stats.set(topic,{first:j,right:0,count:0});const s=stats.get(topic);s.count++;if(r.choice[j]===q.correct)s.right++});
 for(const [topic,s] of stats)h+='<div class="spread detail">'+button(esc(topic),'jump','',s.first)+'<b>'+s.right+' / '+s.count+'</b></div>';
 page('practice',h+'</section></div>')
}
function navigatorPage(){
 const r=S.run;
 let h='<section class="box stack narrow"><div class="spread"><h2>Question navigator</h2>'+button('Return','quiz')+'</div><p class="sub">'+(r.done?'Green is correct. Red marks mistakes.':'Blue marks answered questions.')+' A star marks a bookmark.</p><div class="nums">';
 r.ids.forEach((i,j)=>{h+=button(String(j+1)+(S.star[i]?'★':''),'jump','number '+(j===r.pos?'current ':'')+(r.choice[j]===-1?'':!r.done?'filled':r.choice[j]===Q[i].correct?'good':'bad'),j)});
 page('practice',h+'</div>'+button(r.done?'Results':'Finish session','finish','primary')+'</section>')
}


function handbookNote(q,inConcepts=false){
 let h=q.oxford?'<div class="oxford-note"><strong>Handbook reading</strong>'+q.oxford.split("\n").map(v=>'<p>'+esc(v)+'</p>').join("")+'</div>':'';
 if(q.evidence){
  if(!inConcepts)h+='<div class="oxford-note"><strong>Review note · '+(q.review==='external'?'Subject references':'Subject evidence')+'</strong><p>'+esc(q.evidence)+'</p></div>';
  if(q.refURLs?.length)h+='<details class="fold"><summary>Additional references ('+q.refURLs.length+')</summary>'+q.refURLs.map((v,j)=>'<p class="source">'+link(v,q.refTitles[j])+'</p>').join('')+'</details>';
 }
 return h;
}
