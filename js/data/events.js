// Événements aléatoires annuels.
// { id, minAge, maxAge, weight, once?, prison?, when?(life), text(life,rng), choices?: [{label, apply(life,rng)->string}], apply?(life,rng)->string }
import { adjust, local, formatMoney, makeNpc, living } from '../state.js';

const e = (l) => (l.person.gender === 'F' ? 'e' : '');
const money = (l, eur) => formatMoney(l, local(l, eur));
const gain = (l, eur) => { const v = local(l, eur); l.money += v; return formatMoney(l, v); };
const lose = (l, eur) => { const v = local(l, eur); l.money -= Math.min(v, Math.max(0, l.money)); return formatMoney(l, v); };
const parent = (l) => living(l, 'pere', 'mere')[0];
const partner = (l) => living(l, 'partenaire', 'fiance', 'conjoint')[0];
const pick = (rng, a) => rng.pick(a);

export const EVENTS = [
  // ——— Petite enfance (0–5)
  { id: 'premier_mot', minAge: 1, maxAge: 2, weight: 3, once: true, text: (l, r) => `J'ai dit mon premier mot : « ${pick(r, ['maman', 'papa', 'gâteau', 'non', 'chat', 'encore'])} » !`, apply: (l) => { adjust(l, 'smarts', 2); return ''; } },
  { id: 'premiers_pas', minAge: 1, maxAge: 1, weight: 3, once: true, text: () => "J'ai fait mes premiers pas.", apply: (l) => { adjust(l, 'happiness', 3); return ''; } },
  { id: 'tombe_escalier', minAge: 1, maxAge: 5, weight: 1, text: () => "Je suis tombé dans l'escalier.", apply: (l, r) => { adjust(l, 'health', -r.int(2, 10)); return 'Gros bobo.'; } },
  { id: 'dessin_mur', minAge: 2, maxAge: 6, weight: 1, text: () => 'Mes parents ont trouvé mes dessins au feutre sur le mur du salon.',
    choices: [
      { label: 'Accuser le chien', apply: (l, r) => { adjust(l, 'karma', -2); return r.chance(0.5) ? 'Ils y ont cru.' : 'Ils ne sont pas dupes. Puni.'; } },
      { label: "M'excuser", apply: (l) => { adjust(l, 'karma', 2); return 'Ils ont souri et nettoyé avec moi.'; } },
      { label: 'Dire que c\'est de l\'art', apply: (l) => { adjust(l, 'smarts', 1); return "Ma mère a pris une photo pour l'encadrer."; } },
    ] },
  { id: 'peur_noir', minAge: 3, maxAge: 7, weight: 1, text: () => "J'ai peur du noir. Il y a peut-être un monstre sous mon lit.",
    choices: [
      { label: 'Demander une veilleuse', apply: (l) => { adjust(l, 'happiness', 3); return 'Je dors beaucoup mieux.'; } },
      { label: 'Affronter le monstre', apply: (l, r) => { adjust(l, 'happiness', 5); return r.chance(0.5) ? "Il n'y avait que des chaussettes." : "C'était le chat !"; } },
      { label: 'Dormir avec mes parents', apply: (l) => { adjust(l, 'happiness', 2); return 'Câlins garantis.'; } },
    ] },
  { id: 'animal_parents', minAge: 3, maxAge: 12, weight: 1, once: true, when: (l) => !!parent(l), text: (l, r) => `Mes parents ont adopté un ${pick(r, ['chien', 'chat'])} pour la famille !`, apply: (l) => { adjust(l, 'happiness', 8); return ''; } },
  { id: 'glace', minAge: 2, maxAge: 9, weight: 1, text: () => "Le marchand de glaces passe dans la rue.",
    choices: [
      { label: 'Supplier mes parents', apply: (l, r) => { adjust(l, 'happiness', r.chance(0.6) ? 4 : -2); return r.chance(0.6) ? 'Une glace à la fraise !' : "Ils ont dit non."; } },
      { label: 'Faire un caprice', apply: (l, r) => { adjust(l, 'karma', -1); return r.chance(0.3) ? 'Ça a marché.' : 'Privé de dessert.'; } },
    ] },
  // ——— Enfance (6–12)
  { id: 'harcele', minAge: 6, maxAge: 15, weight: 2, when: (l) => l.education.stage !== 'aucune', text: (l, r) => `${pick(r, ['Kevin', 'Dylan', 'Jessica', 'Bryan', 'Océane'])}, un élève de ma classe, me harcèle à la récré.`,
    choices: [
      { label: 'Le frapper', apply: (l, r) => { adjust(l, 'karma', -2); if (r.chance(0.5)) { adjust(l, 'happiness', 8); return 'Il ne m\'embête plus.'; } adjust(l, 'health', -8); return "Il m'a mis une raclée."; } },
      { label: 'Prévenir un prof', apply: (l, r) => { adjust(l, 'happiness', r.chance(0.6) ? 5 : -5); return r.chance(0.6) ? 'Il a été puni.' : 'Les profs n\'ont rien fait.'; } },
      { label: "L'ignorer", apply: (l) => { adjust(l, 'happiness', -4); return 'Ça continue…'; } },
      { label: "Lui proposer d'être amis", apply: (l, r) => { if (r.chance(0.35)) { l.relations.push(makeNpc(l, r, { type: 'ami', age: l.age, bond: 50 })); return 'Contre toute attente, on est devenus potes !'; } return "Il s'est moqué de moi."; } },
    ] },
  { id: 'talent_musique', minAge: 6, maxAge: 14, weight: 1, once: true, text: () => 'Ma prof de musique pense que j\'ai du talent.',
    choices: [
      { label: 'Prendre des cours de piano', apply: (l) => { adjust(l, 'smarts', 4); l.flags.instrument = 'piano'; return 'J\'adore ça.'; } },
      { label: 'Prendre des cours de guitare', apply: (l) => { adjust(l, 'happiness', 4); l.flags.instrument = 'guitare'; return 'Je gratte tous les soirs.'; } },
      { label: 'Pas intéressé', apply: () => 'Tant pis.' },
    ] },
  { id: 'club_sport', minAge: 6, maxAge: 16, weight: 1, text: (l, r) => `Le club de ${pick(r, ['foot', 'rugby', 'basket', 'judo', 'natation', 'tennis'])} du coin cherche des jeunes.`,
    choices: [
      { label: "M'inscrire", apply: (l, r) => { adjust(l, 'health', r.int(3, 8)); adjust(l, 'happiness', 4); return "J'adore l'ambiance du club."; } },
      { label: 'Rester à la maison', apply: (l) => { adjust(l, 'health', -1); return 'Les jeux vidéo, c\'est mieux.'; } },
    ] },
  { id: 'bonne_note', minAge: 7, maxAge: 17, weight: 2, when: (l) => l.education.stage !== 'aucune', text: (l, r) => `J'ai eu ${r.int(17, 20)}/20 en ${pick(r, ['maths', 'français', 'histoire', 'SVT', 'anglais', 'physique'])} !`, apply: (l) => { adjust(l, 'happiness', 3); l.education.grades = Math.min(100, l.education.grades + 3); return ''; } },
  { id: 'mauvaise_note', minAge: 7, maxAge: 17, weight: 2, when: (l) => l.education.stage !== 'aucune', text: (l, r) => `J'ai eu ${r.int(2, 7)}/20 en ${pick(r, ['maths', 'français', 'histoire', 'SVT', 'anglais', 'physique'])}.`,
    choices: [
      { label: 'Montrer la copie à mes parents', apply: (l) => { adjust(l, 'karma', 2); return 'Ils m\'ont aidé à réviser.'; } },
      { label: 'Imiter leur signature', apply: (l, r) => { adjust(l, 'karma', -3); return r.chance(0.4) ? 'Grillé ! Puni pour un mois.' : 'Personne n\'a rien vu.'; } },
      { label: 'Cacher la copie', apply: () => 'Elle est sous mon matelas.' },
    ] },
  { id: 'billet_sol', minAge: 6, maxAge: 99, weight: 1, text: (l) => `J'ai trouvé un billet de ${money(l, 50)} par terre.`,
    choices: [
      { label: 'Le garder', apply: (l) => { adjust(l, 'karma', -1); return `+${gain(l, 50)}.`; } },
      { label: 'Le rapporter à la police', apply: (l) => { adjust(l, 'karma', 4); return 'Le policier était impressionné.'; } },
    ] },
  { id: 'voisin_chien', minAge: 5, maxAge: 14, weight: 1, text: () => 'Le chien du voisin aboie sur moi à travers la clôture.',
    choices: [
      { label: 'Le caresser', apply: (l, r) => { if (r.chance(0.3)) { adjust(l, 'health', -10); return 'Il m\'a mordu !'; } adjust(l, 'happiness', 3); return 'Il remue la queue, on est amis.'; } },
      { label: 'Lui lancer un caillou', apply: (l) => { adjust(l, 'karma', -5); return 'Le voisin m\'a vu et a prévenu mes parents.'; } },
      { label: 'Passer mon chemin', apply: () => 'Rien de spécial.' },
    ] },
  { id: 'colonie', minAge: 8, maxAge: 14, weight: 1, text: () => 'Mes parents me proposent de partir en colonie de vacances.',
    choices: [
      { label: 'Y aller', apply: (l, r) => { adjust(l, 'happiness', 8); if (r.chance(0.5)) { l.relations.push(makeNpc(l, r, { type: 'ami', age: l.age, bond: 70 })); return "J'y ai rencontré un super pote."; } return 'Souvenirs inoubliables.'; } },
      { label: 'Rester à la maison', apply: () => 'Été tranquille.' },
    ] },
  { id: 'dents_lait', minAge: 6, maxAge: 8, weight: 2, once: true, text: () => "J'ai perdu une dent de lait. La petite souris est passée !", apply: (l) => `J'ai trouvé ${gain(l, 2)} sous mon oreiller.` },
  { id: 'divorce_parents', minAge: 3, maxAge: 17, weight: 0.4, once: true, when: (l) => living(l, 'pere').length && living(l, 'mere').length, text: () => 'Mes parents ont annoncé qu\'ils divorcent.',
    choices: [
      { label: 'Vivre avec ma mère', apply: (l) => { adjust(l, 'happiness', -10); const p = living(l, 'pere')[0]; if (p) p.bond -= 10; return 'Ça va être dur.'; } },
      { label: 'Vivre avec mon père', apply: (l) => { adjust(l, 'happiness', -10); const m = living(l, 'mere')[0]; if (m) m.bond -= 10; return 'Ça va être dur.'; } },
    ] },
  // ——— Ado (12–17)
  { id: 'premiere_soiree', minAge: 13, maxAge: 17, weight: 2, text: () => 'Je suis invité à une grosse soirée chez un pote du lycée.',
    choices: [
      { label: 'Y aller en douce', apply: (l, r) => { adjust(l, 'happiness', 6); if (r.chance(0.35)) { adjust(l, 'happiness', -6); return 'Mes parents m\'ont attrapé en rentrant. Puni.'; } return 'Meilleure soirée de ma vie !'; } },
      { label: 'Demander la permission', apply: (l, r) => (r.chance(0.5) ? (adjust(l, 'happiness', 5), 'Ils ont dit oui !') : 'Ils ont dit non.') },
      { label: 'Rester réviser', apply: (l) => { l.education.grades = Math.min(100, l.education.grades + 2); return 'Sage décision.'; } },
    ] },
  { id: 'cigarette', minAge: 12, maxAge: 17, weight: 1, text: () => 'Des élèves plus âgés me proposent une cigarette.',
    choices: [
      { label: 'Accepter', apply: (l, r) => { adjust(l, 'health', -3); if (r.chance(0.3)) l.flags.smoker = true; return 'Je tousse comme jamais.'; } },
      { label: 'Refuser', apply: (l) => { adjust(l, 'karma', 1); return 'Non merci.'; } },
    ] },
  { id: 'crush', minAge: 12, maxAge: 17, weight: 2, text: (l, r) => `J'ai un crush sur ${l.person.gender === 'M' ? pick(r, ['Inès', 'Clara', 'Jade', 'Lina', 'Manon']) : pick(r, ['Hugo', 'Nathan', 'Tom', 'Enzo', 'Lucas'])} de ma classe.`,
    choices: [
      { label: 'Lui déclarer ma flamme', apply: (l, r) => { if (r.chance(0.3 + l.stats.looks / 250)) { const c = makeNpc(l, r, { type: 'partenaire', gender: l.person.gender === 'M' ? 'F' : 'M', age: l.age, bond: 75 }); if (!partner(l)) l.relations.push(c); adjust(l, 'happiness', 12); return `On sort ensemble ! ❤️`; } adjust(l, 'happiness', -10); return 'Râteau monumental.'; } },
      { label: 'Lui écrire un mot anonyme', apply: (l, r) => (r.chance(0.5) ? 'Il/elle a souri en le lisant.' : 'Tout le monde a lu le mot à voix haute. La honte.') },
      { label: 'Garder ça pour moi', apply: () => 'Je soupire en silence.' },
    ] },
  { id: 'acne_photo', minAge: 13, maxAge: 17, weight: 1, text: () => 'Quelqu\'un a posté une photo gênante de moi sur les réseaux.',
    choices: [
      { label: 'En rire', apply: (l) => { adjust(l, 'happiness', 2); return 'Tout le monde a trouvé ça cool.'; } },
      { label: 'Signaler la photo', apply: () => 'Elle a été supprimée.' },
      { label: 'Me venger', apply: (l) => { adjust(l, 'karma', -3); return 'Guerre déclarée.'; } },
    ] },
  { id: 'triche_exam', minAge: 12, maxAge: 25, weight: 1, when: (l) => l.education.stage !== 'aucune', text: () => "Un camarade me propose les réponses de l'examen.",
    choices: [
      { label: 'Accepter', apply: (l, r) => { adjust(l, 'karma', -4); if (r.chance(0.25)) { l.education.grades = Math.max(0, l.education.grades - 20); return 'Pris la main dans le sac. Zéro.'; } l.education.grades = Math.min(100, l.education.grades + 10); return 'Note parfaite.'; } },
      { label: 'Refuser', apply: (l) => { adjust(l, 'karma', 3); return "Je compte sur moi-même."; } },
      { label: 'Le dénoncer', apply: (l) => { adjust(l, 'karma', 1); return 'Il m\'en veut à mort.'; } },
    ] },
  { id: 'argent_poche', minAge: 10, maxAge: 17, weight: 1, when: (l) => !!parent(l), text: () => 'Mes parents me proposent de l\'argent de poche contre des tâches ménagères.',
    choices: [
      { label: 'Accepter', apply: (l) => `J'ai gagné ${gain(l, 150)} cette année.` },
      { label: 'Refuser', apply: () => 'Pas question de passer l\'aspirateur.' },
    ] },
  { id: 'fugue', minAge: 12, maxAge: 17, weight: 0.5, text: () => 'Après une énorme dispute, j\'ai envie de fuguer.',
    choices: [
      { label: 'Fuguer', apply: (l) => { adjust(l, 'happiness', -5); for (const p of living(l, 'pere', 'mere')) p.bond -= 15; return 'La police m\'a ramené le lendemain.'; } },
      { label: 'Me calmer', apply: (l) => { adjust(l, 'happiness', 2); return 'On a fini par se réconcilier.'; } },
    ] },
  { id: 'jeu_video', minAge: 8, maxAge: 30, weight: 1, text: (l, r) => `Un nouveau jeu ${pick(r, ['Call of Duty', 'FIFA', 'Zelda', 'Mario Kart', 'GTA'])} vient de sortir.`,
    choices: [
      { label: "L'acheter", apply: (l) => { if (l.money < local(l, 70)) return "Pas assez d'argent."; lose(l, 70); adjust(l, 'happiness', 6); return 'J\'y ai joué 300 heures.'; } },
      { label: 'Attendre les soldes', apply: () => 'La patience paie.' },
    ] },
  { id: 'permis_scooter', minAge: 14, maxAge: 16, weight: 1, once: true, text: () => 'Mes potes ont tous un scooter. Moi aussi je veux le mien.',
    choices: [
      { label: 'Supplier mes parents', apply: (l, r) => (r.chance(0.3) ? (adjust(l, 'happiness', 10), 'Ils m\'ont offert un scooter !') : 'Réponse : NON.') },
      { label: 'Économiser', apply: () => 'Je mets de côté.' },
    ] },
  // ——— Jeune adulte (18–30)
  { id: 'coloc', minAge: 18, maxAge: 30, weight: 1, text: () => 'Mon colocataire ne fait jamais la vaisselle.',
    choices: [
      { label: 'Lui parler calmement', apply: (l, r) => (r.chance(0.6) ? 'Il a promis de faire des efforts.' : "Il s'en fiche.") },
      { label: 'Mettre sa vaisselle sur son lit', apply: (l) => { adjust(l, 'happiness', 3); return 'Message reçu.'; } },
      { label: 'Déménager', apply: (l) => { lose(l, 500); return 'Nouvel appart, nouvelle vie.'; } },
    ] },
  { id: 'festival', minAge: 18, maxAge: 40, weight: 1, text: (l, r) => `Mes amis partent au festival ${pick(r, ['des Vieilles Charrues', 'Rock en Seine', 'des Eurockéennes', 'Coachella', 'Tomorrowland'])}.`,
    choices: [
      { label: 'Y aller', apply: (l) => { if (l.money < local(l, 250)) return "Pas les moyens."; lose(l, 250); adjust(l, 'happiness', 12); return 'Week-end légendaire.'; } },
      { label: 'Rester chez moi', apply: () => 'Je regarde les stories avec jalousie.' },
    ] },
  { id: 'rencontre_bar', minAge: 18, maxAge: 60, weight: 2, when: (l) => !partner(l), text: (l, r) => `${l.person.gender === 'M' ? 'Une fille' : 'Un garçon'} me sourit dans un bar.`,
    choices: [
      { label: "L'aborder", apply: (l, r) => { if (r.chance(0.35 + l.stats.looks / 300)) { l.relations.push(makeNpc(l, r, { type: 'partenaire', gender: l.person.gender === 'M' ? 'F' : 'M', age: l.age + r.int(-4, 4), bond: 65 })); adjust(l, 'happiness', 10); return 'Le courant passe, on sort ensemble !'; } return 'Elle/il a un copain/une copine.'; } },
      { label: 'Lui offrir un verre', apply: (l, r) => { lose(l, 10); return r.chance(0.5) ? 'On a discuté toute la soirée.' : 'Merci… et au revoir.'; } },
      { label: 'Rester timide', apply: () => 'Une autre fois peut-être.' },
    ] },
  { id: 'arnaque_tel', minAge: 18, maxAge: 99, weight: 1, text: () => 'Un SMS dit que mon colis est bloqué et qu\'il faut payer 2 € de frais.',
    choices: [
      { label: 'Cliquer et payer', apply: (l) => { adjust(l, 'happiness', -6); return `C'était une arnaque : on m'a volé ${lose(l, 800)}.`; } },
      { label: 'Supprimer le message', apply: () => 'Bien vu, c\'était une arnaque.' },
    ] },
  { id: 'heritage_tante', minAge: 18, maxAge: 99, weight: 0.4, once: true, text: () => "Une vieille tante que je connaissais à peine est décédée et m'a laissé de l'argent.", apply: (l, r) => `J'hérite de ${gain(l, r.int(2000, 60000))}.` },
  { id: 'tatouage', minAge: 18, maxAge: 50, weight: 1, text: () => 'J\'ai envie de me faire tatouer.',
    choices: [
      { label: 'Un petit tatouage discret', apply: (l) => { lose(l, 120); adjust(l, 'happiness', 3); return 'Il est très joli.'; } },
      { label: 'Une énorme pièce dans le dos', apply: (l, r) => { lose(l, 900); adjust(l, 'looks', r.chance(0.6) ? 3 : -5); return 'Ça ne passe pas inaperçu.'; } },
      { label: 'Le prénom de mon/ma partenaire', apply: (l) => { lose(l, 150); return partner(l) ? 'Pour la vie… espérons.' : "Je n'ai personne. C'est bizarre."; } },
      { label: 'Laisser tomber', apply: () => 'Peut-être plus tard.' },
    ] },
  { id: 'demenagement_ami', minAge: 18, maxAge: 60, weight: 1, when: (l) => living(l, 'ami').length > 0, text: (l) => `${living(l, 'ami')[0].first} me demande de l'aider à déménager samedi.`,
    choices: [
      { label: 'Aider', apply: (l) => { const a = living(l, 'ami')[0]; a.bond = Math.min(100, a.bond + 12); adjust(l, 'health', -1); return 'Mal au dos, mais ami heureux.'; } },
      { label: 'Inventer une excuse', apply: (l) => { const a = living(l, 'ami')[0]; a.bond = Math.max(0, a.bond - 10); return 'Il a deviné que je mentais.'; } },
    ] },
  { id: 'crypto', minAge: 18, maxAge: 70, weight: 1, text: () => 'Un collègue jure qu\'une nouvelle cryptomonnaie va faire x100.',
    choices: [
      { label: `Investir`, apply: (l, r) => { const stake = Math.min(l.money, local(l, 2000)); if (stake <= 0) return "Je n'ai rien à investir."; l.money -= stake; const m = r.chance(0.15) ? r.int(3, 30) : r.chance(0.3) ? 1.5 : 0.1; const back = Math.round(stake * m); l.money += back; return back > stake ? `Jackpot ! J'ai récupéré ${formatMoney(l, back)}.` : `La crypto s'est effondrée. Il me reste ${formatMoney(l, back)}.`; } },
      { label: 'Passer mon tour', apply: () => 'Trop risqué pour moi.' },
    ] },
  { id: 'voiture_panne', minAge: 18, maxAge: 99, weight: 1, when: (l) => l.assets.some((a) => a.kind === 'voiture'), text: () => 'Ma voiture est tombée en panne sur l\'autoroute.', apply: (l) => `La réparation m'a coûté ${lose(l, 600)}.` },
  { id: 'cambriole', minAge: 18, maxAge: 99, weight: 0.5, when: (l) => l.assets.some((a) => a.kind === 'maison'), text: () => 'Ma maison a été cambriolée pendant mes vacances.', apply: (l, r) => { adjust(l, 'happiness', -8); return `J'ai perdu ${lose(l, r.int(500, 5000))}.`; } },
  { id: 'reseau_social', minAge: 13, maxAge: 40, weight: 1, text: () => 'Une de mes vidéos commence à faire le buzz sur les réseaux.',
    choices: [
      { label: 'Poster une suite', apply: (l, r) => { if (r.chance(0.3)) { adjust(l, 'happiness', 10); return `Elle cartonne ! J'ai gagné ${gain(l, r.int(100, 3000))} grâce aux vues.`; } return 'Le soufflé est retombé.'; } },
      { label: 'Supprimer mon compte', apply: (l) => { adjust(l, 'happiness', 2); return 'La paix.'; } },
    ] },
  { id: 'don_sang', minAge: 18, maxAge: 70, weight: 1, text: () => "L'EFS organise une collecte de sang près de chez moi.",
    choices: [
      { label: 'Donner mon sang', apply: (l) => { adjust(l, 'karma', 5); adjust(l, 'happiness', 3); return "J'ai sauvé des vies."; } },
      { label: 'Pas le temps', apply: () => 'Une prochaine fois.' },
    ] },
  { id: 'sdf', minAge: 12, maxAge: 99, weight: 1, text: () => 'Un sans-abri me demande une pièce dans la rue.',
    choices: [
      { label: 'Lui donner de l\'argent', apply: (l) => { lose(l, 10); adjust(l, 'karma', 4); return 'Il m\'a remercié chaleureusement.'; } },
      { label: 'Lui acheter à manger', apply: (l) => { lose(l, 8); adjust(l, 'karma', 5); adjust(l, 'happiness', 3); return 'On a discuté un moment.'; } },
      { label: 'Passer mon chemin', apply: (l) => { adjust(l, 'karma', -1); return ''; } },
    ] },
  // ——— Travail
  { id: 'collegue_lourd', minAge: 16, maxAge: 70, weight: 2, when: (l) => !!l.job, text: () => 'Un collègue s\'attribue le mérite de mon travail en réunion.',
    choices: [
      { label: 'Le recadrer devant tout le monde', apply: (l, r) => { if (r.chance(0.5)) { l.job.performance = Math.min(100, l.job.performance + 8); return 'Le patron m\'a donné raison.'; } l.job.performance -= 5; return 'Ambiance glaciale.'; } },
      { label: 'En parler au patron en privé', apply: (l, r) => { if (r.chance(0.6)) l.job.performance = Math.min(100, l.job.performance + 5); return 'Le patron a pris note.'; } },
      { label: 'Laisser couler', apply: (l) => { adjust(l, 'happiness', -4); return 'Je rumine.'; } },
    ] },
  { id: 'patron_weekend', minAge: 16, maxAge: 70, weight: 2, when: (l) => !!l.job, text: () => 'Mon patron me demande de travailler ce week-end.',
    choices: [
      { label: 'Accepter', apply: (l) => { l.job.performance = Math.min(100, l.job.performance + 6); adjust(l, 'happiness', -3); return 'Le patron est content.'; } },
      { label: 'Refuser', apply: (l) => { l.job.performance -= 4; adjust(l, 'happiness', 2); return 'Mon week-end, c\'est sacré.'; } },
    ] },
  { id: 'prime', minAge: 18, maxAge: 70, weight: 1, when: (l) => l.job && l.job.performance > 70, text: () => 'Grâce à mes résultats, j\'ai reçu une prime !', apply: (l) => `+${formatMoney(l, (l.money += Math.round(l.job.salary * 0.1), Math.round(l.job.salary * 0.1)))}.` },
  { id: 'fete_bureau', minAge: 18, maxAge: 70, weight: 1, when: (l) => !!l.job, text: () => 'C\'est la fête de fin d\'année au boulot.',
    choices: [
      { label: 'Danser sur la table', apply: (l, r) => { adjust(l, 'happiness', 6); if (r.chance(0.3)) { l.job.performance -= 10; return 'La vidéo a circulé dans toute la boîte.'; } return 'Légende du bureau.'; } },
      { label: 'Discuter avec le grand patron', apply: (l, r) => { if (r.chance(0.5)) l.job.performance = Math.min(100, l.job.performance + 6); return 'Il se souviendra de moi.'; } },
      { label: 'Partir tôt', apply: () => 'Dodo.' },
    ] },
  { id: 'offre_concurrent', minAge: 22, maxAge: 60, weight: 0.6, when: (l) => !!l.job, text: () => 'Une entreprise concurrente me propose le même poste avec 20 % de plus.',
    choices: [
      { label: 'Accepter', apply: (l) => { l.job.salary = Math.round(l.job.salary * 1.2); l.job.performance = 50; l.job.years = 0; return 'Nouveau départ, meilleur salaire.'; } },
      { label: 'Négocier avec mon patron', apply: (l, r) => { if (r.chance(0.5)) { l.job.salary = Math.round(l.job.salary * 1.12); return 'Il a aligné une partie de l\'offre.'; } return 'Il a refusé de négocier.'; } },
      { label: 'Refuser', apply: () => 'Je suis fidèle.' },
    ] },
  // ——— Couple et famille
  { id: 'anniversaire_couple', minAge: 16, maxAge: 99, weight: 2, when: (l) => !!partner(l), text: (l) => `C'est notre anniversaire avec ${partner(l).first} et j'ai complètement oublié.`,
    choices: [
      { label: 'Improviser un resto', apply: (l) => { lose(l, 120); partner(l).bond = Math.min(100, partner(l).bond + 4); return 'Sauvé de justesse.'; } },
      { label: 'Avouer', apply: (l) => { partner(l).bond -= 8; return 'Ambiance tendue.'; } },
      { label: 'Faire comme si de rien n\'était', apply: (l, r) => { partner(l).bond -= r.int(5, 20); return 'Ça n\'est pas passé inaperçu.'; } },
    ] },
  { id: 'belle_famille', minAge: 18, maxAge: 99, weight: 1, when: (l) => living(l, 'fiance', 'conjoint').length > 0, text: (l) => `Les parents de ${partner(l).first} viennent dîner.`,
    choices: [
      { label: 'Cuisiner un festin', apply: (l) => { partner(l).bond = Math.min(100, partner(l).bond + 6); return 'Ils ont adoré.'; } },
      { label: 'Commander des pizzas', apply: () => 'Ils ont fait la moue.' },
      { label: 'Parler politique', apply: (l, r) => { partner(l).bond -= 5; return 'Grosse dispute avec le beau-père.'; } },
    ] },
  { id: 'tromperie', minAge: 18, maxAge: 80, weight: 0.6, when: (l) => !!partner(l), text: () => 'Un(e) collègue très séduisant(e) me fait des avances.',
    choices: [
      { label: 'Céder', apply: (l, r) => { adjust(l, 'karma', -8); if (r.chance(0.45)) { partner(l).bond -= 50; return 'Mon/ma partenaire l\'a découvert. Catastrophe.'; } return 'Personne n\'en saura rien… pour l\'instant.'; } },
      { label: 'Repousser', apply: (l) => { adjust(l, 'karma', 3); return 'Je suis fidèle.'; } },
    ] },
  { id: 'enfant_bebe_nuit', minAge: 18, maxAge: 70, weight: 1, when: (l) => living(l, 'enfant').some((k) => k.age <= 2), text: () => 'Le bébé ne fait pas ses nuits.', apply: (l) => { adjust(l, 'health', -3); adjust(l, 'happiness', -3); return 'Je suis épuisé.'; } },
  { id: 'enfant_bulletin', minAge: 25, maxAge: 80, weight: 1, when: (l) => living(l, 'enfant').some((k) => k.age >= 7 && k.age <= 17), text: (l) => `${living(l, 'enfant').find((k) => k.age >= 7 && k.age <= 17).first} rapporte un bulletin catastrophique.`,
    choices: [
      { label: 'Le punir', apply: (l) => { living(l, 'enfant').forEach((k) => (k.bond -= 5)); return 'Privé de console.'; } },
      { label: 'L\'aider à réviser', apply: (l) => { living(l, 'enfant').forEach((k) => (k.bond = Math.min(100, k.bond + 6))); return 'On travaille ensemble le soir.'; } },
      { label: 'Ne rien dire', apply: () => 'Bof.' },
    ] },
  { id: 'enfant_argent', minAge: 35, maxAge: 99, weight: 1, when: (l) => living(l, 'enfant').some((k) => k.age >= 18), text: (l) => `${living(l, 'enfant').find((k) => k.age >= 18).first} me demande de l'aider financièrement.`,
    choices: [
      { label: 'Donner de l\'argent', apply: (l) => { const k = living(l, 'enfant').find((x) => x.age >= 18); k.bond = Math.min(100, k.bond + 10); return `Je lui ai donné ${lose(l, 2000)}.`; } },
      { label: 'Refuser', apply: (l) => { const k = living(l, 'enfant').find((x) => x.age >= 18); k.bond -= 8; return 'Il faut apprendre à se débrouiller.'; } },
    ] },
  { id: 'parent_malade', minAge: 25, maxAge: 80, weight: 0.8, when: (l) => living(l, 'pere', 'mere').some((p) => p.age > 60), text: (l) => `${living(l, 'pere', 'mere').find((p) => p.age > 60).gender === 'F' ? 'Ma mère' : 'Mon père'} est tombé malade et a besoin d'aide.`,
    choices: [
      { label: 'M\'occuper de lui/elle', apply: (l) => { living(l, 'pere', 'mere').forEach((p) => (p.bond = Math.min(100, p.bond + 10))); adjust(l, 'happiness', -3); return 'Ça me prend du temps, mais c\'est important.'; } },
      { label: 'Payer une aide à domicile', apply: (l) => `Ça m'a coûté ${lose(l, 3000)}.` },
      { label: 'Ne rien faire', apply: (l) => { adjust(l, 'karma', -5); living(l, 'pere', 'mere').forEach((p) => (p.bond -= 15)); return ''; } },
    ] },
  // ——— Santé / vie quotidienne
  { id: 'accident_velo', minAge: 6, maxAge: 70, weight: 1, text: () => 'J\'ai eu un accident de vélo.', apply: (l, r) => { adjust(l, 'health', -r.int(5, 20)); return 'Quelques points de suture.'; } },
  { id: 'regime', minAge: 16, maxAge: 80, weight: 1, text: () => 'Je me trouve en moins bonne forme que d\'habitude.',
    choices: [
      { label: 'Manger plus sainement', apply: (l) => { adjust(l, 'health', 5); return 'Je me sens mieux.'; } },
      { label: 'M\'inscrire à la salle', apply: (l) => { adjust(l, 'health', 4); adjust(l, 'looks', 2); lose(l, 300); return 'Abonnement pris.'; } },
      { label: 'Ignorer', apply: (l) => { adjust(l, 'health', -2); return ''; } },
    ] },
  { id: 'insomnie', minAge: 16, maxAge: 99, weight: 1, text: () => 'Je n\'arrive plus à dormir.',
    choices: [
      { label: 'Voir un médecin', apply: (l) => { lose(l, 25); adjust(l, 'health', 3); return 'Il m\'a donné de bons conseils.'; } },
      { label: 'Méditer avant de dormir', apply: (l) => { adjust(l, 'happiness', 3); return 'Ça aide.'; } },
      { label: 'Regarder des séries jusqu\'à 4 h', apply: (l) => { adjust(l, 'health', -3); return 'Erreur.'; } },
    ] },
  { id: 'intoxication', minAge: 10, maxAge: 99, weight: 1, text: (l, r) => `J'ai mangé ${pick(r, ['des huîtres douteuses', 'un kebab suspect', 'des sushis tièdes', 'un reste oublié du frigo'])}.`, apply: (l, r) => { adjust(l, 'health', -r.int(3, 10)); return 'Intoxication alimentaire.'; } },
  { id: 'loto_ticket', minAge: 18, maxAge: 99, weight: 0.5, text: () => 'Un ticket à gratter offert par un ami !', apply: (l, r) => (r.chance(0.2) ? `J'ai gagné ${gain(l, r.int(10, 1000))} !` : 'Perdu.') },
  { id: 'chien_errant', minAge: 8, maxAge: 99, weight: 0.6, text: () => 'Un chien abandonné me suit jusque chez moi.',
    choices: [
      { label: "L'adopter", apply: (l, r) => { l.relations.push({ id: `pet${l.age}${r.int(0, 99999)}`, type: 'animal', species: 'chien', speciesName: 'chien', emoji: '🐕', first: pick(r, ['Chance', 'Pépite', 'Vagabond', 'Lucky']), gender: r.chance(0.5) ? 'M' : 'F', age: r.int(1, 6), bond: 80, alive: true, lifespan: 14, money: 0 }); adjust(l, 'happiness', 8); return 'Nouveau meilleur ami 🐕'; } },
      { label: 'L\'amener à la SPA', apply: (l) => { adjust(l, 'karma', 2); return 'Il trouvera une famille.'; } },
    ] },
  { id: 'voyage_gagne', minAge: 18, maxAge: 99, weight: 0.3, text: () => "J'ai gagné un voyage tout compris à un jeu-concours !", apply: (l) => { adjust(l, 'happiness', 12); return 'Une semaine au soleil ☀️'; } },
  { id: 'impots_redressement', minAge: 25, maxAge: 99, weight: 0.4, when: (l) => !!l.job, text: () => "Le fisc m'a envoyé un redressement fiscal.", apply: (l, r) => `Je dois payer ${lose(l, r.int(300, 4000))}.` },
  { id: 'amende', minAge: 18, maxAge: 99, weight: 1, when: (l) => l.flags.license, text: () => 'Flashé par un radar.', apply: (l) => `Amende de ${lose(l, 135)}.` },
  { id: 'ami_mariage', minAge: 22, maxAge: 60, weight: 1, text: () => 'Un ami se marie et me demande d\'être témoin.',
    choices: [
      { label: 'Accepter avec joie', apply: (l) => { adjust(l, 'happiness', 6); lose(l, 400); return 'Discours mémorable.'; } },
      { label: 'Faire un discours gênant', apply: (l) => { adjust(l, 'happiness', 4); return 'Tout le monde en parle encore.'; } },
      { label: 'Refuser', apply: () => 'Il est déçu.' },
    ] },
  { id: 'loterie_rue', minAge: 18, maxAge: 99, weight: 0.5, text: () => 'Un inconnu propose un jeu de bonneteau dans la rue.',
    choices: [
      { label: 'Jouer', apply: (l, r) => (r.chance(0.2) ? `Gagné ${gain(l, 50)} !` : `Arnaqué : -${lose(l, 50)}.`) },
      { label: 'Passer', apply: () => 'Je connais l\'arnaque.' },
    ] },
  // ——— Âge mûr / vieillesse
  { id: 'crise_quarantaine', minAge: 38, maxAge: 52, weight: 1, once: true, text: () => 'Crise de la quarantaine : j\'ai envie de tout changer.',
    choices: [
      { label: 'Acheter une voiture de sport', apply: (l) => { if (l.money < local(l, 60000)) return "Pas les moyens… j'achète des lunettes de soleil."; lose(l, 60000); adjust(l, 'happiness', 10); return 'Vroum.'; } },
      { label: 'Faire un tour du monde', apply: (l) => { lose(l, 8000); adjust(l, 'happiness', 15); return 'Trois mois de voyage inoubliables.'; } },
      { label: 'Me mettre au marathon', apply: (l) => { adjust(l, 'health', 8); return 'Premier marathon bouclé !'; } },
      { label: 'Rien changer', apply: () => 'La sagesse.' },
    ] },
  { id: 'petits_enfants', minAge: 45, maxAge: 99, weight: 1, when: (l) => living(l, 'enfant').some((k) => k.age >= 22), text: (l) => `${living(l, 'enfant').find((k) => k.age >= 22).first} m'annonce que je vais être grand-${l.person.gender === 'F' ? 'mère' : 'père'} !`, apply: (l) => { adjust(l, 'happiness', 12); l.flags.grandchildren = (l.flags.grandchildren ?? 0) + 1; return '👶'; } },
  { id: 'chute_age', minAge: 70, maxAge: 120, weight: 2, text: () => 'J\'ai fait une mauvaise chute dans la salle de bain.', apply: (l, r) => { adjust(l, 'health', -r.int(5, 15)); return ''; } },
  { id: 'memoire', minAge: 65, maxAge: 120, weight: 1, text: () => "Je n'arrive plus à me souvenir où j'ai mis mes lunettes.",
    choices: [
      { label: 'Faire des mots croisés', apply: (l) => { adjust(l, 'smarts', 3); return 'Mon cerveau me remercie.'; } },
      { label: 'Accuser le chat', apply: () => 'Le chat nie tout.' },
    ] },
  { id: 'maison_retraite', minAge: 78, maxAge: 120, weight: 1, once: true, text: () => 'Ma famille me propose d\'aller en maison de retraite.',
    choices: [
      { label: 'Accepter', apply: (l) => { adjust(l, 'health', 5); return 'On s\'occupe bien de moi.'; } },
      { label: 'Refuser catégoriquement', apply: (l) => { adjust(l, 'happiness', 4); return 'Je reste chez moi !'; } },
    ] },
  { id: 'centenaire', minAge: 100, maxAge: 100, weight: 5, once: true, text: () => "J'ai 100 ans ! Le maire est venu me féliciter. 🎂", apply: (l) => { adjust(l, 'happiness', 20); return ''; } },
  // ——— Prison
  { id: 'prison_gang', minAge: 14, maxAge: 120, weight: 2, prison: true, text: () => 'Un gang de la prison veut que je les rejoigne.',
    choices: [
      { label: 'Rejoindre le gang', apply: (l) => { adjust(l, 'karma', -5); l.flags.gang = true; adjust(l, 'health', 2); return 'On me respecte maintenant.'; } },
      { label: 'Refuser', apply: (l, r) => { if (r.chance(0.4)) { adjust(l, 'health', -15); return 'Ils me l\'ont fait payer.'; } return 'Ils m\'ont laissé tranquille.'; } },
    ] },
  { id: 'prison_codetenu', minAge: 14, maxAge: 120, weight: 2, prison: true, text: () => 'Mon codétenu ronfle comme un tracteur.',
    choices: [
      { label: 'Lui parler', apply: () => 'Il a promis de faire attention.' },
      { label: 'Lui jeter mon oreiller', apply: (l, r) => (r.chance(0.5) ? 'Il s\'est arrêté.' : (adjust(l, 'health', -6), 'Bagarre en cellule.')) },
      { label: 'Supporter', apply: (l) => { adjust(l, 'happiness', -3); return ''; } },
    ] },
  { id: 'prison_cours', minAge: 14, maxAge: 120, weight: 1, prison: true, text: () => 'La prison propose des cours par correspondance.',
    choices: [
      { label: 'Suivre les cours', apply: (l) => { adjust(l, 'smarts', 5); return 'J\'apprends beaucoup.'; } },
      { label: 'Non merci', apply: () => '' },
    ] },
  { id: 'prison_visite', minAge: 14, maxAge: 120, weight: 1, prison: true, when: (l) => living(l, 'pere', 'mere', 'conjoint', 'partenaire').length > 0, text: (l) => `${living(l, 'pere', 'mere', 'conjoint', 'partenaire')[0].first} est venu me rendre visite au parloir.`, apply: (l) => { adjust(l, 'happiness', 8); return 'Ça m\'a fait du bien.'; } },
];
