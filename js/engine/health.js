import { ILLNESSES, illnessOf } from '../data/illnesses.js';

/** « la grippe » → « de la grippe », « des migraines » → « de mes migraines », « une dépression » → « d'une dépression ». */
export function fromIllness(name) {
  if (name.startsWith('des ')) return 'de mes ' + name.slice(4);
  if (name.startsWith("de l'") || name.startsWith('du ')) return name;
  if (name.startsWith('un')) return "d'" + name;
  return 'de ' + name;
}
import { addLog, adjust, local, formatMoney } from '../state.js';
import { spend } from './money.js';

export function healthYearly(life, rng) {
  // Vieillissement
  if (life.age > 60) adjust(life, 'health', -rng.int(0, Math.ceil((life.age - 55) / 8)));
  if (life.age > 30 && life.age % 2 === 0) adjust(life, 'looks', -rng.int(0, 2));
  if (life.age <= 18 && rng.chance(0.3)) adjust(life, 'smarts', rng.int(0, 3));

  // Récupération naturelle : le corps se répare tant qu'on est jeune
  if (life.age < 45) adjust(life, 'health', rng.int(2, 5) + (life.age < 18 ? 2 : 0));
  else if (life.age < 65) adjust(life, 'health', rng.int(0, 3));
  else if (life.age < 80) adjust(life, 'health', rng.int(0, 1));

  // Maladies en cours (les mortelles frappent fort, les chroniques usent lentement)
  for (const id of life.flags.illnesses) {
    const ill = illnessOf(id);
    if (!ill) continue;
    adjust(life, 'health', -(ill.deadly ? ill.damage : Math.ceil(ill.damage / 3)));
    if (ill.happiness) adjust(life, 'happiness', ill.happiness / 2);
  }
  // Nouvelles maladies
  for (const ill of ILLNESSES) {
    if (life.flags.illnesses.includes(ill.id)) continue;
    if (life.age < ill.minAge || (ill.maxAge && life.age > ill.maxAge)) continue;
    const ageFactor = life.age > 65 ? 1.5 : 1;
    const healthFactor = life.stats.health < 40 ? 1.5 : 1;
    if (rng.chance(ill.chance * ageFactor * healthFactor)) {
      life.flags.illnesses.push(ill.id);
      adjust(life, 'health', -(ill.deadly ? ill.damage : Math.ceil(ill.damage / 2)));
      if (ill.looks) adjust(life, 'looks', ill.looks);
      if (ill.smarts) adjust(life, 'smarts', ill.smarts);
      if (ill.happiness) adjust(life, 'happiness', ill.happiness);
      addLog(life, `J'ai attrapé ${ill.name}.`);
    }
  }
  // Petites maladies qui passent toutes seules
  life.flags.illnesses = life.flags.illnesses.filter((id) => {
    const ill = illnessOf(id);
    if (ill && !ill.deadly && rng.chance(ill.cure > 0.8 ? 0.6 : ill.cure * 0.35)) {
      addLog(life, `Je me suis remis${life.person.gender === 'F' ? 'e' : ''} ${fromIllness(ill.name)}.`);
      return false;
    }
    return true;
  });
}

/** Renvoie true si le personnage meurt cette année. */
export function checkDeath(life, rng) {
  if (!life.alive) return true;
  let cause = null;
  if (life.stats.health <= 0) {
    const deadly = life.flags.illnesses.map(illnessOf).find((i) => i?.deadly);
    cause = deadly ? `est mort${life.person.gender === 'F' ? 'e' : ''} des suites ${fromIllness(deadly.name)}` : 'est mort' + (life.person.gender === 'F' ? 'e' : '') + ' de problèmes de santé';
  } else if (life.age >= 120) {
    cause = 'est mort' + (life.person.gender === 'F' ? 'e' : '') + ' de vieillesse';
  } else if (life.age >= 60) {
    const p = Math.pow((life.age - 55) / 60, 3) * (life.stats.health < 30 ? 2 : 1);
    if (rng.chance(p)) cause = (life.person.gender === 'F' ? 'est morte' : 'est mort') + ' paisiblement dans son sommeil';
  }
  if (cause) {
    life.alive = false;
    life.causeOfDeath = cause;
    addLog(life, `${life.person.first} ${cause}, à ${life.age} ans.`);
    return true;
  }
  return false;
}

