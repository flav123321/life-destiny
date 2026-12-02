// Métiers. salary = salaire brut annuel de départ en euros (ajusté par pays).
// requires.degree : 'bac' | 'licence' (n'importe laquelle) | id d'études supérieures ; requires.majors : filières de licence acceptées.
const J = (id, title, salary, requires = {}, levels = [], extra = {}) => ({ id, title, salary, requires, levels: levels.length ? levels : [title], ...extra });

export const JOBS = [
  // Jobs étudiants / temps partiel (14+ ans, compatibles avec les études)
  J('babysitter', 'Baby-sitter', 3000, { minAge: 14 }, [], { partTime: true }),
  J('livreur_journaux', 'Livreur de journaux', 2500, { minAge: 14 }, [], { partTime: true }),
  J('equipier_fastfood', 'Équipier fast-food', 7000, { minAge: 16 }, [], { partTime: true }),
  J('vendeur_pt', 'Vendeur à temps partiel', 8000, { minAge: 16 }, [], { partTime: true }),
  J('maitre_nageur', 'Maître-nageur', 9000, { minAge: 17, health: 60 }, [], { partTime: true }),
  J('serveur_pt', 'Serveur à temps partiel', 8500, { minAge: 16 }, [], { partTime: true }),
  J('livreur_velo', 'Livreur à vélo', 9000, { minAge: 18 }, [], { partTime: true }),
  // Sans diplôme
  J('caissier', 'Caissier', 19000, { minAge: 16 }, ['Caissier', 'Chef de caisse', 'Responsable de magasin']),
  J('agent_entretien', "Agent d'entretien", 19000, { minAge: 16 }, ["Agent d'entretien", "Chef d'équipe", 'Responsable propreté']),
  J('serveur', 'Serveur', 20000, { minAge: 16 }, ['Serveur', 'Chef de rang', 'Maître d\'hôtel']),
  J('ouvrier', 'Ouvrier du bâtiment', 22000, { minAge: 18, health: 40 }, ['Manœuvre', 'Ouvrier qualifié', "Chef d'équipe", 'Chef de chantier']),
  J('chauffeur_livreur', 'Chauffeur-livreur', 22000, { minAge: 18, license: true }, ['Chauffeur-livreur', 'Chauffeur poids lourd', 'Responsable logistique']),
  J('chauffeur_taxi', 'Chauffeur de taxi', 24000, { minAge: 21, license: true }),
  J('agent_securite', 'Agent de sécurité', 21000, { minAge: 18, health: 50 }, ['Agent de sécurité', 'Chef de poste', 'Responsable sécurité']),
  J('magasinier', 'Magasinier', 20000, { minAge: 18 }, ['Magasinier', "Cariste", "Chef d'entrepôt"]),
  J('coiffeur', 'Coiffeur', 20000, { minAge: 16 }, ['Apprenti coiffeur', 'Coiffeur', 'Gérant de salon']),
  J('cuisinier', 'Commis de cuisine', 20000, { minAge: 16 }, ['Commis de cuisine', 'Cuisinier', 'Chef de partie', 'Sous-chef', 'Chef cuisinier']),
  J('boulanger', 'Boulanger', 21000, { minAge: 16 }, ['Apprenti boulanger', 'Boulanger', 'Chef boulanger']),
  J('mecanicien', 'Mécanicien auto', 23000, { minAge: 18 }, ['Apprenti mécanicien', 'Mécanicien', 'Chef d\'atelier']),
  J('plombier', 'Plombier', 25000, { minAge: 18 }, ['Apprenti plombier', 'Plombier', 'Artisan plombier']),
  J('electricien', 'Électricien', 25000, { minAge: 18 }, ['Apprenti électricien', 'Électricien', 'Chef électricien']),
  J('mannequin', 'Mannequin', 30000, { minAge: 16, looks: 85 }, ['Mannequin débutant', 'Mannequin', 'Top model']),
  // Bac
  J('secretaire', 'Secrétaire', 22000, { degree: 'bac' }, ['Secrétaire', 'Assistant de direction']),
  J('pompier', 'Sapeur-pompier', 24000, { degree: 'bac', health: 70 }, ['Sapeur-pompier', 'Caporal', 'Sergent', 'Adjudant', 'Lieutenant', 'Capitaine']),
  J('policier', 'Gardien de la paix', 25000, { degree: 'bac', health: 60 }, ['Gardien de la paix', 'Brigadier', 'Brigadier-chef', 'Major', 'Commissaire']),
  J('militaire', 'Soldat', 21000, { degree: 'bac', health: 70 }, ['Soldat', 'Caporal', 'Sergent', 'Adjudant', 'Lieutenant', 'Capitaine', 'Colonel', 'Général']),
  J('aide_soignant', 'Aide-soignant', 22000, { degree: 'bac' }),
  J('agent_immo', 'Agent immobilier', 26000, { degree: 'bac', looks: 40 }, ['Agent immobilier', 'Négociateur senior', "Directeur d'agence"]),
  J('commercial', 'Commercial', 28000, { degree: 'bac' }, ['Commercial junior', 'Commercial', 'Responsable commercial', 'Directeur commercial']),
  J('steward', 'Steward / Hôtesse de l\'air', 26000, { degree: 'bac', looks: 50 }, ["Personnel navigant", 'Chef de cabine']),
  // Licence
  J('comptable', 'Comptable', 32000, { degree: 'licence', majors: ['commerce', 'economie', 'mathematiques'] }, ['Comptable junior', 'Comptable', 'Expert-comptable', 'Directeur financier']),
  J('developpeur', 'Développeur', 38000, { degree: 'licence', majors: ['informatique', 'mathematiques', 'ingenierie'] }, ['Développeur junior', 'Développeur', 'Développeur senior', 'Lead dev', 'Directeur technique']),
  J('ingenieur', 'Ingénieur', 40000, { degree: 'licence', majors: ['ingenierie', 'mathematiques', 'informatique'] }, ['Ingénieur junior', 'Ingénieur', 'Ingénieur senior', 'Chef de projet', 'Directeur R&D']),
  J('enseignant', 'Professeur', 28000, { degree: 'licence' }, ['Professeur stagiaire', 'Professeur', 'Professeur agrégé', 'Proviseur']),
  J('journaliste', 'Journaliste', 27000, { degree: 'licence', majors: ['journalisme', 'lettres', 'langues', 'histoire'] }, ['Pigiste', 'Journaliste', 'Grand reporter', 'Rédacteur en chef']),
  J('infirmier', 'Infirmier', 28000, { degree: 'licence', majors: ['infirmier'] }, ['Infirmier', 'Infirmier chef', 'Cadre de santé']),
  J('psychologue', 'Psychologue', 30000, { degree: 'licence', majors: ['psychologie'] }),
  J('architecte', 'Architecte', 35000, { degree: 'licence', majors: ['architecture'] }, ['Architecte junior', 'Architecte', 'Architecte associé']),
  J('banquier', 'Conseiller bancaire', 30000, { degree: 'licence', majors: ['commerce', 'economie', 'mathematiques'] }, ['Conseiller bancaire', 'Banquier privé', "Directeur d'agence", 'Banquier d\'affaires']),
  J('marketing', 'Chargé de marketing', 32000, { degree: 'licence', majors: ['commerce', 'economie', 'psychologie'] }, ['Chargé de marketing', 'Chef de produit', 'Directeur marketing']),
  J('graphiste', 'Graphiste', 26000, { degree: 'licence', majors: ['arts', 'cinema'] }, ['Graphiste junior', 'Graphiste', 'Directeur artistique']),
  J('musicien', "Musicien d'orchestre", 26000, { degree: 'licence', majors: ['musique'] }, ['Musicien', 'Premier violon', "Chef d'orchestre"]),
  J('coach_sportif', 'Coach sportif', 24000, { degree: 'licence', majors: ['staps'], health: 70 }, ['Coach sportif', 'Préparateur physique', 'Entraîneur pro']),
  J('traducteur', 'Traducteur', 28000, { degree: 'licence', majors: ['langues', 'lettres'] }),
  J('scientifique', 'Chercheur', 33000, { degree: 'licence', majors: ['sciences', 'mathematiques', 'agronomie'], smarts: 60 }, ['Assistant de recherche', 'Chercheur', 'Directeur de recherche']),
  J('pilote', 'Pilote de ligne', 60000, { degree: 'licence', smarts: 70, health: 70 }, ['Copilote', 'Commandant de bord', 'Chef pilote']),
  // Études supérieures
  J('medecin', 'Médecin', 60000, { degree: 'medecine' }, ['Interne', 'Médecin', 'Médecin spécialiste', 'Chef de service', 'Chirurgien']),
  J('pharmacien', 'Pharmacien', 50000, { degree: 'pharmacie' }, ['Pharmacien adjoint', 'Pharmacien titulaire']),
  J('avocat', 'Avocat', 45000, { degree: 'avocat' }, ['Avocat collaborateur', 'Avocat', 'Avocat associé', 'Bâtonnier']),
  J('juge', 'Juge', 55000, { degree: 'avocat', smarts: 75, minAge: 30 }, ['Juge', 'Président de tribunal']),
  J('veterinaire', 'Vétérinaire', 42000, { degree: 'veterinaire' }, ['Vétérinaire', 'Vétérinaire associé']),
  J('dentiste', 'Dentiste', 65000, { degree: 'dentaire' }, ['Dentiste', 'Orthodontiste']),
  J('universitaire', 'Maître de conférences', 38000, { degree: 'doctorat' }, ['Maître de conférences', 'Professeur des universités']),
  J('consultant', 'Consultant en stratégie', 55000, { degree: 'mba' }, ['Consultant', 'Manager', 'Associé', 'PDG']),
  J('cadre', 'Cadre d\'entreprise', 45000, { degree: 'master' }, ['Chef de projet', 'Responsable', 'Directeur', 'Directeur général']),
];

export const jobOf = (id) => JOBS.find((j) => j.id === id);
