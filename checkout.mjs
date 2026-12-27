import { begin, record, singlePreview } from './visit.mjs';
import { routes, minDarts, setupRoutes } from './engine.mjs';
import { mountBoard } from './board.mjs';

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const icon = (id, css='') => `<svg aria-hidden="true" class="i ${css}"><use href="#${id}"/></svg>`;
const modes = { DO:'Double Out', MO:'Master Out', SO:'Straight Out' };
const isMode = m => typeof m === 'string' && Object.hasOwn(modes, m);
const doubles = [...Array.from({ length:20 }, (_,i) => 'D'+(20-i)), 'D25'];
const display = name => name === 'D25' ? 'Bull' : name;
const asName = name => name === 'Bull' ? 'D25' : name;
const dartLabel = n => n === 1 ? '1 Dart' : n + ' Darts';
const mobile = matchMedia('(max-width:900px), (max-width:1200px) and (max-height:540px)');
const dialog = $('dialog');
const content = $('content');
const prefix = 'darts-checkout:';

// Migrate the original keys without writing to other projects on this origin.
function read(key, fallback, legacy = false) {
  try {
    let raw = localStorage.getItem(prefix + key);
    if (raw === null && legacy) {
      raw = localStorage.getItem(key);
      if (key === 'mode') return raw || fallback;
    }
    return raw === null ? fallback : JSON.parse(raw);
  } catch { return fallback; }
}
function save(key, data) {
  try { localStorage.setItem(prefix + key, JSON.stringify(data)); } catch { /* private browsing */ }
}
const savedMode = read('mode','DO',true);
let mode = isMode(savedMode) ? savedMode : 'DO';
const savedFavs = read('favorites',[],true);
let favorites = [...new Set(Array.isArray(savedFavs) ? savedFavs.map(asName).filter(f => doubles.includes(f)) : [])].slice(0,3);
const savedHistory = read('history',[]);
let history = (Array.isArray(savedHistory) ? savedHistory : []).filter(item =>
  item && Number.isInteger(item.score) && item.score > 0 && item.score <= 999 &&
  [1,2,3].includes(item.darts) && isMode(item.mode)).slice(0,20);
let state = begin(121);
const undo = [];
let plans = [], selected = 0, replace = true, entryTimer, toastTimer;
const board = mountBoard($('board'), name => { if (!mobile.matches && !dialog.open) hit(name); });
$('board').addEventListener('click', () => { if (mobile.matches && !dialog.open) showBoard(); });
$('mobileBoard').onclick = () => showBoard();

