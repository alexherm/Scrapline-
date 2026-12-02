/* ---- houses: roof long gone, a doorway you can walk through, windows you can't ---- */
function wallRun(ax,az,len,horiz,h,t,mat,open){
  if(!open){ addBox(ax,0,az, horiz?len:t, h, horiz?t:len, mat, true); return; }
  const ow=Math.min(open.w,len-1.2), seg=(len-ow)/2, off=(seg+ow)/2;
  const W1=horiz?seg:t, D1=horiz?t:seg;
  addBox(horiz?ax-off:ax, 0, horiz?az:az-off, W1,h,D1, mat, true);
  addBox(horiz?ax+off:ax, 0, horiz?az:az+off, W1,h,D1, mat, true);
  const WO=horiz?ow:t, DO=horiz?t:ow;
  if(open.type==='window'){
    addBox(ax,0,az, WO,0.95,DO, mat, true);                       // sill blocks you
    if(h>2.2) addBox(ax,2.15,az, WO,h-2.15,DO, mat, false, true); // lintel does not
  } else if(h>2.35){
    addBox(ax,2.3,az, WO,h-2.3,DO, mat, false, true);             // door head
  }
}
function house(cx,cz,w,d){
  if(Math.hypot(cx,cz)>AREA-16) return;
  if(nearRiver(cx,cz,Math.max(w,d)/2+7)) return;
  for(const s of solids)
    if(Math.abs(cx-s.x)<s.hw+w/2+5 && Math.abs(cz-s.z)<s.hd+d/2+5) return;

  const h=rnd(3.0,4.2), t=0.5, hw=w/2, hd=d/2;
  const mat=WALL_MATS[(R()*WALL_MATS.length)|0];
  addBox(cx,-0.05,cz, w+.9,.2,d+.9, slabMat, false, false);       // foundation

  const door=(R()*4)|0, op=[];
  for(let k=0;k<4;k++)
    op.push(k===door ? {type:'door',w:1.8}
                     : (R()<.65 ? {type:'window',w:rnd(1.1,1.9)} : null));
  wallRun(cx, cz-hd, w, true,  h*(R()<.22?rnd(.4,.7):1), t, mat, op[0]);
  wallRun(cx, cz+hd, w, true,  h*(R()<.22?rnd(.4,.7):1), t, mat, op[1]);
  wallRun(cx-hw, cz, d, false, h*(R()<.22?rnd(.4,.7):1), t, mat, op[2]);
  wallRun(cx+hw, cz, d, false, h*(R()<.22?rnd(.4,.7):1), t, mat, op[3]);

  const beams=Math.max(3,Math.round(d/1.35));               // roof caved in years ago
  for(let k=0;k<beams;k++){
    if(R()<.38) continue;
    addBox(cx, h+.04, cz-hd+(k+.5)*(d/beams), w+.6,.16,.24, beamMat, false, false);
  }
  for(let k=0;k<3;k++) if(R()<.5)
    addBox(cx+rnd(-hw*.6,hw*.6), h+.2, cz+rnd(-hd*.6,hd*.6),
           rnd(1,2.4),.1,rnd(.8,1.8), beamMat, false, false);
  if(R()<.55){                                              // chimney still standing
    const sx=cx+(R()<.5?-1:1)*(hw-.35);
    addBox(sx,0,cz+rnd(-hd*.5,hd*.5), .85,h+rnd(1.2,2.4),.85, mat, true);
  }
  for(let k=0;k<4;k++)                                      // rubble on the floor
    addBox(cx+rnd(-hw*.72,hw*.72),0,cz+rnd(-hd*.72,hd*.72),
           rnd(.4,1.1),rnd(.2,.6),rnd(.4,1.1), rubMat, false, false);
  for(let k=0;k<2;k++)                                      // worth searching inside
    HIDE.push({x:cx+rnd(-hw*.55,hw*.55), z:cz+rnd(-hd*.55,hd*.55)});
  for(let k=0;k<5;k++) if(R()<.45){                         // leaning fence posts
    const a=rnd(0,TAU), rr=Math.max(hw,hd)+rnd(2,5);
    const p=addBox(cx+Math.cos(a)*rr,0,cz+Math.sin(a)*rr,.16,rnd(.9,1.5),.16,
      beamMat,false,false);
    p.rotation.z=rnd(-.35,.35); p.rotation.x=rnd(-.3,.3);
  }
}

