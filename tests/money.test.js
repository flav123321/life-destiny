import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';
import { newLife } from '../js/state.js';
import { spend, takeLoan, moneyYearly } from '../js/engine/money.js';

test('dépense refusée au-delà du solde', () => {
  const l = newLife({}, createRng(1));
  l.money = 100;
  assert.equal(spend(l, 101), false);
  assert.equal(l.money, 100);
  assert.equal(spend(l, 40), true);
  assert.equal(l.money, 60);
});

test('prêt : argent reçu puis remboursé', () => {
  const l = newLife({ country: 'FR' }, createRng(1));
  l.age = 25; l.money = 0;
  takeLoan(l, 3000, 2);
  assert.equal(l.money, 3000);
  assert.equal(l.loans.length, 1);
  moneyYearly(l);
  assert.ok(l.money < 3000);
  moneyYearly(l);
  assert.equal(l.loans.length, 0);
});

test('pas de prêt pour un mineur', () => {
  const l = newLife({}, createRng(1));
  l.age = 15;
  assert.match(takeLoan(l, 1000, 2), /18/);
  assert.equal(l.loans.length, 0);
});
