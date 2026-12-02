// Les quatre onglets : Métier, Patrimoine, Relations, Activités.
import { h, sheet, section, item, meter, popup, confirmBox, closeAll } from './modal.js';
import { formatMoney, local, living, he } from '../state.js';
import { COUNTRIES, countryOf } from '../data/countries.js';
import { MAJORS, GRADUATE, majorName, degreeName } from '../data/education.js';
import { ASSETS, DESTINATIONS } from '../data/assets.js';
import { PETS } from '../data/pets.js';
import { CRIMES } from '../data/crimes.js';
import * as edu from '../engine/education.js';
import * as career from '../engine/career.js';
import * as money from '../engine/money.js';
import * as rel from '../engine/relations.js';
import * as act from '../engine/activities.js';
import * as crime from '../engine/crime.js';
import { visitDoctor, labelOf } from '../engine/health.js';
import { jobOf } from '../data/jobs.js';

let G; // contexte du jeu (life, rng, run, render)
export const setContext = (g) => { G = g; };
const L = () => G.life;
const fm = (n) => formatMoney(L(), n);
const run = (fn, opts) => G.run(fn, opts);

// ————————————————————————— MÉTIER / ÉCOLE
export function openOccupation() {
  const l = L();
  const c = [];
  if (l.prison) {
    c.push(h('div', { class: 'info' }, `🔒 Je suis en prison (${l.prison.yearsLeft} an${l.prison.yearsLeft > 1 ? 's' : ''} restant${l.prison.yearsLeft > 1 ? 's' : ''}). Pas de travail ni d'études possibles.`));
    return sheet('Métier', c);
  }
  // École
  if (edu.inSchool(l)) {
    const en = l.education.enrolled;
    const what = en ? (en.program === 'licence' ? `Licence de ${majorName(en.major)}` : GRADUATE.find((g) => g.id === en.program)?.name) : edu.stageName(l.education.stage);
    c.push(section('École'));
    c.push(h('div', { class: 'info' }, h('b', {}, `🏫 ${what[0].toUpperCase()}${what.slice(1)}`), en ? h('div', {}, `Encore ${en.yearsLeft} an${en.yearsLeft > 1 ? 's' : ''}`) : null, h('div', {}, `Notes : ${l.education.grades} %`), meter(l.education.grades)));
    c.push(item({ emoji: '📚', label: 'Étudier plus', onClick: () => run(edu.studyHarder) }));
    c.push(item({ emoji: '🛹', label: 'Sécher les cours', onClick: () => run(edu.skipSchool) }));
    if (l.age >= 16) c.push(item({ emoji: '🚪', label: 'Abandonner', danger: true, onClick: () => confirmBox('Abandonner les études ?', () => run((life) => edu.dropOut(life))) }));
  } else if (l.age < 6) {
    c.push(h('div', { class: 'info' }, '🍼 Je suis trop petit pour aller à l\'école.'));
  }
  // Études supérieures
  if (!l.education.enrolled && l.age >= 17) {
    c.push(section('Études'));
    if (l.education.degrees.includes('bac')) c.push(item({ emoji: '🎓', label: 'Université (licence)', sub: 'Choisir une filière', onClick: openMajors }));
    if (l.education.degrees.some((d) => d.startsWith('licence:'))) c.push(item({ emoji: '🏛️', label: 'Études supérieures', sub: 'Médecine, droit, master, MBA…', onClick: openGraduate }));
    if (!l.education.degrees.includes('bac')) c.push(h('div', { class: 'info' }, "Sans le bac, je ne peux pas aller à l'université."));
  }
  // Travail
  if (l.job) {
    const j = l.job;
    c.push(section('Mon travail'));
    c.push(h('div', { class: 'info' }, h('b', {}, `💼 ${j.title}`), h('div', {}, `Salaire : ${fm(j.salary)} / an`), h('div', {}, `Ancienneté : ${j.years} an${j.years > 1 ? 's' : ''}`), h('div', {}, `Performance : ${j.performance} %`), meter(j.performance)));
    c.push(item({ emoji: '💪', label: 'Travailler plus', onClick: () => run(career.workHarder) }));
    c.push(item({ emoji: '📈', label: 'Demander une promotion', onClick: () => run(career.askPromotion) }));
    c.push(item({ emoji: '💶', label: 'Demander une augmentation', onClick: () => run(career.askRaise) }));
    if (l.age >= 60) c.push(item({ emoji: '🏖️', label: 'Prendre ma retraite', onClick: () => confirmBox('Prendre ma retraite ?', () => run((life) => career.retire(life)), 'Oui', false) }));
    c.push(item({ emoji: '👋', label: 'Démissionner', danger: true, onClick: () => confirmBox(`Démissionner de mon poste de ${j.title} ?`, () => run((life) => career.quitJob(life))) }));
  }
  if (l.retired) c.push(h('div', { class: 'info' }, `🏖️ Je suis à la retraite. Pension : ${fm(l.pension)} / an.`));
  if (l.age >= 14) {
    c.push(section('Offres d\'emploi'));
    c.push(item({ emoji: '🔎', label: l.education.enrolled || l.age < 18 ? 'Jobs à temps partiel' : 'Chercher un emploi', sub: 'Nouvelles offres chaque année', onClick: openJobs }));
  }
  if (l.age >= 18) {
    c.push(section('Banque'));
    c.push(item({ emoji: '🏦', label: 'Demander un prêt', onClick: openLoan }));
  }
  sheet(l.education.stage !== 'aucune' && !l.job ? 'École' : 'Métier', c);
}

