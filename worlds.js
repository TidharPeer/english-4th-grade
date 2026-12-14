const worlds=[
 {name:'Rooftop School',he:'בית הספר בשמיים',map:0,boss:'ינשוף הידע',prize:'נוצת זהב',topics:'ציוד לימודי|הכיתה והמשפחה|חברים וציפורים|העיר ומקצועות הלימוד|שבוע הלימודים|ארוחת צהריים'},
 {name:'Windy Park',he:'פארק הרוחות',map:-1,boss:'ינשוף הקרח',prize:'גביש קרח'},
 {name:'Safari Island',he:'אי הספארי',map:1,boss:'אריה הספארי',prize:'רעמת שמש',topics:'שגרת היום|איך מרגישים|בדרך לחווה|חיות בחוף|מסיבת יום הולדת|שפות וחפצים'},
 {name:'Cloud City',he:'עיר העננים',map:2,boss:'רובוט העננים',prize:'גלגל השיניים',topics:'התפריט|במטבח|הבית הקסום|זהירות בדרך|תחבורה|תנועה וצבעים'},
 {name:'Compass Kingdom',he:'ממלכת המצפן',map:3,boss:'אייל המצפן',prize:'מצפן המלוכה',topics:'במאפייה|המשפחה המלכותית|המחנה באגם|המלון והגן|כיוונים|מופע הכוכבים'}
]
let unit=2,world=worlds[1],musicTimer=null
const defaults={themes:themes.slice(),stories:stories.slice(),missions:missions.slice(),tasks:tasks.slice()}
const localFields=['done','runs','current','journey','scores','arcBest','fishBest','zone','reef','rushBest']
function applyUnit(){
 unit=player?.unit||2;world=worlds[unit-1]
 keys=Object.keys(data).filter(k=>data[k].unit===unit)
 for(let i=0;i<6;i++){
 const topic=world.topics?.split('|')[i]
 themes[i]=topic?'✦ '+topic:defaults.themes[i]
 const pool=ids(i*3+2)
 tasks[i]=topic?['Find '+data[pool[0]].en+' and '+data[pool[1]].en+'.','מצאו את המילים: '+data[pool[0]].he+' וגם '+data[pool[1]].he,pool.slice(0,2),shuffle(pool.slice(0,4))]:defaults.tasks[i]
 for(let j=0;j<3;j++){
 let n=i*3+j
 missions[n]=topic?topic+' · '+['א','ב','חזרה'][j]:defaults.missions[n]
 stories[n]=topic?'עוזרים לפיפ למסור את המשלוח הבא ביעד '+world.he:defaults.stories[n]
 }
 }
 document.documentElement.style.setProperty('--worldPic',unit===2?'var(--islands)':'var(--planets)')
 document.documentElement.style.setProperty('--worldSize',unit===2?'cover':'200% 200%')
 document.documentElement.style.setProperty('--worldPos',unit===2?'center':pos(world.map))
}
function switchUnit(n){
 if(n!==unit){
 const shelf=player.worldSaves??={}
 shelf[unit]={}
 for(let k of localFields){if(player[k]!==undefined)shelf[unit][k]=player[k];delete player[k]}
 Object.assign(player,{done:[],runs:{},current:null},shelf[n]||{})
 delete shelf[n];player.unit=n;applyUnit();save()
 }
 worldsHub()
}
function guardian(i,size=''){
 return i===0||unit===2?portrait('loot',i+2,size):portrait('guides',world.map,size)
}
function selectWorld(){
 if(!learnLogin('worlds'))return
 pendingGame=null
 render(`<section class="galaxy"><div class="between"><h2>העולמות שלי</h2>${back}</div><div class="planets">${worlds.map((w,i)=>{
 let p=(unit===i+1?player:player.worldSaves?.[i+1])?.journey
 return `<button class="planet ${unit===i+1?'active':''}" onclick="switchUnit(${i+1})"><span style="background:${i===1?'var(--islands) center/cover':'var(--planets) '+pos(w.map)+'/200% 200%'}"></span><strong dir="ltr">${i+1} · ${w.name}</strong>${w.he}<small>${p?.bosses.includes(1)?'★ '+w.prize:(p?.islands.length||0)+' מתוך 6'}</small></button>`
 }).join('')}</div><div class="row"><button onclick="dictionary()">מילון והכנה למבחן</button><button onclick="daily()">המסע היומי</button></div></section>`)
}
function worldsHub(){
 let won=prog().bosses.includes(1)
 panel(`<div class="between"><button onclick="selectWorld()">כל העולמות</button>${back}</div><div class="landscape">${guardian(1)}</div><h2 dir="ltr">Unit ${unit} · ${world.name}</h2>
 <p>${world.boss} · ${won?'★ '+world.prize:world.he}</p>
 <div class="row"><button class="gold" onclick="arcade()">משחקים</button>${mapBtn}</div><p></p>
 <div class="row"><button class="pale" onclick="book()">אלבום המילים</button><button class="pale" onclick="dictionary()">מילון ומבחנים</button><button class="pale" onclick="reading(0)">קוראים ומדברים</button><button class="pale" onclick="practiceMap()">משימות</button><button onclick="toggleTheme()">♫ ${player.music?'כיבוי מוזיקה':'מוזיקה'}</button></div>`)
}
function toggleTheme(){
 player.music=!player.music;save();worldsHub()
}
function worldMusic(){
 clearInterval(musicTimer)
 if(!player?.music||!document.querySelector('.landscape,#journey,#arcade,.galaxy,.lobby'))return
 try{audioCtx??=new AudioContext();audioCtx.resume()}catch{return}
 const song=[[60,64,67,72,71,67,64,62],[67,71,74,79,76,74,71,69],[57,64,69,72,64,67,60,64],[62,69,73,76,78,73,69,66],[58,65,70,74,72,69,65,62]][unit-1]
 let i=0
 const play=()=>{
 if(document.hidden||speech?.speaking)return
 const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime
 o.frequency.value=440*2**((song[i++%8]-69)/12)
 o.type=unit===3?'triangle':'sine';o.connect(g);g.connect(audioCtx.destination)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.038,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+.72);o.start();o.stop(t+.75)
 }
 play();musicTimer=setInterval(play,[440,525,375,410,610][unit-1])
}
function reading(n){
 const [title,text,he,...items]=readingPacks[unit-1]
 if(n===3){
 player.reading??=[]
 if(!player.reading.includes(unit)){player.reading.push(unit);bank(10)}
 return panel('<h2>כל הכבוד!</h2><p>השלמת את שלוש המשימות בסיפור '+title+'</p><button class="gold" onclick="worldsHub()">בחזרה לעולם</button>')
 }
 const choices=items[2*n+1].split('|')
 panel(`<div class="between"><button onclick="worldsHub()">חזרה</button>${['הבנת הנקרא','שיחה','דקדוק'][n]}</div><h2>${title}</h2><p class="reader" dir="ltr">${text}</p>
 <div class="row"><button onclick="say(readingPacks[unit-1][1])">לשמיעה</button><button onclick="$('storyHe').hidden=false">תרגום</button></div><p id="storyHe" hidden>${he}</p><div id="audioMsg"></div><h3 dir="ltr">${items[2*n]}</h3>
 ${shuffle(choices).map(x=>`<button class="wide pale" dir="ltr" onclick="${x===choices[0]?'reading('+(n+1)+')':"this.disabled=true;$('tryAgain').textContent='ננסה שוב'"}">${x}</button>`).join('')}<div id="tryAgain"></div>`)
}
let dictScope='all',query='',testRun=null,mixStart=false
function dictionary(){
 if(!learnLogin('dictionary'))return
 pendingGame=null;query='';dictScope='all'
 render(`<section class="panel album"><div class="between"><button onclick="selectWorld()">עולמות</button><h2>המילון שלי</h2>${back}</div>
 <p class="quiet">לחיצה על המילה משמיעה אותה. כוכב שומר למועדפים וסימן פלוס מוסיף למבחן.</p><input id="lookup" placeholder="חיפוש בעברית או באנגלית" dir="auto" oninput="query=this.value;listWords()">
 <div class="row filters" id="dictFilters">${['הכול','1','2','3','4','5','מועדפים','למבחן'].map((n,i)=>`<button data-scope="${['all',1,2,3,4,5,'fav','test'][i]}" onclick="dictScope='${['all',1,2,3,4,5,'fav','test'][i]}';listWords()">${n}</button>`).join('')}</div>
 <div id="dictBar"></div><div id="audioMsg"></div><div class="list" id="dictionaryList"></div></section>`)
 listWords()
}
function dictFilter(){
 const search=query.trim().toLowerCase().replaceAll("'","’")
 return Object.keys(data).filter(k=>{
 const w=data[k]
 return (dictScope==='all'||dictScope===String(w.unit)||player[dictScope]?.includes?.(k))&&(w.en.toLowerCase().includes(search)||w.he.includes(search))
 }).sort((a,b)=>data[a].en.localeCompare(data[b].en))
}
function toggleWord(k,field){
 let list=player[field]??=[]
 if(list.includes(k))list.splice(list.indexOf(k),1);else list.push(k)
 save();listWords(true)
}
function addTest(all){
 player.test=all?[...new Set([...(player.test||[]),...dictFilter()])]:[]
 save();listWords(true)
}
function listWords(keep=false){
 document.querySelectorAll('#dictFilters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===dictScope)))
 let list=dictFilter(),size=player.test?.length||0
 const panel=$('dictionaryList'),offset=panel.scrollTop
 $('dictBar').innerHTML=`<div class="row"><span>${list.length} מילים וביטויים</span><button onclick="addTest(true)">הוספת התוצאות</button><button onclick="addTest(false)">ניקוי הבחירה</button><button class="pale" onclick="testMenu()" ${size?'':'disabled'}>למבחן · ${size}</button></div>`
 panel.innerHTML=list.map(k=>{
 const w=data[k],fav=player.fav?.includes(k),sel=player.test?.includes(k)
 return `<div class="dictRow">${illustration(k)}<button onclick="say(data['${k}'].en)" aria-label="לשמיעה ${esc(w.en)}"><b dir="ltr">${esc(w.en)} ♫</b><span>${esc(w.he)}</span>${w.unit?'<span class="unitTag">יחידה '+w.unit+'</span>':''}</button><button aria-label="מועדפים" aria-pressed="${!!fav}" onclick="toggleWord('${k}','fav')">${fav?'★':'☆'}</button><button aria-label="למבחן" aria-pressed="${!!sel}" onclick="toggleWord('${k}','test')">${sel?'✓':'+'}</button></div>`
 }).join('')
 panel.scrollTop=keep?offset:0
}
function testMenu(){
 panel(`<div class="between"><button onclick="dictionary()">למילון</button>הכנה למבחן</div><h2>${player.test.length} מילים וביטויים</h2>
 <p>במבחן מופיעות כל המילים שבחרת.</p><button class="gold" onclick="startExam()">מבחן אישי</button>
 <h3>משחק מעורב</h3><p class="quiet">עד 6 מילים בכל סיבוב. אם חסרות מילים, נוסיף מילות חזרה מהיחידה שלך. ביטויים ארוכים מופיעים במבחן האישי.</p>
 <div class="row">${titles.map((t,i)=>`<button class="pale" onclick="mixGame(${i})">${t}</button>`).join('')}</div>`)
}
function mixGame(i){
 let chosen=[]
 const pool=player.test.filter(k=>data[k].en.length<=17&&data[k].he.length<=16)
 if(!pool.length){panel('<p>הביטויים שנבחרו ארוכים מדי למשחק. אפשר לתרגל את כולם במבחן האישי.</p><button onclick="testMenu()">חזרה</button><button class="gold" onclick="startExam()">למבחן</button>');return}
 const across=shuffle([1,2,3,4,5,undefined]).map(n=>adaptive(pool.filter(k=>data[k].unit===n))[0]).filter(Boolean)
 for(let k of [...across,...adaptive(pool),...shuffle(keys)]){
 if(chosen.every(a=>data[a].he!==data[k].he&&data[a].en!==data[k].en))chosen.push(k)
 if(chosen.length===6)break
 }
 specialPool=chosen;mixStart=true
 try{launchZone(i,0)}finally{specialPool=null;mixStart=false}
}
function startExam(list=player.test){
 testRun={items:shuffle(list),index:0,wrong:[]};examCard()
}
function examCard(){
 const t=testRun
 if(t.index===t.items.length)return panel('<h2>סיימת את המבחן!</h2><p>בלי עזרה: '+(t.index-t.wrong.length)+' מתוך '+t.index+'</p>'+(t.wrong.length?'<button class="gold" onclick="startExam(testRun.wrong)">חזרה על הטעויות</button>':'')+'<p></p><button onclick="dictionary()">למילון</button>')
 const k=t.items[t.index],w=data[k]
 let choices=[k]
 for(let id of [...shuffle(t.items),...shuffle(keys)]){
 if(choices.every(a=>data[a].he!==data[id].he&&data[a].en!==data[id].en))choices.push(id)
 if(choices.length===3)break
 }
 t.key=k;t.lock=false
 const sense={'drink:v':'פעולה','drink:n':'שם עצם','orange:color':'צבע','orange:fruit':'פרי'}[k]
 panel(`<div class="between"><button onclick="testMenu()">יציאה</button><b dir="ltr">${t.index+1} / ${t.items.length}</b></div><h2 dir="ltr">${esc(w.en)}</h2>${sense||''}<button onclick="say(data[testRun.key].en)">♫</button><div id="audioMsg"></div>
 ${shuffle(choices).map(a=>`<button class="wide pale" onclick="markExam('${a}')">${data[a].he}</button>`).join('')}<div id="examResult"><button onclick="markExam(null)">תרגום ועזרה</button></div>`)
}
function markExam(answer){
 const t=testRun;if(t.lock)return;t.lock=true
 const k=t.key,ok=k===answer
 if(!ok)t.wrong.push(k)
 record(k,'read',ok?'pass':answer?'miss':'help');t.index++;save()
 $('examResult').innerHTML='<p>'+(ok?'נכון! ':'')+data[k].en+' = '+data[k].he+'</p><button class="gold" onclick="examCard()">המשך</button>'
}

