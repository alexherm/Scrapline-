// Minimal stand-in for a browser and three.js: enough to load the real game
// script and run frames against it. Rebuilt after the previous harness was lost.
const fs=require('fs'), vm=require('vm'), path=require('path');

class V3{
  constructor(x,y,z){this.x=x||0;this.y=y||0;this.z=z||0;}
  set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}
  copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;}
  clone(){return new V3(this.x,this.y,this.z);}
  add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this;}
  sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this;}
  addScaledVector(v,s){this.x+=v.x*s;this.y+=v.y*s;this.z+=v.z*s;return this;}
  multiplyScalar(){return this;} negate(){return this;} normalize(){return this;}
  lerp(){return this;} applyQuaternion(){return this;} setScalar(v){this.x=this.y=this.z=v;return this;}
  distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z);}
  length(){return Math.hypot(this.x,this.y,this.z);}
  project(){return this;} unproject(){return this;}
  setFromMatrixColumn(){return this;} crossVectors(){return this;}
}
const col=()=>({setHex(){return this;},set(){return this;},setHSL(){return this;},
  getHex:()=>0,copy(){return this;},lerp(){return this;},
  multiplyScalar(){return this;},clone(){return col();},r:1,g:1,b:1});
class Obj3D{
  constructor(){this.children=[];this.position=new V3();this.rotation=new V3();
    this.scale=new V3(1,1,1);this.visible=true;this.material=null;this.geometry=null;
    this.userData={};this.renderOrder=0;this.castShadow=false;this.receiveShadow=false;
    this.frustumCulled=true;}
  add(...o){for(const x of o) if(x) this.children.push(x);return this;}
  remove(o){const i=this.children.indexOf(o);if(i>=0)this.children.splice(i,1);return this;}
  traverse(f){f(this);for(const c of this.children) c.traverse&&c.traverse(f);}
  getWorldPosition(v){return (v||new V3()).copy(this.position);}
  getWorldDirection(v){return (v||new V3()).set(0,0,-1);}
  lookAt(){} updateProjectionMatrix(){} updateMatrixWorld(){}
}
const mat=()=>({color:col(),emissive:col(),specular:col(),map:null,opacity:1,
  transparent:false,needsUpdate:false,depthWrite:true,uniforms:{},side:0,
  roughness:1,metalness:0,emissiveIntensity:0,dispose(){},clone(){return mat();}});
const geo=()=>({attributes:{position:{array:new Float32Array(9),count:3,needsUpdate:false}},
  setAttribute(){},setIndex(){},computeVertexNormals(){},dispose(){},
  boundingSphere:{radius:1},computeBoundingSphere(){}});

