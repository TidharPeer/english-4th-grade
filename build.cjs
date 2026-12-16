const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const words=require('./jet2.json').entries
const data=Object.fromEntries(words.map(w=>[w.id,{en:w.en,he:w.he,unit:w.review?.[0],set:w.review?.[1],...require('./icons.cjs')(w)}]))
const asset=f=>'data:image/png;base64,'+fs.readFileSync(f+'.png').toString('base64')
const js=['game','rounds','kite','flight','lagoon','arcade','adventure','sentences','learning','studio','rush','sports','worlds','lessons','shop','mobile'].map(f=>read(f+'.js')).join('\n')+'\nwelcome()'
let css=read('adventure.css')+read('learning.css')+(read('flight.css').replace(':root{--sky:url(SCENE)}','')+read('lagoon.css').replace('url(REEF)','var(--lagoon)')+read('arcade.css').replace(':root{--atlas:url(ATLAS)}','')).replace('url(POSTER)','var(--poster)').replace('url(SPRITE)','var(--sprite)')
css+=read('studio.css')+read('rush.css')+read('worlds.css')+read('mobile.css')+read('shop.css')
const images=JSON.stringify({nightPitch:asset('nightPitch'),tigerKit:asset('tigerKit'),planets:asset('planets'),guides:asset('guides'),sheet3:asset('sheet3'),sheet4:asset('sheet4'),sheet5:asset('sheet5'),sheet6:asset('sheet6'),rushHeroes:asset('rushHeroes'),rushArt:asset('rushArt'),playArt:asset('playArt'),foodArt:asset('foodArt'),grove:asset('grove'),poster:asset('poster'),sprite:asset('sprite'),sheet0:asset('sheet0'),sheet1:asset('sheet1'),sheet2:asset('sheet2'),islands:asset('islands'),pet:asset('pet'),loot:asset('loot'),atlas:asset('atlas'),sky:asset('scene'),lagoon:asset('reef')})
const init="for(const [key,value] of Object.entries("+images+")){const encoded=value.slice(value.indexOf(',')+1);let buf;if(Uint8Array.fromBase64){buf=Uint8Array.fromBase64(encoded)}else{const raw=atob(encoded);buf=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i)}document.documentElement.style.setProperty('--'+key,'url('+URL.createObjectURL(new Blob([buf],{type:'image/png'}))+')')};"
fs.writeFileSync('SkyPost.html',read('game.html').replace('url(PARK)','none').replace('</style>',()=>css+'</style>').replace('BIRD',asset('sprite')).replace('WORDS',JSON.stringify(data)).replace('SCRIPT',()=>init+js))


if(process.argv.includes('--web'))require('./pwa.cjs')({js,css,data,template:read('game.html'),images:JSON.parse(images)}).catch(e=>{console.error(e);process.exitCode=1})
