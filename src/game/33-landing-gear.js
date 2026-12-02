/* ---- Landing gear. Without it an aeroplane sits with its belly in the tarmac
       and nothing visibly holds it up. The gear also says how high the machine
       should stand, which is `stand`: raise the model by that and the tyres sit
       exactly on the ground. ---- */
function addGear(g, o){
  const tyre =M(0x1b1e22,{roughness:.85});
  const metal=M(0x8f969e,{roughness:.4,metalness:.7});
  const root=new THREE.Group(); g.add(root);
  const hubs=[];
  const axleY=o.belly - o.leg;
  const put=(x,z,rad,legLen)=>{
    const hub=new THREE.Group();
    hub.position.set(x, o.belly - legLen, z);
    const w=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,.26,12), tyre);
    w.rotation.z=Math.PI/2; w.castShadow=true; hub.add(w);
    const h=new THREE.Mesh(new THREE.CylinderGeometry(rad*.42,rad*.42,.30,8), metal);
    h.rotation.z=Math.PI/2; hub.add(h);
    root.add(hub); hubs.push(hub);
    const strut=new THREE.Mesh(new THREE.BoxGeometry(.13,legLen,.13), metal);
    strut.position.set(x, o.belly - legLen/2, z);
    strut.castShadow=true; root.add(strut);
    // a diagonal brace, so it looks built rather than stuck on
    const br=new THREE.Mesh(new THREE.BoxGeometry(.09,legLen*.9,.09), metal);
    br.position.set(x*0.78, o.belly - legLen*.45, z + legLen*.28);
    br.rotation.x = -0.5; root.add(br);
    return hub;
  };
  for(const sx of [-1,1]) put(sx*o.track, o.mainZ, o.r, o.leg);
  const nose=put(0, o.noseZ, o.r*0.78, o.leg - o.r*0.22);
  return {root:root, hubs:hubs, nose:nose, stand: o.r - axleY};
}

function buildHeli(def){
  const g=new THREE.Group();
  const body=M(def.col,{roughness:.6,metalness:.3});
  const dark=M(0x1d2125,{roughness:.8});
  const glass=M(0x24323c,{roughness:.2,metalness:.5});
  const add=(geo,m,x,y,z,rx,ry,rz)=>{
    const mm=new THREE.Mesh(geo,m); mm.position.set(x,y,z);
    if(rx||ry||rz) mm.rotation.set(rx||0,ry||0,rz||0);
    mm.castShadow=true; g.add(mm); return mm;
  };
  add(new THREE.BoxGeometry(2.0,1.7,3.6), body, 0,1.5,-0.6);           // cabin
  add(new THREE.BoxGeometry(1.5,1.2,1.4), glass, 0,1.6,-2.4);          // nose glass
  add(new THREE.BoxGeometry(.7,.7,4.6), body, 0,1.9,2.4);              // tail boom
  add(new THREE.BoxGeometry(.14,1.3,.8), body, 0,2.6,4.5);             // tail fin
  const tail=add(new THREE.BoxGeometry(.1,1.6,.1), dark, .4,2.3,4.4);  // tail rotor
  const mast=add(new THREE.CylinderGeometry(.14,.14,.6,8), dark, 0,2.6,-0.6);
  const rotor=new THREE.Group(); rotor.position.set(0,2.95,-0.6); g.add(rotor);
  for(let i=0;i<4;i++){
    const b=new THREE.Mesh(new THREE.BoxGeometry(9.0,.07,.34), dark);
    b.rotation.y=(i/4)*Math.PI*2; rotor.add(b);
  }
  for(const sx of [-1,1]){                                             // skids
    add(new THREE.BoxGeometry(.12,.12,3.4), dark, sx*1.0,.25,-0.6);
    add(new THREE.BoxGeometry(.1,.55,.1), dark, sx*1.0,.5,-1.8);
    add(new THREE.BoxGeometry(.1,.55,.1), dark, sx*1.0,.5,.6);
  }
  for(const sx of [-1,1])                                              // bombs on pylons
    add(new THREE.BoxGeometry(.32,.32,1.0), dark, sx*1.3,.95,-0.4);
  // the skid rails bottom out a shade above the group's own origin
  return {g, wheels:[], body, prop:rotor, tail, stand:-0.19};
}

