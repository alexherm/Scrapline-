const {ev,frames,step,report}=require('./harness.js');
console.log('\nFIVE STOREYS, GENERATED, WITH A HANGAR');

const along = (x,z) => ev('(function(x,z){ const dx=x-HOUSE.x, dz=z-HOUSE.z;'+
  ' return dx*RUNWAY.fx+dz*RUNWAY.fz; })('+x+','+z+')');

step('the house is five storeys and the right way up', ()=>{
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  console.log('    '+ev('HOUSE.w').toFixed(1)+' x '+ev('HOUSE.d').toFixed(1)+' x '+
              ev('HOUSE.h').toFixed(1)+' m, '+ev('HOUSE.floors')+' floors of '+ev('FH')+' m');
  console.log('    '+ev('HOUSE.skin')+' walls, roof type '+ev('HOUSE.roofKind')+
              ', seed '+ev('HOUSE.seed'));
  console.log('    '+ev("HOUSE.names.join('  /  ')"));
  if(ev('HOUSE.floors')!==5) throw new Error('not five floors');
  if(ev('HOUSE.h') < 20) throw new Error('only '+ev('HOUSE.h')+' m tall');
});

step('the seed is saved, so it is the same house tomorrow', ()=>{
  const seed=ev('SAVE.hseed');
  if(!seed) throw new Error('the seed was never saved');
  const w=ev('HOUSE.w'), skin=ev('HOUSE.skin'), roof=ev('HOUSE.roofKind');
  ev('buildHouse()');                       // as if the game had been reopened
  console.log('    rebuilt from seed '+seed+': '+ev('HOUSE.w').toFixed(1)+' m wide, '+
              ev('HOUSE.skin')+', roof '+ev('HOUSE.roofKind'));
  if(ev('SAVE.hseed')!==seed) throw new Error('the seed changed');
  if(Math.abs(ev('HOUSE.w')-w)>0.01) throw new Error('a different size house');
  if(ev('HOUSE.skin')!==skin || ev('HOUSE.roofKind')!==roof)
    throw new Error('a different house altogether');
});

step('a different seed gives a different house', ()=>{
  const a={w:ev('HOUSE.w'), skin:ev('HOUSE.skin'), roof:ev('HOUSE.roofKind')};
  const seen=new Set(), widths=new Set(), layouts=new Set();
  for(const sd of [11,222,3333,44444,555555,6666666,77777777,888888888]){
    ev('SAVE.hseed='+sd+'; buildHouse();');
    seen.add(ev('HOUSE.skin')+'/'+ev('HOUSE.roofKind'));
    widths.add(ev('HOUSE.w').toFixed(2));
    layouts.add(ev("HOUSE.pads.map(p=>Math.round(p.x)+','+Math.round(p.z)).join('|')"));
  }
  console.log('    eight seeds gave '+seen.size+' different looks, '+
              widths.size+' different sizes, '+layouts.size+' different plots');
  console.log('    looks: '+Array.from(seen).join('  '));
  if(seen.size<3) throw new Error('only '+seen.size+' variations');
  if(widths.size<5) throw new Error('the footprint barely changes');
  ev('delete SAVE.hseed; buildHouse();');          // back to this save's own house
  ev('over=false; started=false;'); ev('begin("solo")');   // and lay its airfield out
  ev('started=true; over=false;');
});

step('every floor has a lift pad that works', ()=>{
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  const pads=ev("HOUSE.pads.map(p=>p.fl+(p.dir>0?'u':'d')).sort().join(' ')");
  console.log('    pads: '+pads);
  if(ev("HOUSE.pads.filter(p=>p.dir>0).length")!==4) throw new Error('missing an up pad');
  if(ev("HOUSE.pads.filter(p=>p.dir<0).length")!==4) throw new Error('missing a down pad');
  if(ev("HOUSE.pads.some(p=>p.fl===0&&p.dir<0)")) throw new Error('a down pad on the ground');
  if(ev("HOUSE.pads.some(p=>p.fl===4&&p.dir>0)")) throw new Error('an up pad on the roof');
});

