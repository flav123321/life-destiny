# Simulateur de vie (clone BitLife perso) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Un clone jouable de BitLife, en français, installable hors-ligne depuis GitHub Pages.

**Architecture:** Moteur de jeu en modules JS purs (ES modules) qui mutent un objet `Life` sérialisable, testés avec `node --test`. Le contenu (pays, métiers, événements…) vit dans `js/data/`. L'interface (`js/ui/`) lit l'état et appelle le moteur ; un service worker rend le tout hors-ligne.

**Tech Stack:** HTML/CSS/JS vanilla, ES modules, aucune dépendance, `node --test` (Node 22), PWA (manifest + service worker), GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-02-simulateur-de-vie-design.md`

## Global Constraints

- Aucune étape de compilation, aucune dépendance npm.
- Tous les textes visibles en français.
- Aucune pub, aucun achat, tout débloqué (générations illimitées, animaux exotiques, mode Dieu).
- Stats Bonheur/Santé/Intelligence/Apparence et karma toujours bornés 0–100.
- Sauvegarde auto dans `localStorage` (clé `lifeDestiny.save.v1`) après chaque action + export/import d'un code texte.
- Tout aléatoire passe par `rng` (graine) pour que les tests soient déterministes.
- Lisible sur un écran de téléphone de 360 px de large.

## Review Focus

- Sauvegarde corrompue ou d'une ancienne version → le jeu propose une nouvelle vie au lieu de planter (test Task 1).
- Argent qui passe en négatif (achats, amendes) → achat refusé ; dettes possibles seulement via prêt (test Task 4).
- Actions pendant la prison ou après la mort → refusées avec un message (tests Task 7 et 9).
- Événement en attente non résolu → « Vieillir » bloqué tant qu'aucun choix n'est fait (test Task 8).
- Personnage sans enfant à sa mort → pas de bouton « Continuer », seulement « Nouvelle vie » (test Task 9).

---

## Modèle partagé (référence pour toutes les tâches)

```js
// Life (objet JSON pur)
{
  version: 1, seed, generation, year, age, alive, causeOfDeath,
  person: { first, last, gender: 'M'|'F', country, city },
  stats: { happiness, health, smarts, looks }, karma,
  money,                                  // nombre, monnaie du pays
  education: { stage, grades, degrees: [], major, enrolled },
                                          // stage: 'aucune'|'primaire'|'college'|'lycee'|'universite'|'superieur'
  job: null | { id, title, salary, performance, years, level },
  retired, pension,
  relations: [ { id, type, first, last, gender, age, bond, alive, species? } ],
                                          // type: 'pere'|'mere'|'frere'|'soeur'|'ami'|'partenaire'|'fiance'|'conjoint'|'ex'|'enfant'|'animal'
  assets: [ { id, kind: 'maison'|'voiture', name, value } ],
  loans: [ { id, amount, yearsLeft, yearly } ],
  prison: null | { yearsLeft, crime },
  record: [],                             // casier
  flags: {},                              // permis, ...
  pendingEvent: null | { id, text, choices: [{ label }] },
  log: [ { age, lines: [] } ]
}
```

Toutes les actions ont la forme `action(life, rng, ...args) -> string` (message ajouté au journal de l'âge courant via `addLog`), et mutent `life`.

---

### Task 1: Fondations — rng, création de vie, sauvegarde

**Files:**
- Create: `js/rng.js`, `js/state.js`, `js/data/countries.js`, `js/data/names.js`, `tests/state.test.js`, `package.json` (`{"type":"module","scripts":{"test":"node --test tests/"}}`)

**Interfaces:**
- Produces: `createRng(seed:number) -> { next():number, int(a,b):number, pick(arr), chance(p):boolean }` (mulberry32) ; `clamp(n)` ; `newLife({first?,last?,gender?,country?,city?,stats?}, rng) -> Life` ; `addLog(life, text)` ; `adjust(life, stat, delta)` ; `serialize(life) -> string` (base64 JSON) ; `deserialize(str) -> Life|null` ; `saveLocal(life)`, `loadLocal() -> Life|null`. Pays : `COUNTRIES = [{ code, name, currency, cities[], firstNames:{M,F}, lastNames }]` (au moins FR, US, GB, CA, BE, CH, ES, IT, DE, JP, BR, MA).

- [ ] **Step 1: Tests** — `newLife` avec rng graine 42 donne les mêmes valeurs deux fois ; stats entre 0 et 100 ; parents (`pere`, `mere`) créés avec bond 40–100 ; `adjust(life,'health',+500)` → 100 ; `deserialize(serialize(life))` deep-equal ; `deserialize('n\'importe quoi')` → `null` ; `deserialize` d'un objet `version: 0` → `null` ; mode Dieu : `newLife({stats:{smarts:100}})` → smarts 100.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implémenter.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: fondations (rng, vie, sauvegarde)`.

