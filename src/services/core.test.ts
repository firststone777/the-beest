import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CIRCUITS, circuitForRef, coreForDate, getCircuit } from './core';

describe('circuiti core', () => {
  it('ogni circuito ha 5 esercizi e il suo video', () => {
    for (const c of CIRCUITS) {
      expect(c.exercises).toHaveLength(5);
      expect(fs.existsSync(`public/core/core-${c.id}.mp4`)).toBe(true);
    }
  });

  it('segue la settimana, da lunedì a domenica', () => {
    const week = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];
    expect(week.map((d) => coreForDate(d).map((c) => c.circuit).join('+'))).toEqual(['a', 'c+b', 'c', 'c', 'a', '', '']);
  });

  it('il mercoledì, prima delle gambe, prevede un giro solo', () => {
    expect(coreForDate('2026-12-30')[0].rounds).toBe(1);
    expect(coreForDate('2026-12-31')[0].rounds).toBe(2);
  });

  it('un id sconosciuto non trova niente', () => {
    expect(getCircuit('z')).toBeUndefined();
    expect(getCircuit(undefined)).toBeUndefined();
  });

  it('riconosce i circuiti dentro una seduta', () => {
    expect(circuitForRef({ type: 'custom', id: 'core27-c' })?.id).toBe('c');
    expect(circuitForRef({ type: 'custom', id: 'cali27' })).toBeUndefined();
    expect(circuitForRef({ type: 'catalog', id: 'core27-c' })).toBeUndefined();
  });
});