export function visitDoctor(life, rng) {
  const price = local(life, life.age < 18 ? 0 : 60);
  if (!spend(life, price)) return `Je n'ai pas les moyens de voir un médecin (${formatMoney(life, price)}).`;
  if (life.flags.illnesses.length === 0) {
    adjust(life, 'health', rng.int(0, 3));
    return 'Le médecin dit que je suis en pleine forme.';
  }
  const id = life.flags.illnesses[0];
  const ill = illnessOf(id);
  if (rng.chance(ill?.cure ?? 0.5)) {
    life.flags.illnesses.shift();
    adjust(life, 'health', rng.int(5, 15));
    return `Le médecin m'a soigné${life.person.gender === 'F' ? 'e' : ''} ${ill ? fromIllness(ill.name) : 'de ma maladie'} !`;
  }
  adjust(life, 'health', rng.int(0, 5));
  return `Le traitement contre ${ill?.name ?? 'ma maladie'} n'a pas encore marché.`;
}

export function relativesYearly(life, rng) {
  for (const r of life.relations) {
    if (!r.alive || r.type === 'ex') continue;
    r.age += 1;
    const max = r.type === 'animal' ? (r.lifespan ?? 15) : 120;
    const p = r.type === 'animal'
      ? (r.age >= max ? 1 : r.age > max * 0.7 ? 0.15 : 0.01)
      : (r.age >= max ? 1 : r.age > 60 ? Math.pow((r.age - 55) / 60, 3) : 0.001);
    if (rng.chance(p)) {
      r.alive = false;
      addLog(life, `${labelOf(r)} ${r.first} est ${r.gender === 'F' ? 'morte' : 'mort'} à ${r.age} ans.`);
      if (['pere', 'mere', 'conjoint', 'enfant', 'partenaire', 'fiance'].includes(r.type)) adjust(life, 'happiness', -rng.int(15, 30));
      else adjust(life, 'happiness', -rng.int(3, 10));
      if ((r.type === 'pere' || r.type === 'mere') && r.money > 0) {
        const heirs = life.relations.filter((x) => x.alive && (x.type === 'frere' || x.type === 'soeur')).length + 1;
        const part = Math.round(r.money / heirs);
        life.money += part;
        addLog(life, `J'ai hérité de ${formatMoney(life, part)}.`);
      }
    }
  }
}

export const RELATION_LABELS = {
  pere: 'Mon père', mere: 'Ma mère', frere: 'Mon frère', soeur: 'Ma sœur', ami: 'Mon ami', partenaire: 'Mon/ma partenaire',
  fiance: 'Mon/ma fiancé(e)', conjoint: 'Mon conjoint', ex: 'Mon ex', enfant: 'Mon enfant', animal: 'Mon animal',
};

export function labelOf(r) {
  const f = r.gender === 'F';
  switch (r.type) {
    case 'ami': return f ? 'Mon amie' : 'Mon ami';
    case 'partenaire': return f ? 'Ma copine' : 'Mon copain';
    case 'fiance': return f ? 'Ma fiancée' : 'Mon fiancé';
    case 'conjoint': return f ? 'Ma femme' : 'Mon mari';
    case 'ex': return f ? 'Mon ex' : 'Mon ex';
    case 'enfant': return f ? 'Ma fille' : 'Mon fils';
    case 'animal': return `Mon ${r.speciesName ?? 'animal'}`;
    default: return RELATION_LABELS[r.type] ?? '';
  }
}
