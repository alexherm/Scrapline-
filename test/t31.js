const {ev,frames,step,report}=require('./harness.js');
console.log('\nGRAPHICS PASS');

step('there is a reflection probe, and it tracks the sun round', ()=>{
  ev('gfxSet(2)');
  ev('refreshEnv(true)');
  console.log('    probe built: '+ev('!!scene.environment')+
              ', working: '+ev('ENV.ok')+', made at t='+ev('ENV.at').toFixed(2));
  if(!ev('ENV.ok')) throw new Error('the probe never built');
  if(!ev('scene.environment')) throw new Error('the scene has nothing to reflect');
  const n0=ev('ENV.pmrem.__n');
  ev('DAYT=0.30; refreshEnv(false)');      // barely moved, should not rebuild
  const n1=ev('ENV.pmrem.__n');
  ev('DAYT=0.52; refreshEnv(false)');      // a quarter day on, should rebuild
  const n2=ev('ENV.pmrem.__n');
  console.log('    rebuilds: none for a small step ('+(n1-n0)+'), one for a big one ('+
              (n2-n1)+')');
  if(n1!==n0) throw new Error('rebuilding every frame would cost a fortune');
  if(n2<=n1) throw new Error('it never refreshes as the day moves');
});

step('the probe is off on the plain setting', ()=>{
  ev('gfxSet(0)');
  const n0=ev('ENV.pmrem.__n');
  ev('DAYT=0.1; refreshEnv(false); DAYT=0.4; refreshEnv(false);');
  console.log('    PLAIN: '+(ev('ENV.pmrem.__n')-n0)+' rebuilds across half a day');
  if(ev('ENV.pmrem.__n')!==n0) throw new Error('still building probes on PLAIN');
  ev('gfxSet(2)');
});

step('paint and glass have something to reflect with', ()=>{
  const sup=ev("buildSuper(vehById('aquila'))");
  const car=ev("buildCar(vehById('runner'))");
  console.log('    supercar: clearcoat '+sup.body.clearcoat+', roughness '+
              sup.body.roughness+', env '+sup.body.envMapIntensity);
  console.log('    car:      clearcoat '+car.body.clearcoat+', roughness '+
              car.body.roughness);
  if(!sup.body.isPhysical) throw new Error('supercar paint is not physical');
  if(!(sup.body.clearcoat > car.body.clearcoat))
    throw new Error('a supercar should be glossier than a runabout');
  ev('gfxSet(0)');
  const plain=ev("buildSuper(vehById('aquila'))");
  console.log('    on PLAIN the same car falls back to a simple material: '+
              !plain.body.isPhysical);
  if(plain.body.isPhysical) throw new Error('PLAIN should not use physical paint');
  ev('gfxSet(2)');
});

step('surfaces have relief, and only on the full setting', ()=>{
  ev('gfxSet(2)');
  const nm=ev('makeNormal(drawBrick,64,2,2)');
  console.log('    a normal map off the brick texture: '+(nm?'built':'nothing'));
  if(!nm) throw new Error('no normal map');
  const m=ev('addDetail(new THREE.MeshStandardMaterial({}), drawConcrete, 64, 2, 1.3)');
  if(!m.normalMap) throw new Error('addDetail did nothing on FULL');
  ev('gfxSet(1)');
  const m2=ev('addDetail(new THREE.MeshStandardMaterial({}), drawConcrete, 64, 2, 1.3)');
  console.log('    on NORMAL the relief is skipped: '+!m2.normalMap);
  if(m2.normalMap) throw new Error('NORMAL should skip the relief');
  ev('gfxSet(2)');
});

step('the walls and the ground actually got it', ()=>{
  const walls=ev('WALL_MATS.filter(m=>!!m.normalMap).length');
  console.log('    '+walls+' of '+ev('WALL_MATS.length')+' wall materials have relief');
  if(walls!==ev('WALL_MATS.length')) throw new Error('only '+walls+' walls');
  ev('over=false; started=false;'); ev('begin("solo")');
  const gm=ev('island && island.material ? !!island.material.normalMap : false');
  console.log('    the ground has relief: '+gm);
});

