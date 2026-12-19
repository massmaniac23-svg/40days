// 앱 화면을 기기에 저장해 두고, 인터넷이 없을 때 그것으로 연다. 인터넷이 있으면 항상 새 버전을 먼저 받는다.
const C='40days-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./fb.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'])))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const mine=u.origin===location.origin,sdk=u.hostname==='www.gstatic.com'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(!mine&&!sdk)return;
  // 제대로 받은 응답(ok)만 저장한다. 화면 주소로 들어올 때만 저장해 둔 앱 화면으로 대신 연다
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:mine}).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
