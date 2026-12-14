let arc=null
const titles=['מרוץ טורבו','אי המטמון','מטבח משוגע','קסם הדרקון','מסלולי טיסה','לגונת המילים','כביש העננים','נהר הפלא','זנב ניאון','מגדל הקרח']
const tips=['עוברים נתיב בחצים או בלחיצה על הכביש. מתחמקים מהמחסומים ואוספים את התרגום הנכון.','הופכים שני קלפים בכל תור. מצאו זוגות באנגלית ובעברית כדי לפתוח את תיבת האוצר.','זוכרים את ההזמנה משמאל לימין. גוררים תוספות אל הפיצה או לוחצים עליהן לפי התרגומים ומגישים לפני שהפיצה מתקררת לקבלת בונוס.','כשהאור הזהוב מגיע לתרגום הנכון לוחצים על כפתור הקסם או על רווח. כל הצלחה מחזקת את הדרקון.']
const pos=i=>['0% 0%','100% 0%','0% 100%','100% 100%'][i]
const shopBtn='<button onclick="shop()">🛍️ חנות</button>'
function arcade(){
 if(!player){pendingGame='arcade';return players()}
 pendingGame=null
 render('<section class="panel" id="arcade"><div class="between">'+back+shopBtn+'<strong>★ '+(player.stars||0)+'</strong></div><button onclick="selectWorld()">עולמות · יחידה '+unit+'</button><h2>אתגרי מיומנות</h2><div class="rushGrid">'+[6,7,8,9].map(rushCard).join('')+'</div><h2>משחקי הפארק</h2><div class="arcgrid">'+[4,5,0,1,2,3].map(i=>`<button onclick="pickGame(${i})"><span class="thumb ${i===4?'sky':i===5?'ocean':''}" style="--pos:${pos(i)}">${i===4?'<span class="coverPip"></span>':i===2?plate(0):art([0,5,0,12,0,8][i])}</span><strong>${titles[i]}</strong></button>`).join('')+'</div><p></p><button class="pale" onclick="practice()">תרגול נוסף</button></section>')
}
function pickGame(i){
 if(i>=6)return panel('<div class="between"><button onclick="arcade()">המשחקים</button>'+titles[i]+'</div><p>'+rushTips[i-6]+'</p>'+themes.map((t,z)=>'<button class="wide pale" onclick="startRush('+i+','+z+')">'+t+'</button>').join(''))
 if(i===4)return routes()
 if(i===5)return reefMenu()
 panel('<div class="between"><button onclick="arcade()">המשחקים</button>'+titles[i]+'</div><p>'+tips[i]+'</p>'+themes.map((t,z)=>`<button class="wide pale" onclick="beginArc(${i},${z})">${t}<small>★ ${player.arcBest?.[i+'-'+z]||0}</small></button>`).join(''))
}
const goods=[['🐲','דרקון',30],['🦁','אריה',45],['🦋','פרפר',60],['🌸','שובל ורוד',80],['🌊','שובל ים',100]]
function shop(){
 if(!player){pendingGame='shop';return players()}
 pendingGame=null
 panel('<div class="between">'+back+'<strong>★ '+(player.stars||0)+'</strong></div><h2>חנות הכוכבים</h2><p>דמויות לפרופיל ושובלים לטיסה</p>'+goods.map(([icon,name,cost],i)=>{
 let owned=player.owned?.includes(i),active=i<3?player.avatar===icon:player.trail===i-2
 return `<div class="shopItem"><span>${icon} ${name}</span><button onclick="equip(${i})" ${active||(!owned&&(player.stars||0)<cost)?'disabled':''}>${active?'בשימוש':owned?'לבחור':'★ '+cost}</button></div>`
 }).join('')+'<button class="pale" onclick="resetLook()">מראה מקורי</button><button onclick="arcade()">למשחקים</button>')
}
function equip(i){
 let [icon,name,cost]=goods[i]
 player.owned??=[]
 if(!player.owned.includes(i)){
 if((player.stars||0)<cost||!confirm('לקנות '+name+' תמורת '+cost+' כוכבים?'))return
 player.owned.push(i);player.stars-=cost
 }
 player.original??=player.avatar
 if(i<3)player.avatar=icon
 else player.trail=i-2
 save();shop()
}
function resetLook(){player.avatar=player.original||player.avatar;player.trail=0;save();shop()}
function beginArc(mode,z){
 try{audioCtx??=new AudioContext();audioCtx.resume()}catch{}
 render(`<section id="arena" class="mode${mode}" style="--pos:${pos(mode)}"><div class="bar"><button onclick="arcade()">משחקים</button><span id="arcPts"></span><button onclick="arcHelp()">עזרה</button></div><div id="stage"></div><div class="caption" id="feedbackArc" role="status"></div><div id="audioMsg"></div><div id="cover" hidden></div></section>`)
 document.body.className='flying';document.body.style.overflow='auto'
 let pool=specialPool||ids(3*z+2)
 arc={mixed:mixStart,dailyId:specialPool?today():null,mode,z,pool,deck:adaptive(pool),won:0,total:pool.length,points:0,elapsed:0,lane:1,last:performance.now(),streak:0,paused:false}
 arcRound()
 arc.raf=requestAnimationFrame(arcTick)
}
function arcHelp(){
 if(!arc||arc.paused)return
 let a=arc;a.help=true;a.paused=true;speech?.cancel()
 let words=a.mode===1?a.batch:a.mode===2?a.order:[a.key]
 $('cover').hidden=false
 $('cover').innerHTML='<section class="panel focus"><h2>'+titles[a.mode]+'</h2><p>'+tips[a.mode]+'</p>'+words.map(k=>'<p>'+data[k].en+' = '+data[k].he+'</p>').join('')+'<button class="gold" onclick="arcResume()">חזרה למשחק</button></section>'
}
function arcResume(){arc.last=performance.now();arc.paused=false;$('cover').hidden=true}
function speakArc(t){if(player.sound!==false)say(t)}
function arcRound(){
 let a=arc
 if(!a.deck.length)return arcEnd()
 a.help=false;a.busy=false;a.elapsed=0;a.after=null;a.key=a.deck[0]
 a.opts=shuffle([a.key,...shuffle(a.pool.filter(k=>k!==a.key)).slice(0,2)])
 $('arcPts').textContent='★ '+a.points+' · '+a.won+' מתוך '+a.total
 $('feedbackArc').textContent=['לחצו על הנתיב','מצאו זוגות','זכרו את הסדר','כוונו את הקסם'][a.mode]
 $('stage').innerHTML=''
 if(a.mode===1)return treasure()
 if(a.mode===2)return kitchen()
 $('stage').innerHTML='<button class="ticket" onclick="arcHelp()">'+data[a.key].en+'<small>תרגום</small></button>'
 speakArc(data[a.key].en)
 if(a.mode===0)track()
 else dragon()
}
function feedback(text){
 let el=$('feedbackArc');el.textContent=text
 el.animate([{scale:1.1},{scale:1}],300)
}
function reward(n,pts){
 let a=arc;a.won+=n;a.points+=pts;bank(pts);chime(700,.22)
 $('arcPts').textContent='★ '+a.points+' · '+a.won+' מתוך '+a.total
 $('arcPts').animate([{scale:1.18,background:'#00a686'},{scale:1}],400)
}
function later(fn,seconds=1){
 arc.busy=true;arc.after={fn,at:arc.elapsed+seconds}
}
function result(ok){
 let a=arc;if(a.busy)return
 noteWord(a.key,ok,'read',a.help);if(!ok)save();let w=data[a.key]
 feedback((ok?'✨ ':'')+w.en+' = '+w.he)
 if(ok){
 if(a.mode===0)glitter($('kart'));
 a.deck.shift();a.streak++;reward(1,a.streak%3?5:10)
 if(a.mode===3){player.dragonXP=(player.dragonXP||0)+1;save();castFlare()}
 }else{
 a.deck.push(a.deck.shift());a.streak=0;chime(160)
 }
 later(arcRound,ok?.95:1.65)
}
function arcEnd(){
 let a=arc,key=a.mode+'-'+a.z
 player.arcBest??={};if(!a.dailyId)player.arcBest[key]=Math.max(a.points,player.arcBest[key]||0);save()
 panel(completeGame(a.mode,a.z)+'<div class="icon">'+(a.mode===2?plate(15):art([0,5,0,12+dragonTier()][a.mode]))+'</div><h2>'+titles[a.mode]+' · הצלחת!</h2><p>★ '+a.points+' כוכבים חדשים</p><p>סה״כ '+player.stars+' כוכבים</p><div class="row">'+shopBtn+'<button onclick="arcade()">משחקים</button><button class="gold" onclick="beginArc('+a.mode+','+((a.z+1)%6)+')">השלב הבא</button></div>')
}
function showOrder(){
 let a=arc;a.hideAt=a.elapsed+4
 $('stage').querySelector('.ticket').textContent=a.order.map(k=>data[k].en).join(' → ')
 speakArc(a.order.map(k=>data[k].en).join(', '))
}
function serve(){
 let a=arc;if(a.busy)return
 if(a.chosen.join()!==a.order.join()){
 a.help=true;feedback('נסו שוב לפי הסדר משמאל לימין');clearPizza();showOrder();return
 }
 let bonus=a.elapsed<15?4:0
 a.order.forEach(k=>noteWord(k,true,'read',a.help));reward(a.order.length,a.order.length*5+bonus);a.deck.splice(0,a.order.length)
 feedback(bonus?'🔥 פיצה חמה! בונוס 4 כוכבים':'🍕 בתיאבון!')
 celebrateOrder()
 later(arcRound)
}
function dragon(){
 let a=arc;a.seed=Math.random()*6
 $('stage').className='dragon'
 $('stage').insertAdjacentHTML('beforeend',`<div id="wyrm">${art(12+dragonTier())}</div><div id="magic"><div class="caption">דרגה ${1+Math.floor((player.dragonXP||0)/8)} · ${(player.dragonXP||0)%8}/8</div><div class="spellbar">${a.opts.map(k=>'<b>'+data[k].he+'</b>').join('')}<div id="rune"></div></div><button class="launch" onclick="spell()">✦ קסם!</button></div>`)
 moveRune()
}
function moveRune(){
 let a=arc,x=.5+.35*Math.sin(a.elapsed*(1.12+.05*a.won)+a.seed)
 a.rune=Math.floor(3*x)
 $('rune').style.left=x*100+'%'
}
function spell(){if(!arc.busy&&!arc.paused)result(arc.opts[arc.rune]===arc.key)}
function arcTick(t){
 let a=arc;if(!a)return
 if(!a.paused){
 const dt=Math.min(.06,(t-a.last)/1000);a.elapsed+=dt;a.distance=(a.distance||0)+dt*3
 if(a.after&&a.elapsed>=a.after.at){let fn=a.after.fn;a.after=null;a.busy=false;fn()}
 else if(!a.busy){
 if(a.mode===0)drive()
 if(a.mode===2&&a.elapsed>a.hideAt)$('stage').querySelector('.ticket').textContent='הזמנה · '+a.order.length+' תוספות'
 if(a.mode===3)moveRune()
 }
 }
 a.last=t
 if(arc===a)a.raf=requestAnimationFrame(arcTick)
}
addEventListener('keydown',e=>{
 if(!arc||arc.paused||e.repeat)return
 if(e.key==='Escape')return arcHelp()
 if(arc.mode===0&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();steerKart(e.key==='ArrowLeft'?-1:1)}
 if(arc.mode===3&&e.key===' '){e.preventDefault();spell()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&arc)arcHelp()})

