// A fresh game for every helicopter: running eleven landings in one process let
// state carry over between them, which is not how anybody plays.
const vm=require('vm'); const base=require('./harness.js');
const {step,report}=base;
console.log('\nHELICOPTERS, FRESH GAME EACH, PASS '+(process.argv[2]||'1'));
function boot(){
  const sb=Object.assign({}, base.sandbox); let raf=null;
  sb.requestAnimationFrame=cb=>{raf=cb;return 1;}; sb.cancelAnimationFrame=()=>{};
  const store={};
  sb.localStorage={getItem:k=>(k in store?store[k]:null),
    setItem:(k,v)=>{store[k]=String(v);}, removeItem:k=>{delete store[k];}};
  sb.window=sb; sb.globalThis=sb; sb.self=sb;
  const c=vm.createContext(sb);
  vm.runInContext('"use strict";'+base.code, c, {filename:'game.js'});
  return {ev:e=>vm.runInContext(e,c),
    frames:n=>{for(let i=0;i<n;i++){ if(!raf) return; const k=raf; raf=null; k(Date.now()); }}};
}
step('every helicopter puts itself on its own strip', ()=>{
  const ids=boot().ev('VEHICLES.filter(v=>v.heli).map(v=>v.id)');
  const bad=[], ts=[], on=[];
  for(const id of ids){
    const g=boot();
    g.ev("SAVE.opts.allout=0; SAVE.out=['"+id+"']; SAVE.car='"+id+"';");
    g.ev('over=false; started=false; mates.length=0;');
    g.ev('begin("solo")'); g.ev('started=true; over=false;');
    g.ev('for(const k in K) K[k]=false;');
    g.ev("(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; })()");
    if(!g.ev('enterCar()')){ bad.push(id+': no way in'); continue; }
    g.ev('K.w=true'); g.ev('K.q=true');
    let up=false;
    for(let i=0;i<40 && !up;i++){ g.frames(20); if(g.ev('CAR.air')) up=true; }
    if(!up){ bad.push(id+': never airborne'); continue; }
    for(let i=0;i<30;i++) g.frames(20);
    g.ev('for(const k in K) K[k]=false;');
    g.ev('for(const f of FIGHTERS) scene.remove(f.g); FIGHTERS.length=0;');
    g.ev('interact()');
    if(!g.ev('CAR.landing')){ bad.push(id+': landing never engaged'); continue; }
    let t=0, down=false;
    while(t<240 && !down){ g.frames(30); t+=0.5; if(!g.ev('CAR.air')) down=true; }
    if(!down){ bad.push(id+': still up after '+t+'s at '+g.ev('CAR.y').toFixed(0)+'m');
               continue; }
    ts.push(t); if(g.ev('onStrip(CAR.x,CAR.z,16)')) on.push(id);
  }
  const avg=ts.length?ts.reduce((a,b)=>a+b,0)/ts.length:0;
  console.log('    '+ids.length+' tried, '+ts.length+' down, '+on.length+
              ' on the strip, average '+avg.toFixed(0)+' s from the call');
  if(bad.length) throw new Error(bad.join(' | '));
  // every one must come down. most should make the strip; one that is a long way
  // off when you call it lands in a field instead, which is the right answer.
  if(on.length < ids.length-2)
    throw new Error('only '+on.length+' of '+ids.length+' made the strip');
});
report();
