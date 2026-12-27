import { goBack, navigate } from '../router';
import { CIRCUITS, coreForDate, coreVideoUrl, getCircuit } from '../services/core';
import { localDate } from '../services/sessionMath';

/** Il circuito per il core: video da seguire, esercizi e carichi. */
export function CorePage({ id }: { id?: string }) {
  const today = coreForDate(localDate());
  const circuit = getCircuit(id) ?? getCircuit(today[0]?.circuit) ?? CIRCUITS[0];
  const oneRound = today.some((d) => d.circuit === circuit.id && d.rounds === 1);

  return (
    <main class="page">
      <div class="row">
        <button class="icon-btn" type="button" onClick={() => goBack('oggi')} aria-label="Torna indietro">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M15 5 8 12l7 7" />
          </svg>
        </button>
        <h1 style={{ flex: 1, fontSize: '22px' }}>
          Core {circuit.id.toUpperCase()} · {circuit.name}
        </h1>
      </div>

      <div class="row" role="group" aria-label="Scegli il circuito">
        {CIRCUITS.map((c) => (
          <button
            key={c.id}
            class={`btn ${c.id === circuit.id ? '' : 'btn-ghost'}`}
            style={{ flex: 1 }}
            type="button"
            aria-pressed={c.id === circuit.id}
            onClick={() => navigate('core', c.id)}
          >
            {c.id.toUpperCase()}
          </button>
        ))}
      </div>

      {oneRound && (
        <div class="card">
          <span class="sub">Oggi fermati al primo giro: il core ti serve fresco per il resto della seduta.</span>
        </div>
      )}

      {/* key: cambiando circuito il lettore riparte da zero */}
      <video
        key={circuit.id}
        src={coreVideoUrl(circuit.id)}
        controls
        playsInline
        preload="metadata"
        width="720"
        height="1280"
        aria-label={`Video del circuito ${circuit.name}`}
        style={{ width: '100%', height: 'auto', maxHeight: '78vh', borderRadius: 'var(--radius)', background: '#0b0a07' }}
      />

      <div class="card">
        <span class="eyebrow" style={{ color: 'var(--honey)' }}>
          2 giri · 40″ lavoro · 20″ recupero
        </span>
        <p class="sub" style={{ margin: '6px 0 10px' }}>
          {circuit.focus}
        </p>
        <ol class="steps">
          {circuit.exercises.map((e, i) => (
            <li key={i}>
              <b>{e.name}</b> · {e.load}
              <div class="sub">Più facile: {e.easier}</div>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
