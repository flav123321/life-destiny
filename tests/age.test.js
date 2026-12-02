import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';
import { newLife } from '../js/state.js';
import { ageUp } from '../js/engine/index.js';
import { checkDeath, visitDoctor } from '../js/engine/health.js';

test('ageUp fait avancer âge, année et proches', () => {
  const rng = createRng(5);
  const l = newLife({}, rng);
  const y = l.year;
  const pere = l.relations.find((r) => r.type === 'pere');
  const a = pere.age;
  ageUp(l, rng);
  assert.equal(l.age, 1);
  assert.equal(l.year, y + 1);
  assert.equal(pere.age, a + 1);
  assert.equal(l.log.at(-1).age, 1);
});

test('santé à 0 → mort', () => {
  const rng = createRng(5);
  const l = newLife({}, rng);
  l.age = 40;
  l.stats.health = 0;
  assert.equal(checkDeath(l, rng), true);
  assert.equal(l.alive, false);
  assert.ok(l.causeOfDeath);
});

test('personne ne dépasse 120 ans', () => {
  const rng = createRng(11);
  const l = newLife({}, rng);
  for (let i = 0; i < 130 && l.alive; i++) {
    if (l.pendingEvent) l.pendingEvent = null;
    ageUp(l, rng);
  }
  assert.equal(l.alive, false);
  assert.ok(l.age <= 120);
});

test('ageUp sur une vie morte ne change rien', () => {
  const rng = createRng(5);
  const l = newLife({}, rng);
  l.alive = false;
  assert.deepEqual(ageUp(l, rng), []);
  assert.equal(l.age, 0);
});

test('médecin : coûte et peut guérir', () => {
  const rng = createRng(2);
  const l = newLife({}, rng);
  l.age = 30; l.money = 100000;
  l.flags.illnesses = ['grippe'];
  let cured = false;
  for (let i = 0; i < 10 && !cured; i++) { visitDoctor(l, rng); cured = l.flags.illnesses.length === 0; }
  assert.ok(cured);
  assert.ok(l.money < 100000);
});

test('espérance de vie réaliste pour un joueur passif', async () => {
  const { resolveEvent } = await import('../js/engine/events.js');
  const ages = [];
  for (let s = 1; s <= 100; s++) {
    const rng = createRng(s * 31);
    const l = newLife({}, rng);
    let g = 0;
    while (l.alive && g++ < 200) {
      if (l.pendingEvent) resolveEvent(l, rng, 0);
      ageUp(l, rng);
    }
    ages.push(l.age);
  }
  ages.sort((a, b) => a - b);
  assert.ok(ages[50] >= 65, `médiane ${ages[50]}`);
  assert.ok(ages.filter((a) => a < 40).length <= 5, `${ages.filter((a) => a < 40).length} morts avant 40 ans`);
});
