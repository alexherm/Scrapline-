/* ---- camera: over the shoulder, never inside a wall ---- */
const camWant=new THREE.Vector3(), pivot=new THREE.Vector3();
let SHOWREEL=0;
function updateCam(dt){
  /* On the way in, the camera takes a slow lap of the house and the hangar with
     the game running behind the panel. It is the cheapest possible way to make
     the front of the game feel alive: the world is already being drawn. */
  const atDoor = NAV[NAV.length-1]==='login' || NAV[NAV.length-1]==='home';
  if(!started && atDoor){
    // the house only exists once you have dropped in, so before that it laps the
    // middle of the map, which on every map is worth looking at
    const hx = HOUSE ? HOUSE.x : 0, hz = HOUSE ? HOUSE.z : 0;
    SHOWREEL += dt*0.055;
    const r = 68 + Math.sin(SHOWREEL*0.7)*14;
    camera.position.set(hx + Math.cos(SHOWREEL)*r,
                        20 + Math.sin(SHOWREEL*1.3)*5,
                        hz + Math.sin(SHOWREEL)*r);
    camera.lookAt(hx, 9, hz);
    return;
  }
  // when you are flying, the camera has to climb with you or you watch your own
  // aircraft disappear into the sky from ground level
  if(CAR && CAR.inside && (CAR.def.fly || CAR.def.heli))
    pivot.set(CAR.x, CAR.y + 2.2, CAR.z);
  else pivot.set(P.x, (P.y||0) + (P.downed ? 0.55 : 1.90), P.z);
  const dir=new THREE.Vector3(
    -Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw)*Math.cos(pitch)).normalize();
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));

  let dist = (CAR && CAR.inside && (CAR.def.fly||CAR.def.heli))
    ? (CAR.def.jet ? 26 : 17) : 6.0;
  // pull in if a wall is between the shoulder and the lens
  const back=dir.clone().negate();
  ray.set(pivot,back); ray.far=dist+.6;
  const hit=ray.intersectObjects(colliderMeshes,false);
  if(hit.length) dist=Math.max(1.5, hit[0].distance-.55);

  camWant.copy(pivot).addScaledVector(dir,-dist).addScaledVector(right,.85);
  camWant.y += 0.55;
  if(P.shake>0.002 && !OPT('motion')){           // a kick in the frame itself
    camWant.x += rnd(-1,1)*P.shake*.16;
    camWant.y += rnd(-1,1)*P.shake*.16;
    camWant.z += rnd(-1,1)*P.shake*.16;
  }
  camWant.y=Math.max((P.y||0)+.7, camWant.y);
  camera.position.lerp(camWant, 1-Math.pow(0.0018,dt));
  camera.lookAt(pivot.clone().addScaledVector(dir,20).addScaledVector(right,.30));
}

function decorate(dt){
  WINDT += dt;
  const t=performance.now()/1000;
  for(const m of money){
    if(m.open) continue;
    m.ring.material.opacity = .38+Math.sin(t*2.2)*.20;
    m.beam.material.opacity = .06+Math.sin(t*1.5)*.035;
    m.beam.rotation.y += dt*.25;
  }
  for(const c of chests){                       // no beacons. the lock glints up close.
    const near = clamp((17 - Math.hypot(P.x-c.x,P.z-c.z))/8, 0, 1);
    if(c.open){ c.halo.visible=false; c.latchMat.emissiveIntensity=0; continue; }
    c.latchMat.emissiveIntensity = .10 + near*1.5;
    c.halo.visible = near>.04;
    if(c.halo.visible) c.halo.material.opacity = near*(.20+Math.sin(t*2.6)*.11);
  }
  for(const c of cells) if(!c.got){ c.core.rotation.y+=dt*1.3;
    c.core.position.y=1.1+Math.sin(t*2)*.14; }
  if(P.cells===3){ exitRing.rotation.z+=dt*.5;
    exitRing.material.opacity=.6+Math.sin(t*3)*.3; }

  for(let i=pool.length-1;i>=0;i--){const p=pool[i];
    p.t-=dt;
    if(p.kind==='spark'){ p.v.y-=17*dt; p.m.position.addScaledVector(p.v,dt);
      p.m.material.opacity=Math.max(0,p.t*2); p.m.material.transparent=true; }
    else p.m.material.opacity=Math.max(0,p.t*11);
    if(p.t<=0){ scene.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose();
      pool.splice(i,1); }
  }
  for(const w of WATER_MATS) w.uniforms.uTime.value = t;
  cloudTex.offset.x += dt*0.0035; cloudTex.offset.y += dt*0.0012;
  if(splashT>0){ splashT-=dt; }
  else if(inWater(P.x,P.z) && (Math.abs(P.vx||0)+Math.abs(P.vz||0))>=0){
    splashT=.16;
    sparks(new THREE.Vector3(P.x+rnd(-.5,.5),.25,P.z+rnd(-.5,.5)),0xbfe4ea,2);
  }
  updatePops(dt);
  updateTags();
  if(markT>0){ markT-=dt; document.getElementById('cross').classList.add('hit'); }
  else document.getElementById('cross').classList.remove('hit');
  const ha=document.getElementById('hurtarrow');
  if(hurtDirT>0 && hurtDir){
    hurtDirT-=dt;
    let a=Math.atan2(hurtDir.x-P.x, hurtDir.z-P.z) - yaw;
    a=(a*180/Math.PI+180);
    ha.style.opacity=Math.min(1,hurtDirT);
    ha.innerHTML='<div style="transform:rotate('+a+'deg) translateY(90px)"></div>';
  } else if(ha.innerHTML) { ha.style.opacity=0; ha.innerHTML=''; }
  drawMini();
  if(bannerT>0){
    bannerT-=dt;
    document.getElementById('banner').style.opacity = bannerT>0 ? 1 : 0;
  }
  muzzle.intensity=Math.max(0,muzzle.intensity-dt*38);
  if(hurtT>0){ hurtT-=dt; document.getElementById('hurt').style.opacity=Math.max(0,hurtT*2.4); }
  const lowEl=document.getElementById('lowhp');
  if(started && !over && P.hp>0 && P.hp < P.maxhp*0.35){
    const bad = 1 - (P.hp/(P.maxhp*0.35));
    const t2 = performance.now()/1000;
    lowEl.style.opacity = (0.22 + bad*0.45) * (0.72 + Math.sin(t2*(3.4+bad*3))*0.28);
    if(!P.beat || t2-P.beat > Math.max(.5, 1.05-bad*.45)){   // heartbeat, faster as it worsens
      P.beat=t2; sTone(64,42,.16,.16+bad*.10,'sine');
    }
  } else lowEl.style.opacity=0;
}
