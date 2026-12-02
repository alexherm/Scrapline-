/* ---- motes of dust in the air. cheap, and it stops the space feeling empty ---- */
let MOTES=null;
function makeMotes(){
  if(TIER==='phone') return;
  const N = TIER==='tablet' ? 240 : 420;
  const g=new THREE.BufferGeometry();
  const pos=new Float32Array(N*3);
  for(let i=0;i<N;i++){
    pos[i*3]   = rnd(-46,46);
    pos[i*3+1] = rnd(0.4,17);
    pos[i*3+2] = rnd(-46,46);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos,3));
  const m=new THREE.PointsMaterial({
    color: MAP==='depot' ? 0xb0a48c : 0xffe2b0,
    size: 0.11, transparent:true, opacity:0.5,
    depthWrite:false, sizeAttenuation:true });
  MOTES=new THREE.Points(g,m);
  MOTES.frustumCulled=false;
  scene.add(MOTES);
}