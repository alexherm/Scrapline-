/* ============ loop ============ */
const clock=new THREE.Clock();
function tick(){
  requestAnimationFrame(tick);
  const dt=Math.min(.05,clock.getDelta());
  pollPad(dt);
  if(!over && started && !kitOpen && !paused) update(dt);
  updateCam(dt);
  decorate(dt);
  drawFrame();
  hud();
}

function update(dt){
  /* look — arrow keys always work, mouse is a bonus */
  if(K.arrowleft)  yaw  += 2.3*dt;
  if(K.arrowright) yaw  -= 2.3*dt;
  if(K.arrowup)    pitch = clamp(pitch+1.5*dt,-0.85,0.62);
  if(K.arrowdown)  pitch = clamp(pitch-1.5*dt,-0.85,0.62);

  /* move relative to where you're looking */
  const fx=-Math.sin(yaw), fz=-Math.cos(yaw);
  const rx= Math.cos(yaw), rz=-Math.sin(yaw);
  let mx=0,mz=0, sprint=!!K.shift;
  if(K.w){mx+=fx;mz+=fz} if(K.s){mx-=fx;mz-=fz}
  if(K.d){mx+=rx;mz+=rz} if(K.a){mx-=rx;mz-=rz}
  if(PAD.on && PAD.move){                       // left stick
    const L=Math.hypot(PAD.move.x,PAD.move.y);
    if(L>0.05){
      mx += (fx*(-PAD.move.y) + rx*PAD.move.x);
      mz += (fz*(-PAD.move.y) + rz*PAD.move.x);
      if(L>0.9) sprint=true;
    }
  }
  if(T.move){                                   // left thumb
    const sx=T.move.x-T.move.ox, sy=T.move.y-T.move.oy;
    const L=Math.hypot(sx,sy);
    if(L>10){
      const amt=Math.min(1,L/78), ux=sx/L, uy=sy/L;
      mx += (fx*(-uy) + rx*ux)*amt;
      mz += (fz*(-uy) + rz*ux)*amt;
      if(amt>0.86) sprint=true;                 // push it right out to run
    }
  }
  const len=Math.hypot(mx,mz); P.moving = len>0;
  const wading = inWater(P.x,P.z);
  const spd = (sprint?9.4:5.6) * (wading?.42:1) * (P.armSpd||1)
                * (1 + (SAVE.light||0)*0.05);
  if(P.downed){
    P.bleed -= dt;
    if(!mates.some(m=>m.hp>0)){ P.downed=false; finish(false,'They dragged you down.'); return; }
    if(P.bleed<=0){ P.downed=false; finish(false,'You bled out before anyone reached you.'); return; }
  }
  RUN_T -= dt;
  for(const at of [300,60,30,10])
    if(RUN_T<=at && !runWarned[at]){
      runWarned[at]=true;
      const m=at>=60 ? (at/60)+(at===60?' MINUTE':' MINUTES') : at+' SECONDS';
      banner('LAST BOAT', m+' LEFT', at<=60?'#ff5f6d':'#ffb020');
      sfx.contract();
    }
  if(RUN_T<=0){
    RUN_T=0;
    finish(false,'The last boat left without you.');
    return;
  }
  P.regen=Math.max(0,P.regen-dt);
  if(P.regen<=0 && P.arm<P.armMax) P.arm=Math.min(P.armMax,P.arm+dt*9);
  const crawl = P.downed ? .22 : 1;            // you can drag yourself a little
  if(CAR && CAR.inside) { mx=0; mz=0; }        // the car does the moving now
  if(len>0){ mx/=len; mz/=len; slide(P,P.x+mx*spd*crawl*dt,P.z+mz*spd*crawl*dt,.55); }

  updateChunks(); updateLift(dt); updateRain(dt);
  updateCar(dt); updateBombs(dt); updateFighters(dt); updateDrops(dt); updateCaps(dt);
  HILLS.position.set(P.x,0,P.z);                 // the far hills stay far
  clouds.position.set(P.x,175,P.z);
  updateMotes(dt); updateCases(dt);
  // a low pulse under everything that rises the more of them are on you
  DREAD.t-=dt;
  if(DREAD.t<=0){
    let near=0;
    for(const n of npcs)
      if(n.kind==='raider' && n.hp>0 && n.state==='chase'
         && Math.hypot(n.x-P.x,n.z-P.z)<26) near++;
    DREAD.t = near ? Math.max(.45, 1.5 - near*0.18) : 2.2;
    if(near>=2 && started && !over){
      sTone(46,34,.30,Math.min(.22,.07+near*.035),'sine');
      caption('[ '+near+' closing in ]', CB.danger());
    }
  }
  updateMates(dt); updatePets(dt); updateRemotes(dt); netPush(dt);
  updateDay(dt);
  sun.position.set(P.x+SUNDIR.x, SUNDIR.y, P.z+SUNDIR.z);   // shadow map rides with you
  sun.target.position.set(P.x,0,P.z);
  oceanMat.uniforms.uTime.value = performance.now()/1000;
  // while you are driving you are in the seat, not jogging along inside the bonnet
  avatar.visible = !(CAR && CAR.inside);
  avatar.position.set(P.x,P.y||0,P.z);
  avatar.rotation.y = yaw;

  /* ---- procedural animation: no keyframes, all driven by what you're doing ---- */
  const moving = len>0;
  const lastStep=Math.floor(walkPhase/Math.PI);
  walkPhase += dt*(moving ? spd*1.5 : 0);
  if(moving && Math.floor(walkPhase/Math.PI)!==lastStep) sfx.step();
  const sw=Math.sin(walkPhase), amp=moving?1:0;

  RIG.lL.hp.rotation.x =  sw*.62*amp;
  RIG.lR.hp.rotation.x = -sw*.62*amp;
  RIG.lL.kn.rotation.x = -Math.max(0,-sw)*.95*amp;
  RIG.lR.kn.rotation.x = -Math.max(0, sw)*.95*amp;
  RIG.hips.position.y  = .92 + Math.abs(Math.cos(walkPhase))*.045*amp*(OPT('motion')?0:1);
  RIG.torso.rotation.y = -sw*.09*amp;
  RIG.neck.rotation.x  = -pitch*.35;
  const br=1+Math.sin(performance.now()/1100)*.012;     // chest rises and falls
  RIG.torso.scale.set(br,1,br);

  P.kick = (P.kick||0) * Math.pow(.0009,dt);
  if(P.recoil){                                  // muzzle climbs, then settles back
    pitch = clamp(pitch + P.recoil, -0.85, 0.62);
    P.recoil *= Math.pow(.004, dt);
    if(P.recoil<.0008) P.recoil=0;
  }
  P.shake = (P.shake||0) * Math.pow(.008, dt);
  if(P.gun){
    // +X rotation swings a limb FORWARD. ~PI/2 is level, so this is a rifle stance.
    const a=1.52 + pitch*.85 + P.kick*.5, el=-.34;
    RIG.aR.sh.rotation.set(a,0,-.14);   RIG.aR.el.rotation.set(el,0,0);
    RIG.aL.sh.rotation.set(a-.06,0,.5); RIG.aL.el.rotation.set(el-.3,0,0);
    // the wrist cancels the arm's rotation so the barrel always points downrange
    heldGun.rotation.x = pitch - a - el;
    RIG.torso.rotation.x = pitch*.14 - P.kick*.2;
  } else {
    RIG.aR.sh.rotation.set(-sw*.5*amp,0,-.08);
    RIG.aL.sh.rotation.set( sw*.5*amp,0, .08);
    RIG.aR.el.rotation.set(-.2,0,0); RIG.aL.el.rotation.set(-.2,0,0);
    RIG.torso.rotation.x = 0;
  }

  /* fire */
  P.cd-=dt;
  if((firing || K[' ']) && P.cd<=0 && !P.downed) fire();

  /* chests + cells */
  let msg=null;
  for(const m of mates) if(m.hp<=0 && Math.hypot(P.x-m.x,P.z-m.z)<3.4){
    msg=`[ E ]   HELP ${m.name} UP`; break; }
  if(!msg) for(const m of money) if(!m.open && Math.hypot(P.x-m.x,P.z-m.z)<3.5){
    msg=`[ E ]   ${m.t.name}   \u00b7   LOUD`; break; }
  if(!msg) for(const c of chests) if(!c.open && Math.hypot(P.x-c.x,P.z-c.z)<3.2){
    msg=`[ E ]   ${RARITY[c.gun.rar].label.toUpperCase()} CHEST`; break; }
  if(!msg) for(const n of npcs){
    if(n.kind!=='trader'||n.hp<=0) continue;
    if(Math.hypot(P.x-n.x,P.z-n.z)>3.8) continue;
    msg = P.rep<0 ? 'SHE WON\u2019T DEAL WITH YOU'
                  : `[ E ]   ${n.stock.name}   \u00b7   ${n.price} SCRAP`;
    break;
  }
  const pr=document.getElementById('prompt');
  pr.classList.toggle('on',!!msg);
  if(msg) pr.textContent=msg;

  for(const c of cells) if(!c.got && Math.hypot(P.x-c.x,P.z-c.z)<2.6){
    c.got=true; P.cells++; c.g.visible=false; addScore(300); goalTick('cell'); sfx.cell();
    sparks(new THREE.Vector3(c.x,1.2,c.z),0xffd23f,22);
    feed(`cell secured  ${P.cells}/3`,'#ffd23f');
  }
  if(P.cells===3){
    exitRing.material.color.setHex(0xffd23f); exitRing.material.opacity=.95;
    if(Math.hypot(P.x-EX.x,P.z-EX.z)<3.6) finish(true, P.rep<0
      ? 'You got out. Nobody out here will talk to you again.'
      : 'You made it off the line.');
  }

  /* scrappers */
  for(const n of npcs){
    /* already gave up: hands up, sits down, stays put */
    if(n.hp<=0){
      if(n.kind==='raider'){
        n.rest=(n.rest||0)+dt;
        // crumple, sink, gone. no bodies left lying around the island.
        n.fade = (n.fade===undefined ? 1 : n.fade) - dt*0.55;
        const ff = Math.max(0, n.fade);
        n.g.visible = ff > 0.02;
        n.g.position.set(n.x, -1.7*(1-ff), n.z);
        n.g.rotation.z = (1-ff)*1.4;
        { const sc=(n.T?n.T.scale:1)*(0.55+ff*0.45), b=n.build||{tall:1,wide:1};
          n.g.scale.set(sc*b.wide, sc*b.tall, sc*b.wide); }
        if(n.rest>18){                          // gets back up somewhere else
          const sp=spotNear(P.x,P.z, isNight()?58:72, isNight()?150:190, 8);
          n.x=sp.x; n.z=sp.z; n.hp=n.max||KIND.raider.hp; n.down=0; n.rest=0;
          n.fade=1; n.g.visible=true; n.g.position.y=0;
          n.g.rotation.z=0;
          { const sc=n.T?n.T.scale:1, b=n.build||{tall:1,wide:1};
            n.g.scale.set(sc*b.wide, sc*b.tall, sc*b.wide); }
          n.state='wander'; n.t=0; n.scared=0; n.aim=0; n.hitbox.visible=true;
          n.rig.hips.position.y=.92;
          n.rig.torso.rotation.x=0; n.rig.neck.rotation.x=0;
          n.rig.lL.hp.rotation.x=0; n.rig.lL.kn.rotation.x=0;
          n.rig.lR.hp.rotation.x=0; n.rig.lR.kn.rotation.x=0;
          n.rig.aL.sh.rotation.set(0,0,0); n.rig.aR.sh.rotation.set(0,0,0);
          n.g.position.set(n.x,0,n.z);
          continue;
        }
      }
      if(n.down>0 && n.down<1){
        n.down=Math.min(1,n.down+dt*2.6);
        const e=1-Math.pow(1-n.down,3);
        n.rig.hips.position.y  = .92 - e*.44;
        n.rig.lL.hp.rotation.x = e*1.5;  n.rig.lL.kn.rotation.x = -e*2.1;
        n.rig.lR.hp.rotation.x = e*1.5;  n.rig.lR.kn.rotation.x = -e*2.1;
        n.rig.aL.sh.rotation.set(e*2.85,0,-.45);
        n.rig.aR.sh.rotation.set(e*2.85,0, .45);
        n.rig.aL.el.rotation.set(0,0,0); n.rig.aR.el.rotation.set(0,0,0);
        n.rig.neck.rotation.x  = e*.35;
        n.rig.torso.rotation.x = e*.22;
      }
      continue;
    }

    n.t-=dt; n.cd-=dt; n.scared=Math.max(0,n.scared-dt);
    n.flinch=Math.max(0,(n.flinch||0)-dt);
    if(n.kind==='raider' && n.hp>0){
      n.moan=(n.moan===undefined? rnd(1,9) : n.moan) - dt;
      if(n.moan<=0){
        n.moan = n.state==='chase' ? rnd(1.6,3.4) : rnd(6,14);
        if(Math.hypot(n.x-P.x,n.z-P.z) < 55){
          sfx.groan(n.x,n.z);
          if(Math.hypot(n.x-P.x,n.z-P.z) < 22) caption('[ groaning nearby ]','#9a8f7c');
        }
      }
    }
    let tgx=P.x, tgz=P.z, tgm=null, tgp=null;   // who is this one actually after?
    if(n.kind==='raider'){
      let bd=Math.hypot(P.x-n.x,P.z-n.z);
      for(const mm of mates){
        if(mm.hp<=0) continue;
        const md=Math.hypot(mm.x-n.x,mm.z-n.z);
        if(md<bd){ bd=md; tgx=mm.x; tgz=mm.z; tgm=mm; }
      }
      for(const pp of pets){                      // a dog at your ankles draws fire
        if(pp.hp<=0) continue;
        const pd=Math.hypot(pp.x-n.x,pp.z-n.z);
        if(pd<bd){ bd=pd; tgx=pp.x; tgz=pp.z; tgm=null; tgp=pp; }
      }
    }
    const dx=tgx-n.x, dz=tgz-n.z, d=Math.hypot(dx,dz);
    let da=Math.atan2(-dx,-dz)-n.yaw;
    while(da> Math.PI)da-=TAU; while(da<-Math.PI)da+=TAU;
    const sight = (n.T ? n.T.sight : 46) * (1 - (SAVE.quiet||0)*0.08);
    // upstairs in your own house, or airborne, you are out of reach and out of sight
    const upstairs = ((P.fl||0) > 0 || flying()) && tgm===null && tgp===null;
    const seen = !upstairs && d<sight && Math.abs(da)<0.8 && los(n.x,n.z,tgx,tgz);

    /* --- decide: same situation, three different reactions --- */
    if(n.kind==='raider'){
      if(seen){
        if(n.state!=='chase'){
          n.aim=1.0;                            // beat to react before the first shot
          sfx.shriek(n.x,n.z);                  // it has seen you, and it tells the others
          caption('[ a shriek, close ]', CB.danger());
          n.moan=rnd(1.2,2.2);
        }
        n.state='chase'; n.tx=tgx; n.tz=tgz;
      }
      else if(n.state==='chase' && d>72){ n.state='wander'; n.t=0; }
      else if(n.state==='chase'){
        // Once it is locked on it keeps tracking you even while facing the wrong
        // way. Without this a zombie beside you can never turn round, because
        // turning needs "seen" and "seen" needs it to already be facing you.
        n.tx=tgx; n.tz=tgz;
      }
      n.aim=Math.max(0,(n.aim||0)-dt);
    } else {
      if(n.scared>0) n.state='flee';
      else if(n.state==='flee'){ n.state = n.kind==='trader' ? 'stand' : 'wander'; n.t=0; }
    }
    if(n.state==='wander' && n.t<=0){ const sp=spotNear(n.x,n.z,10,70,5); n.tx=sp.x; n.tz=sp.z; n.t=rnd(5,12); }
    if(n.state==='flee'){ n.tx=n.x-dx*3; n.tz=n.z-dz*3; }

    /* --- move --- */
    const want = n.state==='stand' ? Math.atan2(-dx,-dz)            // trader turns to face you
                                   : Math.atan2(-(n.tx-n.x),-(n.tz-n.z));
    let wa=want-n.yaw; while(wa>Math.PI)wa-=TAU; while(wa<-Math.PI)wa+=TAU;
    n.yaw += wa*Math.min(1, dt*(n.state==='chase'||n.state==='flee'?5:1.9));

    const base = n.T ? n.T.speed : KIND[n.kind].speed;
    let mv=0;
    if(n.state==='chase'){
      const keep = n.T ? n.T.keep : 0;
      if(keep && d < keep){                     // a marksman wants air between you
        mv = base; n.yaw += Math.PI;            // turn and back off
      } else {
        mv = d > ((n.T && n.T.melee) ? 1.6 : 11) ? base : 0;
      }
      n.strafe = (n.strafe||0) - dt;            // and nobody walks at you in a straight line
      if(n.strafe<=0){ n.strafe=rnd(.8,2.2); n.sdir=-(n.sdir||1); }
      if(mv>0 && d<34 && !(n.flinch>0))           // not while they are reeling
        slide(n, n.x-Math.cos(n.yaw)*(n.sdir||1)*base*.45*dt,
                 n.z+Math.sin(n.yaw)*(n.sdir||1)*base*.45*dt, .6);
    }
    else if(n.state==='flee')   mv = base*1.15;
    else if(n.state==='wander') mv = base*.42;
    if(n.flinch>0){ mv=0; n.cd=Math.max(n.cd,.22); }   // staggered by the hit
    if(mv>0){
      if(inWater(n.x,n.z)) mv*=.42;                 // everyone slows in the water
      slide(n, n.x-Math.sin(n.yaw)*mv*dt, n.z-Math.cos(n.yaw)*mv*dt, .6);
      n.walk += dt*mv*1.7;
    }
    if(n.state==='wander' && Math.hypot(n.tx-n.x,n.tz-n.z)<2.5) n.t=0;

    /* --- animate --- */
    n.g.position.set(n.x,0,n.z); n.g.rotation.y=n.yaw;
    const L=n.rig.lL, Rg=n.rig.lR, sw=Math.sin(n.walk), amp=mv>0?1:0;
    L.hp.rotation.x  =  sw*.55*amp;
    Rg.hp.rotation.x = -sw*.55*amp;
    L.kn.rotation.x  = -Math.max(0,-sw)*.85*amp;
    Rg.kn.rotation.x = -Math.max(0, sw)*.85*amp;
    n.rig.hips.position.y  = .92 + Math.abs(Math.cos(n.walk))*.045*amp;
    const nb=1+Math.sin(performance.now()/1100 + n.yaw)*.012;
    n.rig.torso.scale.set(nb,1,nb);
    n.rig.torso.rotation.y = -sw*.09*amp;
    n.rig.torso.rotation.x = (n.flinch||0)*1.6;       // rocked backwards
    n.rig.neck.rotation.y  = (n.state==='chase'||n.state==='stand')
      ? clamp(-da,-1,1)*.55 : Math.sin(n.walk*.3)*.4;

    if(n.kind==='raider'){                            // arms out, always
      n.swing=Math.max(0,(n.swing||0)-dt);
      const reach = n.state==='chase' ? 1.0 : .55;
      const lunge = n.swing>0 ? .55 : 0;
      n.rig.aR.sh.rotation.set(1.30*reach+lunge,0,-.30+Math.sin(n.walk)*.10);
      n.rig.aL.sh.rotation.set(1.30*reach+lunge,0, .30-Math.sin(n.walk)*.10);
      n.rig.aR.el.rotation.set(-.55+lunge*.4,0,0);
      n.rig.aL.el.rotation.set(-.55+lunge*.4,0,0);
      n.rig.torso.rotation.z = Math.sin(n.walk*.5)*.11;   // lurching
      n.rig.neck.rotation.z = Math.sin(n.walk*.37)*.22;   // head lolling
    } else if(n.state==='flee'){                        // arms pumping, panicked
      n.rig.aR.sh.rotation.set(-sw*.95*amp,0,-.30);
      n.rig.aL.sh.rotation.set( sw*.95*amp,0, .30);
      n.rig.aR.el.rotation.set(-.95,0,0); n.rig.aL.el.rotation.set(-.95,0,0);
    } else {                                            // easy stroll
      n.rig.aR.sh.rotation.set(-sw*.45*amp,0,-.06);
      n.rig.aL.sh.rotation.set( sw*.45*amp,0, .06);
      n.rig.aR.el.rotation.set(-.2,0,0); n.rig.aL.el.rotation.set(-.2,0,0);
    }

    if(n.kind==='raider' && n.state==='chase' && n.cd<=0 && n.aim<=0 && seen && d<(n.T?n.T.range:44)){
      n.cd = n.T ? n.T.cd : 1.5;
      const mel = n.T && n.T.melee;
      if(mel){
        n.swing=.3;                              // a lunge, not a shot
        sfx.thud(n.x,n.z);
        sparks(new THREE.Vector3(tgx,1.3,tgz),0x8fa07c,4);
      } else {
        tracer(new THREE.Vector3(n.x,1.5,n.z),
               new THREE.Vector3(tgx+rnd(-.8,.8),1.3,tgz+rnd(-.8,.8)), 0x9fd04a);
        sfx.enemyShot(n.x,n.z);
      }
      if(R() < (n.T?n.T.acc:.66) - (n.T&&n.T.melee?0:d*.009)){
        const hit = n.T ? n.T.dmg : 9;
        if(tgp) hurtPet(tgp,hit);
        else if(tgm) hurtMate(tgm,hit);
        else { hurtP(hit, true); showHurtFrom(n.x,n.z); }   // from the ground
      }
    }
  }
}
