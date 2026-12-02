/* ============ tracers + sparks ============ */
const pool=[];
const muzzle=new THREE.PointLight(0xffc070,0,9); scene.add(muzzle);
const CASES=[];
function ejectCase(){
  if(TIER==='phone') return;
  heldGun.getWorldPosition(_o);
  const m=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.11),
    M(0xc9a86a,{roughness:.35,metalness:.7}));
  m.position.copy(_o);
  scene.add(m);
  CASES.push({m, x:_o.x, y:_o.y, z:_o.z,
    vx:Math.cos(yaw)*rnd(1.4,2.6)+rnd(-.4,.4), vy:rnd(1.8,3.0),
    vz:-Math.sin(yaw)*rnd(1.4,2.6)+rnd(-.4,.4),
    spin:rnd(6,14), t:0});
  if(CASES.length>48){ const old=CASES.shift(); scene.remove(old.m); }
}
function updateCases(dt){
  for(let i=CASES.length-1;i>=0;i--){
    const c=CASES[i];
    c.t+=dt;
    if(c.y>0.04){
      c.vy-=19.6*dt;
      c.x+=c.vx*dt; c.y+=c.vy*dt; c.z+=c.vz*dt;
      c.m.rotation.x+=c.spin*dt; c.m.rotation.z+=c.spin*0.6*dt;
      if(c.y<=0.04){ c.y=0.04; }                 // landed, and stays there
    }
    c.m.position.set(c.x,c.y,c.z);
    if(c.t>22){ scene.remove(c.m); CASES.splice(i,1); }
  }
}
function tracer(a,b,col){
  const geo=new THREE.BufferGeometry().setFromPoints([a,b]);
  const m=new THREE.Line(geo,new THREE.LineBasicMaterial({color:col,transparent:true,opacity:.95}));
  scene.add(m); pool.push({m,t:.09,kind:'line'});
}
const sparkGeo=new THREE.SphereGeometry(.09,5,4);
function sparks(pos,col,n){
  for(let i=0;i<n;i++){
    const m=new THREE.Mesh(sparkGeo,new THREE.MeshBasicMaterial({color:col}));
    m.position.copy(pos); scene.add(m);
    pool.push({m,t:rnd(.25,.55),kind:'spark',
      v:new THREE.Vector3(rnd(-5,5),rnd(1,7),rnd(-5,5))});
  }
}