### Task 2: Vieillir — boucle annuelle, santé, mort

**Files:** Create `js/engine/age.js`, `js/engine/health.js`, `js/data/illnesses.js`, `tests/age.test.js`

**Interfaces:**
- Consumes: Task 1.
- Produces: `ageUp(life, rng) -> string[]` (lignes de l'année ; appelle dans l'ordre les hooks `yearly` des modules enregistrés) ; `registerYearly(fn(life,rng))` ; `healthYearly` (dérive santé après 50 ans, maladies aléatoires `life.flags.illnesses[]`) ; `checkDeath(life, rng) -> boolean` (proba croissante avec l'âge et santé basse ; santé 0 = mort) ; `visitDoctor(life, rng)` (coûte de l'argent, peut guérir).

- [ ] **Step 1: Tests** — `ageUp` incrémente `age` et `year` et ajoute une entrée de journal ; parents vieillissent aussi ; avec santé 0, `alive` devient false et `causeOfDeath` rempli ; personne ne dépasse 120 ans (boucle de 130 `ageUp` → mort) ; `ageUp` sur une vie morte lève une erreur/renvoie `[]` sans modifier l'âge.
- [ ] **Step 2–4:** FAIL → implémenter → PASS.
- [ ] **Step 5:** Commit `feat: vieillissement et santé`.

### Task 3: École et études

**Files:** Create `js/engine/education.js`, `js/data/education.js` (filières : médecine, droit, informatique, commerce, ingénierie, lettres, sciences, arts…), `tests/education.test.js`

**Interfaces:**
- Produces: `educationYearly` (entrée auto : primaire 6 ans, collège 11, lycée 15, fin 18 → bac si grades ≥ 50) ; `studyHarder(life,rng)` ; `skipSchool(life,rng)` ; `dropOut(life)` ; `enrollUniversity(life, majorId)` (requiert bac, coûte des frais) ; `enrollGraduate(life, programId)` (médecine/droit/master/doctorat, requiert licence).

- [ ] **Step 1: Tests** — à 6 ans stage `primaire`, 11 `college`, 15 `lycee` ; à 18 avec grades 80 → `degrees` contient `bac` ; `enrollUniversity` sans bac → message de refus ; licence obtenue après 3 ans → `degrees` contient la filière ; `studyHarder` augmente grades et smarts.
- [ ] **Step 2–4:** FAIL → implémenter → PASS.
- [ ] **Step 5:** Commit `feat: école et études`.

### Task 4: Métiers et argent

**Files:** Create `js/engine/career.js`, `js/engine/money.js`, `js/data/jobs.js` (≥ 40 métiers avec `{id,title,salary,requires:{degree?,smarts?,looks?,age?},levels[]}` + jobs étudiants), `tests/career.test.js`, `tests/money.test.js`

**Interfaces:**
- Produces: `listJobs(life, rng) -> job[]` (offres de l'année) ; `applyJob(life, rng, jobId)` (succès selon prérequis/stats) ; `workHarder`, `askPromotion`, `askRaise`, `quitJob` ; `careerYearly` (salaire net d'impôts ajouté, licenciement si performance < 15, retraite possible ≥ 60 avec pension) ; `retire(life)` ; `canAfford(life, amount)` ; `spend(life, amount) -> boolean` ; `takeLoan(life, amount, years)` ; `moneyYearly` (remboursements de prêts).

