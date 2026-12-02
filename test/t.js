const {sandbox,ev,frames,step,report}=require('./harness.js');
const G=sandbox;

console.log('\nHOUSE');

step('a house is built, and it is solid', ()=>{
  ev('if(!HOUSE) buildHouse();');
  const h=ev('({x:HOUSE.x,z:HOUSE.z,w:HOUSE.w,d:HOUSE.d})');
  console.log('    stands at '+Math.round(h.x)+','+Math.round(h.z)+
              '  '+h.w+'m by '+h.d+'m');
  if(!ev('HOUSE')) throw new Error('no house');
  // the walls have to actually stop you
  const walls = ev(`solids.filter(s =>
    Math.abs(s.x-HOUSE.x) < HOUSE.w && Math.abs(s.z-HOUSE.z) < HOUSE.d).length`);
  console.log('    '+walls+' wall sections you cannot walk through');
  if(walls < 4) throw new Error('the walls are not solid');
});

step('the door is a gap you can walk through', ()=>{
  const open = ev(`free(HOUSE.x, HOUSE.z + HOUSE.d/2, 0.55)`);
  const wallL = ev(`free(HOUSE.x - HOUSE.w/2 + 0.2, HOUSE.z + HOUSE.d/2, 0.55)`);
  console.log('    middle of the south wall: '+(open?'open':'blocked')+
              '   the wall beside it: '+(wallL?'open':'blocked'));
  if(!open) throw new Error('you cannot get in');
  if(wallL) throw new Error('the wall next to the door is not solid');
  const inside = ev(`free(HOUSE.x, HOUSE.z, 0.55)`);
  console.log('    the room itself: '+(inside?'open, you can stand in it':'blocked'));
  if(!inside) throw new Error('the room is not walkable');
});

step('every pet you own is on a shelf', ()=>{
  ev("SAVE.owned=['prism']; refreshHouse();");
  const one=ev('HOUSE.pets.length');
  ev("SAVE.owned=['prism','chroma','void','pebble','moss']; refreshHouse();");
  const five=ev('HOUSE.pets.length');
  console.log('    1 pet  -> '+one+' objects in the room');
  console.log('    5 pets -> '+five+' objects in the room');
  if(five<=one) throw new Error('extra pets did not appear');
});

step('upgrades light up as you buy them', ()=>{
  for(const u of ev('KENNEL.map(k=>k.id)')) ev("SAVE['"+u+"']=0");
  ev('refreshHouse()');
  const dark=ev('HOUSE.pets.filter(o=>o.material && o.material.emissiveIntensity>0).length');
  for(const u of ev('KENNEL.map(k=>k.id)')) ev("SAVE['"+u+"']=3");
  ev('refreshHouse()');
  const lit=ev('HOUSE.pets.filter(o=>o.material && o.material.emissiveIntensity>0).length');
  console.log('    nothing bought: '+dark+' lit plaques');
  console.log('    everything bought: '+lit+' lit plaques');
  if(lit<=dark) throw new Error('plaques do not track your upgrades');
});

step('your vehicles are parked in the bays', ()=>{
  ev("SAVE.garage=[]; SAVE.car=''; refreshHouse();");
  const none=ev('HOUSE.pets.length');
  ev("SAVE.garage=['runner','hauler','kite']; SAVE.car='hauler'; refreshHouse();");
  const three=ev('HOUSE.pets.length');
  console.log('    empty garage -> '+none+' objects');
  console.log('    three bought -> '+three+' objects (pads, models, and a lit marker on the one you drive)');
  if(three<=none) throw new Error('vehicles are not shown');
});

step('the board adds it all up', ()=>{
  ev("SAVE.owned=['prism','chroma']; SAVE.garage=['runner']; SAVE.car='runner';");
  ev("SAVE.level=4; SAVE.bank=1234;");
  console.log('    "'+ev('houseReport()')+'"');
  if(!/pets/.test(ev('houseReport()'))) throw new Error('board says nothing');
});

report();
