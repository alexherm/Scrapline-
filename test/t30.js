const {ev,frames,step,report}=require('./harness.js');
console.log('\nMORE OF EVERYTHING: 150 VEHICLES, 120 PETS');

step('a hundred and fifty vehicles across eight classes', ()=>{
  console.log('    '+ev("VCLASSES.map(c=>c+' '+VEHICLES.filter(v=>VCLASS(v)===c).length).join('   ')"));
  console.log('    '+ev('Math.min.apply(null,VEHICLES.map(v=>v.cost))')+' to '+
              ev('Math.max.apply(null,VEHICLES.map(v=>v.cost))')+' scrap');
  if(ev('VEHICLES.length')!==150) throw new Error('got '+ev('VEHICLES.length'));
  if(ev('new Set(VEHICLES.map(v=>v.id)).size')!==150) throw new Error('duplicate ids');
  if(new Set(ev('VEHICLES.map(v=>v.name)')).size!==150) throw new Error('duplicate names');
  const bad=ev("VEHICLES.filter(v=>!v.note||!v.top||!v.hp||!v.w||!v.l||!v.h||!v.cost).map(v=>v.id)");
  if(bad.length) throw new Error('incomplete: '+bad.join(','));
});

step('motorbikes are the fast fragile ones, tanks the opposite', ()=>{
  const b=ev('VEHICLES.filter(v=>v.bike)'), t=ev('VEHICLES.filter(v=>v.tank)');
  const avg=(a,k)=>a.reduce((s,v)=>s+v[k],0)/a.length;
  console.log('    8 bikes: average '+avg(b,'top').toFixed(0)+' m/s top, '+
              avg(b,'hp').toFixed(0)+' panel, '+avg(b,'mass').toFixed(2)+' mass');
  console.log('    4 tanks: average '+avg(t,'top').toFixed(0)+' m/s top, '+
              avg(t,'hp').toFixed(0)+' panel, '+avg(t,'mass').toFixed(2)+' mass');
  if(b.length!==8) throw new Error(b.length+' bikes');
  if(t.length!==4) throw new Error(t.length+' tanks');
  if(!(avg(b,'top') > avg(t,'top')*2)) throw new Error('bikes are not much faster');
  if(!(avg(t,'hp') > avg(b,'hp')*10)) throw new Error('tanks are not much tougher');
  if(!(avg(t,'mass') > avg(b,'mass')*8)) throw new Error('tanks are not much heavier');
});

step('a bike has two wheels and a tank has a turret', ()=>{
  for(const id of ev('VEHICLES.filter(v=>v.bike).map(v=>v.id)')){
    const r=ev("buildBike(vehById('"+id+"'))");
    if((r.wheels||[]).length!==2) throw new Error(id+': '+(r.wheels||[]).length+' wheels');
    if(!r.driver) throw new Error(id+': nobody to ride it');
  }
  for(const id of ev('VEHICLES.filter(v=>v.tank).map(v=>v.id)')){
    const r=ev("buildTank(vehById('"+id+"'))");
    if((r.wheels||[]).length!==10) throw new Error(id+': '+(r.wheels||[]).length+' road wheels');
    if(!r.turret) throw new Error(id+': no turret');
  }
  console.log('    8 bikes with two wheels and a rider, 4 tanks with ten road '+
              'wheels and a turret');
});

step('every new one builds, parks and moves', ()=>{
  const ids=ev("VEHICLES.filter(v=>v.bike||v.tank).map(v=>v.id)");
  let moved=0;
  for(const id of ids){
    ev("SAVE.garage=['"+id+"']; SAVE.out=['"+id+"']; SAVE.car='"+id+"';");
    ev('SAVE.opts.allout=0;');
    ev('over=false; started=false; mates.length=0;');
    ev('begin("solo")'); ev('started=true; over=false;');
    ev('for(const k in K) K[k]=false;');
    if(ev('FLEET.length')!==1) throw new Error(id+' never parked, got '+ev('FLEET.length'));
    ev('(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; CAR=c; })()');
    if(!ev('enterCar()')) throw new Error('cannot get on '+id);
    ev('K.w=true');
    let best=0;
    for(let k=0;k<10;k++){ frames(20); best=Math.max(best, Math.abs(ev('CAR.v'))); }
    ev('K.w=false');
    if(best<0.8) throw new Error(id+' will not move');
    moved++;
    ev('exitCar && exitCar()');
  }
  console.log('    all '+moved+' bikes and tanks drove away under their own power');
});

step('the rider shows on a bike and hides when you get off', ()=>{
  const id=ev('VEHICLES.find(v=>v.bike).id');
  ev("SAVE.garage=['"+id+"']; SAVE.out=['"+id+"']; SAVE.car='"+id+"';");
  ev('SAVE.opts.allout=0;');
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  ev('(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; })()');
  const off=ev('FLEET[0].rig.driver.visible');
  ev('enterCar()'); frames(4);
  const on=ev('CAR.rig.driver.visible');
  const you=ev('avatar.visible');
  console.log('    before getting on: rider '+off+';  riding: rider '+on+
              ', your own body drawn: '+you);
  if(off) throw new Error('a rider on an empty bike');
  if(!on) throw new Error('nobody on it while you ride');
  if(you) throw new Error('you are drawn twice');
});

