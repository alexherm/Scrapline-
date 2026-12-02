// Fly every aircraft in the game, call the landing, and watch it until the wheels
// are down and staying down.
const {ev,frames,step,report}=require('./harness.js');
const PASS = process.argv[2] || '1';
console.log('\nLANDING, PASS '+PASS);

function fly(id){
  ev("SAVE.opts.allout=0; SAVE.out=['"+id+"']; SAVE.car='"+id+"';");
  ev('over=false; started=false; mates.length=0;');
  ev('begin("solo")'); ev('started=true; over=false;');
  ev('for(const k in K) K[k]=false;');
  ev("(function(){ const c=FLEET.find(x=>x.def.id==='"+id+"')||FLEET[0];"+
     " P.x=c.x+2; P.z=c.z; })()");
  if(!ev('enterCar()')) return {err:'could not get in'};
  const heli=ev('!!CAR.def.heli');
  ev('K.w=true'); if(heli) ev('K.q=true');
  let up=false;
  for(let i=0;i<40 && !up;i++){ frames(20); if(ev('CAR.air')) up=true; }
  if(!up){ ev('K.w=false'); ev('K.q=false'); return {err:'never got airborne'}; }
  for(let i=0;i<30;i++) frames(20);          // fly off, so the approach is real work
  ev('K.w=false'); ev('K.q=false');
  // Fighters turn up once you have been airborne ten seconds and shoot at you.
  // That is the game working, not a landing fault, so clear the sky and measure
  // the approach on its own. There is a separate step below for landing under fire.
  const fought=ev('FIGHTERS.length');
  ev('for(const f of FIGHTERS) scene.remove(f.g); FIGHTERS.length=0;');
  const start={y:ev('CAR.y'), hp:ev('CAR.hp'), fought:fought,
               d:ev('Math.hypot(CAR.x-RUNWAY.x, CAR.z-RUNWAY.z)')};
  ev('for(const k in K) K[k]=false;');
  ev('interact()');                           // hands off, bring it down
  if(!ev('CAR.landing')) return {err:'the landing never engaged'};
  let t=0, down=false;
  while(t<240 && !down){
    frames(30); t+=0.5;
    if(!ev('CAR.air') || ev('CAR.y')<=0.06) down=true;
    if(ev('CAR.wrecked')) return {err:'wrecked on the way down', start:start};
  }
  const r={start:start, t:t, y:ev('CAR.y'), v:ev('CAR.v'), hp:ev('CAR.hp'),
           strip:ev('onStrip(CAR.x,CAR.z,16)'), wrecked:ev('CAR.wrecked')};
  if(!down){ r.err='still in the air after '+t+' s'; return r; }
  for(let i=0;i<40;i++) frames(15);           // and it must stay down
  r.after={y:ev('CAR.y'), air:ev('CAR.air'), v:ev('CAR.v')};
  if(r.after.air) r.err='it bounced back into the air';
  return r;
}

const pick = kind => ev(
  kind==='jets'  ? 'VEHICLES.filter(v=>v.jet).map(v=>v.id)' :
  kind==='helis' ? 'VEHICLES.filter(v=>v.heli).map(v=>v.id)' :
                   'VEHICLES.filter(v=>v.fly&&!v.jet).map(v=>v.id)');

