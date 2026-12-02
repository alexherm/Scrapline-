/* ============ endless land ============ */
/* The world used to be a disc with a wall round it. Now it is built in squares
   around wherever you are standing, and taken away again behind you, so you can
   walk in one direction for as long as you like and there is always more. */
const CHUNKS = new Map();
const CH = 150;                                  // one square of land, in metres
const CH_RING = 3;                               // how many squares out we keep
function chunkRing(){
  // a phone keeps less of the world loaded than a desktop does
  return TIER==='phone' ? 2 : TIER==='tablet' ? 2 : CH_RING;
}
// Same square of land, same contents, every time you walk back to it.
// the box the house, the hangar and the strip sit in. nothing grows here.
// in airfield coordinates: how far out from the house, and how far across
function fieldAt(x,z){
  const dx=x-HOUSE.x, dz=z-HOUSE.z;
  return {a: dx*RUNWAY.fx + dz*RUNWAY.fz, s: dx*RUNWAY.sx + dz*RUNWAY.sz};
}
const APPROACH = 360;                      // the clear lane off each end of the strip
// the house, the hangar, the strip and the two approach lanes. nothing grows here.
function onField(x,z,pad){
  if(!HOUSE || !RUNWAY.on) return false;
  const p=pad||0, q=fieldAt(x,z);
  if(q.a > -RUNWAY.hh-8-p && q.a < RW_ALONG()+RUNWAY.wid/2+20+p &&
     Math.abs(q.s) < 134+p) return true;
  // short final comes in low off each threshold, so keep those lanes empty
  if(Math.abs(q.a-RW_ALONG()) < 40+p &&
     Math.abs(q.s) < RUNWAY.len/2 + APPROACH + p) return true;
  return false;
}
function chunkRand(cx,cz){
  let h = (cx*374761393 + cz*668265263 + 1442695040) >>> 0;
  return function(){
    h ^= h << 13; h >>>= 0;
    h ^= h >> 17;
    h ^= h << 5;  h >>>= 0;
    return h / 4294967296;
  };
}
let CHUNK_TAG = null;            // set while a chunk of land is being built
let SOLID_FL  = null;            // set while a storey of the house is being built
const HOUSE_MESHES = [];         // everything the house is made of, so it can come down
const FH = 4.3;                  // one storey, in metres
function addBox(x,y,z,w,h,d,mat,solid,ray){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y+h/2,z); m.castShadow=m.receiveShadow=true; scene.add(m);
  // height matters: without it every building is infinitely tall to an aircraft,
  // and you clip a garden shed while flying at two hundred metres
  if(solid){
    const sd={x:x,z:z,hw:w/2,hd:d/2,h:y+h};
    if(CHUNK_TAG) sd.ck=CHUNK_TAG;
    // a wall on the third floor must not stop somebody walking past outside
    if(SOLID_FL!==null) sd.fl=SOLID_FL;
    solids.push(sd);
  }
  if(ray===undefined?solid:ray) colliderMeshes.push(m);
  if(CHUNK_TAG){
    const c=CHUNKS.get(CHUNK_TAG);
    if(c) c.objs.push(m);
  }
  if(SOLID_FL!==null) HOUSE_MESHES.push(m);
  return m;
}
function building(x,z,w,d,h){
  if(M0.water ? Math.hypot(x,z)>AREA
              : (Math.abs(x)>AREA||Math.abs(z)>AREA)) return;
  if(nearRiver(x,z,Math.max(w,d)/2+2)) return;
  const m=addBox(x,0,z,w,h,d,WALL_MATS[(R()*WALL_MATS.length)|0],true,true);
  addBox(x,h,z,w*1.06,.7,d*1.06,capMat,false,false);
  return m;
}
function ruin(cx,cz,size){
  const t=1.6, h=rnd(5,9), half=size/2, gap=size*0.3;
  building(cx-half+gap/2, cz-half, size-gap, t, h);
  building(cx+half-gap/2, cz+half, size-gap, t, h*0.8);
  building(cx-half, cz+half-gap/2, t, size-gap, h*0.9);
  building(cx+half, cz-half+gap/2, t, size-gap, h*0.7);
  if(R()<.5) building(cx, cz, size*0.3, size*0.3, rnd(3,5));
  HIDE.push({x:cx+rnd(-half*.6,half*.6), z:cz+rnd(-half*.6,half*.6)});
}
