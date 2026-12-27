/**
 * Circuiti per il core da fare all'inizio di ogni seduta.
 *
 * Dieci minuti: 5 esercizi, 2 giri, 40 secondi di lavoro e 20 di recupero.
 * Il timer sta dentro il video, quindi qui servono solo contenuto e calendario.
 */

import type { ExerciseRef } from '../types';

export type CircuitId = 'a' | 'b' | 'c';

export interface CoreExercise {
  name: string;
  load: string;
  easier: string;
}

export interface CoreCircuit {
  id: CircuitId;
  name: string;
  focus: string;
  exercises: CoreExercise[];
}

export const CIRCUITS: CoreCircuit[] = [
  {
    id: 'a',
    name: 'Forza',
    focus: 'Addome in accorciamento, con il disco.',
    exercises: [
      { name: 'Crunch con disco', load: '10 kg', easier: 'senza disco' },
      { name: 'Reverse crunch', load: 'corpo libero', easier: 'talloni a terra a ogni ripetizione' },
      { name: 'Plank con disco', load: '10 kg', easier: 'senza disco' },
      { name: 'Bicicletta lenta', load: 'corpo libero', easier: 'gamba tesa più in alto' },
      { name: 'Barchetta', load: 'corpo libero', easier: 'ginocchia piegate' },
    ],
  },
  {
    id: 'b',
    name: 'Tenuta',
    focus: 'Resistere al movimento, a corpo libero.',
    exercises: [
      { name: 'Push-up estesi', load: 'corpo libero', easier: 'ginocchia a terra' },
      { name: 'Plank un braccio, una gamba', load: '5 secondi per lato', easier: 'ginocchio a terra' },
      { name: 'Barchetta', load: 'corpo libero', easier: 'ginocchia piegate' },
      { name: 'Side plank, gamba alta', load: 'lato sinistro', easier: 'gambe unite' },
      { name: 'Side plank, gamba alta', load: 'lato destro', easier: 'gambe unite' },
    ],
  },
  {
    id: 'c',
    name: 'Stabilità',
    focus: 'Bacino fermo mentre braccia e gambe lavorano con i manubri.',
    exercises: [
      { name: 'Dead bug con manubri', load: '2 × 4 kg', easier: 'senza manubri' },
      { name: 'Plank con rematore', load: '2 × 8 kg', easier: 'ginocchia a terra' },
      { name: 'Side plank con manubrio', load: '4 kg, lato sinistro', easier: 'ginocchia piegate a terra' },
      { name: 'Side plank con manubrio', load: '4 kg, lato destro', easier: 'ginocchia piegate a terra' },
      { name: 'Mountain climber lento', load: 'corpo libero', easier: 'mani su una panca' },
    ],
  },
];

export interface CoreDay {
  circuit: CircuitId;
  /** Un giro solo quando il core serve fresco subito dopo, o c'è già una seconda seduta. */
  rounds: 1 | 2;
  /** Presente solo nei giorni con due sedute. */
  when?: 'mattina' | 'sera';
}

/** Da lunedì a domenica, come weekPattern nel piano. Il martedì ha due sedute. */
const WEEK: CoreDay[][] = [
  [{ circuit: 'a', rounds: 2 }],
  [
    { circuit: 'c', rounds: 1, when: 'mattina' },
    { circuit: 'b', rounds: 2, when: 'sera' },
  ],
  [{ circuit: 'c', rounds: 1 }],
  [{ circuit: 'c', rounds: 2 }],
  [{ circuit: 'a', rounds: 2 }],
  [],
  [],
];

/** I circuiti previsti per una data YYYY-MM-DD: nessuno nei giorni liberi. */
export function coreForDate(date: string): CoreDay[] {
  const [y, m, d] = date.split('-').map(Number);
  return WEEK[(new Date(y, m - 1, d).getDay() + 6) % 7];
}

export function getCircuit(id: string | undefined): CoreCircuit | undefined {
  return CIRCUITS.find((c) => c.id === id);
}

/** Nel piano 2027 i circuiti sono esercizi personali con id core27-a, -b, -c. */
export function circuitForRef(ref: ExerciseRef): CoreCircuit | undefined {
  return ref.type === 'custom' ? getCircuit(/^core27-([abc])$/.exec(ref.id)?.[1]) : undefined;
}

export function coreVideoUrl(id: CircuitId): string {
  return `${import.meta.env.BASE_URL}core/core-${id}.mp4`;
}
