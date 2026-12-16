
class Highway{
 constructor(g){
 this.g=g;this.x=this.lane=1;this.air=0
 const count=4+Math.floor(g.correct/2)+g.level
 this.rows=Array.from({length:count},(_,i)=>({at:2.1+i*1.38,gap:i%3===1,open:Math.floor(Math.random()*3)}))
 this.rows.push({at:2.1+count*1.38+.65,end:true})
 }
 key(k){
 if(k==='←'||k==='→')this.lane=clamp(this.lane+(k==='←'?-1:1),0,2)
 if((k==='↑'||k==='⤒')&&!this.air){this.air=.94;chime(350)}
 }
 tick(dt){
 const step=dt*(gameGear(6)==='steer'?11:7)
 this.x+=clamp(this.lane-this.x,-step,step)
 this.air=Math.max(0,this.air-dt)
 for(let row of this.rows){
 if(row.past||this.g.time<row.at)continue
 row.past=true
 if(row.end)return rushResult('answer',Math.round(this.x))
 if(row.gap?this.air<.08||this.air>.88:Math.abs(row.open-this.x)>.47)return rushResult('crash')
 chime(370,.06)
 }
 }
 draw(c){
 const t=this.g.time
 skyFill(c,'#251264','#f26796')
 dot(c,270,114,65,'#ffbf74')
 for(let j=0;j<2;j++)for(let i=-1;i<10;i++){
 let x=i*72-((t*(12+j*13))%72)
 poly(c,[[x-60,230],[x+50,76+j*48+Math.sin(i*8)*43],[x+146,230]],j?'#442580':'#814491')
 }
 for(let i=0;i<60;i++)dot(c,i*179%540,(i*67+t*6)%130,1.3,'#fff7e9')
 const scale=d=>1/(1+.69*d),y=d=>114+315*scale(d),x=(lane,d)=>270+(lane-1)*155*scale(d)
 function quad(a,b,d,e,h,col){
 poly(c,[[x(a,d),y(d)-h*scale(d)],[x(b,d),y(d)-h*scale(d)],[x(b,e),y(e)-h*scale(e)],[x(a,e),y(e)-h*scale(e)]],col)
 }
 for(let lane=0;lane<3;lane++){
 quad(lane-.49,lane+.49,-.4,14,0,'#16244a')
 for(let side of [-.48,.47])quad(lane+side,lane+side+.015,-.4,14,0,'#62f5ff')
 for(let i=0;i<38;i++){
 let d=i*.36-t%.36
 quad(lane-.47,lane+.47,d,d+.012,0,'#3b62a6')
 }
 }
 for(let i=this.rows.length-1;i>=0;i--){
 let row=this.rows[i],d=row.at-t
 if(d<-.32||d>6)continue
 if(row.gap){
 quad(-.5,2.5,d-.13,d+.13,0,'#a82afb')
 quad(-.5,2.5,d-.12,d+.12,0,'#280542')
 box(c,228,y(d)-34,84,32,'#7416be',12);txt(c,'קפיצה',270,y(d)-18,19)
 }else for(let l=0;l<3;l++){
 let X=x(l,d),Y=y(d),s=scale(d)
 if(row.end){jewel(c,X,Y-36*s,l,Math.max(17,36*s));continue}
 if(l===row.open)continue
 quad(l-.46,l+.46,d,d+.23,80,'#ff996f')
 box(c,X-71*s,Y-80*s,142*s,80*s,'#b91e52',6*s)
 box(c,X-71*s,Y-80*s,142*s,8*s,'#ffdb98')
 txt(c,'×',X,Y-40*s,64*s,'#fff')
 }
 }
 const X=x(this.x,0),jump=105*Math.sin(this.air/.94*Math.PI)
 box(c,X-42,433,84,9,'#06072e88',5)
 c.save();c.translate(X,425-jump);c.rotate((this.lane-this.x)*.24)
 for(let side of [-1,1])poly(c,[[side*13,31],[side*26,92+Math.sin(t*45)*10],[side*32,31]],'#ff8b24')
 hero(c,0,0,0,124);c.restore()
 }
}
class Rafts{
 constructor(g){
 this.g=g;this.x=4.5;this.y=9;this.delay=0
 const speed=gameGear(7)==='current'?.75:1
 const extraWidth=gameGear(7)==='logs'?.5:0
 this.lanes=Array.from({length:10},(_,i)=>({
  vel:(i%2?1:-1)*speed*(1.05+Math.random()*.75),
  offset:Math.random()*4.15,spacing:4.15,
  width:(i>5?2.25:1.85)-g.level*.14+extraWidth
 }))
 }
 key(k){
 if(this.delay>0)return
 const dx={'←':-1,'→':1}[k]||0,dy={'↑':-1,'↓':1}[k]||0
 this.y=clamp(this.y+dy,0,9);this.x=clamp(this.x+dx,.5,8.5)
 this.delay=.105;chime(300,.06)
 if(this.y===0)rushResult('answer',Math.floor(this.x/3))
 }
 tick(dt){
 this.delay=Math.max(0,this.delay-dt)
 let y=this.y,l=this.lanes[y]
 if([0,1,5,9].includes(y))return
 this.x+=dt*l.vel
 let dist=wrap(this.x-l.offset-this.g.time*l.vel,l.spacing)
 let aboard=dist>.03&&dist<l.width-.03
 if(this.x<.14||this.x>8.86||!aboard)rushResult('crash')
 }
 draw(c){
 let t=this.g.time
 skyFill(c,'#16c8d6','#07588e')
 for(let i=0;i<10;i++){
 let y=i*54,l=this.lanes[i]
 if([0,1,5,9].includes(i)){
 box(c,0,y,540,54,'#61b156');box(c,0,y,540,41,'#a1dc58')
 for(let j=0;j<20;j++)dot(c,j*87%540,y+6+j*37%30,3,j%2?'#fff795':'#75b342')
 continue
 }
 box(c,0,y,540,54,i%2?'#043d833d':'#10fce515')
 for(let j=0;j<16;j++)box(c,wrap(t*l.vel*42+j*141,570)-30,y+7+j*17%41,25,3,'#b1faff6e',2)
 for(let x=wrap(l.offset+t*l.vel,l.spacing)-l.spacing;x<9;x+=l.spacing){
 let a=x*60,w=l.width*60
 c.save();c.translate(a+w/2,y+27);c.scale(Math.sign(l.vel),1)
 const half=w/2
 for(let j of [-11,11])box(c,-half-21,j,19,4,'#fff9',2)
 poly(c,[[-half,-20],[half-18,-20],[half,0],[half-18,20],[-half,20]],'#164d71')
 poly(c,[[6-half,-15],[half-20,-15],[half-6,0],[half-20,15],[6-half,15]],'#ffd077')
 for(let j of [-12,10])box(c,10-half,j,w-35,3,'#fff4c7',2)
 c.restore()
 }
 }
 for(let i=0;i<3;i++)jewel(c,i*180+90,26,i)
 c.save();c.translate(this.x*60,this.y*54+27);c.scale(1+this.delay,1+this.delay)
 hero(c,1,0,0,64);c.restore()
 }
}
class GlowTrail{
 constructor(g){
 this.g=g;this.body=Array.from({length:3+(gameGear(8)==='tail'?0:g.correct)},(_,i)=>[wrap(7-i,15),7]);this.dir=1;this.queue=[];this.clock=0;this.walls=new Set()
 this.readyTicks=90 // One second at the fixed frame step, independent of difficulty.
 for(let x of [3,11])for(let y of [3,11]){
 for(let i=0;i<3;i++){
 this.walls.add((x+(x===3?i:-i))+','+y)
 this.walls.add(x+','+(y+(y===3?i:-i)))
 }
 }
 this.redirect()
 }
 redirect(){
 let free=[]
 for(let x=1;x<14;x++)for(let y=1;y<14;y++){
 let p=[x,y]
 if(!this.walls.has(p.join())&&this.body.every(([a,b])=>Math.abs(a-x)+Math.abs(b-y)>2))free.push(p)
 }
 this.gems=shuffle(free).slice(0,3)
 }
 key(k){
 let i=['↑','→','↓','←'].indexOf(k),last=this.queue.at(-1)??this.dir
 if(i>=0&&this.queue.length<2&&last%2!==i%2)this.queue.push(i)
 }
 tick(dt){
 this.clock+=dt
 const interval=gameGear(8)==='snail'?.32:.24
 if(this.clock<interval)return
 this.clock-=interval;this.dir=this.queue.shift()??this.dir
 let [x,y]=this.body[0]
 x+=[0,1,0,-1][this.dir];y+=[-1,0,1,0][this.dir]
 if(y===7)x=wrap(x,15)
 let hit=this.gems.findIndex(([a,b])=>a===x&&b===y)
 const grow=hit>=0&&this.g.opts[hit]===this.g.key
 if(!grow)this.body.pop()
 if(x<0||x>=15||y<0||y>=15||this.walls.has(x+','+y)||this.body.some(([a,b])=>a===x&&b===y))return rushResult('crash')
 this.body.unshift([x,y])
 if(hit>=0)rushResult('answer',hit)
 }
 draw(c){
 skyFill(c,'#180c40','#07132d')
 for(let i=0;i<16;i++){
 box(c,0,i*36,540,1,'#2b2856');box(c,i*36,0,1,540,'#2b2856')
 }
 for(let s of this.walls){
 let [x,y]=s.split(',').map(Number)
 box(c,x*36,y*36,36,36,'#ad51ff',6);box(c,x*36+3,y*36+3,30,30,'#401b82',5)
 }
 for(let x of [0,532])box(c,x,252,8,36,'#3cf8fb')
 this.gems.forEach(([x,y],i)=>jewel(c,18+x*36,18+y*36,i,17))
 this.body.forEach(([x,y],i)=>{
 let X=18+x*36,Y=18+y*36
 dot(c,X,Y,16,i?'#11d1e6':'#88ffff');dot(c,X-4,Y-6,5,'#fff8')
 if(!i){
 c.save();c.translate(X,Y);c.rotate(this.dir*Math.PI/2);poly(c,[[0,-26],[6,-20],[-6,-20]],'#bfff6c');c.rotate(-this.dir*Math.PI/2);hero(c,2,0,0,38);c.restore()
 }
 })
 }
}
class CloudClimb{
 constructor(g){
 this.g=g;this.camera=0;this.x=270;this.y=0;this.v=550;this.vx=0;this.top=0
 let x=270
 this.steps=[{x:270,y:0,w:180}]
 for(let i=1;i<=5+Math.floor(g.correct/2);i++){
 x=wrap(x+(Math.random()>.5?1:-1)*(105+Math.random()*65),540)
 this.steps.push({x,y:i*94,w:(gameGear(9)==='ledge'?164:132)-g.level*10,move:i%2===0&&gameGear(9)!=='freeze'?32:0})
 }
 for(let i=0;i<3;i++)this.steps.push({x:90+i*180,y:(this.steps.length-i)*94,w:150,goal:i})
 }
 key(k){}
 px(p){return wrap(p.x+(p.move||0)*Math.sin(this.g.time*2),540)}
 tick(dt){
 const d=Number(!!this.g.held['→'])-Number(!!this.g.held['←'])
 this.vx+=(d*390-this.vx)*(1-Math.exp(-dt*14));this.x=wrap(this.x+this.vx*dt,540)
 const prev=this.y;this.v-=1130*dt;this.y+=this.v*dt
 this.camera=Math.max(this.camera,this.y-205)
 if(this.v<0)for(let p of this.steps){
 let dx=Math.abs(this.x-this.px(p))
 if(prev>=p.y&&this.y<=p.y&&Math.min(dx,540-dx)<p.w/2+8){
 this.y=p.y;this.v=550;chime(300+p.y/2,.07)
 if(p.goal!=null)rushResult('answer',p.goal)
 break
 }
 }
 if(this.y<this.camera-85)rushResult('crash')
 }
 draw(c){
 skyFill(c,'#131556','#69c2ef')
 for(let i=0;i<65;i++)dot(c,i*137%540,wrap(i*93+this.camera*.32,540),1+i%3,'#fff9')
 for(let i=0;i<5;i++){
 let x=i*152-60,y=185+i%3*61+this.camera*.13
 poly(c,[[x-195,540],[x,y],[x+195,540]],'#4566ae')
 poly(c,[[x-57,y+75],[x,y],[x+57,y+75],[x+6,y+49],[x-26,y+74]],'#ebfcff')
 }
 for(let p of this.steps){
 let y=460+this.camera-p.y
 if(y<0||y>540)continue
 for(let x of [this.px(p),this.px(p)-540,this.px(p)+540]){
 box(c,x-p.w/2,y,p.w,20,p.move?'#de80ff':'#29c2ed',9);box(c,x-p.w/2,y,p.w,9,'#fff',7)
 if(p.goal!=null)jewel(c,x,y-25,p.goal)
 }
 }
 c.save();c.translate(this.x,460+this.camera-this.y-20)
 hero(c,3,0,-5,64);c.restore()
 }
}

