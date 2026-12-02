/* ============ the people out here ============ */
const npcs=[];
const SKINS=[0xe8bb92,0xdda878,0xc08b57,0x9c6b40,0x7a4f2e,0x5d3a22];
const TROUS=[0x3d444f,0x4a4238,0x2f3a44,0x52463a];
const KIND={
  // raiders want your stuff. drifters want to be left alone. traders want scrap.
  raider : {coats:[0x4a5340,0x5a4a38,0x3f4a3a,0x604436], hat:'none',   pack:0,   speed:3.4, hp:95},
  drifter: {coats:[0x5b6b52,0x6d6552,0x4f5a63,0x7a6a4e], hat:'none',   pack:.46, speed:4.8, hp:70},
  trader : {coats:[0x2f6b5a,0x3a5a7a],                    hat:'none',   pack:.62, speed:4.2, hp:120},
};
const priceOf=g=>Math.round(14 + g.cap*2.2 + (g.dmg>80?70:0));

// same gun, four very different problems
// melee:true means they have to reach you. range is how close that has to be.
const RTYPE = {
  grunt:   {label:'SHAMBLER', hp:95,  dmg:11, cd:1.1, range:2.3, sight:44, keep:0,
            speed:3.4, acc:.95, melee:true,  coat:0x4a5340, scale:1.00, w:54},
  runner:  {label:'SPRINTER', hp:58,  dmg:14, cd:.85, range:2.3, sight:58, keep:0,
            speed:8.4, acc:.95, melee:true,  coat:0x6a4438, scale:.94, w:26},
  marksman:{label:'SPITTER',  hp:52,  dmg:17, cd:2.4, range:34, sight:60, keep:18,
            speed:3.2, acc:.72, melee:false, coat:0x4a6b3a, scale:1.02, w:20},
  bruiser: {label:'BRUTE',    hp:280, dmg:24, cd:1.5, range:2.8, sight:46, keep:0,
            speed:4.4, acc:.95, melee:true,  coat:0x5e2f2f, scale:1.26, w:0},
};
const RSUM = Object.keys(RTYPE).reduce((a,k)=>a+RTYPE[k].w,0);
function rollRaider(){
  let r=R()*RSUM;
  for(const k in RTYPE){ r-=RTYPE[k].w; if(r<=0) return k; }
  return 'grunt';
}

const ZSKIN=[0x8fa07c,0x7d9070,0x94a084,0x6f8468,0xa3ab8c];
function dress(kind){
  const k=KIND[kind];
  if(kind==='raider') return {                 // grey-green, gone off
    detail:false, hair:HAIRS[(R()*HAIRS.length)|0],
    skin:M(ZSKIN[(R()*ZSKIN.length)|0],{roughness:.96}),
    coat:M(k.coats[(R()*k.coats.length)|0],{roughness:.95}),
    trou:M(TROUS[(R()*TROUS.length)|0],{roughness:.96}),
    boot:BOOT, kit:M(0x4a4436,{roughness:1}), hat:'none', pack:0
  };
  return {
    detail:false, hair:HAIRS[(R()*HAIRS.length)|0],
    skin:M(SKINS[(R()*SKINS.length)|0],{roughness:.92}),
    coat:M(k.coats[(R()*k.coats.length)|0],{roughness:.85}),
    trou:M(TROUS[(R()*TROUS.length)|0],{roughness:.92}),
    boot:BOOT, kit:M(kind==='trader'?0x9a7b46:0x5a4c38,{roughness:1}),
    hat:k.hat, pack:k.pack
  };
}

function addPerson(kind,elite){
  const rk = kind==='raider' ? (elite ? 'bruiser' : rollRaider()) : null;
  const rt = rk ? RTYPE[rk] : null;
  const outfit = dress(kind);
  if(rt) outfit.coat = M(rt.coat,{roughness:.85});
  const s=spot(6), rig=buildHuman(outfit);
  rig.root.position.set(s.x,0,s.z); scene.add(rig.root);
  const hitbox=new THREE.Mesh(new THREE.BoxGeometry(.9,1.9,.6),
    new THREE.MeshBasicMaterial({visible:false}));
  hitbox.position.y=1.0; rig.root.add(hitbox);

  const n={kind,x:s.x,z:s.z,
    hp:rt?rt.hp:KIND[kind].hp, max:rt?rt.hp:KIND[kind].hp,
    rk:rk, T:rt, elite:!!elite, flinch:0, strafe:0, sdir:1,
    yaw:rnd(0,TAU),
    state:kind==='trader'?'stand':'wander',t:0,cd:rnd(1,3),
    tx:s.x,tz:s.z,rig,g:rig.root,hitbox,walk:0,down:0,scared:0};

  // nothing carries a weapon any more
  if(rt){
    rig.root.scale.setScalar(rt.scale);
    // eyes that catch the light. it is the single thing that makes a shape read
    // as a thing that wants you rather than a person in a coat.
    const eyeCol = rk==='marksman' ? 0x9fd04a : rk==='bruiser' ? 0xff4a3a : 0xffb020;
    for(const sx of [-1,1]){
      const e=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),
        new THREE.MeshBasicMaterial({color:eyeCol}));
      e.position.set(sx*.072, .06, -.135);
      rig.head.add(e);
    }
    rig.neck.rotation.x = 0.22;                 // head pushed forward
    rig.torso.rotation.x = 0.16;                // hunched
    if(elite) rig.hatG.add(piece(new THREE.BoxGeometry(.42,.24,.42),
      M(0x8a1f2f,{emissive:0x8a1f2f,emissiveIntensity:.55,roughness:.4}),0,.46,0));
    if(rk==='runner')                                   // stripped down, no pack
      rig.packG.visible=false;
    if(rk==='marksman'){                                // a swollen, dripping sac
      rig.torso.add(piece(new THREE.SphereGeometry(.19,12,9),
        M(0x9fd04a,{emissive:0x7fc020,emissiveIntensity:1.15,roughness:.7}),0,.48,.24));
    }
  }

  if(kind==='trader'){
    n.stock=rollGun(); n.price=priceOf(n.stock);
    const stall=new THREE.Mesh(new THREE.BoxGeometry(2.3,.9,1.0),M(0x6b5637,{roughness:1}));
    stall.position.set(s.x,.45,s.z-1.4); stall.castShadow=stall.receiveShadow=true;
    scene.add(stall);
    const ring=new THREE.Mesh(new THREE.RingGeometry(1.7,2.05,28),
      new THREE.MeshBasicMaterial({color:0x4ff0e0,transparent:true,opacity:.45,side:THREE.DoubleSide}));
    ring.rotation.x=-Math.PI/2; ring.position.set(s.x,.05,s.z); scene.add(ring);
    n.ring=ring;
  }
  npcs.push(n);
}
for(let i=0;i<4;i++)  addPerson('raider');
for(let i=0;i<QUAL.drifters;i++) addPerson('drifter');
for(let i=0;i<QUAL.traders;i++)  addPerson('trader');
