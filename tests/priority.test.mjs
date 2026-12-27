import test from 'node:test';
import assert from 'node:assert/strict';
import { routes, minDarts, singleFor, fields, setupRoutes } from '../engine.mjs';
import { begin, record, singlePreview } from '../visit.mjs';

const names = path => path.map(dart => dart.name);

test('87 Rest · T17 D18 hat Vorrang vor drei Darts auf D16', () => {
  const paths = routes(87, 'DO', 3, ['D16', 'D18', 'D20']);
  assert.deepEqual(names(paths[0]), ['T17', 'D18']);
  assert.ok(paths.some(p => p.length === 3 && p.at(-1).name === 'D16'));
  assert.equal(routes(87, 'DO', 3, ['D16'])[0].length, 2);
});

test('Alle Modi · die komplette Liste ist nach Dartzahl sortiert', () => {
  for (const mode of ['DO', 'MO', 'SO']) {
    for (let score = 1; score <= 180; score++) {
      for (let darts = 1; darts <= 3; darts++) {
        const paths = routes(score, mode, darts, ['D16', 'D18', 'D20']);
        const min = minDarts(score, mode);
        const label = mode + ' · ' + score + ' Rest · ' + darts + ' Darts';
        assert.equal(paths[0]?.length, min <= darts ? min : undefined, label);
        assert.ok(paths.every((p,i) => !i || paths[i-1].length <= p.length), label);
      }
    }
  }
});

test('Bei gleich kurzen Wegen gilt die Favoritenreihenfolge inklusive Bull', () => {
  for (const order of [['D25', 'D20'], ['D20', 'D25']]) {
    const [best] = routes(67, 'DO', 3, order);
    assert.equal(best.length, 2);
    assert.equal(best.at(-1).name, order[0] === 'D25' ? 'Bull' : 'D20');
  }
});

test('122 auf D4 · S18 lässt T18 Bull offen, S19 und S20 kosten das Finish', () => {
  const [best] = routes(122, 'DO', 3, ['D4']);
  assert.deepEqual(names(best), ['T18', 'T20', 'D4']);
  assert.equal(minDarts(122 - 18, 'DO'), 2);
  assert.equal(minDarts(122 - 19, 'DO'), 3);
  assert.equal(minDarts(122 - 20, 'DO'), 3);
});


test('87 · bei zwei Singles bleibt über die 20 noch Bull', () => {
  const start = begin(87);
  const [first] = routes(87, 'DO');
  const firstMiss = singlePreview(start, first[0], 'DO');
  assert.equal(firstMiss.single.name, 'S17');
  assert.equal(firstMiss.score, 70);
  assert.deepEqual(names(firstMiss.plan.path), ['T20','D5']);
  const after = record(start, 'S17', 'DO').state;
  const secondMiss = singlePreview(after, firstMiss.plan.path[0], 'DO');
  assert.equal(secondMiss.single.name, 'S20');
  assert.equal(secondMiss.score, 50);
  assert.deepEqual(names(secondMiss.plan.path), ['Bull']);
  assert.deepEqual(start, begin(87));
});

test('Vorschau berücksichtigt Favoriten und unterscheidet Stellen vom Finish', () => {
  const favs = ['D16','D18','D20'];
  const [first] = routes(83, 'DO', 3, favs);
  const firstMiss = singlePreview(begin(83), first[0], 'DO', favs);
  assert.deepEqual(names(firstMiss.plan.path), ['T10','D18']);
  const secondMiss = singlePreview(begin(66,2), firstMiss.plan.path[0], 'DO', favs);
  assert.equal(secondMiss.score,56);
  assert.deepEqual(names(secondMiss.plan.path), ['S20']);
  assert.equal(secondMiss.plan.rest,36);
  assert.equal(secondMiss.plan.target.name,'D18');
  assert.deepEqual(names(routes(70,'DO',2,favs)[0]), ['T10','D20']);
  assert.deepEqual(names(routes(70,'DO',2)[0]), ['T20','D5']);
});

test('82 · äußeres Bull lässt 57, ohne Favorit ändert die Dartzahl das Ziel', () => {
  const [first] = routes(82, 'DO', 3);
  assert.deepEqual(names(first), ['Bull','D16']);
  const miss = singlePreview(begin(82),first[0],'DO');
  assert.equal(miss.single.name, 'SB');
  assert.equal(miss.score, 57);
  assert.deepEqual(names(miss.plan.path), ['S17','D20']);
  assert.deepEqual(names(routes(82,'DO',2)[0]), ['T14','D20']);
  assert.deepEqual(names(routes(82,'DO',2,['D16'])[0]), ['Bull','D16']);
});

test('Zweiter Dart · nach T18 bei 122 lässt S18 noch Bull', () => {
  const [path] = routes(122,'DO',3);
  assert.deepEqual(names(path), ['T18','T18','D7']);
  const after = record(begin(122),path[0].name,'DO').state;
  assert.deepEqual(names(singlePreview(after,path[1],'DO').plan.path), ['Bull']);
});

test('Single, Doppel, Triple, Bull sowie Überwerfen und letzte Darts', () => {
  for (const field of fields) {
    const single = singleFor(field);
    if (field.name[0] === 'S') assert.equal(single,null);
    else assert.equal(single.name,field.name === 'Bull' ? 'SB' : 'S'+field.name.slice(1));
  }
  assert.equal(singlePreview(begin(2),routes(2,'DO')[0][0],'DO').result,'bust');
  const last = singlePreview(begin(102,1),setupRoutes(102,'DO',1,['D16'])[0].path[0],'DO',['D16']);
  assert.equal(last.score,82);
  assert.equal(last.result,'new');
  assert.equal(last.plan,undefined);
});

test('Alle Modi · Single-Vorschau entspricht der Eingabe, auch beim Stellen', () => {
  const favs = ['D16','D18','D20'];
  for (const mode of ['DO','MO','SO']) {
    for (let score=1; score<=180; score++) for (let darts=1; darts<=3; darts++) {
      const first = routes(score,mode,darts,favs)[0] ?? setupRoutes(score,mode,darts,favs)[0]?.path;
      if (!first) continue;
      const aim = first[0];
      const preview = singlePreview(begin(score,darts),aim,mode,favs);
      if (aim.name[0] === 'S') { assert.equal(preview,null); continue; }
      const hit = aim.name === 'Bull' ? 'SB' : 'S'+aim.name.slice(1);
      const next = record(begin(score,darts),hit,mode);
      assert.equal(preview.result,next.result);
      assert.equal(preview.score,next.state.score);
      if (next.result !== 'next') continue;
      const rest = next.state.score;
      const path = routes(rest,mode,darts-1,favs)[0];
      if (path) {
        assert.deepEqual(preview.plan.path,path);
        assert.equal(preview.plan.rest,0);
      } else {
        assert.deepEqual(preview.plan,setupRoutes(rest,mode,darts-1,favs)[0]);
      }
    }
  }
});
