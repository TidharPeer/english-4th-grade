const fs=require('node:fs'),crypto=require('node:crypto')
let sharp
try{sharp=require('sharp')}catch{sharp=require(require('path').join(require('os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp'))}
module.exports=async({js,css,data,template,images})=>{
 const worker=fs.readFileSync('worker.js','utf8')
 const hash=crypto.createHash('sha256').update(worker)
 const files=[]
 fs.mkdirSync('web',{recursive:true})
 function put(name,bytes){
 files.push(name);hash.update(name).update(bytes);fs.writeFileSync('web/'+name,bytes)
 }
 let vars=''
 const png=name=>Buffer.from(images[name].split(',')[1],'base64')
 for(const name of Object.keys(images)){
 put(name+'.webp',await sharp(png(name)).webp({quality:88,effort:4}).toBuffer())
 vars+='--'+name+':url("./'+name+'.webp");'
 }
 const icons=[]
 for(const size of [180,192,512]){
 const src='pip-'+size+'.png'
 const bird=await sharp(png('sprite')).trim().resize(Math.round(size*.78),Math.round(size*.78),{fit:'inside'}).png().toBuffer()
 put(src,await sharp({create:{width:size,height:size,channels:3,background:'#207dd4'}}).composite([{input:bird}]).png().toBuffer())
 if(size!==180)icons.push({src,sizes:size+'x'+size,type:'image/png'})
 }
 put('manifest.webmanifest',JSON.stringify({name:'Sky Post • עולמות האנגלית',short_name:'Sky Post',lang:'he',dir:'rtl',id:'./',start_url:'./',scope:'./',display:'standalone',background_color:'#207dd4',theme_color:'#133e79',icons}))
 put('index.html',template.replace('<title>','<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./pip-180.png"><link rel="icon" href="./pip-192.png"><meta name="theme-color" content="#133e79"><title>')
 .replace('url(PARK)','none').replace('</style>',()=>css+':root{'+vars+'}</style>').replace('BIRD','./sprite.webp').replace('WORDS',()=>JSON.stringify(data)).replace('SCRIPT',()=>js))
 fs.writeFileSync('web/sw.js','const version="'+hash.digest('hex')+'",files='+JSON.stringify(files)+';\n'+worker)
}
