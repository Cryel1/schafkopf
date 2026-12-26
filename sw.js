// Service Worker: macht den Schafkopf-Trainer offline-fähig und installierbar.
// Eigene Dateien: erst Netz (immer aktuell), ohne Netz aus dem Speicher.
// Firebase wird nie angefasst.
const CACHE='schafkopf-v13';
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);
  try{const r=await fetch('./',{cache:'no-cache'});if(r.ok){await c.put('./',r.clone());const html=await r.text();
    const urls=[...html.matchAll(/(?:src|href)="((?:js|css|icons|fonts)\/[^"]+|manifest\.webmanifest)"/g)].map(m=>m[1]);
    await Promise.all(urls.map(u=>fetch(u).then(x=>x.ok&&c.put(u,x)).catch(()=>{})));}}catch(err){}
  self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.origin===location.origin){e.respondWith((async()=>{const c=await caches.open(CACHE);
      if(q.mode==='navigate'){try{const r=await fetch(q.url,{cache:'no-cache',credentials:'same-origin'});if(r.ok){c.put('./',r.clone());return r;}}catch(err){return(await c.match('./'))||Response.error();}}
      try{const r=await fetch(q,q.mode==='navigate'?undefined:{cache:'no-cache'});if(r.ok&&r.type==='basic')c.put(q.mode==='navigate'?'./':q,r.clone());return r;}
      catch(err){return(await c.match(q.mode==='navigate'?'./':q))||(await c.match(q,{ignoreSearch:true}))||Response.error();}})());return;}});
