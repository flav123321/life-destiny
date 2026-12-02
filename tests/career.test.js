import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';
import { newLife } from '../js/state.js';
import { ageUp } from '../js/engine/index.js';
import { JOBS } from '../js/data/jobs.js';
import { applyJob, listJobs, askPromotion, quitJob, retire } from '../js/engine/career.js';

const adult = (seed = 1, stats = {}) => {
  const rng = createRng(seed);
  const l = newLife({ country: 'FR', stats: { smarts: 90, looks: 90, health: 100, ...stats } }, rng);
  l.age = 25;
  return { l, rng };
};

test('au moins 40 métiers, ids uniques', () => {
  assert.ok(JOBS.length >= 40);
  assert.equal(new Set(JOBS.map((j) => j.id)).size, JOBS.length);
});

test('médecin refusé sans diplôme de médecine', () => {
  const { l, rng } = adult();
  const msg = applyJob(l, rng, 'medecin');
  assert.equal(l.job, null);
  assert.match(msg, /diplôme|études/i);
});

test('médecin accepté avec le diplôme', () => {
  const { l, rng } = adult(2);
  l.education.degrees = ['bac', 'licence:sciences', 'medecine'];
  for (let i = 0; i < 20 && !l.job; i++) applyJob(l, rng, 'medecin');
  assert.equal(l.job?.id, 'medecin');
});

test('salaire versé après impôts', () => {
  const { l, rng } = adult(3);
  for (let i = 0; i < 20 && !l.job; i++) applyJob(l, rng, 'caissier');
  assert.ok(l.job);
  l.job.performance = 80;
  l.money = 0;
  const salary = l.job.salary;
  l.loans = [];
  ageUp(l, rng);
  // Le salaire net est 75 % (impôt FR 25 %) ; les événements peuvent ajouter/retirer un peu.
  assert.ok(l.money > 0);
  assert.ok(Math.abs(l.money - Math.round(salary * 0.75)) <= salary * 0.3);
});

test('performance nulle → licenciement', () => {
  const { l, rng } = adult(4);
  for (let i = 0; i < 20 && !l.job; i++) applyJob(l, rng, 'caissier');
  l.job.performance = 0;
  l.flags.noEvents = true;
  ageUp(l, rng);
  assert.equal(l.job, null);
});

test('liste des offres non vide pour un adulte', () => {
  const { l, rng } = adult(5);
  assert.ok(listJobs(l, rng).length >= 5);
});

test('promotion avec bonne performance', () => {
  const { l, rng } = adult(6);
  for (let i = 0; i < 20 && !l.job; i++) applyJob(l, rng, 'caissier');
  l.job.performance = 95; l.job.years = 3;
  const s = l.job.salary;
  let promoted = false;
  for (let i = 0; i < 10 && !promoted; i++) { askPromotion(l, rng); promoted = l.job.level > 0; l.job.performance = 95; }
  assert.ok(promoted);
  assert.ok(l.job.salary > s);
});

test('démission et retraite', () => {
  const { l, rng } = adult(7);
  for (let i = 0; i < 20 && !l.job; i++) applyJob(l, rng, 'caissier');
  quitJob(l);
  assert.equal(l.job, null);
  for (let i = 0; i < 20 && !l.job; i++) applyJob(l, rng, 'caissier');
  assert.match(retire(l), /60/);
  l.age = 62;
  retire(l);
  assert.equal(l.retired, true);
  assert.ok(l.pension > 0);
});
