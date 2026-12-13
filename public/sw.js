// La app ya no es instalable. Este service worker solo existe para dar de baja
// al de la versión anterior en los teléfonos que lo tenían: borra la caché, se
// desregistra y recarga las pestañas abiertas. Se puede eliminar en unos meses.

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      const claves = await caches.keys();
      await Promise.all(claves.map((k) => caches.delete(k)));
      await self.registration.unregister();
      const ventanas = await self.clients.matchAll({ type: "window" });
      ventanas.forEach((v) => v.navigate(v.url));
    })()
  );
});
