/* ============ a controller, for the couch ============ */
const PAD={on:false, prev:{}, hint:false, move:null, stick:0, lift:0};
function padNow(){
  if(!navigator || typeof navigator.getGamepads!=='function') return null;
  const list=navigator.getGamepads();
  for(let i=0;i<list.length;i++) if(list[i] && list[i].connected) return list[i];
  return null;
}
const dead=v=>Math.abs(v)<0.19?0:(v-Math.sign(v)*0.19)/0.81;
function padEdge(gp,i){
  const now=!!(gp.buttons[i] && gp.buttons[i].pressed);
  const was=!!PAD.prev[i];
  PAD.prev[i]=now;
  return now && !was;
}
function pollPad(dt){
  const gp=padNow();
  if(!gp){ PAD.on=false; PAD.move=null; return; }
  if(!PAD.on){
    PAD.on=true; setInputMode('pad');
    if(!PAD.hint){
      PAD.hint=true;
      feed(TVMODE ? 'controller connected'
                  : 'controller connected \u00b7 TV MODE is on the title screen','#7fb6d8');
    }
  }
  const menuUp = veilEl && veilEl.classList && !veilEl.classList.contains('gone');
  if(menuUp){
    const ly=dead(gp.axes[1]||0);
    PAD.stick-=dt;
    if(padEdge(gp,12) || (ly<-0.6 && PAD.stick<=0)){ focusMove(-1); PAD.stick=.22; }
    if(padEdge(gp,13) || (ly> 0.6 && PAD.stick<=0)){ focusMove( 1); PAD.stick=.22; }
    if(padEdge(gp,0)) focusPress();                  // A
    if(padEdge(gp,1)){                               // B
      if(paused) togglePause();
      else {
        const here=NAV[NAV.length-1]||'home';
        if(here!=='home' && here!=='login') goBack();
      }
    }
    // the shoulder buttons scroll a long list a page at a time
    if(padEdge(gp,4)) veilEl.scrollTop -= veilEl.clientHeight*0.8;
    if(padEdge(gp,5)) veilEl.scrollTop += veilEl.clientHeight*0.8;
    padEdge(gp,2); padEdge(gp,3); padEdge(gp,7); padEdge(gp,9);
    PAD.move=null;
    return;
  }
  PAD.move={x:dead(gp.axes[0]||0), y:dead(gp.axes[1]||0)};
  yaw   -= dead(gp.axes[2]||0)*2.8*dt;
  pitch  = clamp(pitch - dead(gp.axes[3]||0)*2.0*dt, -0.85, 0.62);
  const held=i=>!!(gp.buttons[i] && gp.buttons[i].pressed);
  const flying = CAR && CAR.inside && (CAR.def.fly || CAR.def.heli);

  if(flying){
    // In the air the face buttons change job, because climbing and descending
    // matter far more than your kit does. Triggers work too if you have them.
    PAD.lift = (held(3) ? 1 : 0) - (held(2) ? 1 : 0)          // Y up, X down
             + (held(7) ? 1 : 0) - (held(6) ? 1 : 0);         // RT up, LT down
    PAD.lift = clamp(PAD.lift, -1, 1);
    firing = held(5) || held(4);                              // shoulder buttons fire
    if(padEdge(gp,1)) dropBomb();                             // B drops a bomb
    if(padEdge(gp,0)) interact();                             // A lands it and gets you out
    if(padEdge(gp,9)) togglePause();
    padEdge(gp,2); padEdge(gp,3); padEdge(gp,7); padEdge(gp,6);
    padEdge(gp,12); padEdge(gp,13);
    return;
  }

  PAD.lift = 0;
  firing = held(7) || held(5);                       // either right trigger
  if(padEdge(gp,0)) interact();
  if(padEdge(gp,1)) usePatch();
  if(padEdge(gp,3)) toggleKit();
  if(padEdge(gp,2) && mates.length){
    ORDER = ORDER==='tight' ? 'spread' : 'tight';
    for(const mm of mates) mm.claim=null;
    feed(ORDER==='spread'?'squad spreading out':'squad forming up','#7fb6d8');
  }
  if(padEdge(gp,9)) togglePause();
  padEdge(gp,12); padEdge(gp,13);
}
