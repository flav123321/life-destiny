import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';
import { newLife, makeNpc } from '../js/state.js';
import { lifeSummary, heirs, continueAs } from '../js/engine/legacy.js';

const dead = (seed = 1) => {
  const rng = createRng(seed);
  const l = newLife({ country: 'FR' }, rng);
  l.age = 80; l.alive = false; l.causeOfDeath = 'est mort de vieillesse';
  return { l, rng };
};

test('sans enfant : aucun héritier', () => {
  const { l } = dead();
  assert.deepEqual(heirs(l), []);
});

test('continuer avec un enfant', () => {
  const { l, rng } = dead(2);
  const kid = makeNpc(l, rng, { type: 'enfant', age: 50, last: l.person.last });
  const kid2 = makeNpc(l, rng, { type: 'enfant', age: 47, last: l.person.last });
  l.relations.push(kid, kid2);
  l.money = 100000;
  const next = continueAs(l, rng, kid.id);
  assert.equal(next.generation, 2);
  assert.equal(next.age, 50);
  assert.equal(next.alive, true);
  assert.equal(next.person.first, kid.first);
  assert.equal(next.money, 50000);
  assert.ok(next.relations.some((r) => r.type === 'pere' || r.type === 'mere'));
  assert.ok(next.relations.some((r) => r.type === 'frere' || r.type === 'soeur'));
});

test('ruban Riche', () => {
  const { l } = dead(3);
  l.money = 20_000_000;
  assert.equal(lifeSummary(l).ribbon.id, 'riche');
});

test('ruban Criminel', () => {
  const { l } = dead(4);
  l.record = ['vol', 'vol', 'braquage'];
  assert.equal(lifeSummary(l).ribbon.id, 'criminel');
});

test('continuer avec un vivant est refusé', () => {
  const { l, rng } = dead(5);
  l.alive = true;
  assert.equal(continueAs(l, rng, 'x'), null);
});