const THREE=new Proxy({
  Vector3:V3,
  Vector2:class{constructor(x,y){this.x=x||0;this.y=y||0;}set(x,y){this.x=x;this.y=y;return this;}},
  Color:class{constructor(){Object.assign(this,col());}},
  Scene:class extends Obj3D{constructor(){super();this.fog=null;this.background=null;}},
  Group:class extends Obj3D{},
  Mesh:class extends Obj3D{constructor(g,m){super();this.geometry=g||geo();this.material=m||mat();}},
  Points:class extends Obj3D{constructor(g,m){super();this.geometry=g||geo();this.material=m||mat();}},
  Sprite:class extends Obj3D{},
  Line:class extends Obj3D{constructor(g,m){super();this.geometry=g||geo();this.material=m||mat();}},
  LineSegments:class extends Obj3D{constructor(g,m){super();this.geometry=g||geo();this.material=m||mat();}},
  LineLoop:class extends Obj3D{constructor(g,m){super();this.geometry=g||geo();this.material=m||mat();}},
  PerspectiveCamera:class extends Obj3D{constructor(){super();this.aspect=1;}},
  OrthographicCamera:class extends Obj3D{},
  BufferGeometry:class{constructor(){Object.assign(this,geo());}
    setFromPoints(){return this;}},
  BufferAttribute:class{constructor(a,b){this.array=a;this.itemSize=b;}},
  Raycaster:class{constructor(){this.far=0;this.params={};}
    set(){} setFromCamera(){} intersectObjects(){return [];} intersectObject(){return [];}},
  WebGLRenderer:class{constructor(){this.domElement={addEventListener(){},
      clientWidth:1280,clientHeight:720,style:{},focus(){},requestPointerLock(){},
      getBoundingClientRect:()=>({width:1280,height:720,left:0,top:0})};
      this.shadowMap={};this.outputEncoding=0;this.toneMapping=0;this.toneMappingExposure=1;}
    setSize(){} setPixelRatio(){} getPixelRatio(){return 1;} render(){} setRenderTarget(){} clear(){}
    focus(){}
    getContext(){return {};} compile(){}},
  WebGLRenderTarget:class{constructor(){this.texture={};}setSize(){}dispose(){}},
  PMREMGenerator:class{
    constructor(){ this.__n=0; }
    compileEquirectangularShader(){}
    fromEquirectangular(){ this.__n++; return {texture:{__env:true}, dispose(){}}; }
    fromScene(){ return {texture:{__env:true}, dispose(){}}; }
    dispose(){}
  },
  MeshPhysicalMaterial:class{constructor(o){Object.assign(this,o||{});
    // the real one turns a colour number into a Color, and code calls setHex on it
    const c0=this.color;
    this.color=col(); this.color.__hex=(typeof c0==='number')?c0:0;
    this.color.setHex=function(h){ this.__hex=h; return this; };
    this.color.getHex=function(){ return this.__hex; };
    this.normalScale={set(){}}; this.isPhysical=true; this.needsUpdate=false;}
    dispose(){}},
  CanvasTexture:class{constructor(){this.wrapS=0;this.wrapT=0;this.repeat={set(){}};
    this.offset={x:0,y:0};this.anisotropy=0;this.encoding=0;this.needsUpdate=false;}},
  PointLight:class extends Obj3D{constructor(){super();this.intensity=0;this.shadow={mapSize:{set(){}},camera:{}};}},
  DirectionalLight:class extends Obj3D{constructor(c,i){super();this.intensity=i||0;
    this.color=col();
    this.shadow={mapSize:{set(){}},camera:{left:0,right:0,top:0,bottom:0,near:0,far:0,updateProjectionMatrix(){}}};
    this.target=new Obj3D();}},
  HemisphereLight:class extends Obj3D{constructor(a,b,i){super();this.intensity=i||0;
    Object.assign(this,{color:col(),groundColor:col()});}},
  AmbientLight:class extends Obj3D{constructor(c,i){super();this.intensity=i||0;
    this.color=col();}},
  Fog:class{constructor(c,n,f){this.color=c;this.near=n;this.far=f;}},
  Clock:class{constructor(){this.t=0;}getDelta(){return 1/60;}getElapsedTime(){return this.t+=1/60;}},
  ShaderMaterial:class{constructor(o){Object.assign(this,mat());
    for(const k in (o||{})) if(k!=='color'&&k!=='emissive') this[k]=o[k];}},
  LinearFilter:1,RGBAFormat:2,DoubleSide:2,FrontSide:0,BackSide:1,
  sRGBEncoding:3001,ACESFilmicToneMapping:4,PCFSoftShadowMap:2,RepeatWrapping:1000,
  AdditiveBlending:2,
},{
  get(t,k){
    if(k in t) return t[k];
    const s=String(k);
    if(s.endsWith('Geometry')) return class{constructor(){Object.assign(this,geo());}
      setFromPoints(){return this;}};
    if(s.endsWith('Material')) return class{constructor(o){
      Object.assign(this,mat());
      for(const k in (o||{})) if(k!=='color'&&k!=='emissive') this[k]=o[k];
    }};
    if(s.endsWith('Texture'))  return class{constructor(){this.wrapS=0;this.wrapT=0;
      this.repeat={set(){}};this.offset={x:0,y:0};this.anisotropy=0;this.encoding=0;this.needsUpdate=false;}};
    if(s.endsWith('Loader'))   return class{load(){return {};}};
    return class{constructor(){}};
  }
});

