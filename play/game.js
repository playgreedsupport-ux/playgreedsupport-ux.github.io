'use strict'
const $=s=>document.querySelector(s),root=$('#root'),dlg=$('#dialog'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const S=JSON.parse(localStorage.greed6||'{}'),save=()=>Vault.save(S)
for(let [k,v] of Object.entries({musicLevel:34,musicOn:S.sound!==false,level:1,light:0,crowns:0,ascents:[],coins:0,skin:0,hat:0,owned:[0],hats:[0],rivals:{},history:[],wins:0,plays:0,best:0,streak:0,sound:true,title:0,days:0}))if(S[k]===undefined)S[k]=v
if(!S.seven){S.seven=true;delete S.daily;delete S.offline;delete S.draft;delete S.room;save()}
S.opts??={};let previousPractice=-1,page='',r=null,turn=null,waiting=false,timer=0,n=Fun.opts().n,custom=[],panel='',daily,offset=0,ac,timeout,topic='',mode='',selected=0,drawn='',feedback='',shareText='',lastSecond=-1,lastPoll=0,network=false
const now=()=>Date.now()+offset,utc=()=>Math.floor(now()/86400000)
const cash='<span class="coin">✦</span>',self=(m='')=>avatar(S.skin,m,S.hat),name=()=>S.user?.name||cast[S.skin][0]
const btn=(a,t,c='',disabled=false)=>'<button type="button" class="'+c+'" data-a="'+esc(a)+'" '+(disabled?'disabled':'')+'>'+t+'</button>',sq=(a,k,t)=>'<button type="button" data-a="'+a+'" class="square" aria-label="'+t+'" title="'+t+'">'+icon(k)+'</button>'
function sound(f=480,d=.08){if(!S.sound)return;try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),v=ac.createGain();o.type='sine';o.frequency.value=f;v.gain.setValueAtTime(.07,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}}
function chime(win){[0,1,2].forEach(i=>setTimeout(()=>sound((win?480:280)*(win?1+i*.33:1-i*.18),.26),120*i))}
function toast(t){$('#toast').textContent=t;clearTimeout(timeout);timeout=setTimeout(()=>$('#toast').textContent='',3700)}
function modal(title,content){dlg.innerHTML='<div class="stack"><div class="between"><h2>'+title+'</h2>'+btn('close','✕','mini')+'</div>'+content+'</div>';dlg.showModal()}
function render(p,html,home=false){
 page=p;document.body.className=p==='write'?'write':'screen-'+p;dlg.close()
 root.innerHTML=Court.nav(p)+(home?html:'<section class="page stack">'+html+'</section>')
 window.scrollTo(0,0)
}
function home(){
 r=null;turn=null;drawn='';feedback='';network=false
 Court.homePage()
}
function switchPlayer(next){
 for(let k of Object.keys(S))delete S[k]
 Object.assign(S,next)
 cast.length=6;lands.length=files.length=5
 r=null;turn=null;daily=null;drawn=feedback=shareText=topic=mode=panel='';custom=[];offset=0;previousPractice=-1
 Trials=createTrials();Court.catalog();scene();music.refresh()
}
const total=s=>s.reduce((v,c)=>v+G.pts(c),0)
const tiers='<div class="grid">'+[5,10,15,20,25].map((x,i)=>'<div class="item between"><small>'+(i?x-4:0)+'–'+x+' correct</small><b class="yellow">'+G.pts(i?x-4:0)+'–'+G.pts(x)+'</b></div>').join('')+'</div>'
function guide(){modal('The Auction','<h3 class="yellow">Auction</h3><p>One player opens at 1. Raise the bid or pass for the round. The last bidder must then name that many things before time runs out. Pass to call their bluff. A bid of 25 locks immediately.</p><p>Meet your bid for 50 points plus 5 per bid. Miss it and every opponent gets 50. Highest total wins.</p><h3 class="good">Daily Eight</h3><p>Everyone gets the same eight topics at midnight UTC. You get 60 seconds for each. Keep entering answers until the bell. Each correct answer earns points up to 25. Extra answers count toward your personal best.</p>'+tiers+'<p>Enter adds an answer. Tap a saved answer to edit. Finished locks your list and includes what you’re typing. Submit before time runs out in Auction. Solo rounds auto-submit. Duplicates never count.</p>'+btn('close','Got it','gold'))}
const titles=()=>[['Rookie',true],['Quick Thinker',S.plays>=3],['Professional Bluffer',S.wins>=3],['Walking Wiki',S.best>=650],['Auctioneer',S.wins>=10],['Daily Driver',S.streak>=3]]
function shop(){return Court.roster()}
function stats(){
 render('stats',Trials.profile()+Court.shortcut('c:advanced','Advanced statistics')+btn('journey',climb.badge(),'badge')+'<div class="card between"><div class="medium">'+self()+'</div><div class="grow stack"><div class="label">'+titles()[S.title][0]+'</div><h2>'+name()+'</h2>'+btn('titles','Choose a title','mini')+'</div></div><div class="grid">'+[['Gilded Ascensions',S.crowns],['Daily best',S.best+' / 800'],['Daily streak',S.streak],['Most correct in a round',S.recordCount||0],['Auction wins',S.wins],['Rounds played',S.plays]].map(([t,v])=>'<div class="item"><small>'+t+'</small><h2>'+v+'</h2></div>').join('')+'</div><h2>Rivalries</h2>'+ (Object.entries(S.rivals).map(([t,v])=>'<div class="item between"><b>'+esc(t)+'</b>'+v[0]+' W • '+v[1]+' L • '+v[2]+' D</div>').join('')||'<p>Finish an auction to start a rivalry.</p>')+'<h2>Recent games</h2>'+ (S.history.map(t=>'<div class="item">'+esc(t)+'</div>').join('')||'<p>Your results will appear here.</p>'))
}
function record(t,coins){S.history.unshift(t);S.history.length=Math.min(S.history.length,16);S.coins+=coins;save()}
const onSite=typeof Site!=='undefined',FREE=onSite&&!!Site.free // FREE: the website without shop, ads or online play
const API=onSite?'/api/online':['localhost','127.0.0.1'].includes(location.hostname)?'':''
async function post(path,body){
 let ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),10000)
 try{let res=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctrl.signal})
 let o=await res.json();if(o.error)throw Error(o.error)
 if(o.now)offset=o.now-Date.now()
 return o}finally{clearTimeout(t)}
}
async function send(op,data={}){if(FREE)throw Error('Online play is not part of this version.');if(!S.onlineNotice)throw Error('Online play is off. See Settings.');if(!S.user){S.user=await post('/summit',{op:'signup'});save()}return post('/auction7',{op,key:S.user.key,skin:S.skin,hat:S.hat,titleIndex:S.title,...data})}
async function leaders(k='board'){
 render('leaders','<h1>Rankings</h1><div class="grid">'+btn('leader:board','Daily Eight',k==='board'?'mint':'')+btn('leader:rankings','Ranked 1v1',k==='rankings'?'gold':'')+'</div><div id="rows" class="stack">Checking scores…</div>')
 let b;try{b=await send(k)}catch(e){if($('#rows'))$('#rows').innerHTML='<p>Rankings need a connection. Please try again.</p>';return}
 if(page!=='leaders')return
 $('#rows').innerHTML='<small>You play as '+name()+'. '+(k==='board'?'Daily scores reset at midnight UTC.':'Start at 1,000. A win earns 16 and a loss costs 16.')+'</small>'+(b.rows.map((o,i)=>'<div class="item between '+(o.name===name()?'active':'')+'"><b>'+(k==='rankings'?Trials.emblem(o.score):'')+'#'+(i+1)+'　'+esc(o.name)+'</b><h3 class="yellow">'+o.score+'</h3></div>').join('')||'<p>No scores yet. Take the first spot.</p>')
}
function practice(){
 render('practice','<h1>Practice room</h1>'+Fun.options(false)+'<p>'+G.qs.length.toLocaleString('en-US')+' challenges. No ranking pressure. Pick a topic or roll a fresh one.</p>'+btn('random','Surprise me '+icon('next'),'mint big')+'<input id="search" placeholder="Search cars, animals, countries…" aria-label="Search challenges"><div id="choices" class="custom"></div>'+btn('more','More topics','mini'))
 selected=0;search()
}
function search(){let term=$('#search').value.toLowerCase().trim(),a=G.qs.map((_,i)=>i).filter(i=>(!term||G.title(i).toLowerCase().includes(term)||G.promptFor(i).toLowerCase().includes(term))).sort((a,b)=>Number(!!G.qs[a][1])-Number(!!G.qs[b][1]))
 if(selected>=a.length)selected=0
 $('#choices').innerHTML=a.slice(selected,selected+32).map(i=>btn('pick:'+i,'<span><b>'+esc(G.title(i))+'</b><small>'+esc(G.promptFor(i))+'</small></span>'+icon('next'),'mini')).join('')||'<p>Try another topic.</p>';$('#choices').scrollTop=0
}
function dayScreen(){
 let j=daily.scores.length,done=j===8
 render('daily',Court.shortcut('x:archive','Daily Archive')+'<div class="between"><div class="label">'+(FREE?'Same eight for everyone today':network?'Daily ranked':'Offline practice')+' · '+new Date(daily.day*86400000).toISOString().slice(0,10)+'</div>'+btn('guide','Scoring ?','mini')+'</div><div class="card stack centered"><b class="journey">'+climb.badge()+'</b><div class="medium">'+self(done?'win':'')+'</div><h1>'+(done?'Eight for eight!':'Daily Eight')+'</h1><div class="num yellow">'+total(daily.scores)+' / 800</div><div class="grid">'+Array.from({length:8},(_,i)=>'<div class="item between"><small>Round '+(i+1)+'</small><b class="good">'+(i<j?G.pts(daily.scores[i])+' pts':'—')+'</b></div>').join('')+'</div>'+(done?btn('share','Share my result','mint big')+(FREE?'':btn('leaders','See rankings')):('<p>Unlimited guesses. 25 correct earns 100 points. Press Finished before the minute ends. You can pause between topics.</p>'+btn('daygo',daily.until?'Resume round '+(j+1):'Start round '+(j+1),'gold big')) )+'</div><small>Ranked play submits your answers for scoring and publishes your generated alias and total. Your next set arrives at 00:00 UTC.</small>')
 if(done)shareText=Fun.dailyShare(daily)
}
async function openDay(){try{daily=await send('dayget');network=true;S.daily=daily;save()}catch{network=false;daily=S.offline?.day===utc()?S.offline:{day:utc(),scores:[],until:0};if(!FREE)toast('Offline practice. Results stay on this device.')}
 dayScreen()}
