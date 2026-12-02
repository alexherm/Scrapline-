/* ---- rain. it blows through every few minutes and it changes how the place
       feels more than anything else for the money. ---- */
let RAIN=null;
function makeRain(){
  if(TIER==='phone') return;
  const N = TIER==='tablet' ? 900 : 2200;
  const g=new THREE.BufferGeometry();
  const pos=new Float32Array(N*3);
  for(let i=0;i<N;i++){
    pos[i*3]   = rnd(-44,44);
    pos[i*3+1] = rnd(0,30);
    pos[i*3+2] = rnd(-44,44);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos,3));
  const m=new THREE.PointsMaterial({ color:0xbcd0e0, size:0.17, transparent:true,
    opacity:0.0, depthWrite:false, sizeAttenuation:true });
  const pts=new THREE.Points(g,m);
  pts.frustumCulled=false;
  scene.add(pts);
  RAIN={pts:pts, mat:m, pos:pos, n:N, on:false, wet:0, next:rnd(70,190), left:0, hiss:null};
}
function updateRain(dt){
  if(!RAIN) return;
  if(RAIN.on){
    RAIN.left-=dt;
    if(RAIN.left<=0){ RAIN.on=false; RAIN.next=rnd(110,260); }
  }else{
    RAIN.next-=dt;
    if(RAIN.next<=0){
      RAIN.on=true; RAIN.left=rnd(35,95);
      feed('RAIN COMING IN','#8fd0ff');
    }
  }
  RAIN.wet += ((RAIN.on?1:0)-RAIN.wet) * Math.min(1, dt*0.5);
  RAIN.mat.opacity = RAIN.wet*0.55;
  if(RAIN.wet<0.02){ RAIN.pts.visible=false; return; }
  RAIN.pts.visible=true;
  // the drops fall, and the cloud of them rides along with you
  const pos=RAIN.pos, drop=dt*26;
  for(let i=0;i<RAIN.n;i++){
    pos[i*3+1]-=drop;
    if(pos[i*3+1]<0){ pos[i*3+1]=30; pos[i*3]=rnd(-44,44); pos[i*3+2]=rnd(-44,44); }
  }
  RAIN.pts.geometry.attributes.position.needsUpdate=true;
  RAIN.pts.position.set(P.x, 0, P.z);
  try{ if(sfx.rain) sfx.rain(RAIN.wet); }catch(e){}
}

function updateMotes(dt){
  if(!MOTES) return;
  // the cloud rides with you, so you never run out of air
  MOTES.position.set(Math.round(P.x/46)*46, 0, Math.round(P.z/46)*46);
  MOTES.rotation.y += dt*0.02;
}

function drawFrame(){
  if(!BLOOM.on || !BLOOM.rt || OPT('glow')){ renderer.render(scene,camera); return; }
  const pass=(mat,target)=>{
    BLOOM.quad.material=mat;
    renderer.setRenderTarget(target||null);
    renderer.render(BLOOM.quadScene, BLOOM.quadCam);
  };
  renderer.setRenderTarget(BLOOM.scene);
  renderer.clear();
  renderer.render(scene,camera);

  BLOOM.matBright.uniforms.tDiffuse.value = BLOOM.scene.texture;
  pass(BLOOM.matBright, BLOOM.bright);

  BLOOM.matBlur.uniforms.tDiffuse.value = BLOOM.bright.texture;
  BLOOM.matBlur.uniforms.dir.value.set(1,0);
  pass(BLOOM.matBlur, BLOOM.blurA);

  BLOOM.matBlur.uniforms.tDiffuse.value = BLOOM.blurA.texture;
  BLOOM.matBlur.uniforms.dir.value.set(0,1);
  pass(BLOOM.matBlur, BLOOM.bright);

  BLOOM.matMix.uniforms.tDiffuse.value = BLOOM.scene.texture;
  BLOOM.matMix.uniforms.tGlow.value    = BLOOM.bright.texture;
  pass(BLOOM.matMix, null);
  renderer.setRenderTarget(null);
}
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const HORIZON = new THREE.Color(M0.horizon);
scene.fog = new THREE.Fog(HORIZON, M0.fogNear, Math.min(QUAL.fog, M0.fogFar));

const camera = new THREE.PerspectiveCamera(72, innerWidth/innerHeight, 0.1, 1200);

addEventListener('resize',()=>{
  camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  if(BLOOM.on && BLOOM.sizeTo){
    const pr = renderer.getPixelRatio ? renderer.getPixelRatio() : 1;
    BLOOM.sizeTo(Math.max(2,Math.floor(innerWidth*pr)),
                 Math.max(2,Math.floor(innerHeight*pr)));
  }
});

let SKYMAT = null;                 // the dome's material, dimmed as night comes on