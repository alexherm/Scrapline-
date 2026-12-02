/* ============ actions ============ */
function usePatch(){
  if(P.patches<=0){ feed('no patches left','var(--dim)'); return; }
  if(P.hp>=P.maxhp){ feed('you are already fine','var(--dim)'); return; }
  P.patches--; P.hp=Math.min(P.maxhp,P.hp+38); sfx.pick();
  sparks(new THREE.Vector3(P.x,1.3,P.z),0x6fd08c,12);
  feed('patched up  +38 hull','#6fd08c');
}
function equip(g){
  P.gun=g; P.ammo=g.cap; heldGun.visible=true;
  heldGun.scale.set(1,1,.72+Math.min(g.cap,50)/58);
}
function takeChest(c){
  c.open=true; P.chests++;
  c.lid.rotation.x=1.72; c.halo.visible=false;              // swings back on the hinge
  const r=RARITY[c.gun.rar], col='#'+r.col.toString(16).padStart(6,'0');
  sparks(new THREE.Vector3(c.x,1.1,c.z), r.col, 16);
  const sc=gainScrap(3+((R()*7)|0)); addScore(50); goalTick('chest'); sfx.pick();
  if(R()<.32){ P.patches++; feed('med patch in the crate','#6fd08c'); }
  if(!P.gun || c.gun.cap>=P.gun.cap){ equip(c.gun);
    feed(`picked up ${c.gun.name}  +${sc} scrap`, col); }
  else if(c.gun.id===P.gun.id){ P.ammo+=Math.ceil(c.gun.cap/2);
    feed(`+${Math.ceil(c.gun.cap/2)} rounds, +${sc} scrap`,'#8ad'); }
  else feed(`left the ${c.gun.name.toLowerCase()}  +${sc} scrap`,'var(--dim)');
}
function crackBox(m){
  m.open=true; m.lid.rotation.x=1.75;
  m.ring.visible=false; m.beam.visible=false;
  const amt=Math.round(rnd(m.t.min,m.t.max));
  const amtGot=gainScrap(amt); addScore(Math.round(amt*1.5)); goalTick('box'); sfx.cell();
  const hex='#'+m.t.col.toString(16).padStart(6,'0');
  sparks(new THREE.Vector3(m.x,1.0,m.z), m.t.col, 28);
  feed(`${m.t.name} cracked  +${amtGot} scrap`, hex);
  let heard=0;                                    // metal on metal carries
  for(const n of npcs){
    if(n.hp<=0 || Math.hypot(n.x-m.x,n.z-m.z)>m.t.loud) continue;
    if(n.kind==='raider'){ n.state='chase'; n.tx=m.x; n.tz=m.z; n.aim=1; heard++; }
    else { n.state='flee'; n.scared=4; }
  }
  if(heard) feed(heard===1?'something heard that':heard+' of them heard that','var(--warn)');
}
function interact(){
  if(CAR && CAR.inside){
    // In the air, E flies it down for you and puts you out on the ground.
    // Press it again to call the landing off and take the controls back.
    if(CAR.air && CAR.y > 3){
      if(CAR.landing){
        CAR.landing=false;
        feed('landing called off','var(--dim)');
      } else {
        CAR.landing=true;
        feed('bringing it down. hold on.','#ffd23f');
        caption('[ coming in to land ]','#ffd23f');
      }
      return;
    }
    exitCar(); return;
  }
  if(enterCar()) return;
  for(const m of mates)
    if(m.hp<=0 && Math.hypot(P.x-m.x,P.z-m.z)<3.4){
      m.hp=45; m.down=0;
      m.rig.hips.position.y=.92; m.rig.torso.rotation.x=0; m.rig.neck.rotation.x=0;
      m.rig.lL.hp.rotation.x=0; m.rig.lL.kn.rotation.x=0;
      m.rig.lR.hp.rotation.x=0; m.rig.lR.kn.rotation.x=0;
      sparks(new THREE.Vector3(m.x,1.2,m.z),0x7fb6d8,14);
      feed(m.name+' is back up','#7fb6d8');
      return;
    }
  for(const m of money)
    if(!m.open && Math.hypot(P.x-m.x,P.z-m.z)<3.5){ crackBox(m); return; }

  for(const c of chests)
    if(!c.open && Math.hypot(P.x-c.x,P.z-c.z)<3.2){ takeChest(c); return; }

  for(const n of npcs){
    if(n.kind!=='trader' || n.hp<=0) continue;
    if(Math.hypot(P.x-n.x,P.z-n.z)>3.8) continue;
    if(P.rep<0){ feed('she has heard what you have been doing','var(--warn)'); return; }
    if(P.scrap<n.price){ feed(`${n.price} scrap. you have ${P.scrap}`,'var(--dim)'); return; }
    P.scrap-=n.price; equip(n.stock);
    feed(`traded for ${n.stock.name}`,'#4ff0e0');
    sparks(new THREE.Vector3(n.x,1.4,n.z),0x4ff0e0,12);
    n.stock=rollGun(); n.price=priceOf(n.stock);
    return;
  }
}

