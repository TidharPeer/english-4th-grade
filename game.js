const $=id=>document.getElementById(id), app=$('app');let keys=Object.keys(data).filter(k=>data[k].unit===2)
const themes=['🍂 הסתיו הגיע','☀️ מזג האוויר','⚽ זמן לשחק','🪁 בשמיים','🍦 פיקניק','🏊 בבריכה']
const missions=['רוח סתווית','הגרב האבודה','משלוח לפארק','ענן בשמש','חנות העונות','תחזית מפתיעה','חברים בפארק','מגרש המשחקים','גביע הפארק','בדרך הביתה','העפיפון של פיפ','מעל הגגות','גלידת הפלא','פגישה משפחתית','מסיבת פיקניק','הפנים בתמונה','קפיצה למים','המשלוח האחרון']
const stories=['הרוח פיזרה את הבגדים של פיפ. נעזור לו להתלבש?','גרב הסתבכה בזנב העפיפון! נמצא למי היא שייכת.','קר בפארק! נבחר מה לארוז לפיפ.','נאסוף רמזים בשמיים לקראת הטיסה.','העונות התבלבלו בחלון הראווה!','נפענח את התחזית ונבחר לאן לטוס.','נמצא את הילדים שמחכים לחבילה.','איזה משחק מתחיל עכשיו במגרש?','נזהה את המשחק ונביא את הגביע.','צריך להגיע הביתה לפני החשכה.','העפיפון עף גבוה! נעזור לפיפ להשיג אותו.','נמצא בית למשלוח מהאוויר.','נכין גלידה לפני שהיא נמסה!','נגלה מי מגיע לפיקניק.','נארוז קינוח לכל המשפחה.','נרכיב את התמונה שעל הגלויה.','פיפ מחפש את הבריכה הסודית.','נזהה את המקום בתמונה ונמסור את הגלויה!']
const colors=['#ffe2b6','#fff1ae','#c7efca','#cce7ff','#ffd6e0','#c8f2f4']
const symbols=['🐣','🐸','🦊','🐳','🐨','🐰','🐯','🦄']
const prefix='skyPost:v1:player:', memory={}, speech=window.speechSynthesis
let player=null, pid=null, section=0, locked=false, token=0
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
function ids(n){return keys.filter(k=>{const set=data[k].set-1;return n%3===2?Math.floor(set/2)===Math.floor(n/3):set===n-Math.floor(n/3)})}
function warn(){$('warn').textContent='השמירה זמינה כרגע רק עד סגירת הדף. כדאי לבדוק את הגדרות האחסון.'}
function read(id){if(memory[id])return memory[id];try{return JSON.parse(localStorage.getItem(prefix+id))}catch{return null}}
function profiles(){
 let names=Object.keys(memory)
 try{names.push(...Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length)))}catch{warn()}
 return [...new Set(names)].filter(k=>/^[a-z0-9-]+$/.test(k)&&read(k)?.v===1)
}
function save(){
 if(!player)return
 try{
 const old=JSON.parse(localStorage.getItem(prefix+pid))
 if(old&&old.rev!==player.rev){player=old;throw Error('stale')}
 player.rev++;localStorage.setItem(prefix+pid,JSON.stringify(player));delete memory[pid]
 }catch(e){if(e.message==='stale'){players();alert('השמירה השתנתה בחלון אחר. נא לבחור שחקן מחדש.');throw e}
 player.rev--;memory[pid]=player;warn()}
}
function render(body){if(rush){cancelAnimationFrame(rush.raf);rush=null;} if(arc)cancelAnimationFrame(arc.raf);arc=null;document.body.style.overflow='';sea=null;flight=null;document.body.className=""
 speech?.cancel();token++;locked=false
 $('nav').innerHTML='<button onclick="players()">'+(player?player.avatar+' '+esc(player.name):'👤 שחקנים')+'</button><button onclick="book()">📖 המילים שלי</button>'
 app.innerHTML=body;window.scrollTo(0,0);queueMicrotask(worldMusic)
}
const panel=body=>render('<section class="panel focus">'+body+'</section>')
const back='<button class="pale" onclick="home()">מסך הבית</button>'
const lastPlayerKey='skyPost:v1:lastPlayer'
function rememberPlayer(){
 try{localStorage.setItem(lastPlayerKey,pid)}catch{warn()}
}
function welcome(){
 const ids=profiles()
 if(!ids.length)return home()
 let id
 try{id=localStorage.getItem(lastPlayerKey)}catch{warn()}
 // Older saves have no selection history. Suggest the most frequently saved profile.
 if(!ids.includes(id))id=ids.reduce((best,k)=>read(k).rev>read(best).rev?k:best)
 const p=read(id),name='<bdi>'+esc(p.name)+'</bdi>'
 panel(`<div class="returnPlayer">
 <div aria-hidden="true">${p.avatar}</div>
 <button class="gold" onclick="selectPlayer('${id}')"><strong>להמשיך עם ${name}</strong> ◀</button>
 <button class="pale" onclick="players()">לא ${name}? החלפת שחקן</button>
 </div><div class="row">${mobileButton}${parentsButton}</div>`)
}
function players(){
 const saved=profiles()
 panel('<div class="between"><strong>מי משחק עכשיו?</strong>'+back+'</div><div class="row">'+mobileButton+parentsButton+'</div>'+saved.map(id=>{
 let p=read(id);return '<button class="wide pale" onclick="selectPlayer(\''+id+'\')">'+p.avatar+' '+esc(p.name)+'<small dir="ltr">⭐ '+p.done.length+' / 18</small></button>'
 }).join('')+(saved.length?'<details class="newPlayer"><summary>＋ יצירת שחקן חדש</summary>':'<h3>שחקן חדש</h3>')+'<form onsubmit="create(event)"><input id="nickname" maxlength="12" placeholder="כינוי בלבד" aria-label="כינוי" required><p></p><div class="row">'+symbols.map((a,i)=>'<label><input style="min-height:auto" type="radio" name="avatar" value="'+i+'" '+(i===saved.length%8?'checked':'')+'>'+a+'</label>').join('')+'</div><p></p><button class="gold">יוצאים לדרך</button></form>'+(saved.length?'</details>':'')+'<p class="quiet" style="margin-top:24px">ההתקדמות נשמרת בדפדפן הזה בלבד. כל מי שמשתמש בו יכול לפתוח את השמירה.</p>')
}
function create(e){
 e.preventDefault();let name=$('nickname').value.trim();if(!name)return
 pid=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 player={v:1,rev:0,name,avatar:symbols[+new FormData(e.target).get('avatar')],done:[],words:{},runs:{},current:null}
 save();rememberPlayer();applyUnit();if(pendingGame==='worlds')selectWorld();else if(pendingGame==='dictionary')dictionary();else if(pendingGame==='daily')daily();else if(pendingGame==='book')book();else if(pendingGame==='journey')journey();else if(pendingGame==='arcade')arcade();else if(pendingGame==='shop')shop();else if(pendingGame==='dive')dive();else takeoff()
}
function selectPlayer(id){
 const selected=read(id)
 if(!selected)return players()
 pid=id;player=selected;rememberPlayer();applyUnit();if(pendingGame==='worlds')selectWorld();else if(pendingGame==='dictionary')dictionary();else if(pendingGame==='daily')daily();else if(pendingGame==='book')book();else if(pendingGame==='journey')journey();else if(pendingGame==='arcade')arcade();else if(pendingGame==='shop')shop();else if(pendingGame==='dive')dive();else home()}
