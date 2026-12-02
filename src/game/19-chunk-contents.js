/* ---- what one square of land holds, out beyond the built world ---- */
function fillChunk(cx, cz, rand){
  const ox = cx*CH, oz = cz*CH;
  const at = () => [ox + rand()*CH, oz + rand()*CH];
  const homeward = Math.hypot(ox+CH/2, oz+CH/2);

  if(MAP==='island'){
    // scrub, boulders, and the odd abandoned place
    const trees = 10 + ((rand()*14)|0);
    for(let i=0;i<trees;i++){
      const [x,z]=at();
      if(inWater(x,z)) continue;
      const h=rnd2(rand,3.4,7.5);
      addBox(x,0,z, rnd2(rand,.34,.6), h, rnd2(rand,.34,.6), CH_TRUNK, true);
      addBox(x,h*0.82,z, rnd2(rand,2.4,4.2), rnd2(rand,1.6,2.8), rnd2(rand,2.4,4.2),
             CH_LEAF, false, false);
    }
    for(let i=0;i<6;i++){
      const [x,z]=at();
      if(inWater(x,z)) continue;
      addBox(x,0,z, rnd2(rand,1.0,3.0), rnd2(rand,.7,2.0), rnd2(rand,1.0,3.0),
             CH_ROCK, true);
    }
    if(rand()<0.55){
      const [x,z]=at();
      if(!inWater(x,z)) chunkHouse(x,z, rnd2(rand,7,13), rnd2(rand,6,11), rand);
    }
    if(rand()<0.22){
      const [x,z]=at();
      if(!inWater(x,z))
        for(let k=0;k<7;k++)
          addBox(x+rnd2(rand,-9,9),0,z+rnd2(rand,-9,9), rnd2(rand,1.2,3),
                 rnd2(rand,.5,1.8), rnd2(rand,1.2,3), CH_ROCK, true);
    }
  } else {
    // city blocks, laid on the same grid as the middle of the map
    const BLK=44, ROAD=16, STEP=BLK+ROAD;
    for(let bx=ox; bx<ox+CH; bx+=STEP){
      for(let bz=oz; bz<oz+CH; bz+=STEP){
        const gx=Math.round(bx/STEP)*STEP + BLK/2;
        const gz=Math.round(bz/STEP)*STEP + BLK/2;
        if(gx<ox || gx>=ox+CH || gz<oz || gz>=oz+CH) continue;
        const roll=rand();
        if(roll<0.12) continue;                       // an empty lot
        // the further out you go, the lower it gets. the city thins out.
        const fade = Math.max(0.35, 1 - homeward/5200);
        const tall = (MAP==='depot' ? rnd2(rand,4,9) : rnd2(rand,8,34)) * fade;
        const w=BLK*rnd2(rand,.55,.92), d=BLK*rnd2(rand,.55,.92);
        addBox(gx,0,gz,w,tall,d, WALL_MATS[(rand()*WALL_MATS.length)|0], true, true);
        if(tall>14) addBox(gx,tall,gz,w*1.03,.8,d*1.03,capMat,false,false);
        if(rand()<0.5)
          HIDE.push({x:gx+(rand()<.5?-1:1)*(w/2+ROAD*.35), z:gz+rnd2(rand,-d/3,d/3)});
      }
    }
    for(let i=0;i<10;i++){
      const [x,z]=at();
      if(rand()<.5) addBox(x,0,z,.22,rnd2(rand,3.5,5.5),.22,beamMat,true);
      else addBox(x,0,z,rnd2(rand,1.6,2.4),rnd2(rand,.9,1.4),rnd2(rand,3,4.5),rubMat,true);
    }
  }
  // something worth walking out for
  if(rand()<0.5){ const [x,z]=at(); HIDE.push({x,z}); }
}
function rnd2(rand,a,b){ return a + rand()*(b-a); }
function chunkHouse(x,z,w,d,rand){
  const H=rnd2(rand,3.0,4.4), t=0.4;
  const WALLM = WALL_MATS[(rand()*WALL_MATS.length)|0];
  addBox(x,0,z-d/2,w,H,t,WALLM,true);
  addBox(x-w/2,0,z,t,H,d,WALLM,true);
  addBox(x+w/2,0,z,t,H,d,WALLM,true);
  const door=2.2, side=(w-door)/2;
  addBox(x-(door/2+side/2),0,z+d/2,side,H,t,WALLM,true);
  addBox(x+(door/2+side/2),0,z+d/2,side,H,t,WALLM,true);
  addBox(x,H,z,w+0.8,.3,d+0.8,capMat,false,false);
  HIDE.push({x:x, z:z});
}
