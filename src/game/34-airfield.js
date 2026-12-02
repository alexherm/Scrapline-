/* ---- your own airfield, out the front door ---- */
// The airfield runs inland, towards the middle of the map, so the strip and the
// rows of aircraft never end up out over the water.
const RUNWAY={x:0, z:0, len:240, wid:28, on:false,
              fx:0, fz:1, sx:1, sz:0, hh:0};
function airFrame(){
  const ax=-HOUSE.x, az=-HOUSE.z;
  let fx=0, fz=1;
  if(Math.abs(ax) > Math.abs(az)) { fx = ax<0 ? -1 : 1; fz = 0; }
  else                            { fx = 0; fz = az<0 ? -1 : 1; }
  RUNWAY.fx=fx; RUNWAY.fz=fz;
  RUNWAY.sx=-fz; RUNWAY.sz=fx;
  RUNWAY.hh = (fx ? HOUSE.w : HOUSE.d)/2;
}
// a point on the airfield: `along` is out from the house, `side` is across it
function airPt(along, side){
  return {x: HOUSE.x + RUNWAY.fx*along + RUNWAY.sx*side,
          z: HOUSE.z + RUNWAY.fz*along + RUNWAY.sz*side};
}
// anything standing on the airfield is cleared off it, so the strip is a strip
function clearArea(cx,cz,hw,hd){
  // The house is never swept. The field starts at its front wall, and knocking a
  // wall out of your own second floor leaves a hole you can walk straight through.
  const mine = (x,z) => HOUSE &&
    Math.abs(x-HOUSE.x) < HOUSE.w/2 + 4.5 && Math.abs(z-HOUSE.z) < HOUSE.d/2 + 4.5;
  for(let i=solids.length-1;i>=0;i--){
    const sd=solids[i];
    if(sd.fl!==undefined) continue;                  // part of the house
    if(Math.abs(sd.x-cx)<hw && Math.abs(sd.z-cz)<hd && !mine(sd.x,sd.z))
      solids.splice(i,1);
  }
  for(let i=colliderMeshes.length-1;i>=0;i--){
    const m=colliderMeshes[i];
    if(Math.abs(m.position.x-cx)<hw && Math.abs(m.position.z-cz)<hd &&
       !mine(m.position.x, m.position.z)){
      scene.remove(m); colliderMeshes.splice(i,1);
    }
  }
  for(let i=HIDE.length-1;i>=0;i--)
    if(Math.abs(HIDE[i].x-cx)<hw && Math.abs(HIDE[i].z-cz)<hd) HIDE.splice(i,1);
}