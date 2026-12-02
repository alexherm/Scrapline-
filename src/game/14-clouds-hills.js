/* ---- sun, clouds, layered hills ---- */
const sunDisc=new THREE.Mesh(new THREE.SphereGeometry(30,18,14),
  new THREE.MeshBasicMaterial({color:0xffeec4,fog:false}));
sunDisc.position.set(-70*6.5, 52*6.5, 44*6.5); scene.add(sunDisc);

const cloudTex=makeTex(drawClouds,512,3);
const clouds=new THREE.Mesh(new THREE.PlaneGeometry(3200,3200),
  new THREE.MeshBasicMaterial({map:cloudTex,transparent:true,opacity:.6,
    depthWrite:false,fog:false,side:THREE.DoubleSide}));
clouds.rotation.x=-Math.PI/2; clouds.position.y=175; scene.add(clouds);

const HILLS = new THREE.Group(); scene.add(HILLS);   // backdrop, rides with you
if(MAP==='island'){ // three depths of hill, paler and bluer as they recede
  const layers=[
    {n:22, d:[350,430], h:[14,34],  r:[34,70],  c:0x47543a},
    {n:30, d:[470,610], h:[30,72],  r:[56,115], c:0x56543f},
    {n:36, d:[680,900], h:[60,135], r:[90,180], c:0x67697a},
  ];
  for(const L of layers){
    const mat=new THREE.MeshStandardMaterial({color:L.c,roughness:1,flatShading:true});
    for(let i=0;i<L.n;i++){
      const a=(i/L.n)*TAU+rnd(-.08,.08), d=rnd(L.d[0],L.d[1]);
      const h=rnd(L.h[0],L.h[1]), rr=rnd(L.r[0],L.r[1]);
      const m=new THREE.Mesh(new THREE.ConeGeometry(rr,h,ri(5,8),1),mat);
      m.position.set(Math.cos(a)*d, h/2-10, Math.sin(a)*d);
      m.rotation.y=rnd(0,TAU); m.scale.x=rnd(.8,1.4);
      HILLS.add(m);
    }
  }
}

/* ============ world ============ */
const AREA = M0.area;
const solids = [];
const colliderMeshes = [];

const HIDE = [];      // corners, interiors, undergrowth
const capMat  = new THREE.MeshStandardMaterial({color:0x50493e,roughness:1});
const slabMat = new THREE.MeshStandardMaterial({color:0x6a6357,roughness:1});
const beamMat = new THREE.MeshStandardMaterial({color:0x4b3a26,roughness:1});
const rubMat  = new THREE.MeshStandardMaterial({color:0x5c564a,roughness:1});

// solid = blocks walking. ray = blocks bullets and line of sight.