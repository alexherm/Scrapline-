/* ---- scrap left on the ground where something fell ---- */
const DROPS=[];
function dropScrap(x,z,amount,score){
  const g=new THREE.Group();
  const core=new THREE.Mesh(new THREE.OctahedronGeometry(.26,0),
    M(0xffd23f,{emissive:0xffa815,emissiveIntensity:1.5,roughness:.35,metalness:.4}));
  g.add(core);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),
    new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.14,
      depthWrite:false}));
  g.add(halo);
  g.position.set(x,.7,z);
  scene.add(g);
  DROPS.push({g,core,x,z,amount,score,t:0,life:70});
}
function updateDrops(dt){
  for(let i=DROPS.length-1;i>=0;i--){
    const d=DROPS[i];
    d.t+=dt; d.life-=dt;
    d.g.position.y = .7 + Math.sin(d.t*2.4)*.13;
    d.core.rotation.y += dt*1.9;
    d.core.rotation.x += dt*1.1;
    const dist=Math.hypot(P.x-d.x, P.z-d.z);
    if(dist < 2.4){                            // walk over it
      gainScrap(d.amount);
      addScore(d.score);
      popDamage(new THREE.Vector3(d.x,1.6,d.z), '+'+d.amount, '#ffd23f');
      sfx.pick();
      scene.remove(d.g); DROPS.splice(i,1); continue;
    }
    if(d.life<=0){ scene.remove(d.g); DROPS.splice(i,1); continue; }
    if(d.life<8) d.g.visible = (Math.floor(d.life*6)%2)===0;   // blinks out
  }
}
function dropBomb(){
  if(!CAR || !CAR.air || CAR.bombs<=0 || CAR.bombDelay>0) return;
  CAR.bombs--; CAR.bombDelay=.45;
  const b={x:CAR.x, y:CAR.y-1, z:CAR.z,
    vx:-Math.sin(CAR.yaw)*CAR.v, vz:-Math.cos(CAR.yaw)*CAR.v, vy:-2};
  b.g=new THREE.Mesh(new THREE.SphereGeometry(.34,8,6), M(0x2b2f34,{roughness:.6}));
  b.g.position.set(b.x,b.y,b.z); scene.add(b.g);
  BOMBS.push(b);
  sfx.thud(CAR.x,CAR.z);
}
function boom(x,z){
  sparks(new THREE.Vector3(x,1.2,z),0xffb020,30);
  sfx.down(x,z);
  P.shake=Math.min(.6,(P.shake||0)+Math.max(0,.5-Math.hypot(x-P.x,z-P.z)/80));
  let got=0;
  for(const n of npcs){
    if(n.kind!=='raider'||n.hp<=0) continue;
    const d=Math.hypot(n.x-x,n.z-z);
    if(d>11) continue;
    damagePerson(n, Math.round(210*(1-d/11)), new THREE.Vector3(n.x,1.1,n.z));
    got++;
  }
  if(got) popDamage(new THREE.Vector3(x,3,z), got+' CAUGHT', '#ffb020');
}
function updateBombs(dt){
  for(let i=BOMBS.length-1;i>=0;i--){
    const b=BOMBS[i];
    b.vy -= 19.6*dt;
    b.x+=b.vx*dt; b.y+=b.vy*dt; b.z+=b.vz*dt;
    b.g.position.set(b.x,b.y,b.z);
    if(b.y<=0.3){
      boom(b.x,b.z);
      scene.remove(b.g); BOMBS.splice(i,1);
    }
  }
}
function spawnFighter(){
  const g=new THREE.Group();
  const body=M(0x4a3f52,{roughness:.6,metalness:.3});
  const mk=(geo,x,y,z)=>{ const m=new THREE.Mesh(geo,body); m.position.set(x,y,z); g.add(m); return m; };
  mk(new THREE.BoxGeometry(1.0,1.0,6.2),0,0,0);
  mk(new THREE.BoxGeometry(7.6,.2,1.4),0,.25,-.2);
  mk(new THREE.BoxGeometry(2.4,.16,.7),0,.05,2.6);
  mk(new THREE.BoxGeometry(.14,.95,.7),0,.65,2.6);
  const a=R()*TAU, r=260;
  const f={g, x:P.x+Math.cos(a)*r, y:rnd(60,140), z:P.z+Math.sin(a)*r,
           yaw:a+Math.PI, hp:90, cd:rnd(1.5,3.5), v:30};
  g.position.set(f.x,f.y,f.z); scene.add(g);
  FIGHTERS.push(f);
  feed('something else is up here with you','var(--warn)');
}
function updateFighters(dt){
  if(CAR && CAR.air && !CAR.landing && CAR.flying>10 &&
     FIGHTERS.length < Math.min(3, 1+((LV.level/4)|0))
     && R()<dt*0.12) spawnFighter();
  for(let i=FIGHTERS.length-1;i>=0;i--){
    const f=FIGHTERS[i];
    if(f.hp<=0){
      sparks(new THREE.Vector3(f.x,f.y,f.z),0xffb020,24);
      scene.remove(f.g); FIGHTERS.splice(i,1);
      addScore(450); gainScrap(40);
      feed('you knocked one down  +40 scrap','#6fd08c');
      sfx.down(f.x,f.z);
      continue;
    }
    // if you land, they lose interest and drift off
    const chasing = CAR && CAR.air && CAR.inside;
    const tx = chasing ? CAR.x : f.x - Math.sin(f.yaw)*80;
    const ty = chasing ? CAR.y : f.y;
    const tz = chasing ? CAR.z : f.z - Math.cos(f.yaw)*80;
    const want=Math.atan2(-(tx-f.x), -(tz-f.z));
    let wa=want-f.yaw; while(wa>Math.PI)wa-=TAU; while(wa<-Math.PI)wa+=TAU;
    f.yaw += clamp(wa,-1,1)*0.7*dt;
    f.y += clamp(ty-f.y,-1,1)*14*dt;
    f.x -= Math.sin(f.yaw)*f.v*dt;
    f.z -= Math.cos(f.yaw)*f.v*dt;
    f.g.position.set(f.x,f.y,f.z);
    f.g.rotation.set(0,f.yaw,clamp(wa,-1,1)*.6);
    if(!chasing){ if(Math.hypot(f.x-P.x,f.z-P.z)>700){ scene.remove(f.g); FIGHTERS.splice(i,1);} continue; }
    const d=Math.hypot(f.x-CAR.x,f.y-CAR.y,f.z-CAR.z);
    f.cd-=dt;
    if(d<200 && Math.abs(wa)<0.35 && f.cd<=0){
      f.cd=rnd(1.4,2.6);
      tracer(new THREE.Vector3(f.x,f.y,f.z),
             new THREE.Vector3(CAR.x+rnd(-6,6),CAR.y+rnd(-4,4),CAR.z+rnd(-6,6)),0xff5f6d);
      sfx.enemyShot(f.x,f.z);
      if(R()<0.45){ hurtCar(16); P.shake=Math.min(.7,(P.shake||0)+.14); showHurtFrom(f.x,f.z); }
    }
  }
}
function planeGun(){
  if(!CAR || !CAR.air || CAR.gun>0) return;
  CAR.gun=0.11;
  const o=new THREE.Vector3(CAR.x,CAR.y,CAR.z);
  const dir=new THREE.Vector3(-Math.sin(CAR.yaw),Math.sin(CAR.pitch),-Math.cos(CAR.yaw));
  const end=o.clone().addScaledVector(dir,300);
  tracer(o,end,0xffd23f);
  sfx.shot(30);
  let best=null, bd=1e9;
  for(const f of FIGHTERS){
    const dx=f.x-CAR.x, dy=f.y-CAR.y, dz=f.z-CAR.z;
    const along=dx*dir.x+dy*dir.y+dz*dir.z;
    if(along<0||along>300) continue;
    const off=Math.hypot(dx-dir.x*along, dy-dir.y*along, dz-dir.z*along);
    if(off<14 && along<bd){ bd=along; best=f; }
  }
  if(best){
    best.hp-=30;
    sparks(new THREE.Vector3(best.x,best.y,best.z),0xffd23f,8);
    popDamage(new THREE.Vector3(best.x,best.y,best.z),'30','#ffd23f');
  }
}