function genIsland(){
  for(let i=0;i<24;i++)
    house(rnd(-AREA+30,AREA-30), rnd(-AREA+30,AREA-30), rnd(7,13), rnd(6,11));
  for(let i=0;i<9;i++)  ruin(rnd(-AREA+45,AREA-45), rnd(-AREA+45,AREA-45), rnd(16,30));
  for(let i=0;i<30;i++) building(rnd(-AREA,AREA),rnd(-AREA,AREA),rnd(3,10),rnd(3,10),rnd(2.5,7));
}

/* a city block grid. long avenues you can be shot down, alleys you can slip through. */
function genGrid(){
  const BLK=44, ROAD=16, STEP=BLK+ROAD;
  const lo=-AREA+STEP*0.5;
  for(let bx=lo; bx<AREA-BLK; bx+=STEP){
    for(let bz=lo; bz<AREA-BLK; bz+=STEP){
      const cx=bx+BLK/2, cz=bz+BLK/2;
      const roll=R();
      if(roll<.12){                                   // empty lot, rubble and a fence
        for(let k=0;k<7;k++)
          addBox(cx+rnd(-BLK/2,BLK/2),0,cz+rnd(-BLK/2,BLK/2),
            rnd(1.2,3),rnd(.5,1.6),rnd(1.2,3),rubMat,true);
        HIDE.push({x:cx+rnd(-12,12), z:cz+rnd(-12,12)});
        continue;
      }
      if(roll<.30){                                   // low block, a few shopfronts
        for(let k=0;k<2;k++){
          const w=BLK*rnd(.35,.48), d=BLK*rnd(.6,.9);
          building(cx+(k?1:-1)*BLK*.24, cz, w, d, rnd(5,9));
        }
        HIDE.push({x:cx, z:cz+BLK*.6});
        continue;
      }
      // a tower, or two stuck together
      const tall=rnd(12,34);
      const w=BLK*rnd(.62,.94), d=BLK*rnd(.62,.94);
      building(cx,cz,w,d,tall);
      if(R()<.45) building(cx+rnd(-BLK*.3,BLK*.3), cz+rnd(-BLK*.3,BLK*.3),
                           BLK*rnd(.3,.5), BLK*rnd(.3,.5), tall*rnd(.5,.85));
      // alley behind, worth searching
      HIDE.push({x:cx+(R()<.5?-1:1)*(w/2+ROAD*.35), z:cz+rnd(-BLK*.3,BLK*.3)});
      if(R()<.5) HIDE.push({x:cx+rnd(-BLK*.3,BLK*.3), z:cz+(R()<.5?-1:1)*(d/2+ROAD*.35)});
    }
  }
  for(let i=0;i<70;i++){                              // street furniture
    const x=rnd(-AREA+6,AREA-6), z=rnd(-AREA+6,AREA-6);
    if(!free(x,z,3)) continue;
    if(R()<.45) addBox(x,0,z,.22,rnd(3.5,5.5),.22,beamMat,true);     // lamp post
    else addBox(x,0,z,rnd(1.6,2.4),rnd(.9,1.4),rnd(3,4.5),rubMat,true); // wrecked car
  }
  for(const sx of [-1,1]){                            // the city keeps going, you don't
    building(sx*(AREA+6),0,14,AREA*2+40,rnd(26,40));
    building(0,sx*(AREA+6),AREA*2+40,14,rnd(26,40));
  }
}

