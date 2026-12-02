const {sandbox,ev,step,report}=require('./harness.js');
console.log('\nCARRYING A SAVE, AND PUTTING IT ALL BACK');

step('a save turns into a code and back again', ()=>{
  ev("USER='ALEX'; saveReset();");
  ev("SAVE.level=9; SAVE.bank=7400; SAVE.owned=['prism','chroma','void'];"+
     " SAVE.garage=['kite','hauler']; SAVE.hull=3; SAVE.codes=['VAULTKEY']; saveWrite();");
  const codeText=ev('exportSave()');
  console.log('    save code is '+codeText.length+' characters, starts "'+codeText.slice(0,14)+'..."');
  if(codeText.indexOf('SL1:')!==0) throw new Error('bad code format');

  // now pretend this is a brand new copy of the game with nothing in it
  ev("saveReset();");
  console.log('    fresh copy: level '+ev('SAVE.level')+', '+ev('SAVE.owned.length')+
              ' pets, '+ev('SAVE.garage.length')+' vehicles');
  ev("(function(){ const d=importSave("+JSON.stringify(codeText)+"); Object.assign(SAVE,d); })()");
  console.log('    after pasting the code: level '+ev('SAVE.level')+', bank '+ev('SAVE.bank')+
              ', '+ev('SAVE.owned.length')+' pets, '+ev('SAVE.garage.length')+
              ' vehicles, hull upgrade '+ev('SAVE.hull'));
  if(ev('SAVE.level')!==9) throw new Error('level lost');
  if(ev('SAVE.bank')!==7400) throw new Error('bank lost');
  if(ev('SAVE.owned.length')!==3) throw new Error('pets lost');
  if(ev('SAVE.garage.length')!==2) throw new Error('vehicles lost');
  if(ev('SAVE.hull')!==3) throw new Error('upgrades lost');
});

step('rubbish in the box is refused, not swallowed', ()=>{
  for(const junk of ['', 'hello', 'SL1:zzzz', 'SL1:']){
    const got=ev('importSave('+JSON.stringify(junk)+')');
    console.log('    '+JSON.stringify(junk).padEnd(12)+' -> '+(got===null?'refused':'ACCEPTED'));
    if(got!==null) throw new Error('accepted rubbish: '+junk);
  }
});

step('PUT EVERYTHING BACK gives the lot', ()=>{
  ev("USER='ALEX'; saveReset();");
  console.log('    before: level '+ev('SAVE.level')+', '+ev('SAVE.owned.length')+' pets, '+
              ev('SAVE.garage.length')+' vehicles, bank '+ev('SAVE.bank'));
  ev(`(function(){
    backupSave();
    SAVE.owned = PETS.map(p=>p.id);
    SAVE.garage = VEHICLES.map(v=>v.id);
    SAVE.car = SAVE.garage[0];
    for(const u of KENNEL) SAVE[u.id] = u.max;
    SAVE.bank = Math.max(SAVE.bank||0, 250000);
    if(SAVE.level < 9) SAVE.level = 9;
    saveWrite();
  })()`);
  let ups=0, upMax=0;
  for(const u of ev('KENNEL')){ ups+=ev("SAVE['"+u.id+"']"); upMax+=u.max; }
  console.log('    after:  level '+ev('SAVE.level')+', '+ev('SAVE.owned.length')+'/'+
              ev('PETS.length')+' pets, '+ev('SAVE.garage.length')+'/'+
              ev('VEHICLES.length')+' vehicles, '+ups+'/'+upMax+' upgrades, bank '+ev('SAVE.bank'));
  if(ev('SAVE.owned.length')!==ev('PETS.length')) throw new Error('not all pets');
  if(ev('SAVE.garage.length')!==ev('VEHICLES.length')) throw new Error('not all vehicles');
  if(ups!==upMax) throw new Error('upgrades not maxed');
});

step('and they all turn up on the map', ()=>{
  ev('over=false; started=false; mates.length=0;');
  ev('if(HOUSE){HOUSE=null;}');
  ev('begin("solo")');
  console.log('    parked at the house: '+ev('FLEET.length')+' vehicles');
  console.log('    on the shelves: '+ev('SAVE.owned.length')+' pets');
  console.log('    dropped in at level '+ev('LV.level')+' with '+ev('P.maxhp')+' hull');
  if(ev('FLEET.length')!==Math.min(ev('PARK_CAP()'),ev('VEHICLES.length')))
    throw new Error('not all spawned: '+ev('FLEET.length')+' of a cap of '+ev('PARK_CAP()'));
});

report();
