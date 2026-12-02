import { createRng } from './rng.js';
import { newLife, addLog, saveLocal, loadLocal, clearLocal, serialize, deserialize, formatMoney, STAT_LABELS } from './state.js';
import { COUNTRIES, countryOf } from './data/countries.js';
import { ageUp } from './engine/index.js';
import { resolveEvent } from './engine/events.js';
import { lifeSummary, heirs, continueAs, netWorth } from './engine/legacy.js';
import { isBlocked } from './engine/crime.js';
import { h, popup, sheet, item, section, closeAll, confirmBox, colorFor } from './ui/modal.js';
import { setContext, openOccupation, openAssets, openRelations, openActivities } from './ui/panels.js';

const app = document.getElementById('app');

const G = {
  life: null,
  rng: createRng(Date.now() % 2147483647),
  save() { if (G.life) saveLocal(G.life); },
  /** Exécute une action du moteur, l'ajoute au journal, sauvegarde et affiche le résultat. */
  run(fn, { emoji } = {}) {
    closeAll();
    const l = G.life;
    if (!l.alive) return;
    const msg = fn(l, G.rng);
    if (msg) addLog(l, msg);
    G.save();
    renderGame();
    if (msg) popup({ emoji, text: msg });
    afterAction();
  },
};
setContext(G);

function afterAction() {
  const l = G.life;
  if (!l.alive) return setTimeout(renderDeath, 400);
  if (l.pendingEvent) showEvent();
}

// ———————————————————————————— ACCUEIL
function renderHome() {
  closeAll();
  const saved = loadLocal();
  app.replaceChildren(h('div', { class: 'screen' },
    h('div', { class: 'logo' }, h('h1', {}, 'Life', h('span', {}, 'Destiny')), h('p', {}, 'Ta vie, tes choix.')),
    saved?.alive ? h('button', { class: 'big-btn green', onclick: () => { G.life = saved; renderGame(); afterAction(); } }, `Continuer : ${saved.person.first} ${saved.person.last} (${saved.age} ans)`) : null,
    h('button', { class: 'big-btn', onclick: () => startLife(newLife({}, G.rng)) }, '🎲 Nouvelle vie aléatoire'),
    h('button', { class: 'big-btn ghost', onclick: () => renderCreate(false) }, '✏️ Vie personnalisée'),
    h('button', { class: 'big-btn ghost', onclick: () => renderCreate(true) }, '⚡ Mode Dieu'),
    h('button', { class: 'big-btn ghost', onclick: openImport }, '📥 Importer une sauvegarde'),
    saved && !saved.alive ? h('button', { class: 'big-btn ghost', onclick: () => { G.life = saved; renderDeath(); } }, `🪦 Bilan de ${saved.person.first}`) : null,
  ));
}

function startLife(life) {
  G.life = life;
  G.jobsKey = null;
  G.save();
  renderGame();
}

// ———————————————————————————— CRÉATION
function renderCreate(god) {
  const st = { first: '', last: '', gender: 'M', country: 'FR', city: '', stats: { happiness: 75, health: 90, smarts: 70, looks: 70 } };
  const cityInput = h('select', {});
  const fillCities = () => {
    const c = countryOf(st.country);
    cityInput.replaceChildren(h('option', { value: '' }, 'Au hasard'), ...c.cities.map((v) => h('option', { value: v }, v)));
  };
  fillCities();
  cityInput.addEventListener('change', () => { st.city = cityInput.value; });
  const genderSeg = h('div', { class: 'seg' });
  const drawGender = () => genderSeg.replaceChildren(
    h('button', { class: st.gender === 'M' ? 'on' : '', onclick: () => { st.gender = 'M'; drawGender(); } }, '👦 Garçon'),
    h('button', { class: st.gender === 'F' ? 'on' : '', onclick: () => { st.gender = 'F'; drawGender(); } }, '👧 Fille'));
  drawGender();
  const sliders = god ? Object.keys(st.stats).map((k) => {
    const val = h('b', {}, st.stats[k]);
    return h('div', {}, h('label', {}, STAT_LABELS[k]), h('div', { class: 'slider-row' },
      h('input', { type: 'range', min: 0, max: 100, value: st.stats[k], oninput: (e) => { st.stats[k] = +e.target.value; val.textContent = e.target.value; } }), val));
  }) : [];
  app.replaceChildren(h('div', { class: 'screen form' },
    h('h2', {}, god ? '⚡ Mode Dieu' : '✏️ Vie personnalisée'),
    h('label', {}, 'Prénom'), h('input', { placeholder: 'Au hasard', oninput: (e) => { st.first = e.target.value.trim(); } }),
    h('label', {}, 'Nom'), h('input', { placeholder: 'Au hasard', oninput: (e) => { st.last = e.target.value.trim(); } }),
    h('label', {}, 'Sexe'), genderSeg,
    h('label', {}, 'Pays'), h('select', { onchange: (e) => { st.country = e.target.value; st.city = ''; fillCities(); } }, ...COUNTRIES.map((c) => h('option', { value: c.code, selected: c.code === st.country }, `${c.flag} ${c.name}`))),
    h('label', {}, 'Ville'), cityInput,
    ...sliders,
    h('div', { style: 'height:20px' }),
    h('button', { class: 'big-btn green', onclick: () => startLife(newLife({ ...st, stats: god ? st.stats : undefined }, G.rng)) }, 'Naître !'),
    h('button', { class: 'big-btn ghost', onclick: renderHome }, 'Retour')));
}

