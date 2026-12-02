/* ---- The environment map. This is the one that matters. A physical material
       with nothing to reflect has black reflections, which is why every car and
       every pane of glass looked like painted plastic. Here the sky is drawn flat
       into a small image, blurred into a reflection probe, and handed to the whole
       scene, so metal looks like metal and paint picks up the sky. ---- */
const ENV = {rt:null, pmrem:null, at:-9, ok:true};
function skyImage(lit){
  const w=128, h=64;
  const cn=document.createElement('canvas'); cn.width=w; cn.height=h;
  const x=cn.getContext('2d');
  if(!x || !x.createLinearGradient) return cn;
  const col=(c,m)=>'rgb('+Math.round(Math.min(255,c.r*255*m))+','+
                           Math.round(Math.min(255,c.g*255*m))+','+
                           Math.round(Math.min(255,c.b*255*m))+')';
  const m = 0.14 + lit*0.86;
  const g=x.createLinearGradient(0,0,0,h);
  g.addColorStop(0.00, col(SKY0[0], m));
  g.addColorStop(0.34, col(SKY0[1], m));
  g.addColorStop(0.50, col(SKY0[2], m));
  g.addColorStop(0.52, col(HZN0,    m*0.92));
  g.addColorStop(1.00, col(HZN0,    m*0.42));      // the ground bounce
  x.fillStyle=g; x.fillRect(0,0,w,h);
  // the sun, so a wet roof has something bright to throw back at you
  const sx = (0.5 + Math.atan2(SUNDIR.x, SUNDIR.z)/(Math.PI*2)) * w;
  const sy = (0.5 - Math.atan2(SUNDIR.y, Math.hypot(SUNDIR.x,SUNDIR.z))/Math.PI) * h;
  const r = x.createRadialGradient(sx, sy, 0, sx, sy, w*0.10);
  r.addColorStop(0, 'rgba(255,248,226,'+(0.95*lit+0.05).toFixed(2)+')');
  r.addColorStop(1, 'rgba(255,248,226,0)');
  x.fillStyle=r; x.fillRect(0,0,w,h);
  return cn;
}
function refreshEnv(force){
  if(!ENV.ok || GFXN() < 1) return;
  if(!force && Math.abs(DAYT - ENV.at) < 0.022) return;
  ENV.at = DAYT;
  try{
    if(!ENV.pmrem){
      if(!THREE.PMREMGenerator) { ENV.ok=false; return; }
      ENV.pmrem = new THREE.PMREMGenerator(renderer);
      if(ENV.pmrem.compileEquirectangularShader) ENV.pmrem.compileEquirectangularShader();
    }
    const up = Math.cos((DAYT-0.25)*TAU)*0.5+0.5;
    const tex = new THREE.CanvasTexture(skyImage(Math.pow(up,0.75)));
    tex.mapping = THREE.EquirectangularReflectionMapping;
    const next = ENV.pmrem.fromEquirectangular(tex);
    if(ENV.rt && ENV.rt.dispose) ENV.rt.dispose();
    ENV.rt = next;
    scene.environment = next.texture;
    if(tex.dispose) tex.dispose();
  }catch(e){ ENV.ok=false; }
}

/* ---- the clock. one full day takes nine minutes, starting at dusk, because the
       light is at its best there and that is what the maps were drawn for. ---- */
const DAY_LEN = 540;                       // seconds in a whole day
let   DAYT    = 0.30;                      // 0 is dawn, .25 noon, .5 dusk, .75 deep night
const isNight = () => DAYT > 0.56 && DAYT < 0.94;
function dayLabel(){
  if(DAYT<0.10) return 'DAWN';
  if(DAYT<0.38) return 'DAY';
  if(DAYT<0.56) return 'DUSK';
  if(DAYT<0.80) return 'NIGHT';
  return 'SMALL HOURS';
}
