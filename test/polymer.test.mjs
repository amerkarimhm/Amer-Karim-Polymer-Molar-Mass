import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import p from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

test('the repeat unit of polyethene is 28.054 g/mol', () => {
  assert.ok(Math.abs(p.molarMass('C2H4') - 28.054) < 1e-3);
});

test('brackets in a formula are multiplied out', () => {
  assert.ok(Math.abs(p.molarMass('Mg(OH)2') - 58.319) < 1e-3);
  assert.ok(Math.abs(p.molarMass('Ca(OH)2') - 74.093) < 1e-3);
});

test('the table gives the right repeat unit mass for each polymer', () => {
  assert.ok(Math.abs(p.repeatMass('pe') - 28.054) < 1e-3);
  assert.ok(Math.abs(p.repeatMass('pvc') - 62.496) < 1e-3);
  assert.ok(Math.abs(p.repeatMass('ps') - 104.152) < 1e-3);
  assert.ok(Math.abs(p.repeatMass('nylon66') - 226.32) < 1e-2);
  assert.ok(Math.abs(p.repeatMass('starch') - 162.141) < 1e-3);
});

test('a 280000 g/mol polyethene sample holds 9980.75 repeat units', () => {
  const n = p.degreeOfPolymerisation(280000, p.repeatMass('pe'));
  assert.ok(Math.abs(n - 9980.75) < 0.01);
});

test('degree and sample mass are inverses of each other', () => {
  const unit = p.repeatMass('ps');
  const mass = p.sampleMass(unit, 1200);
  assert.ok(Math.abs(p.degreeOfPolymerisation(mass, unit) - 1200) < 1e-9);
});

test('the unit table agrees with the formula of every polymer', () => {
  const rows = p.unitTable();
  assert.equal(rows.length, p.polymers.length);
  rows.forEach((row) => {
    assert.ok(Math.abs(row.unitMass - p.molarMass(row.formula)) < 1e-9, row.key);
  });
});

test('at one sample mass the lightest repeat unit gives the longest chain', () => {
  const rows = p.degreeTable(100000);
  assert.equal(rows.length, p.polymers.length);
  const sorted = rows.slice().sort((a, b) => b.degree - a.degree);
  assert.equal(sorted[0].key, 'pe');
  assert.equal(sorted[sorted.length - 1].key, 'nylon66');
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => p.degreeOfPolymerisation(0, 28), /الكتلة المولية للعينة لازم تكون أكبر من صفر/);
  assert.throws(() => p.degreeOfPolymerisation(1000, 0), /كتلة وحدة التكرار لازم تكون أكبر من صفر/);
  assert.throws(() => p.sampleMass(28, -2), /درجة البلمرة لازم تكون أكبر من صفر/);
  assert.throws(() => p.molarMass('Xx2'), /العنصر غير معروف في الصيغة/);
  assert.throws(() => p.molarMass('C2(H4'), /قوس مفتوح/);
  assert.throws(() => p.byKey('nope'), /البوليمر غير معروف/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Polymer);
  assert.ok(Math.abs(sandbox.Polymer.repeatMass('pp') - 42.081) < 1e-3);
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('Polymer.degreeOfPolymerisation'));
  assert.ok(pageSource.includes('Polymer.repeatMass'));
  assert.ok(pageSource.includes('Polymer.degreeTable'));
  assert.ok(!/12\.011/.test(pageSource), 'the page must not carry its own copy of the atomic weights');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
