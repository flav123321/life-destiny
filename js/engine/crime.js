import { CRIMES, crimeOf } from '../data/crimes.js';
import { addLog, adjust, clamp, local, formatMoney, relation } from '../state.js';

const e = (life) => (life.person.gender === 'F' ? 'e' : '');

// Actions autorisées en prison
const PRISON_OK = new Set(['appeal', 'escape', 'riot', 'library', 'meditate', 'doctor', 'ageUp', 'spendTime', 'conversation', 'prisonGym']);

/** Renvoie la raison pour laquelle l'action est impossible, ou null. */
export function isBlocked(life, actionId) {
  if (!life.alive) return 'Ce personnage est mort.';
  if (life.prison && !PRISON_OK.has(actionId)) return 'Impossible : je suis en prison.';
  if (!life.prison && ['appeal', 'escape', 'riot'].includes(actionId)) return "Je ne suis pas en prison.";
  return null;
}

function goToPrison(life, rng, crime) {
  const [a, b] = crime.sentence;
  let years = rng.int(a, b);
  if (life.record.length > 2) years += rng.int(1, 4);
  life.record.push(crime.id);
  if (years <= 0) {
    const fine = local(life, rng.int(100, 1000));
    life.money -= fine;
    return `J'ai été arrêté${e(life)} pour ${crime.name.toLowerCase()} et condamné${e(life)} à ${formatMoney(life, fine)} d'amende.`;
  }
  life.prison = { yearsLeft: years, total: years, crime: crime.id };
  if (life.job) { life.job = null; }
  if (life.education.enrolled) { life.education.enrolled = null; life.education.stage = 'aucune'; }
  adjust(life, 'happiness', -25);
  return `🚔 J'ai été arrêté${e(life)} pour ${crime.name.toLowerCase()}. Le juge m'a condamné${e(life)} à ${years} an${years > 1 ? 's' : ''} de prison.`;
}

export function commitCrime(life, rng, crimeId, targetId) {
  const blocked = isBlocked(life, 'crime');
  if (blocked) return blocked;
  const c = crimeOf(crimeId);
  if (!c) return 'Crime inconnu.';
  if (life.age < c.minAge) return `Il faut avoir au moins ${c.minAge} ans pour ça.`;
  adjust(life, 'karma', c.karma);
  if (c.target) {
    const t = targetId ? relation(life, targetId) : null;
    if (!t || !t.alive) return 'Aucune cible.';
    if (rng.chance(0.75)) {
      t.alive = false;
      life.flags.murders = (life.flags.murders ?? 0) + 1;
      addLog(life, `J'ai tué ${t.first} ${t.last}.`);
      if (rng.chance(c.arrest)) return goToPrison(life, rng, c);
      return "Personne ne m'a soupçonné" + e(life) + '… pour l\'instant.';
    }
    if (rng.chance(0.5)) return goToPrison(life, rng, c);
    return `J'ai essayé de tuer ${t.first}, mais ${t.gender === 'F' ? 'elle' : 'il'} s'est enfui${t.gender === 'F' ? 'e' : ''}.`;
  }
  if (rng.chance(c.arrest)) return goToPrison(life, rng, c);
  if (rng.chance(0.2)) return `${c.emoji} J'ai tenté : ${c.name.toLowerCase()}, mais je suis reparti${e(life)} les mains vides.`;
  const loot = local(life, rng.int(c.loot[0], c.loot[1]));
  life.money += loot;
  adjust(life, 'happiness', rng.int(0, 5));
  return `${c.emoji} ${c.name} réussi : j'ai récupéré ${formatMoney(life, loot)}.`;
}

export function appeal(life, rng) {
  const blocked = isBlocked(life, 'appeal'); if (blocked) return blocked;
  const fee = local(life, 3000);
  if (life.money < fee) return `Un avocat pour faire appel coûte ${formatMoney(life, fee)}. Je n'ai pas assez.`;
  life.money -= fee;
  if (rng.chance(0.2)) {
    life.prison = null;
    adjust(life, 'happiness', 25);
    return 'Mon appel a été accepté. Je suis libre ! ⚖️';
  }
  return 'Mon appel a été rejeté.';
}

export function escape(life, rng) {
  const blocked = isBlocked(life, 'escape'); if (blocked) return blocked;
  if (rng.chance(0.15 + life.stats.smarts / 1000)) {
    life.prison = null;
    life.flags.fugitive = true;
    adjust(life, 'happiness', 20);
    return "Je me suis évadé" + e(life) + ' de prison ! 🏃';
  }
  life.prison.yearsLeft += rng.int(1, 3);
  adjust(life, 'health', -rng.int(0, 10));
  return "Mon évasion a échoué. Les gardiens m'ont rattrapé" + e(life) + ' et ma peine est allongée.';
}

export function riot(life, rng) {
  const blocked = isBlocked(life, 'riot'); if (blocked) return blocked;
  adjust(life, 'karma', -5);
  if (rng.chance(0.3)) { adjust(life, 'health', -rng.int(10, 30)); return "J'ai lancé une émeute et je me suis fait tabasser."; }
  if (rng.chance(0.2)) { life.prison.yearsLeft += 2; return "J'ai lancé une émeute. Ma peine a été allongée de 2 ans."; }
  return "J'ai lancé une émeute dans la prison. Gros chaos, mais je m'en suis sorti" + e(life) + '.';
}

export function prisonYearly(life, rng) {
  if (life.flags.fugitive && rng.chance(0.15)) {
    life.flags.fugitive = false;
    life.prison = { yearsLeft: rng.int(3, 8), crime: 'evasion' };
    addLog(life, "La police m'a retrouvé" + e(life) + ' après mon évasion. Retour en prison.');
    return;
  }
  if (!life.prison) return;
  life.prison.yearsLeft -= 1;
  adjust(life, 'happiness', -rng.int(2, 8));
  if (rng.chance(0.08)) { adjust(life, 'health', -rng.int(5, 20)); addLog(life, "Je me suis fait agresser en prison."); }
  if (life.prison.yearsLeft <= 0) {
    life.prison = null;
    adjust(life, 'happiness', 20);
    addLog(life, 'J\'ai fini de purger ma peine. Je suis libre ! 🔓');
  } else if (life.prison.yearsLeft >= 2 && rng.chance(0.08)) {
    life.prison = null;
    addLog(life, 'J\'ai été libéré' + e(life) + ' en avance pour bonne conduite.');
  }
}

export { CRIMES };
