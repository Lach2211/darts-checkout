(() => {

'use strict';
const $=id=>document.getElementById(id);
const {build,vertices,axial,rotateXY,hint:searchHint,H,S}=window.TriangleLogic;
const {icon,sound,burst}=window.PrismArt;
const svg=$('game'), deck=$('pieces'), field=$('field');
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const rotation=v=>((Math.trunc(+v||0)%6)+6)%6;
const positive=v=>Number.isFinite(+v)?Math.max(0,+v):0;
const storageKey='trianglePuzzleCampaignV4';
const oldKey='trianglePuzzleCampaign50';
const prefKey='trianglePrefsV2';
const main=document.querySelector('main');
const maxLevel=window.TriangleLogic.levels.length;
// Internal ids keep all records distinct. The UI always uses 1–100.
const hintDelay=90;
const tiers=[
  {name:'Leicht',perHint:5,start:1,end:100,parts:'3–5',color:'#61fff0',dark:'#046ab6',scenes:[0,1,2,3,4,5,8,6,9,7]},
  {name:'Mittel',perHint:4,start:101,end:200,parts:'5–8',color:'#d8a4ff',dark:'#672ce6',scenes:[2,3,8,0,9,4,1,5,6,7]},
  {name:'Schwer',perHint:3,start:201,end:300,parts:'7–12',color:'#ffbe66',dark:'#eb3155',scenes:[4,5,6,1,0,3,2,8,9,7]}
];
const worlds=[
  ['Sternenmeer','#7cdcff'],['Sonnenwind','#ffb17a'],
  ['Polarlicht','#63fcd4'],['Mondlicht','#bed8ff'],
  ['Rosettennebel','#ff91d4'],['Eisringe','#5deaff'],
  ['Glutkern','#ff9476'],['Supernova','#ffda7c'],
  ['Smaragdmond','#8bffc6'],['Doppelstern','#ef9dff']
];
const tierOf=n=>tiers.find(t=>n>=t.start&&n<=t.end);
const local=n=>(n-1)%100+1;
const chapter=n=>Math.floor((local(n)-1)/10);
const worldOf=n=>tierOf(n).scenes[chapter(n)];
const inGame=()=>!main.className;
const palette=[
  ['Türkis','#a9fff8','#20e4dd','#00adb9','#067497'],
  ['Gold','#fff2a1','#ffca39','#ff8a17','#cc5213'],
  ['Pink','#ffb9e6','#ff60b8','#eb3389','#ac145e'],
  ['Violett','#dfccff','#ab81ff','#7747ff','#4625b8'],
  ['Grün','#dcffac','#97ef57','#49bf68','#108c69'],
  ['Blau','#afe4ff','#57aeff','#2870ff','#2544bc'],
  ['Rubin','#ffb7a8','#ff655b','#ed293e','#ac1231'],
  ['Eisblau','#ffffff','#c3ebff','#86aed8','#4b5caa'],
  ['Bernstein','#fffdd1','#fff255','#e4bc26','#a57908'],
  ['Jade','#c3ffdc','#30eb9e','#0caf73','#007a5c'],
  ['Kupfer','#ffdab9','#ff9957','#d85f24','#9a3721'],
  ['Flieder','#ffe6f4','#eeadff','#c057ed','#8b38a0']
];
let state,level,board,pieces,selected,track,preview,advice,history,won,finishTimeout;
let seconds=0,lastTick=null,toastTimer,storageWarning=false;
let paidHint=null;
let view,zoom=1,pan={x:0,y:0};
const pointers=new Map();
const mouseHints=matchMedia('(hover: hover) and (pointer: fine)');
const prefs=Object.assign({
  sound:true,tap:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  scene:true,vibrate:false
},read(prefKey));
function read(key){
  try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
function persist(key,value){
  try{localStorage.setItem(key,JSON.stringify(value))}
  catch{
    if(!storageWarning){storageWarning=true;notify('Speichern im Browser ist blockiert.')}
  }
}
// Versions 1–3 had one consecutive list. Move the original puzzles and
// their saved turns together. An old end screen is now the next open level.
function upgrade(input){
  const oldNumber=v=>clamp(Math.trunc(positive(v)),1,100);
  const map=id=>id<=20?id:id<=50?id+80:id+150;
  const records={},gates={},runs={};
  const oldMax=oldNumber(input.unlocked);
  const last=oldNumber(input.lastLevel||oldMax);
  for(let i=1;i<=100;i++)if(input.records?.[i])records[map(i)]=input.records[i];
  for(const [a,b] of [[1,20],[21,50],[51,100]]){
    const first=map(a);
    const frontier=input.gates?input.gates[a]:oldMax;
    gates[first]=map(clamp(oldNumber(frontier),a,b));
    const run=input.runs?.[a];
    if(run?.level>=a&&run.level<=b)runs[first]={...run,level:map(+run.level)};
  }
  let progress=+input.progress?.level===last?{...input.progress,level:map(last)}:null;
  // Empty replays after the old level 50 victory shouldn't hide the next level.
  if(!input.gates&&last===50&&records[130]&&!positive(progress?.elapsed)&&
     !positive(progress?.hintsUsed)&&!progress?.pieces?.some?.(p=>p?.snapped||p?.free))progress=null;
  return {version:4,records,gates,runs,unlocked:map(oldMax),lastLevel:map(last),
    savedAt:input.savedAt,progress,summary:false};
}
function normalize(input={}){
  if(!input||typeof input!=='object')input={};
  if(input.version!==4)input=upgrade(input);
  const n=v=>clamp(Math.trunc(positive(v)),1,maxLevel);
  const records={},gates={},runs={},tipSpends={};
  for(let i=1;i<=maxLevel;i++){
    const rec=input.records?.[i];
    if(!rec)continue;
    const stars=Math.min(3,Math.floor(positive(rec.stars))),best=positive(rec.best);
    if(stars||best)records[i]={stars,best,...(rec.tipCredit===true?{tipCredit:true}:{})};
  }
  for(const {start,end} of tiers){
    const spent=input.tipSpends?.[start];
    tipSpends[start]=Array.isArray(spent)?[...new Set(spent.filter(id=>typeof id==='string'&&id.length>0&&id.length<80))].sort():[];
    let gate=clamp(n(input.gates?.[start]??start),start,end);
    for(let i=start;i<=end;i++)if(records[i])gate=Math.max(gate,Math.min(end,i+1));
    gates[start]=gate;
    const run=input.runs?.[start];
    if(tierOf(run?.level)?.start===start&&run.level<=gate&&Array.isArray(run.pieces))runs[start]=run;
  }
  const lastLevel=n(input.lastLevel||input.unlocked);
  const current=tierOf(lastLevel);
  gates[current.start]=Math.max(gates[current.start],lastLevel);
  const unlocked=Math.max(n(input.unlocked),lastLevel,...Object.keys(records).map(i=>n(+i+1)));
  const summary=!!input.summary&&!!records[lastLevel]&&current.end===lastLevel;
  const progress=!summary&&+input.progress?.level===lastLevel&&Array.isArray(input.progress.pieces)?input.progress:null;
  if(progress)runs[current.start]=progress;
  if(summary)delete runs[current.start];
  return {version:4,records,gates,runs,unlocked,lastLevel,savedAt:positive(input.savedAt),progress,summary,tipSpends};
}
// A finish counts once per board, starting with this update. Keep each
// redemption outside the undo stack and merge by id, never by adding balances.
function mergeAchievements(a,b){
  const records={...a.records},tipSpends={},gates={};
  for(const [id,other] of Object.entries(b.records)){
    const old=records[id]||{stars:0,best:0};
    const times=[old.best,other.best].filter(t=>t>0);
    records[id]={stars:Math.max(old.stars,other.stars),best:times.length?Math.min(...times):0};
    if(old.tipCredit||other.tipCredit)records[id].tipCredit=true;
  }
  for(const {start} of tiers){
    gates[start]=Math.max(a.gates[start],b.gates[start]);
    tipSpends[start]=[...new Set([...a.tipSpends[start],...b.tipSpends[start]])].sort();
  }
  return {records,tipSpends,gates,unlocked:Math.max(a.unlocked,b.unlocked)};
}
function save(){
  state.savedAt=Date.now();
  persist(storageKey,state);
  window.dispatchEvent(new Event('triangle-puzzle-save'));
}
function writeState(){
  if(!pieces?.length)return;
  state.lastLevel=level;
  state.unlocked=Math.max(level,state.unlocked);
  state.summary=won&&tierOf(level).end===level;
  state.progress=won?null:{
    level,elapsed:elapsed(),hintsUsed:used,hintIndex:advice?.p.index??null,
    paidHint:paidHint?{id:paidHint.id,index:paidHint.p.index,rot:paidHint.opt.rot,
      di:paidHint.opt.di,dj:paidHint.opt.dj,remove:paidHint.remove,basis:paidHint.basis}:null,
    pieces:pieces.map(p=>({
      rot:p.rot,slot:p.slot,free:p.free,snapped:!!p.opt,
      placement:p.opt?{rot:p.rot,di:p.opt.di,dj:p.opt.dj}:null
    }))
  };
  const id=tierOf(level).start;
  if(won)delete state.runs[id];else state.runs[id]=state.progress;
  save();
}
function adopt(s){
  const newer=normalize(s);
  // A record-only update must not reset ongoing gestures or the current timer.
  const replace=newer.savedAt>state.savedAt||newer.lastLevel!==state.lastLevel;
  state=newer;
  persist(storageKey,state);
  if(replace){
    for(const d of document.querySelectorAll('dialog[open]:not(#cloudModal)'))d.close();
    if(state.summary)showSummary(state.lastLevel);
    else if(inGame())load(state.lastLevel,state.progress);
    else home();
    notify('Spielstand übernommen');
  }else{
    if(inGame())update();
    else if(main.classList.contains('menu'))renderPaths();
    else showSummary(state.lastLevel);
    if($('levelsModal').open)grid(page);
  }
}
window.TriangleCloudBridge={normalize,mergeAchievements,getLocal:()=>structuredClone(state),apply:adopt};
window.addEventListener('storage',e=>{
  if(e.key!==storageKey||!e.newValue)return;
  // A second tab may have spent a hint. Keep this tab's current attempt.
  const other=read(storageKey);
  if(other.version!==4)return;
  Object.assign(state,mergeAchievements(state,normalize(other)));
  score();
  if(inGame())renderHint();
  else if(main.classList.contains('menu'))renderPaths();
});
function total(){return Object.values(state.records).reduce((a,r)=>a+r.stars,0)}
function notify(msg,duration=2100,hintMode=''){
  $('notice').dataset.hint=hintMode;
  $('notice').textContent=msg;
  $('notice').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('notice').classList.remove('show'),duration);
}
function hideHintNotice(){
  const notice=$('notice');
  if(!notice.dataset.hint)return;
  notice.dataset.hint='';
  notice.classList.remove('show');
  clearTimeout(toastTimer);
}
function format(sec){
  return [Math.floor(sec/60),Math.floor(sec%60)].map(n=>String(n).padStart(2,'0')).join(':');
}
function elapsed(){return seconds+(lastTick===null?0:(performance.now()-lastTick)/1000)}
// Thinking time starts as soon as the board is shown. Hidden tabs and
// dialogs pause both the game clock and the waiting time for the first hint.
function clock(){
  const running=inGame()&&!won&&!document.hidden&&!document.querySelector('dialog[open]');
  if(!running&&lastTick!==null){seconds=elapsed();lastTick=null}
  if(running&&lastTick===null)lastTick=performance.now();
  const t=elapsed();
  $('timer').textContent=format(t);
  if(inGame())renderHint(t);
}
setInterval(()=>{if(lastTick!==null)clock()},250);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)cancelDrag();
  clock();
  if(document.hidden&&inGame()&&!won)writeState();
});
window.addEventListener('pagehide',()=>{if(inGame()&&!won&&lastTick!==null)writeState()});

