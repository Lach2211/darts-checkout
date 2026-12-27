import { fields, routes, setupRoutes, singleFor } from './engine.mjs';

const value = new Map(fields.map(f => [f.name, f.val]));
value.set('Miss', 0);

// The entered score is the baseline if the player starts with fewer than 3 darts.
export function begin(score, darts = 3) {
  return {score, darts, start:score, won:false};
}

export function record(state, name, mode) {
  if (state.won || !state.score || !value.has(name) || (state.score === 1 && mode !== 'SO'))
    return {state, result:'ignored'};
  const rest = state.score - value.get(name);
  const canEnd = mode==='SO' || name==='Bull' || name[0]==='D' || (mode==='MO' && name[0]==='T');
  if (rest < 0 || (rest === 1 && mode !== 'SO') || (rest === 0 && !canEnd))
    return {state:begin(state.start), result:'bust'};
  if (rest === 0)
    return {state:{...state, score:0, darts:state.darts-1, won:true, last:name}, result:'win'};
  if (state.darts === 1) return {state:begin(rest), result:'new'};
  return {state:{...state, score:rest, darts:state.darts-1}, result:'next'};
}

// Vorschau und tatsächlicher Treffer verwenden dieselben Regeln für Rest,
// Überwerfen, neue Aufnahmen und Lieblingsdoppel. Kein Eintrag im Verlauf.
export function singlePreview(state, aim, mode, favorites = []) {
  const single = singleFor(aim);
  if (!single) return null;
  const next = record(state, single.name, mode);
  if (next.result === 'ignored') return null;
  const {score, darts} = next.state;
  const preview = {single, score, result:next.result};
  if (next.result !== 'next') return preview;
  const finish = routes(score, mode, darts, favorites)[0];
  const plan = finish ? {path:finish, rest:0, target:null} :
    setupRoutes(score, mode, darts, favorites)[0];
  return {...preview, plan};
}