step('you can ride all the way up and all the way down', ()=>{
  const up=[];
  for(let f=0;f<4;f++){
    const pad=ev('HOUSE.pads.find(p=>p.fl==='+f+'&&p.dir>0)');
    ev('P.x='+pad.x+'; P.z='+pad.z+'; P.lift=0;');
    ev('updateLift(0.016)');
    up.push(ev('P.fl')+'@'+ev('P.y').toFixed(1)+'m');
    if(ev('P.fl')!==f+1) throw new Error('stuck on floor '+ev('P.fl'));
  }
  console.log('    up:   '+up.join(' -> '));
  const down=[];
  for(let f=4;f>0;f--){
    const pad=ev('HOUSE.pads.find(p=>p.fl==='+f+'&&p.dir<0)');
    ev('P.x='+pad.x+'; P.z='+pad.z+'; P.lift=0;');
    ev('updateLift(0.016)');
    down.push(ev('P.fl')+'@'+ev('P.y').toFixed(1)+'m');
  }
  console.log('    down: '+down.join(' -> '));
  if(ev('P.fl')!==0 || ev('P.y')!==0) throw new Error('did not get back to the ground');
});

step('a pad does not bounce you straight back', ()=>{
  const pad=ev('HOUSE.pads.find(p=>p.fl===0&&p.dir>0)');
  ev('P.x='+pad.x+'; P.z='+pad.z+'; P.lift=0; P.fl=0; P.y=0;');
  ev('updateLift(0.016)');
  const f1=ev('P.fl');
  for(let i=0;i<120;i++) ev('updateLift(0.016)');
  console.log('    stepped on once, ended up on floor '+(ev('P.fl')+1)+
              ' and stayed there through two seconds of standing still');
  if(ev('P.fl')!==f1) throw new Error('it kept moving on its own');
});

step('the walls of every upper floor hold you in', ()=>{
  let escaped=0;
  const lines=[];
  for(let f=1;f<5;f++){
    const got=[];
    for(const [k,label] of [['w','N'],['s','S'],['a','W'],['d','E']]){
      ev('P.fl='+f+'; P.y=FH*'+f+'; P.x=HOUSE.x; P.z=HOUSE.z; P.lift=99;');
      ev('for(const kk in K) K[kk]=false; K.'+k+'=true;');
      frames(300);
      ev('K.'+k+'=false;');
      const dx=Math.abs(ev('P.x')-ev('HOUSE.x')), dz=Math.abs(ev('P.z')-ev('HOUSE.z'));
      const out = dx > ev('HOUSE.w')/2 || dz > ev('HOUSE.d')/2;
      if(out) escaped++;
      got.push(label+' '+Math.max(dx,dz).toFixed(1)+'m'+(out?' OUT!':''));
    }
    lines.push('    floor '+(f+1)+':  '+got.join('   '));
  }
  console.log(lines.join('\n'));
  if(escaped) throw new Error('walked out through '+escaped+' walls');
});

step('downstairs you can still walk out the front door', ()=>{
  ev('P.fl=0; P.y=0; P.lift=99; P.x=HOUSE.x; P.z=HOUSE.z;');
  ev('for(const k in K) K[k]=false; K.s=true;');
  frames(700);
  ev('K.s=false;');
  const outside = ev('P.z') > ev('HOUSE.z')+ev('HOUSE.d')/2;
  console.log('    walked south from the middle of the ground floor: '+
              (outside?'out the door':'still indoors')+', '+
              (ev('P.z')-ev('HOUSE.z')).toFixed(1)+' m from the centre');
  if(!outside) throw new Error('the doorway is blocked');
});

