import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';
import { newLife } from '../js/state.js';
import { commitCrime, prisonYearly, appeal, isBlocked, escape } from '../js/engine/crime.js';
import { CRIMES } from '../js/data/crimes.js';

const make = (seed = 1) => {
  const rng = createRng(seed);
  const l = newLife({ country: 'FR' }, rng);
  l.age = 25; l.money = 1000;
  return { l, rng };
};

test('arrestation → prison et casier', () => {
  const { l, rng } = make();
  rng.chance = () => true; // tout réussit… y compris l'arrestation
  commitCrime(l, rng, 'braquage');
  assert.ok(l.prison && l.prison.yearsLeft > 0);
  assert.ok(l.record.length >= 1);
});

test('en prison : activités bloquées, appel permis', () => {
  const { l, rng } = make(2);
  l.prison = { yearsLeft: 5, crime: 'braquage' };
  assert.ok(isBlocked(l, 'gym'));
  assert.equal(isBlocked(l, 'appeal'), null);
  assert.equal(typeof appeal(l, rng), 'string');
  assert.equal(typeof escape(l, rng), 'string');
});

test('libération quand la peine est finie', () => {
  const { l, rng } = make(3);
  l.prison = { yearsLeft: 1, crime: 'vol' };
  prisonYearly(l, rng);
  assert.equal(l.prison, null);
});

test('mort : tout est bloqué', () => {
  const { l } = make(4);
  l.alive = false;
  assert.ok(isBlocked(l, 'gym'));
  assert.ok(isBlocked(l, 'appeal'));
});

test('crimes : âge minimum respecté', () => {
  const { l, rng } = make(5);
  l.age = 8;
  assert.match(commitCrime(l, rng, 'braquage'), /ans/);
  assert.ok(CRIMES.length >= 5);
});
