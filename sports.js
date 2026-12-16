// Keep the selected vocabulary as the question pool, even when a short list needs distractors.
function sportsChoices(g){
 const choices=[g.key],count=g.mode===5?4:3
 for(const k of [...shuffle(g.pool),...shuffle(keys)]){
 if(choices.every(id=>data[id].he!==data[k].he&&data[id].en!==data[k].en))choices.push(k)
 if(choices.length===count)break
 }
 return shuffle(choices)
}
function sportsCard(i){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=540
 const c=canvas.getContext('2d')
 if(i===10){
 meadow(c,0);flowers(c,420,240,190)
 c.translate(205,248);c.scale(4.2,4.2);bee(c,0)
 }else{
 return '<button onclick="pickGame(11)"><span class="thumb cupCard"></span><strong>'+titles[i]+'</strong></button>'
 }
 return '<button onclick="pickGame('+i+')"><img alt="" class="thumb" src="'+canvas.toDataURL()+'"><strong>'+titles[i]+'</strong></button>'
}
function meadow(c,scroll){
 skyFill(c,'#309deb','#fff7be')
 dot(c,431,89,51,'#fff4a2')
 for(let i=0;i<5;i++){
 const x=wrap(i*189-scroll*.22,740)-100,y=62+i%3*76
 for(let j=-1;j<=1;j++)dot(c,x+j*31,y+Math.abs(j)*11,31-Math.abs(j)*9,'#ffffffbb')
 }
 for(let i=0;i<8;i++)dot(c,wrap(i*156-scroll*.4,940)-200,570+i%3*25,122,'#76c9a6')
 for(let i=0;i<12;i++)dot(c,wrap(i*82-scroll*.65,820)-140,555+i%2*12,74,'#329d82')
}
function flowers(c,x,y,gap){
 for(const d of [-1,1]){
 const cy=y+d*(gap/2+30)
 box(c,x-17,d<0?0:cy,34,d<0?cy:540-cy,'#14736a',10)
 box(c,x-9,d<0?0:cy,9,d<0?cy:540-cy,'#87dc5d',5)
 for(let i=0;i<8;i++)dot(c,x+Math.cos(i*Math.PI/4)*21,cy+Math.sin(i*Math.PI/4)*21,11,'#f45a87')
 dot(c,x,cy,17,'#ffdc55');dot(c,x-4,cy-5,6,'#fff2ae')
 }
}
function bee(c,t){
 c.save();c.rotate(-.6+Math.sin(t*27)*.42)
 box(c,-11,-30,16,29,'#eaffff',8);c.restore()
 dot(c,0,0,20,'#452546');dot(c,0,0,17,'#ffd33d')
 box(c,-10,-16,6,32,'#542942',3)
 dot(c,9,-4,6,'white');dot(c,11,-4,3,'#222342');dot(c,8,6,3,'#ff9463')
}
// Keep word records separate from the old fixed-length point scores.
const beeRecordId=()=>rushId()+'-words'
const beeBest=()=>player.rushBest?.[beeRecordId()]||0
const beeRound=g=>1+Math.floor(g.correct/g.pool.length)
function beeIntro(g){
 rushDialog(`<h2>🐝 ${titles[g.game]}</h2><p>${rushTips[g.mode]}</p>
 <p>אחרי כל ${g.pool.length} מילים מתחיל סיבוב מהיר יותר. התנגשות או תרגום שגוי עולים בלב.</p>
 <div class="row">${levels.map((l,i)=>`<button class="${i===g.level?'chosen':'pale'}" onclick="rush.level=${i};rushIntro()">${l}</button>`).join('')}</div>
 <p>🏆 שיא אישי: ${beeBest()} מילים</p>`,'יוצאים לדרך','rushStart()')
}
function beeStatus(g){
 $('rstatus').textContent='סיבוב '+beeRound(g)+' · מילים '+g.correct+' · 🏆 '+(g.correct>g.previousBest?'שיא חדש! ':'שיא ')+beeBest()
}
function continueBee(g){
 const last=g.key
 if(!g.deck.length){
 if(!g.gain)g.gain=completeGame(g.game,g.z)
 g.deck=shuffle(g.pool)
 if(g.deck[0]===last)g.deck.push(g.deck.shift())
 }
 rushQuestion(true)
 g.world.nextStretch()
 if(g.endless)beeStatus(g)
 else $('rstatus').textContent=levels[g.level]+' · '+g.correct+' מתוך '+g.pool.length+' · '+g.score+' נקודות'
 chime(710,.15)
 if(player.sound!==false)say(data[g.key].en)
}
function finishBee(g){
 panel(`<h2>${g.correct>g.previousBest?'🏆 שיא אישי חדש!':'🐝 הטיסה הסתיימה'}</h2>
 <p>${g.correct} מילים · סיבוב ${beeRound(g)} · ★ ${g.correct*5}</p>
 <p>שיא אישי: ${beeBest()} מילים · ${levels[g.level]}</p>
 ${g.gain||''}<div class="row"><button onclick="arcade()">משחקים</button>
 <button class="gold" onclick="startRush(10,${g.z})">לטיסה נוספת</button></div>`)
}
class BeeFlight{
 constructor(g){
 this.g=g;this.y=270;this.v=0;this.distance=0;this.flying=false
 this.nextStretch()
 }
 nextStretch(){
 const g=this.g,step=Math.min(8,beeRound(g)-1)
 this.start=this.distance
 this.speed=175+step*12
 this.gap=210-g.level*16-step*6+(gameGear(10)==='bloom'?44:0)
 this.gates=[this.flying?590:440,this.flying?910:760].map(x=>({x,y:195+Math.random()*150}))
 this.finish=this.flying?1250:1100
 this.notice=this.flying?(g.endless&&g.correct%g.pool.length===0?'סיבוב '+beeRound(g)+' ⚡':'✓  +5 ★'):''
 }
 key(k){
 if(k!=='⤒'&&k!=='↑')return
 this.flying=true;this.v=-280
 }
 tick(dt){
 if(!this.flying)return
 this.distance+=dt*this.speed
 const travel=this.distance-this.start
 this.v=Math.min(gameGear(10)==='feather'?185:340,this.v+920*dt)
 this.y+=this.v*dt
 if(this.y<16||this.y>524)return rushResult('crash')
 for(const gate of this.gates){
 if(Math.abs(gate.x-travel-110)<42&&Math.abs(this.y-gate.y)>this.gap/2-16)return rushResult('crash')
 }
 if(travel>=this.finish-110)rushResult('answer',Math.floor(this.y/180))
 }
 draw(c){
 meadow(c,this.distance)
 const travel=this.distance-this.start
 for(const gate of this.gates)flowers(c,gate.x-travel,gate.y,this.gap)
 if(this.notice&&travel<150){
 box(c,179,14,182,45,'#102553e8',18)
 txt(c,this.notice,270,37,25,'#ffed81')
 }
 const finish=this.finish-travel
 if(finish<540)for(const y of [180,360])box(c,finish-50,y-2,100,4,'#ffffffcc',2)
 for(let i=0;i<3;i++){
 box(c,finish-24,180*i+3,48,174,tones[i]+'dc',16)
 jewel(c,finish,90+180*i,i,25)
 }
 c.save();c.translate(110,this.y);c.rotate(this.v*.0012);bee(c,this.g.time);c.restore()
 if(!this.flying){
 box(c,146,368,248,58,'#102553e8',22)
 txt(c,'לחצו כדי לעוף',270,397,28)
 }
 }
}
const cupArt={}
function loadCupArt(){
 for(const key of ['nightPitch','tigerKit']){
 if(cupArt[key])continue
 const img=cupArt[key]=new Image()
 img.onload=()=>{if(rush?.mode===5)rushPaint()}
 img.src=getComputedStyle(document.documentElement).getPropertyValue('--'+key).trim().slice(4,-1).replace(/["']/g,'')
 }
}
function turfShadow(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w,h)
 const shade=c.createRadialGradient(0,0,0,0,0,1)
 shade.addColorStop(0,'#061530a8');shade.addColorStop(1,'#06153000')
 dot(c,0,0,1,shade);c.restore()
}
function stadium(c,impact,x,y){
 if(cupArt.nightPitch.naturalWidth)c.drawImage(cupArt.nightPitch,0,0,540,540)
 else skyFill(c,'#123568','#4cc155')
 // The mesh bows around the point of impact and springs back.
 const pulse=impact>0?Math.sin(impact*19)*Math.exp(-impact*4):0
 box(c,16,91,508,260,'#08194c99')
 c.beginPath()
 for(const vertical of [true,false]){
 for(let line=0;line<=(vertical?24:12);line++){
 for(let step=0;step<=(vertical?12:24);step++){
 const a=18+21*(vertical?line:step),b=93+21*(vertical?step:line)
 const d=pulse*Math.exp(-((a-x)**2+(b-y)**2)/9000)*.26
 const u=a+(270-a)*d,v=b+(217-b)*d
 if(step)c.lineTo(u,v);else c.moveTo(u,v)
 }
 }
 }
 c.strokeStyle='#d5efff69';c.lineWidth=1.6;c.stroke()
 box(c,0,345,540,6,'#fff9')
 for(const a of [12,514]){
 const paint=c.createLinearGradient(a,0,a+14,0)
 paint.addColorStop(0,'#91b8de');paint.addColorStop(.5,'white');paint.addColorStop(1,'#d4f3ff')
 box(c,a,87,14,267,paint,5)
 }
 box(c,12,85,516,16,'#8ebae4',6);box(c,12,85,516,11,'#fff',5)
}
function tiger(c,dir,high,t,idle){
 const kit=cupArt.tigerKit
 if(!kit.naturalWidth)return
 const d=Math.sin(Math.max(0,(t-.13)/.87)*Math.PI/2)
 const x=270+dir*(high?91:67)*d
 turfShadow(c,x,348,102-26*d,18)
 c.save();c.translate(x,0)
 if(t<.2){
 const h=187+4*Math.sin(idle*4)-t*90
 c.drawImage(kit,83,48,472,527,-h*.448,349-h,h*.896,h)
 }else{
 c.scale(dir,1)
 if(high)c.drawImage(kit,50,633,567,609,-105,125+42*(1-d)-40*Math.sin(Math.PI*d),210,226)
 else c.drawImage(kit,630,102,624,390,-125,203-31*Math.sin(Math.PI*d),250,156)
 }
 c.restore()
}
function cupBall(c,x,y,r,angle){
 c.save();c.translate(x,y);c.rotate(angle)
 if(cupArt.tigerKit.naturalWidth)c.drawImage(cupArt.tigerKit,721,716,433,434,-r,-r,r*2,r*2)
 else dot(c,0,0,r,'white')
 c.restore()
}
function cupParty(c,t){
 for(let i=0;i<62;i++){
 const x=270+(i%2?1:-1)*(240-(i*73%285)*t)
 const y=300-(340+i*47%530)*t+440*t*t
 c.save();c.translate(x,y);c.rotate(i+t*8)
 box(c,-4,-8,8,16,['#ffdc33','#3cf6ee','#fff','#ff598c'][i%4],2)
 c.restore()
 }
}
function penaltyStatus(g){
 $('health').textContent='⚽ '+g.correct
 $('rstatus').textContent='שערים '+g.correct+' מתוך '+g.pool.length+' · ★ '+g.earned
}
class Penalties{
 constructor(g){
 loadCupArt();this.g=g;this.shot=null
 const blocked=gameGear(11)==='coach'?shuffle([0,1,2,3].filter(i=>g.opts[i]!==g.key))[0]:-1
 $('corners').classList.remove('shooting')
 $('corners').innerHTML=g.opts.map((k,i)=>'<button dir="rtl" '+(i===blocked?'disabled':'')+'><small>'+(i+1)+'</small> '+esc(data[k].he)+'</button>').join('')
 this.buttons=[...$('corners').children]
 this.buttons.forEach((button,i)=>button.onclick=()=>this.key(String(i+1)))
 }
 key(k){
 const i=Number(k)-1
 if(this.g.paused||this.g.wait||this.shot||!this.buttons[i]||this.buttons[i].disabled)return
 const ok=this.g.opts[i]===this.g.key
 this.shot={i,ok,t:0,help:this.g.help}
 $('corners').classList.add('shooting')
 chime(260,.09)
 }
 tick(dt){
 const s=this.shot
 if(!s)return
 s.t+=dt
 if(s.t>=.72){
 this.g.help=s.help
 if(!s.ok)this.buttons.forEach((b,i)=>{if(this.g.opts[i]===this.g.key)b.classList.add('goalWord')})
 rushResult('answer',s.i)
 }
 }
 draw(c){
 const s=this.shot,t=s?Math.min(1,s.t/.65):0
 const side=s&&s.i%2===1?1:-1,high=s&&s.i<2
 const targetY=high?148:280
 const impact=s?.ok&&!lessMotion()?Math.max(0,s.t-.65+(this.g.wait?1.35-this.g.wait:0)):0
 stadium(c,impact,270+side*164,targetY)
 tiger(c,s?.ok?-side:side,high,t,this.g.time)
 const pos=p=>[270+side*164*p,458+(targetY-458)*p-75*Math.sin(p*Math.PI)]
 const [x,y]=pos(t)
 turfShadow(c,x,495-150*t,57-30*t,14)
 if(t>0&&t<1&&!lessMotion()){
 for(let i=7;i>0;i--)dot(c,...pos(Math.max(0,t-i*.026)),23-i*2,'#ffe57470')
 }
 cupBall(c,x,y,48-26*t,side*t*8)
 if(impact)cupParty(c,impact)
 }
}
