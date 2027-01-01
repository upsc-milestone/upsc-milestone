// Opens UPSC Milestone without internet. The newest page always comes first.
// The saved copy is used only when the network fails or takes longer than five seconds.
const CACHE='upsc-milestone-page'
const PAGE=new URL('./',self.location).href
async function fresh(){
 const response=await fetch(PAGE,{cache:'no-cache'})
 if(!response.ok)throw Error('Page unavailable')
 const cache=await caches.open(CACHE)
 await cache.put(PAGE,response.clone())
 return response
}
self.addEventListener('install',event=>event.waitUntil(fresh().then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.mode!=='navigate'||event.request.method!=='GET')return
 if(url.origin+url.pathname!==PAGE&&url.origin+url.pathname!==PAGE+'index.html')return
 const latest=fresh()
 event.waitUntil(latest.catch(()=>{}))
 event.respondWith((async()=>{
  const saved=await caches.open(CACHE).then(cache=>cache.match(PAGE)).catch(()=>undefined)
  if(!saved)return latest.catch(()=>fetch(event.request))
  const slow=new Promise(resolve=>setTimeout(()=>resolve(saved),5000))
  return Promise.race([latest,slow]).catch(()=>saved)
 })())
})