step('the hangar holds the whole fleet, and nothing overlaps', ()=>{
  ev('over=false; started=false;'); ev('begin("solo")');
  const n=ev('(function(){ let k=0; for(const c of FLEET){ const dx=c.x-HOUSE.x,'+
    ' dz=c.z-HOUSE.z, a=dx*RUNWAY.fx+dz*RUNWAY.fz, s=dx*RUNWAY.sx+dz*RUNWAY.sz;'+
    ' if(a>HG.a0&&a<HG.a1&&Math.abs(s)<HG.half) k++; } return k; })()');
  console.log('    hangar is '+(ev('HG.a1')-ev('HG.a0')).toFixed(0)+' x '+
              (ev('HG.half')*2)+' x '+ev('HG.h')+' m and holds '+n+' of '+ev('FLEET.length'));
  if(n!==ev('FLEET.length')) throw new Error('only '+n+' of '+ev('FLEET.length')+' under the roof');
  const ov=ev('(function(){ let k=0; for(let i=0;i<FLEET.length;i++)'+
    ' for(let j=i+1;j<FLEET.length;j++){ const a=FLEET[i],b=FLEET[j];'+
    ' const need=(Math.max(a.def.w,a.def.l)+Math.max(b.def.w,b.def.l))/2*0.72;'+
    ' if(Math.hypot(a.x-b.x,a.z-b.z)<need) k++; } return k; })()');
  if(ov) throw new Error(ov+' overlapping pairs');
});

step('the runway is still there, beyond the hangar, and clear', ()=>{
  console.log('    strip '+ev('RUNWAY.len')+' x '+ev('RUNWAY.wid')+' m at '+
              ev('RW_ALONG()').toFixed(0)+' m out; hangar ends at '+ev('HG.a1').toFixed(0));
  if(ev('RW_ALONG()') <= ev('HG.a1')) throw new Error('the strip is inside the hangar');
  const blocked=ev('solids.filter(s=>{ const dx=s.x-HOUSE.x, dz=s.z-HOUSE.z,'+
    ' a=dx*RUNWAY.fx+dz*RUNWAY.fz, si=dx*RUNWAY.sx+dz*RUNWAY.sz;'+
    ' return Math.abs(a-RW_ALONG())<RUNWAY.wid/2 && Math.abs(si)<RUNWAY.len/2; }).length');
  console.log('    obstacles on the strip: '+blocked);
  if(blocked) throw new Error(blocked+' things on the runway');
});

step('you can taxi a jet out of the hangar and fly it', ()=>{
  ev('started=true; over=false;');
  ev('for(const k in K) K[k]=false;');
  ev('(function(){ const c=FLEET.find(x=>x.def.jet); P.x=c.x+2; P.z=c.z; })()');
  if(!ev('enterCar()')) throw new Error('could not get in');
  const nm=ev('CAR.def.name');
  ev('K.w=true');
  let air=false;
  for(let i=0;i<30;i++){ frames(20); if(ev('CAR.air')) air=true; }
  ev('K.w=false');
  console.log('    the '+nm+' got out and up: airborne '+air+' at '+
              ev('CAR.y').toFixed(0)+' m, '+ev('CAR.hp').toFixed(0)+'/'+ev('CAR.max')+' hull');
  if(!air) throw new Error('never got airborne');
});

step('nothing hunts you upstairs', ()=>{
  ev('exitCar && exitCar()');
  ev('P.fl=3; P.y=3*FH; P.x=HOUSE.x; P.z=HOUSE.z;');
  const hunting=ev('(function(){ let k=0; for(const n of npcs){ if(n.hp>0 &&'+
    ' (n.state==="chase"||n.state==="shoot")) k++; } return k; })()');
  for(let i=0;i<40;i++) frames(10);
  const after=ev('(function(){ let k=0; for(const n of npcs){ if(n.hp>0 &&'+
    ' (n.state==="chase"||n.state==="shoot")) k++; } return k; })()');
  console.log('    standing on floor 4 for six seconds: '+after+
              ' of '+ev('npcs.filter(n=>n.hp>0).length')+' zombies chasing (was '+hunting+')');
  if(ev('P.hp') < ev('P.maxhp')) throw new Error('something got to you upstairs');
});

report();
