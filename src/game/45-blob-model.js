/* ---- the blob itself ---- */
const pets=[];
function buildBlob(def){
  const st=petStats(def);
  const g=new THREE.Group();
  const bodyMat=new THREE.MeshStandardMaterial({
    color:def.col, emissive:def.col, emissiveIntensity:.85,
    roughness:.28, metalness:.1, transparent:true, opacity:.92});
  const core=new THREE.Group(); g.add(core);
  const blob=(r,x,y,z,sx,sy,sz)=>{
    const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),bodyMat);
    m.position.set(x||0,y||0,z||0); m.scale.set(sx||1,sy||1,sz||1);
    m.castShadow=true; core.add(m); return m;
  };
  const F=def.form||'orb';
  if(F==='tall')      blob(.30,0,.05,0,.78,1.45,.78);
  else if(F==='squat')blob(.30,0,-.04,0,1.30,.70,1.20);
  else if(F==='drop'){ blob(.29,0,-.03,0,1,1,1);
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.22,.38,12),bodyMat);
    tip.position.y=.34; tip.castShadow=true; core.add(tip); }
  else if(F==='split'){ blob(.215,-.17,0,0); blob(.215,.17,0,0); blob(.16,0,-.02,0,1,.8,1); }
  else if(F==='ring'){ blob(.17,0,0,0);
    const tor=new THREE.Mesh(new THREE.TorusGeometry(.30,.095,10,22),bodyMat);
    tor.rotation.x=Math.PI/2.6; tor.castShadow=true; core.add(tor); }
  else if(F==='spiky'){ blob(.26,0,0,0);
    for(let k=0;k<9;k++){
      const sp=new THREE.Mesh(new THREE.ConeGeometry(.07,.24,5),bodyMat);
      const a=(k/9)*TAU, yv=Math.sin(k*2.1)*.22;
      sp.position.set(Math.cos(a)*.26,yv,Math.sin(a)*.26);
      sp.rotation.set(Math.PI/2,0,-a); sp.castShadow=true; core.add(sp); } }
  else if(F==='crystal'){
    const cm=new THREE.Mesh(new THREE.OctahedronGeometry(.36,0),bodyMat);
    cm.scale.set(.85,1.15,.85); cm.castShadow=true; core.add(cm); }
  else if(F==='coil'){ for(let k=0;k<5;k++)
      blob(.17-k*.016, Math.sin(k*1.3)*.10, -.22+k*.115, Math.cos(k*1.3)*.10); }
  else if(F==='moon'){ blob(.30,0,0,0);
    const bite=new THREE.Mesh(new THREE.SphereGeometry(.21,14,10),
      new THREE.MeshBasicMaterial({color:0x0a0c10}));
    bite.position.set(.20,.10,-.16); core.add(bite); }
  else                blob(.30,0,0,0);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(.40,16,12),
    new THREE.MeshBasicMaterial({color:def.col,transparent:true,opacity:.14,
      depthWrite:false}));
  g.add(glow);
  const eyeMat=new THREE.MeshStandardMaterial({color:0x14100c,roughness:.2});
  const nEyes=def.eyes||2;
  const spots = nEyes===1 ? [[0,.06]] : nEyes===2 ? [[-.105,.055],[.105,.055]]
                                                  : [[-.13,.02],[0,.11],[.13,.02]];
  for(const [ex,ey] of spots){
    const r = nEyes===3 ? .042 : nEyes===1 ? .072 : .052;
    const e=new THREE.Mesh(new THREE.SphereGeometry(r,12,9),eyeMat);
    e.position.set(ex,ey,-.255); e.scale.set(1,1.25,.6); g.add(e);
    const sh=new THREE.Mesh(new THREE.SphereGeometry(r*.34,8,6),
      new THREE.MeshBasicMaterial({color:0xffffff}));
    sh.position.set(ex+r*.24,ey+r*.55,-.295); g.add(sh);
  }
  const trims=new THREE.Group(); g.add(trims);
  const tier = def.rar==='starter' ? 6 :
    ['common','uncommon','rare','epic','legend','mythic'].indexOf(def.rar);
  const trimMat=new THREE.MeshBasicMaterial({color:st.col,transparent:true,
    opacity:.75,side:THREE.DoubleSide,depthWrite:false});
  const motes=[];
  if(tier>=1){                                    // a ring
    const r=new THREE.Mesh(new THREE.TorusGeometry(.40,.018,6,24),trimMat);
    r.rotation.x=Math.PI/2.3; trims.add(r);
  }
  if(tier>=2) for(let k=0;k<3;k++){                // orbiting motes
    const m=new THREE.Mesh(new THREE.SphereGeometry(.052,8,6),
      new THREE.MeshBasicMaterial({color:st.col}));
    trims.add(m); motes.push(m);
  }
  if(tier>=3) for(let k=0;k<6;k++){                // shards
    const sp=new THREE.Mesh(new THREE.ConeGeometry(.055,.19,4),
      new THREE.MeshStandardMaterial({color:st.col,emissive:st.col,
        emissiveIntensity:.6,roughness:.3}));
    const a=(k/6)*TAU;
    sp.position.set(Math.cos(a)*.30,.12,Math.sin(a)*.30);
    sp.rotation.set(Math.PI,0,a); trims.add(sp);
  }
  if(tier>=4){                                     // halo
    const h=new THREE.Mesh(new THREE.TorusGeometry(.26,.028,8,26),
      new THREE.MeshBasicMaterial({color:st.col}));
    h.position.y=.42; h.rotation.x=Math.PI/2; trims.add(h);
  }
  if(tier>=5){                                     // second crossed ring
    const r2=new THREE.Mesh(new THREE.TorusGeometry(.46,.016,6,26),trimMat);
    r2.rotation.set(Math.PI/2.1,0,1.1); trims.add(r2);
  }
  return {g,core,glow,trims,motes,bodyMat,rainbow:!!def.rainbow};
}
function makePet(){
  const def=petById(SAVE.active);
  const st=petStats(def);
  const rig=buildBlob(def);
  rig.g.position.set(P.x,1.15,P.z); scene.add(rig.g);
  pets.length=0;
  pets.push({rig,g:rig.g,def,x:P.x,z:P.z,bob:R()*6,
    hp:st.hp,max:st.hp,dmg:st.dmg,cd:0,down:0,zap:0});
}
function petPower(){
  const st=petStats(petById(SAVE.active));
  return {dmg: Math.round((st.dmg + LV.level*2) * (1 + (SAVE.bond||0)*0.15)),
          max: st.hp + LV.level*6, label:st.label};
}
function updatePets(dt){
  const pw=petPower(), t=performance.now()/1000;
  for(const p of pets){
    p.max=pw.max; p.dmg=pw.dmg;
    p.bob+=dt;
    p.rig.core.rotation.y += dt*(p.def.form==='crystal'||p.def.form==='ring' ? .9 : .18);
    if(p.rig.rainbow){                             // slow hue cycle
      const h=(t*0.12)%1;
      p.rig.bodyMat.color.setHSL(h,.8,.62);
      p.rig.bodyMat.emissive.setHSL(h,.8,.5);
    }
    if(p.hp<=0){
      p.down+=dt;
      p.g.position.set(p.x,.32+Math.sin(p.bob*2)*.04,p.z);
      p.rig.glow.material.opacity=.05;
      p.rig.core.scale.setScalar(.6);
      if(p.down>14){ p.hp=p.max*.6; p.down=0; p.rig.core.scale.setScalar(1);
        feed(p.def.name+' pulled itself back together','#4ff0e0'); }
      continue;
    }
    p.rig.glow.material.opacity=.13+Math.sin(p.bob*2.2)*.05;
    p.cd-=dt; p.zap=Math.max(0,p.zap-dt);

    let tgt=null, best=19;
    for(const n of npcs){
      if(n.kind!=='raider'||n.hp<=0) continue;
      const d=Math.hypot(n.x-p.x,n.z-p.z);
      if(d<best){ best=d; tgt=n; }
    }
    let gx,gz,mv;
    if(tgt){
      gx=tgt.x; gz=tgt.z;
      mv = best>2.0 ? 10.5 : 0;
      if(best<2.6 && p.cd<=0){
        p.cd=1.15; p.zap=.28;
        damagePerson(tgt,p.dmg,new THREE.Vector3(tgt.x,1.1,tgt.z),true);
        sfx.zap(p.x,p.z);
        popDamage(new THREE.Vector3(tgt.x,1.3,tgt.z),String(p.dmg),'#4ff0e0');
        tracer(new THREE.Vector3(p.x,1.2,p.z),new THREE.Vector3(tgt.x,1.2,tgt.z),
               petStats(p.def).col);
        sparks(new THREE.Vector3(tgt.x,1.0,tgt.z),petStats(p.def).col,5);
      }
    } else {
      gx=P.x+Math.cos(yaw+1.35)*1.5; gz=P.z-Math.sin(yaw+1.35)*1.5;  // at your shoulder
      const gd=Math.hypot(gx-p.x,gz-p.z);
      mv = gd>.5 ? Math.min(gd>16?15:8.5, 2.2+gd*1.1) : 0;
    }
    if(mv>0){
      const a=Math.atan2(gx-p.x,gz-p.z);
      p.x+=Math.sin(a)*mv*dt; p.z+=Math.cos(a)*mv*dt;                // it floats over walls
      p.x=clamp(p.x,-SHORE,SHORE); p.z=clamp(p.z,-SHORE,SHORE);
    }
    const lift = p.zap>0 ? 1.55 : 1.15;
    p.g.position.set(p.x, lift+Math.sin(p.bob*2.1)*.13, p.z);
    p.g.rotation.y = Math.atan2(P.x-p.x,P.z-p.z)+Math.PI;
    p.rig.trims.rotation.y += dt*(p.zap>0?5:1.1);
    p.rig.core.scale.set(1+Math.sin(p.bob*2.1)*.05, 1-Math.sin(p.bob*2.1)*.05, 1);
    for(let k=0;k<p.rig.motes.length;k++){
      const a=t*1.8+(k/p.rig.motes.length)*TAU;
      p.rig.motes[k].position.set(Math.cos(a)*.46,Math.sin(a*1.3)*.2,Math.sin(a)*.46);
    }
  }
}
function hurtPet(p,d){
  if(p.hp<=0) return;
  p.hp-=d;
  sparks(new THREE.Vector3(p.x,1.1,p.z),petStats(p.def).col,3);
  if(p.hp<=0){ p.hp=0; p.down=0; feed(p.def.name+' scattered','var(--warn)'); }
}