function buildJet(def){
  const g=new THREE.Group();
  const body=M(def.col,{roughness:.4,metalness:.6});
  const dark=M(0x20242a,{roughness:.7});
  const glass=M(0x1b2a36,{roughness:.12,metalness:.7});
  const add=(geo,m,x,y,z,rx,ry,rz)=>{
    const mm=new THREE.Mesh(geo,m); mm.position.set(x,y,z);
    if(rx||ry||rz) mm.rotation.set(rx||0,ry||0,rz||0);
    mm.castShadow=true; g.add(mm); return mm;
  };
  const L=def.l, W=def.w;
  add(new THREE.BoxGeometry(1.5,1.4,L), body, 0,0,0);                  // fuselage
  add(new THREE.BoxGeometry(1.0,.9,2.4), body, 0,.1,-L*.56);           // nose cone
  add(new THREE.BoxGeometry(1.2,.8,1.8), glass, 0,.75,-L*.26);         // canopy
  add(new THREE.BoxGeometry(W,.22,2.8), body, 0,-.1,.2);               // main wing
  add(new THREE.BoxGeometry(W*.42,.18,1.3), body, 0,0,L*.40);          // tailplane
  for(const sx of [-1,1])
    add(new THREE.BoxGeometry(.16,1.5,1.2), body, sx*.6,.9,L*.40);     // twin fins
  for(const sx of [-1,1]){                                             // engines
    add(new THREE.CylinderGeometry(.46,.46,2.6,10), dark, sx*.85,-.1,L*.34, Math.PI/2,0,0);
    const flame=new THREE.Mesh(new THREE.ConeGeometry(.34,1.1,8),
      M(0xff8a2a,{emissive:0xff6a10,emissiveIntensity:1.6}));
    flame.position.set(sx*.85,-.1,L*.52); flame.rotation.x=-Math.PI/2;
    g.add(flame);
  }
  for(const sx of [-1,1])                                              // hardpoints
    add(new THREE.BoxGeometry(.3,.3,1.3), dark, sx*W*.22,-.42,.3);
  const gear=addGear(g, {belly:-0.7, leg:0.84, r:0.32,
    track:Math.min(2.2, Math.max(1.0, W*0.16)),
    mainZ: 1.1, noseZ: -L*0.36});
  return {g, wheels:gear.hubs, gear:gear.hubs, gearRoot:gear.root,
          stand:gear.stand, body, prop:null};
}

