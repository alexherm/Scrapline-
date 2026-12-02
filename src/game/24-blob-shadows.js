/* ---- a soft patch of dark under everything, so nothing floats ---- */
let SHADOW_MAT = null;
function shadowMat(){
  if(SHADOW_MAT) return SHADOW_MAT;
  const c=document.createElement('canvas'); c.width=c.height=64;
  const g=c.getContext('2d');
  const grd=g.createRadialGradient(32,32,2,32,32,31);
  grd.addColorStop(0,'rgba(0,0,0,0.55)');
  grd.addColorStop(0.55,'rgba(0,0,0,0.22)');
  grd.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=grd; g.fillRect(0,0,64,64);
  SHADOW_MAT = new THREE.MeshBasicMaterial({ map:new THREE.CanvasTexture(c),
    transparent:true, depthWrite:false, opacity:.85 });
  return SHADOW_MAT;
}
function contactShadow(parent, size){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(size||1.5, size||1.5), shadowMat());
  m.rotation.x=-Math.PI/2;
  m.position.y=0.03;
  m.renderOrder=-1;
  parent.add(m);
  return m;
}

function buildHuman(o){
  const root=new THREE.Group();
  const hips=joint(0,.92,0); root.add(hips);
  const torso=joint(0,0,0); hips.add(torso);
  const detail = o.detail !== false;          // faces only where you'll see them

  // a torso is wider than it is deep, so every round part gets flattened
  function tube(rT,rB,len,mat,y,z,flat,seg){
    const m=new THREE.Mesh(new THREE.CylinderGeometry(rT,rB,len,seg||18),mat);
    m.position.set(0,y,z||0); m.scale.z=flat||1; m.castShadow=true; return m;
  }
  function ball(r,mat,x,y,z,sx,sy,sz){
    const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),mat);
    m.position.set(x||0,y||0,z||0);
    m.scale.set(sx||1,sy||1,sz||1); m.castShadow=true; return m;
  }

  torso.add(ball(.205,o.trou,0,-.10,0,1,.78,.76));         // seat, rounded off
  torso.add(tube(.205,.190,.26,o.trou,-.02,0,.76));        // pelvis
  torso.add(ball(.196,o.coat,0,.12,0,1,.80,.75));          // hip to waist blend
  torso.add(tube(.196,.196,.24,o.coat,.24,0,.74));         // waist
  torso.add(tube(.255,.200,.38,o.coat,.52,0,.72));         // ribcage flaring out
  torso.add(ball(.252,o.coat,0,.70,0,1,.62,.74));          // top of the chest, domed
  torso.add(ball(.118,o.coat,-.215,.655,0,1,1,.95));       // deltoids
  torso.add(ball(.118,o.coat, .215,.655,0,1,1,.95));

  const armG=new THREE.Group(); torso.add(armG);
  const packG=new THREE.Group(); torso.add(packG);
  if(o.pack){
    packG.add(ball(.19,o.kit,0,.46,.22,1.05,1.25,.62));    // soft and stuffed
    packG.add(ball(.10,o.kit,0,.70,.20,1.9,.55,.9));       // rolled mat on top
    const sL=tube(.034,.034,.48,o.kit,.50,-.15,1,8); sL.position.x=-.15; packG.add(sL);
    const sR=tube(.034,.034,.48,o.kit,.50,-.15,1,8); sR.position.x= .15; packG.add(sR);
    packG.scale.y = o.pack/.5;
  } else packG.visible=false;

  const neck=joint(0,.72,0); torso.add(neck);
  neck.add(tube(.072,.088,.15,o.skin,.05,0,1,10));         // neck
  const head=new THREE.Group(); head.position.y=.28; neck.add(head);
  head.add(ball(.130,o.skin,0,0,0,1,1.07,1.03));           // cranium
  head.add(ball(.112,o.skin,0,-.048,-.014,.94,.86,1.02));  // cheeks
  head.add(ball(.086,o.skin,0,-.092,-.026,.86,.72,.96));   // jaw and chin
  if(detail){
    head.add(ball(.026,o.skin,0,.012,-.118,.75,1.5,1.1));  // nose
    head.add(ball(.030,o.skin,-.058,.075,-.082,1.5,.45,.7)); // brows
    head.add(ball(.030,o.skin, .058,.075,-.082,1.5,.45,.7));
    head.add(ball(.019,EYE,-.048,.030,-.100,1,1,.65));     // eyes
    head.add(ball(.019,EYE, .048,.030,-.100,1,1,.65));
    head.add(ball(.038,o.skin,-.126,.005,.010,.42,1,.85)); // ears
    head.add(ball(.038,o.skin, .126,.005,.010,.42,1,.85));
  }
  // hair, a sphere cut off above the ears so it sits like a head of hair
  const hairMat = o.hair || HAIRS[0];
  const hair=new THREE.Mesh(
    new THREE.SphereGeometry(.140,20,14,0,TAU,0,Math.PI*0.66),hairMat);
  hair.position.set(0,.010,.004); hair.scale.set(1.02,1.10,1.05); hair.castShadow=true;
  head.add(hair);
  head.add(ball(.128,hairMat,0,-.016,.048,.98,.86,.70));   // back and nape
  if(detail){
    head.add(ball(.070,hairMat,-.106,.030,-.028,.55,.80,.95));  // over the ears
    head.add(ball(.070,hairMat, .106,.030,-.028,.55,.80,.95));
  }

  const hatG=new THREE.Group(); neck.add(hatG);
  dressHat(hatG,o.hat,o);

  function arm(side){
    const sh=joint(side*.215,.60,0); torso.add(sh);
    sh.add(tube(.078,.062,.40,o.coat,-.20,0,1,10));        // upper arm
    const el=joint(0,-.41,0); sh.add(el);
    el.add(ball(.062,o.coat,0,0,0));                       // elbow
    el.add(tube(.061,.048,.38,o.coat,-.19,0,1,10));        // forearm
    el.add(ball(.050,o.skin,0,-.385,0,.92,1.20,.72));      // hand
    el.add(ball(.034,o.skin,0,-.448,-.006,.86,.95,.78));   // fingers
    return {sh,el};
  }
  function leg(side){
    const hp=joint(side*.105,-.14,0); hips.add(hp);
    hp.add(tube(.115,.085,.46,o.trou,-.23,0,1,10));        // thigh
    const kn=joint(0,-.46,0); hp.add(kn);
    kn.add(ball(.083,o.trou,0,0,0));                       // knee
    kn.add(tube(.082,.055,.42,o.trou,-.21,0,1,10));        // calf
    kn.add(ball(.076,o.boot,0,-.40,-.01,1,.95,1.05));      // ankle
    kn.add(ball(.068,o.boot,0,-.435,-.055,.92,.62,2.0));   // foot
    kn.add(ball(.052,o.boot,0,-.442,-.155,.90,.52,.9));    // toe
    return {hp,kn};
  }
  return {root,hips,torso,neck,head,hair,hatG,packG,armG,
    aL:arm(-1),aR:arm(1),lL:leg(-1),lR:leg(1)};
}

const RIG=buildHuman({skin:SKIN,coat:COAT,trou:DENIM,boot:PBOOT,kit:CANVAS,hat:'none',pack:.5});
const avatar=RIG.root; scene.add(avatar);

/* gun sits in the right hand, so it inherits every arm animation for free */
const heldGun=new THREE.Group();
heldGun.add(piece(new THREE.BoxGeometry(.11,.13,.72),METAL,0,0,-.16));
heldGun.add(piece(new THREE.BoxGeometry(.09,.2,.12),METAL,0,-.14,.16));
heldGun.add(piece(new THREE.BoxGeometry(.07,.07,.2),M(0x55504a,{metalness:.5}),0,.09,-.34));
heldGun.position.set(0,-.5,-.12); heldGun.visible=false;
RIG.aR.el.add(heldGun);
let walkPhase=0;
