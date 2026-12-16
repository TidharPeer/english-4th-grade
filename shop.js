// Permanent purchases are shared across a player's units. Keep the original five numeric IDs.
const goods=[['🐲','דרקון',30],['🦁','אריה',45],['🦋','פרפר',60],['🌸','שובל ורוד',80],['🌊','שובל ים',100],
 ["🔥","להבה",45],
 ["🌈","קשת",120],
 ["⚡","ברק",75],
 ["🍉","אבטיח",35],
 ["🍭","סוכרייה",55],
 ["💎","יהלום",165],
 ["🌌","גלקסיה",145],
 ["🏆","זהב",250],
 ["🐼","פנדה",20,"avatar"],
 ["🐙","תמנון",25,"avatar"],
 ["🐝","דבורה",15,"avatar"],
 ["🐧","פינגווין",35,"avatar"],
 ["🐬","דולפין",40,"avatar"],
 ["🦉","ינשוף",45,"avatar"],
 ["🦖","דינוזאור",65,"avatar"],
 ["🤖","רובוט",70,"avatar"],
 ["🦚","טווס",75,"avatar"],
 ["👽","חייזר",85,"avatar"],
 ["🧜‍♀️","בת הים",100,"avatar"],
 ["🧙‍♂️","קוסם",110,"avatar"],
 ["🦸","גיבור על",135,"avatar"],
 ["👑","כתר המלוכה",200,"avatar"]]
