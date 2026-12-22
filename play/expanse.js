function createTrials(){
const X=S.expansion??={high:0,runs:0,rush:0,duels:0,wins:0,chain:0,bestChain:0}
const B=(k,t,c='',d)=>btn('x:'+k,t,c,d),seed=()=>Math.floor(Math.random()*2147483647)
let runData,bot,ticket=0
function view(title,body){
 ticket++;turn=null
 render('trials','<div class="between"><h1>'+title+'</h1>'+btn('back','Home','mini')+'</div>'+body)
}
function hub(){home()}
function tower(){
 const t=X.tower,f=(t?.f||0)+1,l=Arc.floor(t?.seed??(X.tseed??=seed()),f,t?.swap)
 let rows=''
 for(let i=f+2;i>=Math.max(1,f-2);i--)rows+='<div class="rung '+(i===f?'current':'')+'"><span>'+(i<f?'✓ ':i===f?'▶ ':'')+'Floor '+i+'</span>'+cash+' '+Arc.floor(0,i).pot+'</div>'
 view('Greed Tower','<div class="card tower" style="--heat:'+Math.min(.84,.15+f*.035)+'"><img alt="" class="turret" src="tower.png"><div class="ladder">'+rows+'</div></div><div class="card stack"><div class="between"><b class="yellow">Best floor '+X.high+'</b><b>'+cash+' '+(t?.pot||0)+' at risk</b></div><h2>Name '+l.goal+' · '+esc(G.title(l.q))+'</h2><small>'+l.seconds+' seconds · A miss or quitting mid-floor forfeits this run only. Every tenth floor adds a milestone bonus to the pot.</small>'+(t?.f?B('bank','Claim '+t.pot+' coins','mint'):'')+B('risk',(t?'Get greedy':'Enter tower')+' · Floor '+f,'gold')+'</div>')
}
function begin(kind,q,seconds,label,goal){
 runData={kind,q,seconds,goal};ticket++
 play(q,kind,now()+seconds*1000,{secs:seconds})
 $('.roundhead b').textContent=label
 $('.roundhead small').textContent=goal?'Target · '+goal+' correct':'Every answer counts'
 $('.submitrow small').textContent='Auto-submit at the bell'
}
function risk(){
 if(turn)return
 let t=X.tower??={seed:X.tseed??seed(),f:0,pot:0};delete X.tseed
  t.active=true;save()
 let l=Arc.floor(t.seed,t.f+1,t.swap)
 begin('tower',l.q,l.seconds,'Floor '+(t.f+1),l.goal)
}
function bank(){
 let sum=Arc.claim(X);if(!sum)return
 X.runs++;weekly().runs++;record('Tower · Banked '+sum,sum);music.ring(4);tower();toast('+'+sum+' coins safely banked')
}
if(X.tower?.active){X.tower=null;save()}
function complete(t,rows){
 let d=runData,count=rows.filter(z=>z.ok).length
 turn=null;runData=null
 let won=count>=d.goal,headline='',detail='',next='',award=0
 if(d.kind==='tower'){
 let f=X.tower.f+1,lost=X.tower.pot
 won=Arc.clearFloor(X,count);if(won)Fun.mark('floors');if(!won&&f>1)X.runs++;if(won)personal("floor",f)
 headline=won?'Floor '+f+' cleared':'The tower takes '+lost
 detail=won?X.tower.pot+' coins at risk · Claim or climb':'Your bank is safe. Best floor '+X.high
 next=B('tower',won?'Claim or climb':'Return to the gate','gold')
 }else if(d.kind==='bot')return resolveBid(rows)
 else return otherEnd(d,rows,count)
 result({headline,detail,next,award,won},rows,d)
}
function result({headline,detail,next,award=0,won},rows,d){
 award=Fun.bonus(award)
 record(headline+' · '+detail,award)
 let step=learn(d.q,rows,d.kind)
 view(headline,'<div class="card stack result"><div class="between"><div class="grow"><h2 class="yellow">'+detail+'</h2><small>'+rows.filter(z=>z.ok).length+' correct'+(award?' · +'+award+' coins':'')+'</small></div><div class="medium">'+self(won?'win':'lose')+'</div></div>'+climb.result(step)+next+review(rows)+'</div>')
 report(d.q,rows);if(won){if(premium)for(let delay of [300,650])setTimeout(()=>burst($('.result h2'),30),delay);music.ring(3);burst($('.result h2'),20)}else chime(false)
}
const rivals=['Pip · Easy','Briar · Normal','Flint · Hard','Hex · Expert','Omen · Legendary']
function bots(){
 view('Bot Auction',Fun.options()+'<small>Offline · Win your bid for 50 + 5 per answer pledged. Miss it and your opponent takes 50.</small>'+rivals.map((t,i)=>B('match:'+i,'<div class="tiny">'+avatar(i+1)+'</div><span>'+t+'<small>'+['Cautious novice','Likes a bluff','Aggressive raiser','Patient strategist','Deep recall'][i]+'</small></span>','row')).join(''))
}
function bidRound(){
 let b=bot;b.q=Arc.choose(b.seed,b.round);b.ai=Fun.rivalAnswers(b.q,Logic.ai(b.q,b.i),b.i,b.secs);b.bid=0;b.line=''
 bidding(b.round%2===0)
}
function bidding(mine){
 let b=bot
 view('Round '+(b.round+1)+' / '+b.n,'<div class="card stack"><div class="between"><b>You · '+b.a+'</b><b class="yellow">Bot · '+b.b+'</b></div><div class="medium '+(mine&&b.bid&&b.nervous?'nervous':'')+'" style="margin:auto">'+avatar(b.i+1)+'</div>'+(mine?b.bid?Fun.bubble(b.line):'':Fun.bubble(Fun.thinking(b),'soft'))+'<small>'+rivals[b.i]+'</small>'+qHtml(b.q)+'<h2>'+(b.bid?(mine?'Bot bids ':'You bid ')+b.bid:'Opening bid')+'</h2>'+(mine?'<div class="stepper">'+B('bump:-1','−')+'<input type="number" inputmode="numeric" id="wager" min="'+(b.bid+1)+'" max="25" value="'+(b.bid+1)+'">'+B('bump:1','+')+'</div><small class="centered">You’ll have '+Fun.clock(b.secs)+' to name them</small>'+B('raise','Raise bid','gold')+(b.bid?B('pass','Call their bluff'):''):'')+'</div>')
 b.mine=mine
 if(mine)return
 let id=ticket
 setTimeout(()=>{
 if(id!==ticket||page!=='trials'||bot!==b)return
 if(b.bid>=b.ai.ceiling)return begin('bot',b.q,b.secs,'Your bid',b.bid)
 b.bid=Math.min(b.ai.ceiling,b.bid+([1,2,3,1,2][b.i]))
 b.line=Fun.bidLine(b)
 if(b.bid===25)return callBot()
 sound(450);bidding(true)
 },b.ai.delay)
}
function callBot(){
 let b=bot;b.mine=false;ticket++
 Fun.reveal(b,qHtml(b.q),()=>{if(bot===b)resolveBid(G.grade(b.q,b.ai.answers),false)})
}
function resolveBid(rows,human=true){
 let b=bot,count=rows.filter(z=>z.ok).length,won=(count>=b.bid)===human
 ;[b.a,b.b]=Logic.points(b.a,b.b,human,b.bid,count)
 b.round++
 let last=b.round===b.n,win=b.a>b.b
 if(last){
 X.duels++;X.chain=win?X.chain+1:0;X.bestChain=Math.max(X.bestChain,X.chain)
 if(win){X.wins++;weekly().wins++;Fun.mark('wins')}
 record('Bot · '+rivals[b.i]+' · '+b.a+'–'+b.b,win?b.prize:0)
 }
 if(human)learn(b.q,rows,'bot')
 view(last?(win?'Victory · +'+b.prize+' coins':b.a===b.b?'Draw':'Bot wins'):won?'Round won':'Round lost','<div class="card stack"><div class="between"><h2>You '+b.a+'</h2><h2>Bot '+b.b+'</h2></div><p>'+(human?'You':'Bot')+' bid '+b.bid+' and got '+count+' correct.</p>'+(last?'<div class="between"><div class="tiny">'+avatar(b.i+1,win?'lose':'win')+'</div>'+Fun.bubble(Fun.line(b.i,win?'lose':'win'))+'</div>':'')+(b.first?btn('back','See the game','gold big'):'')+(b.first?'':B(last?'match:'+b.i:'round',last?'Rematch':'Next round','gold'))+review(rows)+'</div>')
 if(human)report(b.q,rows);chime(last?win:won)
}
function rush(){
 view('Time Rush','<div class="card stack"><div class="art hour"></div><h2>15 seconds · +2 per hit</h2><p>Enter locks each answer. Build a combo for up to ×5. Misses and repeats break the chain. Switch topics after five hits.</p><b class="yellow">Best · '+X.rush+'</b>'+B('sprint','Start rush','gold')+'</div>')
}
function sprint(){
 let z=seed();begin('rush',Arc.choose(z,0),15,'Time Rush')
 Object.assign(runData,{seed:z,idx:0,seen:new Set,combo:0,score:0,until:turn.until,rows:[],hits:0})
 $('.submitrow').innerHTML=B('switch','New topic','mini',true)+btn('finish','End run','mini')
 $('.roundhead small').textContent='0 pts · ×1'
}
function rushAdd(){
 let d=runData,e=$('#entry'),raw=e.value.trim()
 if(!raw||now()>=turn.until)return
 let row=G.grade(turn.q,[raw])[0]
 if(!row)return
 let combo=d.combo,ok=Logic.sprint(d,row,now());if(ok===undefined)return
 if(!ok&&!row.ok&&Fun.forgive())d.combo=combo
 turn.until=d.until;e.value='';e.focus()
 if(ok){turn.a.push(raw);chips();flash();Fun.heard(row);d.hits++;if(d.hits>=5)$('[data-a="x:switch"]').disabled=false}
 else sound(150,.18)
 d.rows.push({...row,ok,kind:row.ok&&!ok?'duplicate':row.kind,q:turn.q})
 $('.roundhead small').textContent=d.score+' pts · ×'+Math.min(5,1+Math.floor(Math.max(0,d.combo-1)/3))+(ok?'  +2s':'  Miss')
 $('#time').animate?.([{transform:'scale(1.2)',color:ok?'aquamarine':'salmon'},{transform:'scale(1)'}],250)
 tick()
}
function switchTopic(){
 let d=runData;if(d.hits<5)return
 d.hits=0;turn.q=Arc.choose(d.seed,++d.idx);turn.a=[];turn.memo=new Map;turn.high=0
 $('.question').outerHTML=qHtml(turn.q);chips();$('[data-a="x:switch"]').disabled=true;$('#entry').focus()
}
const ranks=['Bronze','Silver','Gold','Platinum','Diamond','Master','Grandmaster','Immortal']
const rank=v=>Math.min(7,Math.max(0,Math.floor((v-600)/200)))
function emblem(v,full=false){let i=rank(v);return '<span class="crest tier'+i+'"><img alt="'+ranks[i]+'" src="rank'+i+'.png">'+(full?'<b>'+ranks[i]+' · '+v+'</b>':'')+'</span>'}
const season=()=>new Date().getUTCFullYear()*6+Math.floor(new Date().getUTCMonth()/2)
function seasonCheck(){
 if(X.season!==season()){
 if(X.games){let gift=50*(rank(X.rating)+1);record('Season reward · '+ranks[rank(X.rating)],gift)}
 Object.assign(X,{rating:1000,season:season(),games:0,victories:0});save()
 }
}
seasonCheck()
function ranked(b,won,draw){
 X.chain=won?X.chain+1:0;X.bestChain=Math.max(X.bestChain,X.chain)
 if(won)weekly().wins++;if(!b.ranked)return
 seasonCheck()
 let old=rank(X.rating)
 X.games++;X.victories+=+won;X.rating=Math.max(0,X.rating+(draw?0:won?16:-16))
 if(rank(X.rating)>old)setTimeout(()=>{modal('Promotion',emblem(X.rating,true)+btn('close','Continue','gold'));music.ring(5)},300)
 save()
}
function ladder(){
 seasonCheck()
 view('Divisions','<div class="card stack">'+emblem(X.rating,true)+'<small>Local season '+(X.season%6+1)+' · '+X.games+' ranked duels · '+X.victories+' wins. Resets every two UTC months. Play a ranked duel to earn 50 coins per tier at rollover. Online ratings remain all-time.</small>'+btn('multi','Find a ranked duel','gold')+'</div><div class="grid">'+ranks.map((t,i)=>'<div class="item grade '+(rank(X.rating)===i?'active':'')+'">'+emblem(600+i*200)+'<h3>'+t+'</h3><small>'+(i===0?'Below 800':i===7?'2000+':(600+i*200)+' – '+(799+i*200))+'</small></div>').join('')+'</div>')
}
const cat=q=>typeof q==='number'?G.qs[q][0]:q?.group??-1
const counts=()=>X.master??={},weekId=()=>Math.floor((utc()+3)/7)
function weekly(){
 if(X.week?.id!==weekId())X.week={id:weekId(),words:{},wins:0,runs:0,boss:0,daily:0}
 return X.week
}
X.words??={};X.claims??={};X.stars??={};X.mine??={}
const rareKeys=new Set('cizeta isdera spyker wiesmann donkervoort bristol koenigsegg noble rimac tvr ginetta tuvalu nauru kiribati palau comoros vanuatu eswatini djibouti suriname liechtenstein andorra astatine lutetium seaborgium darmstadtium hassium oganesson flerovium tennessine meitnerium moscovium okapi axolotl quokka pangolin echidna kakapo ayeaye numbat saiga binturong'.split(' '))
const value=z=>!z.ok?0:rareKeys.has(G.key(z.base))?30:10
function learn(q,rows,kind,tag){
 if(tag&&S.ascents.includes(tag))return null
 let fresh=0,hits=0,w=weekly()
 for(let z of rows)if(z.ok){
 let id=cat(z.q??q);if(id<0)continue
 let k='_'+G.key(z.base)
 w.words[k]=1;hits++
 if(!X.words[k]){X.words[k]=1;fresh++}
 let m=counts()[id]??={seen:{},n:0,h:0}
 m.h++;if(!m.seen[k]){m.seen[k]=1;m.n++}
 }
 X.hits=(X.hits||0)+hits
 if(kind==='daily'&&daily?.scores.length===8)w.daily=Math.max(w.daily,total(daily.scores))
 if(!hits){save();return null}
 let step=fresh||kind==='daily'||kind==='auction'?climb.earn(hits,tag):null
 save();return step
}
function tasks(){
 let w=weekly(),len=o=>Object.keys(o).length,goals=[
 ['Petrolhead',counts()[127]?.n||0,100],['World Explorer',counts()[0]?.n||0,150],['Untouchable',X.bestChain,10],['Walking Encyclopedia',len(X.words),1000],['The Greedy King',X.high,50],['Immortal Scholar',S.level,500],['Perfectionist',S.best,800],['Dragon Slayer',Object.keys(X.stars).filter(i=>+i<200&&+i%20===19).length,10]]
 for(let i of [1,3,5,10,20,30,50,75,100,150,200,250,300,400,500]){
 for(let [title,n,factor] of [['Tower ascent',X.high,1],['Vault visits',X.runs,1],['Rush score',X.rush,10],['Bot victories',X.wins,1],['Explorer',len(X.words),10],['Arcane studies',X.hits||0,20],['Stargazer',Object.values(X.stars).reduce((a,b)=>a+b,0),1],['Scholar',S.level,2],['Collector',len(X.master||{}),.25],['Royal flush',S.crowns,1]])goals.push([title+' · '+i,n,Math.ceil(i*factor)])
 }
 return goals.map(([t,n,g],i)=>['a'+i,t,n,g,i<8?500:10+Math.min(200,g)])
}
function lists(type='weekly',p=0){
 let w=weekly(),list=type==='weekly'?[['Win auctions',w.wins,5],['Finish tower runs',w.runs,3],['Daily Eight score',w.daily,700],['Defeat bosses',w.boss,3],['Unique answers',Object.keys(w.words).length,100]].map(([t,n,g],i)=>['w'+w.id+'-'+i,t,n,g,150]):type==='badges'?tasks():G.groups.map(([title,words],i)=>{
 let n=counts()[i]?.n||0,lv=0,max=Math.min(100,words.length)
 while(lv<10&&X.claims['m'+i+'-'+lv])lv++
 let g=Math.ceil((Math.min(lv,9)+1)*max/10)
 return ['m'+i+'-'+Math.min(9,lv),title+' · Lv '+lv+(lv>=5?' ◆ Adept':''),n,g,25+lv*5]
 }).sort((a,b)=>b[2]-a[2])
 let pages=Math.ceil(list.length/10)
 view('Chronicle','<div class="jumps">'+['weekly','badges','mastery'].map((k,i)=>B('lists:'+k,['Weekly','Feats','Mastery'][i],type===k?'mini mint':'mini')).join('')+'</div><small>'+(type==='weekly'?'Optional · New missions every Monday UTC':type==='badges'?'158 feats · Tap a completed feat to claim':'Discover distinct answers to master each topic.')+'</small>'+list.slice(p*10,p*10+10).map(([id,t,n,g,reward],j)=>{
 let done=X.claims[id],idx=p*10+j
 return '<div class="item row"><img class="medal" style="filter:hue-rotate('+Math.floor(idx/9)*19+'deg)" src="tile'+idx%9+'.png"><div class="grow"><b>'+esc(t)+'</b><div class="light"><i style="width:'+Math.min(100,n/g*100)+'%"></i></div><small>'+n+' / '+g+'</small></div>'+B('loot:'+j,done?'✓':cash+reward,'mini '+(n>=g?'gold':''),done||n<g)+'</div>'
 }).join('')+(pages>1?'<div class="between">'+B('lists:'+type+':'+(p-1),'‹','mini',!p)+(p+1)+' / '+pages+B('lists:'+type+':'+(p+1),'›','mini',p>=pages-1)+'</div>':''))
 claimList=idx=>{
 let [id,t,n,g,reward]=list[10*p+idx]
 if(X.claims[id]||n<g)return
 X.claims[id]=1;record(t,reward);lists(type,p);music.ring(3);burst($$('.medal')[idx],20);toast(t+' · +'+reward)
 }
}
const $$=q=>document.querySelectorAll(q)
let claimList
function rare(){
 view('Rare finds','<div class="card stack"><h2>Seek the overlooked</h2><p>10 points per answer. Handpicked uncommon names earn 30. Each counts once, including aliases.</p>'+[127,0,11,151].map(i=>B('hunt:'+i,esc(G.groups[i][0]))).join('')+'<b class="yellow">Record · '+(X.rare||0)+'</b></div>')
}
function otherEnd(d,rows,count){
 if(d.kind==='rush'){
 personal("rush",d.score);Fun.mark('rush',d.score);let best=d.score>X.rush;X.rush=Math.max(X.rush,d.score)
 return result({headline:best?'New rush record':'Time up',detail:d.score+' pts · Best '+X.rush,next:B('sprint','Rush again','gold'),won:best},d.rows,d)
 }
 if(d.kind==='hunt'){
 let score=rows.reduce((s,z)=>s+value(z),0);X.rare=Math.max(X.rare||0,score)
 return result({headline:'Rare finds',detail:score+' pts · '+rows.filter(z=>value(z)>10).length+' rare',next:B('rare','Hunt again','gold'),won:score>0},rows.map(z=>({...z,raw:z.raw+' +'+value(z)})),d)
 }
 return storyEnd(d,rows,count)
}

function route(k,v,j){
 if(turn&&k!=='switch')return
 switch(k){
 case 'hub':return hub()
 case 'tower':return tower()
 case 'risk':return risk()
 case 'bank':return bank()
 case 'bot':return bots(+v||5)
 case 'match':{let o=Fun.opts();bot={seed:seed(),i:+v,n:o.n,secs:o.secs,prize:Fun.bonus(15+Math.min(10,o.n)*6),round:0,a:0,b:0};return bidRound()}
 case 'bump':{let w=$('#wager');if(w)w.value=Math.min(25,Math.max(+w.min,(+w.value||+w.min)+ +v));return}
 case 'round':return bidRound()
 case 'raise':{
 let amount=Number($('#wager')?.value)
 if(!bot.mine||!Number.isInteger(amount)||amount<=bot.bid||amount>25)return toast('Raise to '+(bot.bid+1)+'–25')
 bot.mine=false;bot.bid=amount;return bidding(false)}
 case 'pass':if(bot.mine&&bot.bid)return callBot();break
 case 'rush':return rush()
 case 'sprint':return sprint()
 case 'switch':return switchTopic()
 case 'rare':return rare()
 case 'hunt':{
 let q=Arc.base(+v)
 if(+v===127)q={title:'Name car brands from any era',words:G.groups[127][1].concat(['Cizeta','Isdera']),group:127}
 return begin('hunt',q,60,'Rare finds')
 }
 case 'ladder':return ladder()
 case 'lists':return lists(v,+j||0)
 case 'loot':return claimList(+v)
 default:return more(k,v,j)
 }
}
function lock(t){
 if(t!==turn)return
 let rows=G.grade(t.q,t.a)
 if(runData.kind==='tower'&&X.tower.f>0&&rows.filter(z=>z.ok).length<runData.goal)weekly().runs++
 complete(t,rows)
}
function report(q,rows){
 Fun.ended(q,rows)
 $('.review')?.insertAdjacentHTML('beforebegin',Fun.forgot(q,rows))
 $('.review')?.insertAdjacentHTML('afterend',Fun.appeals(q,rows))
}
let premium=false,price='$4.99',archive,kingdom=0
window.royalStatus=status=>{
 if(status.startsWith('price:'))price=status.slice(6)
 else if(status==='owned'||status==='absent'){
 premium=status==='owned'
 if(!premium){if(S.skin>=44)S.skin=0;if(S.land>=16&&S.land<=20)S.land=0;if(S.hat>=97&&S.hat<=103)S.hat=0;scene()}
 }else toast(status==='pending'?'Payment pending':'Play verification unavailable')
 if($('#royal'))royal()
}
function royal(){dlg.close();return Court.royal()}
function archives(){
 if(!premium)return royal()
 view('Daily archive','<div class="card stack"><small>Replay a past UTC day offline, outside the leaderboard.</small><input type="date" id="past" max="'+new Date((utc()-1)*86400000).toISOString().slice(0,10)+'" value="'+new Date((utc()-1)*86400000).toISOString().slice(0,10)+'">'+B('past','Start eight','gold')+'</div>')
}
function past(){
 if(!premium)return royal()
 if($('#past')){
 let day=$('#past').valueAsNumber/86400000
 if(!Number.isFinite(day)||day>=utc())return toast('Select a past date')
 archive={qs:G.deck(day),scores:[]}
 }
 begin('archive',archive.qs[archive.scores.length],60,'Archive '+(archive.scores.length+1)+'/8')
}
const realms=[
 ['Fernwatch','Animals',[151,152,153,154,157,156,199,151,155,151]],
 ['The Amber Isles','Geography',[0,1,2,3,4,6,8,10,12,208]],
 ['Gearhaven','Machines',[127,142,170,171,172,173,169,204,197,127]],
 ['Briar Vale','Harvest',[160,161,162,163,164,158,159,198,190,162]],
 ['Ivory Spires','Science',[11,178,181,182,183,184,11,181,178,11]],
 ['Ashen Arena','Sports',[195,196,150,144,145,147,197,205,195,150]],
 ['Glassport','Crafts',[165,166,168,175,177,187,188,189,169,201]],
 ['Inkspire','Language',[191,192,193,180,194,191,192,193,207,191]],
 ['Nightwood','Wilderness',[151,152,153,154,155,156,158,159,203,199]],
 ['Starfall','Worlds',[0,1,11,127,151,162,195,10,12,208]],
 ['Crownreach','Capital cities',[1,3,5,7,9,1,3,5,7,1]],
 ['Opal Gardens','Nature',[151,160,153,158,159,156,154,152,209,199]],
 ['The Last Dawn','Grand trial',[11,181,0,127,195,150,168,177,162,151]]]
const bosses=['Marrow King','Tide Drake','Iron Knight','Mire Witch','Storm Warden','Ash King','Brass Drake','Ink Knight','Thorn Witch','Void Warden','Moon King','Dawn Drake','Crown Knight']
const openWorld=i=>i>=0&&i<realms.length&&(i<10||premium)&&(i===0||i===10||X.stars[i*20-1])
function unlocked(i){
 let j=i%20
 return openWorld(Math.floor(i/20))&&(!j||X.stars[i-1]||j%3===2&&X.stars[i-2]||j%3===0&&X.stars[i-2])
}
function world(i=0){
 if(i>=10&&!premium)return royal()
 if(!openWorld(i))return toast('Clear the previous boss first')
 kingdom=i
 let [name,theme]=realms[i],links='',nodes=''
 function pos(j){return [50+Math.round(30*Math.sin(j*1.25)),940-j*47]}
 for(let j=0;j<20;j++){
 let k=i*20+j,[x,y]=pos(j),star=X.stars[k]||0
 if(j)for(let step of (j%3===1?[1]:[1,2])){
 let [a,b]=pos(j-step)
 links+='<line x1="'+a+'%" y1="'+b+'" x2="'+x+'%" y2="'+y+'"/>'
 }
 nodes+='<div class="node" style="left:'+x+'%;top:'+y+'px">'+B('level:'+k,(j===19?'♛ ': '')+(j+1)+(star?' '+'★'.repeat(star):''),'mini '+(star?'gold':unlocked(k)?'mint':''),!unlocked(k))+'</div>'
 }
 view(name,(i<10?Court.shortcut('c:campaign','Royal Campaign'):'')+'<div class="between">'+B('world:'+(i-1),'‹','mini',i===0||i===10)+'<b>Kingdom '+(i+1)+' · '+theme+'</b>'+B('world:'+(i+1),'›','mini',!openWorld(i+1))+'</div><small>Start at the foot of the map. Choose either fork, then face '+bosses[i]+'.</small><div class="atlas" style="background-image:url(map'+i+'.png)"><svg width="100%" height="990">'+links+'</svg>'+nodes+'</div>')
 let map=$('.atlas');map.scrollTop=map.scrollHeight
 let target=Array.from(map.querySelectorAll('.mint')).at(-1);if(target)map.scrollTop=Math.max(0,target.parentNode.offsetTop-85)
}
function level(k){
 if(!unlocked(k))return
 let i=Math.floor(k/20),j=k%20,q=Arc.base(realms[i][2][j%10]),goal=3+Math.floor(j/3)+Math.floor(i*.75)
 if(j===19)return battle(k,q,goal)
 begin('campaign',q,j>=10?45:60,'Stage '+(j+1),goal)
 runData.k=k
 $('.submitrow small').textContent='★★ '+(goal+2)+' · ★★★ '+(goal+5)
}
function storyEnd(d,rows,count){
 if(d.kind==='scholar')return eliminate(count,d)
 if(d.kind==='archive'){
 archive.scores.push(count)
 return result({headline:total(archive.scores)+' / 800',detail:'Archive · '+archive.scores.length+' of 8',next:archive.scores.length===8?B('archive','New date'):B('past','Next question','gold'),won:count>0},rows,d)
 }
 const boss=d.kind==='boss',won=boss?d.enemy<=0:count>=d.goal
 let stars=won?boss?1+(d.hp>=50)+(d.hp===100):1+(count>=d.goal+2)+(count>=d.goal+5):0,prev=X.stars[d.k]||0
 let award=Math.max(0,stars-prev)*12
 if(stars>prev)X.stars[d.k]=stars
 if(boss&&won){weekly().boss++;if(!prev){award+=100;X.items??=[];X.items.push(80+kingdom)}}
 let detail=won?'★'.repeat(stars)+(boss&&!prev?' · Relic won':''):'Try again · '+d.goal+' needed'
 if(won&&premium)music.ring(5)
 result({headline:won?boss?'Boss defeated':'Stage cleared':boss?'Defeated':'Stage failed',detail,won,award,next:B('world:'+kingdom,'Kingdom map','gold')+B('level:'+d.k,'Replay','mini')},rows,d)
}
function battle(k,q,goal){
 let i=kingdom%5
 begin('boss',q,60,bosses[kingdom],goal)
 Object.assign(runData,{k,strikes:0,hp:100,enemy:goal*10,type:i})
 $('.journey').outerHTML='<div class="arena"><div class="fighter">'+self()+'</div><div class="grow"><small id="health"></small><div class="track"><i id="life"></i></div><div class="track"><i id="foe"></i></div><small>'+['Every third miss strikes twice','Fire · 30 per miss','Armor · First hit blocked','Mistakes heal 10','Every fifth hit retaliates'][i]+'</small></div><img class="fighter" src="boss'+i+'.png"></div>'
 $('.submitrow small').textContent='Hit for 10 · Rare hit 30'
 health()
}
function health(){
 let d=runData
 $('#health').textContent='You '+d.hp+' · Boss '+d.enemy
 $('#life').style.width=d.hp+'%'
 $('#foe').style.width=d.enemy*10/d.goal+'%'
}
function attack(){
 let d=runData,raw=$('#entry').value.trim()
 if(!raw||now()>=turn.until)return
 turn.a.push(raw);$('#entry').value='';chips();$('#entry').focus()
 let z=G.grade(turn.q,turn.a).at(-1)
 if(z.ok){
 d.enemy=Math.max(0,d.enemy-(d.type===2&&!d.blocked?0:value(z)));d.blocked=true
 if(d.type===4&&++d.strikes%5===0&&d.enemy)d.hp-=15
 flash();Fun.heard(z)
 }else if(!Fun.forgive()){
 d.misses=(d.misses||0)+1
 d.hp-=d.type===1?30:d.type===0&&d.misses%3===0?40:20
 if(d.type===3)d.enemy=Math.min(d.goal*10,d.enemy+10)
 sound(105,.35)
 }
 d.hp=Math.max(0,d.hp)
 health()
 let target=$$('.fighter')[+!!z.ok]
 if(!S.still){target.animate([{transform:'translateX(-8px)',filter:'brightness(3)'},{transform:'translateX(7px)'},{transform:'none'}],260);burst(target,10)}
 if(!d.enemy||!d.hp){let t=turn;t.locked=true;$('#entry').disabled=true;setTimeout(()=>{if(turn===t)lock(t)},290)}
}
const rarity=['Common','Uncommon','Rare','Epic','Legendary','Mythic']
const labels=['Dawn','Violet','Mist','Hollow','Frost','Sun','Moss','Azure','Ember','Steel','Moon','Star','Pearl','Ash','Crimson','Glass','Bone','Twilight','Storm','Royal']
const species=['Seer','Lynx','Cyclops','Sylph','Regent','Wyrm','Ronin','Goblin','Knight']
for(let i=0;i<46;i++)cast.push([labels[Math.floor(i/9)]+' '+species[i%9],'Traveler',0])
for(let i=0;i<16;i++){files.push('map'+i);lands.push(realms[i]?.[0]||['Rose Chasm','Jade Hills','Last Harbor'][i-13])}
X.items??=[];X.lands??=[]
function itemInfo(k,i){
 let hero=k==='heroes',land=k==='lands'
 let title=hero?cast[i+6][0]:land?lands[i+5]:labels[Math.floor(i/5)]+' '+['Crown','Wings','Blade','Aura','Halo'][i%5]
 let owned=hero?S.owned:land?X.lands:X.items,id=i+(hero?6:land?5:0)
 let tier=Math.floor(i/(hero?8:land?3:17)),cost=35+tier*90+(i%7)*10
 let gate=hero&&i>=38||land&&i>=11||!hero&&!land&&i>=93?'Royal':hero&&i>=35?'Floor '+[10,25,50][i-35]:!hero&&!land&&i>=80?'Boss '+(i-79):''
 let free=gate==='Royal'?premium:gate.startsWith('Floor')?X.high>=+gate.slice(6):owned.includes(id)
 return {title,owned,id,tier,cost,gate,free,hero,land}
}
function collection(k='heroes'){return Court.roster(k)}
let eventGame,guest=''
X.friends??=[]
X.locals??=[]
function scholar(){
 view('Last Scholar','<div class="card stack"><div class="art royal"></div><h2>Pass & play · 2–10</h2><p>One device. Everyone gets the same 40-second trial. Pass the phone without showing the question. Lowest correct count drops out. Ties go to the faster player, then cumulative score, then earlier seat.</p><label>Player nicknames, separated by commas</label><textarea maxlength="190" id="players">'+esc(X.locals.join(', ')||'Player 1, Player 2')+'</textarea>'+B('eliminate','Start tournament','gold')+'</div>'+localScores())
}
function localScores(){
 let w=weekly(),board=Object.entries(w.local||{}).sort((a,b)=>b[1]-a[1])
 return '<h2>Weekly winners</h2><small>On this device · resets Monday UTC</small>'+board.map(([alias,score])=>'<div class="item between"><b>'+esc(alias.slice(1))+'</b>'+score+' wins</div>').join('')
}
function newEvent(){
 let people=$('#players')?$('#players').value.split(',').map(z=>z.trim()).filter(Boolean):X.locals
 if(people.length<2||people.length>10||people.some(z=>z.length>18)||new Set(people.map(z=>z.toLowerCase())).size!==people.length)return toast('Use 2–10 unique names, up to 18 characters each')
 X.locals=people;save()
 eventGame={seed:seed(),all:people.map((name,id)=>({id,name,total:0})),out:[],round:0,seat:0}
 handoff()
}
function handoff(){
 let e=eventGame,p=e.all[e.seat]
 view('Round '+(e.round+1),'<div class="card stack centered"><div class="medium">'+avatar(p.id%6)+'</div><small>Pass the device to</small><h1 class="yellow">'+esc(p.name)+'</h1><p>Seat '+(e.seat+1)+' of '+e.all.length+'</p>'+B('sit','Ready · 40s','gold')+'</div>'+B('watch','Spectator standings'))
}
function lineup(order){
 return order.map((p,i)=>'<div class="item between"><b>'+ (i+1)+' · '+esc(p.name)+'</b><small>'+p.total+' total '+(eventGame.out.includes(p)?' · Out':'')+'</small></div>').join('')
}
function eliminate(count,d){
 let e=eventGame,p=e.all[e.seat++]
 p.count=count;p.total+=count;p.ms=Math.min(40000,Math.max(0,now()-d.start))
 if(e.seat<e.all.length)return handoff()
 e.all.sort((a,b)=>b.count-a.count||a.ms-b.ms||b.total-a.total||a.id-b.id)
 let loser=e.all.pop()
 e.out.unshift(loser);e.round++;e.seat=0
 let done=e.all.length===1,winner=e.all[0]
 if(done){
 let scores=weekly().local??={},key='_'+winner.name
 scores[key]=(scores[key]||0)+1;record('Last Scholar · '+winner.name,0)
 }
 view(done?'Last Scholar':'Elimination','<div class="card stack centered '+(done?'gilded':'')+'"><div class="medium">'+avatar((done?winner:loser).id%6,done?'win':'lose')+'</div><h1 class="yellow">'+esc(done?winner.name+' wins!':loser.name+' is out')+'</h1><small>'+[...e.all,loser].map(z=>esc(z.name)+' · '+z.count).join(' / ')+'</small>'+B(done?'eliminate':'passon',done?'Rematch':'Next round','gold')+'</div>'+lineup(e.all.concat(e.out)))
 if(done){music.ring(5);burst($('.card h1'),40)}else sound(210,.5)
}
function circle(){
 view('Friends',B('houses','Local guilds')+'<div class="card stack"><h2>Friend challenge</h2><p>Paste the message your friend sent. You get the same question and the same time, then see both answers side by side.</p><textarea id="challenge" maxlength="5000" placeholder="Paste the challenge here"></textarea>'+B('accept','Play it','gold')+'<label>Your name in challenges<input id="nick" maxlength="18" value="'+esc(S.fun?.nick||'')+'" placeholder="'+esc(cast[S.skin][0])+'"></label><small>After a Practice round, tap “Challenge a friend” to send your own.</small></div>'+(FREE?'':'<div class="card stack"><small>Save a public auction alias on this device to filter the online top 100.</small><div class="row"><input id="alias" placeholder="Player alias" maxlength="42">'+B('friend','Add','mint')+'</div>'+X.friends.map((n,i)=>'<div class="between"><b>'+esc(n)+'</b>'+B('unfriend:'+i,'Remove','mini')+'</div>').join('')+'<div class="grid">'+B('friends:board','Daily','mini')+B('friends:rankings','Ranked','mini')+'</div><div id="circle"></div></div>')+'<h2>Local records</h2><small>Pick a nickname for Tower and Rush. Only records set on this device appear below.</small><div class="row"><input id="runner" value="'+esc(guest)+'" maxlength="18" placeholder="Nickname">'+B('guest','Set','mini')+'</div>'+Object.entries(X.scores||{}).sort((a,b)=>b[1].rush-a[1].rush).map(([key,v])=>'<div class="item between"><b>'+esc(key.slice(1))+'</b><small>Rush '+v.rush+' · Tower '+v.floor+'</small></div>').join(''))
}
function personal(kind,score){
 if(!guest)return
 X.scores??={}
 let row=X.scores['_'+guest]??={rush:0,floor:0}
 row[kind]=Math.max(row[kind],score)
}
async function friendBoard(k){
 let list=$('#circle')
 if(!list)return
 list.textContent='Looking up scores…'
 try{
 let data=await send(k)
 list.innerHTML=data.rows.filter(p=>p.name===name()||X.friends.some(f=>f.toLowerCase()===p.name.toLowerCase())).map(p=>'<div class="item between">'+esc(p.name)+'<b>'+p.score+'</b></div>').join('')||'No saved aliases in this top 100.'
 }catch{list.textContent='Online scores unavailable.'}
}
function banners(){
 let available=Object.keys(counts()).map(Number).filter(i=>X.claims['m'+i+'-4'])
 modal('Profile style','<small>Earn new banners at floors 5 and 15, or beat the first boss. Claim mastery level 5 for a category title.</small>'+['Moonfall','Watchfire','Goldspire','The Ossuary','Royal Court'].map((t,i)=>B('banner:'+i,t,'mini '+(X.banner===i?'mint':''),![true,X.high>=5,X.high>=15,!!X.stars[19],true][i])).join('')+B('honor:-1','Standard title','mini')+available.map(i=>B('honor:'+i,esc(G.groups[i][0])+' · Adept','mini')).join('')+btn('close','Done','gold'))
}
function identity(){
 let idx=X.banner===4&&!premium?0:X.banner||0
 return '<div class="identity" style="background-image:linear-gradient(90deg,#171125e8,#0c0d2599),url('+['citadel','blood','map6','map7','map10'][idx]+'.png)">'+emblem(X.rating,true)+'<b>'+esc(X.honor>=0?G.groups[X.honor][0]+' · Adept':titles()[S.title][0])+'</b></div>'+B('banners','Profile style','mini')+B('lists:mastery','Mastery · '+Object.keys(counts()).length+' topics','mini')
}
function houses(){
 let w=weekly(),teams={}
 X.guilds??={}
 for(let [p,n] of Object.entries(X.guilds)){teams['_'+n]=(teams['_'+n]||0)+(w.local?.[p]||0)}
 view('Local guilds','<small>Group Last Scholar players into teams. Weekly guild standings combine wins on this device.</small>'+Object.entries(teams).sort((a,b)=>b[1]-a[1]).map(([t,n])=>'<div class="item between"><b>'+esc(t.slice(1))+'</b><small>'+n+' wins</small></div>').join('')+(X.locals.length?X.locals.map((n,i)=>'<div class="item stack"><b>'+esc(n)+'</b><input maxlength="20" id="team'+i+'" placeholder="Guild name" value="'+esc(X.guilds['_'+n]||'')+'"></div>').join('')+B('teams','Save teams','gold'):'<p>Play Last Scholar to add local players.</p>')+B('scholar','Last Scholar'))
}
function challenge(q){
 if(!Number.isInteger(q))return
 let key='G9-'+q.toString(36).toUpperCase()
 let url=location.protocol==='https:'&&location.hostname!=='greed.local'?location.origin+location.pathname+'?challenge='+key:''
 return copy('GREED • '+G.title(q)+' • 60s • '+key+(url?' '+url:'')+' • Paste code in Friends')
}
function loadChallenge(key){
 if(Fun.acceptCode(key))return
 let m=/^G9-([0-9a-z]{1,4})$/i.exec(key||'')
 if(!m)return toast('That message has no challenge in it. Copy the whole thing.')
 let q=parseInt(m[1],36)
 if(!G.qs[q])return toast('Unknown challenge')
 dlg.close();play(q,'practice')
}
function homeChallenge(){
 let key=new URLSearchParams(location.search).get('challenge')
 if(key&&/^G9-[0-9a-z]{1,4}$/i.test(key)&&G.qs[parseInt(key.slice(3),36)])modal('Friend challenge',B('accept:'+key,'Play 60 seconds','gold')+btn('close','Later'))
}
function social(k,v){
 let e=eventGame
 switch(k){
 case 'scholar':return scholar()
 case 'houses':return houses()
 case 'teams':
 X.locals.forEach((n,i)=>{let t=$('#team'+i).value.trim();if(t)X.guilds['_'+n]=t;else delete X.guilds['_'+n]})
 save();return houses()
 case 'banners':return banners()
 case 'banner':if(+v===4&&!premium)return royal();X.banner=+v;save();return stats()
 case 'honor':X.honor=+v;save();return stats()
 case 'challenge':return challenge(+v)
 case 'accept':{let nick=$('#nick');if(nick){(S.fun??={}).nick=nick.value.trim();save()}}return loadChallenge(v||$('#challenge').value.trim())
 case 'eliminate':return newEvent()
 case 'watch':return modal('Spectators',lineup(e.all.slice().sort((a,b)=>b.total-a.total).concat(e.out))+btn('close','Back'))
 case 'passon':return handoff()
 case 'sit':begin('scholar',Arc.choose(e.seed,e.round),40,e.all[e.seat].name);runData.start=now();return
 case 'circle':return circle()
 case 'friend':{
 let n=$('#alias').value.trim()
 if(n&&!X.friends.includes(n))X.friends.push(n)
 save();return circle()}
 case 'guest':guest=$('#runner').value.trim();circle();return toast(guest?'Recording for '+guest:'Local guest off')
 case 'unfriend':X.friends.splice(+v,1);save();return circle()
 case 'friends':return friendBoard(v)
 }
}
// Activate only together with the authenticated arena9 worker.
const arenaEnabled=false
let lobby=null,remoteBusy=false,scheduled,revision=0
function onlineMenu(){
 clearTimeout(scheduled);lobby=null;revision++
 view('Weekly trials','<small>Server timed · Ranked trials award leaderboard places only. The regular Tower remains available for coins. Weekly boards reset on Monday UTC. Your alias and score are public.</small>'+['tower','rush'].map((k,i)=>'<div class="card stack"><h2>'+['Tower','Rush'][i]+'</h2><small>'+['Advance as far as you can. Your best completed floor counts.','Enter one answer at a time. A new topic appears every five hits.'][i]+'</small>'+B('net:'+k+':create','Start','gold')+B('net:'+k+':board','Rankings')+'</div>').join('')+'<div class="card stack"><h2>Last Scholar</h2>'+B('net:scholar:create','Host')+'<input id="room9" placeholder="Room code" maxlength="6">'+B('net:scholar:join','Join','mint')+(X.room9?B('net:scholar:resume','Resume '+esc(X.room9)):'')+'</div>')
}
function follow(delay){
 clearTimeout(scheduled)
 let token=ticket
 scheduled=setTimeout(()=>{if(token===ticket&&page==='trials'&&lobby)online(lobby.kind,'poll')},delay)
}
async function online(kind,action,data={}){
 if(!arenaEnabled||remoteBusy)return
 let req={kind,action,code:action==='join'?$('#room9').value.toUpperCase().trim():action==='resume'?X.room9:lobby?.code,token:lobby?.token,i:lobby?.i,seq:lobby?.seq,...data}
 let prev=ticket,screen=page
 remoteBusy=true
 try{
 let b=await send('arena9',req)
 if(prev!==ticket||page!==screen)return
 if(action==='board'){
 view('Weekly '+kind,B('online','Weekly trials','mini')+b.rows.map((p,i)=>'<div class="between item"><b>#'+(i+1)+' '+esc(p.name)+'</b><b>'+p.score+(X.friends.includes(p.name)?' ★':'')+'</b></div>').join('')+(b.rows.length?'':'<p>First place awaits.</p>'));return
 }
 lobby={...b,kind}
 if(kind==='scholar'){
 X.room9=b.phase==='end'?null:b.code;save()
 let roster=b.p.slice().sort((a,c)=>c.total-a.total).map(p=>'<div class="item between">'+esc(p.name)+'<b>'+(b.out.includes(p.name)?'Out':p.total)+'</b></div>').join('')
 if(b.phase==='end'){
 let order=[b.p.find(p=>!b.out.includes(p.name)).name,...b.out]
 view('Last Scholar','<div class="card gilded centered"><div class="medium">'+self('win')+'</div><h1>'+esc(order[0])+' wins</h1></div>'+order.map((p,i)=>'<div class="item">'+(i+1)+' · '+esc(p)+'</div>').join('')+B('online','Weekly trials'))
 music.ring(5);burst($('.card h1'),35);return
 }
 if(b.phase!=='play'||!b.active||b.submitted||b.until<=now()){
 view('Room '+b.code,'<h2>'+(b.phase==='lobby'?'Waiting for players':b.phase==='reveal'?esc(b.out[0])+' eliminated':!b.active?'Spectating':'Waiting for scores')+'</h2>'+roster+(b.phase==='lobby'&&b.p[0].name===name()?B('net:scholar:start','Start','gold',b.p.length<2):'')+B('online','Leave screen','mini'))
 follow(1800);return
 }
 }
 if(b.phase==='play'){
 if(kind==='rush'&&action==='hit'&&turn){
 turn.until=b.until
 if(turn.q!==b.q){turn.q=b.q;turn.a=[];turn.memo=new Map;turn.high=0;$('.question').outerHTML=qHtml(b.q)}
 else if(b.hit){turn.a.push(data.word);chips();flash()}
 $('.roundhead small').textContent=b.score+' pts · '+(b.hit?'Hit +2s':'Miss')
 $('#entry').disabled=false;$('#entry').focus();tick();return
 }
 begin('net',b.q,Math.max(.1,(b.until-now())/1000),kind==='tower'?'Floor '+(b.i+1):kind==='rush'?'Weekly rush':'Round '+(b.i+1),b.goal)
 turn.until=b.until
 if(kind==='rush')$('.submitrow small').textContent='Enter locks each guess'
 }else{
 view(kind==='tower'?'Weekly Tower':'Weekly Rush','<h1>'+b.score+(kind==='tower'?' floors':' points')+'</h1>'+(b.phase==='clear'?B('net:tower:next','Next floor','gold'):'')+B('net:'+kind+':board','Weekly board'))
 }
 }catch(e){
 toast(e.message);if(turn){turn.locked=false;$('#entry').disabled=false}
 else if(action==='poll')follow(4000)
 }finally{remoteBusy=false}
}
function netAdd(){
 if(remoteBusy||!turn||now()>=turn.until)return
 let word=$('#entry').value.trim()
 if(!word)return
 $('#entry').value='';$('#entry').disabled=true
 return online('rush','hit',{word})
}
function netFinish(t){
 if(remoteBusy){t.locked=false;return}
 if(lobby.kind!=='rush'&&$('#entry').value.trim())add()
 runData=null;turn=null
 view('Scoring','<p>Checking answers…</p>'+B('online','Weekly trials'))
 return online(lobby.kind,lobby.kind==='rush'?'stop':'submit',{a:t.a})
}

function royalRoom(){
 if(!premium)return royal()
 view('Royal table','<div class="card stack"><p>Host a private auction with a themed deck. Everyone plays under the same rules. Guests join free.</p><label>Theme</label><select id="royalTheme">'+realms.slice(0,10).map(([title,theme],i)=>'<option value="'+i+'">'+title+' · '+theme+'</option>').join('')+'</select><label>Topic mix</label><select id="mix"><option value="0">Classic topics</option><option value="1">Include spelling constraints</option></select><div class="grid">'+B('host:5','5 rounds','gold')+B('host:10','10 rounds','gold')+'</div><small>Uses your existing online auction account and generated alias.</small></div>')
}
async function themed(size){
 if(!premium||waiting||!$('#royalTheme'))return
 let ids=realms[+$('#royalTheme').value][2]
 let classic=ids.map(Arc.base),pool=+$('#mix').value?G.qs.map((q,i)=>ids.includes(q[0])?i:-1).filter(i=>i>=0):classic
 let deck=G.pick(seed(),pool,size)
 waiting=true
 try{await roomCall('create',{n:size,deck})}finally{waiting=false}
}

function more(k,v,j){
 switch(k){
 case 'online':if(arenaEnabled)return onlineMenu();break
 case 'net':return online(v,j)
 case 'world':return world(+v)
 case 'level':return level(+v)
 case 'closet':return collection(v,+j||0)
 case 'equip':return Court.action('pick',v,+j+({heroes:6,relics:4,lands:5}[v]))
 case 'royal':return royal()
 case 'archive':return archives()
 case 'table':return royalRoom()
 case 'host':return themed(+v)
 case 'past':return past()
 case 'buy':if(page==='royal'&&dlg.open){dlg.close();return window.RoyalPlay?.buy()}break
 case 'restore':return window.RoyalPlay?.restore()
 default:return social(k,v)
 }
}
window.RoyalPlay?.restore()
function firstMatch(bid){
 bot={seed:seed(),i:0,n:1,secs:30,prize:50,round:0,a:0,b:0,first:true,q:Arc.base(162),bid}
 begin('bot',bot.q,30,'Beat Pip',bid)
}
return {firstMatch,owned:()=>premium,price:()=>price,info:itemInfo,netFinish,netAdd,get netRush(){return lobby?.kind==='rush'},attack,route,ranked,emblem,learn,lock,report,rushAdd,get current(){return runData},profile:identity,homeChallenge}
}
let Trials=createTrials()