step('the shadow map is spread over a quarter of the ground it was', ()=>{
  console.log('    frustum '+ev('S')+' m across, map '+ev('SHADOW_PX')+' px, '+
              'normal bias '+ev('sun.shadow.normalBias'));
  if(ev('S') > 70) throw new Error('frustum still '+ev('S')+' m');
  if(!(ev('sun.shadow.normalBias') > 0)) throw new Error('no normal bias, so it will crawl');
});

step('the sky has a sun, a glow and stars after dark', ()=>{
  const f=ev('SKYMAT.fragmentShader');
  for(const want of ['sunDir','pow(d, 320.0)','night']){
    if(f.indexOf(want)<0) throw new Error('sky shader missing '+want);
  }
  ev('DAYT=0.25; updateDay(0.0001)');
  const day=ev('SKYMAT.uniforms.night.value');
  ev('DAYT=0.75; updateDay(0.0001)');
  const ngt=ev('SKYMAT.uniforms.night.value');
  console.log('    stars at noon '+day.toFixed(2)+', at midnight '+ngt.toFixed(2));
  if(!(ngt > 0.5)) throw new Error('no stars at night');
  if(day > 0.05) throw new Error('stars in broad daylight');
  const d=ev('SKYMAT.uniforms.sunDir.value');
  console.log('    the sun in the sky points '+d.x.toFixed(2)+','+d.y.toFixed(2)+
              ','+d.z.toFixed(2));
});

step('the water catches the light', ()=>{
  const f=ev('oceanMat.fragmentShader');
  for(const want of ['fres','spec','uSun','uLit']){
    if(f.indexOf(want)<0) throw new Error('water shader missing '+want);
  }
  ev('DAYT=0.25; updateDay(0.0001)');
  const lit=ev('oceanMat.uniforms.uLit.value');
  ev('DAYT=0.75; updateDay(0.0001)');
  const dark=ev('oceanMat.uniforms.uLit.value');
  console.log('    water lit by day '+lit.toFixed(2)+', by night '+dark.toFixed(2));
  if(!(lit > dark*2)) throw new Error('the water does not darken at night');
  ev('DAYT=0.30; updateDay(0.0001)');
});

step('the setting sticks, and the options screen shows it', ()=>{
  for(const n of [0,1,2]){
    ev('gfxSet('+n+')');
    if(ev('GFXN()')!==n) throw new Error('could not set '+n);
    if(ev("window.localStorage.getItem('scraplineGfx')")!==String(n))
      throw new Error('not written to disk');
  }
  ev('gfxSet(2)');
  ev("screen('access')");
  const h=ev("document.getElementById('vwrap').innerHTML");
  console.log('    the ACCESS screen offers '+ev("GFX_NAMES.join(' / ')")+
              ', currently '+ev('GFX_NAMES[GFXN()]'));
  if(h.indexOf('GRAPHICS')<0) throw new Error('no graphics row');
  if(h.indexOf('data-gfx')<0) throw new Error('nothing to press');
});

step('and a full run still plays at every setting', ()=>{
  for(const n of [0,1,2]){
    ev('gfxSet('+n+')');
    ev('over=false; started=false; mates.length=0;');
    ev('begin("solo")'); ev('started=true; over=false;');
    ev('for(const k in K) K[k]=false; K.w=true;');
    frames(240);
    ev('K.w=false');
    const nm=ev('GFX_NAMES['+n+']');
    if(ev('over')) throw new Error('the run ended on '+nm);
    console.log('    '+nm.padEnd(7)+': four seconds of walking, '+
                ev('solids.length')+' solids, '+ev('npcs.length')+' walkers, still going');
  }
  ev('gfxSet(2)');
});

report();
