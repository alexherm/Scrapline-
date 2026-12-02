const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nTHE PLANE NEVER GOES DOWN');
function fly(id, alt){
  ev("SAVE.garage=['"+id+"']; SAVE.car='"+id+"';");
  ev('over=false; started=false; mates.length=0;');
  ev('if(CAR){scene.remove(CAR.g);} CAR=null;');
  ev('begin("solo")');
  ev('started=true; P.downed=false; over=false;');
  ev('for(const k in K) K[k]=false;');
  ev('CAR.inside=true; CAR.air=true; CAR.wrecked=false; CAR.hp=CAR.max;');
  ev('CAR.y='+alt+'; CAR.v=CAR.def.top*0.8; CAR.flying=30; CAR.pitch=0;');
}

step('flying into a building lifts you over it', ()=>{
  fly('kite', 20);
  const tall=ev('solids.filter(s=>s.h>8).sort((a,b)=>b.h-a.h)[0]');
  if(!tall){ console.log('    (no tall buildings on this map)'); return; }
  ev('CAR.x='+tall.x+'; CAR.z='+tall.z+'; CAR.y='+(tall.h-5)+';');
  frames(6);
  console.log('    flew at a '+Math.round(tall.h)+'m building from '+
              Math.round(tall.h-5)+'m');
  console.log('    -> altitude now '+ev('CAR.y').toFixed(0)+'m, wrecked: '+ev('CAR.wrecked'));
  if(ev('CAR.wrecked')) throw new Error('it still crashed into the building');
  if(ev('CAR.y') <= tall.h) throw new Error('it did not clear the roof');
});

step('landing at full speed is just a landing', ()=>{
  fly('kite', 8);
  ev('CAR.v=CAR.def.top; CAR.pitch=-0.5;');
  frames(90);
  console.log('    came down at full throttle -> on the ground: '+(!ev('CAR.air'))+
              ', wrecked: '+ev('CAR.wrecked'));
  if(ev('CAR.wrecked')) throw new Error('a fast landing still wrecked it');
});

step('fighters can hurt it but never finish it', ()=>{
  fly('kite', 120);
  ev('hurtCar(99999)');
  console.log('    took 99999 damage -> hull '+ev('CAR.hp')+', wrecked: '+ev('CAR.wrecked'));
  if(ev('CAR.wrecked')) throw new Error('it was written off');
  if(ev('CAR.hp') < 1) throw new Error('hull went below 1');
});

step('a car is still destructible, that has not changed', ()=>{
  ev("SAVE.garage=['hauler']; SAVE.car='hauler';");
  ev('over=false; started=false; mates.length=0;');
  ev('if(CAR){scene.remove(CAR.g);} CAR=null;');
  ev('begin("solo")'); ev('started=true; over=false;');
  ev('hurtCar(99999)');
  console.log('    the HAULER took 99999 -> wrecked: '+ev('CAR.wrecked'));
  if(!ev('CAR.wrecked')) throw new Error('cars should still wreck');
});

step('it does not drop out of the sky when you slow down', ()=>{
  fly('kite', 140);
  ev('CAR.v=0; CAR.pitch=0;');
  const y0=ev('CAR.y');
  frames(300);
  const lost=y0-ev('CAR.y');
  console.log('    throttle off for 5s at 140m -> lost '+lost.toFixed(0)+'m');
  if(lost > 30) throw new Error('it sinks far too fast');
});

step('the helicopter is the same', ()=>{
  fly('kestrel', 60);
  const tall=ev('solids.filter(s=>s.h>8).sort((a,b)=>b.h-a.h)[0]');
  if(tall){
    ev('CAR.x='+tall.x+'; CAR.z='+tall.z+'; CAR.y='+(tall.h-4)+';');
    frames(6);
    console.log('    flew at a building -> '+ev('CAR.y').toFixed(0)+'m, wrecked: '+ev('CAR.wrecked'));
  }
  ev('hurtCar(99999)');
  console.log('    took 99999 -> hull '+ev('CAR.hp')+', wrecked: '+ev('CAR.wrecked'));
  if(ev('CAR.wrecked')) throw new Error('the helicopter was written off');
});

report();
