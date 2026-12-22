"use strict";
(() => {
  const status = document.getElementById("offlineStatus");
  const btn = document.getElementById("installBtn");
  const help = document.getElementById("installHelp");
  let installPrompt = null;
  const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (standalone()) btn.hidden = true;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
  });
  btn.addEventListener("click", async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      installPrompt = null;
    } else {
      const hidden = help.classList.toggle("hide");
      btn.setAttribute("aria-expanded", String(!hidden));
    }
  });
  window.addEventListener("appinstalled", () => { btn.hidden = true; help.classList.add("hide"); });
  if (!("serviceWorker" in navigator)) {
    status.textContent = "当前浏览器不支持离线缓存";
    return;
  }
  navigator.serviceWorker.register("./sw.js").then(async registration => {
    const check = async () => {
      if (!navigator.serviceWorker.controller) return;
      const cacheNames = await caches.keys();
      const cacheName = cacheNames.find(key => key.startsWith("insect-field-notes-pwa-"));
      const cache = cacheName && await caches.open(cacheName);
      if (cache && await cache.match("./") && await cache.match("./questions.json") && await cache.match("./app.js")) {
        status.textContent = "已准备好离线复习";
      } else {
        status.textContent = "离线题库尚未准备完成，请保持联网并刷新";
      }
    };
    navigator.serviceWorker.addEventListener("controllerchange", () => check().catch(showError));
    const installing = registration.installing || registration.waiting;
    if (installing) installing.addEventListener("statechange", () => {
      if (installing.state === "redundant" && !navigator.serviceWorker.controller) showError();
    });
    await check();
    setTimeout(() => {
      if (status.textContent === "正在准备离线题库…") status.textContent = "离线准备尚未完成，请保持联网并刷新";
    }, 15000);
  }).catch(showError);
  function showError() { status.textContent = "离线准备失败，请联网刷新重试"; }
})();
