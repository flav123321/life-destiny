import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';
import { newLife } from '../js/state.js';
import { gym, buyAsset, sellAsset, drivingTest, emigrate, lottery, casino, vacation, plasticSurgery, library, meditate } from '../js/engine/activities.js';
import { ASSETS } from '../js/data/assets.js';

const make = (age = 25, seed = 1) => {
  const rng = createRng(seed);
  const l = newLife({ country: 'FR', stats: { health: 50, smarts: 80 } }, rng);
  l.age = age; l.money = 0;
  return { l, rng };
};

test('salle de sport interdite avant 12 ans', () => {
  const { l, rng } = make(8);
  assert.match(gym(l, rng), /12/);
});

test('salle de sport augmente la santé', () => {
  const { l, rng } = make(20);
  l.stats.health = 50;
  gym(l, rng);
  assert.ok(l.stats.health > 50);
});

test('achat refusé sans argent, vente rend la valeur', () => {
  const { l, rng } = make(30);
  const car = ASSETS.find((a) => a.kind === 'voiture');
  assert.match(buyAsset(l, rng, car.id), /assez/);
  assert.equal(l.assets.length, 0);
  l.money = 1e7;
  buyAsset(l, rng, car.id);
  assert.equal(l.assets.length, 1);
  const before = l.money;
  const a = l.assets[0];
  sellAsset(l, a.id);
  assert.equal(l.money, before + a.value);
  assert.equal(l.assets.length, 0);
});

test('permis de conduire', () => {
  const { l, rng } = make(18);
  l.money = 1e5;
  for (let i = 0; i < 20 && !l.flags.license; i++) drivingTest(l, rng);
  assert.equal(l.flags.license, true);
});

test('émigrer change de pays et convertit l\'argent', () => {
  const { l, rng } = make(30);
  l.money = 10000;
  emigrate(l, rng, 'JP');
  assert.equal(l.person.country, 'JP');
  assert.ok(l.money > 10000 * 10);
});

test('les jeux d\'argent sont réservés aux adultes', () => {
  const { l, rng } = make(15);
  l.money = 1000;
  assert.match(lottery(l, rng), /18/);
  assert.match(casino(l, rng, 100), /18/);
});

test('autres activités renvoient un message', () => {
  const { l, rng } = make(30);
  l.money = 1e6;
  for (const f of [vacation, plasticSurgery, library, meditate]) assert.equal(typeof f(l, rng), 'string');
});
