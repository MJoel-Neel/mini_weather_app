/** Enregistre le service worker (PWA, hors-ligne) uniquement en production. */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* l'application fonctionne sans service worker */
    });
  });
}
