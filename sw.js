// Aumente a versão a cada atualização do app.
const V='trajeto-3',ARQ=['./','aparelho.js','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png',...['barlow-latin-400','barlow-latin-500','barlow-latin-600','barlow-latin-700','barlow-condensed-latin-600','barlow-condensed-latin-700'].map(f=>`${f}-normal.woff2`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('trajeto-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(V),q=e.request.mode==='navigate'?'./':e.request;return await c.match(q)||fetch(e.request)})());
});