step('all 150 fit in the hangar with nothing overlapping', ()=>{
  ev('SAVE.garage=[]; SAVE.out=[]; grantFleet();');
  ev('SAVE.opts.allout=1;');
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  const n=ev('(function(){ let k=0; for(const c of FLEET){ const dx=c.x-HOUSE.x,'+
    ' dz=c.z-HOUSE.z, a=dx*RUNWAY.fx+dz*RUNWAY.fz, s=dx*RUNWAY.sx+dz*RUNWAY.sz;'+
    ' if(a>HG.a0&&a<HG.a1&&Math.abs(s)<HG.half) k++; } return k; })()');
  console.log('    hangar is '+(ev('HG.a1')-ev('HG.a0')).toFixed(0)+' x '+
              (ev('HG.half')*2)+' x '+ev('HG.h')+' m and holds '+n+' of '+ev('FLEET.length'));
  if(ev('FLEET.length')!==150) throw new Error('only '+ev('FLEET.length')+' parked');
  if(n!==150) throw new Error('only '+n+' under the roof');
  const ov=ev('(function(){ let k=0; for(let i=0;i<FLEET.length;i++)'+
    ' for(let j=i+1;j<FLEET.length;j++){ const a=FLEET[i],b=FLEET[j];'+
    ' const need=(Math.max(a.def.w,a.def.l)+Math.max(b.def.w,b.def.l))/2*0.72;'+
    ' if(Math.hypot(a.x-b.x,a.z-b.z)<need) k++; } return k; })()');
  if(ov) throw new Error(ov+' overlapping pairs');
});

step('the runway is still clear beyond it', ()=>{
  console.log('    strip at '+ev('RW_ALONG()').toFixed(0)+' m out, hangar ends at '+
              ev('HG.a1').toFixed(0));
  if(ev('RW_ALONG()') - ev('RUNWAY.wid')/2 <= ev('HG.a1'))
    throw new Error('the strip is inside the hangar');
  const blocked=ev('solids.filter(s=>{ const dx=s.x-HOUSE.x, dz=s.z-HOUSE.z,'+
    ' a=dx*RUNWAY.fx+dz*RUNWAY.fz, si=dx*RUNWAY.sx+dz*RUNWAY.sz;'+
    ' return Math.abs(a-RW_ALONG())<RUNWAY.wid/2 && Math.abs(si)<RUNWAY.len/2; }).length');
  if(blocked) throw new Error(blocked+' things on the runway');
});

step('a hundred and twenty pets, ninety of them on the drip', ()=>{
  console.log('    '+ev('PETS.length')+' in the book, '+ev('PETS.filter(petOut).length')+
              ' out, '+ev('petsToCome()')+' still coming');
  console.log('    next up: '+ev('nextPet().name')+' in '+ev('daysOff(nextPet())')+' day(s)');
  if(ev('PETS.length')!==120) throw new Error('got '+ev('PETS.length'));
  if(ev('new Set(PETS.map(p=>p.id)).size')!==120) throw new Error('duplicate pet ids');
  const want=Math.max(0, 90-ev('dropDay()'));
  if(ev('petsToCome()')!==want)
    throw new Error('day '+ev('dropDay()')+' should leave '+want);
});

step('still exactly one new pet a day, all the way to day ninety', ()=>{
  const at = d => ev('(function(d){ const t=DROP_EPOCH+d*86400000+3600000;'+
    ' const day=1+Math.max(0,Math.floor((t-DROP_EPOCH)/86400000));'+
    ' return PETS.filter(p=>p.day===undefined||day>=p.day).length; })('+d+')');
  const gaps=new Set();
  for(const d of [0,1,20,45,60,75,88]) gaps.add(at(d+1)-at(d));
  console.log('    day 1: '+at(0)+' out, day 46: '+at(45)+', day 90: '+at(89)+
              ', day 120: '+at(119));
  console.log('    steps between consecutive days: '+Array.from(gaps).join(', '));
  if(gaps.size!==1 || !gaps.has(1)) throw new Error('not one a day');
  if(at(89)!==120) throw new Error('day 90 should have all 120, has '+at(89));
});

step('the egg odds have not budged', ()=>{
  ev("SAVE.owned=['prism']; SAVE.active='prism';");
  const tally={};
  for(let i=0;i<4000;i++){
    const r=ev('(function(){ const pool=eggPool(); let s=0;'+
      ' for(const q of pool) s+=petWeight(q); let r=Math.random()*s;'+
      ' for(const q of pool){ r-=petWeight(q); if(r<=0) return q.rar; }'+
      ' return pool[pool.length-1].rar; })()');
    tally[r]=(tally[r]||0)+1;
  }
  console.log('    '+['common','uncommon','rare','epic','legend','mythic']
    .map(r=>r+' 1 in '+(4000/(tally[r]||1)).toFixed(0)).join('   '));
  const m=4000/(tally.mythic||1);
  if(m<45 || m>85) throw new Error('mythic drifted to 1 in '+m.toFixed(0));
});

step('and the whole lot is yours in every save', ()=>{
  ev('SAVE.garage=[]; SAVE.out=[]; grantFleet();');
  console.log('    after a top up: '+ev('SAVE.garage.length')+' vehicles, level '+
              ev('SAVE.level')+', '+ev('SAVE.bank')+' scrap');
  if(ev('SAVE.garage.length')!==150) throw new Error('only '+ev('SAVE.garage.length'));
  ev("screen('garage')");
  const h=ev("document.getElementById('vwrap').innerHTML");
  let seen=0;
  for(const n of ev('VEHICLES.map(v=>v.name)')) if(h.indexOf('>'+n+'<')>=0) seen++;
  console.log('    the garage lists '+seen+' of them under '+ev('VCLASSES.length')+
              ' headings');
  if(seen!==150) throw new Error('only '+seen+' on the screen');
  if(h.indexOf('MOTORBIKES')<0 || h.indexOf('TANKS')<0)
    throw new Error('the new classes have no heading');
});

report();