function openMajors() {
  sheet('Choisir une filière', MAJORS.map((m) => item({ emoji: '🎓', label: m.name, onClick: () => run((life, rng) => edu.enrollUniversity(life, rng, m.id)) })), { back: openOccupation });
}

function openGraduate() {
  sheet('Études supérieures', GRADUATE.map((g) => item({ emoji: '🏛️', label: g.name, sub: `${g.years} ans · ${fm(local(L(), g.fee))} / an`, onClick: () => run((life, rng) => edu.enrollGraduate(life, rng, g.id)) })), { back: openOccupation });
}

function openJobs() {
  const l = L();
  const key = `${l.age}-${l.education.degrees.length}-${!!l.education.enrolled}`;
  if (G.jobsKey !== key) { G.jobsCache = career.listJobs(l, G.rng); G.jobsKey = key; }
  const jobs = G.jobsCache.filter((j) => j.id !== l.job?.id);
  sheet('Offres d\'emploi', jobs.length ? jobs.map((j) => item({
    emoji: j.partTime ? '⏱️' : '💼', label: j.title, sub: `${fm(j.localSalary)} / an${j.missing ? ` · ${j.missing}` : ''}`,
    onClick: () => run((life, rng) => { const msg = career.applyJob(life, rng, j.id); if (life.job?.id === j.id) G.jobsKey = null; return msg; }),
  })) : [h('div', { class: 'info' }, 'Aucune offre pour le moment.')], { back: openOccupation });
}

function openLoan() {
  const l = L();
  const amounts = [2000, 10000, 30000, 100000, 300000].map((e) => local(l, e));
  sheet('Demander un prêt', [
    h('div', { class: 'info' }, 'Intérêts : 5 % par an de durée. Remboursement automatique chaque année.'),
    ...amounts.map((a) => item({ emoji: '💰', label: fm(a), sub: 'Sur 10 ans', onClick: () => run((life) => money.takeLoan(life, a, 10)) })),
  ], { back: openOccupation });
}

// ————————————————————————— PATRIMOINE
export function openAssets() {
  const l = L();
  const c = [];
  const debts = l.loans.reduce((t, x) => t + x.amount, 0);
  c.push(h('div', { class: 'info' }, h('b', {}, `💰 Argent : ${fm(l.money)}`), debts ? h('div', {}, `Dettes : ${fm(debts)}`) : null));
  c.push(section('Mes biens'));
  if (!l.assets.length) c.push(h('div', { class: 'info' }, 'Je ne possède rien pour le moment.'));
  for (const a of l.assets) c.push(item({ emoji: a.emoji, label: a.name, sub: `Valeur : ${fm(a.value)}`, onClick: () => confirmBox(`Vendre ${a.name} pour ${fm(a.value)} ?`, () => run((life) => act.sellAsset(life, a.id)), 'Vendre', false) }));
  if (l.loans.length) {
    c.push(section('Prêts'));
    for (const x of l.loans) c.push(h('div', { class: 'info' }, `🏦 Reste ${fm(x.amount)} · ${fm(x.yearly)} / an · ${x.yearsLeft} an(s)`));
  }
  if (!l.prison) {
    c.push(section('Acheter'));
    c.push(item({ emoji: '🚗', label: 'Véhicules', onClick: () => openShop('voiture') }));
    c.push(item({ emoji: '🏠', label: 'Immobilier', onClick: () => openShop('maison') }));
  }
  sheet('Patrimoine', c);
}

