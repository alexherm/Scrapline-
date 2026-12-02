const {sandbox,ev,frames,step,report}=require('./harness.js');
const G=sandbox;

console.log('\nTHE REST OF THE GAME STILL WORKS');

step('a run starts and puts you on your own doorstep', ()=>{
  ev("SAVE.garage=['hauler']; SAVE.car='hauler';");
  ev('over=false; started=false; mates.length=0;');
  ev('begin("squad")');
  frames(10);
  const d=ev('Math.hypot(P.x-HOUSE.x, P.z-HOUSE.z)');
  console.log('    you stand '+d.toFixed(1)+'m from the middle of your house');
  console.log('    squad: '+ev('mates.length')+'   zombies: '+
              ev('npcs.filter(n=>n.kind==="raider").length'));
  if(d>20) throw new Error('not spawned at the house');
});

step('your car is parked there too', ()=>{
  const d=ev('CAR ? Math.hypot(CAR.x-HOUSE.x, CAR.z-HOUSE.z) : -1');
  console.log('    the '+ev('CAR.def.name')+' is '+d.toFixed(1)+'m from the house');
  if(d<0) throw new Error('no car spawned');
  if(d>240) throw new Error('car is not even on the airfield');
});

step('you can walk in through the door', ()=>{
  ev('P.x=HOUSE.x; P.z=HOUSE.z+HOUSE.d/2+3;');
  ev('K.w=true');          // walk north, in through the doorway
  ev('yaw=Math.PI');
  frames(90);
  ev('K.w=false');
  const inside = ev('Math.abs(P.x-HOUSE.x)<HOUSE.w/2 && Math.abs(P.z-HOUSE.z)<HOUSE.d/2');
  console.log('    walked forward for 1.5s -> inside the house: '+inside);
  console.log('    standing at '+ev('P.x').toFixed(1)+','+ev('P.z').toFixed(1)+
              '  house centre '+ev('HOUSE.x').toFixed(1)+','+ev('HOUSE.z').toFixed(1));
});

step('walls stop you, they are not scenery', ()=>{
  // walk at it the way a player does, a step per frame, not one 15m jump
  ev('over=false; started=true;');
  ev('P.x=HOUSE.x; P.z=HOUSE.z;');
  ev('yaw=0; K.w=true;');          // north, straight at the back wall
  frames(180);
  ev('K.w=false');
  const out = ev('P.z < HOUSE.z - HOUSE.d/2 - 1');
  console.log('    walked into the back wall for 3s -> ended up outside: '+out);
  console.log('    stopped at z='+ev('P.z').toFixed(1)+', wall is at z='+
              (ev('HOUSE.z')-ev('HOUSE.d')/2).toFixed(1));
  if(out) throw new Error('you can walk out through the wall');
});

step('zombies, timer, pets, guns all still run', ()=>{
  ev('over=false; started=true;');
  ev('P.x=HOUSE.x+40; P.z=HOUSE.z+40;');
  const t0=ev('RUN_T');
  frames(120);
  console.log('    clock '+t0.toFixed(0)+'s -> '+ev('RUN_T').toFixed(0)+'s');
  console.log('    pets out: '+ev('pets.length')+'   drops on the ground: '+ev('DROPS.length'));
  ev('P.gun=GUNS[3]; P.ammo=9; P.cd=-1;');
  const a0=ev('P.ammo'); ev('fire()');
  console.log('    fired: ammo '+a0+' -> '+ev('P.ammo'));
  if(ev('P.ammo')>=a0) throw new Error('firing broke');
  if(ev('RUN_T')>=t0) throw new Error('the clock stopped');
});

step('the four maps all still build', ()=>{
  const vm=require('vm'), fs=require('fs');
  const {code,el,document_}=require('./harness.js');
  for(const m of ['island','grid','depot','nyc']){
    const n={}; let r=null;
    const sb=Object.assign({},sandbox);
    sb.location={protocol:'file:',host:'',search:'',hash:'#TESTS.'+m,reload(){}};
    sb.document=Object.assign({},document_,{getElementById:i=>(n[i]=n[i]||el())});
    sb.requestAnimationFrame=cb=>{r=cb;return 1;};
    sb.window=sb; sb.globalThis=sb;
    const cc=vm.createContext(sb);
    vm.runInContext('"use strict";'+code, cc, {filename:m+'.js'});
    const g=e=>vm.runInContext(e,cc);
    g('begin("solo")');
    console.log('    '+g('M0.name').padEnd(11)+' walls '+String(g('solids.length')).padStart(4)+
                '   house at '+Math.round(g('HOUSE.x'))+','+Math.round(g('HOUSE.z')));
    if(!g('HOUSE')) throw new Error(m+' has no house');
  }
});

report();