// ———————————————————————————— JEU
function renderGame() {
  const l = G.life;
  const c = countryOf(l.person.country);
  const logEl = h('div', { class: 'log' }, ...l.log.slice(-60).map((y) => h('div', { class: 'year' }, h('h3', {}, `Âge : ${y.age} an${y.age > 1 ? 's' : ''}`), ...y.lines.map((t) => h('p', {}, t)))));
  const statsEl = h('div', { class: 'stats' }, ...Object.entries(l.stats).map(([k, v]) => h('div', { class: 'stat' },
    h('span', { class: 'lbl' }, `${{ happiness: '😊', health: '❤️', smarts: '🧠', looks: '💅' }[k]} ${STAT_LABELS[k]}`),
    h('div', { class: 'meter' }, h('i', { style: `width:${v}%;background:${colorFor(v)}` })), h('b', {}, `${v}%`))));
  const tab = (emoji, label, fn) => h('button', { class: 'tab', onclick: () => (l.alive ? fn() : renderDeath()) }, h('span', {}, emoji), label);
  app.replaceChildren(...[
    h('div', { class: 'top' },
      h('div', { class: 'avatar' }, l.age < 3 ? '👶' : l.age < 13 ? (l.person.gender === 'F' ? '👧' : '👦') : l.age < 60 ? (l.person.gender === 'F' ? '👩' : '👨') : (l.person.gender === 'F' ? '👵' : '👴')),
      h('div', { class: 'who' }, h('div', { class: 'name' }, `${l.person.first} ${l.person.last}`), h('div', { class: 'sub' }, `${c.flag} ${l.person.city} · ${l.job ? l.job.title : l.education.enrolled ? 'Étudiant' : l.retired ? 'Retraité' : l.age < 18 ? 'Enfant' : 'Sans emploi'}${l.generation > 1 ? ` · Gén. ${l.generation}` : ''}`)),
      h('div', { class: 'money' }, formatMoney(l, l.money), h('small', {}, 'en banque')),
      h('button', { class: 'icon-btn', onclick: openSettings, 'aria-label': 'Réglages' }, '⚙️')),
    l.prison ? h('div', { class: 'prison-banner' }, `🔒 En prison — ${l.prison.yearsLeft} an${l.prison.yearsLeft > 1 ? 's' : ''} restant${l.prison.yearsLeft > 1 ? 's' : ''}`) : null,
    logEl,
    h('div', { class: 'bar' },
      tab(l.job || l.age >= 18 ? '💼' : '🏫', l.job || (l.age >= 18 && !l.education.enrolled) ? 'Métier' : 'École', openOccupation),
      tab('🏠', 'Patrimoine', openAssets),
      h('button', { class: 'age-btn', onclick: doAgeUp, disabled: !l.alive }, h('span', {}, h('b', {}, '+'), 'Vieillir')),
      tab('❤️', 'Relations', openRelations),
      tab('🎯', 'Activités', openActivities)),
    statsEl].filter(Boolean));
  logEl.scrollTop = logEl.scrollHeight;
}

function doAgeUp() {
  const l = G.life;
  if (!l.alive) return renderDeath();
  if (l.pendingEvent) return showEvent();
  ageUp(l, G.rng);
  G.save();
  renderGame();
  afterAction();
}

function showEvent() {
  const p = G.life.pendingEvent;
  if (!p) return;
  closeAll();
  popup({
    emoji: '❓', text: p.text, dismissable: false,
    buttons: p.choices.map((ch, i) => ({ label: ch.label, class: 'ghost', onClick: () => {
      const res = resolveEvent(G.life, G.rng, i);
      G.save();
      renderGame();
      if (res) popup({ text: res });
      afterAction();
    } })),
  });
}