function openShop(kind) {
  const l = L();
  const list = ASSETS.filter((a) => a.kind === kind);
  sheet(kind === 'maison' ? 'Immobilier' : 'Véhicules', list.map((a) => {
    const price = local(l, a.price);
    return item({ emoji: a.emoji, label: a.name, sub: fm(price), disabled: l.age < (a.minAge ?? 18), onClick: () => confirmBox(`Acheter ${a.name} pour ${fm(price)} ?`, () => run((life, rng) => act.buyAsset(life, rng, a.id)), 'Acheter', false) });
  }), { back: openAssets });
}

// ————————————————————————— RELATIONS
const ORDER = ['conjoint', 'fiance', 'partenaire', 'enfant', 'pere', 'mere', 'frere', 'soeur', 'ami', 'animal', 'ex'];
const emojiOf = (r) => r.type === 'animal' ? r.emoji : ({ conjoint: '💍', fiance: '💍', partenaire: '❤️', enfant: r.age < 3 ? '👶' : r.gender === 'F' ? '👧' : '👦', pere: '👨', mere: '👩', frere: '👦', soeur: '👧', ami: '🧑', ex: '💔' })[r.type] ?? '🙂';

export function openRelations() {
  const l = L();
  const c = [];
  const people = l.relations.filter((r) => r.alive && ORDER.includes(r.type)).sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type));
  let last = null;
  const groupOf = (t) => (['conjoint', 'fiance', 'partenaire'].includes(t) ? 'Amour' : ['enfant'].includes(t) ? 'Enfants' : ['pere', 'mere', 'frere', 'soeur'].includes(t) ? 'Famille' : t === 'ami' ? 'Amis' : t === 'animal' ? 'Animaux' : 'Ex');
  for (const r of people) {
    const g = groupOf(r.type);
    if (g !== last) { c.push(section(g)); last = g; }
    c.push(h('button', { class: 'item', onclick: () => openPerson(r.id) },
      h('span', { class: 'em' }, emojiOf(r)),
      h('span', { class: 'tx' }, h('b', {}, `${r.first} ${r.type === 'animal' ? '' : r.last}`), h('small', {}, `${labelOf(r).replace(/^Mon |^Ma /, '')} · ${r.age} an${r.age > 1 ? 's' : ''}`), meter(r.bond)),
      h('span', { class: 'chev' }, '›')));
  }
  if (!l.prison) {
    c.push(section('Rencontrer'));
    if (l.age >= 14) c.push(item({ emoji: '💘', label: 'Rencontres amoureuses', disabled: !!rel.partnerOf(l), sub: rel.partnerOf(l) ? 'Déjà en couple' : null, onClick: openDating }));
    if (l.age >= 4) c.push(item({ emoji: '🤝', label: 'Me faire un ami', onClick: () => run(rel.makeFriend) }));
    if (l.age >= 8) c.push(item({ emoji: '🐾', label: 'Animalerie', onClick: openPets }));
    if (l.age >= 21) c.push(item({ emoji: '🍼', label: 'Adopter un enfant', sub: fm(local(l, 8000)), onClick: () => run(rel.adopt) }));
  }
  sheet('Relations', c);
}

