// Bump the version with the app shell. Do not touch unrelated caches or study records.
const prefix = 'schatz-2:' + self.registration.scope + ':';
const cacheName = prefix + '20261214.5';
const files = [
  'index.html','manifest.webmanifest','schatz.css','schatz.mjs','data.json','levels.mjs','a1.mjs','a2.mjs',
  'model.mjs','icons.mjs','practice.mjs','classic.mjs','ui.mjs','vendor/studydeck.mjs','vendor/ts-fsrs.mjs',
  ...['cards','test','match','race'].map(mode=>'assets/mode-'+mode+'.svg'),
  'assets/mark.svg','assets/cards.svg','assets/dm-sans-latin-wght-normal.woff2',
  'assets/dm-sans-latin-ext-wght-normal.woff2',
  ...['1-1','1-2','1-3','2-1','2-2','2-3','2-4','2-5','3-1','3-2','3-3','3-4','3-5',
      '4-1','4-2','4-3','4-4','4-5','4-6','4-7','4-8','4-9','4-10','5-1','5-2','5-3']
    .map(id=>'assets/topics/'+id+'.webp')
];
const assets = new Set(files.map(path => new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets].map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const stale=(await caches.keys()).filter(name=>name.startsWith(prefix) && name!==cacheName);
    await Promise.all(stale.map(name=>caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET') return;
  const u = new URL(event.request.url);
  u.search = ''; u.hash = '';
  const key = u.href===self.registration.scope ? new URL('index.html',u).href : u.href;
  if (!assets.has(key)) return;
  event.respondWith((async()=>{
    const cache = await caches.open(cacheName);
    return (await cache.match(key)) || fetch(event.request);
  })());
});
