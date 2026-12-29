/* Starino: bir kez açılan bölümler internet yokken de açılır */
const V='mk-1',SES='mk-ses-1',ILK=['./','app.js','oyunlar.js','ses.js','site.webmanifest','u/m_yildiz.webp'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(ILK)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mk-')&&x!==V&&x!==SES).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range'))return;
 const sakla=(ad,r)=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(ad).then(c=>c.put(e.request,k)).catch(()=>{}))}return r};
 const agir=/\.(mp3|webp|png|jpg|woff2)$/.test(u.pathname);
 if(agir)e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(r=>sakla(u.pathname.endsWith('.mp3')?SES:V,r))));
 else e.respondWith(fetch(e.request).then(r=>sakla(V,r)).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