function openPerson(id) {
  const l = L();
  const r = l.relations.find((x) => x.id === id);
  if (!r) return openRelations();
  const c = [h('div', { class: 'info' },
    h('b', {}, `${emojiOf(r)} ${r.first} ${r.type === 'animal' ? '' : r.last}`),
    h('div', {}, `${labelOf(r)} · ${r.age} an${r.age > 1 ? 's' : ''}${r.job ? ` · ${r.job}` : ''}`),
    h('div', {}, `Relation : ${r.bond} %`), meter(r.bond))];
  const a = (emoji, label, fn, extra = {}) => c.push(item({ emoji, label, ...extra, onClick: () => run((life, rng) => fn(life, rng, r.id)) }));
  a('⏳', r.type === 'animal' ? 'Jouer avec' : 'Passer du temps', rel.spendTime);
  if (r.type !== 'animal') {
    a('💬', 'Conversation', rel.conversation);
    if (!l.prison) a('🎁', 'Offrir un cadeau', rel.giveGift);
    if (['pere', 'mere', 'conjoint', 'frere', 'soeur', 'enfant'].includes(r.type) && r.age >= 18) a('💸', "Demander de l'argent", rel.askMoney);
    a('😤', 'Se disputer', rel.argue);
  }
  if (!l.prison) {
    if (r.type === 'partenaire') {
      a('💍', 'Demander en mariage', rel.propose);
      a('💔', 'Rompre', rel.breakUp, { danger: true });
    }
    if (r.type === 'fiance') {
      c.push(item({ emoji: '💒', label: 'Se marier', onClick: () => run((life) => rel.marry(life, r.id)) }));
      a('💔', 'Rompre les fiançailles', rel.breakUp, { danger: true });
    }
    if (['partenaire', 'fiance', 'conjoint'].includes(r.type)) c.push(item({ emoji: '👶', label: 'Essayer d\'avoir un bébé', onClick: () => run(rel.tryForBaby) }));
    if (r.type === 'conjoint') c.push(item({ emoji: '⚖️', label: 'Divorcer', danger: true, onClick: () => confirmBox(`Divorcer de ${r.first} ? Je perdrai la moitié de mon argent.`, () => run((life, rng) => rel.divorce(life, rng, r.id))) }));
    if (r.type !== 'animal' && l.age >= 14) c.push(item({ emoji: '🔪', label: 'Assassiner', danger: true, onClick: () => confirmBox(`Vraiment tuer ${r.first} ?`, () => run((life, rng) => crime.commitCrime(life, rng, 'meurtre', r.id), { emoji: '🔪' })) }));
  }
  sheet(r.first, c, { back: openRelations });
}

function openDating() {
  const l = L();
  const cand = rel.findDate(l, G.rng);
  sheet('Rencontres', [
    h('div', { class: 'info' }, h('b', {}, `${cand.gender === 'F' ? '👩' : '👨'} ${cand.first} ${cand.last}`), h('div', {}, `${cand.age} ans · ${cand.job}`), h('div', {}, `Apparence : ${cand.looks} %`), meter(cand.looks), h('div', {}, `Intelligence : ${cand.smarts} %`), meter(cand.smarts)),
    item({ emoji: '❤️', label: 'Lui proposer un rendez-vous', onClick: () => run((life, rng) => (rng.chance(0.35 + life.stats.looks / 250 - Math.max(0, cand.looks - life.stats.looks) / 300) ? rel.startDating(life, cand) : `${cand.first} n'est pas intéressé${cand.gender === 'F' ? 'e' : ''}.`)) }),
    item({ emoji: '⏭️', label: 'Personne suivante', onClick: openDating }),
    item({ emoji: '⚧', label: `Je préfère : ${(l.flags.attraction ?? (l.person.gender === 'M' ? 'F' : 'M')) === 'F' ? 'les femmes' : 'les hommes'}`, sub: 'Appuyer pour changer', onClick: () => { l.flags.attraction = (l.flags.attraction ?? (l.person.gender === 'M' ? 'F' : 'M')) === 'F' ? 'M' : 'F'; G.save(); openDating(); } }),
  ], { back: openRelations });
}

function openPets() {
  const l = L();
  sheet('Animalerie', [section('Classiques'), ...PETS.filter((p) => !p.exotic).map(petItem), section('Exotiques'), ...PETS.filter((p) => p.exotic).map(petItem)], { back: openRelations });
  function petItem(p) { return item({ emoji: p.emoji, label: p.name[0].toUpperCase() + p.name.slice(1), sub: fm(local(l, p.price)), onClick: () => run((life, rng) => rel.adoptPet(life, rng, p.id)) }); }
}

