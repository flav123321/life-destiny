// Point d'entrée du moteur : enregistre les étapes annuelles dans l'ordre.
import { registerYearly, ageUp } from './age.js';
import { healthYearly, relativesYearly } from './health.js';
import { moneyYearly } from './money.js';
import { educationYearly } from './education.js';
import { careerYearly } from './career.js';
import { relationsYearly } from './relations.js';
import { assetsYearly } from './activities.js';
import { prisonYearly } from './crime.js';
import { eventsYearly } from './events.js';

registerYearly(relativesYearly);
registerYearly(relationsYearly);
registerYearly(healthYearly);
registerYearly(prisonYearly);
registerYearly(educationYearly);
registerYearly(careerYearly);
registerYearly(assetsYearly);
registerYearly(moneyYearly);
registerYearly(eventsYearly);

export { ageUp };
