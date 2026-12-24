const C='lotw-v2';
const FILES=['./','./logger.html','./forge.min.js'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));
 self.skipWaiting();
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
function timed(req){
 return new Promise((res,rej)=>{
  const t=setTimeout(()=>rej('timeout'),3000);
  fetch(req,{cache:'no-store'}).then(r=>{clearTimeout(t);res(r);},er=>{clearTimeout(t);rej(er);});
 });
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.origin!==location.origin||e.request.method!=='GET')return;
 e.respondWith(
  timed(e.request).then(r=>{
   const cp=r.clone();
   caches.open(C).then(c=>c.put(e.request,cp));
   return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./logger.html')))
 );
});
