/* ---- the hangar: the whole fleet under one roof, with the strip beyond it ---- */
const HG = {a0:0, a1:0, half:118, h:15};        // along-range and half-width
const RW_ALONG = () => RUNWAY.hh + 272;         // the strip sits past the hangar
// a box placed in the airfield's own frame: `along` out from the house, `side` across
function airBox(along, side, lenAlong, lenSide, y, h, mat, solid, ray){
  const p=airPt(along, side);
  const w = RUNWAY.fx ? lenAlong : lenSide;
  const d = RUNWAY.fx ? lenSide  : lenAlong;
  return addBox(p.x, y, p.z, w, h, d, mat, solid, ray);
}
function buildHangar(){
  HG.a0 = RUNWAY.hh + 7;
  HG.a1 = RUNWAY.hh + 236;
  const SKIN = M(0x7f8893,{roughness:.75,metalness:.25});
  const RIB  = M(0x4e5660,{roughness:.8,metalness:.3});
  const FLOORM= M(0x4a4740,{roughness:.95});
  const LITM = M(0xfff0c0,{emissive:0xffd890,emissiveIntensity:1.5});
  const mid=(HG.a0+HG.a1)/2, len=HG.a1-HG.a0;

  airBox(mid, 0, len, HG.half*2, -0.02, .14, FLOORM, false, false);   // the slab

  /* Open sided, on columns, rather than walled in. A shed 181 by 228 metres with
     solid walls cuts a small map into pieces you cannot walk between, and you
     would spend the whole game looking for the way round it. */
  for(const sgn of [-1,1])
    for(let a2=HG.a0; a2<=HG.a1+0.1; a2+=13){
      airBox(a2, sgn*HG.half, 1.1, 1.1, 0, HG.h, RIB, true);          // column
      airBox(a2, sgn*HG.half, 1.5, 1.5, HG.h-0.6, .6, RIB, false, false);  // capital
    }
  // a header beam joining them, up out of the way
  for(const sgn of [-1,1]){
    airBox(mid, sgn*HG.half, len, .5, HG.h-1.4, 1.4, SKIN, false, false);
    airBox(mid, sgn*HG.half, len, .22, HG.h-4.2, 2.8, SKIN, false, false); // upper cladding
  }
  // the end facing the strip: three tall door frames to taxi out through
  for(let i=-1;i<=1;i++){
    for(const sd of [-17,17])
      airBox(HG.a1, i*76+sd, 1.0, 1.0, 0, HG.h, RIB, true);
    airBox(HG.a1, i*76, 1.0, 36, HG.h-2.4, 2.4, SKIN, false, false);
  }
  // the end nearest the house: open, just columns
  for(let sd=-HG.half+13; sd<=HG.half-13; sd+=26)
    if(Math.abs(sd)>18) airBox(HG.a0, sd, 1.0, 1.0, 0, HG.h, RIB, true);

  // the roof, in big panels, on trusses
  const panels=7;
  for(let i=0;i<panels;i++){
    const a2 = HG.a0 + len/panels*(i+0.5);
    airBox(a2, 0, len/panels+0.4, HG.half*2+2.4, HG.h, .55, SKIN, false, false);
  }
  for(let a2=HG.a0+6; a2<HG.a1; a2+=18){
    airBox(a2, 0, .5, HG.half*2, HG.h-0.8, .5, RIB, false, false);
    for(const sgn of [-1,1])
      airBox(a2, sgn*HG.half*0.5, .4, HG.half, HG.h-2.4, .4, RIB, false, false);
  }
  // strip lights down the ceiling, and markings on the floor
  for(let a2=HG.a0+12; a2<HG.a1; a2+=16) for(const sgn of [-1,1]){
    airBox(a2, sgn*52, 3.2, .5, HG.h-1.3, .18, LITM, false, false);
    const lp=airPt(a2, sgn*52);
    const L=new THREE.PointLight(0xfff0c0, .5, 44, 2);
    L.position.set(lp.x, HG.h-1.6, lp.z); scene.add(L);
  }
  const PAINT=M(0xe8c23a,{roughness:.9});
  for(let a2=HG.a0+8; a2<HG.a1; a2+=46)
    airBox(a2, 0, .6, HG.half*2-6, 0.1, .05, PAINT, false, false);
}

