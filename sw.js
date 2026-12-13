// UNY atelier — service worker : l'appli marche hors connexion et se met à jour d'elle-même.
// Chaque version publiée a son propre cache ; la nouvelle s'installe en arrière-plan, l'utilisateur choisit quand
// l'adopter (bandeau « Nouvelle version »), puis l'ancien cache est effacé.
const VERSION = '20261213-0937-3c4ef5'
const CACHE = 'uny-atelier-' + VERSION
const FICHIERS = ["./", "index.html", "atelier.3c4ef5166a.bin", "manifest.webmanifest", "LICENCES.txt", "icones/apple-touch-icon.png", "icones/icone-192.png", "icones/icone-512.png"]

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))))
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
