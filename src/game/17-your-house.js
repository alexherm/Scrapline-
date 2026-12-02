/* ============================================================================
   YOUR HOUSE, GENERATED

   Five storeys, built from a seed that is saved with your game. That means it is
   the same house every time you come home, and nobody else's looks like yours.
   Step on a pad in the corner and it carries you a floor.
   ========================================================================== */
const FLOORS = 5;
const FLOOR_NAMES = ['THE YARD','THE KENNEL','THE TROPHY ROOM',
                     'THE MODEL ROOM','THE LOOKOUT'];
// how much of the stuff you own to actually put on show, by what is running it
const DISP = () => TIER==='phone' ? 0.3 : TIER==='tablet' ? 0.6 : 1;

function houseSeed(){
  if(!SAVE.hseed){
    SAVE.hseed = ((Math.random()*4294967296)>>>0) || 2463534242;
    try{ saveWrite(); }catch(e){}
  }
  return SAVE.hseed>>>0;
}
function seedRand(seed){
  let h=(seed>>>0)||1;
  return function(){ h^=h<<13; h>>>=0; h^=h>>17; h^=h<<5; h>>>=0; return h/4294967296; };
}
const HOUSE_SKINS = [
  {wall:0x8a7355, trim:0x4a3a28, roof:0x5a4038, name:'weatherboard'},
  {wall:0x9c9387, trim:0x3f4a52, roof:0x45505a, name:'grey stone'},
  {wall:0xb0714a, trim:0x53331f, roof:0x6a3528, name:'red brick'},
  {wall:0x6f7f68, trim:0x33402f, roof:0x3f4a3a, name:'green board'},
  {wall:0xc8b998, trim:0x6b5a3a, roof:0x7a6448, name:'sandstone'},
  {wall:0x7a6f8a, trim:0x3a3346, roof:0x463f55, name:'slate purple'},
];

// take the old one down first, so building again never leaves a ghost behind
function razeHouse(){
  for(const m of HOUSE_MESHES){
    scene.remove(m);
    const i=colliderMeshes.indexOf(m);
    if(i>=0) colliderMeshes.splice(i,1);
  }
  HOUSE_MESHES.length=0;
  for(let i=solids.length-1;i>=0;i--) if(solids[i].fl!==undefined) solids.splice(i,1);
  if(HOUSE && HOUSE.pets){ for(const o of HOUSE.pets) scene.remove(o); HOUSE.pets.length=0; }
}