function next(){return player?.current??missions.findIndex((_,n)=>!player?.done.includes(n))}
function practiceMap(){
 let n=next(),count=player?.done.length||0
 render(`<section class="hero"><article><span class="tag">יחידה ${unit} &nbsp; • &nbsp; Jet 2</span><h1>${world.name}</h1><p>${n<0?'כל המשלוחים הגיעו! 🏆':n===0?'הרפתקה באנגלית עם פיפ הדוור':missions[n]+' · משימה '+(n+1)}</p><button class="gold" onclick="${!player?'players()':n<0?'book()':'start('+n+')'}">${n<0?'לתרגול נוסף':player?.runs[n]?'ממשיכים לשחק':'מתחילים לשחק'} &nbsp; ◀</button></article>${pip}</section>
 <section class="panel"><div class="between"><strong>מסלול המשלוחים</strong><span dir="ltr">⭐ ${count} / 18</span></div><div class="grid">${themes.map((t,i)=>`<button class="tile" style="--bg:${colors[i]}" onclick="area(${i})"><b>${t.split(' ')[0]}</b>${t.slice(3)}<small>${[0,1,2].map(j=>player?.done.includes(i*3+j)?'⭐':'○').join(' ')}</small></button>`).join('')}</div></section>${count?'<footer><button onclick="collect()">🎁 האוסף שלי · '+count+'</button></footer>':''}`)
}
function area(i){
 if(!player)return players()
 section=i;panel(`<div class="between">${themes[i]} ${back}</div>${[0,1,2].map(j=>{let n=i*3+j;return `<button class="wide pale" onclick="start(${n})">${player.done.includes(n)?'⭐':n+1} · ${missions[n]}<small>${player.runs[n]?'להמשיך':j===2?'חזרה':ids(n).length+' מילים'}</small></button>`}).join('')}<p class="quiet">אפשר לבחור כל משימה</p>`)
}
function start(n){
 section=Math.floor(n/3);player.current=n
 let words=ids(n),review=n%3===2
 if(!player.runs[n]){
 let q=[]
 if(!review)for(let k of words)q.push({k,type:'learn'})
 for(let type of review?['reverse','spell']:['listen','reverse']){
 for(let k of shuffle(words).slice(0,type==='spell'?2:words.length)){
 const pool=words.length>=3?words:ids(n+1)
 q.push({k,type,choices:shuffle([k,...shuffle(pool.filter(a=>a!==k)).slice(0,2)])})
 }}
 if(!review)q.push({type:"kite",k:words[0],targets:shuffle(words),choices:shuffle(words),caught:[]})
 if(review)q.push({type:'delivery',k:tasks[section][2][0],choices:shuffle(tasks[section][3])})
 player.runs[n]={q,i:0}
 }
 save()
 panel(mini+'<h2>'+missions[n]+'</h2><p>'+stories[n]+'</p><div class="hint">'+words.map(k=>data[k].en).join(' • ')+'</div><div class="row">'+back+'<button class="gold" onclick="play()">קדימה ◀</button></div>')
}
const tasks=[
 ['It is cold. Bring the coat and boots.','קר. צריך להביא את המעיל ואת המגפיים.',['coat','boots'],['coat','boots','shirt','socks']],
 ['It is sunny. Find the sky and the word sunny.','יום שמשי. מצאו את השמיים ואת המילה שמשי.',['sky','sunny'],['sky','sunny','snow','dress']],
 ['Find the children near the park.','מצאו את הילדים ואת הפארק שלידם.',['children','park'],['children','park','game','basketball']],
 ['Fly a kite. And read a book.','העיפו עפיפון ואז קראו ספר.',['fly_a_kite','read_a_book'],['fly_a_kite','read_a_book','sleep','climb']],
 ['Bring ice cream to Mother.','הביאו גלידה לאמא.',['ice_cream','mother'],['ice_cream','mother','father','eat']],
 ['Find the picture of the pool.','מצאו את התמונה ואת הבריכה.',['picture','pool'],['picture','pool','mouth','nose']]
]
function say(t){
 if(!speech){$('audioMsg').textContent='אין שמע בדפדפן הזה';return}
 speech.cancel();let u=new SpeechSynthesisUtterance(t),stamp=token
 u.lang='en-US';u.rate=.78
 u.onerror=e=>{if(stamp===token&&$('audioMsg')&&!['interrupted','canceled'].includes(e.error))$('audioMsg').textContent='השמע לא זמין כרגע. אפשר להמשיך בקריאה.'}
 speech.speak(u)
}



