/* لوحة التحكم — أوفلاين: كل الصفحات والملفات متخزنة على الجهاز
   1: أي تحديث بيوصل فورًا — الصفحات والملفات بتيجي من الشبكة الأول، والكاش احتياطي وقت انقطاع النت فقط */
const CACHE = 'rest-admin-v1';
const SHELL = [
  './', './3ngq8t.html', './receipt-design.js', './manifest-admin.webmanifest',
  './icon-admin-192.png', './icon-admin-512.png', './icon-admin-maskable-512.png'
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
    /* بنمسح كاش اللوحة القديم بس — كاش برنامج الحسابات ليه اسمه ومايتمسحش من هنا */
    await Promise.all(keys.filter(k => k !== CACHE && /^(rest-admin-|refaay-admin-)/.test(k)).map(k => caches.delete(k)));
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
        || (req.mode === 'navigate' ? await c.match('./3ngq8t.html') : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