const _f=new THREE.Vector3(), _o=new THREE.Vector3();
// Pulls a near miss onto the target. Off by default, and it only helps when you
// are already close, so it never takes the shot away from you.
function aimHelp(origin, dir){
  const lvl=OPT('assist');
  if(!lvl) return dir;
  const slack = lvl===1 ? 0.045 : 0.085;
  let best=null, bestDot=Math.cos(slack);
  for(const n of npcs){
    if(n.kind!=='raider' || n.hp<=0) continue;
    const dx=n.x-origin.x, dy=1.15-origin.y, dz=n.z-origin.z;
    const len=Math.hypot(dx,dy,dz);
    if(len<1 || len>60) continue;
    const dot=(dx*dir.x + dy*dir.y + dz*dir.z)/len;
    if(dot>bestDot){ bestDot=dot; best={x:dx/len,y:dy/len,z:dz/len}; }
  }
  return best ? new THREE.Vector3(best.x,best.y,best.z) : dir;
}
function fire(){
  if(!P.gun) return;
  if(P.ammo<=0){ P.cd=.35; sfx.dry(); caption('[ empty ]', CB.danger());
    feed('dry','var(--warn)'); return; }
  P.ammo--; P.cd=P.gun.cd * (1 - (SAVE.quick||0)*0.08);

  camera.getWorldDirection(_f);
  _f.x+=rnd(-P.gun.spread,P.gun.spread);
  _f.y+=rnd(-P.gun.spread,P.gun.spread);
  _f.z+=rnd(-P.gun.spread,P.gun.spread);
  _f.normalize();
  _o.copy(camera.position);
  const helped = aimHelp(_o, _f);          // nudges a near miss onto the target
  _f.copy(helped);

  ray.set(_o,_f); ray.far=180;
  const targets=[...colliderMeshes, ...npcs.filter(n=>n.hp>0).map(n=>n.hitbox)];
  const hits=ray.intersectObjects(targets,false);
  const end = hits.length ? hits[0].point : _o.clone().addScaledVector(_f,170);

  heldGun.getWorldPosition(_o);
  tracer(_o.clone(), end, 0xffd9a0);
  netShot(end.x,end.z);
  muzzle.position.copy(_o); muzzle.intensity=11; P.kick=.42;
  // heavier, slower guns shove the camera harder. it is most of why a gun feels like one.
  const punch = (P.gun.dmg/46) * (P.gun.cd/.4);
  P.recoil = Math.min(.09, (P.recoil||0) + .012 + punch*.012);
  P.shake  = Math.min(.5,  (P.shake||0)  + .06 + punch*.05);
  sfx.shot(P.gun.cap);
  sparks(_o.clone(),0xffd9a0,2);

  if(hits.length){
    const who=npcs.find(n=>n.hp>0 && n.hitbox===hits[0].object);
    if(who){
      damagePerson(who,P.gun.dmg,end);
      hitMark(); sfx.hit(who.x,who.z);
      popDamage(end, String(P.gun.dmg), who.hp<=0 ? '#6fd08c' : '#ffd9a0');
    } else { sparks(end,0xcccccc,4); sfx.thud(end.x,end.z); }
  }
  // noise draws attention, and the big guns are the loudest
  for(const n of npcs){
    if(n.hp<=0 || Math.hypot(n.x-P.x,n.z-P.z)>P.gun.loud) continue;
    if(n.kind==='raider'){ n.state='chase'; n.tx=P.x; n.tz=P.z; }
    else { n.state='flee'; n.scared=4; }        // everyone else runs from gunfire
  }
}

function damagePerson(n,d,at,byMate){
  if(n.hp<=0) return;
  n.hp-=d;
  n.flinch=Math.min(.22, .10 + d*.0022);   // a hit knocks them off their stride
  sparks(at,0xd8b48a,5);                       // dust off a coat, nothing worse
  if(n.kind==='raider'){ n.state='chase'; n.tx=P.x; n.tz=P.z; }
  else { n.state='flee'; n.scared=7; }
  if(n.hp<=0){
    n.hp=0; n.down=0.001; n.hitbox.visible=false;
    sfx.down(n.x,n.z);
    if(n.kind==='raider'){
      // it leaves its scrap behind. you have to go out and get it.
      const sc=(8+((R()*9)|0)) * (n.elite?3:1);
      dropScrap(n.x, n.z, sc, (byMate?70:110) * (n.elite?3:1));
      P.rep+=1;
      n.fade=1.0;                              // start crumbling
      goalTick('raider');
      if(n.elite){
        banner('BRUTE DOWN','3x SCRAP AND SCORE','#ff5f6d');
        popDamage(new THREE.Vector3(n.x,2.3,n.z),'BRUTE DOWN','#ff5f6d');
      }
      let extra='';
      if(R()<.45){ P.patches++; extra=' + patch'; }
      feed(`${n.T?n.T.label.toLowerCase():'zombie'} put down  \u00b7  ${sc} scrap on the ground${extra}`,'#6fd08c');
    } else {
      dropScrap(n.x, n.z, 3+((R()*4)|0), 0); P.rep-=3;
      addScore(-160);
      feed(`you jumped a ${n.kind}. standing -3  score -160`,'var(--warn)');
    }
  }
}
let hurtT=0, splashT=0;
let WINDT=0;
const SWAYERS=[];
const DREAD={t:0};

