// Petites briques d'interface : feuilles de menu et pop-ups.
export const $ = (sel, root = document) => root.querySelector(sel);

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

const app = () => document.getElementById('app');

export function closeAll() {
  app().querySelectorAll('.overlay').forEach((o) => o.remove());
}

/** Ouvre une feuille de menu. content = tableau de nœuds. Renvoie une fonction de fermeture. */
export function sheet(title, content, { back } = {}) {
  closeSheets();
  const close = () => overlay.remove();
  const overlay = h('div', { class: 'overlay', onclick: (ev) => { if (ev.target === overlay) close(); } },
    h('div', { class: 'sheet' },
      h('header', {},
        back ? h('button', { class: 'icon-btn', onclick: back, 'aria-label': 'Retour' }, '‹') : null,
        h('h2', {}, title),
        h('button', { class: 'icon-btn', onclick: close, 'aria-label': 'Fermer' }, '✕')),
      h('div', { class: 'body' }, content)));
  app().append(overlay);
  return close;
}

export function closeSheets() {
  app().querySelectorAll('.overlay.sheet-ov, .overlay:not(.center)').forEach((o) => o.remove());
}

export const section = (t) => h('div', { class: 'section' }, t);

export function item({ emoji, label, sub, onClick, disabled, danger, chevron = true }) {
  return h('button', { class: `item${danger ? ' danger' : ''}`, onclick: onClick, disabled: !!disabled },
    h('span', { class: 'em' }, emoji ?? '•'),
    h('span', { class: 'tx' }, h('b', {}, label), sub ? h('small', {}, sub) : null),
    chevron ? h('span', { class: 'chev' }, '›') : null);
}

export function meter(value, color) {
  return h('div', { class: 'mini-meter' }, h('i', { style: `width:${value}%;background:${color ?? colorFor(value)}` }));
}

export const colorFor = (v) => (v >= 66 ? 'var(--green)' : v >= 33 ? 'var(--orange)' : 'var(--red)');

/** Pop-up centrée. buttons = [{label, class, onClick}] ; sans bouton → « OK ». */
export function popup({ emoji, title, text, buttons, dismissable = true }) {
  const overlay = h('div', { class: 'overlay center', onclick: (ev) => { if (dismissable && ev.target === overlay) overlay.remove(); } });
  const close = () => overlay.remove();
  const btns = (buttons?.length ? buttons : [{ label: 'OK' }]).map((b) =>
    h('button', { class: `big-btn ${b.class ?? ''}`, onclick: () => { close(); b.onClick?.(); } }, b.label));
  overlay.append(h('div', { class: 'popup' },
    emoji ? h('div', { class: 'emoji' }, emoji) : null,
    title ? h('h2', {}, title) : null,
    text ? h('p', {}, text) : null,
    ...btns));
  app().append(overlay);
  return close;
}

export function confirmBox(text, onYes, yesLabel = 'Oui', danger = true) {
  popup({ text, buttons: [{ label: yesLabel, class: danger ? 'red' : 'green', onClick: onYes }, { label: 'Annuler', class: 'ghost' }] });
}
