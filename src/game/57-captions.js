/* ---- captions, for anything you would otherwise only hear ---- */
const CAPS=[];
function caption(text, colour){
  if(!OPT('caps')) return;
  const el=document.getElementById('caps');
  if(!el) return;
  CAPS.unshift({text, colour:colour||'#cfe6f5', t:3.2});
  if(CAPS.length>3) CAPS.pop();
}
function updateCaps(dt){
  const el=document.getElementById('caps');
  if(!el) return;
  if(!OPT('caps') || !CAPS.length){ if(el.innerHTML) el.innerHTML=''; return; }
  for(let i=CAPS.length-1;i>=0;i--){ CAPS[i].t-=dt; if(CAPS[i].t<=0) CAPS.splice(i,1); }
  el.innerHTML=CAPS.map(c=>'<div style="color:'+c.colour+
    ';opacity:'+Math.min(1,c.t).toFixed(2)+'">'+c.text+'</div>').join('');
}
function goDown(){
  P.downed=true; P.bleed=OPT('easy')?40:26; P.hp=1;
  firing=false;
  const up=mates.filter(m=>m.hp>0).length;
  banner('YOU ARE DOWN', up?'HOLD ON. SOMEONE IS COMING.':'NOBODY LEFT TO REACH YOU','#ff5f6d');
  feed(up ? 'you are down. '+up+' still standing.' : 'you are down, and alone.','var(--warn)');
  sfx.down(P.x,P.z);
}
function pickUp(who){
  P.downed=false; P.bleed=0;
  P.hp=Math.max(1,Math.round(P.maxhp*0.45));
  P.arm=0; P.regen=4;
  banner('BACK UP',(who||'YOU')+' PULLED YOU OUT','#6fd08c');
  feed((who||'you')+' pulled you back up','#6fd08c');
  sparks(new THREE.Vector3(P.x,1.2,P.z),0x6fd08c,16);
  sfx.pick();
}
const flying = () => !!(CAR && CAR.inside && CAR.air && CAR.y > 6);
function hurtP(d, fromGround){
  if(P.downed) return;                       // already on the floor
  if(fromGround && flying()) return;         // they cannot reach you up there
  if(OPT('easy')) d = Math.round(d*0.66);    // forgiving mode
  sfx.hurt();
  P.shake=Math.min(.7,(P.shake||0)+.10+d*.01);
  let rest=d;
  if(P.arm>0){ const a=Math.min(P.arm,rest); P.arm-=a; rest-=a; }
  if(rest>0) P.hp=clamp(P.hp-rest,0,P.maxhp);
  P.regen=6.5;                                   // plates stay dented for a while
  hurtT=.35;
  if(P.hp<=0){
    if(mates.some(m=>m.hp>0)) goDown();      // a squad means a second chance
    else finish(false,'They dragged you down.');
  }
}

let over=false;
function finish(win,txt){
  if(over) return; over=true;
  for(const b of BOMBS) scene.remove(b.g); BOMBS.length=0;
  for(const d of DROPS) scene.remove(d.g); DROPS.length=0;
  for(const c of CASES) scene.remove(c.m); CASES.length=0;
  for(const f of FIGHTERS) scene.remove(f.g); FIGHTERS.length=0;
  const kept = win ? P.scrap : Math.floor(P.scrap/2);
  SAVE.bank += kept; SAVE.runs++;
  if(P.score>SAVE.best) SAVE.best=P.score;
  if(LV.level>SAVE.bestLv) SAVE.bestLv=LV.level;
  SAVE.level=LV.level; SAVE.q=LV.q;
  saveWrite();
  if(win) addScore(600 + Math.max(0,P.rep)*40);
  document.exitPointerLock();
  menuEnd(win?'EXTRACTED':'WIPED', win?'#ffd23f':'#ff5f6d',
    `${txt}<br><br><span style="font-size:26px;color:#ffd23f">${P.score}</span>` +
    `<br><span style="font-size:9px;letter-spacing:.2em">FINAL SCORE \u00b7 LEVEL ${LV.level}` +
    ` \u00b7 ${Math.floor((1200+(SAVE.clock||0)*120-RUN_T)/60)}m ON THE ISLAND</span>` +
    `<br><br><span style="color:#c9a86a">banked ${win?P.scrap:Math.floor(P.scrap/2)} scrap` +
    `${win?'':' (half, you were wiped)'}</span>` +
    `<br><br>chests <b>${P.chests}</b> &nbsp;\u00b7&nbsp; scrap <b>${P.scrap}</b>` +
    ` &nbsp;\u00b7&nbsp; standing <b>${P.rep>0?'+':''}${P.rep}</b>` +
    `<br><br><span class="caps">${M0.name} \u00b7 ${GAMECODE}</span>`);
}