// ———————————————————————————— RÉGLAGES / SAUVEGARDE
function openSettings() {
  sheet('Réglages', [
    section('Sauvegarde'),
    item({ emoji: '📤', label: 'Exporter ma partie', sub: 'Copier un code de sauvegarde', onClick: openExport }),
    item({ emoji: '📥', label: 'Importer une partie', onClick: openImport }),
    section('Partie'),
    item({ emoji: '🏠', label: "Retour à l'accueil", onClick: renderHome }),
    item({ emoji: '🎲', label: 'Nouvelle vie', danger: true, onClick: () => confirmBox('Abandonner cette vie et en commencer une nouvelle ?', () => { clearLocal(); renderHome(); }) }),
  ]);
}

function openExport() {
  const code = serialize(G.life);
  const ta = h('textarea', { rows: 8, readonly: true }, code);
  sheet('Exporter', [
    h('div', { class: 'info' }, 'Garde ce code dans tes notes : il permet de récupérer ta partie, même sur un autre appareil.'),
    ta,
    h('div', { style: 'height:10px' }),
    h('button', { class: 'big-btn green', onclick: async () => { try { await navigator.clipboard.writeText(code); popup({ text: 'Code copié ✅' }); } catch { ta.select(); popup({ text: 'Sélectionne le code et copie-le.' }); } } }, 'Copier le code'),
  ]);
}

function openImport() {
  const ta = h('textarea', { rows: 8, placeholder: 'Colle ton code ici' });
  sheet('Importer', [
    ta,
    h('div', { style: 'height:10px' }),
    h('button', { class: 'big-btn green', onclick: () => {
      const life = deserialize(ta.value);
      if (!life) return popup({ text: "Ce code de sauvegarde n'est pas valide." });
      closeAll();
      G.life = life;
      G.save();
      if (life.alive) { renderGame(); afterAction(); } else renderDeath();
    } }, 'Charger'),
  ]);
}

// ———————————————————————————— MORT
function renderDeath() {
  closeAll();
  const l = G.life;
  const s = lifeSummary(l);
  const kids = heirs(l);
  app.replaceChildren(h('div', { class: 'screen' },
    h('h2', { style: 'text-align:center;margin:10px 0 0' }, '🪦 Repose en paix'),
    h('p', { style: 'text-align:center;color:var(--muted);margin:6px 0' }, `${l.person.first} ${l.person.last} ${l.causeOfDeath ?? ''} à ${l.age} ans.`),
    h('div', { class: 'ribbon' }, s.ribbon.emoji),
    h('div', { class: 'ribbon-name' }, s.ribbon.name),
    h('p', { style: 'text-align:center;color:var(--muted);margin:4px 0' }, s.ribbon.desc),
    h('div', { class: 'summary' },
      h('div', {}, h('span', {}, 'Âge'), h('b', {}, `${l.age} ans`)),
      h('div', {}, h('span', {}, 'Patrimoine'), h('b', {}, formatMoney(l, s.netWorth))),
      h('div', {}, h('span', {}, 'Diplômes'), h('b', {}, String(l.education.degrees.length))),
      h('div', {}, h('span', {}, 'Dernier métier'), h('b', {}, l.job?.title ?? (l.retired ? 'Retraité' : '—'))),
      h('div', {}, h('span', {}, 'Enfants'), h('b', {}, String(l.relations.filter((r) => r.type === 'enfant').length))),
      h('div', {}, h('span', {}, 'Casier'), h('b', {}, l.record.length ? `${l.record.length} condamnation(s)` : 'Vierge')),
      h('div', {}, h('span', {}, 'Génération'), h('b', {}, String(l.generation)))),
    kids.length ? h('h3', {}, 'Continuer avec un enfant') : null,
    ...kids.map((k) => h('button', { class: 'big-btn green', onclick: () => { const next = continueAs(l, G.rng, k.id); if (next) startLife(next); } }, `${k.gender === 'F' ? '👧' : '👦'} ${k.first} (${k.age} ans)`)),
    h('button', { class: 'big-btn', onclick: () => { clearLocal(); startLife(newLife({}, G.rng)); } }, '🎲 Nouvelle vie'),
    h('button', { class: 'big-btn ghost', onclick: renderHome }, "Accueil"),
    h('details', { style: 'margin-top:14px' }, h('summary', {}, 'Revoir le journal de cette vie'),
      ...l.log.map((y) => h('div', { class: 'year' }, h('h3', {}, `Âge : ${y.age}`), ...y.lines.map((t) => h('p', {}, t)))))));
}

// ———————————————————————————— DÉMARRAGE
renderHome();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
