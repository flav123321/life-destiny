# Simulateur de vie (clone perso de BitLife) — Design

*2 décembre 2026*

## Intention
Un jeu de simulation de vie qui reprend BitLife au plus près, joué uniquement par l'utilisateur, sur téléphone (et PC), dans le navigateur. On recrée d'abord le jeu à l'identique ; les changements viendront une fois qu'il tourne.

## Objectifs
- Retrouver la boucle BitLife : naître, avancer d'une année à chaque tap sur « Vieillir », faire des choix, voir les conséquences, mourir, continuer avec un enfant.
- Tout débloqué d'office (pas de « Bitizenship ») : générations illimitées, animaux exotiques, mode Dieu pour créer son perso.
- Zéro pub, zéro achat.
- Jouable hors connexion, installable sur l'écran d'accueil.
- Sauvegarde fiable.

## Hors objectifs
- Pas de publication sur les stores, pas de multijoueur, pas de comptes.
- Pas de graphismes 3D/illustrés : interface texte + emojis, comme BitLife.

## Anti-objectifs (échec même si ça « marche »)
- Des textes répétitifs qui donnent l'impression d'une copie bâclée : il faut beaucoup de variété d'événements.
- Perdre sa partie (cache vidé, mise à jour).

## Contraintes
- Hébergé sur GitHub Pages, dans un dépôt dédié (comme CDL Destiny).
- Interface en français ; on peut naître dans plusieurs pays comme dans BitLife (noms, villes et monnaie adaptés).

## Approches envisagées
- **A. Page unique publiée par lien Claude** : la plus rapide, mais pas de hors-ligne, pas d'installation, sauvegarde fragile.
- **B. Dépôt GitHub + GitHub Pages en appli installable (PWA)** : hors-ligne, installable, mises à jour automatiques. **Choisie par l'utilisateur.**

## Contenu de la v1 (calqué sur BitLife)
- **Création** : vie aléatoire ou personnalisée (prénom, nom, sexe, pays, ville).
- **Stats** : Bonheur, Santé, Intelligence, Apparence (barres 0–100) + karma caché + argent.
- **Écran principal** : journal de vie année par année, bouton « Vieillir », onglets Métier / Patrimoine / Relations / Activités.
- **École** : primaire → collège → lycée → université (filières), études supérieures (médecine, droit, master/doctorat) ; étudier plus, sécher, clubs, harcèlement, abandon.
- **Métiers** : liste d'offres avec prérequis (diplôme, stats), salaire, travailler plus, demander une promotion/augmentation, démission, licenciement, jobs étudiants, retraite + pension.
- **Argent** : salaire annuel, impôts, achats (maisons, voitures), prêts, héritage.
- **Relations** : parents, frères/sœurs, amis, rencontres, couple, fiançailles, mariage, enfants, divorce, animaux (y compris exotiques) ; actions : discuter, passer du temps, offrir un cadeau, se disputer, demander de l'argent.
- **Activités** : salle de sport, bibliothèque, méditation, médecin, chirurgie esthétique, vacances, casino, loterie, permis de conduire, émigrer.
- **Crime** : vol à l'étalage, cambriolage, vol de voiture, braquage, meurtre → arrestation, procès, prison (émeute, évasion, appel, libération).
- **Santé** : maladies aléatoires, soins, vieillesse, décès.
- **Événements aléatoires** à choix chaque année (des dizaines au départ, faciles à ajouter).
- **Mort & héritage** : bilan de vie, ruban (comme BitLife), continuer avec un enfant qui hérite.
- **Mode Dieu** : choisir les stats et l'apparence de son perso.

## Décisions techniques (choix de Claude, à corriger si besoin)
- HTML/CSS/JavaScript simple, sans étape de compilation, pour que chaque modif se fasse directement.
- Contenu (événements, métiers, pays, activités) rangé dans des fichiers de données séparés du moteur, pour en ajouter facilement plus tard.
- Sauvegarde automatique dans le navigateur à chaque année + export/import d'un code de sauvegarde pour ne jamais perdre sa partie.
- Service worker pour le hors-ligne et la mise à jour automatique.

## Laissé au développeur
- Les chiffres exacts d'équilibrage (salaires, probabilités, effets des actions).
- Le texte précis des événements.
- La mise en page exacte, tant qu'elle reste proche de BitLife et lisible sur téléphone.

## Reporté après la v1
- Célébrité / réseaux sociaux, mini-jeux (évasion en labyrinthe, etc.), carrières spéciales (mafia, royauté, sport pro), succès.
