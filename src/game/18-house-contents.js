/* ---- what is on show, floor by floor ---- */
function refreshHouse(){
  if(!HOUSE) return;
  const {x:x0, z:z0, w:W, d:D} = HOUSE;
  for(const o of HOUSE.pets) scene.remove(o);
  HOUSE.pets.length=0;

  const PLINTH=M(0x5a5248,{roughness:.9});
  const put = o => { scene.add(o); HOUSE.pets.push(o); };
  // the lift corner is kept clear, so nothing is ever stacked on a pad
  const clearOfLift = (px,pz,f) => {
    const sx0 = x0 - W/2 + 3.4, sz0 = z0 - D/2 + 3.2;
    return !(Math.abs(px-(sx0+1.2))<4.4 && Math.abs(pz-sz0)<4.6);
  };

  // ---- floor 1, the kennel: every pet you have hatched, on its own plinth ----
  {
    const y=1*FH;
    const perRow=Math.max(6, Math.floor((W-4.0)/2.3));
    const rowsFit=Math.max(2, Math.floor((D-6.0)/2.1));
    const all=(SAVE.owned||[]).map(id=>petById(id)).filter(Boolean);
    const cap=Math.max(6, Math.round(perRow*rowsFit*DISP()));
    const owned=all.slice(-cap);
    let n=0;
    for(let i=0;i<owned.length && n<perRow*rowsFit;i++){
      const row=Math.floor(n/perRow), col=n%perRow;
      const px=x0 - W/2 + 2.2 + col*2.3;
      const pz=z0 - D/2 + 2.2 + row*2.1;
      if(!clearOfLift(px,pz,1)){ n++; i--; continue; }
      n++;
      const st=petStats(owned[i]);
      const base=new THREE.Mesh(new THREE.BoxGeometry(.9,.75,.9), PLINTH);
      base.position.set(px, y+.375, pz); base.castShadow=true; put(base);
      const rig=buildBlob(owned[i]);
      rig.g.position.set(px, y+1.5, pz); rig.g.scale.setScalar(.62); put(rig.g);
      const dot=new THREE.Mesh(new THREE.BoxGeometry(.5,.06,.06),
        M(st.col,{emissive:st.col,emissiveIntensity:1.1}));
      dot.position.set(px, y+.80, pz+.47); put(dot);
    }
  }

  // ---- floor 2, the trophy room: a plaque per upgrade, a cup per level ----
  {
    const y=2*FH;
    for(let i=0;i<KENNEL.length;i++){
      const u=KENNEL[i], lvl=SAVE[u.id]||0;
      const py=y + 2.9 - Math.floor(i/5)*0.95;
      const px=x0 - W/2 + 7.0 + (i%5)*1.5;
      for(let k=0;k<u.max;k++){
        const m=new THREE.Mesh(new THREE.BoxGeometry(.3,.1,.1),
          k<lvl ? M(0xffd23f,{emissive:0xffa815,emissiveIntensity:1.2})
                : M(0x3a352c,{roughness:.95}));
        m.position.set(px, py - k*0.17, z0 - D/2 + 0.3); put(m);
      }
    }
    const cups=Math.min(24, SAVE.bestLv||1);
    for(let i=0;i<cups;i++){
      const px=x0 - W/2 + 3.0 + (i%8)*2.4, pz=z0 + D/2 - 3.0 - Math.floor(i/8)*2.4;
      const base=new THREE.Mesh(new THREE.BoxGeometry(.7,.5,.7), PLINTH);
      base.position.set(px, y+.25, pz); put(base);
      const cup=new THREE.Mesh(new THREE.BoxGeometry(.5,.7,.5),
        M(0xffd23f,{emissive:0xffa815,emissiveIntensity:.5,metalness:.7,roughness:.3}));
      cup.position.set(px, y+.85, pz); cup.castShadow=true; put(cup);
    }
  }

  // ---- floor 3, the model room: a scale model of every vehicle that fits ----
  {
    const y=3*FH;
    const cols=Math.max(2, Math.floor((W-5.0)/3.4));
    const rows=Math.max(2, Math.floor((D-6.0)/4.2));
    const cap=Math.max(4, Math.round(cols*rows*DISP()));
    const list=parkedIds().slice(0, Math.min(cap, cols*rows))
                          .map(id=>vehById(id)).filter(Boolean);
    let n=0;
    for(let i=0;i<list.length;i++){
      const def=list[i];
      const col=n%cols, row=Math.floor(n/cols);
      const bx=x0 - W/2 + 3.0 + col*3.4;
      const bz=z0 - D/2 + 3.0 + row*4.2;
      if(!clearOfLift(bx,bz,3)){ n++; i--; continue; }
      n++;
      const pad=new THREE.Mesh(new THREE.BoxGeometry(2.6,.08,3.4),
        M(0x3f3a31,{roughness:.95}));
      pad.position.set(bx, y+.05, bz); put(pad);
      const mini = (def.fly||def.heli) ? buildPlane(def)
                 : def.bike ? buildBike(def)
                 : def.tank ? buildTank(def) : buildCar(def);
      mini.g.position.set(bx, y + .09 + (mini.stand||0)*0.42, bz);
      mini.g.scale.setScalar(0.42);
      mini.g.rotation.y = Math.PI/2;
      put(mini.g);
      if(SAVE.car===def.id){
        const lit=new THREE.Mesh(new THREE.BoxGeometry(2.6,.05,.08),
          M(0xffd23f,{emissive:0xffa815,emissiveIntensity:1.4}));
        lit.position.set(bx, y+.12, bz+1.75); put(lit);
      }
    }
  }
}

// what the board on the wall says when you stand in the doorway
function houseReport(){
  const owned=(SAVE.owned||[]).length;
  const bays=(SAVE.garage||[]).length;
  let ups=0, upMax=0;
  for(const u of KENNEL){ ups+=Math.min(SAVE[u.id]||0, u.max); upMax+=u.max; }
  return owned+'/'+PETS.length+' pets  \u00b7  '+bays+'/'+VEHICLES.length+' in the garage  \u00b7  '+
         ups+'/'+upMax+' upgrades  \u00b7  level '+(SAVE.level||1)+'  \u00b7  '+SAVE.bank+' banked';
}

const CH_TRUNK=new THREE.MeshStandardMaterial({color:0x4e3d2c,roughness:1});
const CH_LEAF =new THREE.MeshStandardMaterial({color:0x4a6b3c,roughness:1});
const CH_ROCK =new THREE.MeshStandardMaterial({color:0x76705f,roughness:1,flatShading:true});
