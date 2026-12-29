'use strict';
const [Q,F,IMG,BOOK,RES]=window.BANK, byQ=new Map(Q.map(q=>[q.id,q])),byF=new Map(F.map(f=>[f.id,f]));
const $=x=>document.getElementById(x),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),num=x=>Number(x).toLocaleString('en-GB'),cap=x=>x.charAt(0).toUpperCase()+x.slice(1);
const now=()=>Date.now(),day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),dateText=(t,opts={day:'numeric',month:'short'})=>new Date(t).toLocaleDateString('en-GB',opts),diffDate=()=>st.date?Math.round((Date.parse(st.date)-Date.parse(day()))/86400000):null,sec=t=>[Math.floor(t/3600),Math.floor(t%3600/60),t%60].map(n=>String(n).padStart(2,'0')).join(':'),pct=(n,m)=>m?Math.round(100*n/m)+'%':'—',key='ore.part1.five.1';
const initial=()=>({version:5,date:'',goal:20,marks:{},cards:{},pinned:{},notes:{},tags:{},log:[],history:[],run:null});
let st=initial(),storage=true;try{let raw=localStorage.getItem(key);if(raw){const parsed=JSON.parse(raw);if(validBackup(parsed))st=parsed;else storage=false}}catch(e){storage=false}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(st));storage=true}catch(e){storage=false;notice('Storage unavailable. Use Settings to export a backup.')}};
let tm;function notice(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,3500)}
const ico=(n,size=18)=>'<svg width="'+size+'" height="'+size+'" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[n]||ICONS.Circle).map(([k,o])=>'<'+k+' '+Object.entries(o).map(([a,v])=>a+'="'+v+'"').join(' ')+'/>').join('')+'</svg>';
const btn=(act,label,ic='',cl='',extra='')=>'<button type="button" class="btn '+cl+'" data-do="'+esc(act)+'" '+extra+'>'+(ic?ico(ic):'')+esc(label)+'</button>',icon=(act,label,ic,cl='')=>btn(act,'',ic,'icon '+cl,'aria-label="'+esc(label)+'" title="'+esc(label)+'"'),chip=(s,cl='')=>'<span class="chip '+cl+'">'+esc(s)+'</span>',link=(u,l)=>'<a class="out" rel="noopener noreferrer" target="_blank" href="'+esc(u)+'">'+esc(l)+ico('ArrowUpRight',14)+'</a>',letter=i=>String.fromCharCode(i+65), meter=(v)=>'<div class="meter"><i style="width:'+Math.min(100,Math.max(0,v||0))+'%"></i></div>';
const nav=[['today','Today','LayoutDashboard'],['practice','Practice','BookOpen'],['mock','Mock exams','Timer'],['cards','Anki cards','Layers'],['notebook','Notebook','NotebookPen'],['syllabus','Syllabus','ListChecks'],['progress','Progress','ChartNoAxesCombined'],['library','References','Library']];
let hideChoices=false,view='today',sort='smart',filter={p:'',area:'',topic:'',kind:'',pool:'',text:'',size:20},cf='',cMode='due',tray=null,notef='miss',more=25,exam='A',markedOnly=false;
const stat=q=>st.marks[q.id],seen=q=>!!stat(q),missed=q=>seen(q)&&!stat(q).ok,weak=q=>missed(q)||stat(q)?.conf==='Guess',booked=q=>!!st.pinned[q.id],due=f=>(st.cards[f.id]?.due||0)<=now(),dueOld=f=>st.cards[f.id]&&due(f);
const linkCards=q=>q.links.map(k=>byF.get(k)).filter(Boolean),dataList=v=>[...new Set(v)].sort(),pick=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
function dialog(title,body){$('modal').innerHTML='<div class="row spread"><h2>'+esc(title)+'</h2>'+icon('close','Close','X')+'</div>'+body;if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0}
const close=()=>$('modal').close(),blank=(title,txt,action='practice',label='Go to practice')=>'<div class="empty">'+ico('BookOpenCheck',34)+'<h2>'+esc(title)+'</h2><p>'+esc(txt)+'</p>'+btn('go:'+action,label,'ArrowRight','primary')+'</div>';
function route(x){close();document.body.classList.remove('open');if(location.hash==='#'+x)render();else location.hash=x}
const intro=(k,t,p='',a='')=>'<div class="intro"><div>'+(k?'<div class="eyebrow">'+esc(k)+'</div>':'')+'<h1>'+esc(t)+'</h1>'+(p?'<p>'+esc(p)+'</p>':'')+'</div>'+a+'</div>';
function shell(){
 const on=(view==='quiz'||view==='results')?st.run?.exam?'mock':'practice':view;
 const rail=nav.map(([id,label,g],i)=>(i===1?'<div class="menuTitle">Study</div>':i===5?'<div class="menuTitle">Review</div>':'')+'<a href="#'+id+'" class="'+(id===on?'active':'')+'">'+ico(g,20)+label+(id==='notebook'&&Q.some(missed)?'<span class="count">'+Q.filter(missed).length+'</span>':'')+'</a>').join('');
 const legacy=location.hostname==='study.orepart1.example'&&window.chrome?.webview?'#classic':location.protocol==='file:'&&/\/5\.0\/site\//.test(location.pathname)?'../../ORE-Part-1.html#updated':'../index.html#updated';
 $('rail').innerHTML='<a class="brand" href="#today"><img src="mark.svg" width="38" height="38" alt=""><strong>ORE <span>Part 1</span></strong><em>5.0</em></a><nav>'+rail+'</nav><div class="railFoot"><a href="#settings">'+ico('Settings',20)+'Settings</a><a href="'+legacy+'" '+(legacy.startsWith('#')?'data-do="classic"':'')+'>'+ico('ArrowLeft',19)+'Back to 4.9.1</a></div>';
 const night=document.documentElement.dataset.mode!=='light',date=diffDate();
 $('top').innerHTML='<div class="row">'+icon('hamburger','Toggle menu','Menu','hamb')+'<span class="crumb">ORE Part 1 '+ico('ChevronRight',14)+'</span><b>'+esc(({quiz:'Session',results:'Review',settings:'Settings'})[view]||nav.find(x=>x[0]===on)?.[1]||'Today')+'</b></div><div class="row tools">'+(st.run&&!st.run.done&&view!=='quiz'?btn('resume','Resume','Play','small resume'):'')+btn('date',date===null?'Set exam date':date>0?date+' days left':date===0?'Exam day':'Edit exam date','CalendarDays','small date')+icon('theme',night?'Light mode':'Dark mode',night?'Sun':'Moon')+'</div>';
}
function render(scroll=true){
 view=location.hash.slice(1)||'today';if(view==='quiz'&&st.run?.done)view='results';
 if(view==='quiz'&&!st.run)view='practice';if(view==='results'&&!st.run?.done)view='progress';
 const pages={today,practice,mock,cards,notebook,syllabus,progress,library,settings,quiz,results};const fn=Object.hasOwn(pages,view)?pages[view]:today;
 shell();$('main').innerHTML=(!storage?'<div class="warn">Storage unavailable. Export a backup in Settings.</div>':'')+fn()+'<footer>Independent Part 1 revision · '+(storage?'Progress saved on this device':'Storage unavailable')+' · <a href="#library">Sources and limitations</a></footer>';
 if(scroll){window.scrollTo(0,0);$('main').focus({preventScroll:true})}
 tick()
}
function summary(xs){let n=0,right=0,guessed=0;for(let q of xs){if(seen(q)){n++;if(stat(q).ok)right++;if(stat(q).conf==='Guess')guessed++}}return {n,right,guessed,pc:n?100*right/n:0,total:xs.length}}
const pap=(p)=>Q.filter(q=>q.p===p);
function days(){let list=[];for(let i=6;i>=0;i--){let d=new Date();d.setDate(d.getDate()-i);list.push([d,st.log.find(r=>r.d===day(d))||{n:0,c:0}])}return list}
function plan(){
 let left=diffDate(),unseen=Q.filter(x=>x.hi&&!seen(x)).length;
 return left>0?Math.min(80,Math.max(st.goal,Math.ceil(unseen/left))):st.goal
}
function focusLink(id,title,caption,ic,accent=''){
 return '<button class="focusLink '+accent+'" data-do="'+id+'"><span class="glyph">'+ico(ic,21)+'</span><span><strong>'+esc(title)+'</strong><small>'+esc(caption)+'</small></span>'+ico('ChevronRight')+'</button>'
}
function today(){
 const d=days(),total=plan(),done=d[6][1].n,n=Math.max(0,total-done),over=F.filter(dueOld).length,wrong=Q.filter(missed).length,run=st.run&&!st.run.done?st.run:null;
 const text=run?run.title:n?'Your daily practice':'Daily target reached';
 const act=run?'resume':'daily';
 return intro(dateText(now(),{weekday:'long',day:'numeric',month:'long'}),'Today’s revision')+
 '<div class="dash"><div class="hero"><img class="plate" src="plate.svg" alt=""><div class="heroText"><div class="eyebrow">'+ico(run?'Play':'Crosshair',16)+(run?'In progress':'Study plan')+'</div><h2>'+esc(text)+'</h2><p>'+esc(run?run.ids.length+' questions · '+Object.keys(run.pick).length+' answered':n?n+' questions · High-yield cases and topics due for another look.':'Try a short mixed session or catch up on your cards.')+'</p>'+btn(act,run?'Continue session':n?'Start practice':'Practise 10 more','ArrowRight','peach reverse')+'</div></div>'+
 '<section class="panel day"><div class="row spread"><h2>Daily goal</h2>'+icon('date','Edit daily goal','PenLine','quiet')+'</div><div class="goal"><strong>'+done+'</strong> / '+total+' questions</div>'+meter(100*done/total)+'<div class="week">'+d.map(([date,r],i)=>'<div class="'+(i===6?'current':'')+'"><small>'+dateText(date,{weekday:'short'}).slice(0,2)+'</small><span class="'+(r.n>=total?'filled':r.n||r.c?'touched':'')+'" title="'+r.n+' questions · '+r.c+' cards">'+(r.n>=total?ico('Check',15):date.getDate())+'</span></div>').join('')+'</div></section>'+
 '<section class="panel"><div class="row spread"><h2>Study shortcuts</h2><a href="#practice">All questions '+ico('ArrowRight',15)+'</a></div>'+
 focusLink('pool:fresh','New in 5.0',Q.filter(x=>x.fresh).length+' original cases · Three textbooks and UK guidance','BookMarked')+
 focusLink('pool:image','Image interpretation','Radiographs, histology, clinical photos and figures','ScanLine','gold')+
 focusLink('go:cards','Anki review',over?over+' cards due for review':num(F.length)+' cards · One mixed deck','Layers','blue')+
 focusLink(wrong?'go:notebook':'pool:safety',wrong?'Revisit mistakes':'UK clinical decisions',wrong?wrong+' last answered incorrectly':'Safety, prescribing, consent and emergencies','ShieldCheck','pink')+'</section>'+
 '<section class="panel"><div class="row spread"><h2>Paper progress</h2><a href="#progress">Details '+ico('ArrowRight',15)+'</a></div>'+['A','B'].map(p=>{let r=summary(pap(p));return '<button class="paperRow" data-do="paper:'+p+'"><span class="paperLetter">'+p+'</span><span><strong>Paper '+p+'</strong><small>'+(p==='A'?'Science & human disease':'Clinical dentistry & ethics')+'</small></span><b>'+pct(r.n,r.total)+'</b>'+meter(r.n/r.total*100)+'<small>'+num(r.n)+' of '+num(r.total)+' attempted</small></button>'}).join('')+
 btn('go:mock','Set up a mock exam','Timer','wide')+'</section></div>'
}
const pools={'':'All UK cases',fresh:'New in 5.0',high:'High yield',image:'Images & figures',safety:'UK clinical decisions',sc:'Scully’s Handbook',md1:'Master Dentistry 1',md2:'Master Dentistry 2',new:'Unseen',weak:'Mistakes & guesses',pinned:'Bookmarks'};
const matchPool=(x,k)=>!k||({fresh:x.fresh,high:x.hi,image:x.img,safety:/safety|emergenc|prescrib|consent|infection control|professional conduct|confidentiality/i.test(x.t),new:!seen(x),weak:weak(x),pinned:booked(x)})[k]||x.book===k;
const hit=(x,text)=>!text||[x.id,x.s,x.a,x.t,x.h,x.ox,x.f,x.b,x.ev,...(x.o||[])].join(' ').toLowerCase().includes(text.trim().toLowerCase().replace(/^p1-/,'u-'));
function filtered(){return Q.filter(q=>(!filter.p||q.p===filter.p)&&(!filter.area||filter.area===q.area)&&(!filter.topic||q.t===filter.topic)&&matchPool(q,filter.pool)&&(!filter.kind||(filter.kind==='EMQ')===!!q.h)&&hit(q,filter.text))}
function opts(values,chosen){return Object.entries(values).map(([k,v])=>'<option value="'+esc(k)+'" '+(k==chosen?'selected':'')+'>'+esc(v)+'</option>').join('')}
const sel=(k,label,values,selected)=>'<label>'+esc(label)+'<select id="'+k+'">'+opts(values,selected)+'</select></label>',search=(key,v,placeholder)=>'<div class="search">'+ico('Search',18)+'<input type="search" autocomplete="off" aria-label="'+esc(placeholder)+'" id="'+key+'" value="'+esc(v)+'" placeholder="'+esc(placeholder)+'"></div>';
function segments(act,values,chosen){return '<div class="segments">'+Object.entries(values).map(([k,v])=>btn(act+':'+k,v,'',k===chosen?'on':'','aria-pressed="'+(k===chosen)+'"')).join('')+'</div>'}
function resetFilter(){filter={p:'',topic:'',area:'',kind:'',pool:'',text:'',size:20}}
function setup(){return '<div class="row spread wrap"><h2>Choose your questions</h2>'+btn('clear','Reset','','quiet small')+'</div>'+segments('selpaper',{'':'Both papers',A:'Paper A',B:'Paper B'},filter.p)+
 search('qfind',filter.text,'Search a condition, procedure or ID')+'<div class="fields">'+sel('pool','Collection',pools,filter.pool)+sel('kind','Question type',{'':'SBA and EMQ',SBA:'Single best answer',EMQ:'Extended matching'},filter.kind)+
 sel('topic','Topic',{'':'All topics',...Object.fromEntries(dataList(Q.filter(q=>(!filter.p||filter.p===q.p)&&(!filter.area||q.area===filter.area)).map(q=>q.t)).map(t=>[t,t]))},filter.topic)+sel('size','Session length',{5:5,10:10,20:20,30:30,50:50,100:100,200:200,0:'All matching'},filter.size)+'</div>'+
 (filter.area?btn('cleararea',filter.area+' ×','','small'):'')+'<div class="space"></div>'+sel('sort','Question order',{smart:'Adaptive · revisit weak areas',shuffle:'Shuffle',fresh:'Unseen first',serial:'In order'},sort)}
