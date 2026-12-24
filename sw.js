const VERSION='1.0.0',CACHE='winter-plans-shell-'+VERSION,DATA='winter-plans-catalog-v1';
const ASSETS=['./','./index.html','./manifest.webmanifest','./config.js?v='+VERSION,'./core.js?v='+VERSION,'./winter-places.js?v='+VERSION,'./map.js?v='+VERSION,'./plan.js?v='+VERSION,'./app.js?v='+VERSION,'./pwa.js?v='+VERSION,'./styles.css?v='+VERSION,'./assets/icon.svg','./assets/icon-192.png','./assets/icon-512.png','./assets/placeholder.svg'];
const catalog=new URL('./data/catalog.json',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS);const data=await caches.open(DATA);try{const next=await fetch(catalog,{cache:'no-cache'});if(next.ok)await data.put(catalog,next)}catch{}if(!await data.match(catalog))throw Error('Catalog snapshot unavailable');})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('winter-plans-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const req=event.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 if(u.href===catalog){event.respondWith((async()=>{const cache=await caches.open(DATA);try{const res=await fetch(req);if(!res.ok)throw Error();await cache.put(catalog,res.clone());return res}catch{const hit=await cache.match(catalog);return hit||new Response('Offline',{status:503})}})());return}
 if(req.mode==='navigate'){event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const res=await fetch(req);if(res.ok)return res;throw Error()}catch{return await cache.match('./index.html')||new Response('Offline',{status:503})}})());return}
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(req)||fetch(req)})());
});