function updateCar(dt){
  pickNearest();
  for(const c of FLEET) updateOne(c, dt);
}
function updateOne(c, dt){
  if(!c) return;
  const def=c.def;
  // Somebody is in the seat when you are in it. The models always had a driver
  // built in and nothing ever switched it on, which only showed once your own
  // body stopped being drawn over the top of it.
  if(c.rig.driver) c.rig.driver.visible = !!c.inside;
  if(c.rig.beacon) c.rig.beacon.visible = !c.inside && !c.wrecked;
  if(c.wrecked){ c.g.position.set(c.x,0,c.z); return; }

  if(c.inside && def.heli){
    let thr=0, str=0, lift=0;
    if(K.w) thr+=1; if(K.s) thr-=1;
    if(K.a) str+=1; if(K.d) str-=1;
    if(K.q) lift+=1; if(K.z) lift-=1;      // Z, not E: E is the way out
    if(T.move){
      const sx2=T.move.x-T.move.ox, sy2=T.move.y-T.move.oy;
      const L2=Math.hypot(sx2,sy2);
      if(L2>10){ str += -sx2/L2; thr += -sy2/L2; }
    }
    if(PAD.on && PAD.move){ str += -PAD.move.x; thr += -PAD.move.y; lift += PAD.lift; }
    str=clamp(str,-1,1); thr=clamp(thr,-1,1); lift=clamp(lift,-1,1);

    if(c.landing){
      if(thr||str||lift){ c.landing=false; c.landT=0; c.lineup=0; c.flare=0;
                          feed('you have it','#ffd23f'); }
      else {
        thr=0; str=0; lift=-0.9; c.landT=(c.landT||0)+dt;
        // if your own strip is within reach, go and sit on it rather than in a ditch
        const ap=stripApproach();
        if(ap && c.landT < 150){
          const pad=airPt(RW_ALONG(), 0);              // the middle of the strip
          const d=Math.hypot(pad.x-c.x, pad.z-c.z);
          /* Over the strip, not near its middle. Measuring the distance to the
             centre meant a helicopter sitting over one end of a 240 m runway was
             "40 m away" and hovered there at height, for ever. */
          /* It flies to the middle of its own strip, slowing as it gets there, and
             only sinks once it is sitting over the pad. Flown at cruising speed it
             crossed the strip, dipped, slid off the far side, climbed back to
             circuit height and came round again, for ever. */
          /* Once it is over its own strip it commits and comes down, and nothing
             sends it round again. Without that it crossed the pad, slid off the
             far side, turned, came back, and crept down a metre a lap. */
          /* And it only gets a fixed while to go and find the strip. Drifting in
             from beyond its own reach it used to hold circuit height and hover
             there for good, because holding height is what a helicopter does when
             nothing tells it otherwise. */
          if(!c.flare && (d < 24 || onStrip(c.x, c.z, 6) || c.landT > 40)) c.flare=1;
          if(c.flare){
            thr  = c.v > 0.8 ? -1 : (c.v < -0.8 ? 1 : 0);      // stop over the pad
            lift = -0.9;                                       // and down, regardless
          }else if(d < 1600){
            const want=Math.atan2(-(pad.x-c.x), -(pad.z-c.z));
            let da=want-c.yaw; while(da>Math.PI)da-=TAU; while(da<-Math.PI)da+=TAU;
            c.yaw += clamp(da, -def.turn*2.0*dt, def.turn*2.0*dt);
            // the closer it gets, the slower it goes, so it arrives nearly stopped
            const cruise = d > 140 ? def.top*0.60 : Math.max(5, d*0.22);
            thr  = Math.abs(da) < 0.7 ? (c.v < cruise ? 1 : (c.v > cruise+2 ? -1 : 0))
                                      : (c.v > 3 ? -1 : 0);
            lift = c.y < 26 ? 0.9 : 0;                 // clear the hangar on the way
            if(!c.lineup){ c.lineup=1; feed('bringing it to the strip','#8fd0ff'); }
          }
        }
      }
    }else{ c.landT=0; c.lineup=0; }
    // it can stop in mid air, which is the whole point of a helicopter
    c.y = clamp(c.y + lift*def.climb*dt, 0, SKY_HI);
    /* Coming down on its own it drops at a decent rate until it is nearly there.
       A little machine with a 12 m/s rotor took half a minute to come down from
       the ceiling, which is a long time to watch nothing happen. */
    if(c.landing && c.flare && c.y > 7){
      const want=24, have=def.climb*0.9;
      if(want>have) c.y = Math.max(7, c.y - (want-have)*dt);
    }
    // on the way down it goes all the way to the deck. it used to stop the instant
    // it dipped under the airborne line, which left it hovering a metre up forever.
    if(c.landing && c.y < 1.6) c.y = Math.max(0, c.y - def.climb*dt);
    // and a helicopter sitting still a hand's width off the deck is on the deck
    if(c.y < 1.25 && Math.abs(c.v) < 2 && lift <= 0) c.y = 0;
    const wasAir=c.air;
    c.air = c.y > 1.2;
    c.flying = c.air ? (c.flying||0)+dt : 0;
    if(wasAir && !c.air){
      const strip=onStrip(c.x, c.z, 14);
      feed(strip ? 'down on the strip' : 'down safe', strip ? '#6fd08c' : '#ffd23f');
    }
    if(c.landing && c.y <= 0.05){ c.landing=false; c.landT=0; c.flare=0; c.v=0; }

    c.v += thr*def.accel*dt;
    c.v -= c.v*1.5*dt;
    c.v = clamp(c.v, -def.top*0.5, def.top);
    c.yaw += str*def.turn*dt;                  // yaws on the spot, at any speed
    c.roll  += (str*0.35 - c.roll)*Math.min(1,dt*3);
    c.pitch += ((c.v/def.top)*-0.22 - c.pitch)*Math.min(1,dt*3);

    if(c.air){
      c.x -= Math.sin(c.yaw)*c.v*dt;
      c.z -= Math.cos(c.yaw)*c.v*dt;
      const lim=HALF-400;
      c.x=clamp(c.x,-lim,lim); c.z=clamp(c.z,-lim,lim);
      // same for a helicopter, which can sit still and must be able to come down
      if(!c.landing && Math.abs(c.v) > 3) for(const sd of solids){
        if(sd.h < c.y - 1) continue;
        if(Math.abs(c.x-sd.x)<sd.hw+3 && Math.abs(c.z-sd.z)<sd.hd+3){
          c.y = Math.min(SKY_HI, sd.h + 6);
          if(c.pitch < 0) c.pitch = 0;
          break;
        }
      }
    } else {
      slide(c, c.x-Math.sin(c.yaw)*c.v*dt, c.z-Math.cos(c.yaw)*c.v*dt, def.w*.4);
    }

    c.bombDelay=Math.max(0,(c.bombDelay||0)-dt);
    c.gun=Math.max(0,(c.gun||0)-dt);
    if(firing) planeGun();
    if(K.f) dropBomb();

    P.x=c.x; P.z=c.z;
    c.g.position.set(c.x, c.y + (c.rig.stand||0), c.z);
    c.g.rotation.set(c.pitch*.5, c.yaw, -c.roll);
    c.spin += dt*34;
    if(c.rig.prop) c.rig.prop.rotation.y = c.spin;
    if(c.rig.tail) c.rig.tail.rotation.x = c.spin*1.6;
    gearUpDown(c, dt);
    return;
  }

  if(c.inside && def.fly){
    let thr=0, str=0, pit=0;
    if(K.w) thr+=1; if(K.s) thr-=1;
    if(K.a) str+=1; if(K.d) str-=1;
    if(K.q) pit+=1; if(K.z) pit-=1;        // Z, not E: E is the way out
    if(T.move){                                  // thumbs fly, engine looks after itself
      const sx2=T.move.x-T.move.ox, sy2=T.move.y-T.move.oy;
      const L2=Math.hypot(sx2,sy2);
      if(L2>10){ str += -sx2/L2; pit += -sy2/L2; }
      thr = 1;
    }
    if(PAD.on && PAD.move){
      str += -PAD.move.x;
      pit += -PAD.move.y + PAD.lift;   // Y and X climb and dive, same as the stick
      thr += 1;
    }
    str=clamp(str,-1,1); pit=clamp(pit,-1,1);

    if(c.landing){
      // hands off: the guidance below flies it. any input and you have it back.
      if(thr||str||pit){ c.landing=false; c.landT=0; c.lineup=0;
                         feed('you have it','#ffd23f'); }
      else {
        str=0; pit=0; c.landT=(c.landT||0)+dt;
        // power stays on. with the throttle shut it sank to a walking pace and
        // wandered off sideways instead of flying the approach.
        thr = c.v < def.top*0.50 ? 1 : 0;
      }
    } else { c.lineup=0; c.landT=0; }
    c.v += (thr>0 ? def.accel : (thr<0 ? -def.accel : -def.accel*.35))*dt;
    c.v -= c.v*0.35*dt;
    c.v = clamp(c.v, 0, def.top);
    if(c.landing) c.v = Math.min(c.v, def.top*0.42);   // slow enough to put down

    if(!c.air){
      // just landed: brakes on for a moment, so it rolls out instead of bouncing
      c.rollout = Math.max(0, (c.rollout||0) - dt);
      if(c.rollout > 0){
        c.v -= c.v*2.0*dt;
        if(c.v < 0.5) c.v = 0;
      }
      // roll along the ground until there is enough air over the wings
      if(c.rollout <= 0 && c.v > def.top*(def.jet?0.30:0.48)){
        // actually leave the ground, and climb away, or the landing check fires
        // on the very next frame and you crash on the runway
        c.air=true; c.flying=0; c.y=SKY_LO+1.5; c.pitch=0.55;
        feed('wheels up','#ffd23f');
      }
      c.y=0;
      c.yaw += str*1.4*dt*(c.v/def.top);
      slide(c, c.x - Math.sin(c.yaw)*c.v*dt, c.z - Math.cos(c.yaw)*c.v*dt, def.w*.3);
    } else {
      c.flying += dt;
      // it banks into the turn, and the bank is what turns it
      c.roll  += (str*0.75 - c.roll)*Math.min(1,dt*3);
      c.yaw   += c.roll*def.turn*dt*(c.v/def.top);
      c.pitch += (pit*0.45 - c.pitch)*Math.min(1,dt*2.6);
      c.y     += c.pitch*def.climb*dt + (c.v < def.top*0.45 ? -2.2*dt : 0);
      if(c.y > SKY_HI){ c.y=SKY_HI; c.pitch=Math.min(c.pitch,0); }

      c.x -= Math.sin(c.yaw)*c.v*dt;
      c.z -= Math.cos(c.yaw)*c.v*dt;
      // the ground does not end any more, so neither does the sky. the only fence
      // is the edge of the ground itself, which is eleven kilometres out.
      const lim=HALF-400;
      if(Math.abs(c.x)>lim || Math.abs(c.z)>lim){
        c.x=clamp(c.x,-lim,lim); c.z=clamp(c.z,-lim,lim);
        c.yaw += Math.PI*0.6;
        feed('turning back over the map','var(--dim)');
      }
      // you get a moment to climb out. after that, a tower will end you.
      // Ride up over a building rather than fly into it, but only when you are
      // actually going somewhere: shoving a descending aeroplane back up over the
      // hangar meant it could never come down beside its own shed.
      if(c.flying > 1.2 && !c.landing && c.v > def.top*0.25)
        for(const sd of solids){
          if(sd.h < c.y - 1) continue;
          if(Math.abs(c.x-sd.x)<sd.hw+3 && Math.abs(c.z-sd.z)<sd.hd+3){
            c.y = Math.min(SKY_HI, sd.h + 6);
            if(c.pitch < 0) c.pitch = 0;
            break;
          }
        }
      const touchdown=()=>{
        c.air=false; c.y=0; c.roll=0; c.pitch=0;
        c.rollout=3.4;                                 // brakes on, and no bouncing
        const strip=onStrip(c.x, c.z, 16);
        feed(strip ? 'wheels down on the strip' : 'wheels down, rough field',
             strip ? '#6fd08c' : '#ffd23f');
        try{ sfx.thud(c.x,c.z); }catch(e){}
        c.landing=false; c.lineup=0; c.landT=0;        // and you keep the aeroplane
      };
      if(c.landing && c.flying > 1.2){
        /* Flies a real circuit in runway coordinates. `across` is how far off the
           centreline it is, `down` is how far along the strip. Holding the runway
           heading from wherever you happened to be just flew it parallel to the
           strip and out over the hills, so it joins the extended centreline first
           and only then lines up and sinks onto the numbers. */
        const ap = stripApproach();
        let tgtY, far=true;
        // eleven kilometres at a cruise is about six minutes, so give it ten
        if(ap && (c.landT||0) < 180){
          const dx=c.x-HOUSE.x, dz=c.z-HOUSE.z;
          const across = (dx*RUNWAY.fx + dz*RUNWAY.fz) - RW_ALONG();
          const down   = (dx*RUNWAY.sx + dz*RUNWAY.sz);
          const thr0   = -RUNWAY.len/2 + 26;           // the numbers
          const lined  = Math.abs(across) < 42 && down < thr0 + 12;
          let aim;
          if(lined){
            // on final: hold the heading, trim out whatever offset is left
            aim = ap.yaw + clamp(-across*0.012, -0.5, 0.5);
            /* Height to be at: it has to reach nought, or the thing flies down
               the strip a metre up, runs off the far end, climbs away and goes
               round again, for ever. */
            const togo = thr0 - down;
            tgtY = Math.max(0, (togo - 6)*0.075);
            far = false;
          }else{
            // join the centreline 320 m before the numbers, at circuit height
            const fix = airPt(RW_ALONG(), thr0 - 320);
            aim = Math.atan2(-(fix.x-c.x), -(fix.z-c.z));
            tgtY = 58;
          }
          let da=aim-c.yaw; while(da>Math.PI)da-=TAU; while(da<-Math.PI)da+=TAU;
          c.yaw  += clamp(da, -def.turn*2.2*dt, def.turn*2.2*dt);
          c.roll += (clamp(da,-1,1)*0.5 - c.roll)*Math.min(1,dt*3);
          if(!c.lineup){ c.lineup=1; feed('lining up on the strip','#8fd0ff'); }
        } else {
          // no strip to aim at, or it has had long enough: put it in a field
          tgtY = Math.max(0, c.y - 8);
          c.roll += (0 - c.roll)*Math.min(1,dt*3);
          far = false;
        }
        const rate = 9.0;                              // metres a second, either way
        c.y += clamp(tgtY - c.y, -rate*dt, rate*dt);
        c.pitch += (clamp((tgtY-c.y)*0.05, -0.2, 0.22) - c.pitch)*Math.min(1,dt*3);
        if(c.y <= 0.35) touchdown();
      }
      else if(c.flying > 1.2 && c.y <= SKY_LO){
        // flown by hand: it sinks, the nose comes up, the wheels touch
        c.y -= 3.4*dt;
        c.pitch += (0.12 - c.pitch)*Math.min(1,dt*3);  // flare
        c.roll  += (0     - c.roll )*Math.min(1,dt*4); // wings level
        if(c.y <= 0.35) touchdown();
      } else if(c.y < SKY_LO) c.y = SKY_LO;
    }

    c.bombDelay=Math.max(0,(c.bombDelay||0)-dt);
    c.gun=Math.max(0,(c.gun||0)-dt);
    if(firing) planeGun();
    if(K.f) dropBomb();

    P.x=c.x; P.z=c.z;
    c.g.position.set(c.x, c.y + (c.rig.stand||0), c.z);
    c.g.rotation.set(c.pitch*.7, c.yaw, -c.roll*1.1);
    c.spin += dt*26;
    if(c.rig.prop) c.rig.prop.rotation.z = c.spin;
    gearUpDown(c, dt);
    // the wheels keep turning while they are still on the tarmac
    if(!c.air && c.rig.gear)
      for(const w of c.rig.gear) w.rotation.x -= c.v*dt*2.4;
    return;
  }

  if(c.inside){
    // throttle and steering, from whatever you are holding
    let thr=0, str=0;
    if(K.w) thr+=1; if(K.s) thr-=1;
    if(K.a) str+=1; if(K.d) str-=1;
    if(T.move){
      const sx2=T.move.x-T.move.ox, sy2=T.move.y-T.move.oy;
      const L2=Math.hypot(sx2,sy2);
      if(L2>10){ thr += -sy2/L2; str += -sx2/L2; }
    }
    if(PAD.on && PAD.move){ thr += -PAD.move.y; str += -PAD.move.x; }
    thr=clamp(thr,-1,1); str=clamp(str,-1,1);

    const top = def.top * (K.shift?1.15:1);
    c.v += thr*def.accel*dt;
    c.v -= c.v*(thr?0.35:1.6)*dt;                  // drag, and engine braking
    c.v = clamp(c.v, -top*.4, top);
    // you cannot turn a car that is not moving
    c.yaw += str*def.turn*dt*(Math.abs(c.v)/top)*(c.v<0?-1:1);

    const ox=c.x, oz=c.z;
    const nx=c.x - Math.sin(c.yaw)*c.v*dt;
    const nz=c.z - Math.cos(c.yaw)*c.v*dt;
    const wanted = Math.hypot(nx-ox, nz-oz);
    slide(c, nx, nz, Math.max(def.w,def.l)*.36);
    const got = Math.hypot(c.x-ox, c.z-oz);
    // moved a lot less than we asked for, so we hit something
    if(wanted>0.02 && got < wanted*0.45 && Math.abs(c.v)>6){
      const bump=Math.abs(c.v);
      hurtVeh(c, bump*1.6);
      P.shake=Math.min(.8,(P.shake||0)+bump*.02);
      sfx.thud(c.x,c.z);
      c.v*=-0.18;
    }

    // run them down
    for(const n of npcs){
      if(n.kind!=='raider' || n.hp<=0) continue;
      if(Math.hypot(n.x-c.x,n.z-c.z) > Math.max(def.w,def.l)*.55+.7) continue;
      const hit=Math.abs(c.v);
      if(hit<4) continue;
      damagePerson(n, hit*4.5*def.mass, new THREE.Vector3(n.x,1.1,n.z));
      popDamage(new THREE.Vector3(n.x,1.6,n.z), String(Math.round(hit*4.5*def.mass)), '#ffd23f');
      sparks(new THREE.Vector3(n.x,1.1,n.z),0x8fa07c,7);
      sfx.hit(n.x,n.z);
      hurtVeh(c, 6*def.mass);                       // they take a toll on the panels
      c.v*=0.90;
    }
    P.x=c.x; P.z=c.z;                            // you go where it goes
  } else {
    c.v -= c.v*3*dt;
    if(Math.abs(c.v)<.05) c.v=0;
    if(c.v) slide(c, c.x-Math.sin(c.yaw)*c.v*dt, c.z-Math.cos(c.yaw)*c.v*dt, 1.4);
  }

  if(c.rig.beacon) c.rig.beacon.visible = !c.inside && !c.wrecked;
  c.g.position.set(c.x, c.rig.stand||0, c.z);
  c.g.rotation.y=c.yaw;
  c.spin += c.v*dt*2.6;
  for(const w of c.rig.wheels) w.rotation.x = c.spin;
}

// Up once it is flying, down for the approach. It is one of those details you
// never notice until it is missing.
function gearUpDown(c, dt){
  const gr=c.rig.gearRoot;
  if(!gr) return;
  // a few seconds off the ground and clear of it is enough: a slow aeroplane on a
  // short hop never got near the old fourteen metre mark and flew round gear down
  const wantUp = c.air && !c.landing && (c.flying||0) > 3 && c.y > 6;
  gr.__up = (gr.__up||0) + ((wantUp?1:0) - (gr.__up||0))*Math.min(1, dt*2.2);
  gr.position.y = gr.__up * ((c.rig.stand||1.6) * 0.92);
  gr.visible = gr.__up < 0.9;
}

/* ============ combat feedback ============ */
const POPS=[];
