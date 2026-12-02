/* ============ money chests ============ */
// deliberately the opposite of a gun chest: out in the open, visible from range,
// and noisy to crack. you see the prize and the risk at the same time.
const MTIER=[
  {name:'CACHE',       col:0xb98a4a, min:38,  max:62,  n:3, w:.92,h:.50,d:.62, loud:55},
  {name:'STRONGBOX',   col:0xd9a441, min:68,  max:102, n:2, w:1.04,h:.62,d:.72, loud:80},
  {name:'VAULT CRATE', col:0xffd23f, min:120, max:170, n:1, w:1.22,h:.80,d:.88, loud:120},
];
const boxSteel=new THREE.MeshStandardMaterial({color:0x474a50,roughness:.45,metalness:.75});

function buildStrongbox(t){
  const grp=new THREE.Group();
  const brass=new THREE.MeshStandardMaterial({color:t.col,emissive:t.col,
    emissiveIntensity:.35,roughness:.35,metalness:.85});

  const body=new THREE.Mesh(new THREE.BoxGeometry(t.w,t.h,t.d),boxSteel);
  body.position.y=t.h/2; body.castShadow=body.receiveShadow=true; grp.add(body);

  for(const y of [t.h*.28,t.h*.72]){                       // brass banding
    const b=new THREE.Mesh(new THREE.BoxGeometry(t.w+.035,.07,t.d+.035),brass);
    b.position.y=y; grp.add(b);
  }
  for(let k=-2;k<=2;k++){                                  // rivets
    const r=new THREE.Mesh(new THREE.SphereGeometry(.035,6,4),brass);
    r.position.set(k*t.w*.18,t.h*.5,-t.d/2-.012); grp.add(r);
  }

  const lid=new THREE.Group(); lid.position.set(0,t.h,t.d/2);
  const l=new THREE.Mesh(new THREE.BoxGeometry(t.w+.05,.12,t.d+.05),boxSteel);
  l.position.set(0,.06,-t.d/2); l.castShadow=true; lid.add(l);
  const lb=new THREE.Mesh(new THREE.BoxGeometry(t.w+.07,.05,t.d*.42),brass);
  lb.position.set(0,.13,-t.d/2); lid.add(lb);
  grp.add(lid);

  const lock=new THREE.Mesh(new THREE.BoxGeometry(.19,.23,.09),brass);
  lock.position.set(0,t.h-.02,-t.d/2-.05); grp.add(lock);
  const shackle=new THREE.Mesh(new THREE.TorusGeometry(.075,.022,6,12,Math.PI),brass);
  shackle.position.set(0,t.h+.10,-t.d/2-.05); grp.add(shackle);

  const ring=new THREE.Mesh(new THREE.RingGeometry(1.15,1.42,28),
    new THREE.MeshBasicMaterial({color:t.col,transparent:true,opacity:.5,
      side:THREE.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2; ring.position.y=.05; grp.add(ring);

  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.55,1.0,16,10,1,true),
    new THREE.MeshBasicMaterial({color:t.col,transparent:true,opacity:.085,
      side:THREE.DoubleSide,depthWrite:false}));
  beam.position.y=8; grp.add(beam);

  return {grp,lid,ring,beam};
}

// exposed ground: nothing to hide behind, and a long way from where you start
function openGround(){
  for(let t=0;t<400;t++){
    const s=spot(13);
    if(Math.hypot(s.x-P.x,s.z-P.z)<70) continue;
    if(solids.some(x=>Math.abs(s.x-x.x)<x.hw+12 && Math.abs(s.z-x.z)<x.hd+12)) continue;
    return s;
  }
  return spot(10);
}

const money=[];
for(const t of MTIER) for(let i=0;i<t.n;i++){
  const s=openGround(), b=buildStrongbox(t);
  b.grp.position.set(s.x,0,s.z); b.grp.rotation.y=rnd(0,TAU); scene.add(b.grp);
  money.push({x:s.x,z:s.z,t:t,open:false,lid:b.lid,ring:b.ring,beam:b.beam});
}
