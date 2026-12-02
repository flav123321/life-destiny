import { MAJORS, GRADUATE, UNIVERSITY_FEE, majorName, graduateOf } from '../data/education.js';
import { addLog, adjust, clamp, local, formatMoney, living } from '../state.js';
import { spend } from './money.js';

const STAGE_INTO = { primaire: "à l'école primaire", college: 'au collège', lycee: 'au lycée' };
const STAGE_NAMES = { primaire: "l'école primaire", college: 'le collège', lycee: 'le lycée', universite: "l'université", superieur: 'les études supérieures' };
export const stageName = (s) => STAGE_NAMES[s] ?? 'aucune école';
export const inSchool = (life) => life.education.stage !== 'aucune';
const hasLicence = (life) => life.education.degrees.some((d) => d.startsWith('licence:'));

function payFees(life, eur) {
  const fee = local(life, eur);
  if (spend(life, fee)) return `J'ai payé ${formatMoney(life, fee)} de frais de scolarité.`;
  const parent = living(life, 'pere', 'mere').find((p) => p.money >= fee && p.bond >= 40);
  if (parent && life.age < 26) {
    parent.money -= fee;
    return `${parent.gender === 'F' ? 'Ma mère' : 'Mon père'} a payé mes frais de scolarité.`;
  }
  life.loans.push({ id: `etu${life.age}${life.loans.length}`, amount: Math.round(fee * 1.1), yearsLeft: 10, yearly: Math.ceil((fee * 1.1) / 10) });
  return `J'ai pris un prêt étudiant de ${formatMoney(life, fee)}.`;
}

export function educationYearly(life, rng) {
  const e = life.education;
  // Notes : tirées vers l'intelligence
  if (inSchool(life)) {
    e.grades = clamp(e.grades + (life.stats.smarts - e.grades) * 0.2 + rng.int(-6, 6));
  }
  const auto = { 6: ['aucune', 'primaire'], 11: ['primaire', 'college'], 15: ['college', 'lycee'] };
  if (auto[life.age] && (e.stage === auto[life.age][0] || (life.age === 6 && e.stage === 'aucune'))) {
    if (life.age === 6 || e.stage === auto[life.age][0]) {
      e.stage = auto[life.age][1];
      addLog(life, `Je suis entré${life.person.gender === 'F' ? 'e' : ''} ${STAGE_INTO[e.stage]}.`);
    }
  }
  if (life.age === 18 && e.stage === 'lycee') {
    e.stage = 'aucune';
    if (e.grades >= 50 || rng.chance(e.grades / 100)) {
      e.degrees.push('bac');
      addLog(life, `J'ai eu mon bac${e.grades >= 80 ? ' avec mention très bien' : e.grades >= 65 ? ' avec mention' : ''} !`);
      adjust(life, 'happiness', 10);
    } else {
      addLog(life, "J'ai raté mon bac.");
      adjust(life, 'happiness', -12);
    }
  }
  if (e.enrolled) {
    if (e.grades < 15 && rng.chance(0.6)) {
      addLog(life, `J'ai été renvoyé${life.person.gender === 'F' ? 'e' : ''} de la fac à cause de mes notes.`);
      e.enrolled = null; e.stage = 'aucune';
      adjust(life, 'happiness', -15);
      return;
    }
    e.enrolled.yearsLeft -= 1;
    if (e.enrolled.yearsLeft <= 0) {
      const d = e.enrolled.program === 'licence' ? `licence:${e.enrolled.major}` : e.enrolled.program;
      e.degrees.push(d);
      const label = e.enrolled.program === 'licence' ? `ma licence de ${majorName(e.enrolled.major)}` : `mon diplôme (${graduateOf(e.enrolled.program).name})`;
      addLog(life, `J'ai obtenu ${label} ! 🎓`);
      adjust(life, 'happiness', 12);
      e.enrolled = null; e.stage = 'aucune';
    } else {
      const fee = e.enrolled.program === 'licence' ? UNIVERSITY_FEE : graduateOf(e.enrolled.program).fee;
      addLog(life, payFees(life, fee));
    }
  }
}

export function studyHarder(life, rng) {
  if (!inSchool(life)) return "Je ne suis pas à l'école.";
  life.education.grades = clamp(life.education.grades + rng.int(3, 10));
  adjust(life, 'smarts', rng.int(0, 3));
  adjust(life, 'happiness', -rng.int(0, 3));
  return rng.pick(["J'ai travaillé dur et mes notes s'améliorent.", "J'ai révisé tous les soirs.", "J'ai passé mes week-ends à la bibliothèque."]);
}

export function skipSchool(life, rng) {
  if (!inSchool(life)) return "Je ne suis pas à l'école.";
  life.education.grades = clamp(life.education.grades - rng.int(3, 10));
  adjust(life, 'happiness', rng.int(2, 6));
  if (rng.chance(0.3) && life.age < 18) {
    adjust(life, 'happiness', -8);
    return "J'ai séché les cours mais mes parents l'ont appris. Je suis puni.";
  }
  return "J'ai séché les cours pour traîner avec des potes.";
}

export function dropOut(life) {
  if (!inSchool(life)) return "Je ne suis pas à l'école.";
  if (life.age < 16) return "Je suis trop jeune pour arrêter l'école (16 ans minimum).";
  const name = stageName(life.education.stage);
  life.education.stage = 'aucune';
  life.education.enrolled = null;
  return `J'ai abandonné ${name}.`;
}

export function enrollUniversity(life, rng, majorId) {
  const e = life.education;
  if (!MAJORS.some((m) => m.id === majorId)) return 'Filière inconnue.';
  if (!e.degrees.includes('bac')) return "Il me faut le bac pour aller à l'université.";
  if (life.age < 17) return "Je suis trop jeune pour l'université.";
  if (e.enrolled) return 'Je suis déjà inscrit quelque part.';
  if (life.job) return "Je dois quitter mon travail avant de m'inscrire.";
  e.stage = 'universite';
  e.enrolled = { program: 'licence', major: majorId, yearsLeft: 3 };
  if (e.grades < 40) e.grades = 40;
  return `Je me suis inscrit${life.person.gender === 'F' ? 'e' : ''} en licence de ${majorName(majorId)}. ${payFees(life, UNIVERSITY_FEE)}`;
}

export function enrollGraduate(life, rng, programId) {
  const e = life.education;
  const g = graduateOf(programId);
  if (!g) return 'Programme inconnu.';
  if (!hasLicence(life)) return 'Il me faut une licence pour ces études.';
  if (e.enrolled) return 'Je suis déjà inscrit quelque part.';
  if (life.job) return "Je dois quitter mon travail avant de m'inscrire.";
  const majors = e.degrees.filter((d) => d.startsWith('licence:')).map((d) => d.slice(8));
  if (g.requires.length && !majors.some((m) => g.requires.includes(m))) return `${g.name} n'accepte pas ma licence.`;
  if (e.grades < g.minGrades && !rng.chance(0.15)) return `Ma candidature en ${g.name} a été refusée.`;
  e.stage = 'superieur';
  e.enrolled = { program: programId, major: null, yearsLeft: g.years };
  return `J'ai été accepté${life.person.gender === 'F' ? 'e' : ''} en ${g.name} ! ${payFees(life, g.fee)}`;
}

export { MAJORS, GRADUATE };
