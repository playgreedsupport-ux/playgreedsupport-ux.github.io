'use strict'
const Court=(()=>{
const heroes=[
['Hearth','Village keeper'],['Glimmer','Jellyfish sorceress'],['Pipkin','Haunted teapot'],['Morel','Mushroom duelist'],['Tick','One-wheel scout'],['Cinder','Pumpkin rogue'],['Fold','Paper crane monk'],['Rime','Glacier chieftain'],['Oculus','Living grimoire'],['Snap','Crab knight'],['Kindle','Dragon hatchling'],['Koiro','River swordsman'],['Chorus','Belfry spirit'],['Bloom','Desert nomad'],['Wick','Candle ghost'],['Masque','Moon festival spirit'],['Fizz','Alchemist'],['Lune','Crescent hare'],['Echo','Cave bat'],['Root','Radish druid'],['Sundial','Clockwork owl'],['Spiral','Potion wanderer'],['Ronin','Badger samurai'],['Squall','Storm djinn'],['Lyric','Masked bard'],['Reed','Swamp hunter'],['Quill','Plague scribe'],['Drift','Sky whale captain'],['Sunny','Sunflower paladin'],['Lure','Deep angler'],['Boulder','Moss golem'],['Scorch','Infernal champion'],['Knock','Walking gateway'],['Tangle','Runaway puppet'],['Sting','Glass assassin'],['Solara','Phoenix priestess'],['Bastion','Wandering citadel'],['Eclipse','Star eater'],['Aurex','Lion sovereign'],['Naja','Emerald empress'],['Fable','Crystal stag'],['Epoch','Keeper of hours'],['Gambit','Ivory knight'],['Honey','Queen of the hive'],['Admiral','Penguin privateer'],['Argosy','Living airship']]
const newWorlds=['Sugar Orbit','Jellyfish Sky','Lava Rain','Whale Fleet','Spore Forest','Broken Time','Inverted Keep','Sea of Eyes']
function catalog(){
 cast.splice(6,46,...heroes.map(([n,d])=>[n,d,0]))
 lands.splice(21,8,...newWorlds);files.splice(21,8,...newWorlds.map((_,i)=>'odd'+(i+1)))
}
const anchors=[[38,12],[34,11],[36,13],[36,9],[33,8],[36,5],[47,18],[36,4],[36,4],[36,3],[36,12],[36,5],[36,6],[36,7],[36,4],[36,9],[36,8],[36,4],[36,3],[36,6],[36,21],[36,13],[36,2],[36,17],[36,15],[36,6],[36,12],[42,18],[36,10],[36,4],[32,10],[36,6],[36,6],[36,4],[36,5],[36,5],[36,6],[36,10],[36,3],[36,12],[36,12],[36,6],[36,7],[36,6],[36,3],[36,3],[36,21],[36,3],[34,10],[36,6],[36,7],[36,3]]
function avatar(id=0,mood='',hat=0){
 if(!cast[id])id=0
 let [x,y]=anchors[id],i=hat<4?[0,0,4,3][hat]:hat-4,kind=i<100?i%5:5+Math.floor((i-100)/5)
 let big=kind===1||kind===3,head=kind===0||kind===4
 let left=big?0:head?x*100/72-17:([15,16,20,26,32,34,38,44,45].includes(id)?75:-2)
 let top=big?0:head?y*100/72-(kind===0?19:21):kind===2||kind===8?27:46
 let width=big?100:head?34:27
 let trim=hat?'<em class="fit fx'+kind+(i>=68?' enchanted':'')+'" style="left:'+left+'%;top:'+top+'%;width:'+width+'%;background-position:'+i%10*100/9+'% '+Math.floor(i/10)*100/12+'%"></em>':''
 return '<span aria-hidden="true" class="character '+mood+' sprite'+id+'"><i class="'+(id>=6?'legend':'')+'" style="background-position-y:'+(id>=6?(id-6)*100/45:id*20)+'%"></i>'+trim+'</span>'
}
const crown='<img class="miniCrown" alt="Royal" src="diadem.png">'
const gear='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 2h6l1 3 3 1 2 5-2 2 1 4-4 3-3-1-3 2-4-2v-3l-4-2v-4l4-2V5z"/><circle cx="12" cy="12" r="4"/></svg>'
function nav(p){
 let free=!turn&&!r&&p!=='write'
 return '<nav class="courtNav"><div class="row">'+(p==='home'?FREE?'':btn('c:account',icon('people')+'<span>'+esc(Vault.user||'Log in')+'</span>','mini usertag'):sq('back','back','Back'))+'</div><div class="row">'+btn('shop',cash+' '+S.coins,'mini',!free)+(p==='royal'?'':btn('x:royal',crown,'mini badgeRoyal',!free))+btn('c:settings',gear+'<span class="sr">Settings</span>','mini gear',!!turn)+'<span class="hidephone">'+sq('full','expand','Fullscreen')+'</span></div></nav>'
}
let focus,section='heroes',filter='All',from='home'
const premium=()=>Trials.owned()
function shortcut(a,t,cls=''){return btn(a,(!premium()?crown:'')+t,'access '+cls)}
function homePage(){
 focus=S.skin
  let modes=Fun.tiles()
 render('home','<div class="greatHall"><div class="heroCourt"><img src="sigil.png" class="wordmark" alt="GREED"><div class="chooser">'+btn('c:prev','‹','cycle')+'<div id="model"></div>'+btn('c:next','›','cycle')+'</div><div id="caption"></div><div class="grid wardrobe">'+btn('shop','Characters')+btn('c:relics','Relics')+'</div></div><div class="library"><div class="between">'+btn('journey',climb.badge(),'mini flat')+btn('f:today','Today'+(Fun.waitingRewards()?'<em class="dot"></em>':''),'mini today')+btn('guide','Rules','mini flat')+'</div>'+(S.room?btn('resume','Rejoin '+esc(S.room),'mint'):'')+Fun.goal()+'<div class="modes">'+modes+'</div><div class="privates">'+shortcut('c:campaign','Royal Campaign')+shortcut('x:archive','Daily Archive')+'</div><div class="quick">'+[['stats','My stats'],['x:lists','Chronicle'],['x:circle','Friends'],['x:ladder','Divisions'],['leaders','Rankings']].filter(([k])=>!FREE||!['x:ladder','leaders'].includes(k)).map(([k,v])=>btn(k,v,'mini flat')).join('')+'</div></div></div>',true)
 rotate(0)
 let start
 $('#model').onpointerdown=e=>{start=e.clientX}
 $('#model').onpointerup=e=>{if(Math.abs(e.clientX-start)>35)rotate(start>e.clientX?1:-1)}
}
function rotate(by){
 focus=(focus+by+cast.length)%cast.length
 let d=info('heroes',focus)
 $('#model').innerHTML=avatar(focus,'',S.hat)
 $('#caption').innerHTML=btn(focus===S.skin?'shop':'c:pick:heroes:'+focus,esc(d.title)+'<small>'+esc(cast[focus][1])+' · '+status(d)+'</small><small class="power">✦ '+Fun.powerText(focus).join(' · ')+'</small>','flat heroName')
}
function info(k,i){
 let hero=k==='heroes',land=k==='lands',id=i
 let first=hero?6:land?5:4,base=i-first
 let title=hero?cast[i][0]:land?lands[i]:['No relic','Sun crown','Halo','Starfall'][i]
 let owned=hero?S.owned:land?S.expansion.lands:S.hats
 let active=(hero?S.skin:land?S.land||0:S.hat)===i
 let d={title,hero,land,id,owned,cost:hero?cast[i][2]:land?0:35*i,free:land||owned.includes(i),gate:'',tier:0}
 if(base>=0&&base<(hero?46:land?16:100))d=Trials.info(k,base)
 else if(land&&i>=21){d.free=i<23||owned.includes(i);d.cost=85+(i-23)*45;d.tier=Math.min(5,i-21)}
 else if(!hero&&!land&&i>=104){
 let item=i-104
 d.id=base;d.owned=S.expansion.items;d.free=d.owned.includes(base);d.cost=75+item*11;d.tier=Math.floor(item/5)
 d.title=['Sun','Ice','Rose','Void','Mint'][item%5]+' '+['Lantern','Shield','Orb','Scepter','Eye','Moon'][d.tier]
 }
 return {...d,active,k,i}
}
function status(d){
 return d.active?'Equipped':d.free?'Equip':d.gate==='Royal'?crown+' Royal':d.gate||cash+' '+d.cost
}
function roster(k='heroes',reset=true){
 if(reset){filter='All';from=page==='settings'?'settings':'home'}
 section=k
 let all=Array.from({length:k==='heroes'?cast.length:k==='lands'?lands.length:134},(_,i)=>info(k,i))
 let list=all.filter(d=>filter==='All'||(filter==='Royal'?d.gate==='Royal':filter==='Owned'?d.free:!d.free&&d.gate!=='Royal'))
 let content=list.map(d=>{
 let art=d.land?'<img loading="lazy" class="landpic" src="'+files[d.i]+'.png" alt="">':'<div class="stand">'+avatar(d.hero?d.i:S.skin,'',d.hero?S.hat:d.i)+'</div>'
 return btn('c:pick:'+k+':'+d.i,art+'<b>'+esc(d.title)+'</b>'+(d.hero?'<small class="power">✦ '+Fun.powerText(d.i)[0]+'</small>':'')+'<small>'+status(d)+'</small>','collect tier'+d.tier+(d.active?' sel':'')+(d.gate==='Royal'?' gilt':''))}).join('')
 render('shop','<div class="between"><h1>'+({heroes:'Characters',lands:'Realms',relics:'Relics'})[k]+' · '+all.length+'</h1>'+(k==='lands'?btn('c:settings','Settings','mini'):(typeof Site!=='undefined'?Site.shopButton():'')+btn('c:'+(k==='heroes'?'relics':'heroes'),k==='heroes'?'Relics':'Heroes','mini'))+'</div><div class="tabs">'+['All','Owned','Unlock','Royal'].map(f=>btn('c:filter:'+f,f,f===filter?'mini mint':'mini')).join('')+'</div><div class="showcase">'+(content||'<p>No more items here.</p>')+'</div>')
}
function pick(k,i,confirmed=false){
 let d=info(k,i)
 if(d.gate==='Royal'&&!premium())return royal()
 if(d.gate&&!d.free)return toast('Unlock at '+d.gate)
 if(!d.free&&!confirmed)return modal(d.title,(d.land?'<img class="landpic" src="'+files[i]+'.png">':'<div class="medium">'+avatar(d.hero?i:S.skin,'win',d.hero?S.hat:i)+'</div>')+'<small>Spend earned coins to unlock and equip. Your balance is '+S.coins+'.</small>'+btn('c:confirm:'+k+':'+i,'Unlock · '+d.cost+' coins','gold',S.coins<d.cost)+btn('close','Cancel'))
 if(!d.free){
 if(S.coins<d.cost||!dlg.open)return
 S.coins-=d.cost;d.owned.push(d.id)
 }
 dlg.close()
 if(d.hero)S.skin=i;else if(d.land)S.land=i;else S.hat=i
 save();scene();music.ring(2)
 if(page==='home')return rotate(0)
 let scroll=window.scrollY;roster(k,false);window.scrollTo(0,scroll)
}
let last
function royal(){
 if(!$('#royal'))last={page,k:section,f:filter,scroll:window.scrollY,focus}
 let benefits=[['Royal Campaign','60 stages in three kingdoms','x:world:10'],['Daily Eight archive','Replay past dates without a limit','x:archive'],['Eight royal heroes','From Aurex to Argosy','c:royalset:heroes'],['Five royal realms','Explore secret landscapes','c:royalset:lands'],['Treasury relics','Crowns, wings and enchanted gear','c:royalset:relics'],...(FREE?[]:[['Themed auctions','Host private challenges','x:table']]),['Player insights','Track your knowledge and streaks','c:advanced'],['Royal Court banner','Profile decoration and victory sparks','x:banners']]
 render('royal','<div id="royal"><div class="summit"><img src="diadem.png" class="mainCrown" alt=""><h1>GREED ROYAL</h1><b>✦　LIFETIME EDITION　✦</b></div><div class="offer"><strong>'+esc(premium()?'Unlocked':Trials.price())+'</strong><small>One payment · No subscription</small></div><div class="rewards">'+benefits.map(([title,detail,go],i)=>btn(premium()?go:'c:perk:'+(FREE&&i>4?i+1:i),'<img src="tile'+[6,4,10,7,5,1,3,9][FREE&&i>4?i+1:i]+'.png" alt=""><span>'+title+'<small>'+detail+'</small></span><span>'+(premium()?'›':'✓')+'</span>','benefit')).join('')+'</div><p>Ad-free play · No ranked advantage</p>'+(premium()?btn('back','Return to the game','gold'):window.RoyalPlay?btn(typeof Site!=='undefined'?'s:buy:royal':'c:purchase','Upgrade to Royal · '+esc(Trials.price()),'gold next'):(FREE?Site.wantButton():'<div class="notice">Purchases are off right now. You won’t be charged.</div>'))+'<div class="quick">'+(FREE?'':btn('c:purchase','Purchase details','flat mini'))+(window.RoyalPlay?btn('x:restore','Restore','flat mini'):'')+btn('c:policy:terms','Terms','flat mini')+btn('c:policy:privacy','Privacy','flat mini')+'</div></div>')
}
function back(){
 if(page==='shop'&&from==='settings'){settings();return true}
 if(page!=='royal')return false
 let dest=last;last=null
 if(dest?.page==='shop'){filter=dest.f;roster(dest.k,false);window.scrollTo(0,dest.scroll)}
 else if(dest?.page==='stats')stats()
 else if(dest?.page==='multi')multi()
 else if(dest?.page==='daily'&&daily)dayScreen()
 else if(dest?.page==='settings')settings()
 else {home();if(dest?.page==='home'){focus=dest.focus;rotate(0)}}
 return true
}
function settings(){
 render('settings','<h1>Settings</h1>'+(FREE?Site.saveCard():'<div class="card stack"><div class="between"><div><h3>'+esc(Vault.user||'Guest player')+'</h3><small id="sync"></small></div>'+btn('c:account',Vault.user?'Account':'Log in','mini mint')+'</div>'+btn('c:online',S.onlineNotice?'Online play · On':'Online play · Off','mini')+'</div>')+'<h2>Look & sound</h2><div class="card stack">'+btn('c:lands','<img class="thumb" src="'+files[S.land||0]+'.png" alt=""><span>Realm · '+esc(lands[S.land||0])+'</span>'+icon('next'),'realmChoice')+'<div class="grid">'+btn('c:music','Music · '+(S.musicOn?'On':'Off'),S.musicOn?'mint':'')+btn('c:effects','Effects · '+(S.sound?'On':'Off'),S.sound?'mint':'')+'</div><label for="volume" class="between">Moonwell volume <b id="volval">'+S.musicLevel+'%</b></label><input type="range" id="volume" min="0" max="100" value="'+S.musicLevel+'"><div class="grid">'+btn('c:motion',S.still?'Reduced motion':'Full motion','mini')+btn('c:type',S.letter?'Clear type':'Pixel type','mini')+'</div></div>'+(typeof Site!=='undefined'?Site.settings():'')+'<h2>About GREED</h2><div class="stack">'+btn('c:policy:terms','Terms of Service')+btn('c:policy:privacy','Privacy Policy')+(FREE?'':btn('c:purchase','Purchases & refunds'))+'<div class="grid">'+btn('info','Game info','mini')+btn('sources','Credits','mini')+'</div></div>')
 Vault.status()
 $('#volume').oninput=e=>{S.musicLevel=+e.target.value;$('#volval').textContent=S.musicLevel+'%';music.refresh()}
}
const pages={
 terms:['Terms of Service',[
 ['Local playtest · 21 December 2026','GREED is an experimental game. Use this copy for personal playtesting. Features, balance and availability may change. Players who need a parent or guardian’s permission should obtain it before playing.'],
 ['Fair play','Do not cheat, automate submissions, exploit bugs, impersonate other players or share abusive, unlawful or private material. Use only custom questions and content you have the right to share. Other players in your room can see your submissions.'],
 ['Progress and purchases','Local progress stays in this installation. Coins are earned in play and have no cash value. Cosmetics have no ranked advantage. Royal is optional and purchases are disabled in the playtest. Read Purchase details for the proposed lifetime upgrade.'],
 ['Your rights','Game art and code remain with their respective rights holders. Third-party datasets and fonts retain their licenses. See Credits. Nothing here limits mandatory consumer or data protection rights. Raise problems with the person who gave you the playtest.']]],
 privacy:['Privacy Policy',[
 ['Local playtest · 21 December 2026','Use a nickname. Your login name is a local storage identifier. Your password stays on the device. A password-derived key encrypts named profile saves, including progress, inventory, settings, local friends, history, local reports and any saved game-service access key. Guest saves are not encrypted by GREED. Anyone with access to an unlocked session may see it. No security measure is absolute.'],
 ['Online play','Choosing online play, Daily Eight or leaderboards can create a separate generated public alias and access key on the existing GREED service. It receives network requests including IP address, game identifiers, selected cosmetics, bids, answers, room content and results as needed. Other players can see shared content, alias, reactions and scores. Leaderboards are public. Do not put personal information in answers or rooms.'],
 ['Storage and controls','This installation keeps a local profile until you delete it under Settings → Account, clear app storage, or uninstall. Those actions can permanently erase progress. Logging out keeps your named save. Local deletion does not erase public results or remote records. Online retention and a public deletion channel have not been finalized. Contact the playtest organizer with your generated alias for assistance. Never send your password or access key.'],
 ['Sharing and payments','Friends, local guilds and manually copied reports stay local unless you share them. The playtest includes no advertising SDK, analytics SDK or real checkout. In a Play release, Google Play would process payment and a verification service would receive the purchase token. GREED does not ask for your card details.']]],
 purchase:['Purchases & refunds',[
 ['Royal lifetime upgrade','Proposed US price $4.99, one payment with no subscription. Royal adds three kingdoms, the Daily archive, optional private-room themes, stats and cosmetics. The base game and ranked duels stay free. Lifetime refers to this game’s supported lifetime. Online features depend on continued service.'],
 ['Before you pay',window.RoyalPlay?'Review the local price, taxes and account in Google Play before confirming. Only a verified purchase unlocks Royal. Pending payments do not grant access.':'Purchases are unavailable in this playtest. No payment will be taken. The displayed price is a preview.'],
 ['Restore and refunds','For a Play release, use the purchasing Google Play account to restore on a supported installation. Restoring Royal does not restore a deleted local save. Request a refund through Google Play or contact the seller. Eligibility depends on the transaction and applicable law. Refunded or revoked purchases may lose access. Earned coins cannot be exchanged for cash.']]]
}
function policy(k){
 if(typeof Site!=='undefined')return Site.policy(k)
 let [title,rows]=pages[k],text=rows.map(([heading,body])=>'<h3>'+heading+'</h3><p>'+body+'</p>').join('')
 if(($('#accept')||$('[data-a="allowOnline"]'))&&dlg.open){
 let section=$('#legalRead')
 if(!section){section=document.createElement('div');section.id='legalRead';($('.agree')||$('[data-a="allowOnline"]')).after(section)}
 section.innerHTML='<h2>'+title+'</h2>'+text+btn('c:collapse','Back','mini')
 section.scrollIntoView({block:'start'});return
 }
 modal(title,'<div class="policies">'+text+'</div>'+(k==='purchase'&&window.RoyalPlay&&!premium()?btn('x:buy','Continue to Google Play','gold'):'')+btn('close','Done','mint'))
}
function advanced(){
 if(!premium())return royal()
 let X=S.expansion,rank=Object.entries(X.master||{}).sort((a,b)=>b[1].n-a[1].n).slice(0,6)
 modal('Player insights','<div class="grid">'+[['Distinct answers',Object.keys(X.words).length],['Correct answers',X.hits||0],['Bot win rate',X.duels?Math.round(100*X.wins/X.duels)+'%':'—'],['Best win streak',X.bestChain]].map(([title,val])=>'<div class="item"><small>'+title+'</small><b>'+val+'</b></div>').join('')+'</div><h3>Strongest categories</h3>'+rank.map(([id,m])=>'<div class="between">'+esc(G.groups[id][0])+'<b>'+m.n+'</b></div>').join('')+btn('close','Done'))
}
function action(k,v,j){
 if(turn)return
 if(r&&k==='settings')return music.menu()
 if(r)return
 if(['lands','heroes','relics'].includes(k))return roster(k)
 switch(k){
 case 'settings':return settings()
 case 'online':if(!S.onlineNotice)return onlineNotice('');S.onlineNotice=0;save();return settings()
 case 'account':return Vault.account()
 case 'prev':return rotate(-1)
 case 'next':return rotate(1)
 case 'pick':case 'confirm':return pick(v,+j,k==='confirm')
 case 'filter':filter=v;return roster(section,false)
 case 'royalset':filter='Royal';from='home';return roster(v,false)
 case 'music':case 'effects':music.flip(k==='music'?'musicOn':'sound');return settings()
 case 'motion':case 'type':{let flag=k==='motion'?'still':'letter';S[flag]=!S[flag];save();scene();return settings()}
 case 'campaign':return premium()?Trials.route('world','10'):royal()
 case 'advanced':return advanced()
 case 'policy':return policy(v)
 case 'purchase':return policy('purchase')
 case 'collapse':$('#legalRead')?.remove();return
 case 'perk':return modal(['Royal Campaign','Daily Archive','Royal heroes','Enchanted realms','Relic treasury','Themed matches','Player insights','Profile style'][v],'<p>'+['Explore Crownreach, Opal Gardens and The Last Dawn. Win stars and face three more bosses.','Choose a past UTC day and play all eight challenges outside the competitive leaderboard.','Meet Aurex, Naja, Fable, Epoch, Gambit, Honey, Admiral and Argosy.','Visit five enchanted lands with animated skies.','Equip Royal-only relics. All effects are cosmetic.','Pick a kingdom and decide if your guests play with spelling constraints. Guests can join free.','Review your strongest categories, distinct answers, streaks and win rate.','Wear the Royal Court profile banner and celebrate wins with extra fireworks.'][v]+'</p>'+btn('close','Back to Royal','gold'))
 }
}
return {avatar,catalog,nav,homePage,roster,royal,action,back,shortcut}
})()
