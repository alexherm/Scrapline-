/* ---- rig helpers: every joint is a pivot so limbs rotate from the right place ---- */
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{}));
function piece(geo,mat,x,y,z){
  const m=new THREE.Mesh(geo,mat); m.position.set(x||0,y||0,z||0); m.castShadow=true; return m;
}
function joint(x,y,z){const g=new THREE.Group(); g.position.set(x||0,y||0,z||0); return g;}

const SKIN=M(0xe0ab82,{roughness:.76}), COAT=M(0xd9622b,{roughness:.85}),
      DENIM=M(0x3d444f,{roughness:.92}), BOOT=M(0x2a2723,{roughness:.98}),
      CANVAS=M(0x6b5a3e,{roughness:1}),  METAL=M(0x33302b,{roughness:.5,metalness:.45}),
      PBOOT=M(0x2a2723,{roughness:.98});

function dressHat(g,type,o){
  while(g.children.length) g.remove(g.children[0]);
  if(type==='cap'){
    g.add(piece(new THREE.BoxGeometry(.36,.11,.36),o.trou,0,.46,0));
    g.add(piece(new THREE.BoxGeometry(.32,.06,.16),o.trou,0,.41,-.24));
  } else if(type==='beanie'){
    g.add(piece(new THREE.BoxGeometry(.35,.18,.35),o.kit,0,.45,0));
  } else if(type==='hood'){
    g.add(piece(new THREE.BoxGeometry(.41,.41,.41),o.coat,0,.29,.03));
    g.add(piece(new THREE.BoxGeometry(.26,.13,.06),o.trou,0,.26,-.20));
  } else if(type==='brim'){
    g.add(piece(new THREE.BoxGeometry(.34,.16,.34),o.kit,0,.47,0));
    g.add(piece(new THREE.BoxGeometry(.66,.04,.66),o.kit,0,.40,0));
  } else if(type==='helm'){
    g.add(piece(new THREE.BoxGeometry(.40,.23,.40),METAL,0,.46,0));
    g.add(piece(new THREE.BoxGeometry(.45,.05,.31),METAL,0,.355,-.02));
    g.add(piece(new THREE.BoxGeometry(.10,.07,.43),METAL,0,.585,0));
  } else if(type==='band'){
    g.add(piece(new THREE.BoxGeometry(.34,.07,.34),o.coat,0,.42,0));
  }
}

const EYE=M(0x231a14,{roughness:.32});
const HAIRS=[M(0x2b2119,{roughness:.86}),M(0x4a3524,{roughness:.86}),
             M(0x6d5334,{roughness:.86}),M(0x1c1713,{roughness:.86}),
             M(0x8a7554,{roughness:.86}),M(0x5a5a5a,{roughness:.86})];
const PLATE=M(0x6b7079,{roughness:.42,metalness:.72});
const STRAP=M(0x33302b,{roughness:.9});
function dressArmour(g,tier){
  while(g.children.length) g.remove(g.children[0]);
  if(tier==='light'||tier==='medium'||tier==='heavy'){
    g.add(piece(new THREE.BoxGeometry(.50,.42,.34),PLATE,0,.48,-.01));   // chest plate
    g.add(piece(new THREE.BoxGeometry(.44,.07,.32),STRAP,0,.24,-.01));   // belt
  }
  if(tier==='medium'||tier==='heavy'){
    g.add(piece(new THREE.BoxGeometry(.20,.13,.30),PLATE,-.235,.665,0)); // pauldrons
    g.add(piece(new THREE.BoxGeometry(.20,.13,.30),PLATE, .235,.665,0));
    g.add(piece(new THREE.BoxGeometry(.42,.14,.32),PLATE,0,.66,-.01));   // upper chest
  }
  if(tier==='heavy'){
    g.add(piece(new THREE.BoxGeometry(.56,.48,.40),PLATE,0,.48,-.01));   // thicker slab
    g.add(piece(new THREE.BoxGeometry(.30,.15,.30),PLATE,0,.80,-.01));   // high collar
    g.add(piece(new THREE.BoxGeometry(.22,.24,.20),PLATE,-.12,-.02,-.04)); // thigh plates
    g.add(piece(new THREE.BoxGeometry(.22,.24,.20),PLATE, .12,-.02,-.04));
  }
}

/* one humanoid rig. everyone in the world is this, dressed differently. */