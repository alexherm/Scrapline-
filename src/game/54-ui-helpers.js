/* ============ helpers ============ */
function slide(o,nx,nz,r){
  o.x=nx; o.z=nz;
  // nothing holds you in. walk as far as you like.
  const fl=o.fl||0;
  for(const s of solids){
    if((s.fl===undefined?0:s.fl)!==fl) continue;
    const dx=o.x-s.x, dz=o.z-s.z;
    const ox=s.hw+r-Math.abs(dx), oz=s.hd+r-Math.abs(dz);
    if(ox>0&&oz>0){ if(ox<oz) o.x=s.x+Math.sign(dx||1)*(s.hw+r);
                    else      o.z=s.z+Math.sign(dz||1)*(s.hd+r); }
  }
}
// Step on a pad and it carries you a storey. No key to learn, which also means it
// works the same on a phone, a controller and a keyboard.
function updateLift(dt){
  if(P.lift>0){ P.lift-=dt; return; }
  if(!HOUSE || !HOUSE.pads) return;
  const fl=P.fl||0;
  for(const pd of HOUSE.pads){
    if(pd.fl!==fl) continue;
    if(Math.hypot(P.x-pd.x, P.z-pd.z) > 1.3) continue;
    const to = fl + pd.dir;
    if(to<0 || to>=HOUSE.floors) continue;
    P.fl = to;
    P.y  = to*FH;
    P.x  = pd.outx; P.z = pd.outz;        // you step off, not back onto a pad
    P.lift = 0.85;
    feed('FLOOR '+(to+1)+' OF '+HOUSE.floors+(HOUSE.names?' \u00b7 '+HOUSE.names[to]:''),
         '#ffd23f');
    try{ if(typeof sfx!=='undefined' && sfx.egg) sfx.egg(); }catch(e){}
    return;
  }
}
// leaving the house by any other route puts your feet back on the ground
function groundMe(){ P.fl=0; P.y=0; P.lift=0.4; }

const ray=new THREE.Raycaster();
function los(ax,az,bx,bz){
  const a=new THREE.Vector3(ax,1.4,az), b=new THREE.Vector3(bx,1.4,bz);
  const d=b.clone().sub(a); const len=d.length(); d.normalize();
  ray.set(a,d); ray.far=len;
  return ray.intersectObjects(colliderMeshes,false).length===0;
}

let feedLines=[];
function feed(txt,col){
  feedLines.unshift(`<b style="color:${col||'var(--ink)'}">${txt}</b>`);
  feedLines=feedLines.slice(0,4);
  document.getElementById('feed').innerHTML=feedLines.join('<br>');
}