// Vector art uses the same triangle coordinates as the hit tests.
function el(tag,attrs={},parent){
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  parent?.append(n);
  return n;
}
const xy=p=>`${p.x},${p.y}`;
const pts=cell=>vertices(...cell).map(v=>axial(...v));
const face=cell=>'M'+pts(cell).map(xy).join('L')+'Z';
function outline(cells,continuous=false){
  const map=new Map();
  for(const cell of cells){
    const points=pts(cell).map(xy);
    for(let i=0;i<3;i++){
      const a=points[i],b=points[(i+1)%3], key=[a,b].sort().join('/');
      if(map.has(key))map.delete(key);else map.set(key,[a,b]);
    }
  }
  if(!continuous)return [...map.values()].map(([a,b])=>`M${a}L${b}`).join('');
  // Join boundary segments in geometric order so the highlight traces the rim.
  let path='';
  while(map.size){
    const [key,[a,b]]=map.entries().next().value;
    map.delete(key);
    path+=`M${a}L${b}`;
    let last=b;
    while(last!==a){
      const segment=[...map].find(([,v])=>v.includes(last));
      if(!segment)break;
      const [id,[c,d]]=segment;
      map.delete(id);
      last=last===c?d:c;
      path+='L'+last;
    }
  }
  return path;
}
function edge(parent,d,stroke,width,opacity=1,extra={}){
  return el('path',{d,fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',opacity,...extra},parent);
}
function gradient(id,colors,x2='.24',y2='1'){
  const g=el('linearGradient',{id,x2,y2},$('paints'));
  colors.forEach((c,i)=>el('stop',{offset:i/(colors.length-1),'stop-color':c},g));
}
gradient('ice',['#95dcff','#ada6ff','#79efff'],'1','1');
gradient('slate',['#3b5c88','#23385f','#233461'],'.8','1');
palette.forEach((p,i)=>{
  gradient('jewel'+i,p.slice(1,4));
  gradient('gem'+i,[p[2],p[3]],'.83','.64');
});
function drawBoard(){
  const parent=$('board'),d=outline(board.target,true),tone=worlds[worldOf(level)][1];
  parent.replaceChildren();
  const surface=board.target.map(face).join('');
  edge(parent,d,tone,32,.04);
  edge(parent,d,tone,20,.075);
  edge(parent,d,tone,11,.16);
  edge(parent,d,tone,7,.38);
  el('path',{d:surface,fill:'url(#slate)',stroke:'#2d4268','stroke-width':1},parent);
  for(const [i,cell] of board.target.entries()){
    el('path',{d:face(cell),fill:cell[2]?'#0c1734':'#81aaff',opacity:.042+i%4*.022},parent);
  }
  edge(parent,surface,'#accaef',1.72,.59);
  edge(parent,d,tone,4);
  edge(parent,d,'url(#ice)',2.35);
  edge(parent,d,'#fff',1.2,.9);
  edge(parent,d,'#fff',4.4,.9,{class:'comet',pathLength:100,'stroke-dasharray':'2.2 97.8'});
}
function drawPiece(p){
  const node=p.node=el('g',{class:'piece',role:'button','data-index':p.index,tabindex:0},deck);
  const tint=p.paint,d=outline(p.cells);
  const g=el('g',{transform:`translate(${-p.cx} ${-p.cy})`},node);
  const faces=p.cells.map(face).join('');
  // Solid hull below the facets keeps internal seams clean at fractional zoom.
  edge(g,d,'#000318',9,.25,{transform:'translate(0 5)'});
  edge(g,d,tint[3],15,.1);
  edge(g,d,'#f8ffff',8,.9,{class:'edgeLight'});
  el('path',{d:faces,fill:tint[4],stroke:tint[4],'stroke-width':3,'stroke-linejoin':'round',transform:'translate(0 3)'},g);
  el('path',{d:faces,fill:`url(#gem${p.paintId})`,stroke:tint[2],'stroke-width':.85},g);
  for(const [i,c] of p.cells.entries()){
    const points=pts(c),x=points.reduce((s,q)=>s+q.x,0)/3,y=points.reduce((s,q)=>s+q.y,0)/3;
    const inset=k=>points.map(q=>({x:x+(q.x-x)*k,y:y+(q.y-y)*k}));
    const inner=inset(.81);
    el('path',{d:face(c),fill:`url(#jewel${p.paintId})`,opacity:.38+.14*(i%3)},g);
    for(let j=0;j<3;j++){
      const k=(j+1)%3, dir=(points[j].y+points[k].y)/2-y;
      const fill=dir>0?'#200336':'#fff';
      el('polygon',{points:[points[j],points[k],inner[k],inner[j]].map(xy).join(' '),fill,opacity:dir< -20?.46:dir>20?.22:j===0?.12:.17},g);
    }
    const a=inner[0],b=inner[1],m=inner[2];
    const center=`${x+(b.x-x)*.19},${y+(m.y-y)*.16}`;
    el('path',{d:`M${xy(a)}L${xy(b)}L${center}Z`,fill:'#fff',opacity:.14},g);
    el('path',{d:`M${xy(a)}L${xy(m)}L${center}Z`,fill:tint[4],opacity:.15},g);
    edge(g,`M${xy(m)}L${center}L${xy(a)}`,tint[1],.94,.39);
    edge(g,`M${xy(a)}L${xy(b)}`,'#fff',1.8,.46);
    edge(g,face(c),tint[4],1.85,.64);
    edge(g,'M'+inner.map(xy).join('L')+'Z','#fff',.9,.26);
  }
  edge(g,d,tint[1],2.22,.91);
  const corner=p.cells.flatMap(pts).sort((a,b)=>a.y-b.y||a.x-b.x)[0];
  el('path',{d:'M0-12 2-2 12 0 2 2 0 12-2 2-12 0-2-2Z',transform:`translate(${corner.x} ${corner.y})`,fill:'white',class:'glint',style:`--delay:${-1.42*p.index}s`},g);
  node.addEventListener('focus',()=>{if(node.matches(':focus-visible')&&!track&&!won)choose(p)});
}
function localBounds(p){
  const points=p.cells.flatMap(pts).map(q=>rotateXY(q.x-p.cx,q.y-p.cy,p.rot));
  const x=points.map(q=>q.x),y=points.map(q=>q.y);
  return {w:Math.max(...x)-Math.min(...x),h:Math.max(...y)-Math.min(...y),
    dx:(Math.max(...x)+Math.min(...x))/2,dy:(Math.max(...y)+Math.min(...y))/2};
}
function transform(t){return `translate(${t.x}px,${t.y}px) rotate(${t.rot*60}deg) scale(${t.s})`}
function pose(p,t,animate=0){
  const old=p.at;
  p.node.getAnimations().forEach(a=>a.cancel());
  p.node.style.transform=transform(t);
  p.at=t;
  p.node.classList.toggle('set',!!p.opt);
  if(animate&&old&&prefs.motion){
    const turns=(rotation(t.rot-old.rot+3)-3);
    const from={...old,rot:t.rot-turns};
    p.node.animate([{transform:transform(from)},{transform:transform(t)}],
      {duration:animate,easing:'cubic-bezier(.18,.86,.27,1.08)'});
  }
}


// The slots are only the initial layout. A free drop is stored relative to
// the play area. A turn on the board instead keeps a pivot in grid coordinates.
function layout(){
  const w=svg.clientWidth,h=svg.clientHeight;
  if(!inGame()||!w||!h||!pieces)return;
  if(view?.w===w&&view.h===h&&view.board===board)return;
  cancelDrag();
  const b=board.bounds,n=pieces.length;
  const pad=Math.min(w,h)*.044;
  const crowded=n>6,wide=w/h>1.75;
  const side=crowded?(wide?.277:.211)*w:Math.min(.29*w,.45*h);
  const band=crowded?Math.min(h*.21,w*.365):Math.min(h*.26,w*.42);
  const sideFit=Math.min((w-2*side-pad)/b.width,(h-2*pad)/b.height);
  const bandFit=Math.min((w-2*pad)/b.width,(h-2*band-pad)/b.height);
  const split=(sideFit>=bandFit*.94&&w>h*.79)||w>h*1.35;
  const fit=split?sideFit:bandFit;
  const unit=Math.min(fit,Math.max(w,h)*.088/S,Math.min(w,h)*.235/S);
  const slots=[];
  const half=Math.ceil(n/2);
  for(let i=0;i<n;i++){
    const first=i<half,len=first?half:n-half,j=first?i:i-half;
    if(split&&crowded){
      // A wide screen fits two staggered columns per side. Keep all four
      // margins outside the board, including on very short landscape phones.
      const span=(w-b.width*unit)/2;
      const cols=wide&&len>3?2:1,inner=cols===2?Math.ceil(len/2):len;
      const outer=j>=inner,rows=outer?len-inner:inner;
      const column=span/cols,row=h/rows;
      const x=column*(outer?.5:cols-.5);
      slots.push({x:first?x:w-x,y:((outer?j-inner:j)+.5)*row,
        width:column*.82,height:row*.82});
    }else if(split){
      const offset=clamp(b.width*unit*.5+(w-b.width*unit)*.243, .193*w,.375*w);
      const cx=w/2+(first?-1:1)*offset;
      const jump=len===2?.434:len===3?.31:0;
      const stagger=(j-(len-1)/2)*Math.min(.032*w,.067*h,(w-b.width*unit)*.055);
      const zone=Math.abs(cx+stagger-w/2);
      const maxWidth=Math.min(w-2*zone,2*zone-b.width*unit);
      slots.push({x:cx+stagger,y:h*(.5+(j-(len-1)/2)*jump),
        width:maxWidth*.82,
        height:h*[0,.79,.407,.274][len]});
    }else{
      const y=band*.51,step=(w-Math.min(w*.06,36))/len;
      slots.push({x:w/2+step*(j-(len-1)/2),y:first?y:h-y,
        width:step*.84,height:band*.79});
    }
  }
  view={w,h,unit,slots,board,cx:b.x+b.width/2,cy:b.y+b.height/2};
  constrain();
}
function gridPoint(x,y){
  const s=view.unit*zoom;
  return {x:view.w/2+pan.x+(x-view.cx)*s,y:view.h/2+pan.y+(y-view.cy)*s,s};
}
function atOption(o){return {...gridPoint(o.cx,o.cy),rot:o.rot}}
function freeSpot(at,pt){
  // Keep the grab point under the finger when a zoomed piece returns to
  // normal size outside the grid.
  const scale=view.unit/at.s;
  const x=pt.x+(at.x-pt.x)*scale;
  const y=pt.y+(at.y-pt.y)*scale;
  return {x:clamp(x/view.w,0,1),y:clamp(y/view.h,0,1)};
}
function readSpot(v){
  if(Number.isFinite(v?.x)&&Number.isFinite(v?.y))
    return {x:clamp(v.x,0,1),y:clamp(v.y,0,1)};
  if(Number.isFinite(v?.cx)&&Number.isFinite(v?.cy)&&
      v.cx>=board.bounds.x&&v.cx<=board.bounds.x+board.bounds.width&&
      v.cy>=board.bounds.y&&v.cy<=board.bounds.y+board.bounds.height)
    return {cx:v.cx,cy:v.cy};
  return null;
}
function rest(p){
  if(p.opt)return atOption(p.opt);
  if(p.free?.cx!==undefined)return {...gridPoint(p.free.cx,p.free.cy),rot:p.rot};
  const b=localBounds(p);
  if(p.free){
    // Keep the entire piece reachable at the edge, including after a resize.
    const pad=4,{w,h}=view;
    const s=Math.min(view.unit,(w-2*pad)/b.w,(h-2*pad)/b.h);
    const x=clamp(p.free.x*w,pad+(b.w/2-b.dx)*s,w-pad-(b.w/2+b.dx)*s);
    const y=clamp(p.free.y*h,pad+(b.h/2-b.dy)*s,h-pad-(b.h/2+b.dy)*s);
    return {x,y,s,rot:p.rot};
  }
  const slot=view.slots[p.slot];
  const s=Math.min(view.unit,slot.width/b.w,slot.height/b.h);
  return {x:slot.x-b.dx*s,y:slot.y-b.dy*s,s,rot:p.rot};
}
function arrange(ms=0){
  pieces.forEach(p=>pose(p,rest(p),ms));
}
function drawView(){
  const o=gridPoint(0,0);
  field.setAttribute('transform',`translate(${o.x} ${o.y}) scale(${o.s})`);
  $('hints').setAttribute('transform',field.getAttribute('transform'));
  $('zoomReset').textContent=Math.round(zoom*100)+' %';
  $('zoomOut').disabled=zoom<=.75;
  $('zoomIn').disabled=zoom>=3;
  arrange();
}
function center(){
  zoom=1;pan={x:0,y:0};
  drawView();
}
function zoomAt(s,x=view.w/2,y=view.h/2){
  if(track?.p||won)return;
  const next=clamp(s,.75,3), factor=next/zoom;
  pan.x+=(x-view.w/2-pan.x)*(1-factor);
  pan.y+=(y-view.h/2-pan.y)*(1-factor);
  zoom=next;
  constrain();
}
function constrain(){
  const boundX=view.w*.32+Math.max(0,(view.unit*zoom*board.bounds.width-view.w)/2);
  const boundY=view.h*.32+Math.max(0,(view.unit*zoom*board.bounds.height-view.h)/2);
  pan.x=clamp(pan.x,-boundX,boundX);
  pan.y=clamp(pan.y,-boundY,boundY);
  drawView();
}
function mark(o,parent,tint,fill=.44,dash=false){
  if(!o)return;
  const d=outline(o.cells);
  el('path',{d:o.cells.map(face).join(''),fill:tint,opacity:fill},parent);
  edge(parent,d,tint,9,.27);
  edge(parent,d,'#fff',3.3,1,dash?{'stroke-dasharray':'7 7'}:{});
}
function suggest(o){
  if(o===preview&&o)return;
  preview=o;
  $('preview').replaceChildren();
  if(o)mark(o,$('preview'),pieces[o.index].paint[2]);
}
function clearHint(){
  $('hints').replaceChildren();
  advice=null;
}
function instruction(){
  const line=$('instruction');
  line.classList.toggle('accent',!!advice);
  if(advice){
    const {p,opt,remove}=advice;
    if(remove){line.textContent=`${p.name} herausziehen, um Platz zu schaffen.`;return}
    const rotations=board.placements[p.index].filter(o=>o.mask===opt.mask)
      .map(o=>rotation(o.rot-p.rot+3)-3).sort((a,b)=>Math.abs(a)-Math.abs(b));
    const turns=rotations[0];
    line.textContent=p.name+' · '+(turns?`${Math.abs(turns)}× nach ${turns<0?'links':'rechts'} drehen`:'In die Markierung ziehen');
  }else if(preview&&selected&&!track){
    line.textContent=`${selected.name} · Enter zum Einsetzen`;
  }else if(mouseHints.matches){
    const primary=prefs.tap?icon('cw')+'Linksklick dreht rechts':icon('tap')+'Linksklick wählt aus';
    const action=selected?(selected.opt?'Eingerastet':selected.name):icon('drag')+'Ziehen zum Einsetzen';
    line.innerHTML=`<span>${primary}</span><b>·</b><span>${icon('ccw')}Rechtsklick dreht links</span><b>·</b><span>${action}</span>`;
  }else if(selected?.opt){
    line.textContent=`Eingerastet · ${prefs.tap?'Tippen zum Drehen':'Mit „Links“ oder „Rechts“ drehen'}`;
  }else if(selected){
    line.textContent=`${selected.name} · ${prefs.tap?'Antippen dreht um 60°':'„Links“ oder „Rechts“ zum Drehen'}`;
  }else{
    line.innerHTML=`<span>${icon('tap')}${prefs.tap?'Tippen zum Drehen':'Tippen zum Auswählen'}</span><b>·</b><span>${icon('drag')}Ziehen zum Einsetzen</span>`;
  }
}
function choose(p){
  selected=p;
  if(advice&&p!==advice.p)clearHint();
  suggest(null);
  pieces.forEach(q=>{
    q.node.classList.toggle('active',p===q);
    q.node.setAttribute('aria-pressed',String(q===p));
  });
  instruction();
}
function score(){
  $('stars').textContent=total();
  $('score').setAttribute('aria-label',`${total()} von ${3*maxLevel} Sternen gesammelt, Bestzeiten ansehen`);
}
const starsHtml=n=>[1,2,3].map(i=>icon('star',i<=n?'earned':'')).join('');
function update(){
  const count=pieces.filter(p=>p.opt).length;
  $('level').textContent='Level '+local(level);
  score();
  const possible=Math.max(1,3-used);
  $('potential').innerHTML=starsHtml(possible);
  $('potential').title=possible+' von 3 Sternen möglich';
  $('progress').textContent=`${count} / ${pieces.length} Teile`;
  $('undo').disabled=won||!history.length;
  for(const p of pieces){
    p.node.setAttribute('aria-label',`Teil ${p.index+1}, ${p.name}, ${p.paint[0]}, ${p.opt?'eingesetzt':'frei'}`);
    p.node.dataset.rot=p.rot;
  }
  instruction();
  clock();
}
function options(p){
  const mask=pieces.reduce((m,q)=>p!==q&&q.opt?m|q.opt.mask:m,0n);
  return board.placements[p.index].filter(o=>o.rot===p.rot&&!(o.mask&mask));
}
function nearest(p,x,y,mode='mouse'){
  const tap=mode==='tap', touch=mode==='touch';
  const cell=S*view.unit*zoom;
  let best=null,dist=tap?Infinity:touch?clamp(.36*cell,10,26):clamp(.28*cell,6,20);
  for(const o of options(p)){
    const pos=atOption(o);
    const d=Math.hypot(pos.x-x,pos.y-y);
    if(d>=dist)continue;
    if(tap&&!o.cells.some(c=>{
      const center=pts(c).map(q=>gridPoint(q.x,q.y));
      const d=Math.hypot(x-center.reduce((s,p)=>s+p.x,0)/3,y-center.reduce((s,p)=>s+p.y,0)/3);
      return d<Math.max(14,.62*S*view.unit*zoom);
    }))continue;
    best=o;dist=d;
  }
  return best;
}
function remember(){
  if(history.length>=120)history.shift();
  history.push(pieces.map(p=>({rot:p.rot,opt:p.opt,slot:p.slot,free:p.free})));
}
function changed(){
  if(paidHint&&paidHint.basis!==placementKey()){paidHint=null;clearHint()}
  if(pieces.every(p=>p.opt)){finish();return}
  update();writeState();
}
function undo(){
  if(!history.length||won||track)return;
  const items=history.pop();
  items.forEach((v,i)=>Object.assign(pieces[i],v));
  pieces.filter(p=>p.opt).forEach(p=>deck.prepend(p.node));
  choose(null);arrange(230);changed();sound('undo');
}
function rotate(p,dir){
  if(!p||won||track)return;
  remember();
  choose(p);
  if(p.opt){
    p.free={cx:p.opt.cx,cy:p.opt.cy};
    p.opt=null;
  }
  p.rot=rotation(p.rot+dir);
  if(p.free){
    // A turn never chases a different slot. Only snap over the same pivot,
    // and only if the new orientation leaves all other stones untouched.
    const at=rest(p);
    const tolerance=p.free.cx!==undefined ? .01 : Math.min(14,.25*S*view.unit*zoom);
    const fit=options(p).find(o=>{
      const target=atOption(o);
      return Math.hypot(target.x-at.x,target.y-at.y)<=tolerance;
    });
    if(fit){place(p,fit,null,true);return}
    bringForward(p);
  }
  pose(p,rest(p),185);
  changed();sound('turn');
}
function shuffle(){
  if(won||track)return;
  remember();choose(null);
  const free=pieces.filter(p=>!p.opt),slots=free.map(p=>p.slot);
  for(let i=slots.length-1;i>0;i--){
    const j=Math.floor(Math.random()*i);
    [slots[i],slots[j]]=[slots[j],slots[i]];
  }
  free.forEach((p,i)=>{
    p.free=null;
    p.rot=rotation(p.rot+1+Math.floor(Math.random()*5));p.slot=slots[i];
  });
  arrange(310);changed();sound('turn');
}
function bringForward(p){
  if(deck.lastElementChild===p.node)return;
  const focus=p.node===document.activeElement;
  deck.append(p.node);
  if(focus)p.node.focus({preventScroll:true});
}
function place(p,o,free=null,turning=false){
  const same=p.opt===o&&p.free===free;
  if(!same&&!turning)remember();
  p.opt=o;p.free=free;
  if(o)p.rot=o.rot;
  pose(p,rest(p),turning?185:free?100:175);
  if(o&&deck.firstElementChild!==p.node){
    const focus=p.node===document.activeElement;
    deck.prepend(p.node);
    if(focus)p.node.focus({preventScroll:true});
  }
  if(same){suggest(null);instruction();return}
  if(o||!free)clearHint();
  choose((o||free)?p:null);
  if(o){
    const rect=svg.getBoundingClientRect();
    burst(rect.left+p.at.x,rect.top+p.at.y,p.paint[1]);
    if(prefs.vibrate)navigator.vibrate?.(16);
    if(prefs.motion){
      const glow=edge($('preview'),outline(o.cells),p.paint[1],5);
      const flash=glow.animate([{opacity:1,strokeWidth:3},{opacity:0,strokeWidth:23}],{duration:420,easing:'ease-out'});
      flash.onfinish=()=>glow.remove();
    }
    sound('snap');
  }else if(!free)sound('undo');
  changed();
}
function wallet(tier){
  const {start,end,perHint}=tier;
  let completed=0;
  for(let n=start;n<=end;n++)if(state.records[n]?.tipCredit)completed++;
  const earned=Math.floor(completed/perHint);
  const available=Math.max(0,earned-state.tipSpends[start].length);
  const progress=completed%perHint;
  const left=perHint-progress;
  return {available,progress,left,exhausted:completed+left>end-start+1};
}
function hintStatus(t=elapsed()){
  const tier=tierOf(level),bank=wallet(tier);
  const wait=Math.max(0,Math.ceil(hintDelay-t));
  const mode=paidHint?'active':!bank.available?'earn':wait?'wait':'ready';
  const stock=`${bank.available} ${bank.available===1?'Tipp':'Tipps'}`;
  const goal=bank.exhausted?'Alle Tipps dieser Stufe wurden verwendet.':
    `Löse noch ${bank.left} ${bank.left===1?'weiteres Level':'verschiedene Level'} auf „${tier.name}“ für einen Tipp.`;
  const message=mode==='active'?`Aktuellen Tipp kostenlos ansehen · ${stock} im Vorrat`:
    mode==='earn'?goal+(bank.exhausted?'':` Tipps sind ab ${format(hintDelay)} Spielzeit verfügbar.`):
    mode==='wait'?`${stock} im Vorrat. Freigabe bei ${format(hintDelay)} Spielzeit.`:
    `Einen Tipp einsetzen · ${stock} im Vorrat · ${Math.max(1,2-used)} von 3 Sternen danach möglich`;
  return {mode,message,wait,perHint:tier.perHint,...bank};
}
function renderHint(t){
  const btn=$('hint'),{mode,message,wait,available,progress,perHint,exhausted}=hintStatus(t);
  btn.disabled=won;
  if($('notice').dataset.hint&&(won||$('notice').dataset.hint!==mode))hideHintNotice();
  const label=mode==='earn'?(exhausted?'Tipp':`Tipp ${progress}/${perHint}`):mode==='wait'?format(wait):mode==='active'?'Ansehen':'Tipp';
  if(btn.dataset.state===mode&&btn.title===message&&btn.querySelector('span')?.textContent===label)return;
  const symbol=mode==='earn'?'lock':mode==='wait'?'timer':'hint';
  btn.dataset.state=mode;
  btn.title=message;
  btn.setAttribute('aria-label',message);
  btn.innerHTML=icon(symbol)+`<span>${label}</span>`+(available?`<small>${available}</small>`:'');
}
function placementKey(){
  return pieces.map(p=>p.opt?.mask.toString(36)??'-').join('.');
}
function displayPaidHint(){
  const {p,opt,remove}=paidHint;
  clearHint();center();choose(p);
  advice=paidHint;
  if(!remove)mark(opt,$('hints'),'#ffdd65',.31,true);
  else mark(p.opt,$('hints'),'#ff948e',.26,true);
  update();
}
function restoreHint(saved){
  // Never run the solver from an old, unpaid hintIndex. Restore only the
  // exact mark that was already purchased for this board and arrangement.
  const h=saved?.paidHint;
  if(!used||seconds<hintDelay||!h||!state.tipSpends[tierOf(level).start].includes(h.id)||
     !Number.isInteger(h.index)||h.basis!==placementKey())return;
  const p=pieces[h.index];
  const opt=board.placements[h.index]?.find(o=>o.rot===h.rot&&o.di===h.di&&o.dj===h.dj);
  if(!p||!opt||(h.remove&&!p.opt))return;
  paidHint={p,opt,remove:!!h.remove,id:h.id,basis:h.basis};
  if(saved.hintIndex===h.index)displayPaidHint();
  else renderHint();
}
function giveHint(){
  if(!inGame()||won||track||document.hidden||document.querySelector('dialog[open]'))return;
  const {mode,message}=hintStatus();
  if(mode==='active'){displayPaidHint();writeState();return}
  if(mode!=='ready'){renderHint();notify(message,3800,mode);return}
  const locked=pieces.filter(p=>p.opt).map(p=>p.opt);
  const result=searchHint(board,locked);
  if(!result){notify('Kein Tipp verfügbar');return}
  const {solution,wrong}=result;
  let p;
  if(wrong.length){
    const fixed=locked.reduce((mask,o)=>mask|o.mask,0n);
    const move=wrong.find(o=>!(solution[o.index].mask&(fixed^o.mask)));
    p=pieces[(move||wrong[0]).index];
  }else p=(selected&&!selected.opt)?selected:pieces.find(p=>!p.opt);
  if(!p)return;
  const opt=solution[p.index];
  if(!opt)return;
  const remove=locked.some(o=>o.index!==p.index&&(opt.mask&o.mask));
  if(remove&&!p.opt)return;
  const id=crypto.randomUUID?.()??Date.now()+'-'+Math.random().toString(36).slice(2);
  state.tipSpends[tierOf(level).start].push(id);
  paidHint={id,p,opt,remove,basis:placementKey()};
  used++;
  displayPaidHint();writeState();sound('tap');
}

// One pointer is a tap/drag. A second pointer cancels the tentative move
// before pinching. No placement is committed until the final pointerup.
const point=e=>{
  const r=svg.getBoundingClientRect();
  return {x:e.clientX-r.left,y:e.clientY-r.top};
};
function cancelDrag(){
  const p=track?.p;
  track=null;pointers.clear();
  if(p){
    p.node.classList.remove('dragging');
    p.node.style.opacity='';
    pose(p,rest(p),120);
    suggest(null);
  }
}
function pinch(){
  const [a,b]=pointers.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
}
function atPointer(e,pt){
  const node=e.target.closest('.piece');
  if(node)return pieces[+node.dataset.index];
  // Small stones have an extra touch margin. Actual faces always take priority.
  if(e.pointerType==='mouse')return null;
  let hit=null,best=13;
  for(const p of pieces){
    if(p.opt)continue;
    for(const c of p.cells){
      const ps=pts(c).map(q=>{
        const v=rotateXY(q.x-p.cx,q.y-p.cy,p.rot);
        return {x:p.at.x+v.x*p.at.s,y:p.at.y+v.y*p.at.s};
      });
      ps.forEach((v,i)=>{
        const u=ps[(i+1)%3],dx=u.x-v.x,dy=u.y-v.y;
        const f=clamp(((pt.x-v.x)*dx+(pt.y-v.y)*dy)/(dx*dx+dy*dy),0,1);
        const dist=Math.hypot(pt.x-v.x-f*dx,pt.y-v.y-f*dy);
        if(dist<best){best=dist;hit=p}
      });
    }
  }
  return hit;
}
// Use a single event for both press- and release-triggered context menus.
// Leave the browser menu available on the background and outside the game.
svg.addEventListener('contextmenu',e=>{
  const node=e.target.closest('.piece');
  if(!node||e.button!==2||e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)return;
  e.preventDefault();
  if(!inGame()||won||track||document.querySelector('dialog[open]'))return;
  rotate(pieces[+node.dataset.index],-1);
});
svg.addEventListener('pointerdown',e=>{
  if(e.button!==0||won)return;
  e.preventDefault();
  const pt=point(e);
  svg.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,pt);
  if(pointers.size>=2){
    if(track?.p){
      const p=track.p;
      p.node.classList.remove('dragging');
      p.node.style.opacity='';
      pose(p,rest(p));
    }
    suggest(null);track={pinch:pinch()};return;
  }
  const p=atPointer(e,pt);
  track={id:e.pointerId,p,pt,at:p?.at,pan:{...pan},time:performance.now()};
  if(p){
    choose(p);
    bringForward(p);
  }
});
function move(e){
  if(!pointers.has(e.pointerId)||!track)return;
  const pt=point(e);
  pointers.set(e.pointerId,pt);
  if(track.pinch){
    if(pointers.size!==2)return;
    const a=track.pinch,b=pinch();
    zoomAt(zoom*b.d/a.d,a.x,a.y);
    pan.x+=b.x-a.x;pan.y+=b.y-a.y;constrain();
    track.pinch=b;return;
  }
  if(track.id!==e.pointerId)return;
  const {p,at}=track;
  const dx=pt.x-track.pt.x,dy=pt.y-track.pt.y;
  if(!track.moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?7:4))return;
  if(!track.moved&&p)p.node.classList.add('dragging');
  track.moved=true;
  if(!p){
    if(zoom!==1||pan.x||pan.y){
      pan.x=track.pan.x+dx;pan.y=track.pan.y+dy;constrain();
    }
    return;
  }
  const s=view.unit*zoom;
  const x=pt.x+(at.x-track.pt.x)*s/at.s,y=pt.y+(at.y-track.pt.y)*s/at.s;
  const o=nearest(p,x,y,e.pointerType);
  suggest(o);
  pose(p,{x,y,s,rot:p.rot});
  p.node.style.opacity=o?'.79':'.95';
}
svg.addEventListener('pointermove',move);
svg.addEventListener('pointerup',e=>{
  if(!pointers.has(e.pointerId))return;
  move(e);
  pointers.delete(e.pointerId);
  if(!track||track.pinch){
    if(!pointers.size)track=null;
    return;
  }
  const {p,moved,time}=track,pt=point(e);
  track=null;
  if(!p){
    if(!moved&&selected){
      const o=nearest(selected,pt.x,pt.y,'tap');
      if(o)place(selected,o);
      else if(!advice)choose(null);
    }
    return;
  }
  p.node.style.opacity='';
  p.node.classList.remove('dragging');
  if(!moved){
    if(prefs.tap&&performance.now()-time<370)rotate(p,1);
    else if(p.opt)deck.prepend(p.node);
    return;
  }
  const o=preview;
  suggest(null);
  place(p,o,o?null:freeSpot(p.at,pt));
});
for(const event of ['pointercancel','lostpointercapture']){
  svg.addEventListener(event,e=>{if(pointers.has(e.pointerId))cancelDrag()});
}
window.addEventListener('blur',cancelDrag);
svg.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return;
  e.preventDefault();
  const pt=point(e);
  zoomAt(zoom*Math.exp(-clamp(e.deltaY,-150,150)*.0015),pt.x,pt.y);
},{passive:false});
$('zoomIn').onclick=()=>zoomAt(zoom*1.25);
$('zoomOut').onclick=()=>zoomAt(zoom/1.25);
$('zoomReset').onclick=()=>{if(!track)center()};

