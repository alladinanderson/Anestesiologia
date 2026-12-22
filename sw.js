// Guarda o app no aparelho para funcionar sem internet.
// Com internet: sempre busca a versão mais nova (e atualiza a cópia guardada).
// Sem internet (ou internet muito lenta): usa a cópia guardada.
var CACHE = "alladin-flashcards-v23";
var ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
var TIMEOUT = 4000; // ms esperando a internet antes de usar a cópia guardada

self.addEventListener("install", function (e) {
  // cache:"reload" ignora o cache do navegador (o GitHub guarda arquivos por 10 min) e baixa a versão nova de verdade.
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(ASSETS.map(function (u) {
      return fetch(new Request(u, { cache: "reload" })).then(function (res) { if (res.ok) return c.put(u, res); });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function networkFirst(req, key) {
  return caches.open(CACHE).then(function (cache) {
    // Pede pelo endereço (e não pelo pedido original): na abertura do app o navegador não aceita trocar as opções do pedido original.
    var net = fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(function (res) {
      if (res && res.ok) cache.put(key || req, res.clone());
      return res;
    });
    var fallback = function () {
      return cache.match(key || req, { ignoreSearch: true }).then(function (hit) { return hit || cache.match("./index.html"); });
    };
    var timer = new Promise(function (resolve) {
      setTimeout(function () { fallback().then(function (hit) { if (hit) resolve(hit); }); }, TIMEOUT);
    });
    return Promise.race([net.catch(function () { return fallback(); }), timer]).then(function (res) {
      return res || fallback();
    });
  });
}

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  // Abrir o app: a página principal fica guardada sempre com o mesmo nome.
  if (e.request.mode === "navigate") { e.respondWith(networkFirst(e.request, "./index.html")); return; }
  e.respondWith(networkFirst(e.request));
});
