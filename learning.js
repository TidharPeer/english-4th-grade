// Evidence is stored per local player. Old totals cannot prove independent recall.
const ranks=['חדשה','לחיזוק','בלמידה','מוכרת','אלופה']
const modes={listen:'האזנה',reverse:'מעברית לאנגלית',spell:'איות',sentence:'משפטים'}
const dayIndex=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function prior(k){
 const old=player?.words[k],hard=player?.journey?.hard?.includes(k)
 return player?.learning?.[k]||{seen:!!(old||hard||player?.journey?.seen?.includes(k)),hits:0,chain:0,errors:hard?1:0,help:0,days:[],skills:{},due:old?.due?dayIndex()+Math.ceil((old.due-Date.now())/86400000):0}
}
function rank(k){
 const s=prior(k)
 if(!s.seen)return 0
 if(!s.chain&&(s.errors||s.help))return 1
 if(s.chain<3)return 2
 if(s.days.length>=3&&s.days.at(-1)-s.days[0]>=7&&s.recall>=s.days[0]&&Object.keys(s.skills).length>=2)return 4
 return 3
}
function record(k,skill,outcome){
 if(!player||!data[k])return
 const s=prior(k),now=dayIndex()
 player.learning??={};player.learning[k]=s;s.seen=true
 if(outcome==='pass'){
 s.hits++;s.chain++;s.skills[skill]=(s.skills[skill]||0)+1
 if(['reverse','spell'].includes(skill))s.recall=now
 if(!s.days.includes(now)){
 s.days.push(now)
 if(s.days.length>5)s.days.splice(1,1)
 }
 if(!s.due||s.due<=now)s.due=now+[1,3,7,14][Math.min(3,s.days.length-1)]
 if(player.journey)player.journey.hard=player.journey.hard.filter(x=>x!==k)
 }else if(outcome==='miss'||outcome==='help'){
 s[outcome==='miss'?'errors':'help']++;s.chain=0;s.days=[];s.due=now;delete s.recall
 }
}
function priority(k){
 const s=prior(k),r=rank(k)
 return r===1?90:r===0?45:s.due<=dayIndex()?65:20-r
}
function adaptive(pool){return shuffle(pool).sort((a,b)=>priority(b)-priority(a))}
function dailyWords(){
 let ordered=adaptive(keys),fresh=ordered.filter(k=>!rank(k)),known=ordered.filter(rank)
 return [...new Set([...known.slice(0,4),...fresh.slice(0,2),...ordered])].slice(0,6)
}
function illustration(k){
 const i=data[k].tile,cell=i%16; if(i<0)return '<span class="vocabArt symbol">'+data[k].icon+'</span>'
 return `<span class="vocabArt" style="background-image:var(--sheet${Math.floor(i/16)});background-position:${cell%4*100/3}% ${Math.floor(cell/4)*100/3}%"></span>`
}
function learnLogin(dest){
 if(player)return true
 pendingGame=dest;players();return false
}
function book(filter=-1){
 if(!learnLogin('book'))return
 pendingGame=null
 const count=r=>keys.filter(k=>rank(k)===r).length
 const shown=adaptive(keys).filter(k=>filter<0||rank(k)===filter)
 render(`<section class="panel album"><div class="between"><h2>אלבום המילים · ${unit}</h2>${back}</div>
 <div class="row"><button class="gold" onclick="daily()">המסע היומי</button><button class="pale" onclick="dictionary()">מילון ומבחנים</button><b>◆ ${count(4)} מתוך ${keys.length}</b></div>
 <div class="row filters">${['הכול',...ranks].map((s,i)=>`<button class="r${i-1}" aria-pressed="${filter===i-1}" onclick="book(${i-1})">${s} · ${i?count(i-1):46}</button>`).join('')}</div>
 <p class="quiet">כדי לזכות בתג יהלום צריך לזכור מילה בלי עזרה בשלושה ימים שונים לאורך שבוע לפחות, כולל איות או תרגום לאנגלית.</p>
 <div class="shelf">${shown.map(k=>`<button class="card r${rank(k)}" onclick="wordPage('${k}',${filter})">${illustration(k)}<strong dir="ltr">${data[k].en}</strong><span>${data[k].he}</span><small>${rank(k)===4?'◆ ':''}${ranks[rank(k)]}</small></button>`).join('')}</div>${shown.length?'':'עדיין אין כאן מילים. אפשר להמשיך במסע היומי.'}</section>`)
}
function wordPage(k,filter=-1){
 const s=prior(k),w=data[k],r=rank(k)
 panel(`<div class="between"><button onclick="book(${filter})">לאלבום</button><b>${r===4?'◆ ':''}${ranks[r]}</b></div>
 ${illustration(k)}<h2 dir="ltr">${w.en}</h2><p>${w.he}</p><button class="pale" onclick="say('${w.en}')">לשמיעה ♫</button><div id="audioMsg"></div>
 <p class="quiet">הצלחות עצמאיות: ${s.hits} · ${!s.seen?'מילה חדשה':s.due<=dayIndex()?'זמן לחזרה':'חזרה בעוד '+(s.due-dayIndex())+' ימים'}</p>
 <div class="row">${Object.keys(modes).map(m=>`<button class="pale" onclick="drill('${k}','${m}')">${modes[m]}</button>`).join('')}</div><p></p><button class="gold" onclick="daily()">המסע היומי</button><button class="pale" onclick="dictionary()">מילון ומבחנים</button>`)
}
function dailyPlan(){
 const p=prog()
 if(!p.day.lesson){
 const words=dailyWords()
 p.day.lesson={words,at:0,game:null,queue:[],solo:0}
 save()
 }
 return p.day.lesson
}
let specialPool=null,drillState=null
function daily(){
 if(!learnLogin('daily'))return
 pendingGame=null
 const d=dailyPlan(),done=d.finished
 const games=Object.keys(titles).map(Number).sort((a,b)=>(player.played?.[b]||0)-(player.played?.[a]||0))
 panel(`<div class="between">${back}<button onclick="book()">לאלבום</button></div><h2>המסע שלי היום</h2>
 <p>${done?'כל הכבוד! המסע הושלם':d.game===null?'מכירים את המילים ובוחרים משחק':'האתגר המסכם'}</p>
 <div class="learnSix">${d.words.map(k=>`<button class="r${rank(k)}" onclick="say('${data[k].en}')">${illustration(k)}<b dir="ltr">${data[k].en}</b><span>${data[k].he}</span></button>`).join('')}</div><div id="audioMsg"></div>
 ${done?`<p>${d.solo} הצלחות ללא עזרה מתוך ${d.queue.length}</p><p>קיבלת 15 כוכבים ו־30 XP</p>${mapBtn}`:d.game===null?`<p class="quiet">כ־5–10 דקות • המשחקים ששיחקת בהם הכי הרבה מופיעים ראשונים</p><div class="row">${games.map(i=>`<button class="pale" onclick="dailyGame(${i})">${titles[i]}</button>`).join('')}</div>`:`<progress max="${d.queue.length}" value="${d.at}"></progress><button class="gold" onclick="nextDrill()">${d.at?'להמשיך':'מתחילים'}</button>`}`)
}
function dailyGame(i){
 let d=dailyPlan()
 if(d.game!==null)return daily()
 specialPool=d.words.slice()
 try{launchZone(i,Math.floor((data[d.words[0]].set-1)/2))}finally{specialPool=null}
}
function dailyFinish(i,session){
 if(!session?.dailyId||session.mixed)return ''
 if(session.dailyId!==today())return '<p>יום חדש התחיל</p>'
 const d=dailyPlan()
 if(d.game!==null)return ''
 d.game=i
 const w=adaptive(d.words)
 d.queue=w.map((k,n)=>({k,m:['listen','reverse','spell','sentence','reverse','listen'][n]}))
 d.queue.push({k:w[0],m:'spell'},{k:w[1],m:'sentence'})
 return '<button class="gold" onclick="nextDrill()">לאתגר המסכם</button>'
}
function nextDrill(){
 const d=dailyPlan()
 if(d.finished||!d.queue.length)return daily()
 const q=d.queue[d.at]
 drill(q.k,q.m,true)
}
function drill(k,m,isDaily=false){
 const d=isDaily?dailyPlan():null,w=data[k],sentence=m==='sentence',build=sentence||m==='spell'
 const answer=sentence?examples[k][0]:w.en
 const s=drillState={k,m,isDaily,id:today(),used:[],done:false,answer,help:d?.queue[d.at].help||false}
 const bits=sentence?answer.split(' '):[...answer]
 s.tiles=shuffle(bits)
 if(s.tiles.join()===bits.join())s.tiles.push(s.tiles.shift())
 const opts=shuffle([k,...shuffle(keys.filter(o=>o!==k&&data[o].he!==w.he)).slice(0,rank(k)>=2?3:2)])
 panel(`<div class="between"><button onclick="${isDaily?'daily()':"wordPage('"+k+"')"}">חזרה</button><b>${modes[m]}</b></div>
 ${d?`<progress value="${d.at}" max="${d.queue.length}"></progress><p>${d.at+1} מתוך ${d.queue.length}</p>`:''}
 ${m==='listen'?'<button class="listenBtn" onclick="listenOnly()">♫<br>לשמיעה</button><p>מה שמעת?</p>':`<h2>${sentence?examples[k][1]:w.he}</h2>`}
 <div id="audioMsg" role="status"></div>
 <div id="exercise">${build?`<p class="quiet">${sentence?'סדרו את המילים למשפט באנגלית':'הרכיבו את המילה באנגלית · ␣ מסמן רווח'}</p>
 <div id="built" dir="ltr" aria-live="polite"></div>
 <div class="row pieces" dir="ltr">${s.tiles.map((x,i)=>`<button onclick="piece(${i})">${x===' '?'␣':x}</button>`).join('')}</div><div class="row"><button class="pale" onclick="piece(-1)">ביטול צעד</button><button class="gold" onclick="gradeDrill(builtText()===drillState.answer)">בדיקה</button></div>`:
 `<div class="answers">${opts.map(o=>`<button onclick="gradeDrill(${o===k},this)">${m==='listen'?data[o].he:data[o].en}</button>`).join('')}</div>`}
 <p></p><button class="pale" onclick="drillHint()">עזרה ותרגום</button></div>
 <div id="drillMsg" role="status" class="hint"></div>`)
 if(m==='listen')listenOnly()
}
function listenOnly(){
 const s=drillState,origin=token
 function fallback(){
 if(origin!==token||s!==drillState||s.done||!$('audioMsg')||!$('drillMsg'))return
 s.reading=true;$('audioMsg').textContent='אין שמע כרגע. אפשר לקרוא: '+s.answer
 }
 if(!speech||!window.SpeechSynthesisUtterance)return fallback()
 speech.cancel()
 const u=new SpeechSynthesisUtterance(s.answer),stamp=token
 u.lang='en-US';u.rate=.78
 u.onend=()=>{s.heard=true}
 u.onerror=e=>{if(stamp===token&&!['interrupted','canceled'].includes(e.error))fallback()}
 u.onstart=()=>{s.started=true}
 speech.speak(u)
 setTimeout(()=>{if(!s.started&&!s.heard)fallback()},2800)
}
function builtText(){
 const s=drillState
 return s.used.map(i=>s.tiles[i]).join(s.m==='sentence'?' ':'')
}
function piece(i){
 const s=drillState
 if(s.done)return
 if(i===-1)s.used.pop()
 else if(!s.used.includes(i))s.used.push(i)
 document.querySelectorAll('.pieces button').forEach((b,j)=>b.disabled=s.used.includes(j))
 $('built').textContent=builtText().replaceAll(' ',s.m==='spell'?'␣':' ')
}
function flagDrill(s,outcome){
 if(!s.help){
 record(s.k,s.m,outcome);s.help=true
 if(s.isDaily&&s.id===today())dailyPlan().queue[dailyPlan().at].help=true
 save()
 }
}
function drillHint(){
 let s=drillState
 if(s.done)return
 flagDrill(s,'help')
 $('drillMsg').textContent=s.answer+' = '+(s.m==='sentence'?examples[s.k][1]:data[s.k].he)
}
function gradeDrill(ok,btn){
 const s=drillState
 if(s.done)return
 if(s.isDaily&&s.id!==today())return daily()
 if(!ok){
 flagDrill(s,'miss')
 if(btn)btn.disabled=true
 $('drillMsg').textContent='ננסה שוב! אפשר לבקש עזרה.'
 return
 }
 s.done=true
 let skill=s.m
 if(skill==='listen'&&(s.reading||!s.heard))skill='read'
 noteWord(s.k,true,skill,s.help)
 let reward=''
 if(s.isDaily){
 const d=dailyPlan()
 if(!s.help)d.solo++
 d.at++
 if(d.at===d.queue.length&&!d.finished){
 d.finished=true;prog().xp+=30;player.stars=(player.stars||0)+15;reward='★ +15 · +30 XP'
 }
 }
 save()
 $('exercise').hidden=true
 $('drillMsg').innerHTML=`${illustration(s.k)}<h2 dir="ltr">${s.answer}</h2><p>${s.m==='sentence'?examples[s.k][1]:data[s.k].he}</p><p>${reward||'כל הכבוד!'}</p><button class="gold" onclick="${s.isDaily?'nextDrill()':"wordPage('"+s.k+"')"}">המשך</button>`
 if(player.sound!==false)say(s.answer)
}

