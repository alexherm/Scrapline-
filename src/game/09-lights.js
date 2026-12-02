/* ---- light ---- */
const sun = new THREE.DirectionalLight(MAP==='depot'?0xdfe6f0:0xffc98d, M0.sun);
sun.position.set(-70, 52, 44);
sun.target.position.set(0,0,0); scene.add(sun.target);
sun.castShadow = true;
/* A 120 metre shadow frustum spread the map so thin that every shadow was a grey
   smudge. Pulling it in to 62 metres is the same number of pixels over a quarter
   of the ground, so the edges are actually edges. */
const SHADOW_PX = QUAL.shadow * (GFX_DEF>=2 ? 1.5 : 1);
sun.shadow.mapSize.set(SHADOW_PX, SHADOW_PX);
const S = 62;
Object.assign(sun.shadow.camera,{left:-S,right:S,top:S,bottom:-S,near:1,far:300});
sun.shadow.bias = -0.00035;
sun.shadow.normalBias = 0.022;
scene.add(sun);
const hemi = new THREE.HemisphereLight(0x6f97d6, 0x4a3a22, M0.hemi);
scene.add(hemi);
const amb = new THREE.AmbientLight(0xffe6cc, 0.07);
scene.add(amb);
const MOONC = new THREE.Color(0x9fb6d8);
const SUNC  = new THREE.Color(MAP==='depot'?0xdfe6f0:0xffc98d);
const SKY0  = [new THREE.Color(M0.sky[0]), new THREE.Color(M0.sky[1]),
               new THREE.Color(M0.sky[2])];
const HZN0  = new THREE.Color(M0.horizon);
function updateDay(dt){
  if(OPT('noday')) return;
  DAYT = (DAYT + dt/DAY_LEN) % 1;
  // how bright it is: full through the day, down to a sliver at the bottom of the night
  const up = Math.cos((DAYT-0.25)*TAU)*0.5+0.5;      // 1 at noon, 0 at midnight
  const lit = Math.pow(up, 0.75);
  const night = 1-lit;
  // the sun swings across and drops below, and the moon takes over
  const ang = (DAYT-0.25)*TAU;
  const hgt = Math.max(-0.35, Math.cos(ang));
  SUNDIR.set(-Math.sin(ang)*86, 20 + hgt*58, 44*Math.cos(ang*0.5));
  sun.intensity = M0.sun*(0.14 + lit*0.86) * (DAYT>0.5 ? 0.55 : 1);
  sun.color.copy(SUNC).lerp(MOONC, night*0.85);
  hemi.intensity = M0.hemi*(0.22 + lit*0.78);
  amb.intensity  = 0.07 + night*0.05;
  renderer.toneMappingExposure = 0.92 - night*0.26;
  if(SKYMAT){
    for(let i=0;i<3;i++)
      SKYMAT.uniforms[['hi','mid','lo'][i]].value
        .copy(SKY0[i]).multiplyScalar(0.16 + lit*0.84);
    if(SKYMAT.uniforms.sunDir){
      SKYMAT.uniforms.sunDir.value.copy(SUNDIR).normalize();
      SKYMAT.uniforms.night.value = Math.pow(night, 1.6);
      SKYMAT.uniforms.sunCol.value.copy(sun.color);
    }
  }
  refreshEnv(false);
  if(oceanMat.uniforms.uSun){
    oceanMat.uniforms.uSun.value.copy(SUNDIR).normalize();
    oceanMat.uniforms.uLit.value = lit;
  }
  HORIZON.copy(HZN0).multiplyScalar(0.18 + lit*0.82);
  if(RAIN && RAIN.on) HORIZON.multiplyScalar(0.72);
}
const SUNDIR = new THREE.Vector3(-70, 52, 44);

/* ============ procedural textures — every pixel here is drawn by code ============ */
function makeTex(draw,size,rep){
  const cn=document.createElement('canvas'); cn.width=cn.height=size||256;
  draw(cn.getContext('2d'), cn.width);
  const t=new THREE.CanvasTexture(cn);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(rep||1,rep||1);
  t.anisotropy=8; t.encoding=THREE.sRGBEncoding;
  return t;
}