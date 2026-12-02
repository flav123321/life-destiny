import { PETS, petOf } from '../data/pets.js';
import { addLog, adjust, clamp, local, formatMoney, makeNpc, relation, living, uid } from '../state.js';
import { spend } from './money.js';
import { labelOf } from './health.js';

const name = (r) => `${labelOf(r)} ${r.first}`;
const e = (life) => (life.person.gender === 'F' ? 'e' : '');
const partnerOf = (life) => life.relations.find((r) => r.alive && ['partenaire', 'fiance', 'conjoint'].includes(r.type));

function get(life, id) {
  const r = relation(life, id);
  if (!r || !r.alive) return null;
  return r;
}

export function spendTime(life, rng, id) {
  const r = get(life, id);
  if (!r) return 'Cette personne n\'est plus là.';
  const gain = rng.int(2, 10);
  r.bond = clamp(r.bond + gain);
  adjust(life, 'happiness', rng.int(1, 5));
  if (r.type === 'animal') return `J'ai joué avec ${r.first}.`;
  return rng.pick([`J'ai passé du temps avec ${name(r)}.`, `${name(r)} et moi sommes allés au cinéma.`, `On a dîné ensemble avec ${name(r)}.`, `J'ai fait une balade avec ${name(r)}.`]);
}

export function conversation(life, rng, id) {
  const r = get(life, id);
  if (!r) return "Cette personne n'est plus là.";
  if (rng.chance(0.85)) {
    r.bond = clamp(r.bond + rng.int(1, 6));
    return `J'ai eu une bonne conversation avec ${name(r)}.`;
  }
  r.bond = clamp(r.bond - rng.int(2, 8));
  return `La conversation avec ${name(r)} a tourné à la dispute.`;
}

export function giveGift(life, rng, id) {
  const r = get(life, id);
  if (!r) return "Cette personne n'est plus là.";
  const price = local(life, rng.int(20, 150));
  if (!spend(life, price)) return `Je n'ai pas assez d'argent pour un cadeau (${formatMoney(life, price)}).`;
  r.bond = clamp(r.bond + rng.int(5, 15));
  return `J'ai offert un cadeau à ${name(r)} (${formatMoney(life, price)}). ${r.gender === 'F' ? 'Elle' : 'Il'} a adoré.`;
}

export function argue(life, rng, id) {
  const r = get(life, id);
  if (!r) return "Cette personne n'est plus là.";
  r.bond = clamp(r.bond - rng.int(8, 20));
  adjust(life, 'happiness', -rng.int(1, 5));
  if (rng.chance(0.15)) {
    adjust(life, 'health', -rng.int(5, 15));
    return `La dispute avec ${name(r)} a dégénéré en bagarre. Je suis blessé${e(life)}.`;
  }
  return `Je me suis disputé${e(life)} avec ${name(r)}.`;
}

export function askMoney(life, rng, id) {
  const r = get(life, id);
  if (!r) return "Cette personne n'est plus là.";
  if (r.money <= 0 || r.bond < 40 || !rng.chance(r.bond / 140)) {
    r.bond = clamp(r.bond - 3);
    return `${name(r)} a refusé de me donner de l'argent.`;
  }
  const amount = Math.max(1, Math.round(r.money * rng.next() * 0.1));
  r.money -= amount;
  life.money += amount;
  return `${name(r)} m'a donné ${formatMoney(life, amount)}.`;
}

export function makeFriend(life, rng) {
  if (life.age < 4) return 'Je suis trop petit pour me faire des amis.';
  const f = makeNpc(life, rng, { type: 'ami', age: Math.max(4, life.age + rng.int(-3, 3)), bond: rng.int(40, 80) });
  life.relations.push(f);
  return `Je me suis fait un nouvel ami : ${f.first} ${f.last}.`;
}