function buildRunway(){
  if(!HOUSE || RUNWAY.on) return;
  RUNWAY.on=true;
  airFrame();
  HOUSE.hangar={half:HG.half, h:HG.h};
  const c=airPt(RW_ALONG(), 0);
  RUNWAY.x=c.x; RUNWAY.z=c.z;
  // clear the whole field: the hangar, the apron and the strip beyond it
  const a0=RUNWAY.hh+5, a1=RW_ALONG()+RUNWAY.wid/2+16;
  const mid=airPt((a0+a1)/2, 0);
  const alongHalf=(a1-a0)/2, sideHalf=130;
  clearArea(mid.x, mid.z,
            RUNWAY.fx ? alongHalf : sideHalf,
            RUNWAY.fx ? sideHalf  : alongHalf);
  const across = !!RUNWAY.fx;                   // the strip lies across `forward`
  const t=makeTex(drawAsphalt,512,1);
  t.repeat.set((across?RUNWAY.wid:RUNWAY.len)/13, (across?RUNWAY.len:RUNWAY.wid)/13);
  const deck=new THREE.Mesh(
    new THREE.PlaneGeometry(across?RUNWAY.wid:RUNWAY.len, across?RUNWAY.len:RUNWAY.wid),
    new THREE.MeshStandardMaterial({map:t,roughness:1}));
  deck.rotation.x=-Math.PI/2;
  deck.position.set(RUNWAY.x, 0.07, RUNWAY.z);
  deck.receiveShadow=true; scene.add(deck);
  const paint=new THREE.MeshStandardMaterial({color:0xe8e4d8,roughness:.9});
  const bar=(len,thick)=> across
    ? new THREE.BoxGeometry(thick,.05,len) : new THREE.BoxGeometry(len,.05,thick);
  for(let d=-RUNWAY.len/2+12; d<RUNWAY.len/2-12; d+=17){    // centre line
    const p=airPt(RW_ALONG(), d);
    const m=new THREE.Mesh(bar(10,1.2),paint);
    m.position.set(p.x, 0.11, p.z); scene.add(m);
  }
  for(const sgn of [-1,1]) for(let i=0;i<6;i++){             // thresholds
    const p=airPt(RW_ALONG()-8.5+i*3.4, sgn*(RUNWAY.len/2-10));
    const m=new THREE.Mesh(bar(12,1.6),paint);
    m.position.set(p.x, 0.11, p.z); scene.add(m);
  }
  const lit=new THREE.MeshStandardMaterial({color:0xffd23f,
    emissive:0xffa815,emissiveIntensity:1.6});
  for(let d=-RUNWAY.len/2; d<=RUNWAY.len/2; d+=15)           // edge lights
    for(const sgn of [-1,1]){
      const p=airPt(RW_ALONG()+sgn*(RUNWAY.wid/2+1.4), d);
      const m=new THREE.Mesh(new THREE.BoxGeometry(.45,.6,.45),lit);
      m.position.set(p.x, .3, p.z); m.castShadow=true; scene.add(m);
    }
  buildHangar();
  // sweep the two approach lanes, so coming in low is not coming in through a tree
  for(const sgn of [-1,1]){
    const c2=airPt(RW_ALONG(), sgn*(RUNWAY.len/2 + APPROACH/2));
    clearArea(c2.x, c2.z,
      RUNWAY.fx ? 40 : APPROACH/2,
      RUNWAY.fx ? APPROACH/2 : 40);
  }
  // a sealed taxiway from the hangar doors out to the strip
  const tx=makeTex(drawAsphalt,512,1);
  const tLen=(RW_ALONG()-HG.a1)+8;
  tx.repeat.set(tLen/13, 150/13);
  const taxi=new THREE.Mesh(new THREE.PlaneGeometry(
      across ? tLen : 150, across ? 150 : tLen),
    new THREE.MeshStandardMaterial({map:tx,roughness:1}));
  taxi.rotation.x=-Math.PI/2;
  const tp=airPt((HG.a1+RW_ALONG())/2, 0);
  taxi.position.set(tp.x, 0.05, tp.z);
  taxi.receiveShadow=true; scene.add(taxi);
}

// inside the hangar: wheels down the near end, wings down the far end
function parkPos(air, i){
  const face = Math.atan2(RUNWAY.fx, RUNWAY.fz);   // nose towards the strip
  if(air){
    const per=10, row=(i/per)|0, col=i%per;
    const p=airPt(RUNWAY.hh+100+row*24, -99+col*22);
    return {x:p.x, z:p.z, yaw:face};
  }
  // bikes and tanks park in with the rest, so the rows need a bit more room
  const per=14, row=(i/per)|0, col=i%per;
  const p=airPt(RUNWAY.hh+16+row*11, -48.75+col*7.5);
  return {x:p.x, z:p.z, yaw:face};
}