function turn(dir){
  if(!selected)choose(pieces.find(p=>!p.opt));
  rotate(selected,dir);
}
document.addEventListener('keydown',e=>{
  if(!inGame()||won||track||document.querySelector('dialog[open]')||e.altKey)return;
  const k=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey){
    if(k==='z'){e.preventDefault();undo()}
    return;
  }
  if(k==='escape'){choose(null);return}
  if(k==='q'||k==='e'){turn(k==='q'?-1:1);return}
  const chosen=k.length===1?'1234567890-+'.indexOf(k):-1;
  if(pieces[chosen]){
    const p=pieces[chosen];
    p.node.focus({preventScroll:true});choose(p);return;
  }
  if(!selected||e.target.closest('button'))return;
  const p=selected;
  if(k==='delete'&&p.opt){place(p,null);return}
  if(k==='enter'||k===' '){
    e.preventDefault();
    if(preview)place(p,preview);
    else rotate(p,1);
  }else if(k.startsWith('arrow')){
    e.preventDefault();
    const opts=options(p).sort((a,b)=>a.cy-b.cy||a.cx-b.cx);
    if(!opts.length){notify('Keine freie Position in dieser Drehung.');return}
    const dir=['arrowright','arrowdown'].includes(k)?1:-1;
    const idx=preview?opts.indexOf(preview):dir===1?-1:0;
    suggest(opts[(idx+dir+opts.length)%opts.length]);instruction();
  }
});
let used=0;
function load(n,progress=null){
  hideHintNotice();cancelDrag();clearTimeout(finishTimeout);
  main.className='';$('home').hidden=$('summit').hidden=true;
  level=n;board=build(level);pieces=board.pieces;
  const wi=worldOf(n),[name,color]=worlds[wi];
  main.style.setProperty('--tone',color);
  $('world').textContent=tierOf(n).name+' · '+name;
  $('compactRank').textContent=tierOf(n).name;
  $('game').setAttribute('aria-label',tierOf(n).name+', Level '+local(n)+' von 100');
  window.PrismArt.scene(wi);
  zoom=1;pan={x:0,y:0};
  history=[];won=false;paidHint=null;lastTick=null;
  const saved=+progress?.level===n&&Array.isArray(progress.pieces)&&progress.pieces.length===pieces.length?progress:null;
  used=Math.floor(positive(saved?.hintsUsed));
  seconds=positive(saved?.elapsed);
  let occupied=0n;
  const slots=saved?.pieces.map(v=>v?.slot);
  const validSlots=slots&&new Set(slots).size===pieces.length&&slots.every(i=>Number.isInteger(i)&&i>=0&&i<pieces.length);
  // Keep the familiar starting orientations and colours on migrated boards.
  const original=level<=20?level:level>=101&&level<=130?level-80:level>=201&&level<=250?level-150:0;
  deck.replaceChildren();drawBoard();
  for(const [i,p] of pieces.entries()){
    const item=saved?.pieces[i];
    p.slot=validSlots?slots[i]:i;
    p.rot=rotation(item?.rot??(level===1?[1,3,0][i]:(original||level)+i*2));
    p.opt=null;p.free=readSpot(item?.free);
    p.paintId=(i+(original||level)-1)%(original?(original<=50?6:10):palette.length);p.paint=palette[p.paintId];
    if(item?.snapped&&item.placement){
      const v=item.placement;
      const o=board.placements[i].find(q=>q.rot===+v.rot&&q.di===+v.di&&q.dj===+v.dj);
      if(o&&!(o.mask&occupied)){
        p.opt=o;p.free=null;p.rot=o.rot;occupied|=o.mask;
      }
    }
    drawPiece(p);
  }
  if(pieces.every(p=>p.opt))pieces.at(-1).opt=null;
  pieces.filter(p=>p.opt).forEach(p=>deck.prepend(p.node));
  clearHint();choose(null);update();layout();
  restoreHint(saved);
  if(prefs.motion)pieces.forEach((p,i)=>{
    p.node.animate([{transform:transform({...p.at,s:p.at.s*.76,y:p.at.y+16}),opacity:0},{transform:transform(p.at),opacity:1}],
      {duration:355,delay:i*55,fill:'backwards',easing:'cubic-bezier(.12,.79,.24,1.08)'});
  });
}
function switchTo(n,resume=false){
  const run=state.runs[tierOf(n).start];
  closeAll();
  load(n,resume&&+run?.level===n?run:null);writeState();
}
function finish(){
  seconds=Math.max(.01,elapsed());lastTick=null;won=true;
  const record=state.records[level]||{stars:0,best:0},stars=Math.max(1,3-used);
  const best=record.best?Math.min(record.best,seconds):seconds;
  state.records[level]={stars:Math.max(record.stars,stars),best,tipCredit:true};
  const tier=tierOf(level),final=level===tier.end;
  state.gates[tier.start]=Math.max(state.gates[tier.start],Math.min(tier.end,level+1));
  state.unlocked=Math.max(state.unlocked,Math.min(maxLevel,level+1));
  update();writeState();
  $('winTitle').textContent=Object.keys(state.records).length===maxLevel&&final?'Alle 300 Level geschafft!':
    final&&stats(tier).full?tier.name+' · 100 Level geschafft!':`Level ${local(level)} geschafft!`;
  $('win').classList.toggle('final',final);
  $('win').querySelector('.cup').hidden=!final;
  $('winStars').innerHTML=Array.from({length:3},(_,i)=>icon('star',i<stars?'earned':'')).join('');
  $('winStars').setAttribute('aria-label',`${stars} von 3 Sternen`);
  $('winMessage').textContent=record.best&&seconds<record.best?'Neue Bestzeit!':
    stars===3?'Perfekt gelöst, ganz ohne Tipp!':`Du hast ${stars} ${stars===1?'Stern':'Sterne'} verdient.`;
  $('duration').textContent=format(seconds);
  $('best').textContent=format(best);
  $('helpCount').textContent=used;
  renderReward(tier,!record.tipCredit);
  $('done').hidden=!final;
  $('nextLevel').hidden=level===maxLevel||final&&stats(tierOf(level+1)).full;
  $('nextLevel').querySelector('span').textContent=final&&level<maxLevel?'Weiter mit „'+tierOf(level+1).name+'“':'Nächstes Level';
  if(prefs.motion){
    const sequence=pieces.slice().sort((a,b)=>(a.at.x+a.at.y)-(b.at.x+b.at.y));
    sequence.forEach((p,i)=>p.node.firstElementChild.animate(
      [{filter:'brightness(1)'},{filter:'brightness(1.66) saturate(.72)'},{filter:'brightness(1)'}],
      {duration:420,delay:i*365/sequence.length}));
  }
  burst(innerWidth/2,innerHeight*.54,'',true);
  sound('win');
  finishTimeout=setTimeout(()=>{
    openDialog('win');
    $(final?'done':'nextLevel').focus({preventScroll:true});
  },prefs.motion?800:0);
}
function renderReward(tier,first){
  const {progress,available,left,exhausted}=wallet(tier);
  const earned=first&&progress===0;
  const reward=$('winReward');
  reward.classList.toggle('earnedTip',earned);
  const text=earned?'+1 Tipp verdient!':!first?'Dieses Level zählt nur einmal.':
    exhausted?'Alle Tipps dieser Stufe verdient.':left===1?'Noch 1 Level bis zum Tipp':`Noch ${left} Level bis zum Tipp`;
  const dots=Array.from({length:tier.perHint},(_,i)=>`<i class="${earned||i<progress?'lit':''}"></i>`).join('');
  reward.innerHTML=`<span class="tipIcon">${icon('hint')}</span><span class="tipGoal">${text}<span class="tipSteps" aria-hidden="true">${dots}</span></span><span class="tipStock">Vorrat <strong>${available}</strong></span>`;
}
function openDialog(id){
  if(inGame()&&won&&!$('win').open&&id!=='win')return;
  hideHintNotice();cancelDrag();
  const d=$(id);
  d.showModal();clock();
  d.scrollTop=0;
}
function closeAll(){document.querySelectorAll('dialog[open]:not(#cloudModal)').forEach(n=>n.close())}
for(const dlg of document.querySelectorAll('dialog')){
  dlg.querySelectorAll('.close,.closeText').forEach(btn=>btn.onclick=()=>dlg.close());
  dlg.addEventListener('close',()=>{clock();if(dlg.id==='cloudModal')$('cloudPass').value=''});
  if(dlg.id==='win'){
    dlg.addEventListener('cancel',e=>{
      e.preventDefault();
      if(!$('done').hidden)$('done').click();else home();
    });
  }else{
    dlg.addEventListener('click',e=>{
      if(e.target!==dlg)return;
      const r=dlg.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
    });
  }
}
function ask(n){
  if(!inGame()||tierOf(n)!==tierOf(level)){
    if(inGame()&&!won)writeState();
    const paused=state.runs[tierOf(n).start];
    if(paused&&+paused.level!==n&&(paused.elapsed||paused.hintsUsed||paused.pieces.some(p=>p?.snapped||p?.free))){
      $('confirmTitle').textContent=`Zu Level ${local(n)} wechseln?`;
      $('confirm').textContent='Wechseln';
      $('reason').textContent=`Das ersetzt deinen Versuch in „${tierOf(n).name}“, Level ${local(paused.level)}. Sterne und Bestzeiten bleiben erhalten.`;
      $('confirm').onclick=()=>switchTo(n);
      openDialog('confirmModal');return;
    }
    switchTo(n,true);return;
  }
  if(won||(!history.length&&!used&&!pieces.some(p=>p.opt||p.free)&&elapsed()<1)){switchTo(n);return}
  const reset=n===level;
  $('confirmTitle').textContent=reset?'Level neu starten?':`Zu Level ${local(n)} wechseln?`;
  $('confirm').textContent=reset?'Neu starten':'Wechseln';
  $('reason').textContent='Der laufende Versuch geht verloren. Die Wartezeit beginnt von vorn.'+
    (used?' Genutzte Tipps bleiben verbraucht.':'')+' Sterne und Bestzeiten bleiben erhalten.';
  $('confirm').onclick=()=>switchTo(n);
  openDialog('confirmModal');
}
let page=1;
function stats({start,end}){
  let count=0,perfect=0,stars=0;
  for(let n=start;n<=end;n++){
    const r=state.records[n];
    if(!r)continue;
    count++;stars+=r.stars;
    if(r.stars===3)perfect++;
  }
  const size=end-start+1;
  return {count,perfect,stars,size,full:size===count};
}
function destination(tier){
  const run=state.runs[tier.start];
  if(run)return +run.level;
  for(let i=tier.start;i<=state.gates[tier.start];i++)if(!state.records[i])return i;
  return tier.start;
}
// Faceted triangular emblems: each successive difficulty has another row.
function emblem(t,i){
  const rows=i+2,side=104/rows,h=side*Math.sqrt(3)/2;
  let facets='';
  for(let r=0;r<rows;r++){
    for(let j=0;j<=2*r;j++){
      const flip=j%2, x=90+(j-r)*side/2, y=14+(r+flip)*h;
      const dy=h*(flip?-1:1), dx=side/2;
      const a=`${x} ${y}`,b=`${x-dx} ${y+dy}`,c=`${x+dx} ${y+dy}`;
      const k=`${x+dx*.13} ${y+dy*.64}`;
      facets+=`<g opacity="${flip?.75:1}">
      <path d="M${a}L${b} ${c}Z" fill="url(#cut${i})" stroke="${t.color}" stroke-width="1.4"/>
      <path d="M${a}L${b} ${k}Z" fill="#fff" opacity="${.15+(j%3)*.07}"/>
      <path d="M${b}L${c} ${k}Z" fill="${t.dark}" opacity=".57"/>
      <path d="M${a}L${k} ${b}" stroke="white" opacity=".53" fill="none" stroke-width=".8"/></g>`;
    }
  }
  return `<svg class="emblem" viewBox="0 0 180 130" aria-hidden="true">
    <defs><linearGradient id="cut${i}" x2=".78" y2="1"><stop stop-color="#fff"/><stop offset=".34" stop-color="${t.color}"/><stop offset="1" stop-color="${t.dark}"/></linearGradient></defs>
    <g fill="none" stroke="currentColor"><circle cx="90" cy="68" r="55" opacity=".25"/><circle cx="90" cy="68" r="61" stroke-dasharray="1 6" opacity=".55"/>
    <ellipse cx="90" cy="73" rx="87" ry="25" transform="rotate(-18 90 73)" opacity=".55"/></g>
    <g class="float">${facets}
    <path d="M90 14 38 104H142Z" stroke="#fff" opacity=".86" fill="none" stroke-linejoin="round"/>
    <path class="spark" fill="white" d="M90 1 92 12 103 14 92 16 90 27 88 16 77 14 88 12Z"/></g>
    <path d="M12 108C32 130 154 86 170 57" fill="none" stroke="white" opacity=".7" stroke-width=".9"/>
    <circle cx="29" cy="113" r="2.6" fill="white"/><circle cx="145" cy="36" r="2" fill="currentColor"/></svg>`;
}
function renderPaths(){
  score();
  const count=Object.keys(state.records).length;
  $('journey').textContent=count?`${count} von ${maxLevel} Leveln geschafft`:'3 × 100 Level';
  $('paths').replaceChildren();
  tiers.forEach((t,i)=>{
    const {size,count,full}=stats(t),next=destination(t),{available}=wallet(t);
    const button=document.createElement('button');
    button.dataset.start=t.start;
    const run=state.runs[t.start],showResults=full&&!run;
    button.style.setProperty('--color',t.color);
    button.style.setProperty('--deep',t.dark);
    const active=(state.savedAt||count||state.lastLevel>1)&&tierOf(state.lastLevel)===t&&!showResults;
    button.classList.toggle('recent',!!active);
    const caption=showResults?'Ergebnis':run||count?'Weiter · Level '+local(next):'Level 1 starten';
    const balance=available?`<span class="bank" aria-label="${available} ${available===1?'Tipp':'Tipps'} im Vorrat">${icon('hint')}${available}</span>`:'';
    button.innerHTML=emblem(t,i)+`<span class="rank">${t.name}${balance}</span>
      <span class="detail">${t.parts} Teile · 100 Level</span>
      <span class="track"><i style="width:${count*100/size}%"></i></span>
      <span class="counter">${count} / ${size} geschafft</span>
      <span class="go">${caption}${icon(showResults?'star':'next')}</span>`;
    button.onclick=()=>{
      if(showResults){showSummary(t.end,true);return}
      switchTo(next,true);
    };
    $('paths').append(button);
  });
}
function home(){
  hideHintNotice();cancelDrag();clearTimeout(finishTimeout);closeAll();
  if(inGame()&&!won)writeState();
  if(state.summary){state.summary=false;save()}
  lastTick=null;won=false;
  main.style.removeProperty('--tone');
  main.className='menu';$('home').hidden=false;$('summit').hidden=true;
  window.PrismArt.scene(0);
  renderPaths();
}
function showSummary(n,individual=false){
  cancelDrag();clearTimeout(finishTimeout);closeAll();
  lastTick=null;won=true;level=n;
  main.className='finished';$('home').hidden=true;$('summit').hidden=false;
  window.PrismArt.scene(worldOf(n));
  const tier=tierOf(n),all=!individual&&Object.keys(state.records).length===maxLevel;
  const r=stats(all?{start:1,end:maxLevel}:tier);
  $('award').textContent=all?'Alle drei Stufen':`${tier.name} · Level 1–100`;
  $('summitTitle').textContent=all?'Alle 300 Level geschafft!':r.full?'100 Level geschafft!':'Finale geschafft!';
  $('completed').textContent=`${r.count} / ${r.size}`;
  $('collected').textContent=`${r.stars} / ${3*r.size}`;
  $('perfect').textContent=`${r.perfect} / ${r.size}`;
  score();
  $('summitTitle').focus({preventScroll:true});
  if(prefs.motion)burst(innerWidth/2,innerHeight*.42,'',true);
}
// Each tab shows ten groups of ten. Keep the current selection independent
// of the puzzle on the playing surface until a level has actually been chosen.
function grid(n){
  const tier=tierOf(n),ci=chapter(n),start=tier.start+10*ci,end=start+9;
  const [name,color]=worlds[worldOf(n)];
  page=n;
  $('levelsModal').style.setProperty('--tone',color);
  const {count,stars}=stats(tier);
  $('records').textContent=`${count} / 100 geschafft · ${stars} / 300 Sterne`;
  const modes=$('difficultyTabs');
  if(!modes.children.length)tiers.forEach(t=>{
    const btn=document.createElement('button');
    btn.textContent=t.name;
    btn.style.setProperty('--rank',t.color);
    btn.onclick=()=>grid(t===tierOf(currentLevel())?currentLevel():stats(t).full&&!state.runs[t.start]?t.end:destination(t));
    modes.append(btn);
  });
  [...modes.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(tiers[i]===tier)));
  const tabs=$('worlds');
  if(!tabs.children.length)for(let i=0;i<10;i++){
    const btn=document.createElement('button');
    btn.textContent=`${i*10+1}–${i*10+10}`;
    btn.onclick=()=>grid(tierOf(page).start+i*10);
    tabs.append(btn);
  }
  [...tabs.children].forEach((btn,i)=>{
    const [label,c]=worlds[tier.scenes[i]];
    btn.title=`${tier.name} · ${label} · Level ${btn.textContent}`;
    btn.setAttribute('aria-label',btn.title);
    btn.style.setProperty('--planet',c);
    btn.setAttribute('aria-pressed',String(i===ci));
    btn.classList.toggle('locked',tier.start+10*i>state.gates[tier.start]);
  });
  const grids=$('grids');
  const first=window.TriangleLogic.levels[start-1].pieceCount,last=window.TriangleLogic.levels[end-1].pieceCount;
  grids.innerHTML=`<h3>${name} <span>${first===last?first:first+'–'+last} Teile</span></h3><div class="levelGrid"></div>`;
  const group=grids.lastElementChild,active=currentLevel();
  for(let n=start;n<=end;n++){
    const btn=document.createElement('button'),rec=state.records[n];
    btn.disabled=n>state.gates[tier.start];
    btn.classList.toggle('current',n===active);
    btn.textContent=String(local(n));
    const cells=window.TriangleLogic.levels[n-1].target,points=cells.flatMap(pts);
    const x=points.map(p=>p.x),y=points.map(p=>p.y);
    const left=Math.min(...x),top=Math.min(...y);
    const mini=el('svg',{class:'mini','aria-hidden':true,viewBox:[left-4,top-4,Math.max(...x)-left+8,Math.max(...y)-top+8].join(' ')},btn);
    el('path',{d:cells.map(face).join(''),fill:'currentColor',stroke:'#182c51','stroke-width':4},mini);
    if(rec)btn.insertAdjacentHTML('beforeend',`<span>${starsHtml(rec.stars)}</span><small>${format(rec.best)}</small>`);
    else if(btn.disabled)btn.insertAdjacentHTML('beforeend',icon('lock'));
    btn.setAttribute('aria-label',`Level ${local(n)}`+(rec?`, ${rec.stars} Sterne, Bestzeit ${format(rec.best)}`:btn.disabled?', gesperrt':''));
    btn.onclick=()=>inGame()&&n===level&&!won?$('levelsModal').close():ask(n);
    group.append(btn);
  }
}
function currentLevel(){
  if(!main.classList.contains('menu'))return level;
  const tier=tierOf(state.lastLevel);
  return stats(tier).full&&!state.runs[tier.start]?tier.end:destination(tier);
}
function levelChoice(){
  grid(currentLevel());openDialog('levelsModal');
}
$('openLevels').onclick=$('pickLevel').onclick=$('score').onclick=$('finishLevels').onclick=levelChoice;
$('nextLevel').onclick=()=>{
  const tier=tierOf(level);
  if(level<maxLevel)switchTo(level===tier.end?destination(tierOf(level+1)):level+1,true);
};
$('done').onclick=()=>showSummary(level);
$('homeBtn').onclick=$('finishHome').onclick=home;
$('homeHelp').onclick=()=>openDialog('helpModal');
$('again').onclick=()=>switchTo(level);
$('undo').onclick=undo;
$('ccw').onclick=()=>turn(-1);
$('cw').onclick=()=>turn(1);
$('shuffle').onclick=shuffle;
$('reset').onclick=()=>ask(level);
$('hint').onclick=()=>giveHint();
$('help').onclick=$('moreHelp').onclick=()=>openDialog('helpModal');
$('settings').onclick=()=>openDialog('settingsModal');
$('cloudOpen').onclick=()=>openDialog('cloudModal');
function settings(){
  for(const key of ['tap','motion','scene','sound','vibrate']) $(key+'Switch').checked=!!prefs[key];
  document.documentElement.classList.toggle('still',!prefs.motion);
  $('universe').hidden=!prefs.scene;
  $('audio').innerHTML=icon(prefs.sound?'audio':'mute');
  $('audio').title=prefs.sound?'Ton ausschalten':'Ton einschalten';
  $('audio').setAttribute('aria-label',$('audio').title);
  $('audio').setAttribute('aria-pressed',String(!!prefs.sound));
  if(pieces)instruction();
}
for(const input of document.querySelectorAll('.toggle input')){
  input.onchange=()=>{
    prefs[input.id.slice(0,-6)]=input.checked;persist(prefKey,prefs);settings();
    if(input.id==='soundSwitch')sound('tap');
  };
}
$('vibrateSwitch').parentElement.hidden=!navigator.vibrate;
$('audio').onclick=()=>$('soundSwitch').click();
function fullscreen(){
  const active=!!document.fullscreenElement;
  $('full').hidden=$('moreFull').hidden=!document.fullscreenEnabled;
  const label=active?'Vollbild beenden':'Vollbild';
  $('full').title=label;
  $('full').setAttribute('aria-label',label);
  $('full').innerHTML=icon(active?'exit':'full');
  $('moreFull').innerHTML=$('full').innerHTML+label;
}
$('full').onclick=$('moreFull').onclick=async()=>{
  $('settingsModal').close();
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{notify('Vollbild ist in diesem Browser nicht verfügbar.')}
};
document.addEventListener('fullscreenchange',fullscreen);
settings();fullscreen();
const savedGame=read(storageKey);
state=normalize(savedGame.version===4?savedGame:read(oldKey));
// Keep the previous key as an untouched backup for clients with an older build.
if(savedGame.version!==4&&(state.savedAt||state.progress||Object.keys(state.records).length))persist(storageKey,state);
if(state.summary)showSummary(state.lastLevel);else home();
new ResizeObserver(()=>layout()).observe(svg);

})();
