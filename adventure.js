// Unit 2 adventure. Lazy initialization preserves v1 local profiles.
let challenge=null
const islandGames=[4,0,1,3,2,5]
const stageNames=['ביצת שמיים','גור עננים','שועל מעופף','שומר השמיים']
const portrait=(sheet,i,cls='')=>'<span class="portrait '+cls+'" style="background-image:var(--'+sheet+');background-position:'+pos(i)+'"></span>'
const mapBtn='<button class="pale" onclick="journey()">מפת ההרפתקה</button>'
function today(){
 const d=new Date()
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
}
function prog(){
 const p=player.journey??={xp:0,energy:1,fed:0,name:'',islands:[],bosses:[],seen:[],hard:[],prizes:[],frame:0}
 if(p.day?.id!==today()){
 const weak=adaptive(keys).filter(k=>rank(k)===1||rank(k)>1&&prior(k).due<=dayIndex())
 p.day={id:today(),games:[],words:[],review:[],list:[...new Set([...p.hard,...weak,...shuffle(p.seen),...shuffle(keys)])].filter(k=>data[k]?.unit===unit).slice(0,3),claimed:false}
 }
 return p
}
function noteWord(k,ok,skill='read',assisted=false){
 if(!data[k])return
 record(k,skill,skill==='exposure'?'view':assisted?'help':ok?'pass':'miss')
 const p=prog()
 if(!ok){
 if(!p.hard.includes(k))p.hard.push(k)
 return
 }
 if(!p.day.words.includes(k))p.day.words.push(k)
 if(!p.seen.includes(k)){p.seen.push(k);p.energy++}
}
const level=p=>1+Math.floor(p.xp/60)
const form=p=>!p.name?0:p.fed>=9&&p.bosses.length===2?3:p.fed>=3?2:1
const dailyReady=d=>d.games.length>=2&&d.words.length>=6&&d.review.length>=3
function completeGame(game,z){
 const session=game>=6?rush:game===4?flight:game===5?sea:arc
 const nextLearn=session?.mixed?'<button class="gold" onclick="testMenu()">למבחן שלי</button>':dailyFinish(game,session)
 player.played??={};player.played[game]=(player.played[game]||0)+1
 const p=prog(),old=level(p),first=!session?.dailyId&&!p.islands.includes(z)
 if(first)p.islands.push(z)
 if(!p.day.games.includes(game))p.day.games.push(game)
 const crew=player.hangar?.crew
 const gain=(first?40:20)+(crew==='scout'?10:['chef','pirate'].includes(crew)?5:0),food=['snack','chef'].includes(crew)?3:2
 if(crew==='pirate')player.stars=(player.stars||0)+3
 if(crew==='keeper')player.stars=(player.stars||0)+5
 const partner=crew?hangarItem(crew):null
 p.xp+=gain;p.energy+=food
 save()
 return nextLearn+'<div class="xpStrip"><strong>+'+gain+' XP · '+food+' מנות מזון</strong>'+(partner?'<div class="crewReward">'+partner.icon+partner.name+' · '+({chef:'מנת מזון נוספת ו־5 נקודות ניסיון',pirate:'3 כוכבים ו־5 נקודות ניסיון',keeper:'5 כוכבים נוספים',scout:'כולל 10 נקודות ניסיון נוספות',snack:'כולל מנת מזון נוספת'})[crew]+'</div>':'')+(first?'<p>האי נוסף למפה שלך!</p>':'')+(old<level(p)?'<p>עלית לדרגה '+level(p)+'!</p>':'')+mapBtn+'</div>'
}
function journey(){
 if(!player){pendingGame='journey';return players()}
 pendingGame=null;challenge=null
 const p=prog(),d=p.day
 save()
 let spots=[[25,83],[74,83],[74,50],[25,50],[25,17],[74,17]]
 const nodes=spots.map(([x,y],i)=>`<button class="isle ${p.islands.includes(i)?'cleared':''}" style="left:${x}%;top:${y}%" onclick="island(${i})"><b>${i+1}</b><span>${themes[i].split(' ').slice(1).join(' ')}</span></button>`).join('')
 const task=(txt,n,total)=>`<div class="quest"><span>${txt}</span><b dir="ltr">${Math.min(n,total)} / ${total}</b></div>`
 render(`<div id="journey"><div class="mapWindow"><div id="islands">${nodes}
 <button class="secret" aria-label="מערה סודית" onclick="secretCove()">✦</button></div></div>
 <aside><div class="between"><button onclick="worldsHub()">יחידה ${unit}</button><b>דרגה ${level(p)}</b><span dir="ltr">${p.xp} XP · ★ ${player.stars||0}</span></div>
 <progress max="60" value="${p.xp%60}"></progress>
 <button class="petCard" onclick="petHouse()">${portrait('pet',form(p),'ring'+p.frame)}<span>${p.name?esc(p.name):'מי מסתתר בביצה?'}<small>${p.name?'מזון זמין: '+p.energy:'לחיצה לבקיעה'}</small></span>◀</button>
 <button class="dailyLink" onclick="daily()">המסע היומי שלי</button><h3>משימות היום</h3>
 ${task('לסיים שני משחקים שונים',d.games.length,2)}
 ${task('לתרגל שש מילים שונות',d.words.length,6)}
 ${task('להשלים את אתגר החזרה',d.review.length,3)}
 <div class="dailyButtons"><button class="pale" onclick="startTrial(-1)">אתגר החזרה</button><button class="chest" onclick="openChest()">${portrait('loot',d.claimed?1:0)}${d.claimed?'נפתחה':dailyReady(d)?'לפתוח!':'תיבה'}</button></div>
 <h3>שומרי האיים · <b dir="ltr">${p.islands.length}/6</b></h3><div class="quiet">${level(p)<2?"בדרגה 2 השועל יוכל להסתיר תשובה שגויה":level(p)<3?"בדרגה 3 תיפתח המערה הסודית":"חפשו כוכב נסתר במפה"}</div>
 <div class="guardians">${[0,1].map(i=>`<button onclick="startTrial(${i})">${guardian(i)}${p.bosses.includes(i)?'ניצחת!':canFight(p,i)?'לאתגר':(i?'6 איים':'3 איים')}</button>`).join('')}</div>
 <div class="row"><button onclick="arcade()">משחקים</button>${shopBtn}</div></aside></div>`)
}
function island(i){
 const g=islandGames[i]
 panel('<h2>'+themes[i]+'</h2><p>'+ids(i*3+2).map(k=>data[k].en).join(' · ')+'</p><p>סיימו משחק אחד כדי לסמן את האי במפה</p><button class="gold" onclick="launchZone('+g+','+i+')">'+titles[g]+'</button><p></p><div class="row">'+titles.map((name,m)=>m===g?'':'<button class="pale" onclick="launchZone('+m+','+i+')">'+name+'</button>').join('')+'</div><p></p>'+mapBtn)
}
function launchZone(g,z){if(g>=6)return startRush(g,z);if(g===4)takeoff(z);else if(g===5)dive(z);else beginArc(g,z)}
function secretCove(){
 const p=prog(),ready=level(p)>=3
 if(ready&&!p.secret){p.secret=true;bank(25)}
 panel(portrait('loot',ready?1:0,'large')+'<h2>מערת הכוכבים</h2><p>'+(ready?'מצאת את המטמון הסודי! 25 כוכבים חד־פעמיים':'המערה תיפתח בדרגה 3')+'</p>'+mapBtn)
}
function petHouse(msg=''){
 const p=prog(),stage=form(p)
 panel(portrait('pet',stage,'large ring'+p.frame)+'<h2>'+esc(p.name||stageNames[stage])+'</h2><p>'+msg+'</p>'+(stage?
 '<p>'+stageNames[stage]+' · '+p.energy+' מנות מזון</p><p>'+(stage===1?'כדי לעוף צריך לאכול 3 פעמים':stage===2?'כדי להפוך לשומר צריך לאכול 9 פעמים ולנצח את שני השומרים':'הגעת לצורה הסופית!')+'</p><p>האכלות: '+p.fed+'</p><button class="gold" '+(!p.energy?'disabled':'')+' onclick="feedPet()">להאכיל</button>':
 '<form onsubmit="hatch(event)"><p>איך נקרא לחבר החדש?</p><input id="petName" required maxlength="12" placeholder="שם לחבר"><p></p><button class="gold">לבקוע!</button></form>')+
 '<p></p><div class="row">'+[0,...p.prizes].map(i=>'<button class="swatch ring'+i+'" aria-label="מסגרת '+i+'" onclick="wearFrame('+i+')">✦</button>').join('')+'</div><p></p>'+mapBtn)
}
function hatch(e){e.preventDefault();const n=$('petName').value.trim();if(!n)return;prog().name=n;save();petHouse('איזה כיף להיפגש!')}
function feedPet(){
 const p=prog();if(p.energy<1||!p.name)return
 const before=form(p);p.fed++;p.energy--;save();petHouse(before!==form(p)?'התפתחתי!':'טעים! תודה!')
}
function wearFrame(i){prog().frame=i;save();petHouse()}
const frames=['רגילה','זהב','אוקיינוס','ורדים','אור כוכבים','יער','שקיעה']
function openChest(){
 const p=prog(),d=p.day
 if(!dailyReady(d)||d.claimed)return panel(portrait('loot',d.claimed?1:0,'large')+'<p>'+(d.claimed?'כבר פתחת את התיבה היום':'כדי לפתוח את התיבה יש להשלים את שלוש משימות היום')+'</p>'+mapBtn)
 d.claimed=true
 let i=shuffle([1,2,3,4,5,6].filter(i=>!p.prizes.includes(i)))[0]
 if(i){p.prizes.push(i);p.frame=i}
 p.xp+=20;bank(20)
 panel(portrait('loot',1,'large')+'<h2>20 כוכבים ו־20 XP!</h2><p>'+(i?'מסגרת חדשה לחבר שלך: '+frames[i]:'כל המסגרות כבר באוסף שלך')+'</p>'+mapBtn)
}
function canFight(p,i){return i===0?p.islands.length>=3:p.islands.length===6&&p.bosses.includes(0)}
function startTrial(i){
 const p=prog(),daily=i<0
 if(!daily&&!canFight(p,i))return panel(guardian(i,'large')+'<p>'+(i?'השלימו שישה איים ונצחו את שומר העננים':'השלימו שלושה איים שונים')+'</p>'+mapBtn)
 const list=daily?p.day.list.filter(k=>!p.day.review.includes(k)):shuffle(p.islands.flatMap(z=>shuffle(ids(z*3+2)).slice(0,2)))
 if(!list.length)return panel('<h2>החזרה היומית הושלמה!</h2>'+mapBtn)
 challenge={i,list,at:0,day:p.day.id}
 trialRound()
}
function trialRound(){
 const c=challenge,p=prog(),daily=c.i<0
 if(c.day!==p.day.id&&daily)return journey()
 if(c.at===c.list.length){
 const first=!daily&&!p.bosses.includes(c.i)
 if(first){p.bosses.push(c.i);p.xp+=60;p.energy+=3;bank(40)}
 panel(portrait(daily?'pet':'loot',daily?form(p):1,'large')+'<h2>'+(daily?'סיימת את החזרה!':'השומר פתח את השער!')+'</h2><p>'+(first&&c.i===1?'★ '+world.prize+' · ':'')+(first?'40 כוכבים · 60 XP · 3 מנות מזון':'כל הכבוד!')+'</p>'+mapBtn)
 challenge=null;return
 }
 const k=c.list[c.at],w=data[k],mode=daily?c.at%2:c.at%3
 c.busy=false;c.key=k;c.mode=mode;c.help=!!c.usedHint
 c.options=shuffle([k,...shuffle(keys.filter(x=>x!==k&&data[x].he!==w.he)).slice(0,2)])
 const task=mode===2?'<form onsubmit="event.preventDefault();trialAnswer($(\'spellIt\').value.trim().toLowerCase()===data[challenge.key].en.toLowerCase())"><input id="spellIt" dir="ltr" placeholder="English" autocomplete="off" spellcheck="false"><button class="pale">בדיקה</button></form>':'<div class="row">'+c.options.map((o,j)=>'<button class="pale" onclick="trialAnswer(challenge.options['+j+']===challenge.key)">'+data[o][mode?'en':'he']+'</button>').join('')+'</div>'
 panel('<div class="between">'+mapBtn+'<span>'+(daily?'חזרה יומית':c.i?world.boss:'שומר העננים')+'</span></div>'+(daily?portrait('pet',form(p),'large'):guardian(c.i,'large'))+
 '<progress value="'+c.at+'" max="'+c.list.length+'"></progress><p>'+c.at+' מתוך '+c.list.length+'</p><h2>'+(mode?w.he:w.en)+'</h2><p>'+(mode===2?'כתבו באנגלית או הרכיבו את המילה':mode?'מה המילה באנגלית?':'מה הפירוש בעברית?')+'</p>'+task+
 (mode===2?'<div id="letters" class="row" dir="ltr">'+shuffle([...w.en]).map(l=>'<button onclick="addLetter(this)">'+(l===' '?'␣':l)+'</button>').join('')+'<button onclick="trialRound()">↺</button></div>':'')+
 '<div id="trialFeedback" class="hint" role="status"></div><div class="row" id="tools"><button onclick="if(challenge.mode){challenge.help=true;challenge.usedHint=true}say(data[challenge.key].en)">לשמיעה</button><button onclick="revealTrial()">תרגום</button>'+(level(p)>=2&&!daily&&mode!==2?'<button onclick="removeDecoy(this)">קסם השועל</button>':'')+'</div><div id="audioMsg"></div>')
 if(!mode&&player.sound!==false)say(w.en)
}
function addLetter(btn){$('spellIt').value+=btn.textContent==='␣'?' ':btn.textContent;btn.disabled=true}
function removeDecoy(btn){challenge.help=true;challenge.usedHint=true;
 const j=challenge.options.findIndex(k=>k!==challenge.key)
 $('trialFeedback').closest('section').querySelectorAll('.row')[0].children[j].disabled=true
 btn.disabled=true
}
function revealTrial(){
 challenge.help=true;challenge.usedHint=true
 const w=data[challenge.key];$('trialFeedback').textContent=w.en+' = '+w.he
}
function trialAnswer(ok){
 const c=challenge;if(!c||c.busy)return
 const p=prog(),k=c.key
 if(c.i<0&&p.day.id!==c.day)return journey()
 if(!ok){noteWord(k,false);save();revealTrial();return}
 c.busy=true
 noteWord(k,true,['read','reverse','spell'][c.mode],c.help)
 if(!c.help)p.hard=p.hard.filter(x=>x!==k)
 if(c.i<0&&!p.day.review.includes(k))p.day.review.push(k)
 save();c.at++;c.usedHint=false
 $('trialFeedback').textContent='כל הכבוד! '+data[k].en+' = '+data[k].he
 $('tools').innerHTML='<button class="gold" onclick="trialRound()">המשך</button>'
 document.querySelector('progress').value=c.at;document.querySelector('.portrait.large').animate([{transform:'scale(.85) rotate(-9deg)',filter:'brightness(1.8)'},{transform:'scale(1)'}],460)
 if(player.sound!==false)say(data[k].en)
}

