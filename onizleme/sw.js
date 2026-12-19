// Bump the version with the app shell. Do not touch unrelated caches or study records.
const prefix = 'schatz-2:' + self.registration.scope + ':';
const cacheName = prefix + '20261220.2';
const files = [
  'index.html','manifest.webmanifest','schatz.css','schatz.mjs','data.json','levels.mjs','a1.mjs','a2.mjs','b1plus.mjs','b2.mjs',
  'scenery.mjs','miniatures.mjs','illustrations.mjs','panoramas.mjs','units.css','journey.mjs','journey.css',
  'model.mjs','modes.mjs','icons.mjs','art.mjs','practice.mjs','classic.mjs','ui.mjs','vendor/studydeck.mjs','vendor/ts-fsrs.mjs',
  'personal.mjs','session.mjs','assets/OFL.txt','vendor/ts-fsrs.LICENSE.txt','vendor/studydeck.LICENSE.txt',
  'vocab.mjs','store.mjs','learning.mjs',
  'german.mjs','assets/grandstander.woff2','assets/Grandstander.OFL.txt',
  'assets/mark.svg','assets/schatz-logo.png','assets/dm-sans-latin-wght-normal.woff2',
  'assets/dm-sans-latin-ext-wght-normal.woff2'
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
