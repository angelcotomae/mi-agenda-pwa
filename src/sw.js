/* Service Worker de Mi agenda */
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { clientsClaim } from 'workbox-core';
import { setInbox } from './db.js';

// Actualización instantánea: la versión nueva se activa en cuanto se descarga
self.skipWaiting();
clientsClaim();

const SCOPE = new URL(self.registration.scope);
const SHARE_PATH = SCOPE.pathname + 'share-target';

// Contenido compartido desde otras apps (menú Compartir de Android)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === 'POST' && url.pathname === SHARE_PATH) {
    event.respondWith((async () => {
      try {
        const form = await event.request.formData();
        const files = form.getAll('images').filter((f) => f && typeof f === 'object' && f.size > 0);
        await setInbox({
          title: form.get('title') || '',
          text: form.get('text') || '',
          url: form.get('url') || '',
          files,
          at: Date.now(),
        });
      } catch (e) { /* si falla, abrimos la app igualmente */ }
      return Response.redirect(SCOPE.href + '?shared=1', 303);
    })());
  }
});

// Funcionamiento sin conexión
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));
