const {sandbox,ev,step,report}=require('./harness.js');
console.log('\nDOES THE BUTTON ACTUALLY WORK');

step('the rescue screen puts real buttons on the page', ()=>{
  ev("USER='oscar'; saveReset();");
  ev("screen('rescue')");
  const kinds=ev(`(function(){
    const out=[];
    for(const b of veilEl.querySelectorAll('button')){
      for(const k of ['data-giveall','data-restore','data-loadsave','data-setlvl','data-go'])
        if(b.getAttribute(k)!==null) out.push(k+'='+b.getAttribute(k));
    }
    return out;
  })()`);
  console.log('    buttons on the screen: '+kinds.join(', '));
  if(!kinds.some(k=>k.indexOf('data-giveall')===0))
    throw new Error('PUT EVERYTHING BACK is not on the screen');
});

step('clicking PUT EVERYTHING BACK actually does it', ()=>{
  ev("USER='oscar'; saveReset(); screen('rescue');");
  console.log('    before: level '+ev('SAVE.level')+', '+ev('SAVE.owned.length')+
              ' pets, '+ev('SAVE.garage.length')+' vehicles, bank '+ev('SAVE.bank'));
  const clicked=ev(`(function(){
    const b=veilEl.querySelector('[data-giveall]');
    if(!b) return 'no button';
    if(typeof b.onclick!=='function') return 'button has no handler';
    b.onclick({stopPropagation(){},preventDefault(){}});
    return 'clicked';
  })()`);
  console.log('    '+clicked);
  console.log('    after:  level '+ev('SAVE.level')+', '+ev('SAVE.owned.length')+
              ' pets, '+ev('SAVE.garage.length')+' vehicles, bank '+ev('SAVE.bank'));
  if(clicked!=='clicked') throw new Error(clicked);
  if(ev('SAVE.owned.length')!==ev('PETS.filter(petOut).length')) throw new Error('pets not restored');
  if(ev('SAVE.garage.length')!==ev('VEHICLES.length')) throw new Error('vehicles not restored');
});

step('and it is written to disk, not just memory', ()=>{
  const raw=ev("localStorage.getItem('scrapline:oscar')");
  const d=raw?JSON.parse(raw):null;
  console.log('    on disk for oscar: '+(d?('level '+d.level+', '+d.owned.length+
    ' pets, '+d.garage.length+' vehicles'):'NOTHING'));
  if(!d || d.garage.length!==ev('VEHICLES.length')) throw new Error('not saved');
});

step('the level buttons work too', ()=>{
  ev("screen('rescue')");
  ev(`(function(){
    for(const b of veilEl.querySelectorAll('[data-setlvl]'))
      if(b.getAttribute('data-setlvl')==='12'){ b.onclick({stopPropagation(){}}); return; }
  })()`);
  console.log('    tapped 12 -> level '+ev('SAVE.level'));
  if(ev('SAVE.level')!==12) throw new Error('level button does nothing');
});

report();