function ready(){
 let xs=filtered(),len=Math.min(xs.length,+filter.size||xs.length);
 return '<div class="eyebrow">Practice session</div><h2 class="big">'+num(len)+' questions</h2><p>'+num(xs.length)+' available · '+num(xs.filter(x=>!seen(x)).length)+' unseen</p><p>Check each answer as you go. Mark how certain you feel to guide future reviews.</p>'+btn('recall',hideChoices?'Recall first · On':'Recall first · Off','',hideChoices?'on':'','aria-pressed="'+hideChoices+'"')+'<small>Hide the options until you have thought of an answer.</small>'+btn('start','Start session','Play','primary wide',len?'':'disabled')+(xs.length?'':'<p class="warn">Try a broader filter.</p>')+(filter.text?'<div class="matches">'+xs.slice(0,6).map(q=>btn('single:'+q.id,q.id+' · '+q.t,'ArrowRight','small')).join('')+'</div>':'')
}
function practice(){return intro('Question bank','Practice',num(Q.length)+' cases across two papers. Choose a collection or build your own mix.')+'<div class="grid"><section class="panel stack">'+setup()+'</section><section id="ready" class="panel stack">'+ready()+'</section></div>'}
function mock(){
 let r=pap(exam).filter(q=>!seen(q)).length;
 return intro('Exam conditions','Mock exams','Take each paper separately. Your answers stay hidden until submission.')+
 '<div class="grid"><section class="panel stack"><h2>Choose a paper</h2>'+['A','B'].map(p=>'<button class="examopt '+(exam===p?'chosen':'')+'" data-do="exam:'+p+'"><span class="paperLetter">'+p+'</span><span><strong>Paper '+p+'</strong><small>'+(p==='A'?'Dental science and human disease':'Clinical dentistry, law, ethics and safety')+'</small></span>'+ico(exam===p?'CircleCheck':'Circle')+'</button>').join('')+'<p>For a full rehearsal, take A and B on consecutive days. Allow about 54 seconds per question. Flag anything difficult and return to it before submitting.</p><p>The timer keeps running if you leave. Mocks balance study topics and mix SBAs with EMQ sets. Topic weights are for practice only.</p></section>'+
 '<section class="panel stack"><div class="eyebrow">Paper '+exam+'</div><h2 class="big">3 hours</h2><h3>200 questions</h3><p>'+num(r)+' unseen in this version. Previous releases and external Anki activity are separate.</p>'+btn('newmock','Start unseen mock','Timer','primary wide',r>=200?'':'disabled')+(r<200?'<p>Fewer than 200 unseen questions remain. A mixed mock can include repeats.</p>':'')+btn('repeatmock','Allow repeats','Shuffle','wide')+'</section></div>'
}

