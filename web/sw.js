const version="a8d8b2ee350ac61e7e4563c023f3d125d22f27d162d4571226d56372f4e41fdf",files=["nightPitch.webp","tigerKit.webp","planets.webp","guides.webp","sheet3.webp","sheet4.webp","sheet5.webp","sheet6.webp","rushHeroes.webp","rushArt.webp","playArt.webp","foodArt.webp","grove.webp","poster.webp","sprite.webp","sheet0.webp","sheet1.webp","sheet2.webp","islands.webp","pet.webp","loot.webp","atlas.webp","sky.webp","lagoon.webp","pip-180.png","pip-192.png","pip-512.png","manifest.webmanifest","index.html"];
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