export function findDate(life, rng) {
  const wanted = life.flags.attraction ?? (life.person.gender === 'M' ? 'F' : 'M');
  const c = makeNpc(life, rng, { type: 'candidat', gender: wanted, age: Math.max(14, life.age + rng.int(-5, 5)), bond: rng.int(40, 75) });
  c.job = rng.pick(['Étudiant', 'Infirmier', 'Développeur', 'Serveur', 'Avocat', 'Sans emploi', 'Professeur', 'Commercial', 'Artiste', 'Médecin', 'Pompier']);
  c.money = local(life, rng.int(0, 80000));
  return c;
}

export function startDating(life, candidate) {
  if (life.age < 13) return 'Je suis trop jeune pour avoir un copain ou une copine.';
  const cur = partnerOf(life);
  if (cur) return `Je suis déjà en couple avec ${cur.first}.`;
  candidate.type = 'partenaire';
  if (!candidate.id) candidate.id = uid(life);
  life.relations.push(candidate);
  adjust(life, 'happiness', 10);
  return `Je sors maintenant avec ${candidate.first} ${candidate.last} ❤️`;
}

export function breakUp(life, rng, id) {
  const r = get(life, id);
  if (!r || !['partenaire', 'fiance'].includes(r.type)) return 'Je ne suis pas en couple avec cette personne.';
  r.type = 'ex';
  r.bond = clamp(r.bond - 40);
  adjust(life, 'happiness', -rng.int(3, 12));
  return `J'ai rompu avec ${r.first}.`;
}

export function propose(life, rng, id) {
  const r = get(life, id);
  if (!r || r.type !== 'partenaire') return 'Je ne peux demander en mariage que mon/ma partenaire.';
  if (life.age < 18) return 'Il faut avoir 18 ans pour se fiancer.';
  if (rng.chance(r.bond / 110)) {
    r.type = 'fiance';
    r.bond = clamp(r.bond + 10);
    adjust(life, 'happiness', 15);
    return `J'ai demandé ${r.first} en mariage… et ${r.gender === 'F' ? 'elle' : 'il'} a dit OUI ! 💍`;
  }
  r.bond = clamp(r.bond - 15);
  adjust(life, 'happiness', -15);
  return `J'ai demandé ${r.first} en mariage, mais ${r.gender === 'F' ? 'elle' : 'il'} a refusé.`;
}

export function marry(life, id) {
  const r = get(life, id);
  if (!r || r.type !== 'fiance') return 'Il faut être fiancés pour se marier.';
  r.type = 'conjoint';
  r.bond = clamp(r.bond + 10);
  adjust(life, 'happiness', 20);
  return `Je me suis marié${e(life)} avec ${r.first} ! 💒`;
}

export function divorce(life, rng, id) {
  const r = get(life, id);
  if (!r || r.type !== 'conjoint') return 'Je ne suis pas marié avec cette personne.';
  const half = Math.round(life.money / 2);
  life.money -= half;
  r.money += half;
  r.type = 'ex';
  r.bond = clamp(r.bond - 50);
  adjust(life, 'happiness', -rng.int(10, 25));
  return `J'ai divorcé de ${r.first}. ${r.gender === 'F' ? 'Elle' : 'Il'} est parti${r.gender === 'F' ? 'e' : ''} avec ${formatMoney(life, half)}.`;
}

function addChild(life, rng, otherParent) {
  const kid = makeNpc(life, rng, { type: 'enfant', age: 0, last: life.person.last, bond: rng.int(70, 100) });
  life.relations.push(kid);
  return kid;
}

export function tryForBaby(life, rng) {
  const p = partnerOf(life);
  if (!p) return "Il me faut un(e) partenaire pour avoir un bébé.";
  if (life.age < 16) return 'Je suis trop jeune.';
  const femaleAge = life.person.gender === 'F' ? life.age : p.gender === 'F' ? p.age : null;
  if (life.person.gender === p.gender) return 'Nous ne pouvons pas avoir d\'enfant biologique ensemble. Nous pouvons adopter.';
  if (femaleAge > 50) return 'Il est trop tard pour avoir un enfant biologique.';
  const fertility = femaleAge < 35 ? 0.6 : femaleAge < 42 ? 0.35 : 0.1;
  if (!rng.chance(fertility)) return "Nous avons essayé d'avoir un bébé, sans succès cette fois.";
  const kid = addChild(life, rng, p);
  adjust(life, 'happiness', 15);
  return `${kid.gender === 'F' ? 'Ma fille' : 'Mon fils'} ${kid.first} est né${kid.gender === 'F' ? 'e' : ''} ! 👶`;
}

