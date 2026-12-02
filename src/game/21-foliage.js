/* ---- foliage & rock, purely visual. palms out on the sand. ---- */
const trunkM=new THREE.MeshStandardMaterial({color:0x4e3d2c,roughness:1});
const leafM =new THREE.MeshStandardMaterial({color:0x4a6b3c,roughness:1});
const palmM =new THREE.MeshStandardMaterial({color:0x5f7d3f,roughness:1});
const rockM =new THREE.MeshStandardMaterial({color:0x76705f,roughness:1,flatShading:true});
for(let i=0; i<(MAP==='island' ? QUAL.scenery : 0); i++){
  const x=rnd(-ISLE_R,ISLE_R), z=rnd(-ISLE_R,ISLE_R), rad=Math.hypot(x,z);
  if(rad>ISLE_R-6) continue;
  if(nearRiver(x,z,4)) continue;
  if(solids.some(s=>Math.abs(x-s.x)<s.hw+3&&Math.abs(z-s.z)<s.hd+3)) continue;
  const shore = rad>SHORE-18;
  if(shore){                                           // palms along the beach
    const h=rnd(6,10), g=new THREE.Group();
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(.17,.3,h,6),trunkM);
    tr.position.y=h/2; tr.rotation.z=rnd(-.16,.16); tr.castShadow=true; g.add(tr);
    for(let f=0;f<6;f++){
      const fr=new THREE.Mesh(new THREE.BoxGeometry(3.4,.1,.7),palmM);
      const a=(f/6)*TAU;
      fr.position.set(Math.cos(a)*1.5,h,Math.sin(a)*1.5);
      fr.rotation.y=-a; fr.rotation.z=-.32; fr.castShadow=true; g.add(fr);
    }
    g.position.set(x,0,z); g.rotation.y=rnd(0,TAU); scene.add(g);
  } else if(R()<.62){
    const h=rnd(3.5,8), g=new THREE.Group();
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,h,6),trunkM);
    tr.position.y=h/2; tr.castShadow=true; g.add(tr);
    const lf=new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(1.5,2.6),0),leafM);
    lf.position.y=h+.5; lf.scale.y=rnd(.7,1.15); lf.castShadow=true; g.add(lf);
    g.position.set(x,0,z); g.rotation.y=rnd(0,TAU); scene.add(g);
    if(R()<.3) HIDE.push({x:x+rnd(-2.6,2.6), z:z+rnd(-2.6,2.6)});
  } else {
    if(R()<.4) HIDE.push({x:x+rnd(-2.4,2.4), z:z+rnd(-2.4,2.4)});
    const r=rnd(.6,2.2);
    const m=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),rockM);
    m.position.set(x,r*.55,z); m.rotation.set(rnd(0,TAU),rnd(0,TAU),rnd(0,TAU));
    m.scale.y=rnd(.5,.9); m.castShadow=m.receiveShadow=true; scene.add(m);
  }
}

// There is no edge any more. The only places you cannot stand are water and
// whatever is solid, and the ground is generated around you as you go.
const onMainland=(x,z)=>Math.max(Math.abs(x),Math.abs(z))>=SQ+6;
function free(x,z,pad){
  if(M0.water && Math.hypot(x,z) > AREA-10 && !onMainland(x,z)) return false;
  if(nearRiver(x,z,pad+2)) return false;
  // a wall on the second floor is not in anybody's way down here
  return !solids.some(s=>(s.fl===undefined?0:s.fl)===0 &&
    Math.abs(x-s.x)<s.hw+pad && Math.abs(z-s.z)<s.hd+pad);
}
// Look near the middle of the map first, then wider. Searching an endless world
// uniformly would put your contracts a hundred kilometres away.
function spot(pad=4){
  for(let i=0;i<600;i++){
    const r = AREA*(0.1 + 0.9*Math.sqrt(R()));
    const a = R()*TAU;
    const x = Math.cos(a)*r, z = Math.sin(a)*r;
    if(free(x,z,pad)) return {x,z};
  }
  return {x:0,z:0};
}
// the same, but around wherever you happen to be standing
function spotNear(cx,cz,minR,maxR,pad=4){
  for(let i=0;i<400;i++){
    const a=R()*TAU, r=minR+(maxR-minR)*Math.sqrt(R());
    const x=cx+Math.cos(a)*r, z=cz+Math.sin(a)*r;
    if(free(x,z,pad)) return {x,z};
  }
  return {x:cx+minR, z:cz};
}
