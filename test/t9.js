const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nTHE WHOLE FLEET, AT ONCE');
function drop(list){
  ev("SAVE.garage="+JSON.stringify(list)+"; SAVE.car='"+(list[0]||'')+"';");
  ev('over=false; started=false; mates.length=0;');
  ev('begin("solo")'); ev('started=true; P.downed=false; over=false;');
  ev('for(const k in K) K[k]=false;');
}
const press=k=>ev("keyDown({key:'"+k+"',preventDefault(){},target:{tagName:'BODY'}})");
const release=k=>ev("K['"+k+"']=false");

step('own four, four turn up', ()=>{
  drop(['hauler','scarlatta','kite','kestrel']);
  console.log('    on the map: '+ev('FLEET.map(c=>c.def.name).join(", ")'));
  if(ev('FLEET.length')!==4) throw new Error('only '+ev('FLEET.length')+' spawned');
});

step('they are parked apart, not stacked on each other', ()=>{
  const pos=ev('FLEET.map(c=>({n:c.def.name,x:Math.round(c.x),z:Math.round(c.z)}))');
  for(const p of pos) console.log('    '+p.n.padEnd(13)+' at '+p.x+','+p.z);
  let worst=1e9;
  for(let i=0;i<pos.length;i++) for(let j=i+1;j<pos.length;j++)
    worst=Math.min(worst, Math.hypot(pos[i].x-pos[j].x, pos[i].z-pos[j].z));
  console.log('    closest two are '+worst.toFixed(0)+'m apart');
  if(worst < 4) throw new Error('vehicles are on top of each other');
});

step('E boards whichever one you walk up to', ()=>{
  drop(['hauler','scarlatta','kite','kestrel']);
  for(const name of ['SCARLATTA','KESTREL','HAULER']){
    ev('(function(){ const t=FLEET.find(c=>c.def.name==="'+name+'");'+
       ' P.x=t.x+2; P.z=t.z; })()');
    const dists=ev('FLEET.map(c=>c.def.name+" "+Math.hypot(P.x-c.x,P.z-c.z).toFixed(1)+"m")');
    press('e'); release('e');
    const got=ev('CAR.def.name');
    if(got!==name) console.log('      distances were: '+dists.join(', '));
    console.log('    stood by the '+name.padEnd(10)+' -> got into the '+got);
    if(got!==name) throw new Error('boarded the wrong one');
    press('e'); release('e');     // step back out
  }
});

step('swap from one to another mid-run', ()=>{
  drop(['hauler','kite']);
  const car=ev('FLEET.find(c=>!c.def.fly)');
  ev('P.x='+(car.x+2)+'; P.z='+car.z+';');
  press('e'); release('e');
  console.log('    in the '+ev('CAR.def.name'));
  press('e'); release('e');
  const plane=ev('FLEET.find(c=>c.def.fly)');
  ev('P.x='+(plane.x+2)+'; P.z='+plane.z+';');
  press('e'); release('e');
  console.log('    walked over and got into the '+ev('CAR.def.name'));
  if(!ev('CAR.def.fly')) throw new Error('could not swap to the plane');
});

step('the one you are not in just sits there', ()=>{
  drop(['hauler','scarlatta']);
  const idle=ev('FLEET.find(c=>c.def.name==="SCARLATTA")');
  const other=ev('FLEET.find(c=>c.def.name==="HAULER")');
  ev('P.x='+(other.x+2)+'; P.z='+other.z+';');
  press('e'); release('e');
  press('w');
  const x0=idle.x, z0=idle.z;
  frames(120);
  release('w');
  const now=ev('FLEET.find(c=>c.def.name==="SCARLATTA")');
  const moved=Math.hypot(now.x-x0, now.z-z0);
  console.log('    drove the HAULER for 2s -> the parked SCARLATTA moved '+moved.toFixed(2)+'m');
  if(moved > 0.5) throw new Error('your keys are driving a car you are not in');
});

step('wrecking one leaves the others alone', ()=>{
  drop(['hauler','scarlatta']);
  const h=ev('FLEET.find(c=>c.def.name==="HAULER")');
  ev('hurtVeh(FLEET.find(c=>c.def.name==="HAULER"), 99999)');
  const states=ev('FLEET.map(c=>c.def.name+": "+(c.wrecked?"wrecked":"fine"))');
  console.log('    '+states.join('   '));
  if(!ev('FLEET.find(c=>c.def.name==="HAULER").wrecked')) throw new Error('did not wreck');
  if(ev('FLEET.find(c=>c.def.name==="SCARLATTA").wrecked')) throw new Error('took the other one with it');
});

step('owning nothing is still fine', ()=>{
  drop([]);
  console.log('    empty garage -> '+ev('FLEET.length')+' on the map, CAR is '+ev('CAR'));
  frames(60);
  console.log('    ran 60 frames without a vehicle: no crash');
});

report();