for(const kind of ['planes','jets','helis']){
  step('every one of the '+kind+' puts itself down', ()=>{
    const ids=pick(kind);
    const bad=[], times=[], heights=[], onstrip=[], hurt=[];
    for(const id of ids){
      const r=fly(id);
      if(r.err){ bad.push(id+': '+r.err); continue; }
      times.push(r.t); heights.push(r.y);
      if(r.strip) onstrip.push(id);
      if(r.hp < r.start.hp) hurt.push(id+' -'+(r.start.hp-r.hp).toFixed(0));
    }
    if(hurt.length) bad.push('took damage with an empty sky: '+hurt.join(' '));
    const avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length):0;
    console.log('    '+ids.length+' tried, '+(ids.length-bad.length)+' landed');
    console.log('    average '+avg(times).toFixed(0)+' s from the call to the wheels;'+
                ' highest left off the ground '+Math.max(0,...heights).toFixed(3)+' m');
    console.log('    '+onstrip.length+' of '+times.length+' on the strip, '+
                (hurt.length?'SCUFFED: '+hurt.join(' '):'none took a scratch'));
    if(bad.length) throw new Error(bad.slice(0,4).join(' | '));
    if(Math.max(0,...heights) > 0.1) throw new Error('one is hovering, not landed');
  });
}

step('a landing can be called off, and the controls come back', ()=>{
  const id=ev('VEHICLES.find(v=>v.fly&&!v.jet).id');
  ev("SAVE.opts.allout=0; SAVE.out=['"+id+"']; SAVE.car='"+id+"';");
  ev('over=false; started=false; mates.length=0;');
  ev('begin("solo")'); ev('started=true; over=false;');
  ev('for(const k in K) K[k]=false;');
  ev("(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; })()");
  ev('enterCar()');
  ev('K.w=true'); for(let i=0;i<40 && !ev('CAR.air');i++) frames(20);
  for(let i=0;i<20;i++) frames(20);
  ev('K.w=false'); ev('for(const k in K) K[k]=false;');
  ev('interact()');
  if(!ev('CAR.landing')) throw new Error('did not engage');
  ev('interact()');
  if(ev('CAR.landing')) throw new Error('E did not call it off');
  ev('interact()');
  if(!ev('CAR.landing')) throw new Error('could not call it again');
  ev('K.w=true'); frames(6); ev('K.w=false');
  console.log('    engaged, called off, engaged again, then the throttle took it '+
              'back: still landing? '+ev('CAR.landing'));
  if(ev('CAR.landing')) throw new Error('touching the controls did not hand it back');
});

step('and you can step out once it is down', ()=>{
  const r=fly(ev('VEHICLES.find(v=>v.fly&&!v.jet).id'));
  if(r.err) throw new Error(r.err);
  ev('interact()');
  const out=!ev('CAR && CAR.inside');
  console.log('    down at '+r.y.toFixed(2)+' m doing '+r.v.toFixed(1)+
              ' m/s; stepped out: '+out+'; standing at y '+ev('P.y'));
  if(!out) throw new Error('stuck in the aircraft');
  if(ev('P.y')!==0) throw new Error('left standing in mid air');
});

step('it still gets down with fighters shooting at it', ()=>{
  const id=ev('VEHICLES.find(v=>v.fly&&!v.jet).id');
  ev("SAVE.opts.allout=0; SAVE.out=['"+id+"']; SAVE.car='"+id+"';");
  ev('over=false; started=false; mates.length=0;');
  ev('begin("solo")'); ev('started=true; over=false;');
  ev('for(const k in K) K[k]=false;');
  ev("(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; })()");
  ev('enterCar()');
  ev('K.w=true'); for(let i=0;i<40 && !ev('CAR.air');i++) frames(20);
  for(let i=0;i<60;i++) frames(20);                 // long enough to draw a crowd
  ev('K.w=false'); ev('for(const k in K) K[k]=false;');
  const hp0=ev('CAR.hp'), f0=ev('FIGHTERS.length');
  ev('interact()');
  let t=0, down=false;
  while(t<240 && !down){ frames(30); t+=0.5; if(!ev('CAR.air')) down=true;
                         if(ev('CAR.wrecked')) break; }
  console.log('    '+f0+' fighters on its tail, took '+(hp0-ev('CAR.hp')).toFixed(0)+
              ' hull, '+(down?'still put the wheels down in '+t.toFixed(0)+' s'
                             :'NEVER LANDED'));
  if(!down) throw new Error('could not land under fire');
});

report();
