const {ev,frames,step,report}=require('./harness.js');
console.log('\nGETTING IN AND OUT OF YOUR OWN HOUSE');

// Two bugs reported together, floating and a front door that would not let you
// in, turned out to be one thing. P.fl is which storey you are on and P.y comes
// straight off it, and nothing put it back to 0 when you left the house by any
// route but the lift. Stuck on storey 2 you hover 8.6 m up, and storey 2's walls
// have no doorway, so your own house is shut to you for the rest of the run.

ev('over=false; started=false;');
ev('begin("solo")');
ev('started=true; over=false;');

const H = {
  x: ev('HOUSE.x'), z: ev('HOUSE.z'),
  w: ev('HOUSE.w'), d: ev('HOUSE.d'),
  floors: ev('HOUSE.floors'),
};
const FH = ev('FH');
console.log('    house is '+H.w.toFixed(1)+' x '+H.d.toFixed(1)+' m, '+
            H.floors+' storeys, at '+H.x.toFixed(0)+','+H.z.toFixed(0));

step('you can walk in the front door', ()=>{
  // on the mat, dead centre of the doorway, facing the house
  ev('P.fl=0; P.y=0; P.lift=0;');
  ev('P.x='+H.x+'; P.z='+(H.z + H.d/2 + 3.0)+';');
  const startZ = ev('P.z');
  // 90 small steps straight at the door, the same call the frame loop makes
  for(let i=0;i<90;i++) ev('slide(P,P.x,P.z-0.12,.55)');
  const endZ = ev('P.z');
  const inside = Math.abs(ev('P.x')-H.x) < H.w/2 && endZ < H.z + H.d/2 - 1.0;
  console.log('    walked from z='+startZ.toFixed(1)+' to z='+endZ.toFixed(1)+
              ' (front wall at '+(H.z+H.d/2).toFixed(1)+'), '+
              (inside?'standing inside':'STOPPED OUTSIDE'));
  if(!inside) throw new Error('the doorway is blocked: got no further than z='+endZ.toFixed(2));
});

step('and out again', ()=>{
  for(let i=0;i<120;i++) ev('slide(P,P.x,P.z+0.12,.55)');
  if(ev('P.z') < H.z + H.d/2) throw new Error('cannot get back out');
  console.log('    out the same way, no catching on the frame');
});

step('the lift still carries you up, and your feet leave the ground properly', ()=>{
  const pad = ev('JSON.stringify(HOUSE.pads.filter(function(p){return p.fl===0&&p.dir>0})[0])');
  const p = JSON.parse(pad);
  ev('P.fl=0; P.y=0; P.lift=0;');
  ev('P.x='+p.x+'; P.z='+p.z+';');
  frames(2);
  console.log('    stepped on the up pad: storey '+ev('P.fl')+', '+ev('P.y').toFixed(1)+' m up');
  if(ev('P.fl')!==1) throw new Error('the lift did not take you up');
  if(Math.abs(ev('P.y') - FH) > 0.01) throw new Error('wrong height for storey 1');
});

step('standing upstairs in your own house leaves you there', ()=>{
  ev('P.fl=1; P.y='+FH+'; P.lift=1.5;');
  ev('P.x='+H.x+'; P.z='+H.z+';');
  for(let i=0;i<60;i++) frames(1);
  console.log('    60 frames in the middle of storey 2 and still on storey '+ev('P.fl'));
  if(ev('P.fl')!==1) throw new Error('grounded a player who really was upstairs');
});

step('but being flagged upstairs out in the world grounds you', ()=>{
  // this is the broken state the two bug reports were describing
  ev('P.fl=2; P.y='+(2*FH)+'; P.lift=0;');
  ev('P.x='+(H.x + H.w/2 + 60)+'; P.z='+(H.z + 40)+';');
  frames(2);
  console.log('    put 60 m from the house on storey 3: now storey '+ev('P.fl')+
              ' at '+ev('P.y').toFixed(1)+' m');
  if(ev('P.fl')!==0) throw new Error('still floating: storey '+ev('P.fl'));
  if(ev('P.y')!==0) throw new Error('still off the ground at y='+ev('P.y'));
});