export function adopt(life, rng) {
  if (life.age < 21) return 'Il faut avoir 21 ans pour adopter.';
  const price = local(life, 8000);
  if (!spend(life, price)) return `L'adoption coûte ${formatMoney(life, price)}. Je n'ai pas assez.`;
  const kid = makeNpc(life, rng, { type: 'enfant', age: rng.int(0, 10), last: life.person.last, bond: rng.int(50, 90) });
  life.relations.push(kid);
  adjust(life, 'happiness', 12);
  return `J'ai adopté ${kid.first}, ${kid.age} an${kid.age > 1 ? 's' : ''} ! 💛`;
}

export function adoptPet(life, rng, speciesId) {
  const s = petOf(speciesId);
  if (!s) return 'Animal inconnu.';
  if (life.age < 8) return 'Je suis trop jeune pour adopter un animal moi-même.';
  const price = local(life, s.price);
  if (!spend(life, price)) return `Un ${s.name} coûte ${formatMoney(life, price)}. Je n'ai pas assez.`;
  const pet = { id: uid(life), type: 'animal', species: s.id, speciesName: s.name, emoji: s.emoji, first: rng.pick(s.names), gender: rng.chance(0.5) ? 'M' : 'F', age: rng.int(0, 3), bond: rng.int(50, 90), alive: true, lifespan: s.lifespan, money: 0 };
  life.relations.push(pet);
  adjust(life, 'happiness', 8);
  return `J'ai adopté un ${s.name} ${s.emoji} que j'ai appelé ${pet.first} !`;
}

export function relationsYearly(life, rng) {
  for (const r of living(life)) {
    if (r.type === 'ex') continue;
    r.bond = clamp(r.bond + rng.int(-6, 3));
    if (['partenaire', 'fiance', 'conjoint'].includes(r.type) && r.bond < 15 && rng.chance(0.4)) {
      if (r.type === 'conjoint') {
        const half = Math.round(life.money / 2);
        life.money -= half;
        addLog(life, `${r.first} a demandé le divorce et est parti${r.gender === 'F' ? 'e' : ''} avec ${formatMoney(life, half)}.`);
      } else addLog(life, `${r.first} m'a quitté${e(life)}.`);
      r.type = 'ex';
      adjust(life, 'happiness', -15);
    }
    if (r.type === 'animal') {
      const s = petOf(r.species);
      if (s?.danger && rng.chance(s.danger)) {
        adjust(life, 'health', -rng.int(15, 45));
        addLog(life, `Mon ${s.name} ${r.first} m'a attaqué${e(life)} ! ${s.emoji}`);
      }
    }
    if (r.type === 'ami' && r.bond < 10 && rng.chance(0.3)) {
      r.type = 'ex-ami';
      r.alive = false;
      addLog(life, `${r.first} et moi ne sommes plus amis.`);
    }
  }
  // Frères et sœurs : naissance possible quand on est petit
  if (life.age < 10 && rng.chance(0.08)) {
    const mere = life.relations.find((r) => r.type === 'mere' && r.alive);
    if (mere && mere.age < 43) {
      const sib = makeNpc(life, rng, { age: 0, last: life.person.last, bond: rng.int(50, 90) });
      sib.type = sib.gender === 'M' ? 'frere' : 'soeur';
      life.relations.push(sib);
      addLog(life, `Ma mère a eu un bébé : ${sib.gender === 'M' ? 'mon petit frère' : 'ma petite sœur'} ${sib.first} !`);
    }
  }
  // Argent des proches qui évolue
  for (const r of living(life, 'pere', 'mere', 'conjoint', 'enfant', 'frere', 'soeur')) {
    if (r.age >= 22 && r.age < 65) r.money += local(life, rng.int(0, 6000));
  }
}

export { partnerOf, PETS };
