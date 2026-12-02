// Maladies : minAge, chance annuelle de base, dégâts santé/an, chance de guérison chez le médecin, mortelle ?
export const ILLNESSES = [
  { id: 'grippe', name: 'la grippe', minAge: 0, chance: 0.05, damage: 8, cure: 0.9 },
  { id: 'angine', name: 'une angine', minAge: 0, chance: 0.04, damage: 6, cure: 0.95 },
  { id: 'varicelle', name: 'la varicelle', minAge: 0, maxAge: 12, chance: 0.05, damage: 5, cure: 0.95 },
  { id: 'acne', name: "de l'acné", minAge: 12, maxAge: 22, chance: 0.08, damage: 0, looks: -8, cure: 0.7 },
  { id: 'migraine', name: 'des migraines', minAge: 10, chance: 0.03, damage: 4, cure: 0.6 },
  { id: 'asthme', name: "de l'asthme", minAge: 0, chance: 0.015, damage: 5, cure: 0.4 },
  { id: 'depression', name: 'une dépression', minAge: 14, chance: 0.02, damage: 3, happiness: -15, cure: 0.5 },
  { id: 'hernie', name: 'une hernie discale', minAge: 25, chance: 0.015, damage: 6, cure: 0.7 },
  { id: 'diabete', name: 'du diabète', minAge: 30, chance: 0.01, damage: 6, cure: 0.2 },
  { id: 'hypertension', name: "de l'hypertension", minAge: 35, chance: 0.02, damage: 5, cure: 0.5 },
  { id: 'arthrose', name: "de l'arthrose", minAge: 50, chance: 0.03, damage: 4, cure: 0.3 },
  { id: 'cancer', name: 'un cancer', minAge: 30, chance: 0.005, damage: 12, cure: 0.35, deadly: true },
  { id: 'avc', name: 'un AVC', minAge: 50, chance: 0.005, damage: 14, cure: 0.5, deadly: true },
  { id: 'alzheimer', name: "la maladie d'Alzheimer", minAge: 65, chance: 0.008, damage: 6, smarts: -15, cure: 0.05, deadly: true },
];

export const illnessOf = (id) => ILLNESSES.find((i) => i.id === id);
