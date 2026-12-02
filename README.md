# Life Destiny

Simulateur de vie façon BitLife, en français, jouable dans le navigateur et installable sur téléphone (fonctionne hors connexion).

## Jouer
Ouvre le site GitHub Pages du dépôt, puis :
- **iPhone (Safari)** : bouton Partager → « Sur l'écran d'accueil ».
- **Android (Chrome)** : menu ⋮ → « Installer l'application ».

La partie est sauvegardée automatiquement. Pour ne jamais la perdre : ⚙️ → « Exporter ma partie » et garde le code.

## Développer
- Aucune dépendance, aucune compilation : HTML/CSS/JS en modules.
- Tests du moteur : `npm test` (Node 22+).
- Lancer en local : `python3 -m http.server` puis http://localhost:8000.
- Le contenu (pays, métiers, événements, animaux, crimes…) est dans `js/data/` : il suffit d'ajouter des lignes.
- Après une mise à jour, change `CACHE` dans `sw.js` (ex. `life-destiny-v2`) pour forcer le rafraîchissement.
