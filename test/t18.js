const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nSTRAIGHT OUT OF THE BOX');

step('a brand new player already has everything', ()=>{
  ev("USER='oscar'; saveReset();");
  let ups=0, mx=0;
  for(const u of ev('KENNEL')){ ups+=ev("SAVE['"+u.id+"']"); mx+=u.max; }
  console.log('    level      '+ev('SAVE.level'));
  console.log('    bank       '+ev('SAVE.bank'));
  console.log('    pets       '+ev('SAVE.owned.length')+'/'+ev('PETS.length'));
  console.log('    vehicles   '+ev('SAVE.garage.length')+'/'+ev('VEHICLES.length'));
  console.log('    upgrades   '+ups+'/'+mx);
  if(ev('SAVE.owned.length')!==ev('PETS.filter(petOut).length')) throw new Error('pets missing');
  if(ev('SAVE.garage.length')!==ev('VEHICLES.length')) throw new Error('vehicles missing');
  if(ups!==mx) throw new Error('upgrades missing');
  if(ev('SAVE.level')<9) throw new Error('level too low');
});

step('making the player through the sign-up screen gives the same', ()=>{
  ev("localStorage.setItem('scraplineUsers','{}'); USER='';");
  ev("screen('newuser')");
  const made=ev(`(function(){
    const nm=document.getElementById('nmbox'), pw=document.getElementById('pwbox');
    const btn=veilEl.querySelector('[data-create]');
    if(!nm||!pw||!btn) return 'screen is missing a field';
    nm.value='oscar'; pw.value='boat';
    if(typeof btn.onclick!=='function') return 'no handler';
    btn.onclick({stopPropagation(){},preventDefault(){}});
    return 'made';
  })()`);
  console.log('    signed up as oscar: '+made);
  console.log('    -> level '+ev('SAVE.level')+', '+ev('SAVE.owned.length')+' pets, '+
              ev('SAVE.garage.length')+' vehicles, bank '+ev('SAVE.bank'));
  if(made!=='made') throw new Error(made);
  if(ev('SAVE.garage.length')!==ev('VEHICLES.length')) throw new Error('not everything');
});

step('it is written to disk under that name', ()=>{
  const raw=ev("localStorage.getItem('scrapline:oscar')");
  const d=raw?JSON.parse(raw):null;
  console.log('    on disk: '+(d?('level '+d.level+', '+d.owned.length+' pets, '+
    d.garage.length+' vehicles, bank '+d.bank):'NOTHING'));
  if(!d || d.garage.length!==ev('VEHICLES.length')) throw new Error('not saved');
});

step('and it is all there when you drop in', ()=>{
  ev('over=false; started=false; mates.length=0;');
  ev('if(HOUSE){HOUSE=null;}');
  ev('begin("solo")');
  console.log('    parked at the house: '+ev('FLEET.length')+' vehicles');
  console.log('    '+ev('FLEET.map(c=>c.def.name).join(", ")'));
  console.log('    level '+ev('LV.level')+', hull '+ev('P.maxhp')+', patches '+ev('P.patches'));
  console.log('    house is '+ev('HOUSE.w').toFixed(0)+'m by '+ev('HOUSE.d').toFixed(0)+'m');
  if(ev('FLEET.length')!==Math.min(ev('PARK_CAP()'),ev('VEHICLES.length')))
    throw new Error('not all parked');
  if(ev('P.maxhp')<=100) throw new Error('upgrades not applied');
});

step('an old save is still respected, not overwritten', ()=>{
  ev("USER='sam';");
  ev("localStorage.setItem('scrapline:sam', JSON.stringify({v:4,level:3,bank:77,"+
     "owned:['prism'],garage:[],car:'',codes:[],active:'prism'}));");
  ev("saveReset(); saveLoad();");
  console.log('    sam had level 3 and 77 scrap -> loaded level '+ev('SAVE.level')+
              ', bank '+ev('SAVE.bank'));
  // the level and the bank are floored on purpose now. the rest must survive.
  if(ev('SAVE.level')<9 || ev('SAVE.bank')<1200000)
    throw new Error('the floor was not applied');
  if(ev("USER")!=='sam') throw new Error('signed in as somebody else');
  if(ev('SAVE.active')!=='prism') throw new Error('an existing save was trampled');
});

report();
