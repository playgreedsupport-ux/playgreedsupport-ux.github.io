'use strict'
// Everything that makes a round more fun: hero powers, lifelines, forgotten answers, livelier rivals,
// friend challenges, match options, mode unlocks, daily gifts and quests.
const Fun=(()=>{
const SITE=typeof Site!=='undefined'?Site.url:'' // shares carry a link only on the website
const clamp=(v,a,b)=>Math.min(b,Math.max(a,Math.round(+v)||a)),one=a=>a[Math.floor(Math.random()*a.length)]
const F=()=>S.fun??={}
const f=(k,t,c='',d)=>btn('f:'+k,t,c,d)
const clock=s=>s<60?s+' sec':Math.floor(s/60)+(s%60?':'+String(s%60).padStart(2,'0'):'')+' min'

// ---------- Match options ----------
const opts=()=>{let o=S.opts??={};o.n=clamp(o.n??5,1,20);o.secs=clamp(o.secs??60,30,300);return o}
function options(rounds=true){
 let o=opts(),presets=[['Quick',3,30],['Classic',5,60],['Long',10,90],['Marathon',20,180]]
 return '<div class="card stack options">'+(rounds?'<div class="grid presets">'+presets.map(([t,n,s])=>f('preset:'+n+':'+s,t+'<small>'+n+' × '+(s<60?s+'s':Math.floor(s/60)+(s%60?':'+s%60:'')+'m')+'</small>','mini '+(o.n===n&&o.secs===s?'mint':''))).join('')+'</div><label class="between" for="optN">Questions<b id="outN">'+o.n+'</b></label><input id="optN" type="range" min="1" max="20" value="'+o.n+'">':'')+'<label class="between" for="optT">Time to answer<b id="outT">'+clock(o.secs)+'</b></label><input id="optT" type="range" min="30" max="300" step="15" value="'+o.secs+'"></div>'
}
document.addEventListener('input',e=>{
 if(e.target.id==='optN'){opts().n=n=clamp(e.target.value,1,20);$('#outN').textContent=n}
 else if(e.target.id==='optT'){opts().secs=clamp(e.target.value,30,300);$('#outT').textContent=clock(S.opts.secs)}
 else return
 save();document.querySelectorAll('.presets button').forEach(b=>b.classList.toggle('mint',b.dataset.a==='f:preset:'+S.opts.n+':'+S.opts.secs))
})
// The live server may still be the older one, which only knows 5 or 10 questions and 60 seconds.
function checkRoom(b){if(!b.ranked&&!b.secs&&!checkRoom.said){checkRoom.said=1;toast('This server still uses '+b.n+' questions and 60 seconds. It needs the new update for custom matches.')}}

// ---------- Answers people think of first ----------
const parts={198:[162,163,160,161],199:[151],200:[160,161],201:[165],202:[170],203:[151,158,159],204:[127,142],205:[195,176],206:[175,169,188],208:[0,1],209:[158,159,160,161]}
const group=q=>typeof q==='object'?q.group:G.qs[q]?.[0]
function popular(q){
 let gi=group(q);if(gi==null||G.groups[gi]?.[2])return []
 let list=(parts[gi]||[gi]).flatMap(i=>MORE.t[i]||MORE.p[i]||[]).map(s=>s.split('|')[0])
 if(!list.length)list=G.groups[gi][1].map(s=>s.split('|')[0])
 return list.filter(w=>G.matches(q,G.key(w)))
}
const nice=s=>s[0].toUpperCase()+s.slice(1)
function unsaid(q,rows,n,top=70){
 let said=new Set(rows.filter(z=>z.ok).map(z=>G.key(z.base))),pool=popular(q).slice(0,top),out=[]
 pool=G.pick(Math.floor(Math.random()*1e9),pool,Math.min(pool.length,60))
 let graded=G.grade(q,pool)
 for(let z of graded)if(z.ok&&!said.has(G.key(z.base))&&out.length<n){said.add(G.key(z.base));out.push(nice(z.raw))}
 return out
}
function forgot(q,rows){
 let list=unsaid(q,rows,5);if(!list.length)return ''
 return '<div class="forgot"><b>'+one(['You forgot these!','So close… what about','Kicking yourself yet?','You knew these too'])+'</b><div class="row wrap">'+list.map((w,i)=>'<span style="animation-delay:'+(.15+i*.12)+'s">'+esc(w)+'</span>').join('')+'</div></div>'
}

// ---------- Hero powers (never in ranked, daily, online or pass-and-play) ----------
const POWER={
 time:['Hourglass','+6 seconds every round'],head:['Head start','One answer is filled in for you'],hint:['Insight','Your first hint each round is free'],
 coin:['Treasure sense','+25% coins from rounds'],flow:['Flow','Every 5th correct answer adds 3 seconds'],swap:['Second thoughts','One free topic swap each round'],
 ward:['Ward','Your first miss is forgiven in Rush and boss fights'],grit:['Grit','+12 seconds, once, when time runs low']}
const kit='hint ward flow head coin grit time hint coin flow head grit swap hint ward flow time head hint coin flow time grit swap hint flow swap coin hint time ward head coin grit time swap head ward grit swap flow head time ward coin hint flow time ward coin grit coin'.split(' ')
const power=(id=S.skin)=>kit[id]||'time',powerText=id=>POWER[power(id)]
const fairModes=new Set(['daily','auction','net','scholar','archive'])
const casual=()=>turn&&!fairModes.has(mode)
const has=k=>casual()&&power()===k
let R={}
function startRound(){
 R={hints:0,swaps:0,time:0,right:0}
 G.judge.allowed=casual()?(gi,x)=>S.expansion?.mine?.[gi]?.includes(x):null
 if(!casual())return
 if(has('time')){turn.until+=6000;turn.secs+=6}
 if(has('head')&&mode!=='rush'&&mode!=='boss'){let w=unsaid(turn.q,[],1,25)[0];if(w)turn.a.push(w)}
}
function afterDraw(){
 if(!casual())return
 let bar='<div class="lifelines">'+life('hint','Hint',R.hints===0&&power()==='hint'?0:10)+life('time','+10 sec',15)+(swappable()?life('swap','Swap topic',R.swaps===0&&power()==='swap'?0:20):'')+'</div>'
 $('.lifelines')?.remove();$('.chips')?.insertAdjacentHTML('beforebegin',bar)
}
const swappable=()=>(mode==='practice'||mode==='tower')&&!turn.rival
const life=(k,t,cost)=>f('life:'+k,t+'<small>'+(cost?cash+' '+cost:'Free')+'</small>','mini',cost>S.coins||(k==='time'&&R.time>=2)||(k==='hint'&&R.hints>=4))
function useLife(k){
 if(!casual()||turn.locked||now()>=turn.until)return
 let cost=k==='hint'?(R.hints===0&&power()==='hint'?0:10):k==='time'?15:R.swaps===0&&power()==='swap'?0:20
 if(S.coins<cost)return toast('You need '+cost+' coins')
 if(k==='hint'){
  if(R.hints>=4)return
  let rows=G.grade(turn.q,turn.a),w=unsaid(turn.q,rows,1,40)[0];if(!w)return toast('No hint for this topic')
  R.hints++;turn.clue=w.replace(/[^ -]/g,(c,i)=>i===0||(w.length>6&&i===w.length-1)?c:'_').split('').join('\u2009')
  let box=$('.clue')||(()=>{$('.lifelines').insertAdjacentHTML('beforebegin','<div class="clue"></div>');return $('.clue')})()
  box.textContent=turn.clue+'  ('+w.replace(/[ -]/g,'').length+' letters)'
 }
 if(k==='time'){if(R.time>=2)return;R.time++;addTime(10)}
 if(k==='swap'){if(!swappable())return;R.swaps++;swapTopic()}
 S.coins-=cost;save();music.ring(1);afterDraw();$('#entry')?.focus()
}
function addTime(s){turn.until+=s*1000;turn.secs+=s;if(typeof Trials!=='undefined'&&Trials.current?.until)Trials.current.until=turn.until;$('#time')?.animate?.([{transform:'scale(1.35)',color:'#8bf6e4'},{transform:'scale(1)'}],350);tick()}
function swapTopic(){
 let q
 if(mode==='tower'){let t=S.expansion.tower;t.swap=(t.swap||0)+1;q=Arc.floor(t.seed,t.f+1,t.swap).q;Trials.current.q=q}
 else do q=one(G.featured);while(q===turn.q)
 turn.q=q;turn.a=[];turn.memo=new Map;turn.high=0;$('.clue')?.remove();$('.quiz .rule')?.remove();$('.question').outerHTML=qHtml(q);chips()
}
// Called for every answer as it is entered.
function heard(row){
 if(!row)return
 if(row.ok){R.right++;if(has('flow')&&R.right%5===0){addTime(3);toast('Flow! +3 seconds')}}
}
function lowTime(left){if(has('grit')&&!R.grit&&left<8000&&left>0){R.grit=1;addTime(12);toast(cast[S.skin][0]+': Not yet! +12 seconds')}}
const forgive=()=>has('ward')&&!R.ward&&(R.ward=1,toast('Ward! That miss is forgiven.'),true)
const bonus=v=>power()==='coin'?Math.ceil(v*1.25):v

// ---------- Rivals with a personality ----------
const talk=[
 {name:'Pip',tell:.95,think:['Umm…','Pip counts on his fingers…','Pip looks at the ceiling…'],low:['I know this one!','That’s easy, right?'],high:['W-watch this!','I can totally do that…'],bluff:['Heh… heh…  *gulp*','P-please don’t check that.'],caught:['Aw, you got me.'],made:['I did it?! I DID IT!'],win:['Wait, I won?'],lose:['Good game! Again?']},
 {name:'Briar',tell:.75,think:['Briar narrows her eyes…','Briar draws an arrow…'],low:['A warm-up shot.','Keep up.'],high:['Straight to the target.','I never miss.'],bluff:['Obviously I know that many. *ear twitch*','Trust me. *looks away*'],caught:['Fine. That one flew wide.'],made:['Bullseye.'],win:['The forest wins.'],lose:['Lucky shot.']},
 {name:'Flint',tell:.6,think:['Flint hums an old spell…','Flint’s wings flutter…'],low:['I raise you. Naturally.','More!'],high:['Dare to follow?','I burn brighter.'],bluff:['Higher! HIGHER! *wings shake*','I have already foreseen it… mostly.'],caught:['The visions lied!'],made:['As foretold.'],win:['Back to the ashes with you.'],lose:['Hm. Unforeseen.']},
 {name:'Hex',tell:.5,think:['Hex licks its teeth…','Something rattles inside Hex…'],low:['A small bite.','Yum.'],high:['I swallowed a library once.','Feed me that bid.'],bluff:['Tasty number. *lid rattles*','I’m full of answers. Full.'],caught:['*coughs up a coin*'],made:['Burp. Next.'],win:['Your coins look delicious.'],lose:['I let you win. For dessert.']},
 {name:'Omen',tell:.35,think:['Omen does not blink…','The crown glows…'],low:['Beneath me.','Continue.'],high:['Kneel.','I have named kingdoms you’ve never heard of.'],bluff:['You would doubt a king? *crown slips*','Silence. I know them all.'],caught:['Remember this day. It won’t happen again.'],made:['Was there ever a doubt?'],win:['As it was written.'],lose:['…Again.']}]
// A bluffing rival usually shows it. Stronger rivals hide it better and sometimes fake it.
function bidLine(b){
 let t=talk[b.i],bluffing=b.bid>b.ai.answers.length,show=bluffing?Math.random()<t.tell:Math.random()<(1-t.tell)*.45
 b.nervous=show;return one(show?t.bluff:b.bid>=10?t.high:t.low)
}
const thinking=b=>one(talk[b.i].think)
const bubble=(t,c='')=>'<div class="bubble '+c+'">'+esc(t)+'</div>'
function rivalAnswers(q,ai,i,secs){
 let want=Math.max(1,Math.min(25,Math.round(ai.answers.length*Math.pow(secs/60,.55)))),pool=popular(q).slice(0,[30,45,70,120,400][i])
 let picks=G.pick(Math.floor(Math.random()*1e9),pool,Math.min(pool.length,want*2)),all=[...picks,...ai.answers]
 let good=G.grade(q,all).filter(z=>z.ok).map(z=>nice(z.raw)).slice(0,want),gap=ai.ceiling-ai.answers.length
 return {...ai,answers:good,ceiling:Math.max(1,Math.min(25,good.length+gap))}
}
let showing=0
// Calling a bluff: the rival's answers appear one at a time, counting up to the bid.
function reveal(b,head,done){
 let id=++showing,rows=b.ai.answers,shown=Math.min(rows.length,Math.max(b.bid,1)),i=0
 render('trials','<div class="card stack centered reveal"><div class="medium">'+avatar(b.i+1)+'</div><small>'+esc(talk[b.i].name)+' promised '+b.bid+'</small><div class="num yellow"><span id="tallyN">0</span> / '+b.bid+'</div><div class="track"><i id="tallyBar" style="width:0"></i></div>'+head+'<div class="row wrap" id="tallyList"></div>'+f('skip','Skip','flat mini')+'</div>')
 let end=()=>{if(id!==showing)return;showing++;done()}
 reveal.end=end
 if(S.still)return end()
 let step=()=>{
  if(id!==showing||!$('#tallyN'))return
  if(i>=shown){let won=rows.length>=b.bid;$('#tallyList').insertAdjacentHTML('afterend',bubble(one(talk[b.i][won?'made':'caught']),won?'bad':'good'));won?music.ring(2):sound(120,.5);return setTimeout(end,1500)}
  $('#tallyList').insertAdjacentHTML('beforeend','<span>'+esc(rows[i])+'</span>');i++
  $('#tallyN').textContent=i;$('#tallyBar').style.width=100*i/b.bid+'%';sound(330+i*22,.09)
  let near=b.bid-i;setTimeout(step,i>=shown&&i<b.bid?1300:near<=2?620:near<=4?380:230)
 }
 setTimeout(step,650)
}

// ---------- First game: a 30-second auction against Pip ----------
const newcomer=()=>!F().intro&&!S.plays&&!S.expansion?.duels&&S.level===1
function intro(){
 render('trials','<div class="card stack centered firstgame"><img src="sigil.png" class="wordmark" alt="GREED"><div class="medium">'+avatar(1)+'</div>'+bubble('I bet I can name 3 foods. Can you name more?')+'<h2>Beat Pip’s bid!</h2><p>Promise a number, then name that many before the time runs out.</p>'+f('bet:4','I can name 4','mint big')+f('bet:6','I can name 6','gold big')+f('skipintro','Skip','flat mini')+'</div>')
}

// ---------- Modes open one at a time ----------
const MODES=[['x:bot','Bot Auction',10,1],['multi','Play Friends',1,1],['practice','Practice',8,1],['daily','Daily Eight',4,2],['x:tower','Greed Tower',0,3],['x:rush','Time Rush',2,5],['x:world:0','Conquest',6,7],['x:rare','Rare Finds',7,9],['x:scholar','Last Scholar',9,11]]
function veteran(){if(F().all===undefined){F().all=!!(S.plays||S.expansion?.runs||S.expansion?.duels||S.level>3);save()}return F().all}
function tiles(){
 let all=veteran(),seen=F().seen??=(all?MODES.map(m=>m[0]):MODES.filter(m=>m[3]===1).map(m=>m[0])),list=MODES.filter(m=>!FREE||m[0]!=='multi'),open=list.filter(m=>all||S.level>=m[3]),next=list.find(m=>!all&&S.level<m[3])
 return open.map(([k,t,i])=>btn(k,'<img src="tile'+i+'.png" alt=""><span>'+t+'</span>'+(seen.includes(k)?'':'<em class="new">NEW</em>'),'playtile')).join('')+(next?'<button type="button" class="playtile locked" data-a="f:locked:'+next[3]+'"><img src="tile'+next[2]+'.png" alt=""><span>'+next[1]+'<small>Level '+next[3]+'</small></span></button>':'')
}
// Tells newer players exactly what to do for the next mode.
function goal(){
 if(veteran())return ''
 let next=MODES.find(m=>(!FREE||m[0]!=='multi')&&S.level<m[3]);if(!next)return ''
 let n=next[3]-S.level;return '<p class="goal">Play '+n+' more round'+(n===1?'':'s')+' to unlock <b>'+next[1]+'</b>. Each round needs a new correct answer.</p>'
}
function visited(k){let s=F().seen;if(s&&MODES.some(m=>m[0]===k)&&!s.includes(k)){s.push(k);save()}}

// ---------- Daily gift and quests ----------
const today=()=>Math.floor(Date.now()/86400000),gifts=[15,20,25,35,45,60,100]
function quests(){
 let d=F().day;if(d?.id!==today())d=F().day={id:today(),words:0,rounds:0,wins:0,floors:0,best:0,rush:0,got:{}}
 let pool=[['Name 40 correct answers','words',40],['Finish 5 rounds','rounds',5],['Win a bot auction','wins',1],['Clear 3 tower floors','floors',3],['Get 12 correct in one round','best',12],['Score 120 in Time Rush','rush',120],['Name 25 correct answers','words',25]]
 // Only ask for modes this player has already opened.
 if(!veteran())pool=pool.filter(([,k])=>k==='floors'?S.level>=3:k==='rush'?S.level>=5:true)
 d.pick??=G.pick(d.id*7919,pool.slice(0,-1),3).map(x=>x[1])
 return {d,list:d.pick.map(k=>pool.find(x=>x[1]===k)||['Name 40 correct answers','words',40])}
}
function giftReady(){return (F().gift?.day||0)<today()}
function mark(kind,v=1){let {d}=quests();d[kind]=kind==='best'||kind==='rush'?Math.max(d[kind],v):d[kind]+v;save()}
const waitingRewards=()=>{let {d,list}=quests();return giftReady()||list.some(([,k,g],i)=>d[k]>=g&&!d.got[i])}
function todayPage(){
 let g=F().gift||{day:0,run:0},gap=today()-g.day,ready=giftReady(),run=ready?(gap<=2&&g.day?g.run:0):g.run-1,{d,list}=quests()
 modal('Today','<div class="gifts">'+gifts.map((v,i)=>'<div class="'+(i<run%7?'done':i===run%7?(ready?'now':'done'):'')+'"><small>Day '+(i+1)+'</small><b>'+(i<run%7||(i===run%7&&!ready)?'✓':i===6?'🎁':v)+'</b></div>').join('')+'</div>'+(ready?f('gift',gap>3&&g.day?'Welcome back! Open your gift':'Open today’s gift','gold big'):'<small>Next gift at midnight UTC. Miss one day and your streak is still safe.</small>')+'<h3>Quests</h3>'+list.map(([t,k,goal],i)=>'<div class="item row"><div class="grow"><b>'+t+'</b><div class="light"><i style="width:'+Math.min(100,100*d[k]/goal)+'%"></i></div><small>'+Math.min(d[k],goal)+' / '+goal+'</small></div>'+f('quest:'+i,d.got[i]?'✓':cash+' 25','mini '+(d[k]>=goal&&!d.got[i]?'gold':''),d.got[i]||d[k]<goal)+'</div>').join('')+'<small>'+(d.got.all?'All quests done. New ones tomorrow!':'Finish all three for 40 more coins.')+'</small>')
}
function openGift(){
 if(!giftReady())return
 let g=F().gift||{day:0,run:0},gap=today()-g.day,back=g.day&&gap>3,run=gap<=2&&g.day?g.run:0,coins=gifts[run%7]+(back?40:0),hero=''
 if(run%7===6){let free=cast.map((_,i)=>i).filter(i=>{let d=Trials.info('heroes',i-6);return i>5&&!d.free&&!d.gate});if(free.length){let i=one(free);S.owned.push(i);hero=i}}
 F().gift={day:today(),run:run+1};S.coins+=coins;save();music.ring(4)
 modal(back?'Welcome back!':'Day '+(run%7+1),'<div class="centered stack">'+(hero!==''?'<div class="medium" style="margin:auto">'+avatar(hero,'win')+'</div><h2>'+esc(cast[hero][0])+' joined you!</h2>':'')+'<div class="num yellow">+'+coins+' coins</div>'+f('today','Continue','mint')+'</div>');burst($('#dialog .num'),26)
}
function finishQuest(i){let {d,list}=quests(),q=list[i];if(!q||d.got[i]||d[q[1]]<q[2])return;d.got[i]=1;S.coins+=25;if(list.every((_,j)=>d.got[j])&&!d.got.all){d.got.all=1;S.coins+=40;toast('All quests done! +40 coins')}save();music.ring(3);todayPage()}

// ---------- Sharing and friend challenges ----------
const link=()=>SITE?'\n'+SITE:''
const square=c=>c>=20?'🟪':c>=12?'🟩':c>=6?'🟨':c>=2?'🟧':'⬛'
const dailyShare=d=>'GREED Daily Eight · '+new Date(d.day*86400000).toISOString().slice(0,10)+'\n'+cast[S.skin][0]+' scored '+total(d.scores)+' / 800\n'+d.scores.map(square).join('')+(S.streak>1?'\n🔥 '+S.streak+' days':'')+'\nCan you beat me?'
async function share(text,linked=false){
 if(!linked)text+=link()
 if(window.GreedApp?.share)return window.GreedApp.share(text)
 if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{return await navigator.share({text})}catch(e){if(e.name==='AbortError')return}
 return copy(text)
}
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
const un64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))
let lastRound=null
function challengeCode(){
 if(!lastRound)return
 let {q,secs,rows}=lastRound,names=rows.filter(z=>z.ok).map(z=>z.base).slice(0,40),who=(F().nick||cast[S.skin][0]).slice(0,18)
 return share('I named '+names.length+' in "'+G.title(q)+'" ('+clock(secs)+'). Beat me in GREED!\nCopy this whole message, then open Friends and paste it:\nGREED.'+b64(JSON.stringify([q,secs,who,S.skin,names])))
}
function readCode(text){
 let m=/GREED\.([\w-]{8,4000})/.exec(text||'');if(!m)return null
 try{
  let [q,secs,who,skin,names]=JSON.parse(un64(m[1]))
  if(!Number.isInteger(q)||!G.qs[q]||!Array.isArray(names)||names.length>40||names.some(w=>typeof w!=='string'||w.length>60))return null
  return {q,secs:clamp(secs,30,300),who:String(who).slice(0,18),skin:cast[skin]?skin:0,rows:G.grade(q,names)}
 }catch{return null}
}
function acceptCode(text){let c=readCode(text);if(!c)return false;dlg.close();play(c.q,'practice',now()+c.secs*1000,{rival:c,secs:c.secs});return true}
function versus(rows,c){
 let mine=rows.filter(z=>z.ok).map(z=>z.base),theirs=c.rows.filter(z=>z.ok).map(z=>z.base),a=new Set(mine.map(G.key)),b=new Set(theirs.map(G.key)),won=mine.length-theirs.length
 let col=(list,other,name,skin)=>'<div><div class="row"><div class="tiny">'+avatar(skin)+'</div><b>'+esc(name)+'</b><b class="yellow">'+list.length+'</b></div>'+list.map(w=>'<span class="'+(other.has(G.key(w))?'both':'solo')+'">'+esc(w)+'</span>').join('')+'</div>'
 return '<div class="versus"><h2 class="'+(won>0?'good':won?'bad':'yellow')+'">'+(won>0?'You beat '+esc(c.who)+'!':won?esc(c.who)+' wins this one':'It’s a tie!')+'</h2><div class="grid">'+col(mine,b,'You',S.skin)+col(theirs,a,c.who,c.skin)+'</div><small>Bright answers are the ones only that player found.</small></div>'
}

