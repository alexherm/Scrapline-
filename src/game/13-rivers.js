/* ============ rivers ============ */
const RIVERS=[], BRIDGES=[], WATER_MATS=[];

// Chaikin corner cutting: turns a handful of points into a smooth meander
function chaikin(pts,iters){
  for(let k=0;k<iters;k++){
    const out=[pts[0]];
    for(let i=0;i<pts.length-1;i++){
      const a=pts[i], b=pts[i+1];
      out.push({x:a.x*.75+b.x*.25, z:a.z*.75+b.z*.25});
      out.push({x:a.x*.25+b.x*.75, z:a.z*.25+b.z*.75});
    }
    out.push(pts[pts.length-1]);
    pts=out;
  }
  return pts;
}
function ribbon(path,halfW,y,vscale){
  const pos=[],uv=[],idx=[];
  for(let i=0;i<path.length;i++){
    const p=path[i];
    const a=path[Math.max(0,i-1)], b=path[Math.min(path.length-1,i+1)];
    let tx=b.x-a.x, tz=b.z-a.z; const L=Math.hypot(tx,tz)||1; tx/=L; tz/=L;
    const nx=-tz, nz=tx;
    const w=halfW*(.86+.22*Math.sin(i*.23)+.1*Math.sin(i*.71));
    pos.push(p.x+nx*w, y, p.z+nz*w, p.x-nx*w, y, p.z-nz*w);
    uv.push(0, i*vscale, 1, i*vscale);
  }
  for(let i=0;i<path.length-1;i++){
    const a=i*2; idx.push(a,a+1,a+2, a+1,a+3,a+2);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

const WATER_VS=`
varying vec2 vUv; varying vec3 vPos;
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position,1.0);
  vPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const WATER_FS=`
uniform float uTime; uniform vec3 uShallow, uDeep, uFog;
uniform float uNear, uFar;
varying vec2 vUv; varying vec3 vPos;
void main(){
  float w1 = sin(vPos.x*0.55 + uTime*1.3);
  float w2 = sin(vPos.z*0.75 - uTime*0.9);
  float w3 = sin((vPos.x+vPos.z)*0.31 + uTime*1.9);
  float ripple = (w1+w2+w3)/3.0;

  float mid = 1.0 - abs(vUv.x*2.0 - 1.0);          // 0 at the banks, 1 mid stream
  vec3 col = mix(uShallow, uDeep, smoothstep(0.0,0.72,mid));
  col += ripple*0.05;

  float foam = smoothstep(0.24,0.0,mid) * (0.5 + 0.5*ripple);
  col = mix(col, vec3(0.93,0.96,0.95), foam*0.6);

  float f = smoothstep(uNear, uFar, length(vPos - cameraPosition));
  col = mix(col, uFog, f);
  gl_FragColor = vec4(col, mix(0.74,0.9,mid));
}`;

const bankMat=new THREE.MeshStandardMaterial({map:makeTex(g=>{
  g.fillStyle='#6d5c3f'; g.fillRect(0,0,256,256);
  for(let i=0;i<1600;i++){
    g.fillStyle=`hsla(${ri(24,44)},${ri(14,32)}%,${ri(22,44)}%,${rnd(.08,.3)})`;
    g.beginPath(); g.arc(rnd(0,256),rnd(0,256),rnd(2,10),0,TAU); g.fill();
  }
},256,7),roughness:1});

function addRiver(pts,halfW){
  const path=chaikin(pts,4);
  const r={path,halfW};

  const bank=new THREE.Mesh(ribbon(path,halfW+3.4,0.03,.06),bankMat);
  bank.receiveShadow=true; scene.add(bank);

  const wm=new THREE.ShaderMaterial({
    transparent:true, side:THREE.DoubleSide, depthWrite:false,
    vertexShader:WATER_VS, fragmentShader:WATER_FS,
    uniforms:{
      uTime:{value:0},
      uShallow:{value:new THREE.Color(0x63a8b4)},
      uDeep:{value:new THREE.Color(0x1e4a60)},
      uFog:{value:new THREE.Color(M0.horizon)},
      uNear:{value:M0.fogNear}, uFar:{value:M0.fogFar}
    }
  });
  WATER_MATS.push(wm);
  const water=new THREE.Mesh(ribbon(path,halfW,0.12,.06),wm);
  scene.add(water);

  RIVERS.push(r);
  return r;
}
const r1=M0.water?addRiver([{x:-340,z:rnd(-210,-120)},{x:-205,z:rnd(-130,-30)},
                   {x:-60,z:rnd(-185,-95)},{x:70,z:rnd(-95,15)},
                   {x:205,z:rnd(-165,-65)},{x:340,z:rnd(-115,-15)}], rnd(7,9.2)):null;
const r2=M0.water?addRiver([{x:rnd(-115,-35),z:-340},{x:rnd(-65,25),z:-200},
                   {x:rnd(15,105),z:-58},{x:rnd(-15,75),z:105},
                   {x:rnd(55,155),z:232},{x:rnd(25,115),z:340}], rnd(5,7)):null;

function addBridge(r,i){
  const p=r.path[i];
  const a=r.path[Math.max(0,i-3)], b=r.path[Math.min(r.path.length-1,i+3)];
  let tx=b.x-a.x, tz=b.z-a.z; const L=Math.hypot(tx,tz)||1; tx/=L; tz/=L;
  const yaw=Math.atan2(-tz,tx);
  const span=(r.halfW+5.5)*2;
  const wood=new THREE.MeshStandardMaterial({map:makeTex(g=>{
    g.fillStyle='#5b452c'; g.fillRect(0,0,128,128);
    for(let k=0;k<8;k++){ g.fillStyle=`hsl(${ri(22,34)},${ri(20,34)}%,${ri(20,34)}%)`;
      g.fillRect(0,k*16+1,128,14); }
    for(let k=0;k<220;k++){ g.fillStyle=`rgba(30,22,14,${rnd(.05,.2)})`;
      g.fillRect(rnd(0,128),rnd(0,128),rnd(3,22),1); }
  },128,2),roughness:1});
  const deck=new THREE.Mesh(new THREE.BoxGeometry(4.2,.34,span),wood);
  deck.position.set(p.x,.42,p.z); deck.rotation.y=yaw;
  deck.castShadow=deck.receiveShadow=true; scene.add(deck);
  for(const side of [-1,1]){
    const rail=new THREE.Mesh(new THREE.BoxGeometry(.18,.72,span),wood);
    rail.position.set(p.x+Math.cos(yaw)*side*2.0, .95, p.z-Math.sin(yaw)*side*2.0);
    rail.rotation.y=yaw; rail.castShadow=true; scene.add(rail);
  }
  BRIDGES.push({x:p.x,z:p.z,r:r.halfW+6});
}
if(r1){ addBridge(r1,18); addBridge(r1,46); addBridge(r1,76); }
if(r2){ addBridge(r2,22); addBridge(r2,50); addBridge(r2,80); }

function segDist(px,pz,a,b){
  const vx=b.x-a.x, vz=b.z-a.z, wx=px-a.x, wz=pz-a.z;
  const L2=vx*vx+vz*vz;
  let t = L2>0 ? (wx*vx+wz*vz)/L2 : 0;
  t = t<0?0:t>1?1:t;
  const dx=px-(a.x+vx*t), dz=pz-(a.z+vz*t);
  return Math.hypot(dx,dz);
}
function nearRiver(x,z,extra){
  for(const r of RIVERS){
    const lim=r.halfW+(extra||0);
    for(let i=0;i<r.path.length-1;i++)
      if(segDist(x,z,r.path[i],r.path[i+1])<lim) return true;
  }
  return false;
}
const onBridge=(x,z)=>BRIDGES.some(b=>Math.hypot(x-b.x,z-b.z)<b.r);
const inWater =(x,z)=>nearRiver(x,z,0) && !onBridge(x,z);
