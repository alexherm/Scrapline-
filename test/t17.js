const {sandbox,ev,step,report}=require('./harness.js');
console.log('\nTHE EVERYTHING CODE');
step('typing EVERYTHING into the code box gives it all back', ()=>{
  ev("USER='oscar'; saveReset();");
  ev("screen('code')");
  const ran=ev(`(function(){
    const box=document.getElementById('cdbox');
    const btn=veilEl.querySelector('[data-redeem]');
    if(!box) return 'no box';
    if(!btn) return 'no button';
    if(typeof btn.onclick!=='function') return 'no handler';
    box.value='EVERYTHING';
    btn.onclick({stopPropagation(){},preventDefault(){}});
    return 'used it';
  })()`);
  console.log('    '+ran);
  console.log('    level '+ev('SAVE.level')+', '+ev('SAVE.owned.length')+'/'+ev('PETS.length')+
              ' pets, '+ev('SAVE.garage.length')+'/'+ev('VEHICLES.length')+' vehicles, bank '+ev('SAVE.bank'));
  let ups=0, mx=0;
  for(const u of ev('KENNEL')){ ups+=ev("SAVE['"+u.id+"']"); mx+=u.max; }
  console.log('    upgrades '+ups+'/'+mx);
  if(ran!=='used it') throw new Error(ran);
  if(ev('SAVE.owned.length')!==ev('PETS.filter(petOut).length')) throw new Error('pets missing');
  if(ev('SAVE.garage.length')!==ev('VEHICLES.length')) throw new Error('vehicles missing');
  if(ups!==mx) throw new Error('upgrades not maxed');
});
step('lowercase works too', ()=>{
  ev("USER='oscar2'; saveReset(); screen('code');");
  ev(`(function(){
    document.getElementById('cdbox').value='everything';
    veilEl.querySelector('[data-redeem]').onclick({stopPropagation(){}});
  })()`);
  console.log('    typed "everything" -> '+ev('SAVE.garage.length')+' vehicles');
  if(ev('SAVE.garage.length')!==ev('VEHICLES.length')) throw new Error('case mattered');
});
step('it saves to disk', ()=>{
  const d=JSON.parse(ev("localStorage.getItem('scrapline:oscar')"));
  console.log('    on disk: level '+d.level+', '+d.owned.length+' pets, '+d.garage.length+' vehicles');
  if(d.garage.length!==ev('VEHICLES.length')) throw new Error('not written');
});
step('version is visible so you can tell which copy you have', ()=>{
  console.log('    this build is version '+ev('VERSION'));
  if(ev('VERSION')==='1.0.0') throw new Error('version not bumped');
});
report();
