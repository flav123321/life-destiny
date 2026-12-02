import { addLog, clamp } from '../state.js';
import { checkDeath } from './health.js';

const hooks = [];

/** Enregistre une fonction appelée chaque année, dans l'ordre d'enregistrement. */
export function registerYearly(fn) {
  if (!hooks.includes(fn)) hooks.push(fn);
}

/** Avance d'un an. Renvoie les lignes de journal de la nouvelle année. */
export function ageUp(life, rng) {
  if (!life.alive || life.pendingEvent) return [];
  life.age += 1;
  life.year += 1;
  life.log.push({ age: life.age, lines: [] });
  for (const fn of hooks) {
    if (!life.alive) break;
    fn(life, rng);
  }
  // Retour naturel du bonheur vers la moyenne
  life.stats.happiness = clamp(life.stats.happiness + (60 - life.stats.happiness) * 0.08);
  if (life.alive) checkDeath(life, rng);
  if (life.alive && life.log.at(-1).lines.length === 0) addLog(life, 'Une année tranquille.');
  return life.log.at(-1).lines;
}