function buildBike(def){
  const g=new THREE.Group();
  const body =M(def.col,{roughness:.45,metalness:.45});
  const dark =M(0x1b1e22,{roughness:.8});
  const metal=M(0x9aa3ad,{roughness:.3,metalness:.8});
  const seat =M(0x2a2420,{roughness:.95});
  const add=(geo,m,x,y,z,rx,ry,rz)=>{
    const mm=new THREE.Mesh(geo,m); mm.position.set(x,y,z);
    if(rx||ry||rz) mm.rotation.set(rx||0,ry||0,rz||0);
    mm.castShadow=true; g.add(mm); return mm;
  };
  const L=def.l, H=def.h, R=H*0.30;
  add(new THREE.BoxGeometry(.22,.26,L*.64), metal, 0, H*.52, 0);          // spine
  add(new THREE.BoxGeometry(.46,.40,.70),  body,  0, H*.62, -L*.10);      // tank
  add(new THREE.BoxGeometry(.40,.14,.74),  seat,  0, H*.52,  L*.16);      // seat
  add(new THREE.BoxGeometry(.52,.34,.40),  dark,  0, H*.34, -L*.02);      // engine
  add(new THREE.CylinderGeometry(.07,.07,L*.52,8), metal, .20, H*.26, L*.16,
      Math.PI/2,0,0);                                                     // pipe
  add(new THREE.BoxGeometry(.62,.07,.09),  metal, 0, H*.80, -L*.32);      // bars
  add(new THREE.BoxGeometry(.34,.30,.12),  body,  0, H*.78, -L*.40);      // screen
  add(new THREE.BoxGeometry(.16,.12,.10),
      M(0xffe6a8,{emissive:0xffc040,emissiveIntensity:1.2}), 0, H*.66, -L*.44);
  for(const sx of [-1,1])                                                 // forks
    add(new THREE.BoxGeometry(.07,H*.52,.07), metal, sx*.13, H*.50, -L*.40);
  const wheels=[];
  for(const sz of [-1,1]){
    const hub=new THREE.Group();
    hub.position.set(0, R, sz*L*.40);
    const w=new THREE.Mesh(new THREE.CylinderGeometry(R,R,.17,14), dark);
    w.rotation.z=Math.PI/2; w.castShadow=true; hub.add(w);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(R*.52,R*.52,.19,10), metal);
    rim.rotation.z=Math.PI/2; hub.add(rim);
    g.add(hub); wheels.push(hub);
  }
  // you, on the seat. hidden until you actually get on.
  const rider=new THREE.Group();
  rider.add(new THREE.Mesh(new THREE.BoxGeometry(.40,.52,.26), M(0x6d8a52,{roughness:.9})));
  const rh=new THREE.Mesh(new THREE.BoxGeometry(.26,.28,.26), M(0x2b2f34,{roughness:.5}));
  rh.position.y=.42; rider.add(rh);
  const ra=new THREE.Mesh(new THREE.BoxGeometry(.46,.09,.42), M(0xc9a17a,{roughness:.85}));
  ra.position.set(0,.14,-.26); rider.add(ra);
  rider.position.set(0, H*.78, L*.06);
  rider.visible=false;
  g.add(rider);
  return {g, wheels, body, driver:rider};
}

function buildTank(def){
  const g=new THREE.Group();
  const body =M(def.col,{roughness:.8,metalness:.25});
  const dark =M(0x191c20,{roughness:.9});
  const metal=M(0x6f767e,{roughness:.5,metalness:.6});
  const add=(geo,m,x,y,z,rx,ry,rz)=>{
    const mm=new THREE.Mesh(geo,m); mm.position.set(x,y,z);
    if(rx||ry||rz) mm.rotation.set(rx||0,ry||0,rz||0);
    mm.castShadow=true; g.add(mm); return mm;
  };
  const W=def.w, L=def.l, H=def.h;
  add(new THREE.BoxGeometry(W*.86,H*.34,L*.92), body, 0, H*.44, 0);        // hull
  add(new THREE.BoxGeometry(W*.80,H*.16,L*.30), body, 0, H*.26, -L*.40);   // glacis
  const turret=new THREE.Group(); turret.position.set(0, H*.64, -L*.04); g.add(turret);
  const tb=new THREE.Mesh(new THREE.BoxGeometry(W*.56,H*.28,L*.42), body);
  tb.castShadow=true; turret.add(tb);
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.14,.16,L*.62,10), metal);
  barrel.rotation.x=Math.PI/2; barrel.position.set(0, H*.02, -L*.44);
  barrel.castShadow=true; turret.add(barrel);
  const brake=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.34,10), dark);
  brake.rotation.x=Math.PI/2; brake.position.set(0, H*.02, -L*.72); turret.add(brake);
  const hatch=new THREE.Mesh(new THREE.CylinderGeometry(.30,.30,.12,10), dark);
  hatch.position.set(-W*.10, H*.16, L*.10); turret.add(hatch);
  const wheels=[];
  for(const sx of [-1,1]){
    add(new THREE.BoxGeometry(.26,H*.30,L*.96), dark, sx*W*.44, H*.20, 0);  // track
    add(new THREE.BoxGeometry(.34,H*.10,L*.98), dark, sx*W*.44, H*.36, 0);  // guard
    for(let i=0;i<5;i++){
      const hub=new THREE.Group();
      hub.position.set(sx*W*.44, H*.20, -L*.36 + i*(L*.72/4));
      const rw=new THREE.Mesh(new THREE.CylinderGeometry(H*.15,H*.15,.20,10), metal);
      rw.rotation.z=Math.PI/2; hub.add(rw);
      g.add(hub); wheels.push(hub);
    }
  }
  for(const sx of [-1,1])
    add(new THREE.BoxGeometry(.18,.14,.10),
      M(0xffe6a8,{emissive:0xffc040,emissiveIntensity:1.0}),
      sx*W*.28, H*.34, -L*.47);
  const driver=new THREE.Group();
  driver.add(new THREE.Mesh(new THREE.BoxGeometry(.42,.46,.28), M(0x6d8a52,{roughness:.9})));
  const dh=new THREE.Mesh(new THREE.BoxGeometry(.26,.30,.26), M(0x2b2f34,{roughness:.5}));
  dh.position.y=.38; driver.add(dh);
  driver.position.set(-W*.10, H*.78, L*.10);
  driver.visible=false; g.add(driver);
  return {g, wheels, body, turret, driver};
}