const hangarTabs={craft:'כלי טיס',course:'אתגרים',sky:'שמיים',style:'סגנון',crew:'צוות'}
const gameBadges=['🏎️','🏴‍☠️','🍕','🐉','✈️','🐠','🛣️','🛶','🐍','🧊','🐝','⚽']
const gameGear=game=>player?.hangar?.['game'+game]
const hangarItems=[
 ['bloom','game10','פרחי ענק',75,'המרווח בין הפרחים גדל כדי שיהיה קל יותר לעבור.','🌻'],
 ['feather','game10','כנפי משי',110,'הדבורה יורדת לאט יותר בין הלחיצות.','🪶'],
 ['coach','game11','עצת המאמן',90,'המאמן פוסל פינה שגויה אחת לפני כל בעיטה.','📋'],
 ['boots','game11','נעלי זהב',155,'גול בלי עזרה בניסיון הראשון שווה שבעה כוכבים במקום חמישה.','👟'],
 ['brakes','game0','בלמי זמן',65,'עוד שנייה לבחירת הנתיב עם התרגום הנכון.','⏱️'],
 ['rims','game0','גלגלי זהב',145,'ארבעה כוכבים במקום שניים על כל מעבר בטוח במחסום.','🛞'],
 ['lens','game1','זכוכית מגדלת',45,'קלפים שלא התאימו נשארים גלויים לשתי שניות.','🔎'],
 ['coins','game1','מטבעות פיראטים',150,'שמונה כוכבים במקום שישה על כל זוג שמצאתם.','🪙'],
 ['recipe','game2','ספר מתכונים',55,'ההזמנה נשארת גלויה שמונה שניות במקום ארבע.','📖'],
 ['oven','game2','תנור לבנים',120,'הפיצה נשארת חמה לבונוס במשך 25 שניות במקום 15.','🔥'],
 ['wand','game3','שרביט הירח',80,'האור הזהוב נע לאט יותר ב־30%.','🪄'],
 ['scale','game3','קשקש עתיק',185,'הדרקון צובר פי שניים ניסיון בכל הצלחה.','🐲'],
 ['coral','game5','שונית רגועה',70,'הדגים שוחים לאט יותר ב־30%.','🪸'],
 ['net','game5','רשת בזק',135,'הרשת מגיעה לדגים בחצי מהזמן.','⚡'],
 ['steer','game6','הגה ספורט',85,'עוברים בין נתיבים מהר יותר.','🏎️'],
 ['airbag','game6','כרית אוויר',160,'מתחילים את המשחק עם ארבעה לבבות במקום שלושה.','❤️'],
 ['logs','game7','סירה רחבה',95,'הסירות בשני חלקי הנהר רחבות יותר בחצי משבצת.','🛶'],
 ['current','game7','עוגן קסום',125,'הזרם והסירות נעים לאט יותר ב־25%.','⚓'],
 ['snail','game8','שעון חילזון',75,'הזנב נע לאט יותר ב־25%.','🐌'],
 ['tail','game8','זנב קצר',155,'הזנב חוזר לאורך ההתחלתי בתחילת כל סיבוב.','🦎'],
 ['ledge','game9','מדפי קרח',90,'משטחי הקפיצה רחבים יותר.','❄️'],
 ['freeze','game9','גביש קפוא',140,'משטחי הקרח מפסיקים לנוע מצד לצד.','💎'],
 ['jet','craft','בז הברק',75,'טורבו וכוכבים כפולים אחרי שתי תשובות עצמאיות ברצף במקום שלוש.'],
 ['orb','craft','צלחת המגנט',160,'מושכת כוכבים ממרחק גדול יותר. עדיין צריך להתחמק מברקים!'],
 ['ace','craft','כנפי המגן',240,'מגן מפני ברק אחד. כל תשובה נכונה בלי עזרה מטעינה אותו מחדש.'],
 ['weave','course','סלאלום סערה',115,'טסים מהר בין ענני ברק צפופים. אספו חמישה כוכבים בקטע בלי לפגוע בענן וקבלו עוד שלושה.'],
 ['tide','course','גלי כוכבים',195,'הכוכבים זזים למעלה ולמטה! אספו שבעה בקטע בלי לפגוע בענן וקבלו עוד חמישה.'],
 ['sunset','sky','שקיעת מנגו',50,'טסים מעל העמק באור זהוב של סוף היום.'],
 ['orbit','sky','טבעות שבתאי',140,'יוצאים לחלל בין כוכבים וכוכב לכת ענקי עם טבעות.'],
 ['polar','sky','זוהר הצפון',95,'פסים של אור ירוק וסגול צובעים את שמי הלילה.'],
 ['snack','crew','גור העננים',60,'בסיום כל משחק תקבלו עוד מנת מזון לחבר במפת ההרפתקה.',portrait('pet',1)],
 ['scout','crew','השועל המעופף',130,'בסיום כל משחק תקבלו עוד 10 נקודות ניסיון במפת ההרפתקה.',portrait('pet',2)],
 ['keeper','crew','שומר השמיים',280,'בסיום כל משחק תקבלו עוד 5 כוכבים לחנות.',portrait('pet',3)],
 ['glide','course','גלישה רגועה',35,'טסים לאט בלי ענני ברק. אספו שישה כוכבים בקטע וקבלו עוד אחד.'],
 ['dash','course','מרוץ הבזק',175,'טסים במהירות הטורבו. אספו שישה כוכבים בקטע בלי לפגוע בענן וקבלו עוד ארבעה.'],
 ['moonlit','sky','ליל ירח',65,'ירח מלא מאיר את העמק בגוונים של כחול.'],
 ['peach','sky','זריחת אפרסק',25,'השמש עולה בין עננים ורודים.'],
 ['mintsky','sky','יער האזמרגד',85,'קרני שמש ירוקות חוצות את העמק.'],
 ['eclipse','sky','ליקוי חמה',190,'טבעת אש זוהרת בשמיים סגולים.'],
 ['snowfall','sky','פתיתי שלג',110,'פתיתים לבנים מנצנצים מעל העמק הכחול.'],
 ['chef','crew','שף הפנדה',180,'בסיום כל משחק תקבלו מנת מזון נוספת ועוד 5 נקודות ניסיון.','🐼'],
 ['pirate','crew','תוכי האוצר',320,'בסיום כל משחק תקבלו עוד 3 כוכבים ו־5 נקודות ניסיון.','🦜'],
 ...goods.map(([icon,name,cost,kind],i)=>{
 const slot=kind||(i<3?'avatar':'trail')
 return [i,slot,name,cost,slot==='avatar'?'דמות חדשה ליד הכינוי שלך.':'שובל צבעוני מאחורי כלי הטיס שלך.',icon]
 })
].map(([id,slot,name,cost,info,icon])=>({id,slot,name,cost,info,icon}))
const hangarItem=id=>hangarItems.find(it=>it.id===id)
const hasItem=it=>typeof it.id==='number'?player.owned?.includes(it.id):player.unlocks?.includes(it.id)
function wearing(it){
 if(it.slot==='avatar')return player.avatar===it.icon
 if(it.slot==='trail')return player.trail===it.id-2
 return player.hangar?.[it.slot]===it.id
}
function aircraft(id){
 if(!id)return '<span class="shopPip"></span>'
 const color={jet:['#ff8156','#dc1942','#86153e'],orb:['#a5fffc','#11c8ca','#036caa'],ace:['#ffed72','#ffa20b','#c45114']}[id]
 const body=id==='jet'?`
 <path fill="url(#paint)" d="M51 62 24 9Q45 4 56 15L119 63M46 92 24 126Q47 133 66 116L105 92"/>
 <path fill="#ffe469" d="M32 66Q-18 77 31 91L68 80Z"/><path fill="white" stroke="none" d="M48 71 13 78 48 83Z"/>
 <path fill="#3d527c" d="M33 56H71V99H33Z"/><path fill="url(#metal)" d="M49 48Q165 14 221 75Q170 135 49 107Z"/>
 <path fill="url(#paint)" d="M171 45Q205 56 221 75Q203 94 171 103Q185 79 171 45ZM115 81 55 119H101L156 82Z"/>
 <path stroke="white" d="M185 60 199 67"/><circle cx="132" cy="61" r="24" fill="#f9be3e"/><circle cx="132" cy="61" r="18" fill="url(#glass)"/>`:
 id==='orb'?`
 <path fill="url(#glass)" d="M54 76C48 -12 181 -16 186 76Z"/>
 <path fill="url(#paint)" d="M16 74Q119 145 224 74Z"/>
 <ellipse fill="url(#metal)" cx="120" cy="74" rx="106" ry="23"/>
 <ellipse fill="url(#paint)" cx="120" cy="66" rx="89" ry="16"/>
 ${[47,83,120,157,193].map((x,i)=>'<circle fill="#fff766" cx="'+x+'" cy="'+(88-Math.abs(i-2)*4)+'" r="7"/>').join('')}
 <path stroke="#fff" stroke-width="7" d="M79 41Q89 25 109 25"/>
 <path stroke="#63ffff" d="M74 115Q120 130 163 115M96 128H140"/>`:`
 <path fill="#334277" d="M90 31H154V82H90Z"/><path fill="url(#paint)" d="M17 74 9 30Q49 24 59 69L170 53Q207 57 199 89Q172 125 17 84Z"/>
 <path fill="url(#glass)" d="M134 61Q132 36 157 40L167 59Z"/>
 <path fill="url(#paint)" d="M50 30Q52 16 83 16H165Q187 19 184 31ZM69 89 30 119Q61 135 104 118L143 89Z"/>
 <path stroke="white" d="M23 43 32 59M70 106 89 95"/>
 <path fill="#e74c47" d="M176 54Q215 47 212 79Q205 98 176 99Z"/>
 <g class="prop"><ellipse cx="211" cy="75" rx="6" ry="52" fill="white"/><circle fill="#ffd752" cx="211" cy="75" r="10"/></g>`
 // SVG image isolates gradient IDs when multiple aircraft are in view.
 const gradient=(name,colors)=>'<linearGradient id="'+name+'" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/2+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 144"><defs>'+gradient('paint',color)+gradient('metal',['#fff','#edf9ff','#7aa9dc'])+gradient('glass',['#f5ffff','#47d9ff','#263986'])+'</defs><g stroke="#192559" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>'
 return '<img alt="" class="machine" src="data:image/svg+xml,'+encodeURIComponent(svg)+'">'
}
function shopScene(it){
 const sky=it?.slot==='sky'?it.id:player.hangar?.sky||'day'
 const craft=it?.slot==='craft'?it.id:player.hangar?.craft
 const trail=it?.slot==='trail'?it.id-2:player.trail||0
 const course=it?.slot==='course'?it.id:player.hangar?.course
 return `<span aria-hidden="true" class="showroom ${sky} ${course||''}">
 <span class="sample trail${trail}">${aircraft(craft)}</span>
 ${[0,1,2].map(i=>'<i style="--n:'+i+'">★</i>').join('')}${course==='weave'?'<b>🌩️</b>':''}</span>`
}
function shop(tab='game0',message=''){
 if(!player){pendingGame='shop';return players()}
 pendingGame=null
 const style=tab==='style'||tab==='trail'
 const items=hangarItems.filter(it=>it.slot===(tab==='style'?'avatar':tab))
 const game=tab.startsWith('game')?Number(tab.slice(4)):4
 const equipped=hangarItem(gameGear(game))
 const flightTab=game===4&&!style&&tab!=='crew'
 const gear=['craft','course','sky'].map(slot=>hangarItem(player.hangar?.[slot])?.name).filter(Boolean)
 render(`<section id="hangar">
 <div class="between">${back}<h2>חנות הכוכבים</h2><strong dir="ltr">★ ${player.stars||0}</strong></div>
 <div class="gamePicker">${titles.map((name,i)=>`<button aria-pressed="${game===i&&!style&&tab!=='crew'}" onclick="shop('${i===4?'craft':'game'+i}')"><span>${gameBadges[i]}</span>${name}</button>`).join('')}</div>
 <small>★ ${hangarItems.filter(hasItem).length} מתוך ${hangarItems.length} באוסף</small>
 ${game!==4?`<div class="gearSummary"><div><strong>${titles[game]}</strong><br>${equipped?equipped.icon+' '+equipped.name:'בחרו שדרוג אחד למשחק'}</div><button class="gold" onclick="pickGame(${game})">למשחק ◀</button></div>`:!flightTab?'':`<div class="runway">${shopScene()}<div><small>הטיסה שלי</small>
 <h3>${gear.join(' · ')||'פיפ בשמי הפארק'}</h3><button class="gold" onclick="takeoff()">לטיסה ◀</button></div></div>`}
 <div class="departments" ${flightTab?'':'style="grid-template-columns:1fr 1fr"'}>${Object.entries(hangarTabs).filter(([key])=>flightTab||['style','crew'].includes(key)).map(([key,label])=>`<button aria-pressed="${(style?'style':tab)===key}" onclick="shop('${key}')">${label}</button>`).join('')}</div>
 ${style?`<div class="departments" style="grid-template-columns:1fr 1fr"><button aria-pressed="${tab==='style'}" onclick="shop('style')">דמויות</button><button aria-pressed="${tab==='trail'}" onclick="shop('trail')">שובלים</button></div>`:''}
 <div role="status">${message||(tab==='crew'?'בוחרים חבר צוות אחד לכל המשחקים':'בחרו פריט לתצוגה מקדימה · כל קנייה נשארת באוסף')}</div>
 <div class="stock">${items.map(it=>{
 const owned=hasItem(it),active=wearing(it)
 return `<button class="stockItem" data-item="${it.id}" onclick="inspectItem(${hangarItems.indexOf(it)},'${tab}')">
 ${it.icon?'<span class="swatchShop">'+it.icon+'</span>':shopScene(it)}
 <span class="stockText"><strong>${it.name}</strong><small>${it.info}</small>
 <b class="${active?'using':owned?'bought':''}">${active?'✓ בשימוש':owned?'באוסף':it.cost+' ★'}</b></span></button>`
 }).join('')}</div>
 <div class="row"><button class="pale" onclick="resetLook('${tab}')">הסרת הציוד מכל המשחקים בלי לאבד פריטים</button><button onclick="arcade()">למשחקים</button></div>
 <dialog id="itemDialog" aria-labelledby="itemTitle"></dialog></section>`)
}
function inspectItem(index,tab){
 const it=hangarItems[index],owned=hasItem(it),active=wearing(it),left=(player.stars||0)-it.cost
 const d=$('itemDialog')
 d.innerHTML=`${(it.icon&&it.slot!=='trail')?'<span class="swatchShop">'+it.icon+'</span>':shopScene(it)}
 <h2 id="itemTitle">${it.name}</h2><p>${it.info}</p>
 ${owned?'':left<0?'<p>חסרים לך '+(-left)+' כוכבים</p>':'<p>אחרי הקנייה יישארו לך '+left+' כוכבים</p>'}
 <div class="row"><button class="pale" onclick="this.closest('dialog').close()">חזרה</button>
 <button id="buyItem" class="gold" ${!owned&&left<0?'disabled':''}>${active?'להסיר':owned?'לבחור':'לקנות ב־'+it.cost+' ★'}</button></div>`
 $('buyItem').onclick=()=>{
 if(!d.open)return
 d.close()
 if(!hasItem(it)){
 if((player.stars||0)<it.cost)return
 if(typeof it.id==='number')(player.owned??=[]).push(it.id)
 else (player.unlocks??=[]).push(it.id)
 player.stars-=it.cost
 }
 if(it.slot==='avatar'){player.original??=player.avatar;player.avatar=active?player.original:it.icon}
 else if(it.slot==='trail')player.trail=active?0:it.id-2
 else if(active)delete player.hangar[it.slot]
 else (player.hangar??={})[it.slot]=it.id
 save()
 shop(tab,active?'הפריט נשאר באוסף שלך':'✓ '+it.name+' בשימוש')
 }
 d.showModal()
}
function resetLook(tab){
 player.avatar=player.original||player.avatar;player.trail=0;player.hangar={}
 save();shop(tab,'כל הפריטים נשארו באוסף שלך')
}
