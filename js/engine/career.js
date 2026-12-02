import { JOBS, jobOf } from '../data/jobs.js';
import { countryOf } from '../data/countries.js';
import { addLog, adjust, clamp, local, formatMoney } from '../state.js';

/** Raison pour laquelle le perso ne remplit pas les conditions, ou null. */
export function missingRequirement(life, job) {
  const r = job.requires;
  const d = life.education.degrees;
  if (life.age < (r.minAge ?? 18)) return `Il faut avoir au moins ${r.minAge ?? 18} ans.`;
  if (r.degree === 'bac' && !d.includes('bac')) return 'Il faut le bac.';
  if (r.degree === 'licence') {
    const lic = d.filter((x) => x.startsWith('licence:')).map((x) => x.slice(8));
    if (!lic.length) return 'Il faut un diplôme universitaire (licence).';
    if (r.majors && !lic.some((m) => r.majors.includes(m))) return "Ma licence n'est pas dans la bonne filière.";
  } else if (r.degree && r.degree !== 'bac' && !d.includes(r.degree)) return 'Il me manque le diplôme requis (études supérieures).';
  if (r.license && !life.flags.license) return 'Il faut le permis de conduire.';
  if (life.education.enrolled && !job.partTime) return 'Je suis encore étudiant : seulement des jobs à temps partiel.';
  if (life.prison) return 'Impossible depuis la prison.';
  return null;
}

export function listJobs(life, rng) {
  const pool = JOBS.filter((j) => life.age >= (j.requires.minAge ?? 18) && (!life.education.enrolled || j.partTime));
  const shuffled = [...pool].sort(() => rng.next() - 0.5);
  return shuffled.slice(0, Math.min(12, shuffled.length)).map((j) => ({ ...j, localSalary: local(life, j.salary), missing: missingRequirement(life, j) }));
}

export function applyJob(life, rng, jobId) {
  const job = jobOf(jobId);
  if (!job) return 'Offre inconnue.';
  if (life.job?.id === jobId) return "J'occupe déjà ce poste.";
  const miss = missingRequirement(life, job);
  if (miss) return `Candidature refusée : ${miss}`;
  const r = job.requires;
  if ((r.smarts && life.stats.smarts < r.smarts) || (r.looks && life.stats.looks < r.looks) || (r.health && life.stats.health < r.health)) {
    return `L'entretien pour le poste de ${job.title} s'est mal passé. Ils ont choisi quelqu'un d'autre.`;
  }
  const chance = 0.35 + life.stats.smarts / 250 + life.stats.looks / 500 + life.education.degrees.length * 0.03;
  if (!rng.chance(chance)) return `Je n'ai pas été retenu${life.person.gender === 'F' ? 'e' : ''} pour le poste de ${job.title}.`;
  const old = life.job;
  life.job = { id: job.id, title: job.levels[0], salary: local(life, job.salary), performance: 50, years: 0, level: 0, partTime: !!job.partTime };
  life.retired = false;
  life.flags.everEmployed = true;
  adjust(life, 'happiness', 8);
  return `${old ? `J'ai quitté mon poste de ${old.title}. ` : ''}J'ai été embauché${life.person.gender === 'F' ? 'e' : ''} comme ${life.job.title} pour ${formatMoney(life, life.job.salary)} par an !`;
}

export function workHarder(life, rng) {
  if (!life.job) return "Je n'ai pas de travail.";
  life.job.performance = clamp(life.job.performance + rng.int(5, 12));
  adjust(life, 'happiness', -rng.int(0, 3));
  adjust(life, 'health', -rng.int(0, 1));
  return rng.pick(["J'ai fait des heures sup' toute l'année.", "J'ai mis les bouchées doubles au travail.", 'Mon patron a remarqué mes efforts.']);
}

export function askPromotion(life, rng) {
  const j = life.job;
  if (!j) return "Je n'ai pas de travail.";
  const job = jobOf(j.id);
  if (j.level >= job.levels.length - 1) {
    return askRaise(life, rng);
  }
  if (j.performance >= 70 && j.years >= 1 && rng.chance(0.35 + (j.performance - 70) / 60)) {
    j.level += 1;
    j.title = job.levels[j.level];
    j.salary = Math.round(j.salary * 1.3);
    j.years = 0;
    life.flags.maxLevel = Math.max(life.flags.maxLevel ?? 0, j.level);
    adjust(life, 'happiness', 10);
    return `J'ai été promu${life.person.gender === 'F' ? 'e' : ''} ${j.title} ! Nouveau salaire : ${formatMoney(life, j.salary)}.`;
  }
  j.performance = clamp(j.performance - 3);
  return 'Mon patron a refusé ma promotion.';
}

export function askRaise(life, rng) {
  const j = life.job;
  if (!j) return "Je n'ai pas de travail.";
  if (j.performance >= 60 && rng.chance(0.4)) {
    const pct = rng.int(3, 12);
    j.salary = Math.round(j.salary * (1 + pct / 100));
    return `J'ai obtenu une augmentation de ${pct} % !`;
  }
  if (rng.chance(0.08)) {
    life.job = null;
    return "J'ai demandé une augmentation… et j'ai été viré.";
  }
  j.performance = clamp(j.performance - 3);
  return "Ma demande d'augmentation a été refusée.";
}

export function quitJob(life) {
  if (!life.job) return "Je n'ai pas de travail.";
  const t = life.job.title;
  life.job = null;
  return `J'ai démissionné de mon poste de ${t}.`;
}

export function retire(life) {
  if (!life.job) return "Je n'ai pas de travail.";
  if (life.age < 60) return 'Je dois avoir au moins 60 ans pour prendre ma retraite.';
  life.pension = Math.round(life.job.salary * 0.5);
  life.retired = true;
  const t = life.job.title;
  life.job = null;
  return `J'ai pris ma retraite après une carrière de ${t}. Pension : ${formatMoney(life, life.pension)} par an.`;
}

export function careerYearly(life, rng) {
  const tax = countryOf(life.person.country).tax;
  const j = life.job;
  if (j) {
    if (j.performance < 15 && rng.chance(0.85)) {
      addLog(life, `J'ai été licencié${life.person.gender === 'F' ? 'e' : ''} de mon poste de ${j.title}.`);
      life.job = null;
      adjust(life, 'happiness', -15);
    } else {
      j.years += 1;
      life.money += Math.round(j.salary * (1 - tax));
      j.performance = clamp(j.performance + rng.int(-8, 6) + (life.stats.smarts - 50) / 25);
      if (rng.chance(0.15)) j.salary = Math.round(j.salary * 1.02);
      if (rng.chance(0.03) && j.performance < 50) {
        addLog(life, `Mon entreprise a fait des licenciements économiques. J'ai perdu mon poste de ${j.title}.`);
        life.job = null;
        adjust(life, 'happiness', -12);
      }
    }
  }
  if (life.retired && life.pension) life.money += Math.round(life.pension * (1 - tax / 2));
  if (!life.job && life.age >= 18 && !life.education.enrolled && !life.retired && life.age < 60 && rng.chance(0.1)) {
    adjust(life, 'happiness', -3);
  }
}