// Everything you own turns up, all of it, parked at the house. Walk to whichever
// one you fancy. CAR means "the one you are in, or the nearest one to you".
function spawnCar(){
  for(const c of FLEET) scene.remove(c.g);
  FLEET.length=0; CAR=null;
  buildRunway();
  const owned=parkedIds().map(id=>vehById(id)).filter(Boolean);
  let gi=0, ai=0;
  for(let i=0;i<owned.length;i++){
    const air=!!(owned[i].fly||owned[i].heli);
    const pos = HOUSE ? parkPos(air, air?ai++:gi++) : null;
    FLEET.push(spawnOne(owned[i], i, pos));
  }
  pickNearest();
}
function pickNearest(){
  const held=FLEET.find(c=>c.inside);
  if(held){ CAR=held; return; }
  let best=null, bd=1e9;
  for(const c of FLEET){
    const d=Math.hypot(P.x-c.x, P.z-c.z);
    if(d<bd){ bd=d; best=c; }
  }
  CAR=best;
}

function enterCar(){
  // Standing on an upper floor, you are metres above the yard. The check below is
  // flat, so without this you could reach down through your own floorboards and
  // drive off, and then you were stuck on that storey's height for the rest of
  // the run: floating, and blocked by that storey's walls.
  if((P.fl||0) > 0){
    feed('you are upstairs. take the lift down first.','var(--dim)');
    return false;
  }
  // whichever one you are standing next to, not whichever one was "active"
  let pick=null, bd=4.6;
  for(const c of FLEET){
    if(c.wrecked || c.inside) continue;
    const d=Math.hypot(P.x-c.x, P.z-c.z);
    if(d<bd){ bd=d; pick=c; }
  }
  if(!pick) return false;
  CAR=pick;
  CAR.inside=true; firing=false;
  feed('in the '+CAR.def.name.toLowerCase(),'#ffd23f');
  sfx.pick();
  return true;
}
function exitVeh(c){
  if(!c || !c.inside) return;
  c.inside=false; c.v*=.3; c.landing=false;
  // step out beside it, not into a wall
  let ox=c.x-Math.cos(c.yaw)*2.6, oz=c.z+Math.sin(c.yaw)*2.6;
  if(!free(ox,oz,.6)){ ox=c.x+Math.cos(c.yaw)*2.6; oz=c.z-Math.sin(c.yaw)*2.6; }
  if(!free(ox,oz,.6)){                       // last resort: look all the way round
    for(let k=0;k<16;k++){
      const a=(k/16)*TAU, tx=c.x+Math.cos(a)*3.2, tz=c.z+Math.sin(a)*3.2;
      if(free(tx,tz,.6)){ ox=tx; oz=tz; break; }
    }
  }
  if(free(ox,oz,.6)){ P.x=ox; P.z=oz; }
  groundMe();                   // you get out onto the ground, whatever you were on
  feed('out on foot','var(--dim)');
}
function exitCar(){ exitVeh(CAR); }
function wreckVeh(c){
  if(!c || c.wrecked) return;
  c.wrecked=true; c.v=0;
  if(c.inside){ c.inside=false; P.x=c.x+2.4; P.z=c.z; groundMe(); }
  c.rig.body.color && c.rig.body.color.setHex(0x3a3330);
  c.g.rotation.z=rnd(-.12,.12);
  if(c.rig.beacon) c.rig.beacon.visible=false;
  sparks(new THREE.Vector3(c.x,1,c.z),0xff7a2f,26);
  sfx.down(c.x,c.z);
  banner('WRECKED', c.def.name+' IS FINISHED', '#ff5f6d');
  feed('the '+c.def.name.toLowerCase()+' is wrecked. it will be back next run.','var(--warn)');
}
function wreckCar(){ wreckVeh(CAR); }
function hurtVeh(c, d){
  if(!c || c.wrecked) return;
  c.hp-=d;
  // an aircraft is never written off. it takes the hit and you fly it home.
  if(c.def.fly || c.def.heli){ if(c.hp < 1) c.hp = 1; return; }
  if(c.hp<=0){ c.hp=0; wreckVeh(c); }
}
function hurtCar(d){ hurtVeh(CAR, d); }
/* ---- bombs, and whatever is up there shooting back ---- */
const BOMBS=[], FIGHTERS=[];
