// Registro del Service Worker y aviso de "Nueva versión disponible".
let ready = false;
const subs = new Set();

export function onUpdateReady(cb) {
  subs.add(cb);
  if (ready) cb();
  return () => subs.delete(cb);
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // La primera vez que se instala no es una "actualización"
    if (controlled && !ready) { ready = true; subs.forEach((f) => f()); }
    controlled = true;
  });
  const start = () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', { scope: import.meta.env.BASE_URL })
      .then((reg) => {
        const check = () => { reg.update().catch(() => {}); };
        setInterval(check, 30 * 60 * 1000);
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      })
      .catch(() => {});
  };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
}
