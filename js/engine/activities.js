import { assetOf, DESTINATIONS, ASSETS } from '../data/assets.js';
import { COUNTRIES, countryOf } from '../data/countries.js';
import { addLog, adjust, clamp, local, formatMoney, uid } from '../state.js';
import { spend } from './money.js';

const e = (life) => (life.person.gender === 'F' ? 'e' : '');
const tooYoung = (life, min) => (life.age < min ? `Il faut avoir au moins ${min} ans.` : null);

export function gym(life, rng) {
  const no = tooYoung(life, 12); if (no) return no;
  adjust(life, 'health', rng.int(2, 6));
  adjust(life, 'looks', rng.int(0, 3));
  adjust(life, 'happiness', rng.int(0, 3));
  if (rng.chance(0.04)) { adjust(life, 'health', -10); return "Je me suis blessé" + e(life) + " à la salle en soulevant trop lourd."; }
  return rng.pick(['Je suis allé' + e(life) + ' à la salle de sport.', "J'ai fait une grosse séance jambes.", "J'ai couru 10 km.", "J'ai fait du cardio pendant une heure."]);
}

export function library(life, rng) {
  const no = tooYoung(life, 6); if (no) return no;
  adjust(life, 'smarts', rng.int(1, 4));
  adjust(life, 'happiness', rng.int(0, 2));
  return rng.pick(["J'ai lu un roman à la bibliothèque.", "J'ai dévoré un livre d'histoire.", "J'ai lu un livre de science."]);
}

export function meditate(life, rng) {
  const no = tooYoung(life, 10); if (no) return no;
  adjust(life, 'happiness', rng.int(2, 6));
  adjust(life, 'health', rng.int(0, 2));
  return 'J\'ai médité. Je me sens plus serein' + e(life) + '.';
}

export function vacation(life, rng, destId) {
  const no = tooYoung(life, 18); if (no) return no;
  const d = DESTINATIONS.find((x) => x.id === destId) ?? rng.pick(DESTINATIONS);
  const price = local(life, d.price);
  if (!spend(life, price)) return `Un voyage à ${d.name} coûte ${formatMoney(life, price)}. Je n'ai pas assez.`;
  adjust(life, 'happiness', rng.int(8, 20));
  if (rng.chance(0.05)) { adjust(life, 'health', -10); return `Je suis parti${e(life)} à ${d.name}, mais j'ai été malade tout le séjour.`; }
  return `Je suis parti${e(life)} en vacances à ${d.name} ✈️`;
}

export function plasticSurgery(life, rng) {
  const no = tooYoung(life, 18); if (no) return no;
  const price = local(life, 6000);
  if (!spend(life, price)) return `La chirurgie coûte ${formatMoney(life, price)}. Je n'ai pas assez.`;
  if (rng.chance(0.15)) {
    adjust(life, 'looks', -rng.int(10, 25));
    adjust(life, 'happiness', -15);
    return "L'opération de chirurgie esthétique a mal tourné. Je suis défiguré" + e(life) + '.';
  }
  adjust(life, 'looks', rng.int(10, 25));
  adjust(life, 'happiness', 5);
  return "Ma chirurgie esthétique est une réussite !";
}

export function lottery(life, rng) {
  const no = tooYoung(life, 18); if (no) return no;
  const price = local(life, 2);
  if (!spend(life, price)) return "Je n'ai même pas de quoi acheter un ticket.";
  const r = rng.next();
  if (r < 0.000005) { const win = local(life, 25000000); life.money += win; adjust(life, 'happiness', 50); return `JACKPOT !!! J'ai gagné ${formatMoney(life, win)} au loto ! 🤑`; }
  if (r < 0.002) { const win = local(life, 5000); life.money += win; adjust(life, 'happiness', 10); return `J'ai gagné ${formatMoney(life, win)} au loto !`; }
  if (r < 0.05) { const win = local(life, 20); life.money += win; return `J'ai gagné ${formatMoney(life, win)} au loto.`; }
  return "J'ai joué au loto. Perdu.";
}

