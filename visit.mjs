import { fields } from './engine.mjs';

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