async function dayGo(){
 let idx=daily.scores.length
 if(network){daily=await send('daystart',{index:idx});S.daily=daily;save()}
 else if(!daily.until){daily.until=now()+60000;S.offline=daily;save()}
 if(idx!==daily.scores.length)return dayScreen()
 play(G.deck(daily.day)[idx],'daily',daily.until)
}
function play(q,k,until,extra={}){
 const secs=k==='auction'?r.secs||60:extra.secs||(k==='practice'?Fun.opts().secs:60)
 until??=now()+secs*1000
 let id=k==='daily'?(network?k:'offline')+daily.day+'-'+daily.scores.length:k==='auction'?r.code+'-'+r.i:'solo'
 mode=k;turn={q,until,secs,id,a:[],edit:-1,draft:'',rival:extra.rival};(S.fun??={}).lastSecs=secs
 if(id!=='solo'&&S.draft?.id===id)Object.assign(turn,S.draft,{q,until})
 lastSecond=-1;Fun.startRound()
 renderQuiz(q,k);Fun.afterDraw()
 $('#entry').value=turn.draft;chips();tick();$('#entry')?.focus()
}
function draft(){if(!turn||!$('#entry')||turn.locked||now()>=turn.until)return;turn.draft=$('#entry').value;if(turn.id!=='solo'){S.draft={id:turn.id,a:turn.a,edit:turn.edit,draft:turn.draft};save()}}
// What an entered answer became: [label, hit | miss | twice]
function chipState(raw,i){
 let row=answerRow(raw);if(!row.ok)return [raw,'miss']
 let id=G.key(row.base),label=row.kind==='typo'?row.base:raw
 return [label,turn.a.slice(0,i).some(o=>{let z=answerRow(o);return z.ok&&G.key(z.base)===id})?'twice':'hit']
}
function chips(){let {a,edit}=turn
 $('#count').textContent=a.length+(a.length===1?' guess':' guesses')
 $('#chips').classList.toggle('readonly',mode==='rush'||mode==='boss');$('#chips').innerHTML=a.map((s,i)=>{let [label,state]=chipState(s,i);return btn('edit:'+i,'<i>'+({hit:'✓',miss:'✗',twice:'='})[state]+'</i>'+esc(label),'mini chip '+state+(i===edit?' sel':''))}).join('')||'<small>Your answers will appear here.</small>'
 $('#remove').style.display=edit<0?'none':'flex'
 $('[data-a="add"]').textContent=edit<0?'Add ↵':'Save ↵'
 $('#entry').disabled=false
 liveCheck();if(edit===-1)$('#chips').scrollTop=$('#chips').scrollHeight
}
function add(){let e=$('#entry'),x=e.value.trim()
 if(x){if(turn.edit>=0)turn.a[turn.edit]=x;else turn.a.push(x)}
 turn.edit=-1;e.value='';chips();draft();if(x){let ok=chipState(x,turn.a.length-1)[1]==='hit';if(ok){Fun.heard({ok});flash()}else sound(165,.14)}e.focus({preventScroll:true})}