export function casino(life, rng, bet) {
  const no = tooYoung(life, 18); if (no) return no;
  const amount = Math.round(bet);
  if (!(amount > 0)) return 'Mise invalide.';
  if (!spend(life, amount)) return "Je n'ai pas assez d'argent pour cette mise.";
  if (rng.chance(0.46)) {
    life.money += amount * 2;
    adjust(life, 'happiness', 6);
    return `J'ai gagné ${formatMoney(life, amount)} au casino ! 🎰`;
  }
  adjust(life, 'happiness', -4);
  return `J'ai perdu ${formatMoney(life, amount)} au casino.`;
}

export function drivingTest(life, rng) {
  if (life.flags.license) return "J'ai déjà mon permis.";
  const no = tooYoung(life, 17); if (no) return no;
  const price = local(life, 1200);
  if (!spend(life, price)) return `Le permis coûte ${formatMoney(life, price)}. Je n'ai pas assez.`;
  if (rng.chance(0.45 + life.stats.smarts / 300)) {
    life.flags.license = true;
    adjust(life, 'happiness', 8);
    return "J'ai eu mon permis de conduire ! 🚗";
  }
  return "J'ai raté l'examen du permis de conduire.";
}

export function emigrate(life, rng, code) {
  const to = COUNTRIES.find((c) => c.code === code);
  if (!to) return 'Pays inconnu.';
  if (to.code === life.person.country) return "J'habite déjà ici.";
  const no = tooYoung(life, 18); if (no) return no;
  if (life.prison) return 'Impossible depuis la prison.';
  const from = countryOf(life.person.country);
  const convert = (v) => Math.round((v * from.rate) / to.rate);
  life.money = convert(life.money);
  for (const a of life.assets) a.value = convert(a.value);
  for (const l of life.loans) { l.amount = convert(l.amount); l.yearly = convert(l.yearly); }
  if (life.pension) life.pension = convert(life.pension);
  life.person.country = to.code;
  life.person.city = rng.pick(to.cities);
  if (life.job) { addLog(life, `J'ai quitté mon poste de ${life.job.title}.`); life.job = null; }
  adjust(life, 'happiness', rng.int(-5, 10));
  return `J'ai émigré à ${life.person.city}, ${to.name} ${to.flag} !`;
}

export function buyAsset(life, rng, assetId) {
  const a = assetOf(assetId);
  if (!a) return 'Bien inconnu.';
  const no = tooYoung(life, a.minAge ?? 18); if (no) return no;
  const price = local(life, a.price);
  if (!spend(life, price)) return `Je n'ai pas assez d'argent pour ${a.name} (${formatMoney(life, price)}).`;
  life.assets.push({ id: uid(life), ref: a.id, kind: a.kind, name: a.name, emoji: a.emoji, value: price, bought: price });
  adjust(life, 'happiness', rng.int(5, 12));
  return `J'ai acheté : ${a.emoji} ${a.name} pour ${formatMoney(life, price)} !`;
}

export function sellAsset(life, id) {
  const a = life.assets.find((x) => x.id === id);
  if (!a) return 'Bien introuvable.';
  life.money += a.value;
  life.assets = life.assets.filter((x) => x.id !== id);
  return `J'ai vendu ${a.name} pour ${formatMoney(life, a.value)}.`;
}

export function assetsYearly(life, rng) {
  for (const a of life.assets) {
    const ref = assetOf(a.ref);
    if (a.kind === 'maison') a.value = Math.round(a.value * (1 + rng.int(-4, 7) / 100));
    else a.value = Math.round(a.value * (0.82 + rng.next() * 0.06));
    const upkeep = Math.round(a.value * (ref?.upkeep ?? 0.02));
    life.money -= upkeep;
  }
}

export { ASSETS, DESTINATIONS };
