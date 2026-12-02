// Rubans de fin de vie : le premier dont la condition est vraie l'emporte.
export const RIBBONS = [
  { id: 'meurtrier', name: 'Meurtrier', emoji: '🔪', desc: 'A ôté la vie.', test: (l) => (l.flags.murders ?? 0) >= 1 },
  { id: 'riche', name: 'Riche', emoji: '💰', desc: 'Est mort sur une montagne d\'argent.', test: (l, s) => s.netWorthEur >= 10_000_000 },
  { id: 'criminel', name: 'Criminel', emoji: '🦹', desc: 'Casier judiciaire bien rempli.', test: (l) => l.record.length >= 3 },
  { id: 'genie', name: 'Génie', emoji: '🧠', desc: 'Un esprit brillant.', test: (l) => l.stats.smarts >= 90 && l.education.degrees.length >= 3 },
  { id: 'erudit', name: 'Érudit', emoji: '🎓', desc: 'Toujours plus de diplômes.', test: (l) => l.education.degrees.length >= 4 },
  { id: 'carriere', name: 'Carriériste', emoji: '💼', desc: 'A gravi tous les échelons.', test: (l) => (l.flags.maxLevel ?? 0) >= 3 },
  { id: 'famille', name: 'Famille nombreuse', emoji: '👨‍👩‍👧‍👦', desc: 'Entouré de ses enfants.', test: (l) => l.relations.filter((r) => r.type === 'enfant').length >= 4 },
  { id: 'centenaire', name: 'Centenaire', emoji: '🎂', desc: 'A vécu plus de cent ans.', test: (l) => l.age >= 100 },
  { id: 'beau', name: 'Canon', emoji: '😍', desc: 'Beauté légendaire.', test: (l) => l.stats.looks >= 95 },
  { id: 'heureux', name: 'Heureux', emoji: '😊', desc: 'Une vie pleine de joie.', test: (l) => l.stats.happiness >= 85 },
  { id: 'saint', name: 'Saint', emoji: '😇', desc: 'Un cœur en or.', test: (l) => l.karma >= 90 },
  { id: 'jeune', name: 'Mort jeune', emoji: '🥀', desc: 'Parti trop tôt.', test: (l) => l.age < 30 },
  { id: 'faineant', name: 'Fainéant', emoji: '🛋️', desc: "N'a jamais vraiment travaillé.", test: (l) => !l.flags.everEmployed && l.age >= 30 },
  { id: 'triste', name: 'Malheureux', emoji: '😢', desc: 'Une vie difficile.', test: (l) => l.stats.happiness <= 20 },
  { id: 'modeste', name: 'Ordinaire', emoji: '🙂', desc: 'Une vie simple et honnête.', test: () => true },
];