let rush=null
const rushTips=[
 'מחליפים נתיבים בחצים או בהחלקה. קופצים מעל הפער הסגול באמצעות רווח או נגיעה. עקפו את המחסומים ועברו בשער המתאים לתרגום.',
 'קופצים בחצים או בהחלקה. קפצו מסירה לסירה בשני חלקי הנהר, היזהרו לא ליפול למים וקפצו מהגדה אל התרגום הנכון.',
 'מנווטים בחצים או בהחלקה אל הגביש המתאים. היזהרו מהזנב הגדל ומהקירות! הפתחים בצדדים מחוברים.',
 'הארנב קופץ בעצמו. מחזיקים ימינה או שמאלה, בחצים או בצידי המסך. נוחתים על מדפי הקרח ובפסגה בוחרים תרגום. אפשר לעבור דרך הצדדים.',
 'נוגעים במסך או לוחצים על רווח כדי לעוף. עברו בין הפרחים והגיעו לשער עם מספר התרגום הנכון. הדבורה מחכה ללחיצה הראשונה.',
 'קראו את המילה באנגלית ובחרו את התרגום הנכון באחת מארבע הפינות. לחצו על הפינה או על מקש 1 עד 4 כדי לבעוט.'
]
const levels=['רגוע','מהיר','אלופים'],tones=['#ffbf35','#39e6ef','#ff82cf']
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),wrap=(v,n)=>(v%n+n)%n
function rushCard(i){
 if(i>=10)return sportsCard(i)
 return `<button onclick="pickGame(${i})"><span class="thumb" style="background-image:var(--rushArt);--pos:${pos(i-6)}"></span><strong>${titles[i]}</strong></button>`
}
function startRush(game,z){
 try{audioCtx??=new AudioContext();audioCtx.resume()}catch{}
 const mode=game-6,pool=specialPool||ids(3*z+2)
 render(`<div id="rush" class="skill${mode}" style="--pos:${pos(mode%4)}"><div class="rbar"><button onclick="rushPause()" aria-label="הפסקה">Ⅱ</button><button id="rtarget" onclick="rushPause(true)"></button><span id="health"></span></div>
 <div id="legend"></div>${mode===5?'<div id="pitch">':''}<canvas id="field" width="1080" height="1080"></canvas>${mode===5?'<div id="corners"></div></div>':''}
 <div id="pad" dir="ltr">${(mode===5?[]:mode===4?['⤒']:mode===0?['←','⤒','→']:mode===3?['←','→']:['←','↑','↓','→']).map(d=>'<button data-key="'+d+'">'+d+'</button>').join('')}</div>
 <div id="rstatus"></div><div id="audioMsg"></div><div id="veil"></div></div>`)
 document.body.className='flying'
 const g=rush={game,mode,z,pool,mixed:mixStart,dailyId:specialPool?today():null,deck:adaptive(pool),level:player.pace?.[game]??1,hearts:gameGear(game)==='airbag'?4:3,score:0,chain:0,correct:0,held:{},paused:true,time:0,ctx:$('field').getContext('2d')}
 g.ctx.scale(2,2);loadHeroes()
 if(mode===4){
 $('pad').firstChild.textContent='לעוף ↑'
 g.endless=!g.dailyId&&!g.mixed
 }
 if(mode===5){g.level=1;g.earned=0}
 rushQuestion()
 for(const b of $('pad').children){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);rushKey(b.dataset.key)}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>delete g.held[b.dataset.key]
 }
 let origin
 $('field').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);if(mode===4)return rushKey('⤒');if(mode===5)return;origin=[e.clientX,e.clientY];if(mode===3)rushKey(e.clientX<innerWidth/2?'←':'→')}
 $('field').onpointerup=e=>{
 if(!origin)return
 g.held={};let x=e.clientX-origin[0],y=e.clientY-origin[1];origin=null
 if(mode===3)return
 rushKey(Math.max(Math.abs(x),Math.abs(y))<14?(mode===0?'⤒':'↑'):Math.abs(x)>Math.abs(y)?(x>0?'→':'←'):(y>0?'↓':'↑'));g.held={}
 }
 $('field').onpointercancel=()=>{origin=null;g.held={}}
 rushPaint();rushIntro()
}
function rushIntro(){
 let g=rush
 if(g.endless)return beeIntro(g)
 if(g.mode===5)return rushDialog('<h2>⚽ '+titles[g.game]+'</h2><p>'+rushTips[g.mode]+'</p><p>שיא אישי: '+(player.rushBest?.[rushId()]||0)+'</p>','למגרש','rushStart()')
 rushDialog(`<h2>${titles[g.game]}</h2><p>${rushTips[g.mode]}</p><p class="quiet">לחיצה על המילה עוצרת את המשחק ומגלה את התרגום</p><div class="row">${levels.map((l,i)=>`<button class="${i===g.level?'chosen':'pale'}" onclick="rush.level=${i};rushIntro()">${l}</button>`).join('')}</div><p>שיא אישי: ${player.rushBest?.[rushId()]||0}</p>`,'יוצאים לדרך','rushStart()')
}
function rushId(){return [rush.game,rush.mixed?'mix':rush.dailyId?'daily':rush.z,rush.level].join('-')}
function rushStart(){
 if(rush.endless)rush.previousBest=beeBest()
 player.pace??={};player.pace[rush.game]=rush.level;save();rushReset();rushResume()
}
function rushDialog(html,label,action){
 let g=rush;g.paused=true;g.held={};cancelAnimationFrame(g.raf);speech?.cancel()
 $('veil').hidden=false
 $('veil').innerHTML='<section class="panel focus">'+html+'<div class="row"><button class="pale" onclick="arcade()">משחקים</button><button class="gold" onclick="'+action+'">'+label+'</button></div></section>'
}
function rushPause(help=false){
 let g=rush;if(!g||g.paused)return
 if(help&&!g.wait)g.help=true
 rushDialog('<h2>'+titles[g.game]+'</h2><p>'+(help?data[g.key].en+' = '+data[g.key].he:rushTips[g.mode])+'</p>','להמשיך','rushResume()')
}
function rushResume(){
 let g=rush;if(!g?.paused)return
 $('veil').hidden=true;g.paused=false;g.last=performance.now();g.acc=0
 if(player.sound!==false)say(data[g.key].en)
 g.raf=requestAnimationFrame(rushFrame)
}
function rushQuestion(keepFlying=false){
 let g=rush;g.key=g.deck[0];g.help=false;g.opts=g.mode>=4?sportsChoices(g):shuffle([g.key,...shuffle(g.pool.filter(k=>k!==g.key)).slice(0,2)])
 $('rtarget').textContent=data[g.key].en
 $('legend').innerHTML=g.mode===5?'':g.opts.map((k,i)=>'<span style="--c:'+tones[i]+'"><b>'+(i+1)+'</b>'+data[k].he+'</span>').join('')
 if(!keepFlying)rushReset()
}
function rushReset(){
 let g=rush;g.wait=0;g.time=0;g.held={};g.speed=[.8,1,1.21][g.level]*(1+g.correct*.042)
 g.world=new [Highway,Rafts,GlowTrail,CloudClimb,BeeFlight,Penalties][g.mode](g)
 if(g.mode===5)return penaltyStatus(g)
 $('health').textContent='♥'.repeat(g.hearts)
 if(g.endless)return beeStatus(g)
 $('rstatus').textContent=levels[g.level]+' · '+g.correct+' מתוך '+g.pool.length+' · '+g.score+' נקודות'
}
function rushResult(kind,n){
 let g=rush;if(g.wait||g.paused)return
 const crash=kind==='crash',ok=!crash&&g.opts[n]===g.key
 if(crash){g.hearts--;g.chain=0;$('health').textContent='♥'.repeat(g.hearts)||'–'}
 else{
 noteWord(g.key,ok,'read',g.help)
 if(ok){
 g.deck.shift();g.correct++;g.chain++;g.score+=(100+g.chain*10)*(g.level+1)
 if(g.endless){
 player.rushBest??={}
 player.rushBest[beeRecordId()]=Math.max(beeBest(),g.correct)
 }
 const stars=g.mode===5&&!g.help&&gameGear(11)==='boots'?7:5
 if(g.mode===5)g.earned+=stars
 bank(stars)
 }
 else{
 if(g.endless){g.hearts--;$('health').textContent='♥'.repeat(g.hearts)||'–'}
 g.help=true;g.chain=0;save()
 }
 }
 if(ok&&g.mode===4&&(g.endless||g.deck.length))return continueBee(g)
 g.wait=crash?.85:1.35;g.out=crash?'crash':ok?'win':'retry'
 g.message=crash?'עוד ניסיון!':data[g.key].en+' = '+data[g.key].he
 if(g.mode===5){
 g.message=(ok?'גול! ':'השוער עצר! ')+g.message
 penaltyStatus(g)
 }
 chime(ok?710:170)
 if(ok)glitter($('field'),'#ffe77b')
}
function rushNext(){
 let g=rush
 if(!g.hearts){
 if(g.endless)return finishBee(g)
 rushDialog('<h2>נגמרו הלבבות</h2><p>אפשר להמשיך מאותה מילה עם שלושה לבבות חדשים.</p>','עוד ניסיון','rush.hearts=3;rushReset();rushResume()')
 return
 }
 if(!g.deck.length){
 let id=rushId();player.rushBest??={}
 let best=player.rushBest[id]||0;player.rushBest[id]=Math.max(best,g.score)
 const gain=completeGame(g.game,g.z)
 panel('<h2>'+titles[g.game]+' · '+(g.score>best?'שיא חדש!':'סיימת!')+'</h2><p>'+g.score+' נקודות · ★ '+(g.earned??g.correct*5)+'</p>'+gain+'<div class="row"><button onclick="arcade()">משחקים</button><button class="gold" onclick="startRush('+g.game+','+g.z+')">שוב</button></div>')
 return
 }
 if(g.out==='win'){
 const old=g.world;rushQuestion()
 if(g.mode===2){g.world=old;old.redirect();old.clock=-.28;old.queue=[]}
 if(player.sound!==false)say(data[g.key].en)
 }else if(g.mode===2&&g.out==='retry'){g.wait=0;g.world.redirect();g.world.clock=-.28}
 else rushReset()
}
function rushKey(key){
 let g=rush;if(!g||g.paused||g.wait)return
 if(g.mode===5)return g.world.key(key)
 g.held[key]=true;g.world.key(key)
}
const controls={ArrowLeft:'←',ArrowRight:'→',ArrowDown:'↓',ArrowUp:'↑',' ':'⤒',a:'←',d:'→',s:'↓',w:'↑'}
addEventListener('keydown',e=>{
 if(!rush||rush.paused)return
 if(e.key==='Escape')return rushPause()
 let key=rush.mode===5&&/^[1-4]$/.test(e.key)?e.key:controls[e.key];if(!key)return
 e.preventDefault();if(!e.repeat)rushKey(key)
})
addEventListener('keyup',e=>{if(rush)delete rush.held[controls[e.key]]})
addEventListener('blur',()=>rushPause())
document.addEventListener('visibilitychange',()=>{if(document.hidden)rushPause()})
function rushFrame(t){
 let g=rush;if(!g||g.paused)return
 g.acc+=Math.max(0,Math.min(.08,(t-g.last)/1000));g.last=t
 while(g.acc>=1/90&&rush===g&&!g.paused){
 g.acc-=1/90
 if(g.wait){g.wait-=1/90;if(g.wait<=0)rushNext()}
 else if(g.world.readyTicks)g.world.readyTicks--
 else{const dt=g.mode===5?1/90:g.speed/90;g.time+=dt;g.world.tick(dt)}
 }
 if(rush!==g||g.paused)return
 rushPaint();g.raf=requestAnimationFrame(rushFrame)
}
function rushPaint(){
 let g=rush,c=g.ctx;c.save();g.world.draw(c);c.restore()
 if(g.world.readyTicks){
 box(c,173,5,194,52,'#70ffda',20)
 txt(c,'מוכנים?',270,31,34,'#180c40')
 }
 if(g.wait){const y=g.mode===5?395:231;box(c,30,y,480,76,g.out==='win'?'#057966f5':'#412563f5',23);txt(c,g.message,270,y+38,26)}
}
function box(c,x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function txt(c,t,x,y,size,col='white'){c.fillStyle=col;c.font='900 '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)}
function skyFill(c,a,b){let l=c.createLinearGradient(0,0,0,540);l.addColorStop(0,a);l.addColorStop(1,b);box(c,0,0,540,540,l)}
function jewel(c,x,y,i,r=22){
 c.save();c.shadowColor=tones[i];c.shadowBlur=18;dot(c,x,y,r,tones[i]);c.restore()
 dot(c,x,y,r-4,'#10244d');txt(c,i+1,x,y+1,r*1.15,tones[i])
}
function poly(c,p,col){c.fillStyle=col;c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()}

let heroes
function loadHeroes(){
 if(heroes)return
 heroes=new Image()
 heroes.onload=()=>{if(rush)rushPaint()}
 heroes.src=getComputedStyle(document.documentElement).getPropertyValue('--rushHeroes').trim().slice(4,-1).replace(/["']/g,'')
}
function hero(c,i,x,y,size){
 if(!heroes.naturalWidth)return dot(c,x,y,size*.35,'#fdbe36')
 const w=heroes.width/2,h=heroes.height/2
 c.drawImage(heroes,i%2*w,Math.floor(i/2)*h,w,h,x-size/2,y-size/2,size,size)
}
