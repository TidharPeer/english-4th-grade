const lessMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function art(n,cls='',sheet='playArt'){
 const y=sheet==="playArt"&&n>=12?[99.4,97.8,96,99][n-12]:Math.floor(n/4)*100/3
 return `<span aria-hidden="true" class="art ${cls}" style="background-image:var(--${sheet});background-position:${n%4*100/3}% ${y}%"></span>`
}
function plate(n,c=''){return art(n,c,'foodArt')}
function glitter(el,color='#ffdf47',size=1){
 if(!el||lessMotion())return
 const r=el.getBoundingClientRect()
 for(let i=0;i<14;i++){
 let spark=document.createElement('i'),theta=i*Math.PI/7,dist=(38+Math.random()*68)*size
 spark.className='glint';spark.style.cssText='left:'+(r.x+r.width/2)+'px;top:'+(r.y+r.height/2)+'px;background:'+(i%3?color:'#fff')
 document.body.append(spark)
 let x=Math.cos(theta)*dist,y=Math.sin(theta)*dist
 spark.animate([{transform:'scale(0)'},{transform:'translate('+x*.68+'px,'+(y*.68-12)+'px) scale(1.25) rotate(100deg)',offset:.45},{transform:'translate('+x+'px,'+(y+22)+'px) scale(0) rotate(200deg)',opacity:0}],580+Math.random()*260).onfinish=()=>spark.remove()
 }
}
function track(){
 let a=arc;a.safe=Math.floor(Math.random()*3);a.obstacle=true
 $('stage').insertAdjacentHTML('beforeend',`<div id="track"><canvas id="asphalt"></canvas><div id="traffic"></div><div id="kart">${art(0)}</div><div class="rival">${art(1)}</div></div><div class="steer"><button aria-label="שמאלה" onclick="steerKart(-1)">◀</button><button aria-label="ימינה" onclick="steerKart(1)">▶</button></div>`)
 $('traffic').innerHTML=[0,1,2].map(i=>art(i===a.safe?3:2,'laneItem')).join('')
 $('track').onpointerdown=e=>{let r=e.currentTarget.getBoundingClientRect();steerKart(Math.floor(3*(e.clientX-r.left)/r.width)-a.lane)}
 steerKart(0);paintRoad(0)
}
function steerKart(d){
 let old=arc.lane
 arc.lane=Math.min(2,Math.max(0,old+d))
 $('kart').style.left=(arc.lane+.5)*100/3+'%'
 if(arc.lane!==old&&!lessMotion())$('kart').firstChild.animate([{rotate:'0deg'},{rotate:12*Math.sign(d)+'deg'},{rotate:'0deg'}],250)
}
function paintRoad(t){
 const el=$('asphalt'),w=el.clientWidth,h=el.clientHeight
 if(!w||!h)return
 const dpi=Math.min(2,devicePixelRatio)
 if(el.width!==Math.round(w*dpi)||el.height!==Math.round(h*dpi)){el.width=Math.round(w*dpi);el.height=Math.round(h*dpi)}
 const ctx=el.getContext('2d')
 ctx.setTransform(dpi,0,0,dpi,0,0);ctx.clearRect(0,0,w,h)
 const x=(u,v)=>w*(.5+u*(.24+.86*v))
 function band(left,right,top,bot,c){
 ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x(left,top),top*h);ctx.lineTo(x(right,top),top*h);ctx.lineTo(x(right,bot),bot*h);ctx.lineTo(x(left,bot),bot*h);ctx.closePath();ctx.fill()
 }
 band(-.5,.5,0,1,'#39445b')
 for(let side of [-1,1]){
 band(.49*side,.54*side,0,1,'#faf6da')
 band(.145*side,.19*side,0,1,'#303951')
 }
 let scroll=lessMotion()?0:arc.distance||0
 for(let i=-1;i<12;i++){
 const z=(i+scroll%1)/11
 if(z<0)continue
 for(let side of [-1,1]){
 band(.49*side,.54*side,z*z,(z+.049)**2,'#ef463c')
 band(.16*side,.174*side,z*z,(z+.041)**2,'#fffce2')

 }
 }
 const v=.04+.73*(.55*t+.45*t*t)
 $('traffic').style.top=v*100+'%'
 $('traffic').style.width=(.76+.24*t)*100+'%'
 const rival=el.parentElement.querySelector('.rival')
 let q=lessMotion()?.25:.22+.075*Math.sin(scroll*.41)
 rival.style.left=x(-.66,q)+'px';rival.style.top=q*h+'px'
}
function drive(){
 let a=arc,t=a.elapsed/(a.obstacle?2.15:gameGear(0)==='brakes'?4.65:3.65)
 paintRoad(t)
 if(t<1)return
 if(!a.obstacle)return result(a.opts[a.lane]===a.key)
 if(a.safe===a.lane){const bonus=gameGear(0)==='rims'?4:2;a.points+=bonus;bank(bonus);feedback('★ +'+bonus);chime(500);glitter($('kart'))}
 else{chime(130);feedback('זהירות! בחרו את התרגום הנכון');a.streak=0}
 a.elapsed=0;a.obstacle=false
 $('traffic').innerHTML=a.opts.map((k,i)=>'<b class="sign sign'+i+'">'+data[k].he+'</b>').join('')
 paintRoad(0)
}
function treasure(){
 let a=arc;a.batch=a.deck.splice(0,4);a.cards=shuffle(a.batch.flatMap(k=>[0,1].map(side=>({k,side}))))
 a.first=null
 $('stage').innerHTML='<div class="pirate">'+art(6)+'<strong>מפרץ האוצרות</strong></div><div class="dig">'+a.cards.map((c,i)=>'<button class="covered" aria-label="תיבה '+(i+1)+'" onclick="flipCard('+i+')">'+art(4)+'</button>').join('')+'</div>'
}
function flipCard(i){
 let a=arc,c=a.cards[i],btn=$('stage').querySelectorAll('button')
 if(a.busy||c.found||a.first===i)return
 let word=data[c.k][c.side?'he':'en']
 btn[i].className='exposed';btn[i].innerHTML=art(5)+'<span>'+word+'</span>';btn[i].ariaLabel=word
 if(!c.side)speakArc(data[c.k].en)
 if(a.first===null){a.first=i;return}
 let j=a.first;a.first=null
 if(c.k===a.cards[j].k){
 c.found=a.cards[j].found=true
 for(let n of [i,j]){btn[n].className='found';glitter(btn[n],'#7bffed',.7)}
 noteWord(c.k,true,'exposure');reward(1,gameGear(1)==='coins'?8:6);feedback('◆ '+data[c.k].en+' = '+data[c.k].he)
 if(a.cards.every(x=>x.found))later(arcRound)
 }else later(()=>{for(let n of [i,j]){btn[n].className='covered';btn[n].innerHTML=art(4);btn[n].ariaLabel='תיבה '+(n+1)}},gameGear(1)==='lens'?2:1.05)
}
function kitchen(){
 let a=arc,n=a.deck.length===6&&a.total===8?3:Math.min(2,a.deck.length)
 a.order=a.deck.slice(0,n);a.chosen=[]
 const items=shuffle([...a.order,...shuffle(a.pool.filter(k=>!a.order.includes(k))).slice(0,4-n)])
 $('stage').innerHTML=`<div class="orderLine">${plate(Math.floor((a.won+1)/2)%4,'guest')}<button class="ticket" dir="ltr" onclick="showOrder()"></button></div>
 <div id="pizza"></div>
 <div class="trays">${items.map(k=>`<button onclick="addFood('${k}')">${plate(4+a.pool.indexOf(k))}<span>${data[k].he}</span></button>`).join('')}</div>
 <div class="row"><button onclick="showOrder()">הזמנה</button><button onclick="clearPizza()">מחדש</button><button class="gold" onclick="serve()">להגיש</button></div>`
 bindTrays(items);clearPizza();showOrder()
}
function clearPizza(){if(!arc.busy){arc.chosen=[];$('pizza').innerHTML=plate(12,'pie')}}
function addFood(k){
 let a=arc;if(a.busy||a.chosen.length>=a.order.length)return
 a.chosen.push(k)
 const id=4+a.pool.indexOf(k)
 $('pizza').insertAdjacentHTML('beforeend',plate(id,'slice t'+a.chosen.length));chime(350)
}
function celebrateOrder(){
 glitter(document.querySelector('.guest'))
 if(lessMotion())return
 const pizza=$('pizza'),p=pizza.getBoundingClientRect(),q=document.querySelector('.guest').getBoundingClientRect()
 pizza.animate([{transform:'none'},{transform:'translate('+(q.x+q.width/2-p.x-p.width/2)+'px,'+(q.y-p.y)+'px) scale(.23)',opacity:0}],{duration:790,fill:'forwards'})
}
function dragonTier(){return Math.min(2,Math.floor((player.dragonXP||0)/8))}
function castFlare(){
 const hero=$('wyrm'),r=$('rune').getBoundingClientRect(),h=hero.getBoundingClientRect()
 hero.innerHTML=art(12+dragonTier())
 if(lessMotion())return
 const gem=document.createElement('div')
 gem.className='comet';gem.innerHTML=art(15);$('stage').append(gem)
 const x=r.left+r.width/2,y=r.top
 gem.animate([{left:x+'px',top:y+'px'},{left:(h.x+h.width/2)+'px',top:(h.y+h.height/2)+'px',rotate:'180deg'}],430).onfinish=()=>{
 if(hero.isConnected){glitter(hero,'#8affde',1.5);hero.classList.add('shine')}
 gem.remove()
 }
}

// Tapping and dragging share the same order logic and timing.
function bindTrays(items){
 document.querySelectorAll('.trays button').forEach((b,i)=>{
 let start,ghost
 function clear(){ghost?.remove();ghost=null;start=null;$('pizza')?.classList.remove('target')}
 b.onpointerdown=e=>{
 if(arc?.busy||!e.isPrimary||e.button!==0)return
 start=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)
 }
 b.onpointermove=e=>{
 if(!start||!e.isPrimary)return
 if(!ghost&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>10){
 ghost=b.firstElementChild.cloneNode();ghost.classList.add('dragFood');$('arena').append(ghost);$('pizza').classList.add('target')
 }
 if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}
 }
 b.onpointerup=e=>{
 if(!ghost){clear();return}
 const r=$('pizza').getBoundingClientRect()
 if(e.clientX>=r.left-10&&e.clientX<=r.right+10&&e.clientY>=r.top-10&&e.clientY<=r.bottom+10)addFood(items[i])
 clear()
 const cancel=evt=>{evt.stopImmediatePropagation();evt.preventDefault()}
 b.addEventListener('click',cancel,{capture:true,once:true})
 setTimeout(()=>b.removeEventListener('click',cancel,true),320)
 }
 b.onpointercancel=clear
 })
}
