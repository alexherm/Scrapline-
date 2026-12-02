/* ============ chests ============ */
const chestWood = new THREE.MeshStandardMaterial({map:makeTex(g=>{
  g.fillStyle='#6b4a2a'; g.fillRect(0,0,128,128);
  for(let k=0;k<6;k++){ g.fillStyle=`hsl(${ri(20,34)},${ri(28,46)}%,${ri(18,32)}%)`;
    g.fillRect(0,k*21+1,128,19); }
  for(let k=0;k<200;k++){ g.fillStyle=`rgba(28,16,6,${rnd(.05,.22)})`;
    g.fillRect(rnd(0,128),rnd(0,128),rnd(4,28),1); }
},128,1),roughness:.86});
const chestIron = new THREE.MeshStandardMaterial({color:0x2e2b27,roughness:.5,metalness:.6});

function buildChest(col){
  const grp=new THREE.Group();
  const BW=1.05, BD=.72, BH=.52;

  const body=new THREE.Mesh(new THREE.BoxGeometry(BW,BH,BD),chestWood);
  body.position.y=BH/2; body.castShadow=body.receiveShadow=true; grp.add(body);
  const inner=new THREE.Mesh(new THREE.BoxGeometry(BW-.16,.09,BD-.16),
    new THREE.MeshStandardMaterial({color:0x120d08,roughness:1}));
  inner.position.y=BH-.035; grp.add(inner);              // darkness once it is open

  for(const bx of [-BW*.33,0,BW*.33]){                   // iron banding
    const b=new THREE.Mesh(new THREE.BoxGeometry(.08,BH+.02,BD+.03),chestIron);
    b.position.set(bx,BH/2,0); b.castShadow=true; grp.add(b);
  }
  for(const sx of [-1,1]) for(const sz of [-1,1]){       // corner posts
    const p=new THREE.Mesh(new THREE.BoxGeometry(.08,BH,.08),chestIron);
    p.position.set(sx*(BW/2-.03),BH/2,sz*(BD/2-.03)); grp.add(p);
  }

  const lid=new THREE.Group();                           // hinged at the back edge
  lid.position.set(0,BH,BD/2);
  const steps=[[BW+.06,.13,BD+.06,.065],[BW-.06,.12,BD-.20,.185],[BW-.28,.11,BD-.44,.295]];
  for(const st of steps){
    const m=new THREE.Mesh(new THREE.BoxGeometry(st[0],st[1],st[2]),chestWood);
    m.position.set(0,st[3],-BD/2); m.castShadow=true; lid.add(m);
  }
  for(const bx of [-BW*.33,0,BW*.33]){
    const b=new THREE.Mesh(new THREE.BoxGeometry(.08,.40,BD+.09),chestIron);
    b.position.set(bx,.17,-BD/2); lid.add(b);
  }
  grp.add(lid);

  const latchMat=new THREE.MeshStandardMaterial({color:col,emissive:col,
    emissiveIntensity:.12,roughness:.4,metalness:.5});
  const latch=new THREE.Mesh(new THREE.BoxGeometry(.22,.28,.08),latchMat);
  latch.position.set(0,BH-.05,-BD/2-.02); grp.add(latch);   // only the lock is coloured

  const halo=new THREE.Mesh(new THREE.RingGeometry(.72,.92,24),
    new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,
      side:THREE.DoubleSide,depthWrite:false}));
  halo.rotation.x=-Math.PI/2; halo.position.y=.04; halo.visible=false; grp.add(halo);

  return {grp,lid,latchMat,halo};
}

// somewhere you would have to look: inside a house, a ruin corner, under scrub
function chestSpot(){
  for(let t=0;t<50 && HIDE.length;t++){
    const h=HIDE[(R()*HIDE.length)|0];
    if(Math.hypot(h.x,h.z)>AREA-8) continue;
    if(nearRiver(h.x,h.z,4)) continue;
    if(solids.some(s=>Math.abs(h.x-s.x)<s.hw+.9 && Math.abs(h.z-s.z)<s.hd+.9)) continue;
    return h;
  }
  return spot(5);
}

const chests=[];
for(let i=0;i<28;i++){
  const sp = R()<.74 ? chestSpot() : spot(6);
  const gun = rollGun();
  const c = buildChest(RARITY[gun.rar].col);
  c.grp.position.set(sp.x,0,sp.z);
  c.grp.rotation.y = rnd(0,TAU);
  scene.add(c.grp);
  chests.push({x:sp.x,z:sp.z,gun:gun,open:false,
    grp:c.grp,lid:c.lid,latchMat:c.latchMat,halo:c.halo});
}