function buildHouse(){
  razeHouse();
  // on a tight map the middle is the fight, so put the house out of the way
  // the higher your level, the bigger the place you come home to
  const lvl  = Math.max(1, SAVE.level||1);
  const rand = seedRand(houseSeed());
  const pick = arr => arr[Math.floor(rand()*arr.length) % arr.length];
  const rr   = (a,b) => a + rand()*(b-a);

  // big enough for a plinth for all 80 pets, the upgrade wall and room to walk
  const grow = Math.min(14, (lvl-1) * 1.4);
  const W = 27 + grow + rr(-1.5,3.5);
  const D = 23 + grow*0.8 + rr(-1.5,3.0);
  const H = FH*FLOORS;

  // ---- the seed decides what kind of house it is ----
  const skin    = pick(HOUSE_SKINS);
  const roofKind= Math.floor(rand()*3);             // 0 pitched, 1 parapet, 2 hipped
  const insets  = [0, 0];
  for(let f=2;f<FLOORS;f++) insets.push(insets[f-1] + rr(0, 2.6));
  const balcFl  = 1 + Math.floor(rand()*(FLOORS-1));
  const balcSide= Math.floor(rand()*4);
  const chimSide= rand()<0.5 ? -1 : 1;
  const towerOn = rand()<0.55;
  const winStyle= Math.floor(rand()*3);             // tall, wide, or paired

  // Place it by its whole footprint, not just its middle. A bigger house placed
  // by its centre can end up with its own front door outside the map.
  const fits = (cx,cz) => {
    if(!free(cx,cz, Math.max(W,D)/2 + 3)) return false;
    if(!free(cx, cz + D/2 + 4, 2)) return false;      // the doorway and the porch
    if(!free(cx, cz - D/2 - 1, 1.5)) return false;    // behind the back wall
    for(const sx of [-1,1]) if(!free(cx + sx*(W/2+1), cz, 1.5)) return false;
    // the airfield and the hangar have to be on dry land too, out towards the middle
    const ax=-cx, az=-cz;
    const fx = Math.abs(ax) > Math.abs(az) ? (ax<0?-1:1) : 0;
    const fz = fx ? 0 : (az<0?-1:1);
    const hh = (fx ? W : D)/2;
    for(const along of [hh+20, hh+70, hh+140, hh+210, hh+280])
      for(const side of [-112, 0, 112])
        if(!free(cx + fx*along + (-fz)*side, cz + fz*along + fx*side, 1.0)) return false;
    return true;
  };
  // just the building, without needing room for the airfield as well
  const housefits = (cx,cz) => {
    if(!free(cx,cz, Math.max(W,D)/2 + 3)) return false;
    if(!free(cx, cz + D/2 + 4, 2)) return false;
    return true;
  };
  let sp=null;
  for(let i=0;i<500 && !sp;i++){
    const c=spot(Math.max(W,D)/2 + 3);
    const farEnoughOut = AREA >= 140 || Math.hypot(c.x,c.z) > AREA*0.45;
    if(fits(c.x,c.z) && farEnoughOut) sp=c;
  }
  // A small map may have no room for a house, a hangar and a runway. The land does
  // not stop at the map any more, so walk out past it and build there instead.
  if(!sp) for(let r=AREA+60; r<AREA+900 && !sp; r+=55)
    for(let k=0;k<18 && !sp;k++){
      const a=(k/18)*TAU + r*0.013;
      const c={x:Math.cos(a)*r, z:Math.sin(a)*r};
      if(fits(c.x,c.z)) sp=c;
    }
  if(!sp) for(let i=0;i<400 && !sp;i++){
    const c=spot(Math.max(W,D)/2 + 3);
    if(housefits(c.x,c.z)) sp=c;
  }
  if(!sp) for(let r=AREA+60; r<AREA+1400 && !sp; r+=45)
    for(let k=0;k<24 && !sp;k++){
      const a=(k/24)*TAU + r*0.019;
      const c={x:Math.cos(a)*r, z:Math.sin(a)*r};
      if(housefits(c.x,c.z)) sp=c;
    }
  if(!sp) sp={x:(AREA+260), z:0};        // out on open ground, whatever else is true
  const x0=sp.x, z0=sp.z;
  HOUSE={x:x0, z:z0, w:W, d:D, h:H, lvl:lvl, floors:FLOORS,
         names:FLOOR_NAMES, skin:skin.name, roofKind:roofKind,
         seed:houseSeed(), pads:[], pets:[]};

  const WALL  = M(skin.wall,{roughness:.9});
  const PLANK = M(0x6d5538,{roughness:.95});
  const BEAM  = M(skin.trim,{roughness:.9});
  const ROOF  = M(skin.roof,{roughness:.85});
  const STONE = M(0x6e6a63,{roughness:.95});
  const GLASS = M(0xffd9a0,{emissive:0xffb85c,emissiveIntensity:.9,
                            roughness:.2,transparent:true,opacity:.85});
  const RUG   = M(0x7a3b32,{roughness:1});
  const LIT   = c => M(c,{emissive:c,emissiveIntensity:1.3});

  const t=0.45, door=3.4;

  /* ---- one storey at a time ---- */
  for(let f=0; f<FLOORS; f++){
    const y   = f*FH;
    const ins = insets[f];
    const fw  = W - ins*2, fd = D - ins*2;
    const side= (fw-door)/2;
    SOLID_FL = f;                               // these walls belong to this storey

    // the slab you stand on, laid in boards
    addBox(x0, y-0.06, z0, fw, .12, fd, PLANK, false, false);
    for(let i=0;i<Math.round(fd/1.9);i++)
      addBox(x0, y+0.01, z0 - fd/2 + 1.0 + i*1.9, fw-0.6, .02, .07, BEAM, false, false);

    // walls. only the ground floor has a way in.
    addBox(x0, y, z0-fd/2, fw, FH-0.25, t, WALL, true);
    addBox(x0-fw/2, y, z0, t, FH-0.25, fd, WALL, true);
    addBox(x0+fw/2, y, z0, t, FH-0.25, fd, WALL, true);
    if(f===0){
      addBox(x0-(door/2+side/2), y, z0+fd/2, side, FH-0.25, t, WALL, true);
      addBox(x0+(door/2+side/2), y, z0+fd/2, side, FH-0.25, t, WALL, true);
      addBox(x0, y+FH-1.15, z0+fd/2, door, 0.9, t, WALL, false, false);
    }else{
      addBox(x0, y, z0+fd/2, fw, FH-0.25, t, WALL, true);
    }

    // skirting and corner posts, so it reads as built rather than extruded
    for(const sz of [-1,1])
      addBox(x0, y+0.18, z0+sz*(fd/2-0.3), fw-0.9, .36, .12, BEAM, false, false);
    for(const sx of [-1,1]) for(const sz of [-1,1])
      addBox(x0+sx*(fw/2-0.1), y, z0+sz*(fd/2-0.1), .34, FH-0.25, .34, BEAM, false, false);

    // windows, in whichever pattern the seed picked
    const ww = winStyle===1 ? 3.0 : winStyle===2 ? 1.3 : 2.2;
    const wh = winStyle===0 ? 2.1 : 1.4;
    const win=(wx,wz,a,b)=>{
      addBox(wx, y+1.4, wz, a, wh, b, GLASS, false, false);
      addBox(wx, y+1.4, wz, a+.22, .14, b+.06, BEAM, false, false);
      addBox(wx, y+1.4+wh, wz, a+.22, .14, b+.06, BEAM, false, false);
      addBox(wx, y+1.4, wz, .10, wh, b+.06, BEAM, false, false);
    };
    const nBack = Math.max(3, Math.round(fw/(ww+3.2)));
    for(let i=0;i<nBack;i++){
      const off = -fw/2 + fw/(nBack+1)*(i+1);
      win(x0+off, z0-fd/2+0.02, ww, .10);
      if(f>0) win(x0+off, z0+fd/2-0.02, ww, .10);
      if(winStyle===2){                          // paired: a second, narrower one
        win(x0+off+1.7, z0-fd/2+0.02, ww, .10);
        if(f>0) win(x0+off+1.7, z0+fd/2-0.02, ww, .10);
      }
    }
    const nSide = Math.max(2, Math.round(fd/(ww+3.0)));
    for(let i=0;i<nSide;i++){
      const off = -fd/2 + fd/(nSide+1)*(i+1);
      win(x0-fw/2+0.02, z0+off, .10, ww);
      win(x0+fw/2-0.02, z0+off, .10, ww);
    }

    // the lift, in the back corner of every floor
    const sx0 = x0 - fw/2 + 3.4, sz0 = z0 - fd/2 + 3.2;
    const outx = sx0 + 1.2, outz = sz0 + 2.9;
    for(const d2 of [1,-1]){
      const px = sx0 + (d2>0 ? 0 : 2.4);
      const can = d2>0 ? f<FLOORS-1 : f>0;
      const col = !can ? 0x3a352c : d2>0 ? 0x4fd98f : 0xffb13f;
      addBox(px, y+0.02, sz0, 1.7, .08, 1.7, LIT(col), false, false);
      addBox(px, y+0.11, sz0, can?1.0:0.9, .05, can?0.26:0.9,
             M(0x12100e,{roughness:1}), false, false);   // the arrow, or a cross
      if(can) addBox(px + (d2>0?0:0), y+0.11, sz0 + d2*0.42, 0.42, .05, 0.42,
                     M(0x12100e,{roughness:1}), false, false);
      if(can) HOUSE.pads.push({fl:f, dir:d2, x:px, z:sz0, outx:outx, outz:outz});
    }
    // the shaft itself: four posts and a rail, so you can see where it is
    for(const sx of [-1,1]) for(const sz of [-1,1])
      addBox(sx0+1.2+sx*2.4, y, sz0+sz*1.3, .2, FH-0.25, .2, BEAM, false, false);
    addBox(sx0+1.2, y+1.05, sz0-1.3, 4.8, .12, .14, BEAM, false, false);

    // a rug, and on the ground floor the workbench
    addBox(x0, y+0.03, z0+1.2, 6.4, .04, 4.6, RUG, false, false);
    addBox(x0, y+0.05, z0+1.2, 5.4, .02, 3.6, M(0x8d4a3e,{roughness:1}), false, false);
    if(f===0){
      addBox(x0+fw/2-3.0, y, z0-fd/2+1.0, 5.0, .95, 1.0, PLANK, true);
      for(const sx of [-1,1])
        addBox(x0+fw/2-3.0+sx*2.2, y, z0-fd/2+1.0, .18, .95, .18, BEAM, false, false);
    }
    if(f===FLOORS-1){                            // the lookout gets a table and a scope
      addBox(x0+fw/2-5.0, y, z0+fd/2-4.0, 2.6, .85, 1.8, PLANK, true);
      addBox(x0+fw/2-5.0, y+0.85, z0+fd/2-4.0, 2.2, .06, 1.4,
             M(0x3f5a6a,{roughness:.8}), false, false);
      addBox(x0-fw/2+4.0, y, z0+fd/2-3.0, .22, 1.3, .22, BEAM, false, false);
      addBox(x0-fw/2+4.0, y+1.3, z0+fd/2-3.0, .34, .34, 2.2,
             M(0x2f3a44,{roughness:.5,metalness:.6}), false, false);
    }

    // a lamp on every floor, so upstairs is not a cave
    const pl=new THREE.PointLight(0xffd0a0, 1.25, 26, 2);
    pl.position.set(x0, y+FH-1.0, z0);
    scene.add(pl);

    SOLID_FL = null;

    // a balcony, on the storey and side the seed picked. outside the wall, so it
    // is something to look at rather than something to fall off.
    if(f===balcFl){
      SOLID_FL = f;
      const bw = balcSide<2 ? fw*0.55 : 2.2, bd = balcSide<2 ? 2.2 : fd*0.55;
      const bx = balcSide===2 ? x0-fw/2-1.1 : balcSide===3 ? x0+fw/2+1.1 : x0;
      const bz = balcSide===0 ? z0-fd/2-1.1 : balcSide===1 ? z0+fd/2+1.1 : z0;
      addBox(bx, y, bz, bw, .16, bd, PLANK, false, false);
      addBox(bx, y+0.16, bz, bw, 1.0, .1, BEAM, false, false);
      for(const sx of [-1,1])
        addBox(bx+sx*bw/2, y+0.16, bz, .1, 1.0, bd, BEAM, false, false);
      SOLID_FL = null;
    }
  }

  /* ---- the roof, in whichever shape the seed picked ---- */
  SOLID_FL = FLOORS-1;
  const topIns = insets[FLOORS-1];
  const tw = W - topIns*2, td = D - topIns*2;
  if(roofKind===0){                              // pitched
    const PITCH=2.6, steps=8;
    for(let i=0;i<steps;i++){
      const fr=i/steps;
      addBox(x0, H + fr*PITCH, z0, (tw+1.6)*(1-fr*0.92), PITCH/steps+0.06,
             td+1.6, ROOF, false, false);
    }
    addBox(x0, H+PITCH, z0, .5, .28, td+1.8, BEAM, false, false);
  }else if(roofKind===1){                        // flat, with a parapet to look over
    addBox(x0, H, z0, tw+1.2, .3, td+1.2, ROOF, false, false);
    for(const sz of [-1,1]) addBox(x0, H+0.3, z0+sz*(td/2+0.4), tw+1.2, 1.0, .3, BEAM, false, false);
    for(const sx of [-1,1]) addBox(x0+sx*(tw/2+0.4), H+0.3, z0, .3, 1.0, td+1.2, BEAM, false, false);
  }else{                                         // hipped, pulling in both ways
    const PITCH=2.4, steps=7;
    for(let i=0;i<steps;i++){
      const fr=i/steps;
      addBox(x0, H + fr*PITCH, z0, (tw+1.6)*(1-fr*0.88),
             PITCH/steps+0.06, (td+1.6)*(1-fr*0.88), ROOF, false, false);
    }
  }
  // a chimney, and sometimes a little tower on a corner
  addBox(x0+chimSide*(tw/2-2.4), H-1.0, z0-td/2+2.4, 1.3, 4.6, 1.3, STONE, false, false);
  addBox(x0+chimSide*(tw/2-2.4), H+3.6, z0-td/2+2.4, 1.6, .25, 1.6, STONE, false, false);
  if(towerOn){
    addBox(x0-chimSide*(tw/2-2.6), H, z0+td/2-2.6, 3.0, 4.2, 3.0, WALL, false, false);
    addBox(x0-chimSide*(tw/2-2.6), H+1.6, z0+td/2-2.6, 3.2, 1.2, .12, GLASS, false, false);
    for(let i=0;i<5;i++)
      addBox(x0-chimSide*(tw/2-2.6), H+4.2+i*0.38, z0+td/2-2.6,
             3.4*(1-i/5), .42, 3.4*(1-i/5), ROOF, false, false);
  }

  SOLID_FL = null;

  /* ---- the front door, the porch and the sign ---- */
  SOLID_FL = 0;
  addBox(x0, FH-0.55, z0+D/2+1.3, door+2.6, .22, 2.8, ROOF, false, false);
  for(const sx of [-1,1])
    addBox(x0+sx*(door/2+1.0), 0, z0+D/2+2.5, .22, FH-0.55, .22, BEAM, true);
  addBox(x0, 0.02, z0+D/2+1.6, door+2.0, .10, 2.6, STONE, false, false);
  for(const sx of [-1,1]){
    addBox(x0+sx*(door/2+0.55), 2.3, z0+D/2+0.35, .26,.34,.26,
      M(0xffd9a0,{emissive:0xffb020,emissiveIntensity:1.6}), false, false);
    addBox(x0+sx*(door/2+0.55), 2.68, z0+D/2+0.35, .32,.10,.32, BEAM, false, false);
  }
  addBox(x0, FH-1.5, z0+D/2+0.35, 3.2, .62, .12, BEAM, false, false);
  addBox(x0, FH-1.5, z0+D/2+0.42, 2.8, .36, .04,
    M(0xffd23f,{emissive:0xffa815,emissiveIntensity:.7}), false, false);
  SOLID_FL = null;

  const porch=new THREE.PointLight(0xffc488, 0.9, 14, 2);
  porch.position.set(x0, FH-1.0, z0+D/2+1.6);
  scene.add(porch);

  // the airfield belongs to the house, so if the house moves it is laid out again
  RUNWAY.on=false;
  HOUSE.refresh=()=>refreshHouse();
  refreshHouse();

  for(let i=HIDE.length-1;i>=0;i--){
    if(Math.abs(HIDE[i].x-x0)<W/2 && Math.abs(HIDE[i].z-z0)<D/2) HIDE.splice(i,1);
  }
  return HOUSE;
}
