"use strict";

const base = new URL("./", self.location.href);
const prefix = "smartcooker-principal:" + base.pathname + ":";
const name = prefix + "v1.1.0";
const resources = [
  "./index.html", "./styles.css", "./programas.js", "./simulador.js", "./interfaz.js",
  "./pantallas.js", "./controles.js", "./manifest.webmanifest", "./assets/microondas.webp",
  "./assets/icon-192.png", "./assets/icon-512.png", "./assets/icon-maskable.png"
];
const assetURLs = new Set(resources.map(file => new URL(file, base).href));
const entry = new URL("./index.html", base).href;

self.addEventListener("install", event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(resources)));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== name).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  if (request.mode === "navigate" && (url.pathname === base.pathname || url.href.startsWith(entry))) {
    event.respondWith(fetch(request).catch(() => caches.match(entry)));
  } else if (assetURLs.has(url.href)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
  }
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL("./#" + (event.notification.data?.route === "alerta" ? "alerta" : "ciclo"), base).href;
  event.waitUntil((async () => {
    const clients = await self.clients.matchAll({type: "window", includeUncontrolled: true});
    const existing = clients.find(client => client.url.startsWith(base.href));
    if (existing) {
      await existing.navigate(target);
      await existing.focus();
    } else {
      await self.clients.openWindow(target);
    }
  })());
});