const ctx2d=()=>new Proxy({canvas:{width:256,height:256}},{get:(t,k)=>{
  if(k in t) return t[k];
  if(k==='createRadialGradient'||k==='createLinearGradient')
    return ()=>({addColorStop(){}});
  // real pixel buffers, so texture and normal map code actually runs in the tests
  if(k==='getImageData') return (x,y,w,h)=>{
    const n=Math.max(1,(w||1)*(h||1));
    const d=new Uint8ClampedArray(n*4);
    for(let i=0;i<n;i++){ const v=(i*37)%256;
      d[i*4]=v; d[i*4+1]=(v*3)%256; d[i*4+2]=(v*7)%256; d[i*4+3]=255; }
    return {data:d, width:w||1, height:h||1};
  };
  if(k==='createImageData') return (w,h)=>({
    data:new Uint8ClampedArray(Math.max(1,(w||1)*(h||1))*4), width:w||1, height:h||1});
  if(k==='measureText') return ()=>({width:10});
  return ()=>{};
}});
const el=()=>new Proxy({style:{},dataset:{},value:'',textContent:'',innerHTML:'',id:'',tagName:'DIV',
  width:256,height:256,disabled:false,
  scrollTop:0,scrollHeight:0,clientHeight:720,offsetHeight:0,
  classList:{_s:new Set(),add(c){this._s.add(c);},remove(c){this._s.delete(c);},
    toggle(c,v){(v===undefined? !this._s.has(c):v)?this._s.add(c):this._s.delete(c);},
    contains(c){return this._s.has(c);}},
  getContext:()=>ctx2d(),
  addEventListener(){},removeEventListener(){},appendChild(){},remove(){},
  querySelector(sel){ for(const e of wrap._kids) if(matches(e,sel)) return e; return null; },
  querySelectorAll(sel){ return wrap._kids.filter(e=>matches(e,sel)); },
  focus(){}, click(){ if(typeof this.onclick==='function')
    this.onclick({stopPropagation(){},preventDefault(){}}); },
  getBoundingClientRect:()=>({width:1280,height:720,left:0,top:0}),
  scrollIntoView(){},toDataURL:()=>'data:,',
},{
  get:(t,k)=> (k in t? t[k] : (typeof k==='string' && k.startsWith('on') ? null : ()=>{})),
  set:(t,k,v)=>{
    t[k]=v;
    if(k==='innerHTML' && t.__isWrap) wrap._kids=parseButtons(String(v||''));
    return true;
  }
});

