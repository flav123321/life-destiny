import { COUNTRIES, countryOf } from './data/countries.js';

export const SAVE_VERSION = 1;
export const SAVE_KEY = 'lifeDestiny.save.v1';
export const STATS = ['happiness', 'health', 'smarts', 'looks'];
export const STAT_LABELS = { happiness: 'Bonheur', health: 'Santé', smarts: 'Intelligence', looks: 'Apparence' };

export const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(n)));

/** Montant de base en euros → monnaie locale, ajusté au niveau de vie du pays. */
export function local(life, eur) {
  const c = countryOf(life.person.country);
  return Math.round((eur * c.salaryFactor) / c.rate);
}

export function formatMoney(life, n) {
  const c = countryOf(life.person.country);
  const s = Math.abs(Math.round(n)).toLocaleString('fr-FR');
  return `${n < 0 ? '-' : ''}${s} ${c.currency}`;
}

export function uid(life) {
  life.nextId = (life.nextId ?? 1) + 1;
  return `p${life.nextId}`;
}

/** Crée un personnage non joueur (proche, ami, partenaire…). */
export function makeNpc(life, rng, { type, gender, age, last, bond, country } = {}) {
  const c = countryOf(country ?? life.person.country);
  const g = gender ?? (rng.chance(0.5) ? 'M' : 'F');
  return {
    id: uid(life),
    type,
    first: rng.pick(c.firstNames[g]),
    last: last ?? rng.pick(c.lastNames),
    gender: g,
    age: age ?? 0,
    bond: bond ?? rng.int(40, 100),
    looks: rng.int(5, 100),
    smarts: rng.int(5, 100),
    money: 0,
    alive: true,
  };
}

export function newLife(opts = {}, rng) {
  const country = opts.country && COUNTRIES.some((c) => c.code === opts.country) ? opts.country : rng.pick(COUNTRIES).code;
  const c = countryOf(country);
  const gender = opts.gender ?? (rng.chance(0.5) ? 'M' : 'F');
  const last = opts.last || rng.pick(c.lastNames);
  const life = {
    version: SAVE_VERSION,
    seed: rng.int(1, 2 ** 31),
    nextId: 1,
    generation: opts.generation ?? 1,
    year: opts.year ?? new Date().getFullYear(),
    age: 0,
    alive: true,
    causeOfDeath: null,
    person: { first: opts.first || rng.pick(c.firstNames[gender]), last, gender, country, city: opts.city || rng.pick(c.cities) },
    stats: {
      happiness: rng.int(50, 100),
      health: rng.int(60, 100),
      smarts: rng.int(5, 100),
      looks: rng.int(5, 100),
      ...(opts.stats ?? {}),
    },
    karma: rng.int(40, 70),
    money: 0,
    education: { stage: 'aucune', grades: rng.int(40, 80), degrees: [], major: null, enrolled: null },
    job: null,
    retired: false,
    pension: 0,
    relations: [],
    assets: [],
    loans: [],
    prison: null,
    record: [],
    flags: { illnesses: [] },
    pendingEvent: null,
    log: [{ age: 0, lines: [] }],
  };
  for (const k of STATS) life.stats[k] = clamp(life.stats[k]);
  const father = makeNpc(life, rng, { type: 'pere', gender: 'M', age: rng.int(20, 45), last });
  const mother = makeNpc(life, rng, { type: 'mere', gender: 'F', age: rng.int(18, 42), last });
  father.money = local(life, rng.int(0, 60000));
  mother.money = local(life, rng.int(0, 60000));
  life.relations.push(father, mother);
  if (rng.chance(0.4)) {
    const sib = makeNpc(life, rng, { gender: rng.chance(0.5) ? 'M' : 'F', age: rng.int(1, 12), last });
    sib.type = sib.gender === 'M' ? 'frere' : 'soeur';
    life.relations.push(sib);
  }
  addLog(life, `Je suis né${gender === 'F' ? 'e' : ''} ${gender === 'F' ? 'fille' : 'garçon'} à ${life.person.city}, ${c.name} ${c.flag}.`);
  addLog(life, `Mon père s'appelle ${father.first} ${father.last} et ma mère ${mother.first} ${mother.last}.`);
  return life;
}

export function addLog(life, text) {
  if (!text) return;
  let entry = life.log[life.log.length - 1];
  if (!entry || entry.age !== life.age) {
    entry = { age: life.age, lines: [] };
    life.log.push(entry);
  }
  entry.lines.push(text);
}

export function adjust(life, stat, delta) {
  if (stat === 'karma') life.karma = clamp(life.karma + delta);
  else life.stats[stat] = clamp(life.stats[stat] + delta);
}

export const relation = (life, id) => life.relations.find((r) => r.id === id);
export const living = (life, ...types) => life.relations.filter((r) => r.alive && (types.length === 0 || types.includes(r.type)));
export const he = (p, m, f) => (p.gender === 'F' ? f : m);

function toBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function fromBase64(b64) {
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function serialize(life) {
  return toBase64(JSON.stringify(life));
}

export function deserialize(str) {
  try {
    const life = JSON.parse(fromBase64(String(str).trim()));
    if (!life || life.version !== SAVE_VERSION || !life.person || !life.stats) return null;
    return life;
  } catch {
    return null;
  }
}

export function saveLocal(life) {
  try { localStorage.setItem(SAVE_KEY, serialize(life)); } catch { /* stockage indisponible */ }
}

export function loadLocal() {
  try { return deserialize(localStorage.getItem(SAVE_KEY) ?? ''); } catch { return null; }
}

export function clearLocal() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* rien */ }
}