function notify(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2450);
}
function remember() {
  const {score,darts} = state;
  if (!score || state.won || !darts) return;
  history = history.filter(h => !(h.score === score && h.mode === mode && h.darts === darts));
  history.unshift({score,mode,darts});
  history.length = Math.min(history.length,20);
  save('history', history);
}
function stopEntry() {
  clearTimeout(entryTimer);
  replace = true;
}
function setScore(score, darts, track = true) {
  stopEntry();
  undo.length = 0;
  state = begin(score,darts);
  if (track) remember();
  recalculate();
}
function input(key) {
  let s = String(state.score || '');
  if (key === 'C') s = '';
  else if (key === 'Backspace') s = s.slice(0,-1);
  else {
    if (replace || s.length >= 3 || state.won) s = '';
    s += key;
  }
  $('toast').hidden = true;
  setScore(Number(s), undo.length || state.won || key === 'C' ? 3 : state.darts, false);
  replace = s.length === 3;
  if (replace) { remember(); return; }
  // No Enter needed. After a pause the next digit starts a new entry.
  entryTimer = setTimeout(() => { replace = true; remember(); }, 2300);
}
function recalculate(continueWith = null) {
  const {score,darts} = state;
  plans = routes(score,mode,darts,favorites).map(path => ({path,rest:0,target:null}));
  if (!plans.length) plans = setupRoutes(score,mode,darts,favorites);
  selected = 0;
  if (continueWith?.path.length && plans.length && !!continueWith.rest === !!plans[0].rest) {
    const found = plans.findIndex(({path}) => path.length === continueWith.path.length &&
      path.every((dart,i) => dart === continueWith.path[i]));
    // A previous second double may be suppressed as an opening dart.
    selected = found >= 0 ? found : plans.push(continueWith)-1;
  }
  render();
}
function pickPath(index) {
  if (!plans[index]) return;
  stopEntry();
  selected = index;
  remember();
  render();
}
function isFavorite(field) {
  return field && favorites.includes(asName(field.name));
}
function pathHTML({path, rest, target}) {
  const star = isFavorite(rest ? target : path.at(-1)) ? icon('star','fav-icon') : '';
  const throws = path.map(d => d.name).join(icon('arrow'));
  if (!rest) return `<span class="path">${throws}${star}</span>`;
  return `<span class="setup-choice"><span class="path">${throws}</span>
    <span>${rest} Rest${target ? ' · ' + target.name : ''}${star}</span></span>`;
}
function describePlan({path,rest,target}) {
  const names = path.map(d=>d.name).join(', ');
  if (!rest) return names;
  return 'Stellen mit ' + names + '. Nächste Aufnahme mit ' + rest + ' Rest' +
    (target ? ' auf ' + target.name : '');
}
function previewText(preview) {
  if (preview.result === 'bust') return 'Überworfen';
  if (preview.result === 'new') return 'Neue Aufnahme';
  const {path,rest,target} = preview.plan;
  const next = path.map(d => d.name).join(' → ');
  if (!rest) return next;
  if (path.length > 1) return 'Stellen mit ' + path[0].name;
  return next + (target ? ' für ' + target.name : ' auf ' + rest + ' Rest');
}
function previewHTML(preview) {
  if (!preview) return '';
  const {single,score} = preview;
  return `<div class="single-preview"><span>Bei <b>${single.name}</b> · ${score} Rest</span>
    <strong>${previewText(preview)}</strong></div>`;
}
// Zusätzlich zum Lieblingsdoppel einen gleich kurzen, gängigen Weg zeigen,
// etwa T20 → D5 bei 70, wenn der Spieler T10 → D20 bevorzugt.
function alternatives(plan) {
  const indices = plans.map((_,i) => i).filter(i => i !== selected);
  if (indices.length <= 2 || plan.rest || selected) return indices.slice(0,2);
  if (favorites.length) {
    const [standard] = routes(state.score,mode,state.darts);
    const other = indices.find(i => plans[i].path.length === standard.length &&
      standard.every((dart,j) => dart === plans[i].path[j]));
    if (other !== undefined) return [other, indices.find(i => i !== other)];
  }
  // Bei gleicher Länge verschiedene Schlussfelder anbieten.
  const picks = [];
  const used = new Set([plan.path.at(-1)]);
  while (picks.length < 2) {
    const length = plans[indices[0]].path.length;
    const index = indices.find(i => plans[i].path.length === length &&
      !used.has(plans[i].path.at(-1))) ?? indices[0];
    picks.push(index);
    used.add(plans[index].path.at(-1));
    indices.splice(indices.indexOf(index),1);
  }
  return picks;
}
function choiceHTML(index) {
  const plan = plans[index];
  const preview = !plan.rest && state.darts > 1 &&
    singlePreview(state,plan.path[0],mode,favorites);
  const hint = preview?.plan?.rest === 0 ? 'Bei ' + preview.single.name + ' → ' + previewText(preview) : '';
  const label = describePlan(plan) + (hint ? '. ' + hint : '');
  const path = pathHTML(plan);
  return `<button class="choice" data-route="${index}" aria-label="Weg wählen · ${label}">
    ${hint ? `<span class="variant">${path}<small>${hint}</small></span>` : path}${icon('arrow')}</button>`;
}
function planHeading(plan) {
  if (state.won) return 'Checkout';
  if (!plan) return 'Restpunkte';
  if (!plan.rest) return selected ? 'Dein Weg' : 'Empfehlung';
  if (state.score <= (mode === 'DO' ? 170 : 180) && !Number.isFinite(minDarts(state.score,mode))) return 'Bogey · Stellen';
  if (!plan.target && !Number.isFinite(minDarts(plan.rest,mode))) return 'Punkte sammeln';
  return state.darts === 1 ? 'Stellwurf' : 'Stellweg';
}
function render() {
  const {score,darts,won} = state;
  const plan = plans[selected];
  const path = plan?.path || [];
  for (const b of all('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode);
  for (const b of all('[data-darts]')) {
    b.setAttribute('aria-pressed', !won && Number(b.dataset.darts) === darts);
    b.disabled = won;
  }
  $('score').textContent = score || (won ? '0' : '–');
  $('score').classList.toggle('idle', !score && !won);
  $('score').setAttribute('aria-label', score + ' Restpunkte. Score löschen');
  $('favorites').classList.toggle('active', !!favorites.length);
  $('favorites').title = 'Lieblingsdoppel' + (favorites.length ? ' · ' + favorites.map(display).join(' · ') : '');
  $('headline').textContent = planHeading(plan);
  $('hit').disabled = $('miss').disabled = !score || (score === 1 && mode !== 'SO');
  $('undo').hidden = !undo.length;
  $('hit').hidden = $('miss').hidden = won;
  const preview = plan && !(plan.rest && path.length === 3) && singlePreview(state,path[0],mode,favorites);
  $('steps').classList.toggle('setting', !!plan?.rest || !!preview);
  $('steps').innerHTML = plan ? stepHTML(path) + leaveHTML(plan) + previewHTML(preview) : messageHTML();
  board.show(path);
  const others = alternatives(plan);
  $('altTitle').textContent = others.length ? (plan.rest ? 'Alternativen' : 'Weitere Wege') : won ? 'Nächste Runde' : 'Schnellauswahl';
  $('more').hidden = plans.length <= 3;
  $('more').querySelector('span').textContent = 'Alle Wege (' + plans.length + ')';
  $('choices').innerHTML = others.length ? others.map(choiceHTML).join('') :
    `<div class="quick">${[32,40,60,81,100,121,170].map(n=>`<button class="tool" data-quick="${n}">${n}</button>`).join('')}</div>`;
  $('announcement').textContent = modes[mode] + ', ' + score + ' Rest, ' +
    (plan ? dartLabel(darts) + ' verfügbar. ' + describePlan(plan) : $('steps').innerText) +
    (preview ? '. Bei ' + preview.single.name + ', ' + preview.score + ' Rest. ' + previewText(preview) : '');
}
function stepHTML(path) {
  let rest = state.score;
  return path.map(({name,val}, i) => {
    rest -= val;
    const fav = !rest && favorites.includes(asName(name));
    return `<div class="step" data-aim="${name}" title="${name} · ${val} Punkte">
      <span class="pin">${i+1}</span><strong>${name}${fav ? icon('star','fav-icon') : ''}</strong>
      ${rest ? `<span class="rest"><b>${rest}</b> Rest</span>` : `<span class="done">${icon('check')}Finish</span>`}
    </div>`;
  }).join('');
}
function leaveHTML({rest,target}) {
  if (!rest) return '';
  const star = isFavorite(target) ? icon('star','fav-icon') : '';
  const need = minDarts(rest,mode);
  const next = target ? target.name : (need <= 3 ? dartLabel(need) : rest + ' Rest');
  const label = !target && need <= 3 ? 'Nächstes Finish in' : 'Nächste Aufnahme';
  return `<div class="leave"><span>${label}</span><b>${next}${star}</b></div>`;
}
function messageHTML() {
  if (state.won) return `<div class="empty win"><h3>Game Shot!</h3><p>Mit ${display(state.last)} gecheckt.</p>
    <button class="link" data-reset>Neuer Score</button></div>`;
  if (!state.score) return '<div class="empty"><h3>Score eingeben</h3><p>Wähle deine Restpunkte über die Tasten oder die Übersicht.</p></div>';
  return `<div class="empty"><h3>Kein Checkout</h3><p>Bei ${modes[mode]} brauchst du mindestens 2 Restpunkte.</p></div>`;
}

function hit(name) {
  const next = record(state,name,mode);
  if (next.result === 'ignored') return;
  if (dialog.open) dialog.close();
  stopEntry();
  remember();
  const plan = plans[selected];
  undo.push({state, plan});
  if (undo.length > 30) undo.shift();
  const label = name==='Miss' ? 'Fehlwurf' : name;
  state = next.state;
  if (next.result === 'bust') notify('Überworfen · zurück auf ' + state.start);
  else if (next.result === 'win') $('toast').hidden = true;
  else if (next.result === 'new') notify(label + ' · neue Aufnahme mit ' + state.score + ' Rest');
  else notify(label + ' · ' + state.score + ' Rest');
  // Keep the selected route on a hit. The double only becomes a throw
  // once the next visit has actually begun.
  let continuation = null;
  if (plan?.path[0].name === name) {
    if (next.result === 'next') continuation = {...plan, path:plan.path.slice(1)};
    if (next.result === 'new' && plan.target)
      continuation = {path:[plan.target], rest:0, target:null};
  }
  recalculate(continuation);
}
function undoHit() {
  if (!undo.length) return;
  const last = undo.pop();
  state = last.state;
  recalculate(last.plan);
  notify('Wurf zurückgenommen');
}
$('steps').addEventListener('pointerover', e => board.focus(e.target.closest('[data-aim]')?.dataset.aim));
$('steps').addEventListener('pointerleave', () => board.focus(null));
$('steps').onclick = e => {
  if (e.target.closest('[data-reset]')) input('C');
};
$('choices').onclick = e => {
  const button = e.target.closest('button');
  if (button?.dataset.route) pickPath(Number(button.dataset.route));
  if (button?.dataset.quick) setScore(Number(button.dataset.quick),3);
};
$('undo').onclick = undoHit;
$('miss').onclick = () => hit('Miss');
$('score').onclick = () => input('C');
for (const b of all('[data-key]')) b.onclick = () => input(b.dataset.key);
for (const b of all('[data-mode]')) b.onclick = () => {
  if (mode === b.dataset.mode) return;
  mode = b.dataset.mode;
  save('mode',mode);
  setScore(state.score,state.won ? 3 : state.darts);
};
for (const b of all('[data-darts]')) b.onclick = () => {
  if (state.darts !== Number(b.dataset.darts)) setScore(state.score,Number(b.dataset.darts));
};
document.addEventListener('keydown', e => {
  if (dialog.open || e.altKey || e.metaKey || e.isComposing) return;
  if (e.ctrlKey) {
    if (e.key.toLowerCase()==='z' && undo.length) { e.preventDefault(); undoHit(); }
    return;
  }
  if (/^[0-9]$/.test(e.key) || e.key === 'Backspace') {
    e.preventDefault(); input(e.key);
  } else if (['Escape','Delete','c','C'].includes(e.key)) {
    e.preventDefault(); input('C');
  } else if (e.key === 'Enter' && !e.target.closest('button')) {
    stopEntry(); remember();
  }
});

function openModal(title, html, handler, wide = false) {
  if (!replace) remember();
  stopEntry();
  $('toast').hidden = true;
  $('modalHeading').textContent = title;
  dialog.classList.toggle('wide',wide);
  content.innerHTML = html;
  content.onclick = e => {
    const b = e.target.closest('button');
    if (b) handler?.(b);
  };
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
$('closeModal').onclick = () => dialog.close();
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
});
dialog.onclose = () => { content.replaceChildren(); content.onclick = null; };

$('allScores').onclick = () => {
  let filter = state.won ? 3 : state.darts;
  function refresh() {
    const list = [];
    for (let score = 180; score >= 1; score--) {
      const min = minDarts(score,mode);
      if (min <= filter) list.push(`<button data-score="${score}" aria-pressed="${score===state.score}">${score}<small>${dartLabel(min)}</small></button>`);
    }
    $('pickScores').innerHTML = list.join('');
    for (const b of all('[data-limit]')) b.setAttribute('aria-pressed', Number(b.dataset.limit)===filter);
  }
  openModal('Alle Scores · ' + modes[mode], `
    <div class="tabs" role="group" aria-label="Darts übrig">${[1,2,3].map(n=>`<button data-limit="${n}">${n===1?'1 Dart':'Bis '+n+' Darts'}</button>`).join('')}</div>
    <div class="pick-grid" id="pickScores"></div>`, b => {
    if (b.dataset.limit) { filter = Number(b.dataset.limit); refresh(); }
    else { setScore(Number(b.dataset.score),filter); dialog.close(); }
  }, true);
  refresh();
};

$('more').onclick = () => {
  const pageSize = 60;
  let loaded = 0;
  function addPage() {
    const end = Math.min(loaded+pageSize, plans.length);
    let html = '';
    for (let i=loaded;i<end;i++)
      html += `<button class="list-button ${selected===i?'selected':''}" data-index="${i}">${pathHTML(plans[i])}${icon(i===selected?'check':'arrow')}</button>`;
    $('pathList').insertAdjacentHTML('beforeend',html);
    loaded = end;
    $('loadMore').hidden = loaded === plans.length;
    $('loadMore').textContent = 'Weitere Wege (' + (plans.length-loaded) + ')';
  }
  const setting = plans[0]?.rest;
  const title = setting ? 'Stellwege für ' : 'Alle Wege für ';
  const hint = setting ? 'Das angezeigte Doppel spielst du in der nächsten Aufnahme.' :
    plans.length + ' Wege · ' + modes[mode] + ' · bis zu ' + dartLabel(state.darts);
  openModal(title + state.score, `<p class="hint">${hint}</p>
    <div id="pathList" class="more-grid"></div><button id="loadMore" class="link"></button>`, b => {
    if (b.id === 'loadMore') addPage();
    else { pickPath(Number(b.dataset.index)); dialog.close(); }
  },true);
  addPage();
};

$('favorites').onclick = () => {
  function update() {
    $('favList').textContent = favorites.length ? favorites.map((d,i)=> (i+1)+'. '+display(d)).join('    ·    ') : 'Keine Favoriten ausgewählt';
    for (const b of all('[data-fav]')) {
      const pos = favorites.indexOf(b.dataset.fav);
      b.setAttribute('aria-pressed',pos>=0);
      b.innerHTML = display(b.dataset.fav) + (pos<0?'':`<span class="rank">${pos+1}</span>`);
      b.disabled = favorites.length === 3 && pos<0;
    }
    $('resetFav').disabled = !favorites.length;
  }
  openModal('Lieblingsdoppel',`
    <p class="hint">Wähle bis zu drei Doppel in deiner Wunschreihenfolge. Die kürzesten Checkouts stehen immer vorn. Bei gleicher Dartzahl zählt deine Reihenfolge. Zum Entfernen erneut antippen.</p>
    <div id="favList" class="fav-label" role="status"></div>
    <div class="pick-grid">${doubles.map(f=>`<button data-fav="${f}"></button>`).join('')}</div>
    <div class="dialog-row"><button id="resetFav" class="link">Zurücksetzen</button><button id="done" class="tool solid">Fertig</button></div>`, b => {
    if (b.id==='done') return dialog.close();
    if (b.id==='resetFav') favorites = [];
    else {
      const fav = b.dataset.fav;
      if (favorites.includes(fav)) favorites = favorites.filter(f=>f!==fav);
      else if (favorites.length<3) favorites.push(fav);
    }
    save('favorites', favorites);
    update();
    recalculate();
  });
  update();
};

function showHistory() {
  openModal('Zuletzt berechnet', history.length ?
    `<p class="hint">Die letzten 20 Berechnungen auf diesem Gerät.</p>
    ${history.map((h,i)=>`<button class="list-button" data-restore="${i}"><strong>${h.score}</strong><small>${modes[h.mode]} · ${dartLabel(h.darts)}</small>${icon('arrow')}</button>`).join('')}
    <div class="dialog-row"><button class="link" id="clearHistory">Verlauf leeren</button></div>` :
    '<p class="hint">Sobald du einen Score eingibst, findest du ihn hier wieder.</p>', b=>{
    if (b.id==='clearHistory') {
      if (!b.dataset.confirm) { b.dataset.confirm = 'true'; b.textContent = 'Wirklich alle Einträge löschen?'; return; }
      history = [];
      save('history',history);
      showHistory();
    } else {
      const item = history[Number(b.dataset.restore)];
      mode = item.mode;
      save('mode',mode);
      setScore(item.score,item.darts);
      dialog.close();
    }
  });
}
$('historyButton').onclick = () => {
  if (!replace) { stopEntry(); remember(); }
  showHistory();
};

function showBoard() {
  const disabled = $('hit').disabled;
  const holder = $('boardWrap');
  const svg = $('board');
  openModal('Dartscheibe · ' + state.score + ' Rest',
    `<div id="largeBoard"></div><div class="extra"><button class="tool" id="toKeys">${disabled?'Schließen':'Treffer über Tasten'}</button></div>`, () => {
    if (disabled) dialog.close();
    else { holder.append(svg); showHits(); }
  });
  $('largeBoard').append(svg);
  function enlargedClick(e) {
    const name = e.target.closest('[data-field]')?.dataset.field;
    if (name && !disabled) hit(name);
  }
  $('largeBoard').onclick = enlargedClick;
  dialog.addEventListener('close', () => holder.append(svg), {once:true});
}
function showHits() {
  let ring = 'S';
  function refresh() {
    for (const b of all('[data-ring]')) b.setAttribute('aria-pressed',ring===b.dataset.ring);
    $('pickHits').innerHTML = Array.from({length:20},(_,i)=>
      `<button data-hit="${ring+(20-i)}">${ring+(20-i)}</button>`).join('');
  }
  openModal('Treffer · ' + state.score + ' Rest', `
    <div class="tabs" role="group" aria-label="Ring"><button data-ring="S">Single</button><button data-ring="D">Double</button><button data-ring="T">Triple</button></div>
    <div class="pick-grid" id="pickHits"></div>
    <div class="extra"><button class="tool" data-hit="Miss">Fehlwurf</button><button class="tool" data-hit="SB">SB · 25</button><button class="tool" data-hit="Bull">Bull · 50</button></div>`,
    b => {
      if (b.dataset.ring) { ring = b.dataset.ring; refresh(); }
      else hit(b.dataset.hit);
    });
  refresh();
}
$('hit').onclick = showHits;

$('help').onclick = () => openModal('So geht’s', `
  <h3>Restscore eingeben</h3>
  <p class="hint">121 ist das Startbeispiel. Tippe deinen Score ein oder nutze „Alle Scores“. Die Übersicht zeigt für jeden Wert die kleinste nötige Dartzahl. Nach einer kurzen Pause beginnt mit der nächsten Ziffer ein neuer Score. C löscht die Eingabe.</p>
  <h3>Das letzte Feld zählt</h3>
  <p class="hint"><b>Double Out</b> endet auf einem Doppel oder Bull. Bei <b>Master Out</b> zählt auch ein Triple. Bei <b>Straight Out</b> darf jedes Feld den Rest auf genau null bringen.</p>
  <h3>Die Scheibe lesen</h3>
  <p class="hint">Die gelben Zahlen zeigen die Reihenfolge. Mehrere Zahlen auf einer Markierung bedeuten mehrere Würfe auf dasselbe Feld. S steht für Single, D für Double, T für Triple, SB für das äußere Bull (25) und Bull für die Mitte (50).</p>
  <h3>Deinen Weg wählen</h3>
  <p class="hint">Der kürzeste Weg steht vorn. Bei gleicher Dartzahl zählen zuerst deine Lieblingsdoppel in der gewählten Reihenfolge. Danach prüft die App, ob dir bei einem Single noch ein Finish bleibt. Die Vorschau unter dem Weg zeigt, wie es bei diesem Treffer weitergeht.</p>
  <p class="hint">Tippe eine Alternative an, um sie auf dem Board zu sehen. Bei 70 mit zwei Darts führt T20 auf D5. Triffst du S20, kannst du noch mit Bull checken. Ohne Favoriten siehst du die taktische Empfehlung direkt oben.</p>
  <h3>Auf ein Doppel stellen</h3>
  <p class="hint">Reichen deine Darts nicht mehr zum Checken, zeigt die Scheibe nur die Stellwürfe für diese Aufnahme. Unter „Nächste Aufnahme“ siehst du das Doppel, das danach übrig bleibt. Bei 56 Rest und einem Dart lässt dir S16 die D20 und S20 die D18.</p>
  <p class="hint">Unter deinen erreichbaren Lieblingsdoppeln haben Wege mit großen Singlefeldern Vorrang. Bei gleich vielen schwierigen Feldern zählt deine Reihenfolge. Ist kein Lieblingsdoppel möglich, schlägt der Rechner ein anderes Doppel oder einen spielbaren Rest vor.</p>
  <h3>Jeden Dart mitrechnen</h3>
  <p class="hint">Trage den Treffer über die Scheibe oder die Tasten ein. Ein Fehlwurf zählt null Punkte. Nach dem letzten Dart beginnt eine neue Aufnahme. Beim Überwerfen gilt der Stand zu Beginn der Aufnahme. Wenn du mitten in einer Aufnahme einsteigst, ist das der eingegebene Rest. Mit dem Zurück-Pfeil machst du einen Wurf rückgängig.</p>
  <h3>Tastatur und Speicher</h3>
  <p class="hint">Ziffern für den Score, Rücktaste für Korrekturen, Esc zum Leeren und Strg + Z für den letzten Wurf. Spielmodus, Favoriten und Verlauf bleiben in diesem Browser.</p>
`);

$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { notify('Vollbild ist in diesem Browser gesperrt.'); }
};
document.addEventListener('fullscreenchange', () => {
  const active = !!document.fullscreenElement;
  $('full').title = active ? 'Vollbild beenden' : 'Vollbild';
  $('full').setAttribute('aria-label',$('full').title);
  $('full').innerHTML = icon(active?'collapse':'expand');
});

let installEvent;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installEvent = e;
  $('install').hidden = false;
});
$('install').onclick = async () => {
  if (!installEvent) return;
  $('install').hidden = true;
  await installEvent.prompt();
  installEvent = null;
};
recalculate();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js').catch(() => {
    notify('Offline-Speicherung ist hier nicht verfügbar.');
  });
}
