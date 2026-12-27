import test from 'node:test';
import assert from 'node:assert/strict';
import { fields, minDarts, setupRoutes } from '../engine.mjs';
import { begin, record } from '../visit.mjs';

test('83 Rest, S17 und S10 lassen einen Stellwurf auf Tops', () => {
  const first = record(begin(83), 'S17', 'DO').state;
  const second = record(first, 'S10', 'DO').state;
  assert.deepEqual(second, { score: 56, darts: 1, start: 83, won: false });
  const [plan] = setupRoutes(second.score, 'DO', second.darts);
  assert.deepEqual(plan.path.map(f => f.name), ['S16']);
  assert.equal(plan.target.name, 'D20');
  const next = record(second, plan.path[0].name, 'DO');
  assert.deepEqual(next, { state: begin(40), result: 'new' });
  assert.equal(record(next.state, plan.target.name, 'DO').result, 'win');
});

test('Leicht erreichbare Favoriten zuerst, schwierigere Varianten zur Auswahl', () => {
  const choices = favorites => setupRoutes(56, 'DO', 1, favorites)
    .map(({ path, target }) => path[0].name + ' ' + target?.name);
  assert.equal(choices(['D18', 'D20'])[0], 'S20 D18');
  assert.equal(choices(['D16', 'D20'])[0], 'S16 D20');
  assert.equal(choices(['D25'])[0], 'S6 Bull');
  const difficult = choices(['D16']);
  assert.ok(difficult.includes('S16 D20'));
  assert.ok(difficult.includes('T8 D16'));
});

test('Kein Stellwurf bei ungültigen Werten oder bereits überworfenem Rest', () => {
  for (const args of [[0,'DO',1], [1,'DO',1], [1,'MO',3], [-3,'SO',1], [56.5,'DO',1],
    [56,'XX',1], [56,'DO',0], [56,'DO',4], [56,'DO',1.5]]) {
    assert.deepEqual(setupRoutes(...args), [], args.join(' '));
  }
});

const board = new Map(fields.map(f => [f.name, f.val]));
const doubles = new Map(fields.filter(f => /^(D|Bull)/.test(f.name)).map(f => [f.val, f.name]));

for (const mode of ['DO', 'MO', 'SO']) {
  test(mode + ' · Stellwege verbrauchen alle übrigen Darts und ersetzen nie ein Finish', () => {
    for (let score = 1; score <= 180; score++) {
      for (let darts = 1; darts <= 3; darts++) {
        const label = mode + ' ' + score + ' / ' + darts;
        const plans = setupRoutes(score, mode, darts, ['D16', 'D20', 'D25']);
        if (score === 1 || minDarts(score, mode) <= darts) {
          assert.deepEqual(plans, [], label);
          continue;
        }
        assert.ok(plans.length > 0, label);
        for (const { path, rest, target } of plans) {
          assert.equal(path.length, darts, label);
          let state = begin(score, darts);
          for (const { name, val } of path) {
            assert.equal(board.get(name), val, label);
            const next = record(state, name, mode);
            assert.equal(next.result, state.darts === 1 ? 'new' : 'next', label);
            state = next.state;
          }
          assert.deepEqual(state, begin(rest), label);
          if (doubles.has(rest)) {
            assert.equal(target?.name, doubles.get(rest), label);
            assert.equal(target.val, rest, label);
            assert.equal(record(state, target.name, mode).result, 'win', label);
          } else {
            assert.equal(target, null, label);
          }
        }
      }
    }
  });
}

test('Ohne direktes Doppel einen guten Rest für die nächste Aufnahme stellen', () => {
  const [plan] = setupRoutes(99, 'DO', 1, ['D20']);
  assert.equal(plan.path[0].name, 'T19');
  assert.equal(plan.rest, 42);
  assert.equal(plan.target, null);
  const [high] = setupRoutes(229,'DO',1);
  // 59 ist kein Feld. Bei 229 kann kein einzelner Wurf 170 Rest stellen.
  assert.equal(high.path[0].name, 'T20');
  assert.equal(high.rest, 169);
  assert.equal(high.target, null);
  const [bigFish] = setupRoutes(227,'DO',1);
  assert.equal(bigFish.rest, 167);
  assert.equal(minDarts(bigFish.rest, 'DO'), 3);
});
