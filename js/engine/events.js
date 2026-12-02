import { EVENTS } from '../data/events.js';
import { addLog } from '../state.js';

const eventOf = (id) => EVENTS.find((e) => e.id === id);

function eligible(life, ev) {
  if (life.age < ev.minAge || life.age > ev.maxAge) return false;
  if (ev.once && life.flags[`ev_${ev.id}`]) return false;
  if (!!ev.prison !== !!life.prison) return false; // événements de prison seulement en prison, et inversement
  try { return !ev.when || ev.when(life); } catch { return false; }
}

/** Lance un événement précis (utile aux tests et au mode debug). */
export function triggerEvent(life, rng, ev) {
  if (ev.once) life.flags[`ev_${ev.id}`] = true;
  const text = ev.text(life, rng);
  if (ev.choices) {
    life.pendingEvent = { id: ev.id, text, choices: ev.choices.map((c) => ({ label: typeof c.label === 'function' ? c.label(life) : c.label })) };
  } else {
    const result = ev.apply(life, rng);
    addLog(life, result ? `${text} ${result}` : text);
  }
}

export function eventsYearly(life, rng) {
  if (life.flags.noEvents) return;
  const n = rng.chance(0.55) ? 1 : rng.chance(0.25) ? 2 : 0;
  for (let i = 0; i < n; i++) {
    if (life.pendingEvent || !life.alive) return;
    const pool = EVENTS.filter((ev) => eligible(life, ev));
    const ev = rng.weighted(pool);
    if (ev) triggerEvent(life, rng, ev);
  }
}

export function resolveEvent(life, rng, index) {
  const p = life.pendingEvent;
  if (!p) return 'Aucun événement en attente.';
  const ev = eventOf(p.id);
  const choice = ev?.choices?.[index];
  if (!choice) return 'Aucun choix correspondant.';
  life.pendingEvent = null;
  const result = choice.apply(life, rng) ?? '';
  addLog(life, `${p.text} → ${p.choices[index].label}. ${result}`.trim());
  return result;
}
