/* ============ cells + exit ============ */
const cells=[];
for(let i=0;i<3;i++){
  const s=spot(6);
  const g=new THREE.Group();
  const core=new THREE.Mesh(new THREE.BoxGeometry(.6,1.3,.6),
    new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0xffd23f,emissiveIntensity:1.1}));
  core.position.y=1.1; g.add(core);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,42,14,1,true),
    new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.10,
      side:THREE.DoubleSide,depthWrite:false}));
  beam.position.y=21; g.add(beam);
  g.position.set(s.x,0,s.z); scene.add(g);
  cells.push({x:s.x,z:s.z,got:false,g,core});
}
const EX=spot(8);
const exitRing=new THREE.Mesh(new THREE.RingGeometry(3.0,3.9,44),
  new THREE.MeshBasicMaterial({color:0x6a6250,transparent:true,opacity:.6,side:THREE.DoubleSide}));
exitRing.rotation.x=-Math.PI/2; exitRing.position.set(EX.x,.06,EX.z); scene.add(exitRing);
