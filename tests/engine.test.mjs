// Vom Projektordner aus mit „node --test“ starten. Keine Abhängigkeiten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fields, minDarts, routes } from '../engine.mjs';

const board = new Map([['SB', 25], ['Bull', 50]]);
for (let n = 1; n <= 20; n++) {
  board.set('S' + n, n);
  board.set('D' + n, 2 * n);
  board.set('T' + n, 3 * n);
}
const finish = { DO: /^(D|Bull)/, MO: /^(D|T|Bull)/, SO: /./ };

test('Alle 62 Felder sind genau einmal vorhanden und korrekt bewertet', () => {
  assert.equal(fields.length, board.size);
  assert.deepEqual(new Map(fields.map(({ name, val }) => [name, val])), board);
});

test('Ungültige Restpunkte und unbekannte Modi liefern kein Finish', () => {
  for (const [score, mode] of [[0, 'DO'], [-1, 'MO'], [181, 'SO'], [2.5, 'DO'], [40, 'XYZ']]) {
    assert.equal(minDarts(score, mode), Infinity);
    assert.deepEqual(routes(score, mode), []);
  }
});

// Unabhängig von Empfehlungen und taktischen Filtern alle erlaubten
// Schlusswürfe um jeweils einen beliebigen Vorbereitungswurf ergänzen.
function minima(mode) {
  const best = new Map();
  let totals = new Set([...board].filter(([name]) => finish[mode].test(name)).map(([, n]) => n));
  for (let count = 1; count <= 3; count++) {
    const next = new Set();
    for (const n of totals) {
      if (!best.has(n)) best.set(n, count);
      for (const points of board.values()) next.add(n + points);
    }
    totals = next;
  }
  return best;
}

for (const mode of Object.keys(finish)) {
  test(mode + ' · 1 bis 180 Restpunkte mit jeweils 1, 2 und 3 Darts', () => {
    const expected = minima(mode);
    for (let score = 1; score <= 180; score++) {
      const min = expected.get(score) ?? Infinity;
      assert.equal(minDarts(score, mode), min, mode + ' ' + score);
      for (let darts = 1; darts <= 3; darts++) {
        const label = mode + ' ' + score + ' / ' + darts;
        const seen = new Set();
        let shortest = Infinity;
        for (const path of routes(score, mode, darts)) {
          assert.ok(path.length >= 1 && path.length <= darts, label);
          shortest = Math.min(shortest, path.length);
          let total = 0;
          for (const { name, val } of path) {
            assert.equal(val, board.get(name), label + ' ' + name);
            total += val;
          }
          assert.equal(total, score, label);
          const last = path.at(-1).name;
          assert.match(last, finish[mode], label);
          for (const dart of path.slice(0, -1)) {
            if (dart.val <= 20) assert.equal(dart.name, 'S' + dart.val, label);
          }
          // Ein Tausch der ersten beiden Darts ist keine neue Kombination.
          const key = [...path.slice(0, -1).map(d => d.name).sort(), last].join(' ');
          assert.ok(!seen.has(key), label + ' doppelt ' + key);
          seen.add(key);
        }
        assert.equal(shortest, min <= darts ? min : Infinity, label);
      }
    }
  });
}

function first(score, mode, favorites = []) {
  return routes(score, mode, 3, favorites)[0].map(d => d.name);
}

test('Typische Finishes und Unterschiede zwischen den Modi', () => {
  assert.deepEqual(first(170, 'DO'), ['T20', 'T20', 'Bull']);
  assert.deepEqual(first(100, 'DO'), ['T20', 'D20']);
  assert.deepEqual(first(60, 'DO'), ['S20', 'D20']);
  assert.deepEqual(first(60, 'MO'), ['T20']);
  assert.deepEqual(first(180, 'MO'), ['T20', 'T20', 'T20']);
  assert.deepEqual(first(25, 'SO'), ['SB']);
  assert.deepEqual(first(1, 'SO'), ['S1']);
});

test('Favoriten ändern die Reihenfolge, direkte Doppel bleiben erhalten', () => {
  for (const favs of [['D16', 'D20'], ['D20', 'D16']]) {
    assert.equal(first(52, 'DO', favs).at(-1), favs[0]);
  }
  assert.deepEqual(first(32, 'DO', ['D10']), ['D16']);
  const top = routes(67, 'DO', 3, ['D25']).slice(0, 3);
  assert.ok(top.some(path => path.at(-1).name === 'Bull'));
});

import { begin, record } from '../visit.mjs';

test('Wurf, Fehlwurf, überworfen und Rückkehr zum Anfang der Aufnahme', () => {
  const start = begin(60);
  const after = record(start, 'S20', 'DO').state;
  assert.deepEqual(after, {start:60, score:40, darts:2, won:false});
  assert.equal(record(after, 'Miss', 'DO').state.darts, 1);
  assert.deepEqual(record(after, 'T20', 'DO'), {state:start,result:'bust'});
  assert.deepEqual(record(after, 'T13', 'DO'), {state:start,result:'bust'});
  assert.equal(record(after, 'D20', 'DO').state.won, true);
  assert.equal(record(start, 'T20', 'DO').result, 'bust');
  assert.equal(record(start, 'T20', 'MO').result, 'win');
  assert.equal(record(begin(1), 'S1', 'SO').result, 'win');
  assert.equal(record(begin(25), 'SB', 'SO').result, 'win');
  assert.equal(record(begin(25), 'SB', 'MO').result, 'bust');
  assert.equal(record(begin(50), 'Bull', 'DO').result, 'win');
});

test('Neue Aufnahme zählt wieder mit drei Darts, beendetes Leg bleibt beendet', () => {
  const after = record(begin(62,1), 'T10', 'DO');
  assert.deepEqual(after,{state:begin(32), result:'new'});
  const won = record(after.state, 'D16', 'DO').state;
  assert.equal(won.won, true);
  assert.equal(record(won, 'D16', 'DO').result, 'ignored');
  assert.deepEqual(record(begin(170,1), 'Miss', 'DO').state, begin(170));
});
