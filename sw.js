"use strict";
const CACHE = "insect-field-notes-pwa-20261223-v2-memory";
const ASSETS = ["./", "./index.html", "./app.js", "./questions.json", "./pwa.js", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(url, {cache: "reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("insect-field-notes-pwa-") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  const assets = ASSETS.map(path => new URL(path, self.registration.scope).href);
  const root = new URL("./", self.registration.scope).href;
  if (event.request.mode === "navigate") {
    if (url.href.split("?")[0] !== root && url.href.split("?")[0] !== new URL("index.html", root).href) return;
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(root)) || fetch(event.request)));
  } else if (assets.includes(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(event.request)) || fetch(event.request)));
  }
});
