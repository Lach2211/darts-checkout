// Nur echte Segmente. Das rote Bull zählt als ein Doppel und kommt genau einmal vor.
const ring = (name, factor) => Array.from({ length: 20 }, (_, i) =>
  ({ name: name + (i + 1), val: factor * (i + 1) }));
const singles = [...ring('S', 1), { name: 'SB', val: 25 }];
const doubles = [...ring('D', 2), { name: 'Bull', val: 50 }];
const triples = ring('T', 3);
export const fields = Object.freeze([...singles, ...doubles, ...triples].map(Object.freeze));

const finishes = new Map([
  ['DO', doubles],
  ['MO', [...doubles, ...triples]],
  ['SO', fields]
]);

// Vom letzten Dart her rechnen. Die Tabelle für die Übersicht ist unabhängig
// von der Sortierung, von den Lieblingsdoppeln und von taktischen Filtern.
const minimum = new Map();
for (const [mode, endings] of finishes) {
  const best = Array(181).fill(Infinity);
  for (const { val } of endings) best[val] = 1;
  for (let score = 1; score <= 120; score++) {
    if (best[score] >= 3) continue;
    for (const { val } of fields) {
      best[score + val] = Math.min(best[score + val], best[score] + 1);
    }
  }
  minimum.set(mode, best);
}

export function minDarts(score, mode) {
  if (!Number.isInteger(score) || score < 1 || score > 180) return Infinity;
  return minimum.get(mode)?.[score] ?? Infinity;
}

// Vor dem letzten Dart gleichwertige große Singles statt kleiner Doppel
// und Triple verwenden. Wie bisher nur D16, D18, D20 oder Bull als Startdoppel.
const prep = fields.filter(f => f.val > 20 || f.name[0] === 'S');
const canStart = f => f.name[0] !== 'D' || ['D16', 'D18', 'D20'].includes(f.name);
const setups = Array.from({ length: 121 }, () => []);
setups[0].push([]);
for (const [i, a] of prep.entries()) {
  if (canStart(a)) setups[a.val].push([a]);
  for (const b of prep.slice(i)) {
    if (!canStart(a) && !canStart(b)) continue;
    // Jeden Tausch der ersten beiden Würfe nur einmal erfassen.
    const first = !canStart(b) || (canStart(a) && a.val >= b.val);
    setups[a.val + b.val].push(first ? [a, b] : [b, a]);
  }
}

// Taktische Richtwerte, keine Trefferwahrscheinlichkeiten. Bei hohen Resten
// entscheidet auch, ob nach einem Single noch ein Finish möglich bleibt.
const doubleOrder = [16, 20, 8, 12, 10, 18, 4, 14, 6, 2, 15, 19, 9, 5, 13, 11, 7, 17, 3, 1];
function setupCost({ name, val }) {
  if (name === 'SB') return 15;
  if (name === 'Bull') return 50;
  if (name[0] === 'S') return (20 - val) / 25;
  if (name[0] === 'D') return 35;
  return 16 + (60 - val) / 4;
}

function endCost({ name, val }) {
  if (name === 'Bull') return 35;
  if (name === 'SB') return 6;
  if (name[0] === 'S') return -11 + (20 - val) / 10;
  if (name[0] === 'D') return doubleOrder.indexOf(val / 2);
  return 9 + (60 - val) / 5;
}

function losesFinish(score, mode, first) {
  if (first.name[0] !== 'T' || score > (mode === 'DO' ? 130 : 140)) return false;
  return minDarts(score - first.val / 3, mode) > 2;
}

// Gängige Wege bei mehreren ähnlich attraktiven Kombinationen. Die Werte
// beeinflussen nur die Reihenfolge bereits geprüfter, legaler Routen.
const preferred = {
  61: 'T15 D8', 62: 'T10 D16', 63: 'T13 D12', 64: 'T16 D8',
  65: 'SB D20', 66: 'T10 D18', 67: 'T17 D8', 68: 'T20 D4',
  69: 'T19 D6', 70: 'T18 D8', 71: 'T13 D16', 72: 'T16 D12',
  73: 'T19 D8', 74: 'T14 D16', 75: 'T17 D12', 76: 'T20 D8',
  77: 'T19 D10', 78: 'T18 D12', 79: 'T13 D20', 80: 'T20 D10',
  81: 'T19 D12', 82: 'T14 D20', 83: 'T17 D16', 84: 'T20 D12',
  85: 'T15 D20', 86: 'T18 D16', 87: 'T17 D18', 88: 'T16 D20',
  89: 'T19 D16', 90: 'T18 D18', 99: 'T19 S10 D16',
  101: 'T20 S9 D16', 104: 'T18 S18 D16', 107: 'T19 S10 D20',
  110: 'T20 S10 D20', 113: 'T19 S16 D20', 115: 'T19 S18 D20',
  119: 'T19 T10 D16', 120: 'T20 S20 D20', 121: 'T20 T11 D14', 122: 'T18 T20 D4',
  123: 'T19 T16 D9', 124: 'T20 T16 D8', 125: 'SB T20 D20',
  126: 'T19 T19 D6', 127: 'T20 T17 D8', 128: 'T18 T14 D16',
  129: 'T19 T16 D12', 130: 'T20 T18 D8', 132: 'Bull T14 D20',
  135: 'Bull T15 D20', 137: 'T20 T19 D10', 139: 'T20 T13 D20',
  140: 'T20 T20 D10', 142: 'T20 T14 D20',
  145: 'T20 T15 D20', 150: 'T20 T18 D18'
};

