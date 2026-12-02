const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nA HUNDRED VEHICLES AND FIFTY PETS ON THE WAY');

step('every vehicle unique, with a full set of numbers', ()=>{
  const n=ev('VEHICLES.length');
  const ids=ev('VEHICLES.map(v=>v.id)'), names=ev('VEHICLES.map(v=>v.name)');
  console.log('    '+ev("VCLASSES.map(c=>c+' '+VEHICLES.filter(v=>VCLASS(v)===c).length).join('   ')"));
  console.log('    cheapest '+ev('Math.min.apply(null,VEHICLES.map(v=>v.cost))')+
              '  dearest '+ev('Math.max.apply(null,VEHICLES.map(v=>v.cost))')+' scrap');
  if(n<100) throw new Error('got '+n+' vehicles');
  if(new Set(ids).size!==n) throw new Error('duplicate ids');
  if(new Set(names).size!==n) throw new Error('duplicate names');
  const bad=ev("VEHICLES.filter(v=>!v.note||!v.top||!v.hp||!v.w||!v.l||!v.h||!v.cost).map(v=>v.id)");
  if(bad.length) throw new Error('incomplete: '+bad.join(','));
});

step('every single one builds and drives or flies', ()=>{
  const ids=ev('VEHICLES.map(v=>v.id)');
  let drove=0, flew=0, parts=0;
  for(const id of ids){
    ev("SAVE.garage=['"+id+"']; SAVE.out=['"+id+"']; SAVE.car='"+id+"';");
    ev('over=false; started=false; mates.length=0;');
    ev('begin("solo")'); ev('started=true; over=false;');
    ev('for(const k in K) K[k]=false;');
    if(ev('FLEET.length')!==1) throw new Error(id+' never got parked');
    ev('(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; CAR=c; })()');
    if(!ev('enterCar()')) throw new Error('cannot get into '+id);
    parts+=ev('CAR.rig.g.children.length');
    const air=ev('!!(CAR.def.fly||CAR.def.heli)');
    // it may well hit a wall, so take the best speed it managed, not the last one
    ev('K.w=true');
    if(ev('!!CAR.def.heli')) ev('K.q=true');     // a helicopter climbs on Q, not on throttle
    let best=0, got=false;
    for(let k=0;k<(air?23:10);k++){
      frames(20);
      best=Math.max(best, Math.abs(ev('CAR.v')));
      if(air && ev('CAR.air')) got=true;
    }
    ev('K.w=false'); ev('K.q=false');
    if(air){ if(!got) throw new Error(id+' will not take off'); flew++; }
    else   { if(best<1) throw new Error(id+' will not move');   drove++; }
    ev('exitCar && exitCar()');
  }
  console.log('    '+drove+' drove, '+flew+' took off, '+
              (parts/ids.length).toFixed(0)+' parts in an average one');
});

step('the yard parks a sensible number, not the whole fleet', ()=>{
  ev("SAVE.garage=VEHICLES.map(v=>v.id); SAVE.out=[]; SAVE.car=VEHICLES[0].id;");
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  const cap=ev('PARK_CAP()'), out=ev('FLEET.length');
  console.log('    own 100, parked outside '+out+' (cap '+cap+')');
  if(out!==cap) throw new Error('parked '+out+', cap is '+cap);
});

step('BRING OUT fetches any of the hundred', ()=>{
  ev('SAVE.opts.allout=0; SAVE.out=[]; SAVE.car=VEHICLES[0].id;');
  const want='rustcomet';
  if(ev("parkedIds().indexOf('"+want+"')")>=0) throw new Error('already out');
  ev("bringOut('"+want+"')");
  const now=ev('parkedIds()');
  console.log('    brought out RUST COMET, now out front: '+now.slice(0,4).join(', ')+' ...');
  if(now[0]!==want) throw new Error('BRING OUT did nothing');
  if(ev('FLEET.length')>ev('PARK_CAP()')) throw new Error('cap broken');
  if(!ev("FLEET.some(c=>c.def.id==='"+want+"')")) throw new Error('not actually on the map');
});

