/* Duyên Mệnh! service worker — chỉ quản lý đường dẫn /van-menh/, không đụng tới các trang khác của tên miền */
const V='2026.12.20-6e5ba83', CORE='vanmenh-core-'+V, FONT='vanmenh-fonts';
const BASE=new URL('./',self.location).pathname;
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(ASSETS)));});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vanmenh-core-')&&k!==CORE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return; const u=new URL(r.url);
  if(u.origin===location.origin){
    if(!u.pathname.startsWith(BASE))return; // không can thiệp trang khác
    if(r.mode==='navigate'){ // mạng trước, mất mạng thì dùng bản đã lưu
      e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CORE).then(x=>x.put('./index.html',c));return res;}).catch(()=>caches.match('./index.html',{ignoreSearch:true})));return;
    }
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)));return;
  }
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(FONT).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;}))));
  }
});