// ---------- "This should count" ----------
let refused=[]
function appeals(q,rows){
 let gi=group(q);refused=gi==null?[]:rows.filter(z=>z.kind==='unknown').map(z=>({gi:group(z.q??q),raw:z.raw}))
 return refused.length?f('appeals','Something should have counted?','mini'):''
}
function appealPage(){
 let mine=S.expansion.mine??={}
 modal('Should these count?','<p>Tap an answer you’re sure about. It counts for you from now on in solo games. Ranked and online games keep the shared list.</p>'+refused.map((z,i)=>f('appeal:'+i,esc(z.raw)+(mine[z.gi]?.includes(G.key(z.raw))?' ✓':''),'mini')).join('')+btn('close','Done','gold'))
}
function appeal(i){let z=refused[i];if(!z)return;let list=(S.expansion.mine??={})[z.gi]??=[],k=G.key(z.raw);if(k&&!list.includes(k)){list.push(k);if(list.length>200)list.shift()}save();appealPage()}

// ---------- Hooks used by the rest of the game ----------
// After any round: remember it, then show what was missed.
function ended(q,rows,kind){
 let hits=rows.filter(z=>z.ok).length
 lastRound={q,secs:F().lastSecs||60,rows};mark('rounds');mark('words',hits);mark('best',hits)
}
function action(k,v,w){
 switch(k){
 case 'preset':Object.assign(opts(),{n:+v,secs:+w});n=S.opts.n;save();$('#optN')&&($('#optN').value=n,$('#outN').textContent=n);$('#optT').value=S.opts.secs;$('#outT').textContent=clock(S.opts.secs);document.querySelectorAll('.presets button').forEach(b=>b.classList.toggle('mint',b.dataset.a==='f:preset:'+v+':'+w));return
 case 'life':return useLife(v)
 case 'skip':return reveal.end?.()
 case 'bet':F().intro=1;F().all=false;save();return Trials.firstMatch(+v)
 case 'skipintro':F().intro=1;F().all=false;save();return home()
 case 'locked':return toast('Opens at level '+v+'. Every round with a new answer is a level.')
 case 'today':return dlg.close(),todayPage()
 case 'gift':dlg.close();return openGift()
 case 'quest':dlg.close();return finishQuest(+v)
 case 'appeals':return appealPage()
 case 'appeal':dlg.close();return appeal(+v)
 case 'challenge':return challengeCode()
 }
}
return {opts,options,checkRoom,clock,forgot,popular,power,powerText,startRound,afterDraw,heard,lowTime,forgive,bonus,talk,bidLine,thinking,bubble,rivalAnswers,reveal,newcomer,intro,tiles,goal,visited,mark,waitingRewards,dailyShare,share,acceptCode,versus,appeals,ended,action,line:(i,k)=>one(talk[i][k]),stop:()=>{showing++}}
})()
