// Moonwell • original music and harmonic cues for GREED
const music=(()=>{
 let bus,src,loading=false,ctx,duckUntil=0
 const volume=()=>S.musicOn&&!document.hidden?S.musicLevel*.006:0
 function adjust(){
 if(!bus)return
 let t=ctx.currentTime,v=volume()
 bus.gain.cancelScheduledValues(t)
 bus.gain.setTargetAtTime(t<duckUntil?v*.38:v,t,.12)
 if(t<duckUntil)bus.gain.setTargetAtTime(v,duckUntil,.42)
 }
 async function start(){
 try{
 if(!S.musicOn&&!S.sound)return
 ac??=new (window.AudioContext||window.webkitAudioContext)()
 ctx=ac
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 if(!S.musicOn||loading||src)return
 loading=true
 let res=await fetch('moonwell.mp3')
 if(!res.ok)throw Error('Audio unavailable')
 let track=await ctx.decodeAudioData(await res.arrayBuffer())
 bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)
 src=ctx.createBufferSource();src.buffer=track;src.loop=true;src.connect(bus);src.start()
 adjust()
 }catch(e){src=null;console.warn('Moonwell unavailable',e.message)}finally{loading=false}
 }
 function tone(midi,at,len,amp){
 let o=ctx.createOscillator(),v=ctx.createGain(),time=ctx.currentTime+at
 o.frequency.value=440*2**((midi-69)/12)
 v.gain.setValueAtTime(0,time);v.gain.linearRampToValueAtTime(amp,time+.018)
 v.gain.exponentialRampToValueAtTime(.0001,time+len)
 o.connect(v);v.connect(ctx.destination);o.start(time);o.stop(time+len+.025)
 }
 function ring(tier){
 if(!S.sound||!ctx||document.hidden)return
 let line=[[62],[74,81],[69,74,77],[65,69,74,81],[62,69,74,77,81,86],[50,57,62,65,69,74,77,81,86]][tier]
 if(tier>1){duckUntil=ctx.currentTime+.25+tier*.16;adjust()}
 line.forEach((note,j)=>{
 let at=j*(tier===5?.102:.116)
 tone(note,at,.45+tier*.135,.049+tier*.007)
 tone(note+12,at,.35,.013)
 if(tier>=3)tone(note,at+.32,.8,.017)
 })
 if(tier===5)[50,57,65,74,81,86].forEach((n,i)=>tone(n,.97+i*.021,2.2,.054))
 }
 function update(){
 let b=$('[data-a="sound"]');if(b)b.style.opacity=S.musicOn||S.sound?1:.45
 adjust();save()
 }
 function menu(){
 modal('Sound', '<div class="trackname"><b>Moonwell</b><small>Original score • 1:36</small></div>'+
 btn('music','Music · '+(S.musicOn?'On':'Off'),S.musicOn?'mint':'')+
 '<label for="volume" class="between">Music volume <b id="volval">'+S.musicLevel+'%</b></label><input id="volume" type="range" min="0" max="100" value="'+S.musicLevel+'">'+
 btn('effects','Sound effects · '+(S.sound?'On':'Off'))+btn('close','Done','gold'))
 $('#volume').oninput=e=>{S.musicLevel=+e.target.value;$('#volval').textContent=S.musicLevel+'%';update()}
 }
 function toggle(key){S[key]=!S[key];start();update();menu();if(key==='sound'&&S.sound)ring(1)}
 for(let ev of ['pointerdown','keydown','touchend','click'])document.addEventListener(ev,()=>{if(!src||ctx?.state!=='running')start()},{capture:true,passive:true})
 document.addEventListener('visibilitychange',()=>{adjust();if(document.hidden)ctx?.suspend().catch(()=>{});else if(ctx)start()})
 function flip(key){S[key]=!S[key];start();update();if(key==='sound'&&S.sound)ring(1)}
 return {ring,menu,toggle,flip,refresh:update}
})()
const climb=(()=>{
 const halls=['Lantern Gate','Whispering Pines','Aster Bridge','Sunken Shrine','Glasswater Falls','Wyrmwood Pass','The Silent Forge','Moonwell','Ember Vault','Crownspire','Hollow Keep','Mirror Lake','Starfall Abbey','Thornwatch','Gilded Hollow','The Last Treasury']
 const regions=['','Silver','Frost','Ivory','Crimson','Midnight','Obsidian','Verdant','Dawn','Dusk','Astral','Royal']
 function title(n){
 let arc=Math.floor((n-1)/halls.length),base=halls[(n-1)%halls.length]
 if(!arc)return base
 return regions[1+(arc-1)%(regions.length-1)]+' '+base.replace(/^The /,'')+(arc>=regions.length?' · '+(1+Math.floor((arc-1)/(regions.length-1))):'')
 }
 function advance(track,count){
 const points=G.pts(count),bank=track.light+points,gain=1+Math.floor(bank/100)
 track.light=bank%100;track.level+=gain
 if(points===100)track.crowns++
 return {gain,points,level:track.level,light:track.light,perfect:points===100}
 }
 function earn(count,tag){
 if(tag&&S.ascents.includes(tag))return null
 if(tag)S.ascents=[tag,...S.ascents.slice(0,99)]
 let step=advance(S,count);save();return step
 }
 function badge(){return '<span class="lv">LV '+S.level+'</span><span>'+title(S.level)+'</span>'}
 function result(z){
 if(!z)return ''
 return '<div class="rise"><div class="between"><b>'+badge()+'</b><small class="good">'+(z.gain===2?'Double ascent!':'+1 level')+'</small></div><div class="light"><i style="width:'+S.light+'%"></i></div><small>'+S.light+' / 100 points toward a bonus level</small></div>'
 }
 function path(){
 modal('The ascent','<div class="stack path">'+Array.from({length:5},(_,i)=>'<div class="between item '+(!i?'active':'')+'"><b>'+ (i?'◇':'◆')+'　'+title(S.level+i)+'</b><small>Lv '+(S.level+i)+'</small></div>').join('')+'</div><p>Discover a new correct answer or score in Daily Eight or Auction to advance one level. Every 100 points adds a bonus level. Your leftover points carry over.</p><p>In Auction, answering earns ascent points separately from the bid payout.</p><div class="item"><b class="yellow">Gilded Ascension × '+S.crowns+'</b><small>25 correct in one question earns 100 points and a crown.</small></div>'+btn('close','Continue','gold'))
 }
 return {advance,title,earn,badge,result,path}
})()
function answerRow(raw){turn.memo??=new Map;if(!turn.memo.has(raw))turn.memo.set(raw,G.grade(turn.q,[raw])[0]||{});return turn.memo.get(raw)}
function liveCheck(){
 let t=turn,seen=new Set
 if(!t||!$('#live'))return
 for(let raw of t.a){
 let row=answerRow(raw);if(row.ok)seen.add(G.key(row.base))
 }
 let count=seen.size,tier=Math.min(5,Math.floor(count/5))
 $('#live').textContent=count>=25?'♛ '+count+' correct':count+' correct'
 $('#live').classList.toggle('yellow',tier===5)
 for(let [i,d] of document.querySelectorAll('.runes i').entries())d.classList.toggle('lit',i<tier)
 if(tier>(t.high||0)){
 t.high=tier
 music.ring(tier);burst($('#live'),tier*5+4)
 $('#live').animate?.([{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:S.still?0:240})
 if(tier===5)toast('Gilded Ascension! Press Finished to claim it.')
 }
}
function coronation(n){
 let target=$('#points')||$('.screen-room h2')
 if(!target)return
 let tier=Math.min(5,Math.floor(n/5))
 if(n>=25){
 target.closest('.card')?.classList.add('gilded')
 for(let wait of [70,440,900])setTimeout(()=>{if(target.isConnected)burst(target,26)},wait)
 }
 music.ring(tier)
}


