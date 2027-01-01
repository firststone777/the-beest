/**
 * Schermo acceso e avviso sonoro durante l'allenamento.
 *
 * Due limiti di iOS che decidono come è fatto questo file:
 * - il Wake Lock funziona solo su HTTPS o in locale, e va riacquisito ogni
 *   volta che si torna sulla scheda: iOS lo rilascia appena si esce;
 * - il web non può far vibrare il telefono, quindi l'avviso di fine recupero
 *   è un suono, e l'audio va sbloccato da un tocco dell'utente — per questo
 *   `unlockAudio()` viene chiamata dal tap su "Inizia allenamento" e non dopo.
 */

import { signal } from '@preact/signals';

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

/**
 * Convive con la musica: senza, iOS mette in pausa Spotify appena la pagina
 * apre l'audio, quindi al rientro nell'app e a ogni fine recupero.
 * «ambient» si mescola alle altre app. Il prezzo, imposto da iOS, è che segue
 * la modalità silenziosa: a suoneria spenta l'avviso non si sente.
 */
export function mixWithMusic(): void {
  const session = (navigator as AudioSessionNavigator).audioSession;
  if (!session) return;
  try {
    session.type = 'ambient';
  } catch {
    // Safari vecchio: resta il comportamento predefinito.
  }
}

/** Dopo un ricaricamento a metà seduta l'audio va riaperto da un tocco. */
export function unlockOnTouch(active: () => boolean): void {
  document.addEventListener('click', () => {
    if (active() && audio?.state !== 'running') unlockAudio();
  });
}

let lock: WakeLockSentinel | null = null;
let audio: AudioContext | null = null;

/** Seduta aperta: lo schermo deve restare acceso, in qualunque pagina dell'app. */
let wanted = false;
let requesting = false;

/** iOS ha rifiutato il blocco (o non lo supporta): la seduta avvisa chi si allena. */
export const screenMaySleep = signal(false);

async function acquire(): Promise<void> {
  if (!wanted || lock || requesting || document.visibilityState !== 'visible') return;
  if (!('wakeLock' in navigator)) {
    screenMaySleep.value = true;
    return;
  }
  requesting = true;
  try {
    const sentinel = await navigator.wakeLock.request('screen');
    if (!wanted) {
      // Seduta chiusa mentre iOS rispondeva: senza questo resterebbe acceso.
      void sentinel.release();
    } else if (!sentinel.released) {
      lock = sentinel;
      screenMaySleep.value = false;
      sentinel.addEventListener('release', () => {
        if (lock === sentinel) lock = null;
        void acquire();
      });
    }
  } catch {
    // Uscire dall'app a metà richiesta non è un rifiuto: si riprova al rientro.
    if (wanted && document.visibilityState === 'visible') screenMaySleep.value = true;
  } finally {
    requesting = false;
  }
}

export function keepScreenAwake(): void {
  wanted = true;
  void acquire();
}

export function releaseScreen(): void {
  wanted = false;
  screenMaySleep.value = false;
  const held = lock;
  lock = null;
  void held?.release();
}

/**
 * iOS toglie il blocco quando si esce dall'app e a volte lo nega senza un
 * tocco. Si riprova al rientro, a ogni tocco e comunque ogni 5 secondi: il
 * blocco automatico più corto è di 30, e nel recupero nessuno tocca lo schermo.
 */
export function watchScreenLock(): void {
  const retry = () => void acquire();
  document.addEventListener('visibilitychange', retry);
  document.addEventListener('click', retry);
  window.setInterval(retry, 5000);
}

/** Da chiamare dentro un gesto dell'utente, altrimenti iOS non dà audio. */
export function unlockAudio(): void {
  if (audio) {
    void audio.resume();
    return;
  }
  try {
    audio = new AudioContext();
    // Un campione muto: è il modo standard di "aprire" l'audio su iOS.
    const buffer = audio.createBuffer(1, 1, 22050);
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(audio.destination);
    source.start(0);
  } catch {
    audio = null;
  }
}

/** Tre note brevi in ambra sonora: fine recupero, torna sotto il bilanciere. */
export function beep(times = 3): void {
  if (!audio) return;
  void audio.resume();
  const now = audio.currentTime;
  for (let i = 0; i < times; i++) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.value = i === times - 1 ? 1046 : 784; // sol, poi do più alto
    gain.gain.setValueAtTime(0.0001, now + i * 0.22);
    gain.gain.exponentialRampToValueAtTime(0.3, now + i * 0.22 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.22 + 0.18);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now + i * 0.22);
    osc.stop(now + i * 0.22 + 0.2);
  }
}

/** Vibrazione dove esiste (Android). Su iPhone non fa nulla, ed è previsto. */
export function buzz(): void {
  if ('vibrate' in navigator) navigator.vibrate([120, 60, 120]);
}
