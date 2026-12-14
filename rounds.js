const run=()=>player.runs[player.current],current=()=>run().q[run().i]
function play(){
 if(current().type==="kite")return kite()
 let {k,type,choices,help}=current(),w=data[k],d=type==='delivery',learn=type==='learn',rev=type==='reverse',spell=type==='spell',r=run()
 let prompt=d?tasks[section][0]:rev||spell?w.he:w.en
 panel(`<div class="between"><button class="pale" onclick="area(${section})">הפסקה</button>${missions[player.current]}<span>${r.i+1}/${r.q.length}</span></div><div class="meter">${r.q.map((_,i)=>'<i class="'+(i<r.i?'yes':'')+'"></i>').join('')}</div>
 <p>${learn?'נכיר מילה חדשה':d?'בחרו שני פריטים למשלוח':rev?'איך אומרים באנגלית?':spell?'נסו לכתוב באנגלית':'מה הפירוש בעברית?'}</p>
 ${learn?'<div class="icon">'+w.icon+'</div>':''}
 <button class="word" dir="auto" onclick="hint()">${prompt}</button>
 <div class="hint" id="hint" aria-live="polite">${learn?w.he:''}</div>
 <div class="row"><button class="pale" onclick="speakPrompt()">🔊 לשמיעה</button>${learn?'':'<button class="pale" onclick="hint()">'+(rev||spell?'גילוי התשובה':'תרגום')+'</button>'}</div><div id="audioMsg" class="quiet"></div>
 ${learn?'<p></p><button class="gold" onclick="advance()">הבא ◀</button>':spell?`<form class="row" onsubmit="event.preventDefault();checkText()" style="margin-top:18px"><input id="answer" aria-label="English" dir="ltr" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="pale">בדיקה</button></form><button class="wide" onclick="hint();finish(false)">אמרתי בקול, אפשר לבדוק</button>`:`<div class="answers">${choices.map(a=>`<button dir="auto" onclick="choose(this,'${a}')">${rev?data[a].en:'<span class="icon">'+data[a].icon+'</span>'+data[a].he}</button>`).join('')}</div>`}
 <div role="status" id="feedback"></div><button id="go" class="gold" hidden onclick="advance()">המשך ◀</button>`)
 if(help)hint()
 if(!rev&&!spell)speakPrompt()
}
function speakPrompt(){if(locked)return;let q=current();if(['reverse','spell'].includes(q.type)&&!locked)hint();say(q.type==='delivery'?tasks[section][0]:data[q.k].en)}
function hint(){
 if(locked)return;
 let q=current()
 if(!locked&&q.type!=='learn'&&!q.help){q.help=true;save()}
 $('hint').textContent=q.type==='delivery'?tasks[section][1]:data[q.k].en+' = '+data[q.k].he
}
function choose(btn,a){
 if(locked||btn.disabled)return
 let q=current(),d=q.type==='delivery'
 btn.disabled=true
 if(d?tasks[section][2].includes(a):q.k===a){
 btn.className='hit'
 if(d&&document.querySelectorAll('.hit').length<2){$('feedback').textContent='מצוין! נשאר עוד פריט אחד.';return}
 finish(true)
 }else{
 btn.className='miss';q.help=true;save()
 $('feedback').textContent=data[a].en+' = '+data[a].he+' • ננסה שוב'
 if(document.querySelectorAll('.miss').length>=2)hint()
 }
}
function checkText(){
 if(locked)return
 let a=$('answer').value.trim().toLowerCase().replace(/[.!?]+$/,'').replace(/\s+/g,' ')
 if(a===data[current().k].en.toLowerCase())finish(true)
 else{current().help=true;save();$('feedback').textContent='עוד ניסיון? האות הראשונה היא '+data[current().k].en[0]}
}
function finish(ok){
 if(locked)return
 locked=true;document.querySelectorAll(".word,.focus .row button,.focus .wide").forEach(b=>b.disabled=true)
 let q=current(),w=data[q.k],ind=ok&&!q.help
 if(q.type!=='delivery'){
 noteWord(q.k,ok,q.type==='listen'?'read':q.type,q.help)
 let s=player.words[q.k]??={wins:0,step:0}
 if(ind){s.wins++;if(q.type==='spell')s.written=true}
 if(!ind||!s.due||s.due<=Date.now()){
 s.step=ind?Math.min(s.step+1,4):0
 s.due=Date.now()+86400000*[1,1,3,7,14][s.step]
 }
 if(!ind&&!q.retry)run().q.splice(run().i+3,0,{...q,help:false,retry:true,type:'listen',choices:shuffle(q.choices||ids(player.current).filter(a=>a!==q.k).slice(0,2).concat(q.k))})
 }
 $('feedback').innerHTML='<p>'+(q.type==='delivery'?'📬 המשלוח הגיע!':(ind?'🌟 כל הכבוד! ':'💛 נזכור יחד: ')+w.en+' = '+w.he)+'</p>'
 $('go').hidden=false
 if(q.type!=='delivery')say(w.en)
 advanceState()
}
function advanceState(){
 let n=player.current,r=run()
 if(current().type==='learn')record(current().k,'view','view')
 r.i++
 if(r.i===r.q.length){
 if(!player.done.includes(n))player.done.push(n)
 delete player.runs[n];player.current=null
 }
 save()
}
function advance(){
 if(!locked)advanceState()
 if(player.current!==null)return play()
 let n=next()
 panel('<div class=icon>'+prizes[player.done.length-1]+'</div><h2>⭐ המשלוח הושלם!</h2><p>'+player.done.length+' מתוך 18 משלוחים</p><p>'+(n<0?'🏆 הפארק כולו חוגג איתך!':'המשימה הבאה: '+missions[n])+'</p><div class="row">'+back+(n<0?'':'<button class="gold" onclick="start('+n+')">עוד משלוח</button>')+'</div>')
}