// A very small DOM: enough that innerHTML containing data-attributes produces
// real elements you can querySelectorAll and click. Without this, button wiring
// is never actually exercised by the tests.
function parseButtons(html){
  const out=[];
  const re=/<(button|input|textarea)\b([^>]*)>/gi;
  let m;
  while((m=re.exec(html))){
    const tag=m[1].toLowerCase(), attrs=m[2];
    const e=el();
    e.tagName=tag.toUpperCase();
    e.__attrs={};
    const ar=/([a-zA-Z-]+)\s*=\s*"([^"]*)"/g;
    let a;
    while((a=ar.exec(attrs))) e.__attrs[a[1].toLowerCase()]=a[2];
    if(e.__attrs.id) e.id=e.__attrs.id;
    if(e.__attrs.disabled!==undefined) e.disabled=true;
    if(/\breadonly\b/i.test(attrs)) e.readOnly=true;
    e.getAttribute=k=>(k.toLowerCase() in e.__attrs ? e.__attrs[k.toLowerCase()] : null);
    e.dataset=new Proxy({},{get:(t,k)=>e.__attrs['data-'+String(k).toLowerCase()],
      set:(t,k,v)=>{e.__attrs['data-'+String(k).toLowerCase()]=v; return true;}});
    out.push(e);
  }
  return out;
}
function matches(e, sel){
  const m=sel.match(/^\[([a-zA-Z-]+)\]$/);
  if(m) return e.__attrs && (m[1].toLowerCase() in e.__attrs);
  const t=sel.match(/^([a-z]+)$/i);
  if(t) return e.tagName===t[1].toUpperCase();
  return false;
}
const nodes={};
const wrap={ _kids:[] };
const document_={
  createElement:()=>el(), getElementById:id=>{
    for(const e of wrap._kids) if(e.id===id) return e;
    if(!nodes[id]){ nodes[id]=el(); if(id==='vwrap') nodes[id].__isWrap=true; }
    return nodes[id];
  },
  querySelector:()=>el(), querySelectorAll:()=>[],
  addEventListener(){}, removeEventListener(){},
  body:el(), documentElement:el(), head:el(),
  exitPointerLock(){}, pointerLockElement:null, fullscreenElement:null,
};
const store={};
const sandbox={
  THREE, console, Math, Date, JSON, Object, Array, String, Number, Boolean,
  Map, Set, URLSearchParams, isFinite, parseInt, parseFloat, isNaN,
  Float32Array, Uint8Array, Uint8ClampedArray, Uint16Array, Uint32Array, Int32Array,
  Promise, Error, TypeError, RangeError, Symbol, Proxy, Reflect, RegExp,
  setTimeout:(f)=>{return 0;}, clearTimeout(){}, setInterval:()=>0, clearInterval(){},
  performance:{now:()=>Date.now()},
  devicePixelRatio:1, innerWidth:1280, innerHeight:720,
  navigator:{maxTouchPoints:0,userAgent:'node'},
  screen:{width:1440,height:900},
  matchMedia:()=>({matches:false,addListener(){},addEventListener(){}}),
  location:{protocol:'file:',host:'',search:'',hash:'#TESTS.island',reload(){}},
  localStorage:{getItem:k=>(k in store?store[k]:null),
    setItem:(k,v)=>{store[k]=String(v);}, removeItem:k=>{delete store[k];}},
  document:document_, AudioContext:function(){
    const node=()=>({connect(){},start(){},stop(){},
      gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},
      frequency:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},
      playbackRate:{value:1},type:'',buffer:null,loop:false});
    return {currentTime:0,sampleRate:44100,destination:{},state:'running',resume(){},
      createGain:node,createOscillator:node,createBufferSource:node,createBiquadFilter:node,
      createBuffer:(a,n)=>({getChannelData:()=>new Float32Array(n)})};
  },
  WebSocket:function(){return {send(){},close(){},addEventListener(){}};},
  fetch:()=>Promise.resolve({ok:false}),
  addEventListener(){}, removeEventListener(){},
};
let raf=null;
sandbox.requestAnimationFrame=cb=>{raf=cb;return 1;};
sandbox.cancelAnimationFrame=()=>{};
sandbox.window=sandbox; sandbox.globalThis=sandbox; sandbox.self=sandbox;

const GAME_FILE = process.env.SCRAPLINE_HTML ||
  require('path').join(__dirname, '..', 'dist', 'scrapline-3d.html');
const html=fs.readFileSync(GAME_FILE,'utf8');
const code=html.match(/<script>\s*"use strict";([\s\S]*)<\/script>\s*<\/body>/)[1];
const c=vm.createContext(sandbox);
vm.runInContext('"use strict";'+code, c, {filename:'game.js'});
const ev=e=>vm.runInContext(e,c);
const frames=n=>{for(let i=0;i<n;i++){ if(!raf) return; const k=raf; raf=null; k(Date.now()); }};

let pass=0, fail=0;
function step(name, fn){
  try{ fn(); console.log('  '+name+' ok'); pass++; }
  catch(e){ console.log('  '+name+' CRASH: '+e.message); fail++;
    console.log(String(e.stack).split('\n').slice(1,3).join('\n')); }
}
module.exports={sandbox,ev,frames,step,nodes,el,document_,code,
  report:()=>{console.log('\n'+pass+' passed, '+fail+' failed');
    if(fail) process.exit(1); console.log('ALL CLEAR');}};
