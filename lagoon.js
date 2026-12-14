let sea=null,pendingGame=null
function bank(amount){
 player.stars=(player.stars||0)+amount
 save()
}
function dive(zone=player?.reef||0){
 if(!player){pendingGame='dive';return players()} pendingGame=null
 try{audioCtx??=new AudioContext();audioCtx.resume()}catch{}
 render(`<div id="sea"><div class="hud"><div class="badge" id="haul">★ 0</div><button onclick="reefPause()">Ⅱ הפסקה</button></div><div id="call"></div><div id="shoal"></div><div id="aim" hidden></div><div id="net" hidden></div><div id="notice" role="status"></div><div id="route"></div><div id="audioMsg"></div><div id="cover"></div></div>`)
 document.body.className='flying'
 let pool=specialPool||ids(zone*3+2)
 sea={mixed:mixStart,dailyId:specialPool?today():null,zone,pool,deck:adaptive(pool),caught:0,streak:0,stars:0,time:0,paused:true,x:.5,lane:1}
 for(let i=0;i<22;i++){
 let el=document.createElement('i'),size=6+Math.random()*18
 el.className='bubble';el.style.cssText='left:'+Math.random()*100+'%;width:'+size+'px;height:'+size+'px;animation-delay:-'+Math.random()*6+'s'
 $('sea').append(el)
 }
 $('sea').onpointerdown=e=>{
 if(!sea||sea.paused||e.target.closest('button'))return
 $('aim').hidden=true
 cast(e.clientX/innerWidth,e.clientY/innerHeight)
 }
 reefRound()
 reefPause(false,true)
}
function reefRound(){
 let s=sea;s.key=s.deck.shift();s.help=false;s.cast=null
 $('net').hidden=true
 $('call').innerHTML='<button onclick="reefPause(true)">'+data[s.key].en+'<small>תרגום</small></button>'
 $('route').textContent=themes[s.zone]+' · '+s.caught+' מתוך '+s.pool.length
 $('notice').textContent=''
 s.fish=shuffle([s.key,...shuffle(s.pool.filter(k=>k!==s.key)).slice(0,2)]).map((k,i)=>({k,phase:Math.random()*6.28,v:.65+Math.random()*.45+s.caught*.04,y:.37+i*.19}))
 $('shoal').innerHTML=s.fish.map(({k},i)=>'<div class="fish">'+art(8+i)+'<b>'+data[k].he+'</b></div>').join('')
 s.fish.forEach((f,i)=>f.el=$('shoal').children[i])
 swim(0)
 if(!s.paused&&player.sound!==false)say(data[s.key].en)
}
function reefPause(help=false,intro=false){
 let s=sea;if(!s||s.paused&&!intro)return
 s.paused=true;cancelAnimationFrame(s.raf);speech?.cancel()
 if(help)s.help=true
 $('cover').hidden=false
 $('cover').innerHTML='<section class="panel focus"><h2>'+(help?data[s.key].en+' · '+data[s.key].he:intro?'לגונת המילים':'הפסקה')+'</h2><p>'+themes[s.zone]+'</p><p>לחצו קצת לפני הדג הנכון כדי להוריד את הרשת. אפשר גם לכוון בחצים וללחוץ על רווח.</p><p>שלוש תפיסות רצופות מזכות בבונוס!</p><button class="launch" onclick="reefGo()">'+(intro?'צוללים':'ממשיכים')+'</button><p></p><div class="row">'+back+'<button onclick="reefMenu()">בחירת מסלול</button></div></section>'
}
function reefMenu(){panel('<h2>לגונת המילים</h2>'+themes.map((t,i)=>'<button class="wide pale" onclick="dive('+i+')">'+t+'<small>★ '+(player.fishBest?.[i]||0)+'</small></button>').join('')+back)}
function reefGo(){
 let s=sea;if(!s?.paused)return
 $('cover').hidden=true;s.paused=false;s.last=performance.now()
 if(player.sound!==false)say(data[s.key].en)
 s.raf=requestAnimationFrame(reefTick)
}
function swim(dt){
 let s=sea
 for(let f of s.fish){
 f.phase+=dt*f.v*(gameGear(5)==='coral'?.7:1)
 f.x=.5+Math.min(.36,.49-68/innerWidth)*Math.sin(f.phase)
 f.el.style.left=f.x*100+'%';f.el.style.top=f.y*100+'%'
 f.el.firstChild.style.transform='scaleX('+(Math.cos(f.phase)>0?1:-1)+') rotate('+Math.sin(f.phase*6)*4+'deg)'
 }
}
function cast(x,y){
 if(sea.cast)return
 sea.cast={x,y,t:0,duration:gameGear(5)==='net'?.16:.32}
 $('net').hidden=false;$('net').style.left=x*100+'%';$('net').style.top='0'
}
function reefTick(now){
 let s=sea;if(!s||s.paused)return
 let dt=Math.min(.045,(now-s.last)/1000);s.last=now
 swim(dt)
 let c=s.cast
 if(c){
 c.t+=dt
 $('net').style.top=(c.y*100*Math.min(1,c.t/c.duration))+'%'
 if(c.t>=c.duration&&!c.checked){
 c.checked=true
 let f=s.fish.find(f=>Math.abs(f.y-c.y)<.094&&Math.abs(f.x-c.x)*innerWidth<Math.max(62,f.el.offsetWidth*.43))
 c.ok=f?.k===s.key
 if(f){noteWord(s.key,c.ok,'read',s.help);if(!c.ok){s.help=true;save()}}
 if(c.ok){
 s.streak++;s.caught++;let amount=s.streak%3===0?15:5
 s.stars+=amount;bank(amount);$('haul').textContent='★ '+s.stars
 glitter(f.el,'#7fffff');f.el.style.visibility='hidden';$('net').innerHTML=art(3);if(!lessMotion())$('net').animate([{translate:'0 0'},{translate:'0 -65vh',opacity:0}],950)
 $('notice').textContent=(amount===15?'בונוס! ':'')+'★ +'+amount+' · '+data[s.key].en+' = '+data[s.key].he
 chime(680,.25)
 }else{
 if(f)s.streak=0
 $('notice').textContent=f?data[f.k].en+' = '+data[f.k].he:'כמעט! נסו שוב'
 chime(190)
 }
 }
 if(c.t>(c.ok?1.35:.72)){
 $('net').hidden=true;$('net').textContent='';s.cast=null
 if(c.ok){
 if(!s.deck.length)return reefEnd()
 reefRound()
 }
 }
 }
 s.raf=requestAnimationFrame(reefTick)
}
function reefEnd(){
 let s=sea;player.fishBest??={};if(!s.dailyId)player.fishBest[s.zone]=Math.max(s.stars,player.fishBest[s.zone]||0)
 if(!s.dailyId)player.reef=(s.zone+1)%6;save()
 panel(completeGame(5,s.zone)+'<h2>כל הדגים נמצאו!</h2><p>★ '+s.stars+' כוכבים חדשים</p><p>באוסף שלך יש עכשיו '+player.stars+' כוכבים</p><div class="row">'+back+'<button onclick="dive('+s.zone+')">שוב</button><button class="gold" onclick="dive()">למסלול הבא</button></div>')
}
addEventListener('keydown',e=>{
 let s=sea;if(!s)return
 if(e.key==='Escape'){s.paused?reefGo():reefPause();return}
 if(s.paused||![' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 if(e.key===' ')return cast(s.x,s.fish[s.lane].y)
 s.lane=Math.max(0,Math.min(2,s.lane+(e.key==='ArrowDown')-(e.key==='ArrowUp')))
 s.x=Math.max(.05,Math.min(.95,s.x+.045*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))))
 $('aim').hidden=false;$('aim').style.left=s.x*100+'%';$('aim').style.top=s.fish[s.lane].y*100+'%'
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)reefPause()})


