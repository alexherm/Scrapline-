/* ============ levels and contracts ============ */
let RUN_T = 1200, runWarned = {};      // twenty minutes until the last boat
const LV = { level:1, q:0 };                    // four contracts to a level
const GOALS = [
  {text:'PUT DOWN 6 ZOMBIES',   need:6, kind:'raider'},
  {text:'PUT DOWN 4 ZOMBIES',   need:4, kind:'raider'},
  {text:'PUT DOWN 8 ZOMBIES',   need:8, kind:'raider'},
  {text:'PUT DOWN 5 ZOMBIES',   need:5, kind:'raider'},
  {text:'CRACK 2 STRONGBOXES',   need:2, kind:'box'},
  {text:'SEARCH 8 CHESTS',       need:8, kind:'chest'},
  {text:'SECURE A POWER CELL',   need:1, kind:'cell'},
];
let GOAL = null;
function newGoal(){
  const pool = GOALS.filter(g => !GOAL || g.text !== GOAL.text);
  // mostly fighting, because that is what the island is for
  const combat = pool.filter(g => g.kind === 'raider');
  const pick = (R() < .62 && combat.length) ? combat[(R()*combat.length)|0]
                                            : pool[(R()*pool.length)|0];
  GOAL = { text:pick.text, need:pick.need, kind:pick.kind, have:0 };
}
function goalTick(kind){
  if(!GOAL || GOAL.kind !== kind || !started || over) return;
  GOAL.have++;
  if(GOAL.have < GOAL.need){
    feed(GOAL.text + '   ' + GOAL.have + '/' + GOAL.need, '#ffd23f');
    return;
  }
  addScore(250);
  banner('CONTRACT DONE', '+\u00bc LEVEL', '#ffd23f'); sfx.contract();
  LV.q++;
  if(LV.q >= 4){ LV.q = 0; levelUp(); }
  else { SAVE.q = LV.q; saveWrite(); }
  newGoal();
}
function levelUp(){
  LV.level++;
  SAVE.level=LV.level; SAVE.q=0; saveWrite();
  const crowded = npcs.filter(n=>n.kind==='raider').length >= 22;
  P.maxhp += 12; P.hp = P.maxhp; P.patches += 1;
  addScore(500);
  // once the island is full it stops adding bodies and starts adding elites
  if(crowded){ addPerson('raider', true); }
  else { addPerson('raider'); addPerson('raider', LV.level>=3); }
  banner('LEVEL ' + LV.level,
    '+12 HULL  +1 PATCH  ' + (crowded ? 'A BRUTE ARRIVES' : '2 MORE ZOMBIES'),
    '#6fd08c'); sfx.levelUp();
}
let bannerT = 0;
function banner(big, small, col){
  const el = document.getElementById('banner');
  el.innerHTML = '<div style="font-size:30px;letter-spacing:-1px;color:' + col + '">' +
    big + '</div><div style="font-size:10px;letter-spacing:.2em;color:var(--dim);' +
    'margin-top:6px">' + small + '</div>';
  bannerT = 2.6;
}
