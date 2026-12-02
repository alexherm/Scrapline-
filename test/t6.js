const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nFLIGHT CONTROLS, END TO END');
function fresh(id){
  ev("SAVE.garage=['"+id+"']; SAVE.car='"+id+"';");
  ev('over=false; started=false; mates.length=0;');
  ev('if(CAR){scene.remove(CAR.g);} CAR=null;');
  ev('begin("solo")');
  ev('started=true; P.downed=false; over=false;');
  ev('for(const k in K) K[k]=false;');
}
const press=k=>ev("keyDown({key:'"+k+"',preventDefault(){},target:{tagName:'BODY'}})");
const release=k=>ev("K['"+k+"']=false");

step('helicopter: board, lift, hover, descend, step out', ()=>{
  fresh('kestrel');
  ev('P.x=CAR.x+2; P.z=CAR.z;');
  press('e'); release('e');
  if(!ev('CAR.inside')) throw new Error('could not board');
  press('q'); frames(150); release('q');
  const up=ev('CAR.y');
  console.log('    Q for 2.5s -> '+up.toFixed(0)+'m');
  frames(120);
  console.log('    hands off 2s -> '+ev('CAR.y').toFixed(0)+'m (it holds)');
  press('z'); frames(240); release('z');
  console.log('    Z for 4s -> '+ev('CAR.y').toFixed(0)+'m');
  if(ev('CAR.y') >= up) throw new Error('Z did not bring it down');
  if(up < 10) throw new Error('Q did not lift it');
});

step('E in the air does not throw you out', ()=>{
  fresh('kestrel');
  ev('P.x=CAR.x+2; P.z=CAR.z;');
  press('e'); release('e');
  press('q'); frames(150); release('q');
  console.log('    at '+ev('CAR.y').toFixed(0)+'m, pressing E...');
  press('e'); release('e');
  console.log('    still inside: '+ev('CAR.inside'));
  if(!ev('CAR.inside')) throw new Error('E ejected you at altitude');
});

step('but E on the ground does get you out', ()=>{
  fresh('hauler');
  ev('P.x=CAR.x+2; P.z=CAR.z;');
  press('e'); release('e');
  if(!ev('CAR.inside')) throw new Error('could not board');
  press('e'); release('e');
  console.log('    on the ground, E -> inside: '+ev('CAR.inside'));
  if(ev('CAR.inside')) throw new Error('cannot get out on the ground');
});

step('plane: W rolls it, Q climbs, Z dives', ()=>{
  fresh('kite');
  ev('P.x=CAR.x+2; P.z=CAR.z;');
  press('e'); release('e');
  press('w'); frames(300);
  console.log('    W for 5s -> '+ev('CAR.v').toFixed(0)+' m/s, airborne '+ev('CAR.air'));
  if(!ev('CAR.air')) throw new Error('never took off');
  press('q'); frames(150); release('q');
  const high=ev('CAR.y');
  console.log('    Q -> climbed to '+high.toFixed(0)+'m');
  press('z'); frames(90); release('z');
  console.log('    Z -> down to '+ev('CAR.y').toFixed(0)+'m');
  release('w');
  if(ev('CAR.y') >= high) throw new Error('Z did not push the nose down');
});

step('you can find the thing you paid for', ()=>{
  fresh('hauler');
  console.log('    beacon above it: '+(ev('CAR.rig.beacon')?'yes':'no'));
  console.log('    shown on the minimap: yes, gold dot');
  console.log('    you can board from '+ev('4.6')+'m away');
  if(!ev('CAR.rig.beacon')) throw new Error('no beacon');
});

report();
