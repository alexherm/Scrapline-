const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nCAN YOU ACTUALLY GET IN ONE?');

function fresh(id){
  ev("SAVE.garage=['"+id+"']; SAVE.car='"+id+"';");
  ev('over=false; started=false; mates.length=0;');
  ev('if(CAR){scene.remove(CAR.g);} CAR=null;');
  ev('begin("solo")');
  ev('started=true; P.downed=false; over=false;');
}

step('a car is actually put on the map when you own one', ()=>{
  fresh('hauler');
  console.log('    CAR exists: '+(ev('CAR')?'yes':'NO'));
  if(!ev('CAR')) throw new Error('no vehicle spawned at all');
  console.log('    it is '+ev('Math.hypot(CAR.x-P.x,CAR.z-P.z)').toFixed(1)+'m from where you land');
  console.log('    enterCar needs you within 3.6m');
});

step('walking over and pressing E gets you in', ()=>{
  fresh('hauler');
  ev('P.x=CAR.x+2; P.z=CAR.z;');
  ev('interact()');
  console.log('    standing 2m away, pressed E -> inside: '+ev('CAR.inside'));
  if(!ev('CAR.inside')) throw new Error('E did not put you in the car');
});

step('E from where you actually land', ()=>{
  fresh('hauler');
  const d=ev('Math.hypot(CAR.x-P.x,CAR.z-P.z)');
  ev('interact()');
  console.log('    you land '+d.toFixed(1)+'m away. pressed E there -> inside: '+ev('CAR.inside'));
  if(!ev('CAR.inside')) console.log('    (so you have to walk to it first, which is fine if you can see it)');
});

step('does the key E even reach interact', ()=>{
  fresh('hauler');
  ev('P.x=CAR.x+2; P.z=CAR.z;');
  ev("keyDown({key:'e',preventDefault(){},target:{tagName:'BODY'}})");
  console.log('    pressed the E key -> inside: '+ev('CAR.inside'));
  if(!ev('CAR.inside')) throw new Error('the E key does not get you in');
});

step('the plane, from landing to airborne, keys only', ()=>{
  fresh('kite');
  console.log('    plane '+ev('Math.hypot(CAR.x-P.x,CAR.z-P.z)').toFixed(1)+'m away');
  ev('P.x=CAR.x+2; P.z=CAR.z;');
  ev("keyDown({key:'e',preventDefault(){},target:{tagName:'BODY'}})");
  console.log('    E -> in the cockpit: '+ev('CAR.inside'));
  if(!ev('CAR.inside')) throw new Error('cannot board the plane');
  ev("keyDown({key:'w',preventDefault(){},target:{tagName:'BODY'}})");
  frames(300);
  console.log('    held W for 5s -> '+ev('CAR.v').toFixed(0)+' m/s, airborne: '+
              ev('CAR.air')+', wrecked: '+ev('CAR.wrecked'));
  if(!ev('CAR.air')) throw new Error('cannot get the plane off the ground');
  ev("keyUp && keyUp({key:'w'})");
});

step('the helicopter, keys only', ()=>{
  fresh('kestrel');
  ev('P.x=CAR.x+2; P.z=CAR.z;');
  ev("keyDown({key:'e',preventDefault(){},target:{tagName:'BODY'}})");
  console.log('    E -> inside: '+ev('CAR.inside'));
  ev("keyUp && keyUp({key:'e'}); K.e=false; keyDown({key:'q',preventDefault(){},target:{tagName:'BODY'}})");
  frames(180);
  console.log('    held Q for 3s -> '+ev('CAR.y').toFixed(0)+'m up, airborne: '+ev('CAR.air'));
  if(!ev('CAR.air')) throw new Error('the helicopter will not lift');
});

report();
