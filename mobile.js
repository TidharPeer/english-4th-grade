let installOffer=null,offlineMessage='בודקים את מצב המשחק…'
const portable=location.protocol==='file:'
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
const mobileButton='<button class="phoneTools" onclick="mobileMenu()">התקנה וגיבוי</button>'
const parentsButton='<button class="parentsLink" onclick="parentsInfo()">מידע להורים</button>'
function parentsInfo(){
 pendingGame=null
 panel(`<div class="between">${back}<button class="pale" onclick="players()">בחירת שחקן</button></div>
 <article id="parentsGuide">
 <div class="parentsIntro">${mini}
 <h2 tabindex="-1">מידע להורים</h2>
 <p>ב־<bdi>Sky Post</bdi> ילדי כיתה ד׳ מתרגלים אוצר מילים באנגלית דרך משחק. התרגול מבוסס על יחידות 1–5 בספר <bdi>Jet 2</bdi>.</p></div>
 <h3>איך מתחילים היום?</h3>
 <p>בחרו כינוי לכל ילד או ילדה. במסך הבית לחצו על ״עולמות״ ובחרו את היחידה שלומדים בכיתה. שחקנים חדשים מתחילים ביחידה 2.</p>
 <p>פנו 5–10 דקות ל״מסע היומי שלי״. מכירים שש מילים, בוחרים משחק ומסיימים בתרגול קצר של האזנה, תרגום מעברית לאנגלית, איות ומשפטים.</p>
 <details><summary>מה עושים כשנתקלים במילה חדשה?</summary>
 <p>אפשר להיעזר בתרגום לעברית ולשמוע את ההגייה באנגלית. במילון יש ${Object.keys(data).length} מילים וביטויים. לקראת מבחן אפשר לסמן מילים ולתרגל רק אותן.</p>
 <p>בקשו מהילדים לבחור מילה שלמדו היום. אם בחרו <bdi lang="en">cloud</bdi>, שאלו למחרת ״איך אומרים ענן באנגלית?״ ותנו להם רגע להיזכר לפני שמגלים את התשובה.</p></details>
 <details><summary>איך יודעים מה כדאי לתרגל שוב?</summary>
 <p>המשחק נותן עדיפות למילים שדרשו עזרה ולמילים שהגיע הזמן לחזור עליהן. הצלחות עצמאיות בימים שונים מרחיקות בהדרגה את החזרה הבאה.</p>
 <p>במסך ״מילים״ אפשר לראות יחד אילו מילים זקוקות לחיזוק. כדי שמילה תגיע לדרגת ״אלופה״ צריך להצליח בכמה סוגי תרגול לאורך שבוע לפחות.</p></details>
 <details><summary>מה הילדים מרוויחים במשחק?</summary>
 <p>ב־${titles.length} משחקים שונים הילדים מטיסים את פיפ, צוללים בלגונה ומטפסים במגדל הקרח. במסע בין האיים הם משלימים משימות, צוברים נקודות ניסיון ומגדלים חבר קטן.</p>
 <p>בכוכבים שמרוויחים אפשר לקנות כלי טיס עם יכולות מיוחדות, אתגרי טיסה, חברי צוות שנותנים בונוס בכל משחק, שמיים חדשים, דמויות ושובלים. אין צורך בכסף אמיתי.</p></details>
 <details><summary>איפה נשמרת ההתקדמות?</summary>
 <p>לכל כינוי שמירה נפרדת בדפדפן במכשיר הזה. אין צורך בחשבון וכל מי שמשתמש באותו דפדפן יכול לפתוח את השמירות. לכן כדאי לבחור כינוי בלי שם מלא.</p>
 <p>לפני מחיקת נתוני האתר או מעבר למכשיר אחר, הורידו גיבוי לכל שחקן דרך ״התקנה וגיבוי״. ייבוא הגיבוי יוצר עותק חדש. אין סנכרון אוטומטי בין מכשירים.</p></details>
 <details><summary>אפשר לשחק גם בלי אינטרנט?</summary>
 <p>כן. בגרסת האתר פתחו את ״התקנה וגיבוי״ בזמן שיש חיבור לרשת. אחרי ההתקנה פתחו את המשחק והמתינו להודעה שהוא מוכן לשימוש ללא אינטרנט. כדי לשמוע אנגלית בלי חיבור לרשת, יש לוודא שבמכשיר מותקן קול באנגלית.</p></details>
 </article><div class="row">${mobileButton}${back}</div>`)
 $('parentsGuide').querySelector('h2').focus({preventScroll:true})
}
function reportOffline(msg){
 offlineMessage=msg
 if($('offlineInfo'))$('offlineInfo').textContent=msg
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installOffer=e;if($('installNow'))$('installNow').hidden=false})
addEventListener('appinstalled',()=>{installOffer=null;if($('installNow'))mobileMenu()})
async function prepareOffline(){
 if(portable)return reportOffline('הקובץ הזה פועל גם ללא אינטרנט. להתקנה בטלפון פותחים את גרסת האתר בקישור מאובטח.')
 if(!isSecureContext||!navigator.serviceWorker)return reportOffline('כדי לשמור את המשחק במכשיר יש לפתוח את האתר בדפדפן שתומך בהתקנה, דרך HTTPS.')
 try{
 const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
 reportOffline('שומרים את המשחק במכשיר. כדאי להשאיר את הדף פתוח עד לסיום.')
 function monitor(){
 const worker=reg.installing
 if(worker)worker.addEventListener('statechange',()=>{
 if(worker.state==='redundant'&&!reg.active)reportOffline('ההורדה נכשלה. בדקו שיש מספיק מקום וחיבור לרשת ורעננו.')
 if(worker.state==='installed'&&reg.active)reportOffline('גרסה חדשה מוכנה. סגרו את כל חלונות המשחק ופתחו מחדש.')
 })
 }
 monitor();reg.addEventListener('updatefound',monitor)
 await navigator.serviceWorker.ready
 reportOffline(reg.waiting?'עדכון מוכן. סגרו את המשחק ופתחו שוב.':'✓ המשחק מוכן גם ללא אינטרנט')
 }catch{reportOffline('לא הצלחנו להכין את המשחק לשימוש ללא אינטרנט. נסו שוב כשיש חיבור לרשת.')}
}
async function installNow(){
 if(!installOffer)return
 const offer=installOffer;installOffer=null;$('installNow').hidden=true
 try{await offer.prompt();await offer.userChoice}catch{reportOffline('נסו התקנה דרך תפריט הדפדפן.')}
}
async function fullPlay(){
 try{
 if(document.fullscreenElement)await document.exitFullscreen()
 else await document.documentElement.requestFullscreen()
 }catch{if($('fullPlay'))$('fullPlay').textContent='מסך מלא לא זמין בדפדפן הזה'}
}
addEventListener('fullscreenchange',()=>{if($('fullPlay'))$('fullPlay').textContent=document.fullscreenElement?'יציאה ממסך מלא':'מסך מלא'})
function mobileMenu(){
 pendingGame=null
 panel(`<div class="between">${back}<button class="pale" onclick="players()">שחקנים</button></div>
 <h2>המשחק שלי במכשיר</h2><div class="offlineInfo" id="offlineInfo" role="status">${offlineMessage}</div>
 <div class="row"><button id="installNow" class="gold" onclick="installNow()" ${installOffer?'':'hidden'}>התקנה</button>
 <button id="fullPlay" class="pale" onclick="fullPlay()" ${document.fullscreenEnabled?'':'hidden'}>${document.fullscreenElement?'יציאה ממסך מלא':'מסך מלא'}</button></div>
 ${installed()?'<p>המשחק מותקן</p>':portable?'':'<p class="quiet">באייפון: בספארי בוחרים שיתוף ואז הוספה למסך הבית. באנדרואיד: בתפריט כרום בוחרים הוספה למסך הבית והתקנה.</p>'}
 <p class="quiet">שמיעת אנגלית ללא אינטרנט תלויה בקול אנגלי שמותקן במכשיר.</p>
 <h2>העברת שחקן</h2><p class="quiet">בוחרים שחקן להורדה. במכשיר השני פותחים את המשחק ובוחרים את הקובץ. הייבוא יוצר עותק נפרד. אין סנכרון אוטומטי.</p>
 <div id="backups">${profiles().map(id=>{const p=read(id);return `<button class="wide pale" onclick="exportSave('${id}')">${esc(p.avatar)} ${esc(p.name)}<small>הורדת גיבוי ↓</small></button>`}).join('')}</div>
 <label class="filePick">ייבוא שחקן מקובץ<input id="saveFile" type="file" accept=".json,application/json" onchange="loadSave(this)"></label>
 <div role="status" id="fileNote"></div><p class="quiet">הקובץ מכיל כינוי והתקדמות אישית. שתפו אותו רק עם מי שצריך.</p>`)
}
function exportSave(id){
 const p=read(id)
 if(!p)return
 const now=new Date().toISOString()
 const file=new Blob([JSON.stringify({format:'SkyPost.player',version:1,created:now,profile:p})],{type:'application/json'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(file)
 a.download='SkyPost-'+p.name.replace(/[^a-z0-9א-ת_-]/gi,'_')+'-'+now.slice(0,19).replaceAll(':','-')+'.json'
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 $('fileNote').textContent='הגיבוי נשלח להורדה. בדקו את תיקיית ההורדות.'
}
function validateProfile(payload){
 const check=ok=>{if(!ok)throw Error('invalid')}
 const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o)
 const num=n=>Number.isSafeInteger(n)&&n>=0
 const id=k=>typeof k==='string'&&Object.hasOwn(data,k)
 const list=(a,f=id)=>Array.isArray(a)&&a.every(f)
 const zone=n=>num(n)&&n<6
 const mission=n=>num(n)&&n<18
 const game=n=>num(n)&&n<titles.length
 check(payload?.format==='SkyPost.player'&&payload.version===1)
 const p=payload.profile
 check(obj(p)&&p.v===1&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=12)
 // Reject markup and prototype keys anywhere, including unrecognised fields.
 function walk(x,d=0){
 check(d<19)
 if(typeof x==='string')check(x.length<=160&&!/[<>&"'`\\]/.test(x))
 else if(typeof x==='number')check(Number.isFinite(x)&&Math.abs(x)<1e15)
 else if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){
 check(!Object.hasOwn(Object.prototype,k)&&/^[a-zA-Z0-9:_-]{1,80}$/.test(k)&&k!=='prototype')
 walk(v,d+1)
 }
 }
 const cleanNames=[]
 function protect(o,k){if(o&&Object.hasOwn(o,k)){check(typeof o[k]==='string'&&o[k].length<=12);cleanNames.push([o,k,o[k]]);o[k]=''}}
 protect(p,'name');protect(p.journey,'name')
 for(const w of Object.values(p.worldSaves||{}))protect(w?.journey,'name')
 walk(p)
 for(const [o,k,v] of cleanNames)o[k]=v
 check([...symbols,...goods.map(g=>g[0])].includes(p.avatar)&&(!p.original||symbols.includes(p.original)))
 check(!('unit' in p)||[1,2,3,4,5].includes(p.unit))
 for(const k of ['stars','dragonXP','trail'])if(k in p)check(num(p[k]))
 for(const k of ['fav','test'])if(k in p)check(list(p[k]))
 if('reading' in p)check(list(p.reading,zone))
 if('owned' in p)check(list(p.owned,n=>num(n)&&n<goods.length))
 check(obj(p.words))
 for(const [k,s] of Object.entries(p.words))check(id(k)&&obj(s))
 if('unlocks' in p)check(list(p.unlocks,k=>typeof k==='string'&&!!hangarItem(k)))
 if('hangar' in p){
 check(obj(p.hangar))
 for(const [slot,id] of Object.entries(p.hangar))check((['craft','sky','course','crew'].includes(slot)||/^game(?:[0-35-9]|10|11)$/.test(slot))&&p.unlocks?.includes(id)&&hangarItem(id)?.slot===slot)
 }
 if(p.pace)check(Object.values(p.pace).every(v=>num(v)&&v<3))
 if('learning' in p){
 check(obj(p.learning))
 for(const [k,s] of Object.entries(p.learning))check(id(k)&&obj(s)&&obj(s.skills)&&Object.values(s.skills).every(num)&&list(s.days,num)&&num(s.hits)&&num(s.chain)&&num(s.help)&&num(s.errors))
 }
 function validateWorld(w){
 check(obj(w)&&list(w.done,mission)&&obj(w.runs))
 check(w.current===null||mission(w.current)&&!!w.runs[w.current])
 for(const field of ['scores','fishBest','arcBest','rushBest'])if(field in w)check(obj(w[field])&&Object.values(w[field]).every(num))
 for(const field of ['zone','reef'])if(field in w)check(zone(w[field]))
 for(const [n,r] of Object.entries(w.runs)){
 check(mission(+n)&&obj(r)&&Array.isArray(r.q)&&num(r.i)&&r.i<r.q.length)
 for(const q of r.q){
 check(obj(q)&&id(q.k)&&['learn','listen','reverse','spell','delivery','kite'].includes(q.type))
 if(q.type==='kite')check(list(q.targets)&&list(q.caught)&&q.caught.length<q.targets.length)
 if(q.type!=='learn')check(list(q.choices))
 }
 }
 if(!('journey' in w))return
 const j=w.journey
 check(obj(j)&&num(j.xp)&&num(j.fed)&&num(j.energy)&&typeof j.name==='string'&&num(j.frame))
 check(list(j.islands,zone)&&list(j.bosses,x=>x===0||x===1)&&list(j.seen)&&list(j.hard)&&list(j.prizes,num))
 const d=j.day;if(!d)return
 check(obj(d)&&typeof d.id==='string'&&list(d.words)&&list(d.games,game)&&list(d.review)&&list(d.list))
 const l=d.lesson;if(!l)return
 check(obj(l)&&list(l.words)&&l.words.length===6&&num(l.at)&&Array.isArray(l.queue)&&l.at<=l.queue.length&&(l.game===null||game(l.game)))
 for(const q of l.queue)check(obj(q)&&id(q.k)&&examples[q.k]&&Object.hasOwn(modes,q.m))
 }
 validateWorld(p)
 if(p.worldSaves!==undefined){
 check(obj(p.worldSaves))
 for(const [n,w] of Object.entries(p.worldSaves)){
 check(/^[1-5]$/.test(n)&&obj(w)&&Object.keys(w).every(k=>localFields.includes(k)))
 validateWorld(w)
 }
 }
 for(const k of ['played','pace'])if(k in p)check(obj(p[k])&&Object.values(p[k]).every(num))
 return p
}
async function loadSave(input){
 const file=input.files[0],out=$('fileNote')
 if(!file)return
 input.value=''
 let copy
 try{
 if(file.size>2000000)throw Error()
 copy=validateProfile(JSON.parse(await file.text()))
 }catch{out.textContent='הקובץ לא תקין או לא מתאים לגרסה הזאת. לא שינינו את השמירות.';return}
 if(!out.isConnected)return
 const names=profiles().map(k=>read(k).name)
 const original=copy.name
 let n=2
 while(names.includes(copy.name)){let tail=' '+n++;copy.name=original.slice(0,12-tail.length)+tail}
 out.textContent='ליצור עותק בשם '+copy.name+'? '
 const ok=document.createElement('button');ok.className='pale';ok.textContent='אישור ייבוא'
 ok.onclick=()=>{
 ok.disabled=true
 try{
 const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 if(localStorage.getItem(prefix+id)!==null||memory[id])throw Error()
 copy.rev=1;localStorage.setItem(prefix+id,JSON.stringify(copy))
 players()
 }catch{out.textContent='הייבוא נכשל. בדקו שיש מספיק מקום במכשיר.'}
 }
 out.append(ok)
}
prepareOffline()
