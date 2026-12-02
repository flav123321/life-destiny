// loot en euros [min, max] ; arrest = probabilité d'arrestation ; sentence en années [min, max].
export const CRIMES = [
  { id: 'vol_etalage', name: "Vol à l'étalage", emoji: '🛍️', minAge: 8, loot: [5, 120], arrest: 0.25, sentence: [0, 1], karma: -3 },
  { id: 'pickpocket', name: 'Pickpocket', emoji: '👛', minAge: 12, loot: [10, 400], arrest: 0.3, sentence: [0, 2], karma: -5 },
  { id: 'vol_voiture', name: 'Vol de voiture', emoji: '🚘', minAge: 14, loot: [1500, 12000], arrest: 0.35, sentence: [1, 4], karma: -8 },
  { id: 'cambriolage', name: 'Cambriolage', emoji: '🏚️', minAge: 14, loot: [200, 15000], arrest: 0.3, sentence: [1, 5], karma: -10 },
  { id: 'trafic', name: 'Trafic illégal', emoji: '📦', minAge: 16, loot: [2000, 40000], arrest: 0.3, sentence: [2, 8], karma: -12 },
  { id: 'escroquerie', name: 'Escroquerie', emoji: '🧾', minAge: 18, loot: [1000, 80000], arrest: 0.25, sentence: [1, 6], karma: -10 },
  { id: 'braquage', name: 'Braquage de banque', emoji: '🏦', minAge: 18, loot: [10000, 500000], arrest: 0.55, sentence: [8, 20], karma: -20 },
  { id: 'meurtre', name: 'Meurtre', emoji: '🔪', minAge: 14, loot: [0, 0], arrest: 0.6, sentence: [20, 40], karma: -50, target: true },
];

export const crimeOf = (id) => CRIMES.find((c) => c.id === id);