function tick(){
 let left=Math.max(0,(turn?.until||r?.until||0)-now()),s=Math.ceil(left/1000)
 if($('#time')){$('#time').textContent=s>=100?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s+'s';if(turn&&!turn.locked)Fun.lowTime(left);$('#time').className='num '+(s<=10?'bad':'yellow')}
 if($('#meter'))$('#meter').style.width=Math.min(100,left/((turn?.secs||r?.secs||60)*10))+'%'
 if(turn&&s!==lastSecond&&s<=5){lastSecond=s;sound(350,.09)}
 if(turn&&left<=0&&!waiting&&!turn.locked){turn.locked=true;$('#entry').disabled=true;run('expired')}
 if(r&&!turn&&!waiting&&now()-lastPoll>950&&!['closed'].includes(r.phase)&&page==='room'){lastPoll=now();roomCall('poll').catch(e=>{if(page==='room')toast('Reconnecting • '+e.message)})}
}
setInterval(tick,180)
async function finish(expired=false){
 let t=turn;if(!t)return
 if(!expired&&now()>=t.until)expired=true
 if(expired&&$('#entry'))$('#entry').value=t.draft||''
 if(mode==='net')return Trials.netFinish(t)
 if(mode!=='auction'){
 if(mode!=='rush'&&mode!=='boss'&&$('#entry').value.trim()&&(!expired||mode!=='daily'||!network||now()-t.until<1500))add()
 if(Trials.current){$('#entry').blur();return Trials.lock(t)}
 expired=false
 }else if(!expired&&$('#entry').value.trim())add();$('#entry').blur()
 let a=expired?[]:t.a.slice(),job,sent=()=>G.grade(t.q,a).map(z=>z.ok?z.base:z.raw)
 if(mode==='auction')job=send('finish',{code:r.code,i:r.i,a:sent()})
 if(mode==='daily'&&network)job=send('dayfinish',{index:daily.scores.length,a:sent()})
 let rows=G.grade(t.q,a),count=rows.filter(x=>x.ok).length
 if(mode==='auction'){
 let room=await job
 if(count>(S.recordCount||0)&&t.secs<=60)S.recordCount=count;feedback={rows,i:r.i,missed:Fun.forgot(t.q,rows)};Fun.ended(t.q,rows);turn=null;delete S.draft;save();drawn='';return present(room)}
 let award=0
 if(mode==='daily'){
 if(network){daily=await job;S.daily=daily;count=daily.scores.at(-1)}
 else{daily.scores.push(count);daily.until=0;S.offline=daily}
 if(network||FREE){award=count
 if(daily.scores.length===8){S.best=Math.max(S.best,total(daily.scores));S.streak=S.lastDay===daily.day-1?S.streak+1:1;S.lastDay=daily.day;S.days++;award+=25;record('Daily Eight • '+total(daily.scores)+' / 800',0)}}
 }else{award=Fun.bonus(Math.min(5,count));record('Practice • '+G.title(t.q)+' • '+count+' correct',0)}
 S.coins+=award;S.plays++;if(S.draft?.id===t.id)delete S.draft;save();turn=null
 shareText='I named '+count+' in "'+G.title(t.q)+'" on GREED. How many can you name?'
 let step=!expired&&count?Trials.learn(t.q,rows,mode,mode==='daily'?(network?'online':'local')+daily.day+'-'+daily.scores.length:null):null
 if(count>=25)shareText+=' • Gilded Ascension'
 tally(t,count,award,expired,rows,step);Trials.report(t.q,rows);if(mode==='practice'&&Number.isInteger(t.q)){if(t.rival)$('.review')?.insertAdjacentHTML('beforebegin',Fun.versus(rows,t.rival));if(count)$('.result .next').insertAdjacentHTML('afterend',btn('f:challenge',icon('people')+' Challenge a friend with this','mint'))}
}
function review(rows){return '<div class="review">'+rows.map((z,i)=>'<div class="between" style="animation-delay:'+Math.min(i,12)*.035+'s"><div class="row">'+esc(z.raw)+(z.base&&(z.kind==='typo'||z.kind==='rule'||G.key(z.base)!==G.key(z.raw))?' → <b>'+esc(z.base)+'</b>':'')+'</div><small class="'+(z.ok?'good':'bad')+'">'+({exact:'✓ Correct',alias:'✓ Alias',plural:'✓ Form',typo:'✓ Corrected',unknown:'Not listed',duplicate:'Duplicate',rule:'Wrong rule',ambiguous:'Ambiguous'})[z.kind]+'</small></div>').join('')+'</div>'}
function multi(){
 render('multi',Court.shortcut('x:table','Themed private auction')+Trials.emblem(S.expansion.rating,true)+btn('x:bot','Offline bot auction')+'<h1>The Auction</h1><p>Raise the bid or call their bluff. The last bidder has to deliver before time runs out. '+btn('guide','Rules','flat mini yellow')+'</p><div class="card stack"><div class="label">Your match, your rules</div>'+Fun.options()+btn('create',icon('people')+' Host a private room','gold big')+btn('custom',icon('edit')+' Custom questions')+'<div class="row"><input id="code" class="code" maxlength="6" placeholder="CODE" aria-label="Room code">'+btn('join','Join','mint')+'</div><small>2–10 players. Share your six-character code with friends.</small></div>'+btn('queue',icon('cup')+' Ranked duel · 5 questions','rose big')+'<small>Ranked needs another player looking for the same length. Accepted answers, generated aliases, reactions and scores are shared with opponents. Ranked ratings are public.</small>')
}
function customRoom(){
 custom=[]
 render('multi','<h1>Your auction</h1><p>Pick '+n+' topics for friends, or write a custom first round and we’ll fill the rest. Private games only.</p><div class="card stack"><input id="search" placeholder="Search the topic library"><div class="custom" id="choices"></div><div id="deck" class="row wrap"></div>'+btn('makeDeck','Host selected topics','gold')+'</div><div class="card stack"><h2>Write your own</h2><input id="topic" placeholder="Which bands have played in our town?" maxlength="155"><textarea id="words" placeholder="25 to 100 valid answers, separated by commas. Use | between alternate names."></textarea><small>Only share game topics. The host supplies the answer key for this unranked room.</small>'+btn('makeCustom','Host with my question','mint')+'</div>')
 selected=0;search()
}
async function roomCall(op,data={}){
 if(waiting&&op==='poll')return
 let last=page,old=r?.code
 let previous=drawn;if(op==='poll')lastPoll=now()+9000
 try{let b=await send(op,{n:op==='queue'?5:n,secs:Fun.opts().secs,code:r?.code,i:r?.i,bid:r?.bid,...data})
 if(op==='create')Fun.checkRoom(b)
 if(last===page&&old===r?.code&&!turn&&(op!=='poll'||(!waiting&&drawn===previous)))present(b)}
 finally{if(op==='poll')lastPoll=now()}
}
function roster(a){return '<div class="board">'+a.map((p,i)=>'<div class="item '+(p.name===name()?'active':'')+'"><div class="row"><div class="tiny">'+avatar(p.skin,p.mood===1?'win':p.mood===3?'lose':'',p.hat||0)+'</div><div><b>'+esc(p.name)+'</b><small>'+titles()[p.titleIndex||0][0]+'</small><small>'+p.score+' pts '+(p.name===name()?'• You':'')+'</small></div></div>'+(p.mood?'<b class="good">'+['','Bravo!','No way!','Ouch!','GG!'][p.mood]+'</b>':'')+'</div>').join('')+'</div>'}
function present(b){
 lastPoll=now();let sig=JSON.stringify({...b,now:0})
 if(drawn===sig&&page==='room')return
 let old=r;r=b;drawn=sig;S.room=b.code;save()
 let me=b.p.findIndex(p=>p.name===name()),mine=me===b.lead,body='',leader=b.p[b.lead],playing=b.p[b.turn]
 if(b.phase==='closed'){delete S.room;save();home();return toast('Room closed. Try a new match.')}
 if(b.phase==='end')return matchEnd(b)
 if(b.phase==='lobby'){
 body=b.ranked?'<h1>Finding a rival…</h1><p>'+b.n+' rounds · '+name()+'</p><div class="medium">'+self()+'</div><div class="num" id="time"></div>':'<div class="card stack centered"><p>Room code • '+b.n+' question'+(b.n===1?'':'s')+' • '+Fun.clock(b.secs||60)+' each</p><h1 class="code yellow">'+b.code+'</h1>'+btn('invite','Copy invite','mint')+'<h3>'+b.p.length+' / 10 players</h3>'+(me===0?btn('start','Start auction','gold big',b.p.length<2):'<p>Waiting for the host…</p>')+'</div>'
 }else{
 if(b.phase==='write'&&mine){if(!turn)play(b.q,'auction',b.until);return}
 body='<div class="between"><div class="label">Round '+(b.i+1)+' of '+b.n+' • '+(b.ranked?'Ranked':b.code)+'</div><b class="num" id="time"></b></div>'+qHtml(b.q)
 if(b.phase==='bid'){
 let mineNow=b.turn===me
 body+='<div class="card stack centered"><small>'+leader.name+' promises</small><div class="num yellow">'+b.bid+' answers</div><h2>'+(mineNow?'Your bid':playing.name+' is deciding…')+'</h2>'+(mineNow?'<div class="row"><select id="amount" aria-label="Bid">'+Array.from({length:25-b.bid},(_,i)=>'<option>'+(b.bid+i+1)+'</option>').join('')+'</select>'+btn('raise','Raise','gold big')+'</div>'+btn('pass',b.p.length-b.out.length===2?'Call their bluff':'Pass this round','rose'):'<small>Raise or pass within 11 seconds.</small>')+'</div>'
 }else if(b.phase==='write'){
 body+='<div class="card centered stack"><div class="medium">'+avatar(leader.skin,"",leader.hat||0)+'</div><h2>'+leader.name+' needs '+b.bid+' answers</h2><div class="track"><i id="meter"></i></div><p>Answers stay hidden until Finished.</p></div>'
 }else{
 let z=b.result,win=z.won===mine
 if(old?.phase!=='reveal'||old.i!==b.i){
 if(mine&&z.count>0)b.step=feedback?.i===b.i?Trials.learn(b.q,feedback.rows,'auction',b.code+'-'+b.i):climb.earn(z.count,b.code+'-'+b.i)
 if(mine)setTimeout(()=>coronation(z.count),60)
 else chime(win)
 }else b.step=old.step
 body+='<div class="card stack"><div class="between"><div class="tiny">'+avatar(leader.skin,z.won?'win':'lose',leader.hat||0)+'</div><div class="grow"><h2>'+leader.name+' got '+z.count+' / '+b.bid+'</h2><p>'+(z.won?'Bid met! +'+(50+5*b.bid)+' points':'Bluff called! Rivals earn 50.')+'</p></div></div>'+(z.count>=25?'<h3 class="yellow">♛ Gilded Ascension · 100 ascent points</h3>':'')+climb.result(b.step)+(mine&&feedback?.i===b.i?(feedback.missed||'')+review(feedback.rows):'<div class="row wrap review">'+z.valid.map((w,i)=>'<div style="animation-delay:'+Math.min(i,12)*.03+'s" class="good">'+esc(w)+'</div>').join('')+'</div>')+'<small>Next screen when the timer ends</small></div>'
 }}
 let amount=$('#amount')?.value
 render('room',body+roster(b.p)+'<div class="center wrap">'+['Bravo!','No way!','Ouch!','GG!'].map((m,i)=>btn('react:'+(i+1),m,'mini')).join('')+'</div>'+(onSite?Site.reportButton(b):'')+btn('exitroom',b.phase==='lobby'?'Leave lobby':'Save room and exit','flat dim'))
 if(amount&&$('#amount')&&Number(amount)>b.bid)$('#amount').value=amount
 tick()
}
function matchEnd(b){
 let sorted=[...b.p].sort((a,c)=>c.score-a.score),me=b.p.find(p=>p.name===name()),won=me.score===sorted[0].score&&me.score>sorted[1].score
 if(S.lastMatch!==b.code){
 Trials.ranked(b,won,sorted[0].score===sorted[1].score);S.lastMatch=b.code;S.plays+=b.n;if(won)S.wins++
 for(let p of b.p)if(p!==me){let a=S.rivals[p.name]??=[0,0,0];a[p.score===me.score?2:p.score<me.score?0:1]++}
 record('Auction • '+me.score+' points • '+b.n+' rounds',won?40:15);chime(won)}
 shareText='GREED Auction • '+b.n+' rounds\n'+sorted.map(p=>p.name+' '+p.score).join(' • ')
 render('room',(b.ranked?Trials.emblem(S.expansion.rating,true):'')+'<div class="centered stack"><div class="medium">'+self(won?'win':'')+'</div><h1>'+(won?'You won!':sorted[0].score===sorted[1].score?'A tie!':sorted[0].name+' wins')+'</h1><h3 class="yellow">+'+(won?40:15)+' coins</h3></div>'+roster(sorted)+btn('again','Rematch • '+b.votes.length+' / '+b.p.length,'gold big',b.votes.includes(me.name))+btn('share','Share results')+btn('exitroom','Main menu','flat'))
}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied!')}catch{modal('Copy this','<textarea readonly>'+esc(t)+'</textarea>')}}
async function act(cmd){
 if(Vault.busy&&cmd!=='close')return
 if(cmd.startsWith('v:'))return Vault.action(cmd.slice(2))
 if(cmd.startsWith('c:'))return Court.action(...cmd.split(':').slice(1))
 if(cmd==='back'&&Court.back())return
 if(cmd.startsWith('s:'))return onSite&&Site.action(...cmd.slice(2).split(':'))
 if(cmd.startsWith('f:'))return Fun.action(...cmd.slice(2).split(':'))
 Fun.visited(cmd)
 if(cmd.startsWith('x:'))return Trials.route(...cmd.split(':').slice(1))
 if(turn?.locked&&Trials.current&&cmd!=='expired')return
 if(turn&&['add','edit','remove'].includes(cmd.split(':')[0])){
 if(now()>=turn.until)return tick()
 if(mode==='net'&&Trials.netRush)return cmd==='add'?Trials.netAdd():undefined
 if(mode==='rush'||mode==='boss')return cmd==='add'?(mode==='boss'?Trials.attack():Trials.rushAdd()):undefined
 }
 if(turn&&cmd==='shop')return
 
 let [a,v]=cmd.split(':'),i=Number(v)
 if(a==='offlineExit'&&turn?.locked){turn=null;return home()}
 if(a==='close')return dlg.close()
 if(a==='visuals')return Court.action('settings')
 if(['realm','motion','letter'].includes(a)){if(a==='realm')S.land=i;else if(a==='motion')S.still=!S.still;else S.letter=!S.letter;save();scene();return visuals()}
 if(a==='sound')return music.menu()
 if(a==='music')return music.toggle('musicOn')
 if(a==='effects')return music.toggle('sound')
 if(a==='journey')return climb.path()
 if(a==='full')return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
 if(a==='guide')return guide()
 if(a==='back'||a==='exitroom'){
 
 if(turn)return toast('Finish the round first.')
 if(r){if(r.phase==='lobby'){let code=r.code;delete S.room;save();send('leave',{code}).catch(()=>{})}else if(r.phase==='end'){delete S.room;save()}}
 home();return}
 if(a==='info')return modal('GREED • v0.11','<p>A one-minute knowledge game. Each prompt has a fixed list. Typing slips, sound-alike spellings, plurals and other names are understood. If something should have counted, tell the game after the round and it will count in your solo games.</p><p>Data includes GeoNames (CC BY 4.0), Princeton WordNet, openfootball, US Car Models, Plotly US States and Periodic Table JSON. Lists are snapshots and may omit valid answers.</p><small>'+(FREE?'':'Online play sends entries to the game service for scoring. Private room answers are visible to participants. ')+'Coins, unlocks and history are stored on this device.</small>'+btn('sources','Data credits','mini'))
 if(a==='sources')return modal('Data credits','<div style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(await (await fetch('credits.txt')).text())+'</div>')
 if(a==='stats')return stats()
 if(a==='titles')return modal('Player titles',titles().map(([t,ok],j)=>btn('title:'+j,t+(ok?'':' • '+['','3 rounds','3 wins','650 daily','10 wins','3 days'][j]),S.title===j?'mint':'',!ok)).join(''))
 if(a==='title'){if(titles()[i]?.[1]){S.title=i;S.expansion.honor=-1}save();return stats()}
 if(a==='shop'&&!r&&!turn)return shop()
 
 if(a==='earn')return modal('Earn coins','<p>Each ranked daily answer earns one coin. Finish all eight for 25 more. Earn 40 for an auction win or 15 for completing a match. Practice pays up to five per round.</p>')
 if(a==='practice')return practice()
 if(a==='more'){selected+=32;return search()}
 if(a==='pick'&&page==='multi'){if(custom.includes(i))custom=custom.filter(j=>j!==i);else if(custom.length<n)custom.push(i)
 $('#deck').innerHTML=custom.map(j=>btn('pick:'+j,esc(G.title(j))+' ×','mini')).join('');return}
 if(['random','retry','pick'].includes(a)){let pool=G.featured.filter(j=>j!==previousPractice);previousPractice=a==='pick'?i:pool[Math.floor(Math.random()*pool.length)];return play(previousPractice,'practice')}
 if(a==='edit'){let prev=turn.edit;if(prev<0&&$('#entry').value.trim())turn.a.push($('#entry').value.trim());if(prev>=0&&$('#entry').value.trim())turn.a[prev]=$('#entry').value.trim()
 turn.edit=i;$('#entry').value=turn.a[i];chips();$('#entry').focus();$('#entry').select();draft();return}
 if(a==='remove'){if(turn.edit<0)return;turn.a.splice(turn.edit,1);$('#entry').value='';return add()}
 if(a==='add')return add()
 if(a==='finish'||a==='expired')return finish(a==='expired')
 if(a==='nextday')return daily.scores.length===8?dayScreen():dayGo()
 if(a==='daily')return openDay()
 if(a==='daygo')return dayGo()
 if(a==='multi'||a==='length'){if(i)n=i;return multi()}
 if(a==='custom')return customRoom()
 if(a==='invite')return Fun.share('Play GREED with me! '+(onSite?Site.url+'/play/?join='+r.code:'Open Play Friends and enter room code '+r.code),true)
 if(a==='share')return Fun.share(shareText)
 if(a==='leaders'||a==='leader')return leaders(v)
 if(a==='resume')return roomCall('resume',{code:S.room})
 if(a==='makeCustom')return roomCall('create',{custom:{title:$('#topic').value.trim(),words:$('#words').value.split(/[,\n]/).map(s=>s.trim()).filter(Boolean)}})
 if(a==='makeDeck'){if(custom.length!==n)return toast('Pick exactly '+n+' topics');return roomCall('create',{deck:custom})}
 if(a==='join')return roomCall('join',{code:$('#code').value.toUpperCase().trim()})
 if(['create','queue','raise','pass','react','start','again'].includes(a))return roomCall(a,{mood:i,v:Number($('#amount')?.value)})
}
let requestAfterNotice=''
function onlineNotice(cmd){
 requestAfterNotice=cmd
 modal('Online play','<p>The game service creates a public alias and receives your game requests, answers and scores. Players in your room can see shared entries. Avoid personal information.</p><small>This is separate from local login. You can turn online play off in Settings. Disabling it does not remove server records.</small>'+btn('c:policy:privacy','Privacy Policy','mini')+btn('allowOnline','Enable online play','mint')+(cmd==='daily'?btn('localDay','Play Daily offline','gold'):'')+btn('close','Cancel','mini'))
}
async function run(cmd){
 if(FREE&&(['multi','resume','leaders','leader','create','join','queue','makeDeck','makeCustom','custom','allowOnline'].includes(cmd.split(':')[0])||/^x:(friends|host|net|table|ladder):?/.test(cmd)))return
 if(cmd==='allowOnline'){
  S.onlineNotice=Date.now();save();dlg.close()
  const next=requestAfterNotice;requestAfterNotice=''
  return next?run(next):Court.action('settings')
 }
 if(cmd==='localDay'){dlg.close();return openDay()}
 if(!FREE&&!S.onlineNotice&&(['resume','daily','leaders','leader','create','join','queue','makeDeck','makeCustom'].includes(cmd.split(':')[0])||/^x:(friends|host|net):/.test(cmd)))return onlineNotice(cmd)

 if(waiting&&!['sound','full','close','guide'].includes(cmd.split(':')[0]))return
 let remote=['resume','daily','daygo','nextday','leaders','leader','create','join','queue','makeDeck','makeCustom','raise','pass','finish','expired','react','start','again'].includes(cmd.split(':')[0])
 if(remote){waiting=true;document.body.classList.add('busy');document.body.style.cursor='progress';if(turn&&$('[data-a="finish"]'))$('[data-a="finish"]').textContent='Scoring…'}
 try{if(onSite&&Site.due(cmd))await Site.between();await act(cmd)}catch(e){
 if(turn&&turn.locked){if(!$('#escape'))$('.write .card').insertAdjacentHTML('beforeend','<button id="escape" data-a="offlineExit">Exit and retry later</button>');let retry=turn;setTimeout(()=>{if(turn===retry)turn.locked=false},3500)}
 if(cmd==='resume'&&/expired|unavailable|not found/.test(e.message)){delete S.room;save();home()}
 toast(e.message||'Connection interrupted, please retry.')}
 finally{if(remote){waiting=false;document.body.classList.remove('busy');document.body.style.cursor='';if($('[data-a="finish"]'))$('[data-a="finish"]').textContent='Finished ✓'}}
}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b||b.disabled||!b.dataset.a)return;if(!['add','finish','music','effects','sound'].includes(b.dataset.a))sound();run(b.dataset.a)})
document.addEventListener('input',e=>{if(e.target.id==='entry')draft();if(e.target.id==='search'){selected=0;search()}})
document.addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Enter'&&e.target.id==='entry'){e.preventDefault();if(!waiting)run('add')}if(e.key==='Enter'&&e.target.id==='code')run('join');if(e.key==='F11'){e.preventDefault();run('full')}})
function boot(){Court.catalog()
 dlg.addEventListener('close',()=>{if(!dlg.open&&dlg.querySelector('input[type=password]'))dlg.replaceChildren()})
 scene();home();if(Fun.newcomer()&&!location.search)Fun.intro();Trials.homeChallenge();if(onSite)Site.start()}
setTimeout(()=>G.grade(0,['France']),500)
function inviteCheck(){let invited=new URLSearchParams(location.search).get('join')
if(!FREE&&/^[A-F0-9]{6}$/.test(invited)){multi();$('#code').value=invited}
}
if(!onSite&&location.hostname!=='greed.local'&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})
