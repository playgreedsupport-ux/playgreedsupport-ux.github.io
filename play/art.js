const cast=[
 ['Vesper','Lantern mage',0],['Aldren','Oathbound knight',80],['Sable','Fox ranger',140],['Veyl','Moth oracle',200],['Lockjaw','Hungry mimic',300],['Mord','Hollow king',425]]
function avatar(id=0,mood='',hat=0){return Court.avatar(id,mood,hat)}
const lands=['Moonfall','Ember Keep','Moss Hollow','Sunken Temple','Amethyst Gate'],files=['citadel','blood','jade','temple0','temple5']
function scene(){
 let land=S.land||0,world=$('#world')
 document.documentElement.dataset.fx=S.still?'off':'on'
 document.documentElement.dataset.land=land
 document.documentElement.dataset.ui=S.letter?'plain':'pixel'
 world.style.backgroundImage='url('+files[land]+'.png)'
 world.innerHTML='<div class="mist"></div>'+Array.from({length:46},(_,j)=>'<i style="left:'+(j*73%100)+'%;top:'+(j*37%100)+'%;animation-delay:-'+(j*17%125)/10+'s;animation-duration:'+(6+j%8)+'s"></i>').join('')
}
function visuals(){
 modal('World settings','<p>Choose a realm · More in Settings → Realms</p><div class="realms">'+lands.slice(0,5).map((n,j)=>btn('realm:'+j,'<img alt="" src="'+files[j]+'.png"><span>'+n+'</span>','option '+((S.land||0)==j?'sel':''))).join('')+'</div>'+btn('motion','Motion · '+(S.still?'Reduced':'Full'))+btn('letter','Type · '+(S.letter?'Clear':'Pixel'))+btn('close','Done','gold'))
}
function burst(target,size=12){
 if(S.still||!target)return
 let rect=target.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2
 for(let j=0;j<size;j++){
 let p=document.createElement('i'),angle=j*2*Math.PI/size,rad=(20+Math.random()*55)*(size>14?2:1)
 p.className='dust';p.style.cssText='left:'+x+'px;top:'+y+'px;background:'+['#ffe897','#ffeccc','#78f4e1','#fb9449'][j%4]
 document.body.append(p)
 let v=p.animate([{opacity:1},{transform:'translate('+Math.cos(angle)*rad+'px,'+(Math.sin(angle)*rad-26)+'px) rotate(140deg)',opacity:0}],{duration:430+Math.random()*340,easing:'ease-out'})
 v.onfinish=()=>p.remove()
 }}
function flourish(count){
 let el=$('#points'),bar=$('#reward'),score=G.pts(count)
 if(!el)return
 let start=performance.now(),last=0
 function step(t){
 if(!el.isConnected)return
 let a=S.still?1:Math.min(1,(t-start)/770),num=Math.round(score*(1-(1-a)**2))
 el.textContent=num+' pts';bar.style.width=num+'%'
 
 if(a<1)requestAnimationFrame(step);else if(score>=30)burst(el,score>=85?30:14)
 }requestAnimationFrame(step)
}
function flash(){
 if(!turn)return
 let n=turn.a.length,item=$('#chips').lastElementChild
 if(!n)return
 if(!S.still)item?.animate([{transform:'translateY(8px) scale(.88)',opacity:.5},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:180})
 sound([390,440,494,587,659][(n-1)%5],.095)
 if(n%5===0){$('#count').classList.remove('ping');void $('#count').offsetWidth;$('#count').classList.add('ping')}
}
function qHtml(q){
 let line=G.promptFor(q),parts=line.split(' Only names ')
 return '<h1 class="question">'+esc(parts[0])+'</h1>'+(parts.length>1?'<b class="rule">Only names '+esc(parts[1])+'</b>':'')
}
function renderQuiz(q,k){
 let head=k==='daily'?'Daily '+(daily.scores.length+1)+' / 8':k==='auction'?'Bid · '+r.bid+' needed':'Practice'
 render('write','<div class="between roundhead"><div class="row"><div class="tiny">'+self()+'</div><div><b>'+head+'</b><small>'+(k==='daily'?total(daily.scores)+' points':k==='auction'?'Beat the clock':'25 correct for full points')+'</small></div></div><div class="num yellow" id="time">60s</div></div><div class="track"><i id="meter"></i></div><div class="card stack quiz"><div class="journey">'+climb.badge()+'</div>'+qHtml(q)+'<div class="row"><input id="entry" placeholder="Type an answer…" maxlength="55" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" enterkeyhint="enter" aria-label="Answer">'+btn('add','Add ↵','gold')+'</div><div class="between"><b id="count"></b><div class="row verdict"><span class="runes">'+('<i></i>'.repeat(5))+'</span><b id="live" aria-live="polite"></b></div><button data-a="remove" id="remove" class="mini bad" style="display:none">Delete selected</button></div><div class="chips" id="chips"></div><div class="between submitrow"><small>Enter saves · Tap to edit.<br>'+(k==='auction'?'Submit before time runs out.':'Auto-submit at the bell.')+'</small>'+btn('finish','Finished ✓','mint')+'</div></div>')
 if(!S.still)root.querySelector('.question')?.animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:190})
 sound(523,.12)
}
function tally(t,count,award,expired,rows,step){
 let best=count>(S.recordCount||0)
 if(best){S.recordCount=count;save()}
 let label=expired?'Time expired':count>=25?'♛ Gilded Ascension':best?'New personal best':count>=15?'Excellent':count>=5?'Well played':'Round complete'
 render('review','<div class="card stack result"><div class="between"><div class="grow"><div class="label">'+label+'</div><div class="num yellow" id="points">0 pts</div><h3>'+count+' correct · +'+award+' coins</h3></div><div class="medium">'+self(count>=5?'win':'')+'</div></div><div class="track"><i id="reward"></i></div>'+climb.result(step)+btn(mode==='daily'?'nextday':'retry',(mode==='daily'&&daily.scores.length===8?'Final results':'Next question')+icon('next'),'gold next')+'<div class="between"><b>'+esc(G.title(t.q))+'</b>'+btn('share','Share','mini')+'</div>'+(expired?'<p>No entry submitted before the bell.</p>':review(rows))+'</div>')
 flourish(count);coronation(count)
}
const icons={hammer:'M14 4l6 6m-10-2 6 6M5 19l8-8M2 21h8M12 2l10 10-4 4L8 6z',clock:'M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 8v5l4 2M10 1h4',cup:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2v2a5 5 0 0 0 5 5m11-7h4v2a5 5 0 0 1-5 5m-5 3v6m-5 0h10',people:'M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M17 4q6 3 0 6m1 4q4 0 4 6',back:'M20 12H4m7-7-7 7 7 7',next:'M5 12h14m-7-7 7 7-7 7',play:'M6 3v18l14-9z',shop:'M3 8h18l-1 13H4L3 8zM8 10V7a4 4 0 0 1 8 0v3',music:'M9 17V5l11-2v12M9 17a3 3 0 1 1-3-3h3m11 1a3 3 0 1 1-3-3h3',star:'M12 2l3 7 7 .5-5 5 1 7-6-3-6 3 1-7-5-5L9 9z',edit:'M15 5l4 4m-16 12 5-1L22 6 18 2 4 16z',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',book:'M4 4h6l2 2 2-2h6v16h-6l-2 2-2-2H4zM12 6v16'}
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'
