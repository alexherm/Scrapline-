/* ---- the ground. 24 km across, which at a run is about three quarters of an
       hour in a straight line, so there is no edge you are going to find. ---- */
const HALF = 12000;                                  // half the width of the land
const TILE = ((M0.area+60)*2)/M0.gRep;                // metres per texture tile
function groundSlab(cx,cz,w,h){
  const t=makeTex(GROUND_TEX,512,1);
  t.repeat.set(w/TILE, h/TILE);
  const gm=new THREE.MeshStandardMaterial({map:t,roughness:1,metalness:0});
  addDetail(gm, GROUND_TEX, 256, 1, 1.5);
  if(gm.normalMap) gm.normalMap.repeat.set(w/TILE, h/TILE);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), gm);
  m.rotation.x=-Math.PI/2; m.position.set(cx,0,cz); m.receiveShadow=true;
  scene.add(m); return m;
}
let island=null;
if(M0.water){
  // the island keeps its beach and its channel, then the mainland runs on past it
  const im=new THREE.MeshStandardMaterial(
    {map:makeTex(GROUND_TEX,512,M0.gRep),roughness:1,metalness:0});
  addDetail(im, GROUND_TEX, 256, M0.gRep, 1.5);
  island=new THREE.Mesh(new THREE.CircleGeometry(ISLE_R,96), im);
  island.rotation.x=-Math.PI/2; island.receiveShadow=true; scene.add(island);
  const band=HALF-SQ, off=SQ+band/2;
  groundSlab(0,-off, HALF*2, band);                   // north
  groundSlab(0, off, HALF*2, band);                   // south
  groundSlab(-off,0, band, SQ*2);                     // west
  groundSlab( off,0, band, SQ*2);                     // east
}else{
  island=groundSlab(0,0, HALF*2, HALF*2);
}

const beach=new THREE.Mesh(new THREE.RingGeometry(SHORE-6,ISLE_R+1,96),
  new THREE.MeshStandardMaterial({map:makeTex(drawSand,256,26),roughness:1}));
beach.rotation.x=-Math.PI/2; beach.position.y=0.05; beach.receiveShadow=true;
if(M0.water) scene.add(beach);

const oceanMat=new THREE.ShaderMaterial({
  uniforms:{
    uTime:{value:0},
    uShallow:{value:new THREE.Color(0x4e93a4)},
    uDeep:{value:new THREE.Color(0x143b52)},
    uFog:{value:new THREE.Color(0xd98f52)},
    uNear:{value:70}, uFar:{value:380},
    uSun:{value:new THREE.Vector3(-0.6,0.5,0.4)}, uLit:{value:1.0}
  },
  vertexShader:`varying vec3 vP;
    void main(){ vec4 w=modelMatrix*vec4(position,1.0); vP=w.xyz;
      gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader:`
    uniform float uTime, uNear, uFar, uLit;
    uniform vec3 uShallow,uDeep,uFog,uSun;
    varying vec3 vP;
    void main(){
      float w1=sin(vP.x*0.055 + uTime*0.7);
      float w2=sin(vP.z*0.072 - uTime*0.55);
      float w3=sin((vP.x+vP.z)*0.028 + uTime*1.05);
      float ripple=(w1+w2+w3)/3.0;
      // a surface normal from the same waves, so there is something to reflect off
      float e=0.6;
      float dx = cos(vP.x*0.055 + uTime*0.7)*0.055
               + cos((vP.x+vP.z)*0.028 + uTime*1.05)*0.028;
      float dz = -cos(vP.z*0.072 - uTime*0.55)*0.072
               + cos((vP.x+vP.z)*0.028 + uTime*1.05)*0.028;
      vec3 N = normalize(vec3(-dx*e, 1.0, -dz*e));
      vec3 V = normalize(cameraPosition - vP);
      vec3 L = normalize(uSun);
      float off = clamp((length(vP.xz)-260.0)/220.0, 0.0, 1.0);
      vec3 c = mix(uShallow, uDeep, smoothstep(0.0,0.85,off));
      c += ripple*0.045;
      // glancing light off water goes pale, which is most of what makes it read as water
      float fres = pow(1.0 - max(dot(N,V),0.0), 4.0);
      c = mix(c, vec3(0.74,0.86,0.95), fres*0.55*uLit);
      // and the sun lays a hard line of glitter across it
      float spec = pow(max(dot(reflect(-L,N), V), 0.0), 220.0);
      c += vec3(1.0,0.96,0.86) * spec * 2.2 * uLit;
      float surf = smoothstep(0.55,1.0,ripple);
      c = mix(c, vec3(0.86,0.93,0.94), surf*0.16*(1.0-off));
      c *= 0.30 + 0.70*uLit;
      float f = smoothstep(uNear,uFar,length(vP-cameraPosition));
      c = mix(c,uFog,f);
      gl_FragColor=vec4(c,1.0);
    }`
});
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(3400,3400),oceanMat);
ocean.rotation.x=-Math.PI/2; ocean.position.y=-0.9;
if(M0.water) scene.add(ocean);

// foam where the sea meets the sand
const foam=new THREE.Mesh(new THREE.RingGeometry(ISLE_R-2.5,ISLE_R+7,96),
  new THREE.MeshBasicMaterial({color:0xe7f2f2,transparent:true,opacity:.42,
    side:THREE.DoubleSide,depthWrite:false}));
foam.rotation.x=-Math.PI/2; foam.position.y=0.09;
if(M0.water) scene.add(foam);

// a causeway over the channel, so the mainland is plainly somewhere you can go
if(M0.water){
  const cwTex=makeTex(GROUND_TEX,512,1); cwTex.repeat.set(44/TILE, 18/TILE);
  const deck=new THREE.Mesh(new THREE.PlaneGeometry(SQ-292+6,18),
    new THREE.MeshStandardMaterial({map:cwTex,roughness:1}));
  deck.rotation.x=-Math.PI/2;
  deck.position.set((292+SQ)/2, 0.12, 0);
  deck.receiveShadow=true; scene.add(deck);
  const kerb=new THREE.MeshStandardMaterial({color:0x6b6253,roughness:1});
  for(const sgn of [-1,1]){
    const k=new THREE.Mesh(new THREE.BoxGeometry(SQ-292+6,.5,.6),kerb);
    k.position.set((292+SQ)/2, .3, sgn*9); k.castShadow=true; scene.add(k);
  }
}

/* ---- wall textures, three kinds at three tiling scales ---- */
const WALL_MATS=[];
for(const draw of [drawConcrete,drawBrick,drawTin])
  for(const rep of [1.4,2.2,3.2]){
    const wm=new THREE.MeshStandardMaterial(
      {map:makeTex(draw,256,rep),roughness:.93,metalness:.03});
    addDetail(wm, draw, 256, rep, draw===drawBrick ? 2.0 : 1.3);
    WALL_MATS.push(wm);
  }
