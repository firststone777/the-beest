import { useState } from 'preact/hooks';
import { exercises, filterExercises, getExercise, label, muscleLabel } from '../services/catalog';
import { favorites } from '../stores/favorites';
import type { Exercise, ExerciseRef } from '../types';
import { Sheet } from './Sheet';

/**
 * Sceglie l'esercizio che ne sostituisce un altro: macchina occupata, o nome
 * sbagliato nello storico. Senza ricerca propone gli esercizi per lo stesso
 * muscolo, con i preferiti davanti.
 */
export function SwapExercise({
  current,
  onPick,
  onClose,
}: {
  current: ExerciseRef;
  onPick: (ref: ExerciseRef) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const muscle = current.type === 'catalog' ? getExercise(current.id)?.tg : undefined;

  const favoriteFirst = (a: Exercise, b: Exercise) =>
    Number(favorites.value.includes(b.id)) - Number(favorites.value.includes(a.id));
  const found = query.trim()
    ? filterExercises(exercises.value, { query })
    : filterExercises(exercises.value, { query: '', muscle }).sort(favoriteFirst);
  const list = found.filter((e) => e.id !== current.id).slice(0, 30);

  return (
    <Sheet title="Cambia esercizio" onClose={onClose}>
      <input
        class="cell-input"
        style={{ textAlign: 'left', fontFamily: 'inherit' }}
        type="search"
        value={query}
        placeholder="Cerca, per esempio arnold press"
        aria-label="Cerca un esercizio"
        onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
      />
      {list.length === 0 && <p class="empty">Nessun esercizio trovato.</p>}
      <div class="stack">
        {list.map((e) => (
          <button
            key={e.id}
            class="swap-option"
            type="button"
            onClick={() => onPick({ type: 'catalog', id: e.id })}
          >
            <b>{e.name}</b>
            <span class="sub">
              {label('equipment', e.eq)} · {muscleLabel(e.tg)}
            </span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}
