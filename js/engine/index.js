// Point d'entrée du moteur : enregistre les étapes annuelles dans l'ordre.
import { registerYearly, ageUp } from './age.js';
import { healthYearly, relativesYearly } from './health.js';
import { moneyYearly } from './money.js';
import { educationYearly } from './education.js';

registerYearly(relativesYearly);
registerYearly(healthYearly);
registerYearly(educationYearly);
registerYearly(moneyYearly);

export { ageUp };
