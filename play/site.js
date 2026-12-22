'use strict'
// Packs a save into text and back. Used by backups and when the game moves to a new address.
const SaveCode=(()=>{
const out=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
const back=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
const through=async(bytes,stream)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())
async function pack(json){
 let o=JSON.parse(json);for(let k of ['user','room','draft','agreements'])delete o[k]
 let b=new TextEncoder().encode(JSON.stringify(o))
 return typeof CompressionStream==='function'?'GREEDZ'+out(await through(b,new CompressionStream('gzip'))):'GREEDP'+out(b)
}
// A code can come from anyone, so nothing in it may turn into page code.
function clean(v,depth=0){
 if(depth>8)return null
 if(typeof v==='string')return v.slice(0,400).replace(/[<>"`]/g,'')
 if(typeof v==='number')return Number.isFinite(v)?v:0
 if(typeof v==='boolean'||v===null)return v
 if(Array.isArray(v))return v.slice(0,5000).map(x=>clean(x,depth+1))
 if(typeof v==='object'){let o={};for(let k of Object.keys(v).slice(0,60000))if(!['__proto__','constructor','prototype'].includes(k))o[k.slice(0,120).replace(/[<>"`]/g,'')]=clean(v[k],depth+1);return o}
 return null
}
const numbers=['level','light','crowns','coins','skin','hat','land','wins','plays','best','streak','title','days','musicLevel','lastDay','recordCount'],lists=['owned','hats','history','ascents']
async function unpack(text){
 let m=/GREED([ZP])([\w-]{20,3000000})/.exec(text||'');if(!m)throw Error('That is not a GREED backup.')
 let o
 try{let b=back(m[2]);if(m[1]==='Z')b=await through(b,new DecompressionStream('gzip'));if(b.length>8e6)throw 0;o=clean(JSON.parse(new TextDecoder().decode(b)))}catch{throw Error('This backup is damaged or incomplete. Copy all of it.')}
 if(!o||typeof o!=='object'||Array.isArray(o)||!Array.isArray(o.owned))throw Error('This backup has no progress in it.')
 for(let k of numbers)if(k in o){o[k]=Math.floor(Number(o[k]));if(!(o[k]>=0&&o[k]<1e9))delete o[k]}
 for(let k of lists)if(k in o&&!Array.isArray(o[k]))delete o[k]
 if(o.skin>51)o.skin=0;if(o.hat>133)o.hat=0;if(o.land>28)o.land=0
 for(let k of ['expansion','fun','rivals','opts'])if(k in o&&(!o[k]||typeof o[k]!=='object'||Array.isArray(o[k])))delete o[k]
 return o
}
return {pack,unpack}
})()
'use strict'
// Optional visitor count without cookies. Silent unless a counter is set, and when the visitor says no.
const Count=(()=>{const code='',off=()=>!code||localStorage.greedCount==='no'||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||!/^https:/.test(location.protocol)
const send=(p,event)=>{if(off())return;new Image().src='https://'+code+'.goatcounter.com/count?p='+encodeURIComponent(p)+(event?'&e=true':'')+'&rnd='+Math.random().toString(36).slice(2)}
send(location.pathname);return {on:!!code,event:n=>send(n,true),off}})()
'use strict'
// The free website: no shop, no ads, no online play. Progress lives in the browser and can be backed up or moved.
const Site=(()=>{
const OLD='',b=(k,t,c='')=>btn('s:'+k,t,c),fun=()=>S.fun??={}
const about=o=>'Level '+(o.level||1)+', '+(o.coins||0)+' coins, '+(o.owned?.length||1)+' hero'+(o.owned?.length===1?'':'es')
const started=()=>S.plays>0||S.level>1||S.expansion?.duels>0
let waitingSave=null
function use(o,moved){
 for(let k of Object.keys(S))delete S[k]
 Object.assign(S,o);fun().movedIn=!!(moved||fun().movedIn)
 localStorage.setItem('greed6',JSON.stringify(S));location.replace(location.pathname)
}
function offer(o,moved){
 waitingSave={o,moved}
 modal(moved?'Welcome to the new address':'Load this backup?','<p>'+(moved?'Your progress from the old address is here.':'This replaces the progress in this browser.')+'</p><div class="item"><small>'+(moved?'From the old address':'In the backup')+'</small><b class="yellow">'+esc(about(o))+'</b></div>'+(started()?'<div class="item"><small>In this browser now</small><b>'+esc(about(S))+'</b></div>':'')+b('use',moved?'Bring my progress':'Load the backup','gold big')+btn('close','Keep what’s here'))
}
// Arriving from the old address with progress in the link.
async function arrive(){
 let m=/^#move=(GREED[ZP][\w-]+)$/.exec(location.hash);if(!m)return
 history.replaceState(null,'',location.pathname+location.search)
 if(fun().movedIn)return
 try{let o=await SaveCode.unpack(m[1]),known=OLD&&document.referrer&&new URL(document.referrer).origin===OLD;if(known&&!started())return use(o,true);offer(o,true)}catch(e){toast(e.message)}
}
async function backup(){
 let code=await SaveCode.pack(JSON.stringify(S));fun().backup=Date.now();save()
 modal('Back up my progress','<p>'+esc(about(S))+'</p><p>Keep this file somewhere safe. It brings your progress back if your browser is cleared, or on another device.</p>'+b('file','Save as a file','gold big')+b('copy','Copy as text','mint')+btn('close','Done','mini'));backup.code=code
}
function file(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([backup.code],{type:'text/plain'}));a.download='greed-backup-level-'+S.level+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function load(){modal('Load a backup','<label>Backup file<input type="file" id="bfile" accept=".txt,text/plain"></label><label>Or paste the text<textarea id="btext" rows="4" spellcheck="false"></textarea></label>'+b('read','Continue','gold big')+btn('close','Cancel','mini'))}
async function read(){try{let f=$('#bfile').files[0],o=await SaveCode.unpack(f?await f.text():$('#btext').value);dlg.close();offer(o,false)}catch(e){toast(e.message)}}
const saveCard=()=>'<div class="card stack"><h3>Your progress</h3><small>Kept in this browser only. Some browsers delete it if you don’t play for a week or two, so save a backup.</small><div class="grid">'+b('backup','Back it up','mini mint')+b('load','Load a backup','mini')+'</div></div>'
const settings=()=>'<h2>Help & privacy</h2><div class="stack"><div class="grid"><a class="plainbtn" href="/contact/" target="_blank" rel="noopener">Contact</a>'+(Count.on?b('count',localStorage.greedCount==='no'?'Visitor count · Off':'Visitor count · On','mini'):'')+'</div></div>'
const wantButton=()=>fun().want?'<div class="notice">Thank you! You said you’d buy Royal. It isn’t for sale yet.</div>':b('want','I’d buy this','gold next')+'<small>Nothing is for sale. This only tells us whether to make it.</small>'
function want(){fun().want=Date.now();save();Count.event('would-buy-royal');Court.royal();modal('Thank you!','<p>Royal isn’t for sale, and nothing was charged. Do you know the person who made GREED? Send them this.</p>'+b('tell','Copy a message','mint')+btn('close','Done','gold'))}
function start(){
 let d=Math.floor(Date.now()/86400000),f=fun();if(f.lastSeen!==d){f.lastSeen=d;f.daysPlayed=(f.daysPlayed||0)+1;save();if([2,3,7,14,30].includes(f.daysPlayed))Count.event('played-on-'+f.daysPlayed+'-days')}
 navigator.storage?.persist?.().catch(()=>{});arrive()
 if(S.level>=10&&Date.now()-(f.backup||0)>14*86400000&&Date.now()-(f.nudge||0)>7*86400000){f.nudge=Date.now();save();setTimeout(()=>toast('Level '+S.level+'! Back up your progress in Settings.'),2500)}
}
function action(k){
 switch(k){
 case 'use':dlg.close();return waitingSave&&use(waitingSave.o,waitingSave.moved)
 case 'backup':return backup()
 case 'copy':return copy(backup.code)
 case 'file':return file()
 case 'load':return load()
 case 'read':return read()
 case 'want':return want()
 case 'tell':dlg.close();return copy('I’d buy GREED Royal! I’ve played on '+(S.fun.daysPlayed||1)+' day'+(S.fun.daysPlayed===1?'':'s')+' and I’m level '+S.level+'.')
 case 'count':localStorage.greedCount=localStorage.greedCount==='no'?'yes':'no';return Court.action('settings')
 }
}
return {free:true,url:location.origin,start,action,settings,saveCard,wantButton,policy:k=>window.open(k==='terms'?'/rules/':'/privacy/','_blank','noopener'),reportButton:()=>'',due:()=>false,between:async()=>{},shopButton:()=>''}
})()
