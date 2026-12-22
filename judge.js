// Decides whether a typed answer counts. Rules, in order:
// exact name -> other name -> plural / spelling / word order -> extra words ("grilled chicken") -> typo or sounds-alike.
const createJudge=({groups,qs,key,matches})=>{
const irregular={__proto__:null,feet:'foot',teeth:'tooth',mice:'mouse',lice:'louse',geese:'goose',children:'child',men:'man',women:'woman',people:'person',wolves:'wolf',knives:'knife',wives:'wife',leaves:'leaf',shelves:'shelf',loaves:'loaf',halves:'half',calves:'calf',scarves:'scarf',hooves:'hoof',thieves:'thief',elves:'elf',oxen:'ox',cacti:'cactus',fungi:'fungus',octopi:'octopus',hippopotami:'hippopotamus',dice:'die'}
const synonym={__proto__:null,aubergine:'eggplant',courgette:'zucchini',capsicum:'bellpepper',donut:'doughnut',rhino:'rhinoceros',hippo:'hippopotamus',ukelele:'ukulele',couch:'sofa',aeroplane:'airplane',plane:'airplane',motorbike:'motorcycle',lorry:'truck',trousers:'pants',pyjamas:'pajamas',jumper:'sweater',maize:'corn',prawn:'shrimp',autumn:'fall',bicycle:'bike',bike:'bicycle',tv:'television',fridge:'refrigerator',chimp:'chimpanzee',croc:'crocodile',gator:'alligator',chiwawa:'chihuahua',neckless:'necklace',draws:'drawer',nisan:'nissan',smoothy:'smoothie',champaign:'champagne',vulcher:'vulture'}
const filler=new Set('the a an of and my some any or our your de la le el n'.split(' '))
const before=new Set('red green blue black white yellow orange pink purple brown grey gray golden dark light bright big small little large giant huge tiny baby old new young wild common fresh raw cooked fried grilled baked roast roasted boiled steamed smoked frozen dried hot cold iced warm sweet sour spicy crispy homemade plain organic canned mashed chopped sliced plate slice cup glass bottle can bowl piece pack bag pair professional pro electric wooden metal plastic leather cotton woolen silk vintage modern american african asian european indian arctic siberian italian french greek turkish chinese japanese mexican spanish german english british male female republic kingdom city town state country island islands mount saint team playing play going'.split(' '))
const after=new Set('fish bird dog cat tree flower plant plants fruit vegetable berry animal insect bug city town country island islands state province language color colour cheese drink juice food dish sauce meat instrument tool car brand sport game player worker person man woman lady guy driver machine device club fc breed shark whale snake bear monkey beetle nut seed seeds wood fabric cloth material metal stone gem gemstone mineral bone muscle shoes shoe hat shirt pants jacket building house'.split(' '))
const heads=new Set('saint santa san santo sao new north south east west los las port fort great upper lower villa ville city nova novo novi stara novy general grand little mount bandar puerto presidente jose maria monte castel castle bad'.split(' '))
const cache={}
const vowel=c=>'aeiouy'.includes(c)
const near=(()=>{
 let m={},rows=['qwertyuiop','asdfghjkl','zxcvbnm']
 let link=(a,b,v)=>{if(a&&b&&a!==b&&!(m[a+b]<=v))m[a+b]=m[b+a]=v}
 rows.forEach((r,y)=>[...r].forEach((c,i)=>{link(c,r[i+1],.65);for(let j of [i-1,i])link(c,rows[y+1]?.[j],.7)}))
 for(let p of 'ck cs sz fv gj qk vw uw bp dt mn iy xz'.split(' '))link(p[0],p[1],.5)
 return m
})()
const swap=(a,b)=>a===b?0:vowel(a)&&vowel(b)?.55:near[a+b]??1
const gap=(s,i)=>s[i]===s[i-1]||s[i]===s[i+1]?.35:s[i]==='h'||(s[i]==='e'&&i===s.length-1)?.5:vowel(s[i])?.75:.9
// Weighted edit distance: slips people really make cost less than random changes.
function cost(x,y,max=9){
 let m=x.length,n=y.length
 if(Math.abs(m-n)>4)return 9
 let a,b=[0],c
 for(let j=1;j<=n;j++)b[j]=b[j-1]+gap(y,j-1)
 for(let i=1;i<=m;i++){
 c=[b[0]+gap(x,i-1)];let low=c[0]
 for(let j=1;j<=n;j++){
 let d=Math.min(b[j]+gap(x,i-1),c[j-1]+gap(y,j-1),b[j-1]+swap(x[i-1],y[j-1]))
 if(i>1&&j>1&&x[i-1]===y[j-2]&&x[i-2]===y[j-1])d=Math.min(d,a[j-2]+.55)
 c[j]=d;if(d<low)low=d
 }
 if(low>max)return 9
 a=b;b=c
 }
 return b[n]
}
const sounds=s=>s.replace(/^(kn|gn|pn)/,'n').replace(/^wr/,'r').replace(/^x/,'z').replace(/ph/g,'f').replace(/sch/g,'sk').replace(/tch/g,'ch').replace(/ck/g,'k').replace(/c(?=[eiy])/g,'s').replace(/ch/g,'C').replace(/[cq]/g,'k').replace(/kw|ku(?=[aeio])/g,'kw').replace(/x/g,'ks').replace(/z/g,'s').replace(/dg|j/g,'g').replace(/gh/g,'g').replace(/th/g,'t').replace(/wh/g,'w').replace(/(.)\1+/g,'$1').replace(/e$/,'').replace(/ea|ee|ie|ei|ey|y/g,'i').replace(/oo|ou|ew|ue/g,'u').replace(/ai|ay|ae/g,'e').replace(/au|aw|oa|ow/g,'o')
const bones=s=>{s=sounds(s);return s[0]+s.slice(1).replace(/[aeiouhw]/g,'')}
const limit=n=>n<4?0:n===4?.6:n===5?1:n<8?1.5:n<10?2:n<13?2.4:2.7
const single=w=>irregular[w]||(w.length>4&&/ies$/.test(w)?w.slice(0,-3)+'y':/(ch|sh|ss|x|zz|o)es$/.test(w)?w.slice(0,-2):w.length>3&&/[^sui]s$/.test(w)?w.slice(0,-1):w)
const spell=w=>w.replace(/our/g,'or').replace(/is(e|ed|er|ing|ation)$/,'iz$1').replace(/tre$/,'ter').replace(/[ao]e(?=[a-z]{2})/g,'e').replace(/grey/g,'gray').replace(/tyre/g,'tire').replace(/ll/g,'l').replace(/ogue$/,'og')
const plain=s=>s.normalize('NFKC').toLowerCase().replace(/&/g,' and ').replace(/['’`´]/g,'').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/ø/g,'o').replace(/ł/g,'l').replace(/đ/g,'d').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
function words(s){
 let all=plain(s).split(' ').map((w,i,a)=>w==='st'&&a.length>1?'saint':w==='mt'&&a.length>1?'mount':w),kept=all.filter(w=>!filler.has(w))
 return (kept.length?kept:all).map(w=>spell(single(w)))
}
const soft=w=>w.join(''),mixed=w=>[...w].sort().join('~')
const bits=s=>{let b=0;for(let c of s)b|=1<<(c.charCodeAt(0)-97&31);return b}
const pop=v=>{let n=0;while(v){v&=v-1;n++}return n}
let known
function index(gi,rows,dict,town){
 if(gi!=null&&cache[gi])return cache[gi]
 let exact=new Map,loose=new Map,order=new Map,head=new Map,choices=[],ears=new Map,frame=new Map
 let put=(map,k,b)=>{if(k&&!map.has(k))map.set(k,b)}
 if(dict){for(let s of rows){let b=s.split('|')[0];exact.set(key(b),b)}
 return cache[gi]={exact,loose,order,head,choices,ears,frame,dict}}
 let list=rows.map(s=>s.split('|'))
 for(let [base] of list)exact.set(key(base),base)
 for(let [base,...names] of list)for(let a of [base,...names]){
 let w=key(a);if(!w)continue
 put(exact,w,base)
 let t=words(a);put(loose,soft(t),base);if(t.length>1)put(order,mixed(t),base)
 if(w.length>=4&&!/\d/.test(w)){choices.push([w,base,bits(w)]);if(w.length>=5){put(ears,sounds(w),base);let f=bones(w);if(f.length>=4)put(frame,f,[w,base])}}
 if(a===base||town){
 let parts=plain(a).split(' ')
 if(parts.length>1)for(let h of [parts[0],...(parts.length>2?[parts.slice(0,2).join('')]:[])])if(h.length>=5&&!heads.has(h)&&h!==w){
 if(!head.has(h))head.set(h,base);else if(head.get(h)!==base&&!town)head.set(h,null)}
 }}
 let made={exact,loose,order,head,choices,ears,frame,town}
 if(gi!=null)cache[gi]=made
 return made
}
function direct(ix,s,x){
 let b=ix.exact.get(x);if(b)return [b,key(b)===x?'exact':'alias']
 let alt=synonym[x]||synonym[single(x)];if(alt&&ix.exact.has(alt))return [ix.exact.get(alt),'alias']
 let w=words(s),t=soft(w)
 if(!t)return
 b=ix.loose.get(t)||ix.exact.get(t);if(b)return [b,'plural']
 if(w.length>1){b=ix.order.get(mixed(w));if(b)return [b,'alias']}
}
function trimmed(ix,s){
 let t=plain(s).split(' ');if(t.length<2)return
 let tries=[]
 let a=[...t];while(a.length>1&&(before.has(a[0])||filler.has(a[0]))){a=a.slice(1);tries.push(a)}
 let b=[...t];while(b.length>1&&after.has(b.at(-1))){b=b.slice(0,-1);tries.push(b)}
 for(let p of tries){let v=p.join(' ');if(v.length<3)continue;let hit=direct(ix,v,key(v));if(hit)return [hit[0],'alias']}
}
function typo(ix,x,used,real){
 // `real`: x is itself an English word, so only a near-identical spelling counts (Columbia, Brasil)
 if(real&&x.length<6)return
 if(x.length<4||x.length>42||/\d{3}/.test(x))return
 let best=9,win,L=x.length,mask=bits(x)
 let max=real?.7:limit(L)
 for(let [w,base,b] of ix.choices){
 if(Math.abs(w.length-L)>3||pop(mask^b)>5)continue
 let cap=Math.min(max+.01,limit(Math.max(w.length,L)))
 let c=cost(x,w,cap)
 if(x[0]!==w[0])c+=near[x[0]+w[0]]?.2:.45
 if(c>cap)continue
 if(used.has(key(base)))c+=.3
 if(c<best){best=c;win=base}
 }
 if(win||real)return win
 if(L>=5){let b=ix.ears.get(sounds(x));if(b)return b}
 if(L>=6){let f=ix.frame.get(bones(x));if(f&&cost(x,f[0])<=Math.max(2,L*.28))return f[1]}
}
function dictionary(ix,raw,x){
 let b=ix.exact.get(x);if(b)return [b,'exact']
 let forms=[single(x)]
 if(/ing$/.test(x)&&x.length>5){let r=x.slice(0,-3);forms.push(r,r+'e');if(r.at(-1)===r.at(-2))forms.push(r.slice(0,-1))}
 if(/ed$/.test(x)&&x.length>4){let r=x.slice(0,-2);forms.push(r,r+'e');if(r.at(-1)===r.at(-2))forms.push(r.slice(0,-1));if(r.at(-1)==='i')forms.push(r.slice(0,-1)+'y')}
 for(let e of ['er','est'])if(x.endsWith(e)&&x.length>e.length+2){let r=x.slice(0,-e.length);forms.push(r,r+'e');if(r.at(-1)===r.at(-2))forms.push(r.slice(0,-1));if(r.at(-1)==='i')forms.push(r.slice(0,-1)+'y')}
 for(let f of forms)if(ix.exact.has(f))return [ix.exact.get(f),'plural']
 if(known.has(x)||x.length<5||x.length>18||/\d/.test(x))return
 let best=9,win,take=w=>{if(ix.exact.has(w)){let c=cost(x,w)+(w[0]===x[0]?0:.45);if(c<best){best=c;win=w}}}
 for(let i=0;i<=x.length;i++){let l=x.slice(0,i),r=x.slice(i);take(l+r.slice(1));if(r.length>1)take(l+r[1]+r[0]+r.slice(2));for(let c of 'abcdefghijklmnopqrstuvwxyz'){take(l+c+r);take(l+c+r.slice(1))}}
 if(win&&best<=limit(x.length)*.8+.2)return [ix.exact.get(win),'typo']
}
const judge={allowed:null}
function grade(q,answers){
 if(!answers.length)return []
 if(!known){known=new Set
 for(let [label,items,dict] of groups)if((dict&&label!=='Wordsmith')||/^(Countries or territories$|Capital cities|US states)/.test(label))for(let s of items)known.add(key(s.split('|')[0]))}
 let own=typeof q==='object',gi=own?q.group:qs[q][0],[name,rows,dict]=own?[q.title,q.words,false]:groups[gi]
 let ix=index(own?null:gi,rows,dict,/^(Cities in|Million)/.test(name)),used=new Set
 return answers.map(raw=>{
 let x=key(raw),hit
 if(!x)return {raw,kind:'unknown'}
 if(dict)hit=dictionary(ix,raw,x)
 else{
 hit=direct(ix,raw,x)
 if(!hit){let h=ix.head.get(x);if(h&&(ix.town||!known.has(x)))hit=[h,'alias']}
 hit||=trimmed(ix,raw)
 if(!hit){let b=typo(ix,x,used,known.has(x));if(b)hit=[b,'typo']}
 }
 if(!hit&&judge.allowed?.(gi,x))hit=[raw.trim(),'appeal']
 if(!hit)return {raw,kind:'unknown'}
 let [base,kind]=hit,id=key(base)
 // A nickname or plural that fits the rule is as good as the official name.
 if(!matches(q,id)&&!(kind!=='typo'&&matches(q,x)))return {raw,base,kind:'rule'}
 if(used.has(id))return {raw,base,kind:'duplicate'}
 used.add(id);return {raw,base,kind,ok:true}
 })
}
return Object.assign(judge,{grade,cost})
}
