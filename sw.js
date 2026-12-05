// 앱 껍데기만 캐시(오프라인에서도 열리게). 데이터·사진은 항상 Firebase에서 새로 받음.
const C='cardproof-v22';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='cardproof-share').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // 공유 메뉴로 받은 사진(POST ./share): 잠깐 보관했다가 앱 화면으로 넘김
  if(e.request.method==='POST'&&u.origin===location.origin&&/\/share$/.test(u.pathname)){
    e.respondWith((async()=>{try{const fd=await e.request.formData(),c=await caches.open('cardproof-share');let i=0;
      for(const f of fd.getAll('img')){if(!f||!f.size)continue;await c.put('./_sh/'+Date.now()+'_'+(i++)+'_'+encodeURIComponent(f.name||'shared.jpg'),new Response(f,{headers:{'Content-Type':f.type||'image/jpeg'}}))}}catch(err){}
      return Response.redirect('./?shared=1',303)})());return}
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // 네트워크 먼저(항상 최신), 안 되면 캐시
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
