// Prix en euros (ajustés au pays). upkeep = entretien annuel en % de la valeur.
export const ASSETS = [
  { id: 'scooter', kind: 'voiture', name: 'Scooter 50cc', emoji: '🛵', price: 1800, upkeep: 0.05, minAge: 14 },
  { id: 'citadine_occ', kind: 'voiture', name: "Citadine d'occasion", emoji: '🚗', price: 5000, upkeep: 0.06 },
  { id: 'clio', kind: 'voiture', name: 'Petite citadine neuve', emoji: '🚗', price: 18000, upkeep: 0.04 },
  { id: 'berline', kind: 'voiture', name: 'Berline familiale', emoji: '🚙', price: 32000, upkeep: 0.04 },
  { id: 'suv', kind: 'voiture', name: 'SUV premium', emoji: '🚙', price: 60000, upkeep: 0.04 },
  { id: 'moto', kind: 'voiture', name: 'Moto sportive', emoji: '🏍️', price: 14000, upkeep: 0.05 },
  { id: 'sportive', kind: 'voiture', name: 'Voiture de sport', emoji: '🏎️', price: 120000, upkeep: 0.05 },
  { id: 'supercar', kind: 'voiture', name: 'Supercar italienne', emoji: '🏎️', price: 320000, upkeep: 0.05 },
  { id: 'studio', kind: 'maison', name: 'Studio en ville', emoji: '🏢', price: 120000, upkeep: 0.01 },
  { id: 't3', kind: 'maison', name: 'Appartement 3 pièces', emoji: '🏢', price: 230000, upkeep: 0.01 },
  { id: 'maison_ville', kind: 'maison', name: 'Maison de ville', emoji: '🏠', price: 320000, upkeep: 0.012 },
  { id: 'maison_campagne', kind: 'maison', name: 'Maison à la campagne', emoji: '🏡', price: 210000, upkeep: 0.012 },
  { id: 'loft', kind: 'maison', name: 'Loft de luxe', emoji: '🌆', price: 900000, upkeep: 0.01 },
  { id: 'villa', kind: 'maison', name: 'Villa avec piscine', emoji: '🏖️', price: 1500000, upkeep: 0.012 },
  { id: 'chateau', kind: 'maison', name: 'Château', emoji: '🏰', price: 4500000, upkeep: 0.015 },
  { id: 'yacht', kind: 'voiture', name: 'Yacht', emoji: '🛥️', price: 2500000, upkeep: 0.06 },
  { id: 'jet', kind: 'voiture', name: 'Jet privé', emoji: '🛩️', price: 9000000, upkeep: 0.07 },
];

export const DESTINATIONS = [
  { id: 'camping', name: 'un camping en Bretagne', price: 300 },
  { id: 'cote', name: "la Côte d'Azur", price: 1200 },
  { id: 'espagne', name: "Barcelone", price: 900 },
  { id: 'italie', name: "Rome", price: 1100 },
  { id: 'islande', name: "l'Islande", price: 2500 },
  { id: 'lofoten', name: 'les îles Lofoten', price: 2800 },
  { id: 'new-york', name: 'New York', price: 3000 },
  { id: 'japon', name: 'Tokyo', price: 3500 },
  { id: 'bali', name: 'Bali', price: 3200 },
  { id: 'maldives', name: 'les Maldives', price: 8000 },
];

export const assetOf = (id) => ASSETS.find((a) => a.id === id);
