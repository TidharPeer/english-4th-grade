const prizes=Array.from('🍁🧦🪁🌈🧤🌞🌳🏀🏆🏠🌟🌙🍦🍓🧺🎨🐬👑')
function collect(){
 panel('<h2>המתנות של פיפ</h2><p>כל משלוח חדש מוסיף מתנה לאוסף</p><div class="grid">'+prizes.map((x,i)=>'<div class="icon">'+(player.done.length>i?x:'·')+'</div>').join('')+'</div>'+back)
}
function kite(){
 let q=current(),w=data[q.k=q.targets[q.caught.length]]
 panel(`<div class="between"><button class="pale" onclick="area(${section})">הפסקה</button>עפיפוני המילים <span>${q.caught.length}/${q.targets.length}</span></div>
 <p>תפסו את העפיפון המתאים!</p><button class="word" onclick="hint()">${w.en}</button>
 <div id="hint" class="hint" role="status">${q.help?w.he:''}</div>
 <div class="row"><button class="pale" onclick="speakPrompt()">🔊 לשמיעה</button><button class="pale" onclick="hint()">תרגום</button></div><div id="audioMsg"></div>
 <div style="background:linear-gradient(#8bdcff,#ecfcff);border-radius:24px;margin-top:18px;padding:24px 6px;display:grid;grid-template-columns:1fr 1fr;gap:14px">${q.choices.map((a,i)=>q.caught.includes(a)?'<div class="icon">⭐</div>':`<button style="background:${colors[i]};padding:8px 3px;animation:bob ${3+i/2}s infinite" onclick="catchKite('${a}')"><span class="icon">🪁</span>${data[a].he}</button>`).join('')}</div>`)
 say(w.en)
}
function catchKite(a){
 let q=current()
 if(a!==q.k){record(q.k,'read','miss');q.help=true;save();$('hint').textContent=data[a].en+' = '+data[a].he+' • ננסה שוב';return}
 noteWord(a,true,'read',q.help||q.choices.length-q.caught.length===1);q.caught.push(a);q.help=false
 if(q.caught.length===q.targets.length){advance();return}
 q.k=q.targets[q.caught.length];save();kite()
}
