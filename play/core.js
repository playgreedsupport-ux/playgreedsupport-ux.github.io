const G=(()=>{
const [groups,qs,featured]=BANK.map((a,i)=>i?a.slice():a.map(g=>g.slice()))
const slowKey=s=>s.normalize('NFKC').toLowerCase().replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/ø/g,'o').replace(/ł/g,'l').replace(/đ/g,'d').replace(/ß/g,'ss').normalize('NFD').replace(/[^a-z0-9]/g,'')
// Plain English text, which is nearly everything, skips the accent handling.
const key=s=>/^[\x00-\x7f]*$/.test(s)?s.toLowerCase().replace(/[^a-z0-9]+/g,''):slowKey(s)
const pick=(seed,a,n)=>{a=[...a];let r=[];while(a.length&&r.length<n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;r.push(a.splice(Math.floor(seed/4294967296*a.length),1)[0])}return r}
const title=q=>typeof q=='object'?q.title:groups[qs[q][0]][0]+(qs[q][1]?' · '+qs[q][1]:'')
const matches=(q,w)=>{if(typeof q=='object')return true;let [,,m,a]=qs[q];return !m||(m=='^'?w.startsWith(a):m=='$'?w.endsWith(a):m=='*'?w.includes(a):m=='='?w.length==a:m=='<'?w.length<=a:a.includes(w[0]))}
const common={
'Kitchen utensils':'spoon,teaspoon,tablespoon,fork,knife,ladle,spatula,strainer,colander,plate,cup,bowl,mug,grater,whisk,peeler,tongs,rolling pin,sieve,glass,pan,pot,saucepan,wok,kettle,cutting board,can opener,corkscrew,bottle opener,pizza cutter,measuring cup,measuring spoon,wooden spoon,chopsticks,scoop,masher,garlic press,spatula,scissors,blender,mixer,tray',
Furniture:'sofa,chair,bed,table,lamp,wardrobe,stool,bench,bookshelf,cabinet,desk,dresser,couch,armchair,ottoman,nightstand,shelf,coffee table,mirror,side table,dining table,rocking chair,cradle,crib,cot,bookcase,drawer',
Fish:'tuna,cod,carp,catfish,salmon,trout,perch,sturgeon,swordfish,mackerel,anchovy,sardine,haddock,herring,shark,ray,bass,pike,eel,goldfish,clownfish,tilapia,grouper,halibut,marlin,bluefin tuna,angelfish,pufferfish,flounder,koi,guppy,snapper,seahorse,stingray,sunfish,barracuda,zebrafish,betta,plaice,sea bass,monkfish,sole,hake,mahi mahi,manta ray,tetra,lionfish,herring,flying fish,piranha,parrotfish',
Foods:'pizza,pasta,taco,sushi,kebab,burrito,ramen,rice,egg,bread,milk,meat,chicken,fish,beef,lamb,pork,ham,burger,pancake,waffle,cheese,steak,yogurt,sandwich,fries,salad,soup,hot dog,dumpling,doughnut,ravioli,spaghetti,noodles,lasagna,popcorn,butter,honey,falafel,pie,potato,chocolate,cereal,cake,sugar,ice cream,cookie,chips,salt,shrimp,bacon,ribs,nachos',
Drinks:'water,tea,coffee,juice,milk,soda,cola,coke,pepsi,lemonade,limeade,smoothie,milkshake,sprite,fanta,orange juice,apple juice,cranberry juice,wine,beer,champagne,hot chocolate,espresso,latte,cappuccino,iced tea,iced coffee,coconut water,energy drink,green tea,black tea,tonic water,sparkling water,slushie,mocha,matcha,kombucha,red bull',
Clothing:'shirt,shoe,sock,pants,shorts,t shirt,jeans,sweater,sweatshirt,jacket,hoodie,coat,dress,hat,cap,beanie,glove,scarf,boot,skirt,vest,belt,tie,suit,bra,underwear,leggings,sneaker,sandal,slipper,blouse,bikini,swimsuit,overalls,cardigan,sunglasses,pajamas,tank top,flip flops,raincoat',
Vehicles:'car,bicycle,bike,tricycle,motorcycle,bus,plane,boat,van,truck,train,airplane,helicopter,jet,taxi,skateboard,submarine,ship,scooter,tram,subway,metro,yacht,ferry,hot air balloon,carriage,kayak,canoe,rocket,skateboard,ambulance,fire truck,sled,tractor,truck,airship,blimp,moped,jet ski,tank,cable car',
Colors:'red,green,blue,black,white,purple,yellow,orange,pink,brown,gray,beige,maroon,navy,lime,violet,cyan,magenta,indigo,silver,gold,turquoise,teal,lavender,olive,coral,cream,peach,sky blue,dark blue,light blue,light green,dark green,rose,scarlet,crimson,burgundy,mint,aqua,ivory,tan,amber,bronze,lilac,emerald',
'Musical instruments':'piano,guitar,violin,flute,drum,bass,harp,cello,viola,trumpet,trombone,clarinet,saxophone,oboe,organ,accordion,banjo,ukulele,triangle,harmonica,tuba,xylophone,bagpipes,maracas,bassoon,electric guitar,bass guitar,acoustic guitar,kazoo,french horn,mandolin,lyre,bongos,double bass,recorder,tambourine,cymbals,synthesizer',
Fruits:'apple,orange,banana,pear,grape,melon,watermelon,mango,apricot,avocado,peach,strawberry,cherry,plum,lime,lemon,kiwi,raspberry,berry,blueberry,fig,grapefruit,passion fruit,pineapple,papaya,pomegranate,tangerine,dragon fruit,coconut,blackberry,nectarine,guava,date,lychee,durian,persimmon,cranberry,cantaloupe',
Vegetables:'tomato,cucumber,pepper,garlic,carrot,radish,potato,beet,onion,cabbage,celery,lettuce,cauliflower,broccoli,spinach,kale,pumpkin,corn,bean,pea,chili,zucchini,eggplant,okra,squash,leek,artichoke,asparagus,sweet potato,parsley,mushroom,turnip,bell pepper,ginger,green bean',
Animals:'dog,cat,fish,monkey,bear,fox,wolf,elephant,shark,tiger,lion,bird,cow,horse,pig,chicken,rabbit,whale,turtle,giraffe,panda,rhino,hippo,alligator,octopus,snake,rat,mouse,hamster,goat,sheep,donkey,gorilla,lizard,ant,spider,dolphin,butterfly,kangaroo,zebra,crocodile,penguin,tortoise,bee,frog,eagle,cheetah,leopard,duck,ostrich,bat,squid,crab,seal,jellyfish',
'Body parts':'head,neck,hair,arm,leg,ear,eye,tooth,foot,hand,nose,lip,stomach,lung,heart,brain,bone,back,face,mouth,finger,toe,tongue,nail,shoulder,knee,elbow,thigh,wrist,hip,ankle,thumb,palm,heel,calf,chest,skin,blood,liver,kidney,chin,eyebrow,forehead,waist,butt,cheek,jaw',
'Jobs and trades':'doctor,nurse,teacher,lawyer,mechanic,plumber,police officer,firefighter,engineer,programmer,artist,actor,cook,chef,driver,writer,pilot,architect,banker,barber,accountant,waiter,dentist,baker,carpenter,farmer,soldier,singer,photographer,electrician,manager,builder,cashier,tailor,scientist,judge,designer,vet,janitor,cleaner,professor,footballer,athlete,politician,secretary,librarian,shopkeeper,merchant'
}
// The server file ships with this preparation already done (server/build.cjs).
const prepared=typeof PREPARED!=='undefined'
if(!prepared)for(let [name,s] of Object.entries(common)){
 let group=groups.find(v=>v[0]===name)
 let listed=new Set(group[1].flatMap(row=>row.split('|').map(key)))
 let extra=s.split(',').filter(x=>!listed.has(key(x)))
 group[1]=group[1].concat([...new Set(extra)])
}


// Everyday answers (data/answers.txt): extra names join an existing answer, everything else is new.
function enrich(list,lines){
 let at=new Map
 list.forEach((row,i)=>row.split('|').forEach((n,j)=>{let k=key(n);if(k&&(!at.has(k)||!j))at.set(k,i)}))
 for(let line of lines){
 let names=line.split('|'),i=names.map(n=>at.get(key(n))).find(v=>v!==undefined)
 let fresh=names.filter(n=>!at.has(key(n)))
 if(i===undefined){i=list.length;list.push(line)}else if(fresh.length)list[i]+='|'+fresh.join('|')
 for(let n of fresh)at.set(key(n),i)
 }
}
if(!prepared){
for(let [i,lines] of Object.entries(MORE.t)){groups[i][1]=[...groups[i][1]];enrich(groups[i][1],lines)}
for(let [i,names] of Object.entries(MORE.c))groups[i][1]=groups[i][1].map(row=>{let more=names[key(row.split('|')[0])];return more?row+'|'+more:row})
groups.find(g=>g[0]==='Foods')[1]=groups.find(g=>g[0]==='Foods')[1].filter(r=>!/^(board|table)(\||$)/.test(r))
// Broad topics also accept everything from their narrower topics.
const id=n=>groups.findIndex(g=>g[0]===n)
for(let [wide,parts] of [['Foods','Fruits|Vegetables|Desserts|Seafood'],['Animals','Mammals|Birds|Fish|Reptiles|Insects|Dogs and breeds'],['Creatures','Animals'],['Clothing','Garments'],['Vehicles','Motor vehicles|Boats|Aircraft'],['Plants','Trees|Flowers|Fruits|Vegetables'],['Body parts','Organs'],['Seafood','Fish'],['Tools','Kitchen utensils'],['Instruments','Musical instruments']]){
 let g=groups[id(wide)];if(!g)continue
 g[1]=[...g[1]];enrich(g[1],parts.split('|').flatMap(p=>groups[id(p)]?.[1]||[]))
}
}
const topics=[
['Feast','A royal banquet starts at dusk. What foods or drinks could fill the table?','Foods|Fruits|Vegetables|Drinks|Desserts|Fish'],
['Wildlife','What animals could you spot on land, in the air or under water?','Animals|Mammals|Birds|Fish|Insects|Reptiles'],
['Market','You have a basket at a farmers’ market. Which fruits or vegetables can you fill it with?','Fruits|Vegetables'],
['Wardrobe','What could you wear from head to toe in any season? Name clothing or footwear.','Clothing|Garments|Footwear'],
['Travel','How could you get from one kingdom to another? Name vehicles that travel by land, water or air.','Vehicles|Motor vehicles|Aircraft|Boats'],
['Forest','What living things might a ranger write in a field journal? Name animals, trees or flowers.','Animals|Trees|Flowers|Birds|Insects'],
['Garage','You have the keys to every garage. Which car brands or US-market models could you drive?','Car brands, past or present|Car models in the US list'],
['Tournament','A tournament needs competitors. What sports, athletic events or games could they play?','Sports and athletic disciplines|Games'],
['Workshop','You are furnishing a castle. What furniture, tools or kitchen utensils would you bring?','Furniture|Tools|Kitchen utensils'],
['Wordsmith','What English words could you use to name something or describe it? Nouns and adjectives count.','English nouns|English adjectives'],
['Atlas','You are drawing a world map. Which countries, territories and capital cities can you label?','Countries or territories|Capital cities or territorial seats'],
['Nature','What grows from the ground? Name plants, trees, flowers, fruits or vegetables.','Trees|Plants|Flowers|Fruits|Vegetables']]
let added=topics.map(([s,t,n])=>{
 
 let parts=groups.filter(g=>n.split('|').includes(g[0])).map(g=>g[1])
 groups.push([s,parts.flat(),s==='Wordsmith'])
 qs.push([groups.length-1,'','','']);return qs.length-1
})
let prompts=new Map(topics.map(([n,t])=>[n,t]))
;[
'Imagine a passport with a stamp from every border. Which countries or territories could appear in it?',
'Your airship visits a different capital every night. Which capital cities or territorial seats could it visit?',
'You are crossing Europe without visiting the same place twice. Which countries or territories can you name?',
'From the Arabian Peninsula to the Pacific, which Asian countries or territories can you name?',
'From the Mediterranean to the Cape, which African countries or territories can you name?',
'You are collecting a license plate from every US state. Which states are on your list?',
'An alchemist has a shelf for every chemical element. What names or symbols belong there?',
...Array(6).fill(''),
'Look at the badges in a parking lot from any era. Which car brands would you recognize?',
'Which car models have been sold in the United States since 1992? A model name is enough.',
'Which clubs played in the top division of England, Spain, France, Italy or Germany from 2010 to 2025?',
'If you could put any animal in a wildlife encyclopedia, which ones would you include?',
'From a tiny mouse to a giant whale, which other mammals can you name?',
'An explorer is filling a guide to birds. Which kinds would you include, even if they cannot fly?',
'From a garden pond to the open ocean, what kinds of fish can you name?',
'What insects might an explorer find crawling, jumping or flying around the world?',
'You are judging a dog show. Which kinds of dogs or breeds could enter?',
'You can plant a forest anywhere in the world. What types of trees would you choose?',
'The royal kitchen needs a fruit platter. What kinds of fruit would you put on it?',
'You’re making an enormous soup. Which different vegetables could go into the pot?',
'A tavern serves food from all over the world. What foods could be on its menu?',
'What might someone order to drink at a café, juice bar or tavern?',
'You have to pack for every season. What different items of clothing could you take?',
'You are forming a band with unlimited seats. Which musical instruments could the musicians play?',
'You are building a museum of transport. Which kinds of vehicles would you display?',
'A new city needs people to keep it running. What jobs or trades could they do?',
'You are mixing paints for a portrait. What colors or shades can you name?',
'From the top of your head to the tips of your toes, what parts of the body can you name?',
'Think of people, places, things and ideas. Which English nouns of 3–16 letters can you name?',
'What actions could a hero take on an adventure? Write English verbs in their base form, 3–16 letters.',
'How could you describe a person, place or thing? Write English adjectives of 3–16 letters.',
'How, when or where might something happen? Write English adverbs of 3–16 letters.',
'Imagine a festival with every sport in the world. Which sports or athletic events could you enter?',
'Which teams would you see on an NBA schedule? A team nickname is enough.',
'Who has taken the checkered flag first in a Formula 1 Grand Prix? Surnames count.'
].forEach((s,i)=>{if(s)prompts.set(title(featured[i]),s)})
function promptFor(q){
 if(typeof q==='object')return q.title
 let [i,rule]=qs[q],name=groups[i][0],line=prompts.get(name)
 let town=name.match(/^Cities in (.*) \(15k\+\)$/)
 if(town)line='If you toured '+(town[1].startsWith('United ')?'the ':'')+town[1]+', which cities with at least 15,000 people could you visit?'
 if(name.includes('models in the US list'))line='Which '+name.split(' models')[0]+' models have appeared on the US market since 1992?'
 if(name.includes('clubs ('))line='Which clubs played in the '+name.split(' clubs')[0]+' between 2010 and 2025?'
 if(!line)line='What different kinds of '+name.toLowerCase()+' can you name before the last grain of sand falls?'
 return line+(rule?' Only names '+rule+'.':'')
}
const accessible=featured.filter(i=>!/^Cities in|Formula|NBA|Big five|English adverbs|Car models|Chemical|Dogs|Insects|Trees/.test(title(i)))
const deck=(seed,n=8)=>{
 let shuffle=(items,s)=>pick(Math.imul(s,73856093),items,items.length)
 let deck=[],used=new Set
 function take(pool,s){for(let q of shuffle(pool,s)){let tag=title(q).split(' ')[0]
 if(!used.has(tag)){deck.push(q);used.add(tag);return}}}
 for(let i=0;i<n;i++){
 let pool=[0,3,6,9].includes(i)?added:i===n-1?featured:accessible
 take(pool,seed+79*i)}
 return deck
}

const judge=createJudge({groups,qs,key,matches}),grade=judge.grade
const pts=n=>n<=5?n*6:n<=15?30+(n-5)*4:Math.min(100,70+(n-15)*3)
return {groups,qs,featured:featured.concat(added),title,promptFor,key,deck,grade,pts,pick,matches,judge}
})()

