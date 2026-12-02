const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nMORE AIRCRAFT, AND A HOUSE THAT GROWS');

step('the full hangar', ()=>{
  const rows=ev(`VEHICLES.filter(v=>v.fly||v.heli).map(v =>
    v.name.padEnd(14) + String(v.cost).padStart(7) + '  top ' + String(v.top).padStart(2) +
    ' m/s  turn ' + String(v.turn).padStart(4) + '  hull ' + String(v.hp).padStart(3) +
    '  bombs ' + String(v.bombs).padStart(2))`);
  console.log('    '+rows.join('\n    '));
  const air=ev('VEHICLES.filter(v=>v.fly||v.heli).length');
  console.log('    '+air+' things that leave the ground, '+
              ev('VEHICLES.filter(v=>!v.fly&&!v.heli).length')+' that do not');
  if(air < 6) throw new Error('not enough aircraft');
});

step('each new one builds and flies', ()=>{
  for(const id of ['crate','drifter','packhorse']){
    ev("SAVE.garage=['"+id+"']; SAVE.car='"+id+"';");
    ev('over=false; started=false; mates.length=0;');
    ev('begin("solo")'); ev('started=true; over=false;');
    ev('for(const k in K) K[k]=false;');
    ev('(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; CAR=c; })()');
    ev('enterCar()');
    ev('K.w=true'); frames(420); ev('K.w=false');
    console.log('    '+ev('CAR.def.name').padEnd(13)+' took off: '+ev('CAR.air')+
                '  at '+ev('CAR.v').toFixed(0)+' m/s, '+ev('CAR.rig.g.children.length')+' parts');
    if(!ev('CAR.air')) throw new Error(id+' will not take off');
  }
});

step('the house gets bigger the further you get', ()=>{
  for(const lvl of [1,3,6,10,20]){
    ev('SAVE.level='+lvl+'; SAVE.q=0;');
    ev('over=false; started=false; mates.length=0;');
    ev('if(HOUSE){ HOUSE=null; }');
    ev('begin("solo")');
    const h=ev('({w:HOUSE.w, d:HOUSE.d, h:HOUSE.h})');
    console.log('    level '+String(lvl).padStart(2)+' -> '+h.w.toFixed(1)+'m by '+
                h.d.toFixed(1)+'m, '+h.h.toFixed(1)+'m to the eaves');
  }
  ev('SAVE.level=20; if(HOUSE){HOUSE=null;} over=false; started=false; begin("solo");');
  const big=ev('HOUSE.w');
  ev('SAVE.level=1; if(HOUSE){HOUSE=null;} over=false; started=false; begin("solo");');
  const small=ev('HOUSE.w');
  if(big<=small) throw new Error('the house does not grow');
});

step('and it is still a house you can get into', ()=>{
  ev('SAVE.level=20; if(HOUSE){HOUSE=null;} over=false; started=false; begin("solo");');
  const doorOpen = ev('free(HOUSE.x, HOUSE.z + HOUSE.d/2, 0.55)');
  const roomOpen = ev('free(HOUSE.x, HOUSE.z, 0.55)');
  const wallSolid = !ev('free(HOUSE.x - HOUSE.w/2 + 0.2, HOUSE.z + HOUSE.d/2, 0.55)');
  console.log('    at level 20: doorway open '+doorOpen+', room open '+roomOpen+
              ', side wall solid '+wallSolid);
  if(!doorOpen || !roomOpen || !wallSolid) throw new Error('the bigger house is broken');
  console.log('    shelves hold '+ev('Math.max(6, Math.floor((HOUSE.w-3.0)/2.3))')+' pets per row');
  ev('SAVE.level=1;');
});

report();