/* one enormous shed. racking, stacked crates, roof pillars, no sky to speak of. */
function genDepot(){
  const W=AREA-6;
  const shell=(x,z,w,d,h)=>addBox(x,0,z,w,h,d,WALL_MATS[0],true);
  shell(0,-W,W*2,3,14); shell(0,W,W*2,3,14);          // outer walls
  shell(-W,0,3,W*2,14); shell(W,0,3,W*2,14);
  for(let i=0;i<3;i++){                               // loading bays punched in one wall
    const bx=-W*.5+i*W*.5;
    addBox(bx,0,-W,10,.4,4,rubMat,false,false);
  }

  const AISLE=13, RACK=5;
  let row=0;
  for(let z=-W+18; z<W-18; z+=AISLE+RACK){
    row++;
    const gapAt = rnd(-W*.6,W*.6);                    // a way through, once per row
    for(let x=-W+10; x<W-10; x+=rnd(15,26)){
      const len=rnd(9,17);
      if(Math.abs(x-gapAt)<11) continue;
      addBox(x,0,z,len,rnd(3.6,6.5),RACK,WALL_MATS[2],true);   // racking
      if(R()<.6) addBox(x+rnd(-3,3),0,z+RACK*.75,rnd(1,2.2),rnd(.8,2),rnd(1,2),rubMat,true);
      if(R()<.5) HIDE.push({x:x+rnd(-4,4), z:z+RACK*.9});
    }
  }
  for(let px=-W+26; px<W-20; px+=34)                  // roof pillars
    for(let pz=-W+26; pz<W-20; pz+=34)
      addBox(px,0,pz,1.5,13,1.5,WALL_MATS[0],true);

  for(let i=0;i<40;i++){                              // pallets and stacked crates
    const x=rnd(-W+10,W-10), z=rnd(-W+10,W-10);
    if(!free(x,z,3)) continue;
    const st=1+((R()*3)|0);
    for(let k=0;k<st;k++)
      addBox(x,k*1.05,z,rnd(1.3,2),1,rnd(1.3,2),k?rubMat:beamMat,k===0);
    if(R()<.5) HIDE.push({x:x+rnd(-2.5,2.5), z:z+rnd(-2.5,2.5)});
  }
  for(let i=0;i<7;i++){                               // a few dead forklifts
    const x=rnd(-W+12,W-12), z=rnd(-W+12,W-12);
    if(!free(x,z,4)) continue;
    addBox(x,0,z,1.8,1.5,2.6,rubMat,true);
    addBox(x,1.5,z-.4,1.2,1.4,.3,beamMat,false,false);
  }
}

/* every block here is a real building. nothing about the layout is invented. */
let NYC_NOTE='';
/* Every structure on this map is a real Manhattan building. No filler, no props. */
function genNYC(){
  const A=AREA;
  let placed=0, tall=0, old=0, oldest=9999;
  for(const b of NYC_DATA){
    const [x,z,w,d,h,yr]=b;
    if(Math.abs(x)>A-4 || Math.abs(z)>A-4) continue;
    addBox(x,0,z,w,h,d,WALL_MATS[(R()*WALL_MATS.length)|0],true,true);
    if(h>14) addBox(x,h,z,w*1.03,.8,d*1.03,capMat,false,false);      // parapet
    if(h>60){                                                         // crown on the towers
      addBox(x,h+.8,z,w*.42,Math.min(18,h*.08),d*.42,capMat,false,false);
      tall++;
    }
    placed++;
    if(yr>1700){ if(yr<1930) old++; if(yr<oldest) oldest=yr; }
    // the gaps between real buildings are the only cover there is
    if(R()<.34) HIDE.push({x:x+(R()<.5?-1:1)*(w/2+rnd(3,7)), z:z+rnd(-d/3,d/3)});
    if(R()<.26) HIDE.push({x:x+rnd(-w/3,w/3), z:z+(R()<.5?-1:1)*(d/2+rnd(3,7))});
  }
  // the rest of Midtown, out to the horizon. you cannot reach it, it is just there.
  const cut = TIER==='desktop' ? 26 : TIER==='tablet' ? 45 : 70;
  const skyMat = new THREE.MeshStandardMaterial({color:0x5a616b,roughness:.95});
  let sky=0;
  for(const b of NYC_FAR){
    const [x,z,w,d,h]=b;
    if(h < cut) continue;
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),skyMat);
    m.position.set(x,h/2,z); m.castShadow=false; m.receiveShadow=false;
    scene.add(m); sky++;
  }
  NYC_NOTE = placed+' real buildings around you, '+sky+
    ' more on the skyline. '+tall+' towers over 60m. oldest dates to '+oldest+'.';
}

/* ============ your house ============ */
/* Everything you own, standing in one room. Walk in and look at it. */
let HOUSE=null;