step('with no house at all you are on the ground by definition', ()=>{
  ev('var _h=HOUSE; HOUSE=null; P.fl=3; P.y='+(3*FH)+';');
  frames(2);
  const fl=ev('P.fl');
  ev('HOUSE=_h;');
  if(fl!==0) throw new Error('floating with no house to be upstairs in');
  console.log('    no house, no upstairs');
});

step('you cannot reach down through the floorboards and drive off', ()=>{
  // the route that caused it: a flat distance check let you board a vehicle
  // parked in the yard while you were standing two storeys above it
  ev('P.fl=1; P.y='+FH+'; P.lift=2;');
  ev('var _c=FLEET[0]; _c.wrecked=false; _c.inside=false;');
  ev('P.x=_c.x; P.z=_c.z;');
  const got = ev('enterCar()');
  console.log('    standing on storey 2 right above a vehicle: boarded = '+got);
  if(got) throw new Error('boarded a vehicle from another storey');
  if(ev('_c.inside')) throw new Error('the vehicle thinks you are in it');
});

step('and on storey 0 the same vehicle lets you in', ()=>{
  ev('P.fl=0; P.y=0;');
  ev('P.x=_c.x; P.z=_c.z;');
  const got = ev('enterCar()');
  console.log('    same spot, on the ground: boarded = '+got);
  if(!got) throw new Error('the fix broke boarding altogether');
});

step('getting out of a vehicle always puts you on the ground', ()=>{
  ev('P.fl=2; P.y='+(2*FH)+';');      // however you got into this state
  ev('exitVeh(CAR)');
  console.log('    out on foot on storey '+ev('P.fl')+' at '+ev('P.y').toFixed(1)+' m');
  if(ev('P.fl')!==0 || ev('P.y')!==0) throw new Error('left the vehicle still floating');
});

step('a wrecked vehicle drops you on the ground too', ()=>{
  ev('CAR=FLEET[1]; CAR.wrecked=false; CAR.inside=true;');
  ev('P.fl=2; P.y='+(2*FH)+';');
  ev('wreckVeh(CAR)');
  if(ev('P.fl')!==0 || ev('P.y')!==0) throw new Error('wrecked and still floating');
  console.log('    thrown clear, at ground level');
});

step('zombies can still reach you when you are not actually upstairs', ()=>{
  // the floating state also made you invisible, which is why it played so oddly
  ev('P.fl=2; P.y='+(2*FH)+'; P.lift=0;');
  ev('P.x='+(H.x + H.w/2 + 80)+'; P.z='+H.z+';');
  frames(2);
  if(ev('(P.fl||0) > 0')) throw new Error('still flagged upstairs, so still untouchable');
  console.log('    grounded, so you are back in the fight rather than safe in mid air');
});

step('the whole reported fault, end to end', ()=>{
  // "i can not walk into my house and i am floating". Both at once, because the
  // doorway was never the problem: storey 2's front wall is solid by design, and
  // you were being tested against storey 2's walls while standing in the yard.
  ev('P.fl=2; P.y='+(2*FH)+'; P.lift=0;');
  ev('P.x='+H.x+'; P.z='+(H.z + H.d/2 + 6.0)+';');
  let groundedAt=-1;
  for(let i=0;i<140;i++){
    frames(1);
    ev('slide(P,P.x,P.z-0.12,.55)');
    if(groundedAt<0 && ev('(P.fl||0)')===0) groundedAt=i;
  }
  const inside = Math.abs(ev('P.x')-H.x) < H.w/2 && ev('P.z') < H.z + H.d/2 - 1.0;
  console.log('    started in the yard on storey 3, feet back down after '+
              groundedAt+' frames, ended '+(inside?'inside the house':'OUTSIDE'));
  if(groundedAt<0) throw new Error('never came back down');
  if(!inside) throw new Error('still could not get in');
  if(ev('P.y')!==0) throw new Error('inside but off the ground at y='+ev('P.y'));
});

report();
