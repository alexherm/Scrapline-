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
  keepFeetOnGround();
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

/* You are only ever on an upper storey while you are standing in the house. If
   you are flagged upstairs and you are not inside it, something put you out
   there without grounding you, and the run is broken in two ways at once: you
   hover a storey up, and that storey's walls have no doorway, so you cannot get
   back in. Rather than hunt down every route out, this checks the one thing that
   has to be true and corrects it. Runs every frame, costs two comparisons.

   The bound is the ground floor's full footprint, which is the widest the
   building ever is, plus enough for the balcony that hangs off one side. Being
   generous here matters: grounding somebody who really is upstairs would drop
   them through their own floor. */
function keepFeetOnGround(){
  if((P.fl||0) <= 0) return;
  if(CAR && CAR.inside) return;        // riding something: it owns where you are
  if(!HOUSE){ groundMe(); return; }    // no house to be upstairs in
  if((P.fl||0) >= (HOUSE.floors||1)){ groundMe(); return; }
  const pad = 3.4;
  if(Math.abs(P.x-HOUSE.x) > HOUSE.w/2 + pad ||
     Math.abs(P.z-HOUSE.z) > HOUSE.d/2 + pad){
    groundMe();
    feed('back on the ground','var(--dim)');
  }
}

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
