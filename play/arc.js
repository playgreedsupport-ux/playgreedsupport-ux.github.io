const Arc=(()=>{
const base=i=>G.qs.findIndex(q=>q[0]===i&&!q[1]),cars=G.groups.findIndex(g=>g[0].startsWith('Car brands'))
const pool=[151,cars,2,150,1,11,0,10,152,153,154,157,160,161,162,163,165,168,169,170,175,177,179,180,181,187,195,198,199,201,202,204,205,208,209].map(base)
const choose=(seed,i)=>G.pick((seed+Math.floor(i/pool.length)*8311)>>>0,pool,pool.length)[i%pool.length]
// Floors 1-6 draw from topics everybody knows, in a new order each run.
const easy=[151,162,179,160,0,165,181,170,163,161,195,175].map(base)
function floor(seed,f,swap=0){
 const q=f<=6&&!swap?G.pick((seed^0x5bd1)>>>0,easy,6)[f-1]:choose(seed,f+5+swap*7)
 const goal=[0,3,5,7,9,11,13][f]||Math.min(25,13+Math.floor((f-5)/2))
 return {q,goal,seconds:Math.max(45,75-Math.floor(f/2)),pot:[0,10,25,50,90,150,240][f]||240+70*(f-6)+200*Math.floor(f/10)}
}
function clearFloor(s,count){
 const t=s.tower;if(!t?.active)return
 const f=t.f+1,level=floor(t.seed,f,t.swap)
 if(count<level.goal){s.tower=null;return false}
 t.active=false;t.swap=0;t.f=f;t.pot=level.pot;s.high=Math.max(s.high,f);return true
}
function claim(s){let t=s.tower;if(!t||t.active||!t.f)return 0;s.tower=null;return t.pot}
return {base,cars,pool,choose,floor,clearFloor,claim}
})()
