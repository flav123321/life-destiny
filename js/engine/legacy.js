import { RIBBONS } from '../data/ribbons.js';
import { countryOf } from '../data/countries.js';
import { addLog, clamp } from '../state.js';

export function netWorth(life) {
  const assets = life.assets.reduce((t, a) => t + a.value, 0);
  const debts = life.loans.reduce((t, l) => t + l.amount, 0);
  return life.money + assets - debts;
}

export function lifeSummary(life) {
  const nw = netWorth(life);
  const s = { age: life.age, cause: life.causeOfDeath, netWorth: nw, netWorthEur: nw * countryOf(life.person.country).rate };
  s.ribbon = RIBBONS.find((r) => r.test(life, s));
  s.children = heirs(life);
  return s;
}

export const heirs = (life) => life.relations.filter((r) => r.type === 'enfant' && r.alive);

/** Crée la vie suivante à partir d'un enfant du défunt. Renvoie null si impossible. */
export function continueAs(life, rng, childId) {
  if (life.alive) return null;
  const kids = heirs(life);
  const kid = kids.find((k) => k.id === childId);
  if (!kid) return null;
  const share = Math.round(Math.max(0, netWorth(life)) / kids.length);
  const assetsForKid = kid === kids[0] ? life.assets : [];
  const otherParent = life.relations.find((r) => r.alive && ['conjoint', 'partenaire', 'fiance'].includes(r.type))
    ?? life.relations.find((r) => r.type === 'ex' && r.alive && r.age > kid.age + 14);
  const deceased = { id: 'defunt', type: life.person.gender === 'F' ? 'mere' : 'pere', first: life.person.first, last: life.person.last, gender: life.person.gender, age: life.age, bond: kid.bond, alive: false, money: 0 };
  const relations = [deceased];
  if (otherParent) relations.push({ ...otherParent, type: otherParent.gender === 'F' ? 'mere' : 'pere', bond: clamp(otherParent.bond) });
  for (const k of kids) if (k !== kid) relations.push({ ...k, type: k.gender === 'F' ? 'soeur' : 'frere' });
  for (const r of life.relations) if (r.type === 'animal' && r.alive && kid === kids[0]) relations.push(r);

  const next = {
    ...structuredClone({
      version: life.version, seed: rng.int(1, 2 ** 31), nextId: life.nextId + 10, generation: life.generation + 1,
      year: life.year, age: kid.age, alive: true, causeOfDeath: null,
      person: { first: kid.first, last: kid.last, gender: kid.gender, country: life.person.country, city: life.person.city },
      stats: { happiness: clamp(55 + rng.int(-15, 15)), health: clamp(kid.age > 60 ? 60 : 85 + rng.int(-10, 10)), smarts: clamp(kid.smarts ?? 50), looks: clamp(kid.looks ?? 50) },
      karma: 55,
      money: share + (kid.money ?? 0),
      education: { stage: 'aucune', grades: 60, degrees: kid.age >= 18 ? ['bac'] : [], major: null, enrolled: null },
      job: null, retired: false, pension: 0,
      relations, assets: assetsForKid, loans: [], prison: null, record: [],
      flags: { illnesses: [] }, pendingEvent: null,
      log: [{ age: kid.age, lines: [] }],
    }),
  };
  // Scolarité en cours selon l'âge
  if (kid.age >= 6 && kid.age < 11) next.education.stage = 'primaire';
  else if (kid.age >= 11 && kid.age < 15) next.education.stage = 'college';
  else if (kid.age >= 15 && kid.age < 18) next.education.stage = 'lycee';
  addLog(next, `${life.person.gender === 'F' ? 'Ma mère' : 'Mon père'}, ${life.person.first}, ${life.causeOfDeath} à ${life.age} ans.`);
  if (share > 0) addLog(next, `J'ai hérité de sa fortune.`);
  addLog(next, `Génération ${next.generation} : je reprends le flambeau de la famille ${next.person.last}.`);
  return next;
}
