/**
 * Aggiornamento dell'app installata.
 *
 * Il service worker serve la copia salvata: senza questo, una versione nuova
 * si vede solo alla seconda riapertura, e una scheda di Safari lasciata aperta
 * può restare vecchia per giorni. Qui si cerca la versione nuova a ogni
 * rientro nell'app e, appena prende il controllo, si ricarica la pagina.
 * L'allenamento in corso è salvato a ogni modifica, quindi non si perde.
 */
export function watchUpdates(): void {
  if (!('serviceWorker' in navigator)) return;
  const sw = navigator.serviceWorker;

  // Alla prima visita il controllo arriva comunque: lì non c'è da ricaricare.
  let controlled = sw.controller !== null;
  let pending = false;

  const videoPlaying = () => [...document.querySelectorAll('video')].some((v) => !v.paused && !v.ended);
  const typing = () => document.activeElement instanceof HTMLInputElement;

  const reload = () => {
    // Mai a metà di un circuito o mentre si scrive un carico: si aspetta l'uscita.
    if (document.visibilityState === 'visible' && (videoPlaying() || typing())) {
      pending = true;
      return;
    }
    window.location.reload();
  };

  sw.addEventListener('controllerchange', () => {
    if (controlled) reload();
    controlled = true;
  });

  document.addEventListener('visibilitychange', () => {
    if (pending) {
      reload();
    } else if (document.visibilityState === 'visible') {
      // Offline fallisce, ed è normale: si riprova al prossimo rientro.
      void sw.getRegistration().then((r) => r?.update()).catch(() => undefined);
    }
  });
}