function buildPlane(def){
  const g=new THREE.Group();
  const body=M(def.col,{roughness:.6,metalness:.2});
  const dark=M(0x2b2f34,{roughness:.8});
  const trim=M(0xb4562f,{roughness:.6});
  const add=(geo,mat,x,y,z,rx,ry,rz)=>{
    const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z);
    if(rx||ry||rz) m.rotation.set(rx||0,ry||0,rz||0);
    m.castShadow=true; g.add(m); return m;
  };
  add(new THREE.BoxGeometry(1.1,1.2,def.l), body, 0,0,0);              // fuselage
  add(new THREE.BoxGeometry(def.w,.22,1.7), body, 0,.35,-.3);          // wing
  add(new THREE.BoxGeometry(def.w*.34,.18,.8), body, 0,.1,def.l*.42);  // tailplane
  add(new THREE.BoxGeometry(.16,1.1,.8), body, 0,.75,def.l*.42);       // fin
  add(new THREE.BoxGeometry(.95,.7,1.3), M(0x2a3a44,{roughness:.25,metalness:.4}),
      0,.62,-def.l*.12);                                                // canopy
  const prop=add(new THREE.BoxGeometry(2.6,.16,.1), dark, 0,0,-def.l*.52);
  add(new THREE.CylinderGeometry(.34,.34,.5,10), trim, 0,0,-def.l*.47, Math.PI/2,0,0);
  for(const sx of [-1,1])                                               // bombs on the rails
    add(new THREE.BoxGeometry(.3,.3,.9), dark, sx*1.5,-.35,.1);
  const gear=addGear(g, {belly:-0.6, leg:0.78, r:0.30,
    track:Math.min(2.4, Math.max(1.0, def.w*0.20)),
    mainZ: 0.55, noseZ: -def.l*0.33});
  return {g, wheels:gear.hubs, gear:gear.hubs, gearRoot:gear.root,
          stand:gear.stand, body, prop};
}
function buildCar(def){
  const g=new THREE.Group();
  const body=paintMat(def.col, false);
  const dark=M(0x23262a,{roughness:.8});
  const glass=M(0x2a3a44,{roughness:.25,metalness:.4});
  const add=(geo,mat,x,y,z)=>{
    const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z);
    m.castShadow=true; g.add(m); return m;
  };
  const W=def.w, L=def.l, H=def.h;
  add(new THREE.BoxGeometry(W,H*.55,L), body, 0, H*.45, 0);              // hull
  add(new THREE.BoxGeometry(W*.86,H*.5,L*.42), glass, 0, H*.92, -L*.06); // cab
  add(new THREE.BoxGeometry(W*1.02,H*.16,L*.30), dark, 0, H*.30, L*.42); // bumper
  add(new THREE.BoxGeometry(W*1.02,H*.16,L*.24), dark, 0, H*.30,-L*.42);
  const wheels=[];
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const wh=new THREE.Mesh(new THREE.CylinderGeometry(H*.36,H*.36,.30,12), dark);
    wh.rotation.z=Math.PI/2;
    wh.position.set(sx*W*.52, H*.34, sz*L*.33);
    wh.castShadow=true; g.add(wh); wheels.push(wh);
  }
  for(const sx of [-1,1]){                                                // lights
    const lp=new THREE.Mesh(new THREE.BoxGeometry(.24,.14,.1),
      new THREE.MeshBasicMaterial({color:0xffe6a8}));
    lp.position.set(sx*W*.32, H*.52, L*.51); g.add(lp);
  }
  // you, in the seat. hidden until you actually get in.
  const driver=new THREE.Group();
  driver.add(new THREE.Mesh(new THREE.BoxGeometry(.42,.46,.28), M(0x6d8a52,{roughness:.9})));
  const dh=new THREE.Mesh(new THREE.BoxGeometry(.26,.30,.26), M(0xc9a17a,{roughness:.85}));
  dh.position.y=.38; driver.add(dh);
  const dhands=new THREE.Mesh(new THREE.BoxGeometry(.40,.08,.10), M(0xc9a17a,{roughness:.85}));
  dhands.position.set(0,.10,-.20); driver.add(dhands);
  driver.position.set(0, H*.86, -L*.06);
  driver.visible=false;
  g.add(driver);
  return {g, wheels, body, driver};
}
function spawnOne(def, slot, pos){
  // every vehicle parks in its own marked spot on the airfield
  const wide = Math.max(def.w, def.l);
  const air  = !!(def.fly || def.heli);
  const gap  = air ? 22 : 7;
  let sx = pos ? pos.x : HOUSE ? HOUSE.x - 18 + slot*gap : P.x + 6 + slot*gap;
  let sz = pos ? pos.z : HOUSE ? HOUSE.z + HOUSE.d/2 + (air ? 16 : 7) : P.z + 2;
  let tries=0;
  const clear = air ? wide/2+7 : wide/2+1;
  // free() only knows about buildings, so keep clear of the ones already parked
  const roomy = (x,z) => {
    if(!free(x,z,clear)) return false;
    for(const o of FLEET){
      const need = (Math.max(o.def.w,o.def.l) + wide)/2 + 4;
      if(Math.hypot(x-o.x, z-o.z) < need) return false;
    }
    return true;
  };
  // A marked spot in the hangar is a marked spot: the grid is already laid out so
  // nothing overlaps, and hunting for somewhere "roomier" only scatters the fleet
  // back out across the island.
  if(!pos) while(!roomy(sx,sz) && tries++<300){
    const a=R()*TAU, r=(air?18:9)+tries*.4;
    const bx = HOUSE ? HOUSE.x : P.x, bz = HOUSE ? HOUSE.z : P.z;
    sx=bx+Math.cos(a)*r; sz=bz+Math.sin(a)*r;
  }
  const rig = def.heli  ? buildHeli(def)
            : def.jet   ? buildJet(def)
            : def.fly   ? buildPlane(def)
            : def.bike  ? buildBike(def)
            : def.tank  ? buildTank(def)
            : def.super ? buildSuper(def)
            : buildCar(def);
  rig.g.position.set(sx,0,sz);
  scene.add(rig.g);
  // anything with wings needs somewhere to roll, so point it down the longest run
  let yaw0 = rnd(0,TAU);
  if(def.fly && !def.heli){
    let bestRun=-1;
    for(let k=0;k<20;k++){
      const a=(k/20)*TAU;
      let run=0;
      for(let d2=8; d2<=110; d2+=6){
        if(!free(sx-Math.sin(a)*d2, sz-Math.cos(a)*d2, 6)) break;
        run=d2;
      }
      if(run>bestRun){ bestRun=run; yaw0=a; }
    }
  }
  const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.30,.30,9,8),
    new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.16,
      depthWrite:false}));
  beacon.position.set(0,5.5,0);
  rig.g.add(beacon);
  rig.beacon=beacon;
  return {def, rig, g:rig.g, x:sx, z:sz, y:0, yaw:yaw0, v:0,
          pitch:0, roll:0, air:false, flying:0, bombs:def.bombs||0, gun:0,
          hp:def.hp, max:def.hp, wrecked:false, inside:false, spin:0};
}
