'use strict'
// The front-page auction against Pip. Uses the same judge as the game.
{const $=s=>document.querySelector(s),box=$('#food'),said=$('#said'),pip=$('#pip'),LIMIT=20
let judge,loading,names=[],end=0,timer,over=false
const load=()=>loading??=Promise.all(['/judge.js','/demo-data.js'].map(src=>new Promise((ok,no)=>{let s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)}))).then(()=>{judge=createJudge({groups:[['Foods',DEMO.rows,false],['Words',DEMO.words,true]],qs:[[0,'','','']],key:s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,''),matches:()=>true})})
const talk={1:'Lucky guess.',2:'Anyone can do two.',3:'W-wait. That’s my number!',4:'You’re… ahead of me?',6:'Stop! That’s enough!',9:'Are you a chef?!',12:'I want my mum.'}
const draw=()=>{said.replaceChildren(...names.map(n=>{let li=document.createElement('li');li.textContent=n.text;if(!n.ok)li.className='no';return li}));let k=names.filter(n=>n.ok).length;$('#count').textContent=k;if(talk[k]&&names.at(-1)?.ok)pip.textContent=talk[k];$('.rival').classList.toggle('scared',k>=3&&!over);return k}
function tick(){let left=Math.max(0,end-Date.now());$('#clock').textContent=Math.ceil(left/1000)+'s';$('#bar').style.width=left/LIMIT/10+'%';if(!left)finish()}
function begin(){if(end||over)return;end=Date.now()+LIMIT*1000;timer=setInterval(tick,100)}
function finish(){
 clearInterval(timer);over=true;let k=draw(),mine=new Set(names.filter(n=>n.ok).map(n=>n.id)),missed=DEMO.ideas.filter(w=>{let z=judge.grade(0,[w])[0];return z.ok&&!mine.has(z.base)}).sort(()=>Math.random()-.5).slice(0,3)
 pip.textContent=k>3?'Best of three?':k===3?'A draw! Nobody saw that.':'Told you. Easy.'
 $('#demoHelp').textContent=(k>3?'You beat Pip, '+k+' to 3!':k===3?'Three each.':'Pip wins with 3.')+' You forgot '+missed.join(', ')+'.'
 box.disabled=true;$('#demo button').disabled=true;$('.after .go').textContent=k>3?'Take on a real rival':'Get your revenge';$('.after .go').focus({preventScroll:true})
}
box.addEventListener('focus',load);box.addEventListener('input',()=>{load();begin()})
$('#demo').addEventListener('submit',async e=>{e.preventDefault();let v=box.value.trim();box.value='';box.focus();if(!v||over)return;begin();await load();let z=judge.grade(0,[v])[0];if(z.ok&&names.some(n=>n.id===z.base)){pip.textContent='You said that already!';return}names.push({ok:z.ok,id:z.base,text:z.ok&&z.kind==='typo'?z.base:v});draw()})
}
