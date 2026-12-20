const cachePrefix = '8bitmusikku-' + self.registration.scope + '-'
const version = cachePrefix + '3407a2be99fd7ebf'
const assets = [
  'index.html',
  '8bitmusikku.html',
  'manifest.webmanifest',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
]
const urls = assets.map((path) => new URL(path, self.registration.scope).href)

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(urls)))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(cachePrefix) && key !== version)
          await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  const key = url.href === self.registration.scope ? urls[0] : url.href
  if (urls.includes(key)) {
    event.respondWith(
      caches
        .open(version)
        .then(
          async (cache) => (await cache.match(key)) || fetch(event.request),
        ),
    )
  }
})
