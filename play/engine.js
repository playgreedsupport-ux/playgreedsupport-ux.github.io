const Logic=(()=>{
function ai(q,i,rng=Math.random){
 const words=G.groups[G.qs[q][0]][1],capacity=Math.min(25,Math.max(1,Math.round([4,8,12,16,21][i]+rng()*6-3-(words.length<90?2:0))))
 const answers=G.pick(Math.floor(rng()*1e9),words,capacity).map(w=>w.split('|')[0])
 return {answers,ceiling:Math.max(1,Math.min(25,answers.length+Math.floor(rng()*[8,6,5,4,3][i])-[3,2,2,2,2][i])),delay:700+rng()*1100}
}
function points(a,b,caller,bid,count){
 if(count>=bid){if(caller)a+=50+5*bid;else b+=50+5*bid}
 else if(caller)b+=50;else a+=50
 return [a,b]
}
function sprint(d,row,clock){
 if(clock>=d.until)return
 if(!row?.ok||d.seen.has(G.key(row.base))){d.combo=0;return false}
 d.seen.add(G.key(row.base));d.combo++;d.until+=2000;d.score+=10*Math.min(5,1+Math.floor((d.combo-1)/3));return true
}
return {ai,points,sprint}
})()