const scorePriority=q=>{
 let r=stat(q);if(!r)return 4+(q.hi?2:0)+(q.fresh?1:0);
 let age=(now()-r.last)/86400000;
 return (r.ok?(r.conf==='Guess'?6:r.conf==='Unsure'?3:0):9)+Math.min(age,4)-(age<.08?6:0)
};
function arrange(xs,mode,count){
 let a=mode==='serial'?xs.slice():pick(xs);
 if(mode==='smart')a.sort((x,y)=>scorePriority(y)-scorePriority(x));
 if(mode==='fresh')a.sort((x,y)=>Number(seen(x))-Number(seen(y)));
 return a.slice(0,count)
}
function mockSet(p,onlyNew){
 const pool=pick(pap(p).filter(q=>!onlyNew||!seen(q))),area=new Map();
 for(const q of pool){
  let m=area.get(q.area)||new Map(),k=q.h?q.h+'|'+q.o.join('|'):q.id;
  if(!m.has(k))m.set(k,[]);
  m.get(k).push(q);area.set(q.area,m)
 }
 const buckets=Array.from(area.values(),m=>pick([...m.values()]).flatMap(group=>{
  if(group.length<=4)return [group];let b=[];
  for(let i=0;i<group.length;i+=4)b.push(group.slice(i,i+4));return b
 }));
 let out=[];
 while(out.length<200&&buckets.some(b=>b.length)){
  for(const bucket of buckets)if(bucket.length&&out.length<200)out.push(...bucket.pop().slice(0,200-out.length))
 }
 return out
}
let pending=null;
function start(xs,title,isExam=false){
 if(!xs.length||(isExam&&xs.length!==200)){notice('Insufficient matching questions.');return}
 const r=st.run;
 if(r&&!r.done){
  if(r.exam){route('quiz');notice('Finish the timed paper before starting another session.');return}
  pending=()=>begin(xs,title,isExam);
  return dialog('Start a new session?','<p>This replaces the current practice session. Completed answers remain in your history.</p><div class="row">'+btn('resume','Resume instead')+btn('replace','Start new session','Play','primary')+'</div>')
 }
 begin(xs,title,isExam)
}
function begin(xs,title,exam){
 let orders={},seq={};
 for(let q of xs){let set=q.h?q.h+JSON.stringify(q.o):q.id;orders[q.id]=seq[set]??=pick(q.o.map((_,i)=>i))}
 st.run={ids:xs.map(q=>q.id),title,exam,cover:!exam&&hideChoices,opened:{},pos:0,at:now(),until:exam?now()+10800000:0,order:orders,pick:{},rated:{},lock:{},flag:{},done:false};
 save();route('quiz')
}
function addDay(kind){
 let x=st.log.find(t=>t.d===day());if(!x){x={d:day(),n:0,c:0};st.log.push(x)}x[kind]++
}
function mark(q,r){
 if(r.lock[q.id])return;
 const id=q.id,selected=r.pick[id]??-1,correct=q.k===selected,conf=r.rated[id]||'',prev=stat(q);
 st.marks[id]={ok:correct,conf,last:now(),ans:selected,total:(prev?.total||0)+1,errors:(prev?.errors||0)+Number(!correct)};
 if(!correct||conf==='Guess'){
  for(const f of linkCards(q))st.cards[f.id]={...(st.cards[f.id]||{}),due:now(),from:id}
 }
 r.lock[id]=true;addDay('n')
}
function finish(expired=false){
 const r=st.run;if(!r||r.done)return;
 r.done=true;r.expired=expired;r.elapsed=Math.max(0,Math.min(r.exam?10800:1e8,Math.round((now()-r.at)/1000)));
 for(let id of r.ids)if(r.exam||r.pick[id]!==undefined)mark(byQ.get(id),r);
 const count=r.ids.filter(k=>r.pick[k]===byQ.get(k).k).length;
 st.history.unshift({date:now(),title:r.title,n:r.ids.length,count,exam:r.exam,elapsed:r.elapsed,ids:r.ids,pick:r.pick,rated:r.rated,flag:r.flag});
 st.history=st.history.slice(0,35);while(st.history.length>1&&JSON.stringify(st.history).length>1250000)st.history.pop();save();route('results')
}
function tick(){
 let r=st.run;if(!r||r.done||!r.exam)return;
 let s=Math.ceil((r.until-now())/1000);if(s<=0){finish(true);return}
 if($('clock'))$('clock').textContent=sec(s)
}
setInterval(tick,500);
function graphic(q){
 let i=q.img;if(!i)return '';
 if(i==='beam')return '<figure><svg viewBox="0 0 440 166" class="beam" aria-label="Two exposures. A has a circular field and B a rectangular field surrounding equal rectangular receptors."><g fill="#99d9c9" fill-opacity=".35" stroke="#459786" stroke-width="2"><circle cx="110" cy="76" r="70"/><rect x="272" y="30" width="116" height="92"/></g><g fill="none" stroke="currentColor" stroke-width="2"><rect x="60" y="38" width="100" height="76"/><rect x="280" y="38" width="100" height="76"/></g><g fill="currentColor" text-anchor="middle"><text x="110" y="82">Receptor</text><text x="330" y="82">Receptor</text><text x="110" y="163">A</text><text x="330" y="163">B</text></g></svg></figure>';
 if(i==='box')return '<figure><svg viewBox="0 0 500 140" class="beam" aria-label="Box plot of wait in minutes. Whiskers at 2 and 20, box edges at 4 and 14, median at 8."><g stroke="currentColor" stroke-width="2" fill="none"><path d="M70 22V66M430 22V66M70 44H110M310 44H430M30 87H455"/><rect x="110" y="15" width="200" height="58" fill="#53cbb744"/><path d="M190 15V73" stroke-width="4"/></g><g font-size="15" fill="currentColor" text-anchor="middle">'+Array.from({length:11},(_,i)=>'<path stroke="currentColor" d="M'+(30+40*i)+' 87v5"/><text x="'+(30+40*i)+'" y="108">'+i*2+'</text>').join('')+'<text x="245" y="135">Minutes</text></g></svg></figure>';
 if(i==='screen')return '<div class="scroll"><table><caption>Study results · Reference standard</caption><thead><tr><th>Index test</th><th>Disease present</th><th>Disease absent</th></tr></thead><tbody><tr><th>Positive</th><td>180</td><td>95</td></tr><tr><th>Negative</th><td>20</td><td>380</td></tr></tbody></table></div>';
 return '<button class="figure" data-do="zoom:'+i+'"><img alt="'+esc(IMG[i][0])+'" src="fig'+i+'.jpg"><span>'+ico('Expand',15)+' Enlarge</span></button><small>Image by '+esc(IMG[i][2])+' · CC BY-SA '+IMG[i][3]+'</small>'
}
function sources(x){
 return '<details class="sources"><summary>'+ico('BookOpen',16)+' References and reading</summary>'+
 (x.ox?'<p><b>Book background</b><br>'+esc(x.ox).replaceAll('\n','<br>')+'</p>':'')+
 (x.book||x.fresh&&x.ox?'<p>Use current clinical guidance where it differs from these pages.</p>':'')+
 x.r.map(([name,url])=>link(url,name)).join('')+(IMG[x.img]?credit(x.img):'')+'</details>'
}
function credit(i){let [kind,title,who,li]=IMG[i];return '<p>'+link('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(title.replaceAll(' ','_')),title)+' · '+esc(who)+' · '+link('https://creativecommons.org/licenses/by-sa/'+li+'/','CC BY-SA '+li)+' · Original image</p>'}
function note(q){
 return '<details class="sources"><summary>'+ico('PenLine',16)+' My notes'+(st.notes[q.id]?' · saved':'')+'</summary><textarea placeholder="Add a reminder for next time" maxlength="1500" data-note="'+q.id+'">'+esc(st.notes[q.id]||'')+'</textarea><small>Saved automatically on this device</small></details>'
}
function feedback(q,answer,order=q.o.map((_,i)=>i),inside=false){
 const k=q.k,correct=answer===k,alt=byQ.get(q.compare),old=answer!=null&&answer>=0;
 const linkOne=(o)=>'<p class="example">'+esc(o.s)+' <b>'+esc(o.a)+'</b><br>'+esc(o.o[o.k])+' · '+esc(o.y)+'</p>';
 return '<section class="feedback"><div class="verdict '+(correct?'yes':'')+'"><b>'+ico(correct?'Check':'Info',17)+' '+(correct?'Correct':old?'Review your answer':'Answer')+'</b><h3>'+esc(q.o[k])+'</h3><p>'+esc(q.y)+'</p>'+(q.ev&&q.y!==q.ev?'<p>'+esc(q.ev)+'</p>':'')+'</div>'+
 (q.focus?'<p class="tip">'+esc(q.focus)+'</p>':'')+
 '<h3>Key concepts</h3>'+q.m.map(([name,def])=>'<p><b>'+esc(name)+'</b> · '+esc(def)+'</p>').join('')+
 '<details><summary>Why the other options are wrong</summary>'+order.map((o,i)=>o===k?'':'<div class="explain"><b>'+letter(i)+'. '+esc(q.o[o])+(o===answer?' · Your choice':'')+'</b><p>'+esc(q.w[o])+'</p>'+(q.alt?.[o]?'<p>When it fits · '+esc(q.alt[o])+'</p>':'')+(byQ.has(q.see[o])?'<details><summary>When this fits</summary>'+linkOne(byQ.get(q.see[o]))+'</details>':'')+'</div>').join('')+'</details>'+
 '<details><summary>When would the answer change?</summary>'+(q.v?'<p>'+esc(q.v)+'</p>':alt?linkOne(alt):order.filter(i=>i!==q.k&&q.alt?.[i]).map(i=>'<p><b>'+esc(q.o[i])+'</b> · '+esc(q.alt[i])+'</p>').join(''))+'</details>'+
 (q.links.length?'<div class="row wrap">'+btn('related:'+q.id,(q.fresh?'Linked':'Related')+' cards · '+q.links.length,'Layers','small')+'</div>':'')+sources(q)+note(q)+'</section>'
}
function covered(r,id){return r.cover&&!r.exam&&!r.opened?.[id]&&!r.lock[id]&&r.pick[id]===undefined}
function quiz(){
 const r=st.run,id=r.ids[r.pos],q=byQ.get(id),locked=r.lock[id],selected=r.pick[id],order=r.order[id],n=r.ids.length,last=r.pos===n-1;
 return '<div class="row spread wrap quizHead"><div class="row">'+btn('map','Question '+(r.pos+1)+' / '+n,'LayoutDashboard','small')+chip('Paper '+q.p)+' '+chip(q.h?'EMQ':'SBA')+'</div><div class="row">'+(r.exam?'<b class="timer" id="clock"></b>':'')+btn('flag',r.flag[id]?'Flagged':'Flag','Flag','small '+(r.flag[id]?'on':''))+icon('bookmark:'+id,'Bookmark case',booked(q)?'BookmarkCheck':'Bookmark',booked(q)?'on':'')+btn('end',r.exam?'Submit':'Finish','','small')+'</div></div>'+
 meter(Object.keys(r.pick).length/n*100)+
 '<section class="panel exam"><div class="row spread">'+(q.h?'<h3>'+esc(q.h)+'</h3>':'<small>SINGLE BEST ANSWER</small>')+'<small>'+id+'</small></div>'+
 (q.g&&q.g!==q.a?'<p class="instruction">'+esc(q.g)+'</p>':'')+'<p class="scenario">'+esc(q.s)+'</p>'+graphic(q)+'<h2 class="lead">'+esc(q.a)+'</h2>'+
 (covered(r,id)?btn('reveal','Show options','BookOpen','primary wide'):'<div class="options">'+order.map((k,i)=>'<button class="option '+(locked?(k===q.k?'right':k===selected?'wrong':''):selected===k?'selected':'')+'" data-do="choose:'+k+'" aria-pressed="'+(k===selected)+'" '+(locked?'disabled':'')+'><span>'+letter(i)+'</span><span>'+esc(q.o[k])+'</span>'+(locked&&k===q.k?ico('Check'):locked&&k===selected?ico('X'):'')+'</button>').join('')+'</div>')+
 (locked?feedback(q,selected,order):'<div class="row spread wrap certainty"><span>Confidence <small>· optional</small></span>'+segments('conf',{Guess:'Guess',Unsure:'Unsure',Sure:'Sure'},r.rated[id])+'</div>')+
 '<div class="row spread wrap bar">'+btn('prev','Back','ChevronLeft','',r.pos?'':'disabled')+'<div class="row">'+(!locked&&!r.exam?btn('skip',last?'Review list':'Skip','','quiet'):'')+(!locked&&!r.exam?btn('check','Check answer','Check','primary',selected===undefined?'disabled':''):btn(last?'end':'next',last?(r.exam?'Submit':'Results'):'Next','ArrowRight','primary reverse'))+'</div></div></section>'
}
function showMap(){
 let r=st.run;
 dialog('Question list','<p>'+Object.keys(r.pick).length+' answered · '+Object.keys(r.flag).length+' flagged</p><div class="map">'+r.ids.map((id,i)=>btn('jump:'+i,(i+1)+(r.flag[id]?' ⚑':''),'',(i===r.pos?'active ':'')+(r.pick[id]!==undefined?'on':'')+(r.flag[id]?' flagged':''))).join('')+'</div>')
}
function askEnd(){
 let r=st.run,n=r.ids.length-Object.keys(r.pick).length;
 dialog(r.exam?'Submit your paper?':'Finish this session?','<p>'+n+' unanswered · '+Object.keys(r.flag).length+' flagged. Unanswered questions score zero.'+(r.exam?' Submission ends the timer.':'')+'</p><div class="row wrap">'+btn('map','Check list','Flag')+btn('finish',r.exam?'Submit now':'See results','Check','primary')+'</div>')
}
function results(){
 const r=st.run,ids=r.ids,correct=ids.filter(id=>byQ.get(id).k===r.pick[id]).length,miss=ids.filter(id=>byQ.get(id).k!==r.pick[id]);
 return intro(r.expired?'Time expired':'Session complete',correct+' / '+ids.length+' correct',r.title+' · '+pct(correct,ids.length)+' · '+sec(r.elapsed))+
 '<section class="panel"><div class="row wrap">'+(miss.length?btn('retry','Retry '+miss.length,'RefreshCw','primary'):'')+btn('go:progress','View progress','Activity')+btn('go:practice','New session','Plus')+'</div><p>'+ids.filter(id=>r.rated[id]==='Sure'&&miss.includes(id)).length+' confident errors · '+ids.filter(id=>r.rated[id]==='Guess'&&!miss.includes(id)).length+' correct guesses · '+(ids.length-Object.keys(r.pick).length)+' skipped</p>'+(r.exam?'<p>Practice score only. The official pass mark varies by paper and sitting.</p>':'')+'</section><h2 class="listTitle">Review every question</h2>'+ids.map((id,i)=>reviewRow(byQ.get(id),r.pick[id],i+1,r.flag[id],r.order[id])).join('')
}
function reviewRow(q,k,n,flag=false,order){
 return '<details class="review" data-review="'+q.id+'" data-choice="'+(k??-1)+'" data-order="'+(order?order.join(','):'')+'"><summary><span class="row">'+(flag?ico('Flag',15):'')+chip(n||q.id)+(k===undefined||k===-1?chip('Unanswered'):chip(k===q.k?'Correct':'Missed',k===q.k?'green':'red'))+esc(q.t)+'</span><span class="snippet">'+esc(q.s)+'</span></summary><div class="detail"></div></details>'
}
document.addEventListener('toggle',e=>{
 const d=e.target;
 if(!d.open||!d.dataset.review||!d.isConnected)return;
 const q=byQ.get(d.dataset.review),k=+d.dataset.choice,order=d.dataset.order?d.dataset.order.split(',').map(Number):undefined;
 d.querySelector('.detail').innerHTML='<small>'+q.id+'</small>'+graphic(q)+'<h3>'+esc(q.a)+'</h3>'+(q.o[k]?'<p>Your choice · '+esc(q.o[k])+'</p>':'')+feedback(q,k,order)+btn('single:'+q.id,'Try again','RefreshCw','small')
},true);
function cardSet(){
 const xs=F.filter(f=>hit(f,cf));
 return (cMode==='due'?xs.filter(dueOld).sort((a,b)=>st.cards[a.id].due-st.cards[b.id].due).concat(xs.filter(f=>!st.cards[f.id])):cMode==='new'?xs.filter(f=>f.fresh):cMode==='mistakes'?xs.filter(f=>st.cards[f.id]?.from):xs)
}
function cards(){
 if(tray){
  const f=byF.get(tray.ids[tray.pos]);if(!f)return '<section class="panel">'+blank('Review complete',tray.pos+' cards rated. Your next reviews have been scheduled.','today','Back to Today')+btn('exitcards','Return to deck','Layers','wide')+'</section>';
  return intro('Unified deck','Anki review',(tray.pos+1)+' of '+tray.ids.length,btn('exitcards','End review','X','small'))+
  '<section class="panel flash">'+meter((tray.pos+1)/tray.ids.length*100)+'<div class="row spread">'+chip(f.id)+'<small>'+esc(f.t)+'</small></div>'+
  '<div class="statement">'+esc(f.f).replace('______',tray.show?'<mark>'+esc(f.b)+'</mark>':'<span class="gap" aria-label="blank">•••••</span>')+'</div>'+
  (tray.show?'<div class="recallAnswer"><b>'+esc(f.b)+'</b><p>'+esc(f.ev)+'</p>'+sources(f)+'</div><div class="ratings">'+['Again|10 min','Good|30 min','Hard|1 day','Easy|3 days'].map((label,k)=>'<button class="btn" data-do="rate:'+k+'"><b>'+label.split('|')[0]+'</b><small>'+label.split('|')[1]+'</small></button>').join('')+'</div>':btn('show','Reveal answer','Eye','primary wide'))+
  '<small>Space to reveal · 1–4 to rate</small></section>'
 }
 return intro('Spaced recall','Anki cards',num(F.length)+' cloze cards in one deck. Mistakes and guesses bring related cards forward.')+
 '<div class="grid"><section class="panel stack"><div class="row spread"><h2>Study queue</h2>'+chip(F.filter(dueOld).length+' due','green')+'</div>'+segments('cmode',{due:'Due & unseen',new:'5.0',mistakes:'From practice',all:'All'},cMode)+search('cfind',cf,'Search cards, answers or IDs')+'<div class="stack" id="cardlist">'+cardList()+'</div></section>'+
 '<section class="panel stack"><h2>Take it into Anki</h2><p>Import the complete 5.0 study deck or the question deck. The standalone Anki app keeps its own schedule.</p>'+
 '<a class="btn" href="Study.apkg" download="ORE 5 Study.apkg">'+ico('Download')+' Study deck</a><a class="btn" href="Cases.apkg" download="ORE 5 Questions.apkg">'+ico('Download')+' Question deck</a><p>5.0 uses separate Anki note IDs. Importing alongside older editions can repeat content.</p><p>In the app, Again sets 10 minutes, Good 30 minutes, Hard one day and Easy three days.</p></section></div>'
}
function cardList(){
 let xs=cardSet(),n=Math.min(xs.length,20);
 return '<p>'+num(xs.length)+' matching cards</p>'+btn('reviewcards','Review '+n+' cards','Play','primary',n?'':'disabled')+xs.slice(0,8).map(f=>'<button class="cardRow" data-do="card:'+f.id+'"><small>'+f.id+' · '+esc(f.t)+'</small>'+esc(f.f)+'</button>').join('')+(xs.length?'':'<p>Try All or clear the search.</p>')
}
function openCards(fs){if(!fs.length)return;tray={ids:fs.map(f=>f.id),pos:0,show:false};route('cards')}
function rated(i){if(!tray?.show||tray.pos>=tray.ids.length)return;let id=tray.ids[tray.pos++],r=st.cards[id];st.cards[id]={due:now()+[10,30,1440,4320][i]*60000,reps:(r?.reps||0)+1,grade:i};tray.show=false;addDay('c');save();render()}
const noteItems=()=>Q.filter(q=>({miss:missed(q),guess:stat(q)?.conf==='Guess',sure:missed(q)&&stat(q).conf==='Sure',saved:booked(q),note:st.notes[q.id],all:stat(q)?.errors})[notef]).sort((a,b)=>(stat(b)?.last||0)-(stat(a)?.last||0))
function notebook(){
 const xs=noteItems(),fx=[...new Set(xs.flatMap(x=>x.links))];
 return intro('Mistake notebook','Notebook','Review your latest choices and keep a short note about the deciding clue.')+
 '<div class="stack">'+segments('nfilter',{miss:'Missed',sure:'Confident errors',guess:'Guesses',all:'Past errors',saved:'Bookmarks',note:'Notes'},notef)+
 (xs.length?'<div class="row wrap"><b>'+xs.length+' cases</b>'+btn('noteretry','Retry up to 20','RefreshCw','small')+(fx.length?btn('notecards','Related cards · '+fx.length,'Layers','small'):'')+'</div>'+
 xs.slice(0,more).map(q=>'<div class="noteline">'+(st.notes[q.id]?'<p>'+esc(st.notes[q.id])+'</p>':'')+reviewRow(q,stat(q)?.ans)+(missed(q)?'<div class="row wrap tagrow"><small>Reason</small>'+segments('tag'+q.id,{gap:'Knowledge',read:'Misread',choice:'Close options',time:'Timing'},st.tags[q.id])+'</div>':'')+'</div>').join('')+(xs.length>more?btn('more','Show more','Plus'):''):blank('Nothing here yet','Answers, bookmarks and notes appear here as you practise.'))+'</div>'
}
const guide='https://orepart1.org.uk/guidance-docs/Part%201%20and%20Part%202%20Exam%20Specification%20for%20Candidates.pdf#page=31';
function syllabus(){
 return intro('Coverage map','Syllabus','Select a topic to practise. Counts describe this bank and do not predict exam frequency.')+
 '<div class="stack">'+link(guide,'Exam specification · Part 1, pages 31–33')+['A','B'].map(p=>{
  const a=pap(p);return '<h2>Paper '+p+' · '+num(a.length)+'</h2>'+dataList(a.map(x=>x.area)).map(g=>{
   const xs=a.filter(q=>q.area===g),r=summary(xs);
   return '<details class="panel syllabus"><summary><strong>'+esc(g)+'</strong><span>'+r.n+' / '+r.total+' attempted</span>'+meter(100*r.n/r.total)+'</summary><div class="stack">'+btn('area:'+p+':'+g,'Practise this area','ArrowRight','small')+
   dataList(xs.map(x=>x.t)).map(t=>{let b=summary(xs.filter(q=>q.t===t));return '<button class="topicRow" data-do="topic:'+p+':'+esc(t)+'"><b>'+esc(t)+'</b><small>'+b.n+' / '+b.total+' · '+pct(b.right,b.n)+' correct</small>'+ico('ChevronRight',16)+'</button>'}).join('')+'</div></details>'
  }).join('')
 }).join('')+'</div>'
}
function progress(){
 const totals=summary(Q),topics=dataList(Q.map(x=>x.t)).map(t=>[t,summary(Q.filter(q=>q.t===t))]).filter(([,v])=>v.n).sort((a,b)=>a[1].pc-b[1].pc||b[1].n-a[1].n);
 return intro('Your performance','Progress','Topic scores use your most recent attempt per question. Practice scores do not predict a pass.')+
 '<div class="two">'+['A','B'].map(p=>{let r=summary(pap(p));return '<section class="panel stack"><div class="row spread"><h2>Paper '+p+'</h2>'+chip(num(r.n)+' attempted')+'</div><h2 class="big">'+pct(r.right,r.n)+'</h2>'+meter(r.pc)+'<span>'+num(r.right)+' correct · '+num(r.n-r.right)+' missed · '+num(r.total-r.n)+' unseen</span></section>'}).join('')+
 '<section class="panel stack"><h2>Where to focus</h2>'+(topics.length?topics.slice(0,6).map(([t,v])=>'<button class="topicRow" data-do="topic::'+esc(t)+'"><span>'+esc(t)+'</span><small>'+v.right+'/'+v.n+' · '+pct(v.right,v.n)+'</small>'+ico('ChevronRight')+'</button>').join('')+btn('pool:weak','Review mistakes and guesses','Target','small'):'<p>Complete a few questions for personalised recommendations.</p>')+'</section>'+
 '<section class="panel stack"><h2>Confidence check</h2>'+['Sure','Unsure','Guess'].map(k=>{let r=summary(Q.filter(q=>stat(q)?.conf===k));return '<div><div class="row spread"><b>'+k+'</b><small>'+r.right+'/'+r.n+' · '+pct(r.right,r.n)+'</small></div>'+meter(r.pc)+'</div>'}).join('')+
 '<p>'+Q.filter(q=>missed(q)&&stat(q).conf==='Sure').length+' confident errors · '+totals.guessed+' guesses</p>'+btn('go:notebook','Open notebook','NotebookPen','small')+'</section></div>'+
 '<section class="panel stack listTitle"><h2>Recent sessions</h2>'+(st.history.length?st.history.map((z,i)=>'<button class="topicRow" data-do="history:'+i+'"><span><b>'+esc(z.title)+'</b><small>'+dateText(z.date)+' · '+sec(z.elapsed)+'</small></span><b>'+z.count+'/'+z.n+' · '+pct(z.count,z.n)+'</b>'+ico('ChevronRight')+'</button>').join(''):'<p>Scores and times appear when you finish a session.</p>')+'</section>'
}
function library(){
 return intro('Reading and evidence','References','Every answer includes a source. Use textbook pages for background and current UK guidance for management.')+
 '<div class="stack"><section class="panel stack"><h2>New book cases</h2><p>Page numbers refer to the supplied PDF files. The books are not included in this app.</p>'+
 Object.entries(BOOK).map(([k,v])=>focusLink('pool:'+k,v,Q.filter(x=>x.book===k).length+' linked cases','BookOpen')).join('')+'</section>'+
 '<details class="panel"><summary>How this edition was built</summary><p>5.0 includes 3,464 UK cases from Updated and '+Q.filter(q=>q.fresh).length+' original additions. The supplementary non-UK drills are excluded. High yield is a revision selection. No official frequency or pass probability is implied.</p><p>Automated checks and AI-assisted source reviews do not amount to independent clinician approval or a candidate difficulty study. The adaptive queue prioritises missed answers and uncertainty. Related card suggestions use wording overlap for older questions.</p><p>Each new case has its own linked card. Image cases are teaching scenarios. The supplied images are examples and do not represent the history of an identified patient.</p>'+link(guide,'Official specification')+'</details>'+
 RES.map(g=>'<details class="panel"><summary>'+esc(g.name)+'</summary>'+g.items.map(r=>'<p>'+link(r.url,r.title)+'<br>'+esc(r.description)+'</p>').join('')+'</details>').join('')+
 '<details class="panel"><summary>Image and software credits</summary>'+Object.keys(IMG).map(credit).join('')+['Lucide','dm-sans','manrope'].map(a=>link(a+'-LICENSE.txt',a+' licence')).join('')+'</details></div>'
}
function goals(){return '<div class="stack gapTop"><label>Paper A exam date<input type="date" id="examdate" value="'+esc(st.date)+'"></label><label>Daily question goal<input type="number" id="goal" min="5" max="80" value="'+st.goal+'"></label><p>With a future date, the daily target increases if needed to cover unseen high-yield cases, up to 80 per day. You can practise more.</p>'+btn('savegoals','Save plan','Check','primary')+'</div>'}
function settings(){return intro('Personalise','Settings')+'<div class="two"><section class="panel"><h2>Study plan</h2>'+goals()+'</section><section class="panel stack"><h2>Appearance</h2>'+btn('theme',document.documentElement.dataset.mode==='light'?'Use dark mode':'Use light mode','Moon')+'<h2>Progress backup</h2><p>5.0 saves separately on each device. Export your results, notes, sessions and card dates to move between Windows and the web.</p>'+btn('export','Export 5.0 backup','Download')+'<label class="btn">'+ico('Upload')+' Import 5.0 backup<input id="import" type="file" hidden accept="application/json"></label><p>Import replaces this device’s 5.0 progress after confirmation.</p></section></div>'}
function backup(){let a=document.createElement('a');a.download='ORE-5-backup-'+day()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(st)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
let imported=null;
function validBackup(v){
 const obj=a=>a&&typeof a==='object'&&!Array.isArray(a),str=t=>typeof t==='string',nat=n=>Number.isSafeInteger(n)&&n>=0;
 const date=d=>str(d)&&/^\d{4,}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d)),flag=x=>x===true,bit=x=>typeof x==='boolean',rating=k=>['','Guess','Unsure','Sure'].includes(k);
 const map=(a,f,b=byQ)=>obj(a)&&Object.entries(a).every(([k,t])=>b.has(k)&&f(t,b.get(k))),choice=(n,q)=>nat(n)&&n<q.o.length;
 function session(r,current){
  if(!obj(r)||!Array.isArray(r.ids)||!r.ids.length||new Set(r.ids).size!==r.ids.length||!r.ids.every(k=>byQ.has(k))||!str(r.title)||!bit(r.exam)||!map(r.flag,flag)||!map(r.pick,choice)||!map(r.rated,rating))return false;
  if(!current)return nat(r.date)&&r.n===r.ids.length&&nat(r.count)&&r.count<=r.n&&nat(r.elapsed);
  return nat(r.pos)&&r.pos<r.ids.length&&nat(r.at)&&nat(r.until)&&bit(r.done)&&(!r.done||nat(r.elapsed))&&map(r.lock,flag)&&obj(r.order)&&r.ids.every(k=>{
   let o=r.order[k],q=byQ.get(k);return Array.isArray(o)&&o.length===q.o.length&&new Set(o).size===o.length&&o.every(i=>choice(i,q))
  })
 }
 return obj(v)&&v.version===5&&(v.date===''||date(v.date))&&nat(v.goal)&&v.goal>=5&&v.goal<=80&&map(v.notes,m=>str(m)&&m.length<=1500)&&map(v.tags,m=>['','read','gap','choice','time'].includes(m))&&map(v.pinned,flag)&&
 map(v.marks,(m,q)=>obj(m)&&bit(m.ok)&&rating(m.conf)&&nat(m.last)&&nat(m.total)&&nat(m.errors)&&(m.ans===-1||choice(m.ans,q)))&&
 map(v.cards,m=>obj(m)&&nat(m.due)&&(m.reps===undefined||nat(m.reps))&&(!m.from||byQ.has(m.from)),byF)&&Array.isArray(v.log)&&v.log.every(row=>obj(row)&&date(row.d)&&nat(row.n)&&nat(row.c))&&
 Array.isArray(v.history)&&v.history.every(row=>session(row,false))&&(v.run===null||session(v.run,true))
}
async function readBackup(file){
 try{imported=null;if(!file||file.size>12000000)throw Error();let next=JSON.parse(await file.text());
 if(!validBackup(next))throw Error();
 imported=next;dialog('Restore progress?','<p>This backup has '+Object.keys(next.marks).length+' attempts by question. The current 5.0 state will be replaced.</p>'+btn('restore','Replace 5.0 progress','Check','primary'))
 }catch(e){notice('Could not read this 5.0 backup. Your data is unchanged.')}
}

function showAnswer(k){let r=st.run,id=r.ids[r.pos];if(covered(r,id)||r.lock[id]||k>=byQ.get(id).o.length||k<0)return;r.pick[id]=k;save();render(false)}
function move(dir){let r=st.run; r.pos=Math.min(r.ids.length-1,Math.max(0,r.pos+dir));save();render()}
function toggle(obj,k){if(obj[k])delete obj[k];else obj[k]=true}
function actions(act){
 const [a,b,c]=act.split(':'),r=st.run,id=r?.ids[r.pos];
 if(r?.exam&&!r.done&&now()>=r.until)return finish(true);
 if(a==='close')return close();
 if(a==='hamburger')return document.body.classList.toggle('open');
 if(a==='theme'){let h=document.documentElement;h.dataset.mode=h.dataset.mode==='light'?'dark':'light';try{localStorage.setItem('ore5.theme',h.dataset.mode)}catch{}shell();if(view==='settings')render(false);return}
 if(a==='go'){if(b==='cards')tray=null;return route(b)}
 if(a==='classic'){window.chrome?.webview?.postMessage('classic');return}
 if(a==='export')return backup();
 if(a==='restore'&&imported){let old=st;st=imported;imported=null;tray=null;save();if(!storage){st=old;close();notice('Could not save the backup. Your existing data is unchanged.');return}route(st.run?.exam&&!st.run.done?'quiz':'today');return}
 if(a==='date')return dialog('Your study plan',goals().replaceAll('id="examdate"','id="dexamdate"').replaceAll('id="goal"','id="dgoal"'));
 if(a==='savegoals'){const pre=$('modal').open?'d':'';let g=$(pre+'goal');if(!g.value||!g.reportValidity())return;st.date=$(pre+'examdate').value;st.goal=+g.value;save();close();notice('Study plan saved');return render(false)}
 if(a==='resume')return route('quiz');
 if(a==='replace'){close();return pending?.()}
 if(a==='daily'){
  const todo=Math.max(0,plan()-days()[6][1].n)||10,xs=['A','B'].map(p=>arrange(pap(p),'smart',todo));
  const first=summary(pap('A')).pc<=summary(pap('B')).pc?0:1;
  return start(Array.from({length:todo},(_,i)=>xs[(i+first)%2][Math.floor(i/2)]),'Daily practice')
 }
 if(['paper','topic','pool','area'].includes(a)){resetFilter();if(a==='pool')filter.pool=b;else{filter.p=b;if(c)filter[a]=c}return route('practice')}
 if(a==='selpaper'){filter.p=b;filter.topic=filter.area='';return render(false)}
 if(a==='clear'){hideChoices=false;resetFilter();sort='smart';return render(false)}
 if(a==='cleararea'){filter.area=filter.topic='';return render(false)}
 if(a==='start'){let xs=filtered();return start(arrange(xs,sort,+filter.size||xs.length),filter.topic||filter.area||pools[filter.pool])}
 if(a==='single'){close();return start([byQ.get(b)],b)}
 if(a==='exam'){exam=b;return render(false)}
 if(a==='newmock'||a==='repeatmock')return start(mockSet(exam,a==='newmock'),'Paper '+exam+' mock',true)
 if(a==='recall'){hideChoices=!hideChoices;$('ready').innerHTML=ready();return}
 if(a==='reveal'){r.opened??={};r.opened[id]=true;save();return render(false)}
 if(a==='choose')return showAnswer(+b);
 if(a==='conf'){r.rated[id]=b;save();return render(false)}
 if(a==='flag'){toggle(r.flag,id);save();return render(false)}
 if(a==='bookmark'){toggle(st.pinned,b);save();notice(booked(byQ.get(b))?'Bookmarked':'Bookmark removed');return render(false)}
 if(a==='check'&&!r.lock[id]&&r.pick[id]!==undefined){mark(byQ.get(id),r);save();render(false);document.querySelector('.verdict')?.scrollIntoView({block:'nearest'});return}
 if(a==='map')return showMap();
 if(a==='jump'){r.pos=+b;close();save();return render()}
 if(a==='prev')return move(-1);
 if(a==='next'||a==='skip')return r.pos===r.ids.length-1?showMap():move(1);
 if(a==='end')return askEnd();
 if(a==='finish')return finish();
 if(a==='retry')return start(r.ids.filter(k=>byQ.get(k).k!==r.pick[k]).map(k=>byQ.get(k)),'Retry missed questions');
 if(a==='zoom')return dialog(IMG[b][0],'<div class="zoom"><img src="fig'+b+'.jpg" alt="'+esc(IMG[b][0])+'"></div><small>Click image to zoom · '+esc(IMG[b][2])+'</small>');
 if(a==='related'){close();return openCards(linkCards(byQ.get(b)))}
 if(a==='show'&&tray){tray.show=true;return render(false)}
 if(a==='rate')return rated(+b);
 if(a==='card')return openCards([byF.get(b)]);
 if(a==='cmode'){cMode=b;return render(false)}
 if(a==='reviewcards'){let xs=cardSet();return openCards((cMode==='due'?xs.filter(dueOld).concat(pick(xs.filter(f=>!st.cards[f.id]))):pick(xs)).slice(0,20))}
 if(a==='exitcards'){tray=null;return render()}
 if(a==='nfilter'){notef=b;more=25;return render(false)}
 if(a.startsWith('tag')){let k=a.slice(3);st.tags[k]=st.tags[k]===b?'':b;save();let el=document.querySelector('[data-do="'+act+'"]');el.parentElement.outerHTML=segments(a,{gap:'Knowledge',read:'Misread',choice:'Close options',time:'Timing'},st.tags[k]);return}
 if(a==='noteretry')return start(pick(noteItems()).slice(0,20),'Notebook retry');
 if(a==='notecards')return openCards(pick([...new Set(noteItems().flatMap(x=>x.links))]).slice(0,20).map(id=>byF.get(id)));
 if(a==='more'){more+=25;return render(false)}
 if(a==='history'){let z=st.history[+b];return dialog(z.title,'<p>'+z.count+' of '+z.n+' correct · '+sec(z.elapsed)+'</p>'+z.ids.map((id,i)=>reviewRow(byQ.get(id),z.pick[id],i+1,z.flag[id])).join(''))}
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-do]');if(t){e.preventDefault();actions(t.dataset.do);return}
 if(e.target.closest('.zoom'))e.target.closest('.zoom').classList.toggle('larger');
 if(e.target.closest('nav a, #rail a')){document.body.classList.remove('open');if(e.target.closest('a').hash===location.hash)render()}
 if(e.target===$('modal')){let r=e.target.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)close()}
});
document.addEventListener('input',e=>{
 let t=e.target;
 if(t.id==='qfind'){filter.text=t.value;$('ready').innerHTML=ready()}
 if(t.id==='cfind'){cf=t.value;$('cardlist').innerHTML=cardList()}
 if(t.dataset.note){st.notes[t.dataset.note]=t.value;save()}
});
document.addEventListener('change',e=>{
 let {id,value}=e.target;
 if(id==='import'){let file=e.target.files[0];e.target.value='';return readBackup(file)}
 if(['pool','kind','topic','size','sort'].includes(id)){if(id==='sort')sort=value;else filter[id]=value;$('ready').innerHTML=ready()}
});
document.addEventListener('keydown',e=>{
 if($('modal').open||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select')||e.repeat)return;
 const r=st.run,k=e.key;
 if(view==='cards'&&tray&&tray.pos<tray.ids.length){
  if(k===' '&&!tray.show){e.preventDefault();actions('show')}
  else if('1234'.includes(k)&&k.length===1&&tray.show)rated(+k-1);return
 }
 if(view!=='quiz'||!r||r.done)return;
 if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();actions(k==='ArrowLeft'?'prev':'next');return}
 if(k===' '&&covered(r,r.ids[r.pos])){e.preventDefault();return actions('reveal')}
 if(/^[A-N]$/i.test(k)){let i=k.toUpperCase().charCodeAt(0)-65,idx=r.order[r.ids[r.pos]][i];if(idx!==undefined)actions('choose:'+idx)}
});
function router(){
 close();document.body.classList.remove('open');
 if(st.run?.exam&&!st.run.done&&location.hash!=='#quiz'){location.replace('#quiz');notice('Timed paper in progress. Submit to leave exam mode.');return}
 render()
}
window.addEventListener('hashchange',router);
router();
