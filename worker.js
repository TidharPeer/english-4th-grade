const prefix='skypost:'+self.registration.scope+':'
const cacheName=prefix+version
const urls=new Set(files.map(name=>new URL(name,self.registration.scope).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 if(event.request.mode==='navigate')url.search=''
 const key=url.href===self.registration.scope?self.registration.scope+'index.html':url.href
 if(urls.has(key))event.respondWith(caches.open(cacheName).then(cache=>cache.match(key)).then(hit=>hit||fetch(event.request)))
})
