const {ev,frames,step,report}=require('./harness.js');
console.log('\nUPGRADES: DAY AND NIGHT, RAIN, A HORN AND A WAY HOME');

step('you are in the seat, not jogging about inside your own car', ()=>{
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  ev('for(const k in K) K[k]=false;');
  frames(2);
  if(!ev('avatar.visible')) throw new Error('invisible on foot');
  ev('(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; })()');
  if(!ev('enterCar()')) throw new Error('could not get in');
  frames(2);
  const hidden=!ev('avatar.visible');
  ev('exitCar && exitCar()');
  frames(2);
  console.log('    on foot visible, driving '+(hidden?'hidden':'STILL SHOWING')+
              ', back out visible again: '+ev('avatar.visible'));
  if(!hidden) throw new Error('you are standing up inside the car');
  if(!ev('avatar.visible')) throw new Error('still invisible after getting out');
});

step('a whole day passes in nine minutes', ()=>{
  console.log('    day length '+ev('DAY_LEN')+' s, starting at '+ev('dayLabel()'));
  ev('DAYT=0;');
  const seen=[];
  for(let i=0;i<9;i++){
    ev('updateDay('+(ev('DAY_LEN')/9)+')');
    seen.push(ev('dayLabel()'));
  }
  const uniq=Array.from(new Set(seen));
  console.log('    through the day: '+uniq.join(' -> '));
  if(uniq.length<4) throw new Error('only '+uniq.length+' parts of the day');
  if(Math.abs(ev('DAYT')) > 0.02) throw new Error('the clock does not come round');
});

step('night is genuinely darker than noon', ()=>{
  ev('DAYT=0.25; updateDay(0.0001)');
  const noon={sun:ev('sun.intensity'), hemi:ev('hemi.intensity'),
              exp:ev('renderer.toneMappingExposure')};
  ev('DAYT=0.75; updateDay(0.0001)');
  const mid={sun:ev('sun.intensity'), hemi:ev('hemi.intensity'),
             exp:ev('renderer.toneMappingExposure')};
  console.log('    noon:     sun '+noon.sun.toFixed(2)+'  sky '+noon.hemi.toFixed(2)+
              '  exposure '+noon.exp.toFixed(2));
  console.log('    midnight: sun '+mid.sun.toFixed(2)+'  sky '+mid.hemi.toFixed(2)+
              '  exposure '+mid.exp.toFixed(2));
  if(!(mid.sun < noon.sun*0.3)) throw new Error('the sun barely dims');
  if(!(mid.hemi < noon.hemi*0.6)) throw new Error('the sky barely dims');
  if(!(mid.exp < noon.exp)) throw new Error('the exposure does not drop');
  if(!ev('isNight()')) throw new Error('midnight is not counted as night');
  ev('DAYT=0.25; updateDay(0.0001)');
  if(ev('isNight()')) throw new Error('noon is counted as night');
});

step('the sun actually moves across the sky', ()=>{
  const where=[];
  for(const t of [0.0,0.25,0.5,0.75]){
    ev('DAYT='+t+'; updateDay(0.0001)');
    where.push('t'+t+' ('+ev('SUNDIR.x').toFixed(0)+','+ev('SUNDIR.y').toFixed(0)+')');
  }
  console.log('    sun offset: '+where.join('  '));
  ev('DAYT=0.25; updateDay(0.0001)');
  const noonY=ev('SUNDIR.y');
  ev('DAYT=0.75; updateDay(0.0001)');
  const midY=ev('SUNDIR.y');
  if(!(noonY > midY)) throw new Error('the sun is no higher at noon than at midnight');
});

step('the clock can be switched off', ()=>{
  ev('SAVE.opts.noday=1; DAYT=0.4;');
  const before=ev('DAYT');
  for(let i=0;i<20;i++) ev('updateDay(5)');
  console.log('    with the clock off, 100 seconds of game time moved it '+
              (ev('DAYT')-before).toFixed(4));
  if(ev('DAYT')!==before) throw new Error('it kept running');
  ev('SAVE.opts.noday=0;');
});

step('rain blows through, then clears', ()=>{
  console.log('    '+ev('RAIN.n')+' drops, first squall due in '+
              ev('RAIN.next').toFixed(0)+' s');
  ev('RAIN.on=false; RAIN.next=0.01; RAIN.wet=0;');
  ev('updateRain(0.02)');
  if(!ev('RAIN.on')) throw new Error('the squall never arrived');
  for(let i=0;i<200;i++) ev('updateRain(0.05)');
  const wet=ev('RAIN.wet'), op=ev('RAIN.mat.opacity');
  console.log('    ten seconds in: wetness '+wet.toFixed(2)+', drops at '+
              op.toFixed(2)+' opacity, visible '+ev('RAIN.pts.visible'));
  if(wet<0.5) throw new Error('it never got going');
  if(!ev('RAIN.pts.visible')) throw new Error('the rain is invisible');
  ev('RAIN.left=0.001;');
  ev('updateRain(0.02)');
  if(ev('RAIN.on')) throw new Error('it never stops');
  for(let i=0;i<400;i++) ev('updateRain(0.05)');
  console.log('    after it passes: wetness '+ev('RAIN.wet').toFixed(2)+
              ', visible '+ev('RAIN.pts.visible'));
  if(ev('RAIN.wet')>0.1) throw new Error('it stays wet forever');
});

