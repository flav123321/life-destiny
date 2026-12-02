import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';
import { newLife } from '../js/state.js';
import { giveGift, findDate, startDating, propose, marry, tryForBaby, divorce, makeFriend, adoptPet, spendTime, askMoney } from '../js/engine/relations.js';
import { relativesYearly } from '../js/engine/health.js';
import { PETS } from '../js/data/pets.js';

const adult = (seed = 1) => {
  const rng = createRng(seed);
  const l = newLife({ country: 'FR', stats: { looks: 90, happiness: 50 } }, rng);
  l.age = 28; l.money = 1e6;
  return { l, rng };
};

test('cadeau : coûte et améliore la relation', () => {
  const { l, rng } = adult();
  const mere = l.relations.find((r) => r.type === 'mere');
  mere.bond = 50;
  const m = l.money;
  giveGift(l, rng, mere.id);
  assert.ok(l.money < m);
  assert.ok(mere.bond > 50);
});

test('rencontre → couple → fiançailles → mariage → bébé', () => {
  const { l, rng } = adult(2);
  const c = findDate(l, rng);
  assert.ok(c.first);
  startDating(l, c);
  const p = l.relations.find((r) => r.type === 'partenaire');
  assert.ok(p);
  p.bond = 100;
  for (let i = 0; i < 20 && p.type !== 'fiance'; i++) propose(l, rng, p.id);
  assert.equal(p.type, 'fiance');
  marry(l, p.id);
  assert.equal(p.type, 'conjoint');
  let kid = null;
  for (let i = 0; i < 20 && !kid; i++) { tryForBaby(l, rng); kid = l.relations.find((r) => r.type === 'enfant'); }
  assert.ok(kid);
  assert.equal(kid.age, 0);
});

test('divorce : la moitié de l\'argent part', () => {
  const { l, rng } = adult(3);
  const c = findDate(l, rng);
  startDating(l, c);
  const p = l.relations.find((r) => r.type === 'partenaire');
  p.type = 'conjoint';
  l.money = 1000;
  divorce(l, rng, p.id);
  assert.equal(l.money, 500);
  assert.equal(p.type, 'ex');
});

test('les parents meurent au plus tard à 120 ans', () => {
  const { l, rng } = adult(4);
  const pere = l.relations.find((r) => r.type === 'pere');
  pere.age = 119;
  relativesYearly(l, rng);
  assert.equal(pere.alive, false);
});

test('animaux exotiques disponibles et adoptables', () => {
  const { l, rng } = adult(5);
  assert.ok(PETS.some((p) => p.exotic));
  const tigre = PETS.find((p) => p.id === 'tigre');
  adoptPet(l, rng, 'tigre');
  const pet = l.relations.find((r) => r.type === 'animal');
  assert.equal(pet.species, 'tigre');
  assert.ok(l.money < 1e6);
  assert.ok(tigre);
});

test('se faire un ami, passer du temps, demander de l\'argent', () => {
  const { l, rng } = adult(6);
  makeFriend(l, rng);
  const ami = l.relations.find((r) => r.type === 'ami');
  assert.ok(ami);
  const b = ami.bond;
  spendTime(l, rng, ami.id);
  assert.ok(ami.bond >= b);
  const mere = l.relations.find((r) => r.type === 'mere');
  mere.money = 1000; mere.bond = 100;
  const msg = askMoney(l, rng, mere.id);
  assert.equal(typeof msg, 'string');
});
