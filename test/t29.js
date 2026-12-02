const {ev,frames,step,report}=require('./harness.js');
console.log('\nPLANES ON WHEELS');

const rigOf = id => ev("(function(){ const v=vehById('"+id+"');"+
  " return (v.fly&&v.jet)?buildJet(v):(v.heli?buildHeli(v):buildPlane(v)); })()");

step('every aeroplane and jet has three wheels and a leg for each', ()=>{
  const ids=ev('VEHICLES.filter(v=>v.fly).map(v=>v.id)');
  const bad=[];
  let minStand=99, maxStand=0;
  for(const id of ids){
    const r=rigOf(id);
    if(!r.gear || r.gear.length!==3) bad.push(id+': '+((r.gear||[]).length)+' wheels');
    if(!r.gearRoot) bad.push(id+': no gear to raise');
    if(!(r.stand>0.5)) bad.push(id+': stands at '+(r.stand||0));
    minStand=Math.min(minStand, r.stand||0); maxStand=Math.max(maxStand, r.stand||0);
  }
  console.log('    '+ids.length+' aircraft, all with a nose wheel and two mains');
  console.log('    they stand between '+minStand.toFixed(2)+' and '+
              maxStand.toFixed(2)+' m off the deck');
  if(bad.length) throw new Error(bad.slice(0,4).join(' | '));
});

step('the wheels are the lowest part, so nothing is buried', ()=>{
  const bad=[];
  for(const id of ev('VEHICLES.filter(v=>v.fly).map(v=>v.id)').slice(0,12)){
    const low=ev("(function(){ const v=vehById('"+id+"');"+
      " const r=(v.fly&&v.jet)?buildJet(v):buildPlane(v);"+
      " let lo=1e9;"+
      " const walk=(o,oy)=>{ const y=oy+(o.position?o.position.y:0);"+
      "   if(o.geometry&&o.geometry.parameters){ const h=o.geometry.parameters.height"+
      "     ||o.geometry.parameters.radiusTop||0; lo=Math.min(lo, y-h/2); }"+
      "   for(const c of (o.children||[])) walk(c,y); };"+
      " walk(r.g,(r.stand||0)); return lo; })()");
    if(low < -0.26) bad.push(id+' sinks '+low.toFixed(2)+' m');
  }
  console.log('    checked a dozen: lowest point is on or just above the ground');
  if(bad.length) throw new Error(bad.join(' | '));
});

step('a parked aeroplane sits on its wheels', ()=>{
  ev("SAVE.opts.allout=0; SAVE.out=['crate']; SAVE.car='crate';");
  ev('over=false; started=false; mates.length=0;');
  ev('begin("solo")'); ev('started=true; over=false;');
  frames(4);
  const c=ev('FLEET[0]');
  const gy=ev('FLEET[0].g.position.y'), stand=ev('FLEET[0].rig.stand');
  console.log('    OLD CRATE parked: model sits '+gy.toFixed(2)+
              ' m up, its stand is '+stand.toFixed(2)+' m');
  if(Math.abs(gy-stand) > 0.01) throw new Error('parked at '+gy+', should be '+stand);
});

step('the wheels turn while it rolls, and stop when it stops', ()=>{
  ev('for(const k in K) K[k]=false;');
  ev("(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; })()");
  if(!ev('enterCar()')) throw new Error('could not get in');
  const a=ev('CAR.rig.gear[0].rotation.x');
  ev('K.w=true'); frames(40); ev('K.w=false');
  const b=ev('CAR.rig.gear[0].rotation.x');
  frames(4);
  const v=ev('CAR.v');
  console.log('    rolling at '+v.toFixed(1)+' m/s the wheel turned '+
              Math.abs(b-a).toFixed(2)+' radians');
  if(Math.abs(b-a) < 0.2) throw new Error('the wheels are not turning');
});

step('the gear comes up when it is flying and goes down for the approach', ()=>{
  ev('K.w=true');
  let up=false;
  for(let i=0;i<40 && !up;i++){ frames(20); if(ev('CAR.air')) up=true; }
  if(!up) throw new Error('never got airborne');
  for(let i=0;i<40;i++) frames(20);
  ev('K.w=false');
  const inAir={up:ev('CAR.rig.gearRoot.__up'), vis:ev('CAR.rig.gearRoot.visible'),
               y:ev('CAR.y')};
  console.log('    at '+inAir.y.toFixed(0)+' m the gear is '+
              (inAir.up*100).toFixed(0)+'% retracted, visible: '+inAir.vis);
  if(inAir.up < 0.85) throw new Error('the gear never came up');
  if(inAir.vis) throw new Error('retracted gear is still being drawn');
  ev('for(const k in K) K[k]=false;');
  ev('interact()');                      // call the landing
  for(let i=0;i<30;i++) frames(20);
  const onFinal={up:ev('CAR.rig.gearRoot.__up'), vis:ev('CAR.rig.gearRoot.visible')};
  console.log('    once the landing is called it is '+
              (onFinal.up*100).toFixed(0)+'% retracted, visible: '+onFinal.vis);
  if(onFinal.up > 0.2) throw new Error('the gear stayed up for the landing');
  if(!onFinal.vis) throw new Error('the gear is down but not drawn');
});

step('and it comes to rest on its wheels, not on its belly', ()=>{
  let t=0, down=false;
  while(t<240 && !down){ frames(30); t+=0.5; if(!ev('CAR.air')) down=true; }
  if(!down) throw new Error('never landed');
  frames(120);
  const gy=ev('CAR.g.position.y'), stand=ev('CAR.rig.stand');
  console.log('    down after '+t.toFixed(0)+' s: the model sits '+gy.toFixed(2)+
              ' m up, its wheels want '+stand.toFixed(2)+' m, gear down: '+
              ev('CAR.rig.gearRoot.visible'));
  if(Math.abs(gy-stand) > 0.05) throw new Error('resting at '+gy.toFixed(2)+' m');
  if(!ev('CAR.rig.gearRoot.visible')) throw new Error('landed with the gear up');
});

step('the models in the model room stand on their wheels too', ()=>{
  ev("SAVE.owned=PETS.filter(petOut).map(p=>p.id);");
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  ev('refreshHouse()');
  // the vehicle models are the ones at 0.42 scale, up on floor four
  const r=ev(`(function(){
    const out={n:0, sunk:0, lifted:0};
    for(const o of HOUSE.pets){
      if(!o.scale || Math.abs(o.scale.x-0.42) > 0.001) continue;
      out.n++;
      const h=o.position.y - 3*FH;
      if(h < 0.05) out.sunk++;
      if(h > 0.5)  out.lifted++;     // standing on gear, as an aeroplane should
    }
    return out; })()`);
  console.log('    '+r.n+' vehicle models on the shelf, '+r.sunk+
              ' sitting in the floor, '+r.lifted+' up on their undercarriage');
  if(!r.n) throw new Error('no models in the room at all');
  if(r.sunk) throw new Error(r.sunk+' models are in the floorboards');
});

report();
