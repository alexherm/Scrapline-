const {ev,frames,step,report}=require('./harness.js');
console.log('\nTHIRTEEN LANDINGS');

function fly(id){
  ev("SAVE.garage=VEHICLES.map(v=>v.id); SAVE.out=['"+id+"']; SAVE.car='"+id+"';");
  ev('SAVE.opts.allout=0;');
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  ev('for(const k in K) K[k]=false;');
  ev("(function(){ const c=FLEET.find(x=>x.def.id==='"+id+"'); P.x=c.x+2; P.z=c.z; })()");
  if(!ev('enterCar()')) throw new Error('could not get into '+id);
  const heli=ev('!!CAR.def.heli');
  ev('K.w=true'); if(heli) ev('K.q=true');
  for(let i=0;i<40 && !ev('CAR.air');i++) frames(20);
  ev('K.w=false'); if(heli) ev('K.q=false');
  if(!ev('CAR.air')) throw new Error(id+' never got airborne');
  // get some height and some distance from the field
  if(heli) ev('K.q=true'); else ev('K.q=true');
  for(let i=0;i<30;i++) frames(20);
  ev('K.q=false');
  return heli;
}

// hands off, let it put itself down, and report where it ended up
function autoLand(label){
  ev('for(const k in K) K[k]=false;');
  ev('FIGHTERS.length=0;');                  // the landing is what is being tested
  ev('CAR.landing=true;');
  const hp0=ev('CAR.hp');
  const y0=ev('CAR.y'), d0=ev('Math.hypot(CAR.x-HOUSE.x,CAR.z-HOUSE.z)');
  let frames_used=0;
  for(let i=0;i<900 && ev('CAR.air');i++){ frames(10); frames_used+=10; }
  const down=!ev('CAR.air');
  const strip=ev('onStrip(CAR.x,CAR.z,14)');
  const hp=ev('CAR.hp'), max=ev('CAR.max');
  const still=ev('CAR.inside');
  // let it roll out
  for(let i=0;i<40;i++) frames(10);
  const v=ev('CAR.v'), air2=ev('CAR.air');
  return {label, down, strip, y0, d0, hp, max, still, v, air2, frames_used,
          lost: hp0-hp,
          x:ev('CAR.x'), z:ev('CAR.z'), y:ev('CAR.y')};
}

const results=[];
function record(r){
  results.push(r);
  console.log('    '+String(results.length).padStart(2)+'. '+r.label.padEnd(15)+
    ' from '+String(Math.round(r.y0)).padStart(3)+' m, '+
    String(Math.round(r.d0)).padStart(4)+' m out  ->  '+
    (r.down?'DOWN':'STILL UP').padEnd(9)+
    (r.strip?'on the strip ':'rough field  ')+
    'damage on the landing '+Math.round(r.lost)+
    '  speed '+r.v.toFixed(1)+
    '  in the seat: '+(r.still?'yes':'NO')+
    (r.air2?'  BOUNCED':''));
}

step('thirteen aircraft, thirteen hands-off landings', ()=>{
  const list=['crate','drifter','packhorse','kite','canvasdart','mailbag','albatross',
              'freightangel','stormpetrel','kestrel','dragonfly','marshhawk','vanguard'];
  if(list.length!==13) throw new Error('need thirteen');
  for(const id of list){
    const heli=fly(id);
    record(autoLand(ev('CAR.def.name')+(heli?' (heli)':'')));
    ev('exitCar && exitCar()');
  }
  const down=results.filter(r=>r.down).length;
  const kept=results.filter(r=>r.still).length;
  const whole=results.filter(r=>r.lost<=0).length;
  const strip=results.filter(r=>r.strip).length;
  const stopped=results.filter(r=>r.v<0.6 && !r.air2).length;
  console.log('');
  console.log('    landed:            '+down+' of 13');
  console.log('    on their own strip: '+strip+' of 13');
  console.log('    not a scratch:     '+whole+' of 13');
  console.log('    still in the seat: '+kept+' of 13');
  console.log('    rolled to a stop:  '+stopped+' of 13');
  if(down!==13)  throw new Error('only '+down+' got down');
  if(kept!==13)  throw new Error('thrown out of '+(13-kept)+' of them');
  if(whole!==13) throw new Error((13-whole)+' took damage landing');
  if(stopped!==13) throw new Error((13-stopped)+' did not settle');
  if(strip < 9)  throw new Error('only '+strip+' found the strip');
});

