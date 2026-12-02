export const MAJORS = [
  { id: 'informatique', name: 'Informatique' },
  { id: 'commerce', name: 'Commerce' },
  { id: 'economie', name: 'Économie' },
  { id: 'droit', name: 'Droit' },
  { id: 'sciences', name: 'Biologie / Sciences' },
  { id: 'ingenierie', name: 'Ingénierie' },
  { id: 'mathematiques', name: 'Mathématiques' },
  { id: 'psychologie', name: 'Psychologie' },
  { id: 'lettres', name: 'Lettres' },
  { id: 'langues', name: 'Langues étrangères' },
  { id: 'histoire', name: 'Histoire' },
  { id: 'arts', name: 'Arts plastiques' },
  { id: 'musique', name: 'Musique' },
  { id: 'cinema', name: 'Cinéma' },
  { id: 'journalisme', name: 'Journalisme' },
  { id: 'staps', name: 'STAPS (sport)' },
  { id: 'architecture', name: 'Architecture' },
  { id: 'infirmier', name: 'Soins infirmiers' },
  { id: 'education', name: 'Sciences de l\'éducation' },
  { id: 'agronomie', name: 'Agronomie' },
];

// Études supérieures après une licence. requires: filières de licence acceptées (vide = toutes).
export const GRADUATE = [
  { id: 'medecine', name: 'École de médecine', years: 4, fee: 6000, minGrades: 70, requires: ['sciences', 'infirmier', 'psychologie'] },
  { id: 'pharmacie', name: 'Pharmacie', years: 3, fee: 4000, minGrades: 60, requires: ['sciences'] },
  { id: 'avocat', name: 'École d\'avocats', years: 2, fee: 5000, minGrades: 60, requires: ['droit'] },
  { id: 'master', name: 'Master', years: 2, fee: 2500, minGrades: 50, requires: [] },
  { id: 'mba', name: 'MBA', years: 2, fee: 30000, minGrades: 60, requires: ['commerce', 'economie', 'ingenierie', 'informatique', 'mathematiques'] },
  { id: 'doctorat', name: 'Doctorat', years: 3, fee: 1000, minGrades: 75, requires: [] },
  { id: 'veterinaire', name: 'École vétérinaire', years: 4, fee: 5000, minGrades: 70, requires: ['sciences', 'agronomie'] },
  { id: 'dentaire', name: 'Chirurgie dentaire', years: 3, fee: 6000, minGrades: 65, requires: ['sciences'] },
];

export const UNIVERSITY_FEE = 1500;
export const majorName = (id) => MAJORS.find((m) => m.id === id)?.name ?? id;
export const graduateOf = (id) => GRADUATE.find((g) => g.id === id);

export function degreeName(d) {
  if (d === 'bac') return 'Baccalauréat';
  if (d.startsWith('licence:')) return `Licence de ${majorName(d.slice(8))}`;
  return graduateOf(d)?.name.replace('École de ', 'Diplôme de ').replace("École d'", "Diplôme d'") ?? d;
}
