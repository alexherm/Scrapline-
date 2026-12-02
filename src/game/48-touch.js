/* ============ touch: thumbs instead of a keyboard ============ */
const T={move:null,look:null};
const TBTN={};
function touchButton(k){
  if(k==='e') interact();
  else if(k==='q') usePatch();
  else if(k==='c') toggleKit();
  else if(k==='pause') togglePause();
  else if(k==='f' && mates.length){
    ORDER = ORDER==='tight' ? 'spread' : 'tight';
    for(const mm of mates) mm.claim=null;
    feed(ORDER==='spread'?'squad spreading out':'squad forming up','#7fb6d8');
  } else if(k==='m'){
    SFX.on=!SFX.on;
    if(SFX.amb) SFX.amb.gain.value = SFX.on ? .055 : 0;
  }
}
function stickShow(x,y){
  const st=document.getElementById('stick');
  st.style.left=(x-59)+'px'; st.style.top=(y-59)+'px';
  st.classList.add('on');
}
function stickMove(){
  const k=document.getElementById('knob');
  if(!T.move){ k.style.transform=''; return; }
  const dx=T.move.x-T.move.ox, dy=T.move.y-T.move.oy;
  const L=Math.hypot(dx,dy), cap=Math.min(L,44);
  const ux=L?dx/L:0, uy=L?dy/L:0;
  k.style.transform='translate('+(ux*cap)+'px,'+(uy*cap)+'px)';
}
function tStart(e){
  if(!started || over || paused || kitOpen) return;
  for(const t of e.changedTouches){
    const el = t.target && t.target.closest ? t.target.closest('[data-tb]') : null;
    if(el){
      const k=el.getAttribute('data-tb');
      el.classList.add('down'); TBTN[t.identifier]=el;
      if(k==='fire'){ firing=true; T.look={id:t.identifier,x:t.clientX,y:t.clientY}; }
      else touchButton(k);
      continue;
    }
    if(t.clientX < window.innerWidth*0.45 && !T.move){
      T.move={id:t.identifier,ox:t.clientX,oy:t.clientY,x:t.clientX,y:t.clientY};
      stickShow(t.clientX,t.clientY);
    } else if(!T.look){
      T.look={id:t.identifier,x:t.clientX,y:t.clientY};
    }
  }
  if(e.cancelable) e.preventDefault();
}
function tMove(e){
  let mine=false;
  for(const t of e.changedTouches){
    if(T.move && t.identifier===T.move.id){
      T.move.x=t.clientX; T.move.y=t.clientY; mine=true;
    } else if(T.look && t.identifier===T.look.id){
      yaw   -= (t.clientX-T.look.x)*0.0055;
      pitch  = clamp(pitch - (t.clientY-T.look.y)*0.0042, -0.85, 0.62);
      T.look.x=t.clientX; T.look.y=t.clientY; mine=true;
    } else if(TBTN[t.identifier]) mine=true;
  }
  stickMove();
  if(mine && e.cancelable) e.preventDefault();   // never block a plain tap
}
function tEnd(e){
  let mine=false;
  for(const t of e.changedTouches){
    const el=TBTN[t.identifier];
    if(el){
      el.classList.remove('down');
      if(el.getAttribute('data-tb')==='fire') firing=false;
      delete TBTN[t.identifier]; mine=true;
    }
    if(T.move && t.identifier===T.move.id){
      T.move=null; document.getElementById('stick').classList.remove('on'); mine=true;
    }
    if(T.look && t.identifier===T.look.id){ T.look=null; mine=true; }
  }
  stickMove();
  // preventDefault here would cancel the tap, and every menu button would die
  if(mine && e.cancelable) e.preventDefault();
}
function checkRotate(){
  // only nag a phone. an iPad in portrait is perfectly playable.
  const portrait = window.innerHeight > window.innerWidth;
  document.getElementById('rotate').classList.toggle('on', TIER==='phone' && portrait);
}
let inputMode = (HAS_TOUCH && !FINE) ? 'touch' : 'keys';   // a mouse means start with keys
function setInputMode(m){
  if(inputMode===m) return;
  inputMode=m;
  if(m==='pad') paintFocus();
  if(document.body && document.body.classList)
    document.body.classList.toggle('tmode', m==='touch');
  const ui=document.getElementById('touchui');
  if(ui) ui.style.display = m==='touch' ? 'block' : 'none';
}
if(HAS_TOUCH){
  // listeners always on, so an iPad that claims to be a Mac still works
  renderer.domElement.addEventListener('touchstart',tStart,{passive:false});
  renderer.domElement.addEventListener('touchstart',()=>setInputMode('touch'),{passive:true});
  document.getElementById('touchui').addEventListener('touchstart',tStart,{passive:false});
  document.addEventListener('touchmove',tMove,{passive:false});
  document.addEventListener('touchend',tEnd,{passive:false});
  document.addEventListener('touchcancel',tEnd,{passive:false});
  document.addEventListener('gesturestart',e=>{ if(e.cancelable) e.preventDefault(); });
  window.addEventListener('resize',checkRotate);
  window.addEventListener('orientationchange',()=>setTimeout(checkRotate,250));
  checkRotate();
}
if(document.body && document.body.classList){
  document.body.classList.toggle('tmode', inputMode==='touch');
  document.body.classList.toggle('tv', TVMODE);
}
setInputMode(inputMode==='touch'?'touch':'keys');