step('it sinks onto the strip instead of snapping to the ground', ()=>{
  fly('albatross');
  ev('for(const k in K) K[k]=false; CAR.landing=true;');
  const trail=[];
  for(let i=0;i<900 && ev('CAR.air');i++){
    frames(5);
    const y=ev('CAR.y');
    if(y<=6.2) trail.push(y);
  }
  console.log('    last metres of the descent: '+
    trail.slice(0,10).map(y=>y.toFixed(1)).join(' -> ')+' ... touch');
  if(trail.length<4) throw new Error('it jumped the last six metres in '+
                                      trail.length+' steps');
  ev('exitCar && exitCar()');
});

step('a landed plane can take off again', ()=>{
  fly('mailbag');
  ev('for(const k in K) K[k]=false; CAR.landing=true;');
  for(let i=0;i<900 && ev('CAR.air');i++) frames(10);
  if(ev('CAR.air')) throw new Error('never landed');
  for(let i=0;i<40;i++) frames(10);
  console.log('    down and stopped at '+ev('CAR.v').toFixed(1)+' m/s, rollout '+
              (ev('CAR.rollout')||0).toFixed(1)+' s left');
  ev('K.w=true');
  let up=false;
  for(let i=0;i<40 && !up;i++){ frames(20); up=ev('CAR.air'); }
  ev('K.w=false');
  console.log('    throttle up again: airborne '+up+' at '+ev('CAR.y').toFixed(0)+' m');
  if(!up) throw new Error('it will not go round again');
  ev('exitCar && exitCar()');
});

step('a plane can fly all the way out and come home', ()=>{
  fly('stormpetrel');
  const lim=ev('HALF-400');
  console.log('    the sky now runs to '+(lim/1000).toFixed(1)+' km, not '+
              (ev('AREA')*1.9).toFixed(0)+' m');
  if(lim < 8000) throw new Error('planes are still fenced in');
  ev('CAR.x=5200; CAR.z=-3100; CAR.y=120;');
  ev('FIGHTERS.length=0; CAR.hp=CAR.max; CAR.landing=true;');
  ev('for(const k in K) K[k]=false;');
  let i=0;
  // 6 km at 30 m/s is over three minutes of flying before it even joins the circuit
  for(;i<9000 && ev('CAR.air');i++) frames(5);
  const d=ev('Math.hypot(CAR.x-HOUSE.x,CAR.z-HOUSE.z)');
  console.log('    dropped 6 km out: landed '+Math.round(d)+' m from the house, '+
              (ev('onStrip(CAR.x,CAR.z,14)')?'on the strip':'in a field'));
  if(ev('CAR.air')) throw new Error('still airborne after '+i+' steps');
  if(ev('CAR.hp') < ev('CAR.max')) throw new Error('it got hurt on the way');
  ev('exitCar && exitCar()');
});

step('you can still take over mid approach', ()=>{
  fly('kite');
  ev('for(const k in K) K[k]=false; CAR.landing=true;');
  for(let i=0;i<30;i++) frames(5);
  if(!ev('CAR.landing')) throw new Error('the approach gave up on its own');
  ev('K.q=true'); frames(5); ev('K.q=false');
  console.log('    touched the stick: approach handed back = '+(!ev('CAR.landing')));
  if(ev('CAR.landing')) throw new Error('it would not give the plane back');
  ev('exitCar && exitCar()');
});

report();