step('the pets are all in the book and on the drip', ()=>{
  console.log('    pets in the book  '+ev('PETS.length'));
  console.log('    out today         '+ev('PETS.filter(petOut).length'));
  console.log('    still coming      '+ev('petsToCome()')+'   next: '+
              ev('nextPet()?nextPet().name:"none"')+' in '+ev('nextPet()?daysOff(nextPet()):0')+' day(s)');
  if(ev('PETS.length')<80) throw new Error('expected at least 80 pets');
  // 50 of them arrive one a day, so how many are left depends on what day it is
  const last=Math.max.apply(null, ev('PETS.map(p=>p.day||0)'));
  const want=Math.max(0, last-ev('dropDay()'));
  if(ev('petsToCome()')!==want)
    throw new Error('day '+ev('dropDay()')+' should leave '+want+', got '+ev('petsToCome()'));
});

step('one more arrives on each of the next fifty days', ()=>{
  const counts=[];
  for(const d of [0,1,2,7,30,49,50,80]){
    const n=ev('(function(d){ const t=DROP_EPOCH+d*86400000+3600000;'+
               ' return PETS.filter(p=>p.day===undefined || (1+Math.max(0,Math.floor((t-DROP_EPOCH)/86400000)))>=p.day).length; })('+d+')');
    counts.push('day '+String(d+1).padStart(2)+': '+n);
  }
  console.log('    '+counts.join('   '));
  const a=ev('(function(d){ const t=DROP_EPOCH+d*86400000+3600000;'+
             ' return PETS.filter(p=>p.day===undefined || (1+Math.floor((t-DROP_EPOCH)/86400000))>=p.day).length; })(20)');
  const b=ev('(function(d){ const t=DROP_EPOCH+d*86400000+3600000;'+
             ' return PETS.filter(p=>p.day===undefined || (1+Math.floor((t-DROP_EPOCH)/86400000))>=p.day).length; })(21)');
  if(b-a!==1) throw new Error('not exactly one a day: '+a+' -> '+b);
});

step('the egg still pays the same odds it always did', ()=>{
  ev("SAVE.owned=['prism']; SAVE.active='prism';");
  const tally={};
  for(let i=0;i<4000;i++){
    const p=ev('(function(){ const pool=eggPool(); let s=0; for(const q of pool) s+=petWeight(q);'+
               ' let r=Math.random()*s; for(const q of pool){ r-=petWeight(q); if(r<=0) return q.rar; }'+
               ' return pool[pool.length-1].rar; })()');
    tally[p]=(tally[p]||0)+1;
  }
  const line=['common','uncommon','rare','epic','legend','mythic']
    .map(r=>r+' 1 in '+(4000/(tally[r]||1)).toFixed(0));
  console.log('    '+line.join('   '));
  const myth=4000/(tally.mythic||1);
  if(myth<45 || myth>85) throw new Error('mythic odds drifted to 1 in '+myth.toFixed(0));
});

step('an egg never hatches something that has not come out yet', ()=>{
  ev("SAVE.owned=['prism'];");
  let bad=0;
  for(let i=0;i<600;i++){
    const p=ev('rollEgg()');
    if(p && !ev("petOut(petById('"+p.id+"'))")) bad++;
  }
  console.log('    600 eggs, '+bad+' of them hatched something unreleased');
  if(bad) throw new Error(bad+' eggs jumped the queue');
});

step('everything you own still fits in the house', ()=>{
  ev("SAVE.owned=PETS.filter(petOut).map(p=>p.id); SAVE.garage=VEHICLES.map(v=>v.id);");
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  ev('refreshHouse()');
  console.log('    house shows '+ev('HOUSE.pets.length')+' objects for '+
              ev('SAVE.owned.length')+' pets and '+ev('SAVE.garage.length')+' vehicles');
  if(ev('HOUSE.pets.length')>400) throw new Error('house is drowning in stuff');
  console.log('    '+ev('houseReport()'));
});

report();
