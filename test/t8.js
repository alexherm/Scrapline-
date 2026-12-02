const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nALTITUDE NOW MEANS SOMETHING');
function fly(id, alt){
  ev("SAVE.garage=['"+id+"']; SAVE.car='"+id+"';");
  ev('over=false; started=false; mates.length=0;');
  ev('if(CAR){scene.remove(CAR.g);} CAR=null;');
  ev('begin("solo")'); ev('started=true; P.downed=false; over=false;');
  ev('for(const k in K) K[k]=false;');
  ev('CAR.inside=true; CAR.air=true; CAR.wrecked=false; CAR.hp=CAR.max;');
  ev('CAR.y='+alt+'; CAR.v=CAR.def.top*0.8; CAR.flying=30; CAR.pitch=0;');
}

step('every solid now knows how tall it is', ()=>{
  ev('begin("solo")');
  const missing=ev('solids.filter(s=>typeof s.h!=="number").length');
  const hs=ev('solids.map(s=>s.h).sort((a,b)=>a-b)');
  console.log('    '+ev('solids.length')+' solids, '+missing+' with no height');
  console.log('    shortest '+hs[0].toFixed(1)+'m, tallest '+hs[hs.length-1].toFixed(1)+'m');
  if(missing) throw new Error(missing+' solids still have no height');
});

step('cruising high clears everything below', ()=>{
  fly('kite', 200);
  const tallest=ev('solids.map(s=>s.h).sort((a,b)=>b-a)[0]');
  console.log('    tallest thing on this map is '+tallest.toFixed(0)+'m');
  // fly right across the whole island at 200m
  let lifted=0;
  for(let i=0;i<400;i++){
    ev('CAR.x = -AREA + '+i+'*(AREA*2/400)');
    const before=ev('CAR.y');
    frames(1);
    if(ev('CAR.y') > before + 0.5) lifted++;
    ev('CAR.y=200');
  }
  console.log('    flew the length of the island at 200m -> '+lifted+
              ' times something reached up and grabbed you');
  if(lifted) throw new Error('still colliding with buildings far below');
});

step('but low flying still puts you over the rooftops', ()=>{
  fly('kite', 3);
  const low=ev('solids.filter(s=>s.h>4).sort((a,b)=>b.h-a.h)[0]');
  ev('CAR.x='+low.x+'; CAR.z='+low.z+'; CAR.y=2;');
  frames(4);
  console.log('    skimmed a '+low.h.toFixed(0)+'m building at 2m -> now '+
              ev('CAR.y').toFixed(0)+'m, still flying: '+!ev('CAR.wrecked'));
  if(ev('CAR.wrecked')) throw new Error('crashed');
  if(ev('CAR.y') <= low.h) throw new Error('did not clear it');
});

step('walking into buildings on foot is unchanged', ()=>{
  ev('over=false; started=true; P.downed=false;');
  const b=ev('solids.filter(s=>s.hw>1.5)[0]');
  ev('P.x='+b.x+'; P.z='+(b.z+b.hd+3)+';');
  ev('yaw=0; K.w=true;');
  frames(180);
  ev('K.w=false');
  const through = Math.abs(ev('P.x')-b.x) < b.hw && Math.abs(ev('P.z')-b.z) < b.hd;
  console.log('    walked at a building for 3s -> ended up inside it: '+through);
  if(through) throw new Error('walls stopped working');
});

report();
