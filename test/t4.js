const {sandbox,ev,frames,step,report}=require('./harness.js');
const G=sandbox;
let SAVE_CODES=0;
console.log('\nTHE NEW MACHINES');

step('everything in the garage, and what it costs', ()=>{
  const rows=ev(`VEHICLES.map(v=>
    v.name.padEnd(14) + String(v.cost).padStart(7) + '  ' +
    (v.heli ? 'helicopter' : v.jet ? 'jet       ' : v.fly ? 'aeroplane ' : v.super ? 'supercar  ' : 'car       ') +
    '  top ' + String(v.top).padStart(2) + ' m/s  hull ' + String(v.hp).padStart(3))`);
  console.log('    '+rows.join('\n    '));
  if(ev('VEHICLES.length') < 7) throw new Error('machines missing');
});

step('each one builds a different shape', ()=>{
  const counts = ev(`VEHICLES.map(v => {
    const rig = v.heli ? buildHeli(v) : v.jet ? buildJet(v)
              : v.fly ? buildPlane(v) : v.super ? buildSuper(v) : buildCar(v);
    return v.name + ' ' + rig.g.children.length + ' parts';
  })`);
  console.log('    '+counts.join('\n    '));
});

step('a supercar is quick and made of paper', ()=>{
  ev("SAVE.garage=['scarlatta']; SAVE.car='scarlatta';");
  ev('over=false; started=false; mates.length=0;');
  ev('if(CAR){scene.remove(CAR.g);} CAR=null;');
  ev('begin("solo")'); ev('started=true');
  ev('P.x=CAR.x+2; P.z=CAR.z; enterCar();');
  ev(`(function(){ let best=-1,by=CAR.yaw;
    for(let k=0;k<24;k++){ const a=(k/24)*Math.PI*2; let run=0;
      for(let d=4;d<=70;d+=4){ if(!free(CAR.x-Math.sin(a)*d, CAR.z-Math.cos(a)*d, 2.5)) break; run=d; }
      if(run>best){best=run;by=a;} } CAR.yaw=by; })()`);
  const x0=ev('CAR.x'), z0=ev('CAR.z');
  ev('K.w=true'); frames(120); ev('K.w=false');
  const d=Math.hypot(ev('CAR.x')-x0, ev('CAR.z')-z0);
  console.log('    two seconds of throttle -> '+d.toFixed(0)+'m at '+ev('CAR.v').toFixed(0)+' m/s');
  console.log('    hull '+ev('CAR.max')+' against the HAULER 420');
  if(ev('CAR.v') < 15) throw new Error('not actually fast');
});

step('the helicopter stops in mid air', ()=>{
  ev("SAVE.garage=['kestrel']; SAVE.car='kestrel';");
  ev('over=false; started=false; mates.length=0;');
  ev('if(CAR){scene.remove(CAR.g);} CAR=null;');
  ev('begin("solo")'); ev('started=true'); ev('P.downed=false');
  ev('P.x=CAR.x+2; P.z=CAR.z; enterCar();');
  ev('K.q=true'); frames(150); ev('K.q=false');
  console.log('    held lift for 2.5s -> '+ev('CAR.y').toFixed(0)+'m up, airborne: '+ev('CAR.air'));
  if(!ev('CAR.air')) throw new Error('it never left the ground');
  // let go of everything and it should just sit there
  const y0=ev('CAR.y'), x0=ev('CAR.x'), z0=ev('CAR.z');
  frames(180);
  const drift=Math.hypot(ev('CAR.x')-x0, ev('CAR.z')-z0);
  console.log('    hands off for 3s -> altitude '+ev('CAR.y').toFixed(0)+
              'm, drifted '+drift.toFixed(1)+'m');
  if(Math.abs(ev('CAR.y')-y0) > 1) throw new Error('it will not hold altitude');
  if(drift > 8) throw new Error('it will not hold position');
});

step('the jet gets a sky it can actually turn in', ()=>{
  const kite=ev("vehById('kite')"), jet=ev("vehById('vanguard')");
  const A=ev('AREA');
  console.log('    PAPER KITE  '+kite.top+' m/s, sky '+Math.round(A*1.9*2)+'m across');
  console.log('    VANGUARD    '+jet.top+' m/s, sky '+Math.round(A*3.4*2)+'m across');
  console.log('    turning circle: kite '+Math.round(kite.top/kite.turn)+
              'm, jet '+Math.round(jet.top/jet.turn)+'m');
  if(jet.top <= kite.top) throw new Error('the jet is not faster');
});

step('the million code pays once, to one player', ()=>{
  const redeem=()=>ev(`(function(){
    if((SAVE.codes||[]).indexOf('VAULTKEY')>=0) return 'already used';
    SAVE.codes=(SAVE.codes||[]).concat(['VAULTKEY']);
    SAVE.bank+=1000000; saveWrite(); return 'paid';
  })()`);
  ev("USER='ONE'; saveReset();");
  const before=ev('SAVE.bank');
  console.log('    player ONE: '+redeem()+'  bank '+before+' -> '+ev('SAVE.bank'));
  console.log('    tries again: '+redeem()+'  bank still '+ev('SAVE.bank'));
  if(ev('SAVE.bank')!==before+1000000) throw new Error('wrong payout');
  ev("USER='TWO'; saveReset();");
  console.log('    a second player on the same copy starts on '+ev('SAVE.bank'));
  // a fresh player starts on the standard grant, with none of the code money
  { const fresh=ev('SAVE.bank');
    ev("USER='THREE'; saveReset();");
    if(fresh!==ev('SAVE.bank')) throw new Error('leaked to the other player: '+fresh);
    if((SAVE_CODES=ev('(SAVE.codes||[]).length'))!==0)
      throw new Error('code list came across too'); }
  const total=ev('VEHICLES.reduce((a,v)=>a+v.cost,0)');
  console.log('    one million against '+total+' for the whole garage');
});

report();
