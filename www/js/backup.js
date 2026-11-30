// Export / import of readings and learning progress as a JSON file (no server).
export const FORMAT = 'iching-academy-backup';

export function makeBackup(state) {
  return { format: FORMAT, version: 1, exported: new Date().toISOString(),
    readings: state.readings, done: state.done, best: state.best, settings: state.settings };
}
const isValues = (v) => Array.isArray(v) && v.length === 6 && v.every((x) => [6, 7, 8, 9].includes(x));
const isReading = (r) => r && typeof r.id === 'string' && Number.isFinite(r.created) && isValues(r.values);

/** Validate a parsed backup. Throws a readable error if it isn't one of ours. */
export function validateBackup(obj) {
  if (!obj || obj.format !== FORMAT) throw new Error('This file is not an I Ching Academy backup.');
  if (!Array.isArray(obj.readings) || !obj.readings.every(isReading)) throw new Error('The backup file is damaged (readings).');
  return obj;
}

/** Merge a backup into the current state; returns { state, added } without changing the input. */
export function mergeBackup(state, backup) {
  const ids = new Set(state.readings.map((r) => r.id));
  const incoming = backup.readings.filter((r) => !ids.has(r.id)).map((r) => ({ id: r.id, created: r.created, values: r.values,
    method: ['coins', 'yarrow', 'manual', 'self-coins', 'self-yarrow', 'self-marbles', 'plum-time', 'plum-numbers'].includes(r.method) ? r.method : 'coins',
    question: String(r.question || '').slice(0, 300), notes: String(r.notes || '').slice(0, 5000),
    ...(r.plum && ['upper', 'lower'].every((k) => typeof r.plum[k] === 'string') && Number.isInteger(r.plum.moving)
      ? { plum: { kind: r.plum.kind === 'time' ? 'time' : 'numbers', upper: r.plum.upper, lower: r.plum.lower, moving: r.plum.moving, inputs: r.plum.inputs || {} } } : {}) }));
  const readings = [...state.readings, ...incoming].sort((a, b) => b.created - a.created);
  const best = { ...state.best };
  for (const [k, v] of Object.entries(backup.best || {})) if (typeof v === 'number') best[k] = Math.max(best[k] || 0, v);
  const done = { ...state.done };
  for (const [k, v] of Object.entries(backup.done || {})) if (v === true) done[k] = true;
  return { state: { ...state, readings, best, done }, added: incoming.length };
}
