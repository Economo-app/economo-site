// Price City: recebe os avisos com o app fechado. Só isso: não guarda telas nem dados, então nunca segura uma versão antiga do app.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification("Price City", {
    body: String(d.b || "Você tem um aviso novo. Toque para ver.").slice(0, 200), tag: String(d.g || "aviso").slice(0, 60),
    icon: "icones/icone-192.png?v=3", lang: "pt-BR"
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async L => {
    const c = L[0];
    if (c) { try { c.postMessage({ pcAviso: 1 }); await c.focus(); return; } catch (x) {} }
    await self.clients.openWindow("./#aviso");
  }));
});
