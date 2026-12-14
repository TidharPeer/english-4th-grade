let flight=null,audioCtx
function home(){pendingGame=null;
 document.body.className=''
 render(`<div id="title"><h1>Sky<br> <span>Post</span></h1><div class="ribbon" dir="ltr">${world.name.toUpperCase()}</div><div id="games"><button id="launch" onclick="takeoff()">יוצאים לטיסה ◀</button><button class="launch" id="dive" onclick="dive()">לגונת המילים</button></div></div>
 <div class="topbar"><button id="universe" onclick="selectWorld()">עולמות · יחידה ${unit}</button><button class="who" onclick="players()">${player?player.avatar+' '+esc(player.name):'👤 בחירת שחקן'}</button><span class="badge">★ ${player?.stars||0}</span></div>
 <div id="learnLinks"><button id="mapLaunch" onclick="journey()">✦ מפת ההרפתקה</button><button class="dailyLink" onclick="daily()">המסע היומי שלי</button>${mobileButton}${parentsButton}</div><div class="dock"><button onclick="arcade()">🎮 כל המשחקים</button><button onclick="shop()">🛍️ חנות</button><button onclick="book()">📖 מילים</button></div>`)
 document.body.className='lobby'
}
function practice(){if(!player)return players();practiceMap()}
function flightRecord(zone,course){return course?zone+'-'+course:zone}
function routes(){
 if(!player)return players()
 panel('<div class="between">יחידה '+unit+' · טיסות '+back+'</div>'+themes.map((t,i)=>'<button class="wide pale" onclick="takeoff('+i+')">'+t+'<small>★ '+(player.scores?.[flightRecord(i,player.hangar?.course)]||0)+'</small></button>').join('')+'<p>כל טיסה מתרגלת מילים אחרות</p>')
}
function chime(freq,duration=.14){
 if(!audioCtx||!(flight?.sound??((sea||arc||rush)&&player.sound!==false)))return
 let o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime
 o.type='sine';o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*1.28,t+duration)
 g.gain.setValueAtTime(.075,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g).connect(audioCtx.destination);o.start();o.stop(t+duration)
}
function takeoff(zone=player?.zone||0){
 if(!player)return players()
 try{audioCtx??=new AudioContext();audioCtx.resume()}catch{}
 render(`<div id="world"><div class="pan"></div><div class="pan" style="scale:-1 1"></div><div id="pilot"></div>
 <div class="hud"><div class="badge" id="points">★ 0</div><button onclick="pauseRun()">Ⅱ הפסקה</button></div>
 <div id="call"></div><div id="notice"></div><div id="route"></div><div id="audioMsg" class="quiet"></div><div id="cover"></div></div>`)
 document.body.className='flying'
 const pool=specialPool||ids(3*zone+2),list=adaptive(pool)
 flight={mixed:mixStart,dailyId:specialPool?today():null,zone,pool,list,total:list.length,score:0,combo:0,correct:0,y:.54,target:.54,t:0,age:0,scroll:0,objects:[],paused:true,sound:player.sound!==false,phase:'trail',misses:[],boost:false}
 let w=$('world')
 const {craft,sky,course}=player.hangar||{}
 Object.assign(flight,{craft,course,shield:craft==='ace'})
 if(sky)w.classList.add(sky)
 if(craft){
 $('pilot').classList.add('hasCraft')
 $('pilot').innerHTML=aircraft(craft)
 $('pilot').classList.toggle('shielded',flight.shield)
 }
 const loadout=[craft,course].filter(Boolean).map(id=>'<p class="quiet"><strong>'+hangarItem(id).name+'</strong> · '+hangarItem(id).info+'</p>').join('')
 const steer=e=>{if(!flight||flight.paused||e.target.closest('button'))return;flight.target=Math.max(.22,Math.min(.9,e.clientY/innerHeight))}
 w.onpointerdown=e=>{steer(e);if(!flight.paused&&!e.target.closest('button'))w.setPointerCapture(e.pointerId)}
 w.onpointermove=e=>{if(e.buttons||e.pointerType==='touch')steer(e)}
 if(player.trail)$('pilot').classList.add('trail'+player.trail);drawBird();showCover('<h2>'+themes[zone]+'</h2>'+loadout+'<p>לוחצים או גוררים למעלה ולמטה או משתמשים בחצים.</p><p>אוספים כוכבים, מתחמקים מענני ברק וטסים אל התרגום הנכון.</p><p class="quiet">לחיצה על המילה עוצרת את הטיסה ומגלה את הפירוש.</p>','ממריאים')
 trail()
}
function showCover(text,label){
 $('cover').hidden=false
 $('cover').innerHTML='<section class="panel focus">'+text+'<button class="launch" onclick="resumeRun()">'+label+' ◀</button><p></p><div class="row">'+back+'<button class="pale" onclick="toggleAudio(this)">'+(flight.sound?'🔊 צלילים':'🔇 שקט')+'</button></div></section>'
}
function toggleAudio(b){flight.sound=!flight.sound;player.sound=flight.sound;save();b.textContent=flight.sound?'🔊 צלילים':'🔇 שקט'}
function resumeRun(){
 let f=flight;if(!f?.paused)return
 $('cover').hidden=true;f.paused=false;f.last=performance.now()
 if(f.phase==='gate'&&f.sound)say(data[f.k].en)
 f.raf=requestAnimationFrame(frame)
}
function pauseRun(help=false){
 let f=flight;if(!f||f.paused)return
 cancelAnimationFrame(f.raf);f.paused=true;speech?.cancel()
 if(help){f.help=true;for(const o of f.objects)o.x=Math.max(o.x,.65)}
 showCover(help?'<h2>'+data[f.k].en+'</h2><p>'+data[f.k].he+'</p>':'<h2>הפסקת טיסה</h2>','ממשיכים')
}
onkeydown=e=>{
 let f=flight;if(!f)return
 if(e.key==='Escape'){f.paused?resumeRun():pauseRun();return}
 if(f.paused)return
 if(e.key===' '&&f.phase==='gate'){e.preventDefault();pauseRun(true)}
 if(['ArrowUp','ArrowDown'].includes(e.key)){
 e.preventDefault();if(e.repeat&&f.phase==='gate')return
 let dir=e.key==='ArrowUp'?-1:1
 f.target=f.phase==='gate'?lanes[Math.max(0,Math.min(2,nearest(f.target)+dir))]:Math.min(.89,Math.max(.22,f.target+dir*.105))
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRun()})
const lanes=[.32,.555,.79],nearest=y=>Math.max(0,Math.min(2,Math.round((y-.32)/.235)))
function spawn(type,x,y,content,key){
 let el=document.createElement('div');el.className='obj '+type;el.innerHTML=content;$('world').append(el)
 flight.objects.push({type,x,y,el,key})
}
function burst(x,y){if(lessMotion())return
 for(let i=0;i<10;i++){
 let el=document.createElement('span');el.className='dust';el.textContent='✦'
 el.style.cssText='left:'+x*100+'%;top:'+y*100+'%;--x:'+(Math.random()*180-90)+'px;--y:'+(Math.random()*180-90)+'px'
 $('world').append(el);el.onanimationend=()=>el.remove()
 }
}
function clearSky(){flight.objects.forEach(o=>o.el.remove());flight.objects=[]}
const flightChallenges={glide:{goal:6,reward:1},dash:{goal:6,reward:4},weave:{goal:5,reward:3},tide:{goal:7,reward:5}}
function trail(){
 let f=flight;clearSky();f.phase='trail';f.age=0;f.boost=f.combo>0&&f.combo%(f.craft==='jet'?2:3)===0;f.picked=0;f.struck=false
 $('world').classList.toggle('boost',f.boost)
 $('call').innerHTML='';let dir=Math.random()>.5?1:-1
 for(let i=0;i<(f.boost?19:9);i++){
 let y=.54+dir*.21*Math.sin(i*.68)
 if(f.course==='weave'&&!f.boost)y=.54+dir*.19*Math.cos(i*Math.PI/3)
 spawn('star',.55+i*(f.boost?.095:.158),y,art(3))
 if(f.course==='tide'){
 const star=f.objects.at(-1)
 star.base=y;star.offset=i*.8
 }
 if(!f.boost&&f.course==='weave'&&i%2===0)spawn('storm',.55+i*.158,.54-Math.sign(y-.54)*.20,art(11))
 else if(!f.boost&&f.course!=='weave'&&f.course!=='glide'&&(i===2||i===7))spawn('storm',.55+i*.158,.54-dir*.22*Math.sign(Math.sin(i*.68)),art(11))
 }
 if(f.boost)$('notice').textContent='⚡ טורבו! כוכבים כפולים'
}
function gate(){
 const challenge=flightChallenges[flight.course]
 const bonus=challenge&&!flight.struck&&flight.picked>=challenge.goal?challenge.reward:0
 if(bonus){
 bank(bonus);burst(.2,flight.y)
 }
 let f=flight;clearSky();f.phase='gate';f.age=0;f.k=f.list.shift();f.help=false
 $('world').classList.remove('boost');$('notice').textContent=''
 f.bonus=bonus
 $('call').innerHTML='<button onclick="pauseRun(true)">'+data[f.k].en+'<small>תרגום</small></button>'
 if(f.sound)say(data[f.k].en)
 let choices=shuffle([f.k,...shuffle(f.pool.filter(k=>k!==f.k)).slice(0,2)])
 choices.forEach((k,i)=>spawn('gate',1.03,lanes[i],'<b>'+data[k].he+'</b>',k))
}
function resolveGate(){
 let f=flight,k=f.objects[nearest(f.y)].key,w=data[f.k],hit=k===f.k
 noteWord(f.k,hit,'read',f.help);save();f.combo=hit&&!f.help?f.combo+1:0
 if(hit){
 if(f.craft==='ace'&&!f.help){f.shield=true;$('pilot').classList.add('shielded')}
 f.correct++;f.score+=100+Math.min(f.combo,5)*20;burst(.22,f.y);chime(720)
 }else{
 chime(170,.3)
 if(!f.misses.includes(f.k)){f.misses.push(f.k);f.list.push(f.k)}
 }
 $('notice').textContent=(hit?'✓ ':'')+w.en+' = '+w.he
 if(f.sound&&!hit)say(w.en)
 clearSky();$('call').innerHTML='';f.phase='result';f.age=0
}
function drawBird(){
 let f=flight
 $('pilot').style.transform='translate(-50%,-50%) rotate('+Math.max(-22,Math.min(22,(f.target-f.y)*120))+'deg)'
 $('pilot').style.left='20%';$('pilot').style.top=(f.y*100+Math.sin(f.t*6)*.6)+'%'
}
function frame(now){
 let f=flight;if(!f||f.paused)return
 let dt=Math.max(0,Math.min(.045,(now-f.last)/1000));f.last=now;f.age+=dt;f.t+=dt
 f.y+=(f.target-f.y)*(1-Math.exp(-12*dt));drawBird()
 const speed=f.phase==='gate' ? .175 : f.boost||f.course==='dash' ? .82 : f.course==='glide' ? .38 : f.course==='weave' ? .68 : .52
 f.scroll+=dt*speed*innerWidth*.12
 let pans=document.querySelectorAll('.pan'),width=pans[0].offsetWidth
 pans.forEach((el,i)=>el.style.transform='translateX('+((i*width-f.scroll+width*100)%(width*2)-width)*(i?-1:1)+'px)')
 if(f.phase==='trail'&&f.age>1.4)$('notice').textContent=''
 f.objects.forEach((o,i)=>{
 o.x-=dt*speed
 if(o.base!==undefined)o.y=o.base+.11*Math.sin(3*f.t+o.offset)
 const magnet=f.craft==='orb'&&o.type==='star'
 if(o.type==='gate')o.el.classList.toggle('aim',nearest(f.y)===i)
 else if(!o.hit&&Math.abs(o.x-.2)<.045&&Math.abs(f.y-o.y)<(magnet ? .18 : .096)){
 o.hit=true;o.el.remove()
 if(o.type==='star'){f.picked++;bank(f.boost?2:1);f.score+=f.boost?20:10;chime(480+i*48);burst(.2,f.y)}
 else if(f.shield){
 f.struck=true;f.shield=false;$('pilot').classList.remove('shielded')
 $('notice').textContent='המגן שמר על הרצף!';burst(.2,f.y);chime(320)
 }
 else{f.struck=true;f.combo=0;chime(105,.32);$('notice').textContent='ברק! הרצף מתחיל מחדש';$('pilot').animate([{opacity:.2},{opacity:1}],350)}
 }
 o.el.style.transform='translate('+o.x*innerWidth+'px,'+o.y*innerHeight+'px) translate(-50%,-50%)'
 })
 $('points').textContent='★ '+f.score+(f.combo?' · ×'+f.combo:'')+(f.phase==='gate'&&f.bonus?' · +'+f.bonus+'★':'')
 const goal=flightChallenges[f.course]?.goal
 const label=goal&&f.phase==='trail'&&!f.struck?'★ '+Math.min(f.picked,goal)+' / '+goal:themes[f.zone]
 $('route').textContent=label+'   •   '+f.correct+' מתוך '+f.total+' משלוחים'
 if(f.phase==='trail'&&f.objects.at(-1).x<.06)gate()
 else if(f.phase==='gate'&&f.objects[0].x<=.2)resolveGate()
 else if(f.phase==='result'&&f.age>1.45){
 if(!f.list.length)return land()
 trail()
 }
 f.raf=requestAnimationFrame(frame)
}
function land(){
 let f=flight
 const recordKey=flightRecord(f.zone,f.course)
 player.scores??={};let best=player.scores[recordKey]||0
 if(!f.dailyId){player.scores[recordKey]=Math.max(best,f.score);player.zone=(f.zone+1)%6;}save()
 chime(820,.45)
 panel(completeGame(4,f.zone)+'<div class="icon">🏆</div><h2>'+(f.score>best?'שיא חדש!':'נחיתה מוצלחת!')+' '+f.score+'</h2><p>'+f.correct+' משלוחים הגיעו ליעד</p>'+f.misses.map(k=>'<p>'+data[k].en+' = '+data[k].he+'</p>').join('')+'<div class="row">'+back+shopBtn+'<button onclick="takeoff('+f.zone+')">שוב</button><button class="gold" onclick="takeoff()">לטיסה הבאה</button></div>')
}

