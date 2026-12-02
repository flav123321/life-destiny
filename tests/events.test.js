import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';
import { newLife } from '../js/state.js';
import { ageUp } from '../js/engine/index.js';
import { EVENTS } from '../js/data/events.js';
import { eventsYearly, resolveEvent, triggerEvent } from '../js/engine/events.js';

test('au moins 60 événements bien formés', () => {
  assert.ok(EVENTS.length >= 60, `seulement ${EVENTS.length}`);
  assert.equal(new Set(EVENTS.map((e) => e.id)).size, EVENTS.length);
  const rng = createRng(1);
  for (const ev of EVENTS) {
    assert.ok(ev.minAge <= ev.maxAge, ev.id);
    const l = newLife({}, rng);
    l.age = ev.minAge;
    if (!ev.when || ev.when(l)) {
      const t = ev.text(l, rng);
      assert.ok(typeof t === 'string' && t.length > 0, ev.id);
    }
    assert.ok(ev.choices || ev.apply, ev.id);
  }
});

test('un événement à choix bloque Vieillir, puis se résout', () => {
  const rng = createRng(2);
  const l = newLife({}, rng);
  l.age = 20;
  const ev = EVENTS.find((e) => e.choices && e.minAge <= 20 && e.maxAge >= 20 && !e.when);
  triggerEvent(l, rng, ev);
  assert.ok(l.pendingEvent);
  assert.deepEqual(ageUp(l, rng), []);
  assert.equal(l.age, 20);
  const msg = resolveEvent(l, rng, 0);
  assert.equal(typeof msg, 'string');
  assert.equal(l.pendingEvent, null);
});

test('when faux → jamais tiré', () => {
  const rng = createRng(3);
  const l = newLife({}, rng);
  l.age = 30;
  const conditional = EVENTS.filter((e) => e.when);
  assert.ok(conditional.length > 0);
  for (const ev of conditional) ev._saved = ev.when;
  for (const ev of conditional) ev.when = () => false;
  for (let i = 0; i < 200; i++) {
    l.pendingEvent = null;
    l.log.push({ age: l.age, lines: [] });
    eventsYearly(l, rng);
    if (l.pendingEvent) assert.ok(!conditional.some((e) => e.id === l.pendingEvent.id));
  }
  for (const ev of conditional) ev.when = ev._saved;
});

test('choix hors limites refusé', () => {
  const rng = createRng(4);
  const l = newLife({}, rng);
  assert.match(resolveEvent(l, rng, 0), /aucun/i);
});

test('30 vies complètes simulées sans erreur', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const rng = createRng(seed * 97);
    const l = newLife({}, rng);
    let guard = 0;
    while (l.alive && guard++ < 200) {
      if (l.pendingEvent) resolveEvent(l, rng, rng.int(0, l.pendingEvent.choices.length - 1));
      ageUp(l, rng);
    }
    assert.equal(l.alive, false, `seed ${seed}`);
    assert.ok(Number.isFinite(l.money), `argent invalide seed ${seed}`);
  }
});
