// Kitchu service worker: يخزّن ملفات البرنامج عشان يشتغل بدون إنترنت
const CACHE = 'kitchu-v110';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'model.js', 'view3d.js', 'views.js', 'cut.js', 'dxf.js', 'export.js', 'icons.js', 'catalog.js', 'planedit.js', 'autodesign.js', 'i18n.js', 'skp.js', 'owner-logo.png', 'lang/en.js', 'hdri/outdoor_theater_2k.hdr', 'unitdraw.js', 'space.js',
  'logo.png', 'kitchu-wordmark.svg', 'manifest.webmanifest', 'pwa/icon-192.png', 'pwa/icon-512.png', 'pwa/maskable-512.png',
  'vendor/three.module.js', 'vendor/three.core.js', 'vendor/OrbitControls.js', 'vendor/TransformControls.js', 'vendor/RoomEnvironment.js', 'vendor/pdf.min.mjs', 'vendor/pdf.worker.min.mjs', 'vendor/HDRLoader.js', 'vendor/math/SimplexNoise.js', 'vendor/postprocessing/EffectComposer.js', 'vendor/postprocessing/GTAOPass.js', 'vendor/postprocessing/MaskPass.js', 'vendor/postprocessing/OutputPass.js', 'vendor/postprocessing/Pass.js', 'vendor/postprocessing/RenderPass.js', 'vendor/postprocessing/ShaderPass.js', 'vendor/shaders/CopyShader.js', 'vendor/shaders/GTAOShader.js', 'vendor/shaders/OutputShader.js', 'vendor/shaders/PoissonDenoiseShader.js'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// الشبكة أولاً (عشان التحديثات توصل)، ولو مفيش نت يرجع للمخزّن
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then((res) => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true })));
});