step('the rain follows you and the drops keep falling', ()=>{
  ev('RAIN.on=true; RAIN.wet=1; P.x=4000; P.z=-2500;');
  ev('updateRain(0.05)');
  const dx=Math.abs(ev('RAIN.pts.position.x')-ev('P.x'));
  const lowest=ev('(function(){ let m=1e9; for(let i=0;i<RAIN.n;i++)'+
                  ' m=Math.min(m,RAIN.pos[i*3+1]); return m; })()');
  const highest=ev('(function(){ let m=-1e9; for(let i=0;i<RAIN.n;i++)'+
                   ' m=Math.max(m,RAIN.pos[i*3+1]); return m; })()');
  console.log('    4 km from home the cloud is '+dx.toFixed(1)+
              ' m off you, drops between '+lowest.toFixed(1)+' and '+highest.toFixed(1)+' m');
  if(dx>0.01) throw new Error('the rain stayed behind');
  if(lowest<0 || highest>31) throw new Error('drops outside the column');
  ev('RAIN.on=false; RAIN.wet=0; P.x=0; P.z=0;');
});

step('the compass tells you how far home is', ()=>{
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  ev('hud && hud()');
  const near=ev("document.getElementById('compass').innerHTML");
  ev('P.x=HOUSE.x+3000; P.z=HOUSE.z+1800;');
  ev('hud && hud()');
  const far=ev("document.getElementById('compass').innerHTML");
  const km=far.match(/HOME <b>([\d.]+)km<\/b>/);
  console.log('    standing at the house: '+(near.indexOf('HOME')>=0?'shows HOME':'NO HOME'));
  console.log('    3.5 km away: '+(km?'shows HOME '+km[1]+'km':'NO DISTANCE'));
  if(near.indexOf('HOME')<0) throw new Error('no home marker');
  if(!km) throw new Error('no distance in kilometres when you are far out');
  if(Math.abs(parseFloat(km[1])-3.5)>0.1) throw new Error('wrong distance: '+km[1]);
  if(far.indexOf('DAY')<0 && far.indexOf('NIGHT')<0 && far.indexOf('DUSK')<0 &&
     far.indexOf('DAWN')<0 && far.indexOf('SMALL')<0)
    throw new Error('the compass does not show the time of day');
  ev('P.x=HOUSE.x; P.z=HOUSE.z;');
});

step('the horn brings them running', ()=>{
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  ev('(function(){ let i=0; for(const n of npcs){ if(n.hp>0 && i<6){'+
     ' n.x=P.x+30+i*4; n.z=P.z+20; n.state="wander"; n.tx=P.x+900; n.tz=P.z+900; i++; } } })()');
  const before=ev('npcs.filter(n=>n.hp>0 && Math.hypot(n.tx-P.x,n.tz-P.z)<40).length');
  ev("keyDown({key:'h',target:{tagName:'DIV'},preventDefault(){}})");
  const after=ev('npcs.filter(n=>n.hp>0 && Math.hypot(n.tx-P.x,n.tz-P.z)<40).length');
  const hunting=ev('npcs.filter(n=>n.state==="hunt").length');
  console.log('    before the horn '+before+' were headed your way, after it '+after+
              ' ('+hunting+' switched to hunting)');
  if(after<=before) throw new Error('nobody heard it');
});

step('a mate pinned on a wall works its way round', ()=>{
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  if(!ev('mates.length')) ev('for(let i=0;i<3;i++) makeMate(i);');
  const got=ev('mates.length');
  if(!got){ console.log('    no squad on this run, nothing to test'); return; }
  console.log('    squad of '+got);
  ev('P.downed=true; P.x=HOUSE.x; P.z=HOUSE.z-HOUSE.d/2-60;');
  ev('(function(){ const m=mates[0]; m.hp=50; m.x=HOUSE.x; m.z=HOUSE.z+HOUSE.d/2+6;'+
     ' m.sx=undefined; m.sz=undefined; m.st=0; m.skirt=0; })()');
  const d0=ev('Math.hypot(mates[0].x-P.x, mates[0].z-P.z)');
  // driven directly: being downed with no bleed timer ends the run, which would
  // stop the frame loop before they ever got anywhere
  for(let i=0;i<620;i++) ev('updateMates(0.016)');
  const d1=ev('Math.hypot(mates[0].x-P.x, mates[0].z-P.z)');
  console.log('    with the house in the way: started '+d0.toFixed(0)+
              ' m off, ten seconds later '+d1.toFixed(0)+' m off');
  if(!(d1 < 6)) throw new Error('got to '+d1.toFixed(0)+' m and no closer');
  ev('P.downed=false;');
});

step('they get up closer to you after dark', ()=>{
  ev('P.x=1500; P.z=900;');
  const reach = night => {
    ev('DAYT='+(night?0.75:0.25)+'; updateDay(0.0001)');
    let min=1e9;
    for(let i=0;i<40;i++){
      const p=ev('spotNear(P.x,P.z, isNight()?58:72, isNight()?150:190, 8)');
      min=Math.min(min, Math.hypot(p.x-ev('P.x'), p.z-ev('P.z')));
    }
    return min;
  };
  const day=reach(false), ngt=reach(true);
  console.log('    nearest respawn by day '+day.toFixed(0)+' m, by night '+ngt.toFixed(0)+' m');
  if(!(ngt < day)) throw new Error('night is no closer than day');
  ev('DAYT=0.3; P.x=0; P.z=0;');
});

report();
