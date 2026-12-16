/* نظام حسابات المطاعم — أوفلاين: كل الصفحات والملفات متخزنة على الجهاز
   1: أي تحديث بيوصل فورًا — الصفحات والملفات بتيجي من الشبكة الأول، والكاش احتياطي وقت انقطاع النت فقط */
const CACHE = 'rest-shell-v2';
const SHELL = [
  './', './index.html', './accounts.html', './receipt-design.js',
  './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './apple-touch-icon.png', './favicon.ico'
];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const f of SHELL) { try { await c.add(new Request(f, {cache: 'reload'})); } catch (err) {} }
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    /* بنمسح كاش الحسابات القديم بس — كاش لوحة التحكم ليه اسمه ومايتمسحش من هنا */
    await Promise.all(keys.filter(k => k !== CACHE && /^(rest-shell-|refaay-offline-)/.test(k)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let u; try { u = new URL(req.url); } catch (err) { return; }
  if (u.origin !== location.origin) return;
  /* الشبكة الأول لكل حاجة: الصفحات والملفات. الكاش احتياطي لو النت قطع بس */
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(req, {cache: 'no-store'});
      if (r && r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      const hit = (await c.match(req, {ignoreSearch: true}))
        || (req.mode === 'navigate' ? await c.match('./accounts.html') : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
