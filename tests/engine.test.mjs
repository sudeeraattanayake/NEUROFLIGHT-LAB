import test from 'node:test';
import assert from 'node:assert/strict';
import {Lab, CFG, architecture, makeGenome, forward, mutate, cross, rng} from '../engine.mjs';

test('10 hidden layers, 80 hidden neurons, and 705 trainable parameters', () => {
  const g = makeGenome(rng(123));
  assert.deepEqual(architecture, [5, ...Array(10).fill(8), 1]);
  assert.equal(g.weights.flat(2).length + g.biases.flat().length + g.outputWeights.length + 1, 705);
  assert.equal(g.weights.length, 10);
  assert.equal(g.weights[0][0].length, 5);
  assert.ok(g.weights.slice(1).every(layer => layer.length === 8 && layer.every(row => row.length === 8)));
});

test('forward pass returns all real activations and bounded decision', () => {
  const g = makeGenome(rng(456));
  const result = forward(g, [0.2, -0.3, 0.6, 0.1, 0.4]);
  assert.equal(result.hiddenLayers.length, CFG.DEPTH);
  assert.ok(result.hiddenLayers.every(layer => layer.length === 8 && layer.every(v => Number.isFinite(v) && Math.abs(v) <= 1)));
  assert.ok(result.output >= 0 && result.output <= 1);
});

test('crossover and mutation preserve architecture', () => {
  const random = rng(123);
  const a = makeGenome(random), b = makeGenome(random);
  const child = mutate(cross(a, b, random), 0.15, random);
  assert.equal(child.weights.length, 10);
  assert.equal(child.outputWeights.length, 8);
  assert.ok(Number.isFinite(forward(child, [0,0,0,0,0]).output));
});

test('seeded training completes eight generations and reaches the evaluation limit', () => {
  const lab = new Lab();
  let ticks = 0;
  while (lab.generation <= 8 && ticks++ < 100_000) lab.step();
  assert.equal(lab.history.length, 8);
  assert.equal(lab.record, 80);
  assert.ok(lab.champion);
  console.log('Best score by generation:', lab.history.map(d => d.best).join(', '));
});
