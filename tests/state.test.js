import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';
import { newLife, adjust, serialize, deserialize, addLog } from '../js/state.js';

test('newLife est déterministe avec la même graine', () => {
  const a = newLife({}, createRng(42));
  const b = newLife({}, createRng(42));
  assert.deepEqual(a, b);
});

test('stats bornées et parents créés', () => {
  const l = newLife({}, createRng(7));
  for (const v of Object.values(l.stats)) assert.ok(v >= 0 && v <= 100);
  assert.ok(l.karma >= 0 && l.karma <= 100);
  const pere = l.relations.find(r => r.type === 'pere');
  const mere = l.relations.find(r => r.type === 'mere');
  assert.ok(pere && mere);
  assert.ok(pere.bond >= 40 && pere.bond <= 100);
  assert.equal(l.age, 0);
  assert.equal(l.alive, true);
  assert.equal(l.log.length, 1);
});

test('adjust borne les stats', () => {
  const l = newLife({}, createRng(1));
  adjust(l, 'health', 500);
  assert.equal(l.stats.health, 100);
  adjust(l, 'health', -500);
  assert.equal(l.stats.health, 0);
  adjust(l, 'karma', 500);
  assert.equal(l.karma, 100);
});

test('sauvegarde aller-retour', () => {
  const l = newLife({ first: 'Éloïse' }, createRng(3));
  addLog(l, 'Un texte accentué : été');
  assert.deepEqual(deserialize(serialize(l)), l);
});

test('sauvegarde corrompue ou ancienne → null', () => {
  assert.equal(deserialize("n'importe quoi"), null);
  const l = newLife({}, createRng(3));
  l.version = 0;
  assert.equal(deserialize(serialize(l)), null);
});

test('mode Dieu : stats imposées', () => {
  const l = newLife({ stats: { smarts: 100 }, first: 'Max', gender: 'M', country: 'FR', city: 'Metz' }, createRng(9));
  assert.equal(l.stats.smarts, 100);
  assert.equal(l.person.first, 'Max');
  assert.equal(l.person.city, 'Metz');
});
