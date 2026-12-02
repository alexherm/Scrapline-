/* ============ vehicles ============ */
let CAR = null;        // the one you are in, or the nearest one to you
const FLEET = [];      // everything you own, all of it on the map at once
/* Paint, now that there is a sky to pick up. Clearcoat is a thin glossy layer over
   the colour, which is what makes a real car look wet rather than matt. */
function paintMat(col, gloss){
  if(GFXN() >= 1 && THREE.MeshPhysicalMaterial){
    const m=new THREE.MeshPhysicalMaterial({
      color:col, roughness: gloss ? 0.26 : 0.45, metalness: 0.42,
      clearcoat: gloss ? 1.0 : 0.6, clearcoatRoughness: gloss ? 0.06 : 0.22,
      envMapIntensity: 1.15 });
    return m;
  }
  return M(col,{roughness: gloss?0.3:0.5, metalness:0.4});
}

function buildSuper(def){
  const g=new THREE.Group();
  const body=paintMat(def.col, true);
  const dark=M(0x1b1e22,{roughness:.7});
  const glass=GFXN()>=1 && THREE.MeshPhysicalMaterial
    ? new THREE.MeshPhysicalMaterial({color:0x1e2a33, roughness:.08, metalness:.1,
        clearcoat:1, clearcoatRoughness:.04, envMapIntensity:1.6,
        transparent:true, opacity:.74})
    : M(0x1e2a33,{roughness:.15,metalness:.6});
  const add=(geo,m,x,y,z,rx,ry,rz)=>{
    const mm=new THREE.Mesh(geo,m); mm.position.set(x,y,z);
    if(rx||ry||rz) mm.rotation.set(rx||0,ry||0,rz||0);
    mm.castShadow=true; g.add(mm); return mm;
  };
  const W=def.w, L=def.l, H=def.h;
  add(new THREE.BoxGeometry(W,H*.42,L*.96), body, 0, H*.34, 0);        // low slab
  add(new THREE.BoxGeometry(W*.80,H*.30,L*.34), body, 0, H*.62,-L*.18);// raised deck
  add(new THREE.BoxGeometry(W*.74,H*.34,L*.30), glass, 0, H*.74, L*.02);
  add(new THREE.BoxGeometry(W*.52,H*.16,L*.20), body, 0, H*.18, L*.50);// nose
  add(new THREE.BoxGeometry(W*1.0,.08,.44), dark, 0, H*.92,-L*.46);    // rear wing
  for(const sx of [-1,1])
    add(new THREE.BoxGeometry(.1,H*.34,.42), dark, sx*W*.42, H*.74,-L*.46);
  for(const sx of [-1,1])                                              // side intakes
    add(new THREE.BoxGeometry(.14,H*.22,L*.22), dark, sx*W*.52, H*.34,-L*.08);
  const wheels=[];
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const wh=new THREE.Mesh(new THREE.CylinderGeometry(H*.40,H*.40,.34,14), dark);
    wh.rotation.z=Math.PI/2;
    wh.position.set(sx*W*.50, H*.36, sz*L*.33);
    wh.castShadow=true; g.add(wh); wheels.push(wh);
  }
  for(const sx of [-1,1]){
    const lp=new THREE.Mesh(new THREE.BoxGeometry(.3,.09,.08),
      new THREE.MeshBasicMaterial({color:0xfff2cc}));
    lp.position.set(sx*W*.28, H*.40, L*.56); g.add(lp);
  }
  for(const sx of [-1,1]){
    const tl=new THREE.Mesh(new THREE.BoxGeometry(.34,.08,.07),
      new THREE.MeshBasicMaterial({color:0xff3a2a}));
    tl.position.set(sx*W*.28, H*.52,-L*.50); g.add(tl);
  }
  return {g, wheels, body};
}
