const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const types={html:'text/html; charset=utf-8',js:'text/javascript',webmanifest:'application/manifest+json',webp:'image/webp',png:'image/png'}
const server=http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)||'index.html'
 if(!/^[\w-]+\.(html|js|webmanifest|webp|png)$/.test(name)){res.writeHead(404);return res.end()}
 fs.readFile(path.join(__dirname,'web',name),(err,buf)=>{
 if(err){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':types[name.split('.')[1]],'Cache-Control':'no-cache'})
 res.end(buf)
 })
})
if(require.main===module)server.listen(4173,'127.0.0.1',()=>console.log('Sky Post http://127.0.0.1:4173/'))
module.exports=server
