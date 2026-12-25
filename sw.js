// UNY atelier — service worker : l'appli marche hors connexion et se met à jour d'elle-même.
// Chaque version publiée a son propre cache ; la nouvelle s'installe en arrière-plan, l'utilisateur choisit quand
// l'adopter (bandeau « Nouvelle version »), puis l'ancien cache est effacé.
const VERSION = '20261225-1722-844ada'
const CACHE = 'uny-atelier-' + VERSION
const FICHIERS = ["./", "index.html", "atelier.32e109ae0c.bin", "manifest.webmanifest", "LICENCES.txt", "icones/apple-touch-icon.png", "icones/icone-192.png", "icones/icone-512.png"]

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))
    // Juste après une mise en ligne, un relais de GitHub peut encore donner l'ancienne page, qui chercherait un atelier
    // supprimé. On n'installe donc que si la page est bien de cette version ; sinon l'appareil garde la sienne et réessaie.
    for (const f of ['./', 'index.html']) {
      if ((await (await c.match(f)).text()).includes("VERSION = '" + VERSION + "'")) continue
      await caches.delete(CACHE); throw new Error('page pas encore à jour')
    }
  }))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('uny-atelier-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()))
})
self.addEventListener('message', (e) => { if (e.data === 'maj') self.skipWaiting() })
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then((c) => c.match('./').then((r) => r || fetch(req))))
    return
  }
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true }).then((r) => r || fetch(req))))
})