- [ ] **Step 1: Tests** — médecin refusé sans diplôme de médecine ; salaire annuel versé après impôts (taux par pays dans `countries.js`) ; `spend` au-delà du solde → `false`, argent inchangé ; prêt → argent augmente, puis diminue chaque année jusqu'à `yearsLeft` 0 ; performance 0 → licenciement à l'année suivante.
- [ ] **Step 2–4:** FAIL → implémenter → PASS.
- [ ] **Step 5:** Commit `feat: métiers et argent`.

### Task 5: Relations, famille, animaux

**Files:** Create `js/engine/relations.js`, `js/data/pets.js` (chiens, chats + exotiques : tigre, serpent, perroquet…), `tests/relations.test.js`

**Interfaces:**
- Produces: `spendTime`, `conversation`, `giveGift`, `argue`, `askMoney` `(life,rng,relId)` ; `findDate(life,rng) -> candidate` puis `startDating(life, candidate)` ; `propose(life,rng,relId)` ; `marry(life,relId)` ; `breakUp`, `divorce` (partage de l'argent) ; `tryForBaby(life,rng)` / `adopt(life)` ; `makeFriend(life,rng)` ; `adoptPet(life,rng,speciesId)` ; `relationsYearly` (âge, bond qui dérive, décès des proches, naissance des frères/sœurs possible jeune).

- [ ] **Step 1: Tests** — `giveGift` coûte de l'argent et monte `bond` ; `propose` à bond 95 → `fiance` (avec rng fixé) ; `marry` → `conjoint` ; `tryForBaby` réussi ajoute un `enfant` âge 0 ; `divorce` retire la moitié de l'argent ; parent qui atteint 120 ans meurt.
- [ ] **Step 2–4:** FAIL → implémenter → PASS.
- [ ] **Step 5:** Commit `feat: relations et famille`.

### Task 6: Activités et patrimoine

**Files:** Create `js/engine/activities.js`, `js/data/activities.js`, `js/data/assets.js` (maisons et voitures à prix), `tests/activities.test.js`

**Interfaces:**
- Produces: `gym`, `library`, `meditate`, `vacation(life,rng,destId)`, `plasticSurgery`, `casino(life,rng,bet)`, `lottery`, `drivingTest`, `emigrate(life,rng,countryCode)` ; `buyAsset(life, rng, assetId)`, `sellAsset(life, assetUid)` ; limites d'âge par activité (`minAge`).

- [ ] **Step 1: Tests** — `gym` à 8 ans → refusé (minAge 12) ; `gym` augmente santé ; `buyAsset` sans argent → refusé ; vente rend `value` ; `drivingTest` réussi → `flags.license` ; `emigrate` change `person.country` et convertit l'argent.
- [ ] **Step 2–4:** FAIL → implémenter → PASS.
- [ ] **Step 5:** Commit `feat: activités et patrimoine`.

### Task 7: Crime et prison

**Files:** Create `js/engine/crime.js`, `js/data/crimes.js`, `tests/crime.test.js`

**Interfaces:**
- Produces: `commitCrime(life, rng, crimeId)` (vol à l'étalage, cambriolage, vol de voiture, braquage, meurtre : gain, karma, risque d'arrestation → procès → `prison`) ; `prisonYearly` ; `appeal`, `escape`, `riot` (en prison seulement) ; `isBlocked(life, actionId) -> string|null` (renvoie la raison si l'action est interdite : prison, mort, âge).

- [ ] **Step 1: Tests** — arrestation forcée (rng fixé) → `prison.yearsLeft > 0` et casier rempli ; en prison, `isBlocked(life,'gym')` renvoie un message, `appeal` est permis ; `prisonYearly` décrémente et libère à 0 ; vie morte → toute action bloquée.
- [ ] **Step 2–4:** FAIL → implémenter → PASS.
- [ ] **Step 5:** Commit `feat: crime et prison`.

### Task 8: Événements aléatoires

**Files:** Create `js/engine/events.js`, `js/data/events.js` (≥ 60 événements variés de l'enfance à la vieillesse), `tests/events.test.js`

**Interfaces:**
- Produces: événement = `{ id, minAge, maxAge, weight, when?(life), text(life,rng), choices?: [{label, apply(life,rng)->string}], apply?(life,rng)->string }` ; `eventsYearly` (0–2 événements par an ; avec `choices` → `life.pendingEvent`) ; `resolveEvent(life, rng, choiceIndex) -> string` ; `ageUp` refuse d'avancer si `pendingEvent` existe.

- [ ] **Step 1: Tests** — chaque événement de `data/events.js` a un `id` unique, `minAge <= maxAge`, et `text()` renvoie une chaîne non vide pour une vie d'exemple ; un événement à choix bloque `ageUp` ; `resolveEvent` applique l'effet et vide `pendingEvent` ; `when` faux → jamais tiré.
- [ ] **Step 2–4:** FAIL → implémenter → PASS.
- [ ] **Step 5:** Commit `feat: événements aléatoires`.

### Task 9: Mort, bilan, héritage

**Files:** Create `js/engine/legacy.js`, `js/data/ribbons.js`, `tests/legacy.test.js`

**Interfaces:**
- Produces: `lifeSummary(life) -> { age, cause, netWorth, ribbon:{id,name,emoji}, children:[] }` (ruban choisi selon la vie : Riche, Criminel, Génie, Célèbre-en-amour, Fainéant, Modeste…) ; `heirs(life) -> relation[]` ; `continueAs(life, rng, childId) -> Life` (génération +1, l'enfant devient le perso, hérite de l'argent et des biens divisés entre enfants, parents = ancien perso mort + conjoint).

- [ ] **Step 1: Tests** — sans enfant `heirs` vide ; `continueAs` donne `generation` +1, `age` = âge de l'enfant, argent hérité ; ruban « Riche » si patrimoine > 10 M ; ruban « Criminel » si casier ≥ 3.
- [ ] **Step 2–4:** FAIL → implémenter → PASS.
- [ ] **Step 5:** Commit `feat: mort et héritage`.

### Task 10: Interface

**Files:** Create `index.html`, `styles.css`, `js/main.js`, `js/ui/screens.js` (accueil, création + mode Dieu, jeu, bilan), `js/ui/panels.js` (Métier/École, Patrimoine, Relations, Activités, Crime), `js/ui/modal.js`

**Interfaces:**
- Consumes: tout le moteur ; appelle `saveLocal` après chaque action.
- Produces: écran de jeu façon BitLife : en-tête (nom, âge, argent, drapeau), journal défilant, gros bouton vert « Vieillir », barre d'onglets, 4 barres de stats en bas ; modales pour choix d'événements et listes.

- [ ] **Step 1:** Implémenter.
- [ ] **Step 2: Vérifier dans un navigateur** (`python3 -m http.server`) à 390×844 : créer une vie, vieillir jusqu'à 18 ans, avoir le bac, trouver un job, se marier, avoir un enfant, mourir, continuer avec l'enfant ; recharger la page → la partie revient ; export puis import du code → même partie ; aucune erreur console.
- [ ] **Step 3:** Commit `feat: interface`.

### Task 11: Hors-ligne et mise en ligne

**Files:** Create `manifest.webmanifest`, `sw.js` (cache de tous les fichiers, version `v1`, mise à jour au prochain lancement), `icons/icon.svg`, `icons/icon-192.png`, `icons/icon-512.png`, `README.md`

- [ ] **Step 1:** Implémenter.
- [ ] **Step 2: Vérifier** : service worker actif dans le navigateur, page rechargée hors réseau → le jeu se charge.
- [ ] **Step 3:** Pousser sur le dépôt GitHub de l'utilisateur, activer GitHub Pages (branche `main`, racine), vérifier l'URL publique.
- [ ] **Step 4:** Commit `feat: appli installable hors-ligne`.
