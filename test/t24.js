const {ev,frames,step,report}=require('./harness.js');
console.log('\nLEVEL 9, A BIG HOUSE AND AN AIRFIELD');

step('level 9 and 1,200,000 whatever the save said', ()=>{
  ev("SAVE.level=1; SAVE.bank=0; SAVE.bestLv=1; grantFleet();");
  console.log('    a level 1 save with no money loads as level '+ev('SAVE.level')+
              ', bank '+ev('SAVE.bank'));
  if(ev('SAVE.level')<9) throw new Error('level '+ev('SAVE.level'));
  if(ev('SAVE.bank')<1200000) throw new Error('bank '+ev('SAVE.bank'));
  if(ev('SAVE.garage.length')!==ev('VEHICLES.length')) throw new Error('fleet not granted');
  const low=ev('KENNEL.filter(u=>(SAVE[u.id]||0)<u.max).map(u=>u.id)');
  if(low.length) throw new Error('upgrades missing: '+low.join(','));
  console.log('    and all '+ev('KENNEL.length')+' upgrades maxed');
});

step('spending it does not stick, which is the point', ()=>{
  ev('SAVE.bank=40; grantFleet();');
  console.log('    bank spent down to 40, reloaded at '+ev('SAVE.bank'));
  if(ev('SAVE.bank')!==1200000) throw new Error('did not refill');
});

step('the house is big enough for everything you own', ()=>{
  ev("SAVE.owned=PETS.map(p=>p.id);");
  ev('over=false; started=false;'); ev('begin("solo")');
  const W=ev('HOUSE.w'), D=ev('HOUSE.d');
  const perRow=Math.max(6, Math.floor((W-3.0)/2.3));
  const rowsFit=Math.max(2, Math.floor((D-5.5)/2.1));
  console.log('    house '+W.toFixed(1)+' x '+D.toFixed(1)+' m at level '+ev('HOUSE.lvl')+
              ':  '+perRow+' plinths a row, '+rowsFit+' rows = '+(perRow*rowsFit)+
              ' spots for '+ev('PETS.length')+' pets');
  if(perRow*rowsFit < ev('PETS.length'))
    throw new Error('only '+(perRow*rowsFit)+' plinths for '+ev('PETS.length')+' pets');
});

step('and every pet is actually on a shelf inside the walls', ()=>{
  ev('refreshHouse()');
  const out=ev(`(function(){
    const n={inside:0,outside:0};
    for(const o of HOUSE.pets){
      if(Math.abs(o.position.x-HOUSE.x)<HOUSE.w/2 &&
         Math.abs(o.position.z-HOUSE.z)<HOUSE.d/2) n.inside++; else n.outside++;
    }
    return n; })()`);
  console.log('    '+out.inside+' things on show inside the house, '+out.outside+' outside it');
  if(out.outside>0) throw new Error(out.outside+' of them are poking through a wall');
});

step('there is a runway out the front', ()=>{
  console.log('    strip '+ev('RUNWAY.len')+' x '+ev('RUNWAY.wid')+' m, '+
              ev('(RUNWAY.z-HOUSE.z-HOUSE.d/2).toFixed(0)')+' m from the front door');
  if(!ev('RUNWAY.on')) throw new Error('no runway');
  const blocked=ev(`solids.filter(s=>Math.abs(s.x-RUNWAY.x)<RUNWAY.len/2 &&
    Math.abs(s.z-RUNWAY.z)<RUNWAY.wid/2).length`);
  console.log('    things standing on the strip: '+blocked);
  if(blocked) throw new Error(blocked+' obstacles left on the runway');
});

step('the whole fleet is parked out there, each in its own space', ()=>{
  console.log('    on the map: '+ev('FLEET.length'));
  if(ev('FLEET.length')!==ev('VEHICLES.length')) throw new Error('only '+ev('FLEET.length'));
  const bad=ev(`(function(){
    let n=0;
    for(let i=0;i<FLEET.length;i++) for(let j=i+1;j<FLEET.length;j++){
      const a=FLEET[i], b=FLEET[j];
      const need=(Math.max(a.def.w,a.def.l)+Math.max(b.def.w,b.def.l))/2*0.75;
      if(Math.hypot(a.x-b.x,a.z-b.z) < need) n++;
    }
    return n; })()`);
  console.log('    pairs sitting on top of each other: '+bad);
  if(bad) throw new Error(bad+' of them overlap');
});

step('cars at the near end of the hangar, aircraft at the far end', ()=>{
  // the airfield can face any of four ways, so measure along it, not along z
  const mean = air => ev(`(function(a){
    const f=FLEET.filter(c=> a ? (c.def.fly||c.def.heli) : !(c.def.fly||c.def.heli));
    return f.reduce((s,c)=>s+((c.x-HOUSE.x)*RUNWAY.fx+(c.z-HOUSE.z)*RUNWAY.fz),0)/f.length;
  })(`+(air?'true':'false')+`)`);
  const gd=mean(false), ad=mean(true);
  console.log('    '+ev('FLEET.filter(c=>!(c.def.fly||c.def.heli)).length')+
              ' on wheels, average '+gd.toFixed(0)+' m into the hangar;  '+
              ev('FLEET.filter(c=>(c.def.fly||c.def.heli)).length')+
              ' with wings, average '+ad.toFixed(0)+' m in');
  if(!(ad>gd)) throw new Error('the aircraft are parked closer in than the cars');
});

step('you can walk out and fly off the strip', ()=>{
  ev('started=true; over=false;');
  ev('for(const k in K) K[k]=false;');
  ev(`(function(){ const c=FLEET.find(x=>x.def.jet); P.x=c.x+2; P.z=c.z; })()`);
  if(!ev('enterCar()')) throw new Error('could not get in');
  const nm=ev('CAR.def.name');
  ev('K.w=true');
  let got=false;
  for(let k=0;k<24;k++){ frames(20); if(ev('CAR.air')) got=true; }
  ev('K.w=false');
  console.log('    took the '+nm+' off the airfield: airborne '+got+
              ' at '+ev('CAR.y').toFixed(0)+' m, '+ev('CAR.hp').toFixed(0)+'/'+
              ev('CAR.max')+' hull left');
  if(!got) throw new Error('could not get airborne');
  if(ev('CAR.hp')<ev('CAR.max')) throw new Error('it hit something on the way out');
});

report();