function rate(score, mode, darts, setup, last) {
  const path = [...setup, last];
  let cost = endCost(last);
  for (const f of setup) cost += setupCost(f);
  const choice = mode === 'DO' && preferred[score];
  if (setup.length === 2) {
    const [a, b] = setup;
    const reverse = choice && choice === b.name + ' ' + a.name + ' ' + last.name;
    const safer = b.name[0] === 'T' && losesFinish(score, mode, a) && !losesFinish(score, mode, b);
    if (canStart(b) && (reverse || safer)) {
      path[0] = b;
      path[1] = a;
    }
    if (losesFinish(score, mode, path[0])) cost += 12;
  }
  if (choice && path.map(f => f.name).join(' ') === choice) cost = -100;
  // Bei 61–70 mit nur zwei Darts besteht nach dem Single noch die Chance
  // aufs Bull, z. B. T20 → D5 bzw. S20 → Bull bei 70 Rest.
  if (mode === 'DO' && darts === 2 && score > 60 && path[0].name[0] === 'T' &&
      score - path[0].val / 3 === 50) cost = -110;
  return { path, cost };
}

export function routes(score, mode, darts = 3, favorites = []) {
  if (!Number.isInteger(darts) || darts < 1 || darts > 3 || minDarts(score, mode) > darts) return [];
  const ranked = [];
  for (const last of finishes.get(mode)) {
    for (const setup of setups[score - last.val] ?? []) {
      if (setup.length < darts) ranked.push(rate(score, mode, darts, setup, last));
    }
  }
  ranked.sort((a, b) => a.path.length - b.path.length || a.cost - b.cost);
  const paths = ranked.map(r => r.path);
  const top = new Set();

  // Ein direktes Finish bleibt vorn. Danach pro Wunschdoppel der beste
  // passende Weg in der gewählten Reihenfolge. D25 ist der alte Speicherwert.
  if (paths[0]?.length === 1) top.add(paths[0]);
  for (const favorite of favorites) {
    if (top.size >= 3) break;
    const target = favorite === 'D25' ? 'Bull' : favorite;
    const hit = paths.find(p => p.at(-1).name === target);
    if (hit) top.add(hit);
  }
  // Unter den besten gleich langen Optionen verschiedene Schlussfelder zeigen.
  while (top.size < 3 && top.size < paths.length) {
    const next = paths.find(p => !top.has(p));
    const used = new Set([...top].map(p => p.at(-1)));
    top.add(paths.find(p => p.length === next.length && !used.has(p.at(-1))) ?? next);
  }
  return [...top, ...paths.filter(p => !top.has(p))];
}

// Für jede Punktesumme den einfachsten Stellweg mit genau 1–3 Darts
// vorberechnen. Auch Doppel als Stellwurf zulassen, z. B. D11 für 22 Punkte.
const setupTotals = [new Map([[0, {path:[], cost:0}]])];
for (let n = 1; n <= 3; n++) {
  const best = new Map();
  for (const [points, partial] of setupTotals[n-1]) {
    for (const field of prep) {
      const sum = points + field.val;
      const cost = partial.cost + setupCost(field);
      if (best.has(sum) && best.get(sum).cost <= cost) continue;
      // Schmale Felder zuerst. Nach einem Single lässt sich noch umplanen.
      const path = [...partial.path, field].sort((a,b) => b.val - a.val);
      best.set(sum, {path, cost});
    }
  }
  setupTotals.push(best);
}

export function setupRoutes(score, mode, darts, favorites = []) {
  if (!finishes.has(mode) || !Number.isInteger(score) || score < 2 || score > 999 ||
      !Number.isInteger(darts) || darts < 1 || darts > 3 || minDarts(score,mode) <= darts) return [];
  const totals = setupTotals[darts];
  const options = [];
  for (const target of doubles) {
    const setup = totals.get(score - target.val);
    if (!setup) continue;
    const rank = favorites.indexOf(target.name === 'Bull' ? 'D25' : target.name);
    const narrow = setup.path.filter(d => d.name[0] !== 'S' || d.name === 'SB').length;
    options.push({path:setup.path, rest:target.val, target, rank, narrow,
      cost:setup.cost + 1.5 * endCost(target)});
  }
  if (options.length) {
    // Unter den erreichbaren Favoriten zuerst große Singles, bei gleich
    // vielen schmalen Feldern die persönliche Reihenfolge entscheiden lassen.
    options.sort((a,b) => {
      if ((a.rank >= 0) !== (b.rank >= 0)) return a.rank >= 0 ? -1 : 1;
      if (a.rank >= 0) return a.narrow - b.narrow || a.rank - b.rank;
      return a.cost - b.cost;
    });
    // Bei anspruchsvollen Favoriten auch einen einfachen Weg sichtbar lassen.
    const easy = options.findIndex(o => !o.narrow && o.target.name !== 'Bull');
    if (easy > 2) options.splice(2, 0, options.splice(easy,1)[0]);
    return options.map(({path,rest,target}) => ({path,rest,target}));
  }

  // Wenn kein Doppel direkt übrig bleiben kann, Bogeys vermeiden.
  // Bei gleich kurzen Finishes ein großes Single zum Lieblingsdoppel vorziehen.
  const possible = [];
  const desired = favorites.map(name => doubles.find(d =>
    d.name === (name === 'D25' ? 'Bull' : name))).filter(Boolean);
  for (const [sum, {path}] of totals) {
    const rest = score - sum;
    if (rest < 2) continue;
    const needed = minDarts(rest, mode);
    const rank = desired.findIndex(d => rest > d.val && rest <= d.val + 20);
    possible.push({path, rest, target:null, needed, rank:rank < 0 ? Infinity : rank});
  }
  possible.sort((a,b) => a.needed - b.needed || a.rank - b.rank || a.rest - b.rest);
  return possible.slice(0,3).map(({path,rest,target}) => ({path,rest,target}));
}