// ————————————————————————— ACTIVITÉS
export function openActivities() {
  const l = L();
  const c = [];
  if (l.prison) {
    c.push(h('div', { class: 'info' }, `🔒 Prison — ${l.prison.yearsLeft} an${l.prison.yearsLeft > 1 ? 's' : ''} restant${l.prison.yearsLeft > 1 ? 's' : ''}`));
    c.push(item({ emoji: '⚖️', label: 'Faire appel', sub: `Avocat : ${fm(local(l, 3000))}`, onClick: () => run(crime.appeal) }));
    c.push(item({ emoji: '🏃', label: "M'évader", onClick: () => confirmBox("Tenter de s'évader ? En cas d'échec, la peine est allongée.", () => run(crime.escape)) }));
    c.push(item({ emoji: '🔥', label: 'Lancer une émeute', danger: true, onClick: () => run(crime.riot) }));
    c.push(item({ emoji: '📖', label: 'Bibliothèque de la prison', onClick: () => run(act.library) }));
    c.push(item({ emoji: '🧘', label: 'Méditer', onClick: () => run(act.meditate) }));
    c.push(item({ emoji: '🩺', label: "Voir le médecin de la prison", onClick: () => run(visitDoctor) }));
    return sheet('Activités', c);
  }
  const min = (a) => l.age < a;
  c.push(section('Corps et esprit'));
  c.push(item({ emoji: '🏋️', label: 'Salle de sport', disabled: min(12), onClick: () => run(act.gym) }));
  c.push(item({ emoji: '📖', label: 'Bibliothèque', disabled: min(6), onClick: () => run(act.library) }));
  c.push(item({ emoji: '🧘', label: 'Méditation', disabled: min(10), onClick: () => run(act.meditate) }));
  c.push(item({ emoji: '🩺', label: 'Médecin', sub: l.flags.illnesses.length ? 'Je suis malade' : null, onClick: () => run(visitDoctor) }));
  c.push(item({ emoji: '💉', label: 'Chirurgie esthétique', sub: fm(local(l, 6000)), disabled: min(18), onClick: () => confirmBox('Tenter une chirurgie esthétique ? Il y a un risque.', () => run(act.plasticSurgery), 'Oui', false) }));
  c.push(section('Loisirs'));
  c.push(item({ emoji: '✈️', label: 'Vacances', disabled: min(18), onClick: openVacations }));
  c.push(item({ emoji: '🎰', label: 'Casino', disabled: min(18), onClick: openCasino }));
  c.push(item({ emoji: '🎟️', label: 'Loterie', sub: `Ticket : ${fm(local(l, 2))}`, disabled: min(18), onClick: () => run(act.lottery) }));
  c.push(section('Vie pratique'));
  c.push(item({ emoji: '🚗', label: 'Permis de conduire', sub: l.flags.license ? "Je l'ai déjà" : fm(local(l, 1200)), disabled: min(17) || l.flags.license, onClick: () => run(act.drivingTest) }));
  c.push(item({ emoji: '🌍', label: 'Émigrer', disabled: min(18), onClick: openEmigrate }));
  c.push(section('Crime'));
  c.push(item({ emoji: '🦹', label: 'Commettre un crime', disabled: min(8), onClick: openCrimes }));
  sheet('Activités', c);
}

function openVacations() {
  const l = L();
  sheet('Vacances', DESTINATIONS.map((d) => item({ emoji: '🧳', label: d.name[0].toUpperCase() + d.name.slice(1), sub: fm(local(l, d.price)), onClick: () => run((life, rng) => act.vacation(life, rng, d.id)) })), { back: openActivities });
}

function openCasino() {
  const l = L();
  const bets = [10, 100, 1000, 10000, 100000].map((e) => local(l, e));
  sheet('Casino', [h('div', { class: 'info' }, `Roulette : rouge ou noir. Je double ma mise si je gagne. Argent : ${fm(l.money)}`),
    ...bets.map((b) => item({ emoji: '🎰', label: `Miser ${fm(b)}`, disabled: l.money < b, onClick: () => run((life, rng) => act.casino(life, rng, b)) }))], { back: openActivities });
}

function openEmigrate() {
  const l = L();
  sheet('Émigrer', COUNTRIES.filter((c) => c.code !== l.person.country).map((c) => item({ emoji: c.flag, label: c.name, onClick: () => confirmBox(`Partir vivre en ${c.name} ? Je quitterai mon emploi.`, () => run((life, rng) => act.emigrate(life, rng, c.code)), 'Partir', false) })), { back: openActivities });
}

function openCrimes() {
  const l = L();
  sheet('Crime', CRIMES.filter((c) => !c.target).map((c) => item({ emoji: c.emoji, label: c.name, sub: l.age < c.minAge ? `${c.minAge} ans minimum` : null, disabled: l.age < c.minAge, danger: true, onClick: () => run((life, rng) => crime.commitCrime(life, rng, c.id)) })), { back: openActivities });
}
