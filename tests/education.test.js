import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';
import { newLife } from '../js/state.js';
import { ageUp } from '../js/engine/index.js';
import { studyHarder, enrollUniversity, enrollGraduate, dropOut } from '../js/engine/education.js';

function grow(l, rng, age) {
  while (l.age < age && l.alive) { l.pendingEvent = null; l.stats.health = 100; ageUp(l, rng); }
}

test('entrée automatique dans les étapes scolaires', () => {
  const rng = createRng(3);
  const l = newLife({}, rng);
  grow(l, rng, 6); assert.equal(l.education.stage, 'primaire');
  grow(l, rng, 11); assert.equal(l.education.stage, 'college');
  grow(l, rng, 15); assert.equal(l.education.stage, 'lycee');
});

test('bac obtenu à 18 ans avec de bonnes notes', () => {
  const rng = createRng(3);
  const l = newLife({ stats: { smarts: 90 } }, rng);
  grow(l, rng, 17);
  l.education.grades = 80;
  grow(l, rng, 18);
  assert.ok(l.education.degrees.includes('bac'));
});

test('université refusée sans bac', () => {
  const rng = createRng(3);
  const l = newLife({}, rng);
  l.age = 18;
  const msg = enrollUniversity(l, rng, 'informatique');
  assert.match(msg, /bac/i);
  assert.equal(l.education.enrolled, null);
});

test('licence obtenue après 3 ans', () => {
  const rng = createRng(4);
  const l = newLife({ stats: { smarts: 95 } }, rng);
  grow(l, rng, 18);
  l.education.degrees = ['bac'];
  l.education.stage = 'aucune';
  l.money = 1e6;
  enrollUniversity(l, rng, 'informatique');
  assert.equal(l.education.stage, 'universite');
  l.education.grades = 90;
  grow(l, rng, 21);
  assert.ok(l.education.degrees.includes('licence:informatique'));
});

test('médecine refusée sans licence, acceptée avec', () => {
  const rng = createRng(4);
  const l = newLife({ stats: { smarts: 95 } }, rng);
  l.age = 22; l.money = 1e6;
  assert.equal(l.education.enrolled, null, 'pas inscrit au départ');
  enrollGraduate(l, rng, 'medecine');
  assert.equal(l.education.enrolled, null);
  l.education.degrees = ['bac', 'licence:sciences'];
  l.education.grades = 90;
  enrollGraduate(l, rng, 'medecine');
  assert.equal(l.education.enrolled?.program, 'medecine');
});

test('travailler plus augmente notes et intelligence', () => {
  const rng = createRng(8);
  const l = newLife({ stats: { smarts: 50 } }, rng);
  l.age = 12; l.education.stage = 'college'; l.education.grades = 50;
  studyHarder(l, rng);
  assert.ok(l.education.grades > 50);
  assert.ok(l.stats.smarts >= 50);
});

test('abandon des études', () => {
  const rng = createRng(8);
  const l = newLife({}, rng);
  l.age = 16; l.education.stage = 'lycee';
  dropOut(l);
  assert.equal(l.education.stage, 'aucune');
});
