const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nLAND WITH NO EDGE');

step('the ground is 24 km across', ()=>{
  console.log('    half extent   '+ev('HALF')+' m   tile '+ev('TILE').toFixed(1)+' m');
  console.log('    map           '+ev('MAP')+'   water '+ev('M0.water')+
              '   mainland starts at '+ev('SQ')+' m');
  if(ev('HALF') < 10000) throw new Error('ground too small');
});

step('drop in on the hand built middle, no extra squares needed', ()=>{
  ev('over=false; started=false;');
  ev('begin("solo")'); ev('started=true; over=false;');
  console.log('    at home: chunks '+ev('CHUNKS.size')+'   solids '+ev('solids.length'));
  { const dup=ev(`(function(){ let n=0;
      for(const k of CHUNKS.keys()){ const p=k.split(',');
        if(Math.abs(p[0]*CH)<AREA && Math.abs(p[1]*CH)<AREA) n++; }
      return n; })()`);
    if(dup) throw new Error(dup+' squares built on top of the hand built middle'); }
  ev('P.x=900; P.z=0;'); ev('updateChunks(true)');
  console.log('    900 m out: chunks '+ev('CHUNKS.size')+'   solids '+ev('solids.length'));
  if(ev('CHUNKS.size') < 20) throw new Error('no land streamed in past the middle');
});

step('walk 6 km in a straight line', ()=>{
  const log=[];
  for(const d of [1000,2000,3000,4000,5000,6000]){
    ev('P.x='+d+'; P.z=0;');
    ev('updateChunks()');
    log.push('    '+String(d).padStart(5)+' m out:  chunks '+
             String(ev('CHUNKS.size')).padStart(3)+
             '   solids '+String(ev('solids.length')).padStart(5)+
             '   hides '+String(ev('HIDE.length')).padStart(4)+
             '   ground under you '+(Math.abs(ev('P.x'))<ev('HALF')?'yes':'NO'));
    if(ev('solids.length') > 9000) throw new Error('solids running away at '+d+' m');
  }
  console.log(log.join('\n'));
});

step('squares behind you are given back', ()=>{
  ev('P.x=0; P.z=0; updateChunks(true)');
  const sa=ev('solids.length');
  ev('P.x=8000; P.z=0; updateChunks(true)');
  const b=ev('CHUNKS.size'), sb=ev('solids.length');
  ev('P.x=0; P.z=0; updateChunks(true)');
  const c=ev('CHUNKS.size'), sc=ev('solids.length');
  console.log('    home '+sa+' solids  ->  8 km out '+b+' chunks / '+sb+
              ' solids  ->  home again '+c+' chunks / '+sc+' solids');
  if(c !== 0) throw new Error('chunks never unload');
  if(sc !== sa) throw new Error('solids leaked on the round trip: '+sa+' -> '+sc);
});

step('nothing is placed in the channel', ()=>{
  let bad=0;
  for(let i=0;i<400;i++){
    const p=ev('spot(5)');
    const r=Math.hypot(p.x,p.z);
    if(ev('M0.water') && r>ev('AREA') && !ev('onMainland('+p.x+','+p.z+')')) bad++;
  }
  console.log('    400 placements, '+bad+' of them standing in the sea');
  if(bad) throw new Error(bad+' spots in the water');
});

step('zombies get up near you, not back at the beach', ()=>{
  ev('P.x=3200; P.z=-1800;');
  ev('updateChunks()');
  let far=0, d=[];
  for(let i=0;i<60;i++){
    const p=ev('spotNear(P.x,P.z,72,190,8)');
    const dist=Math.hypot(p.x-ev('P.x'), p.z-ev('P.z'));
    d.push(dist);
    if(dist>260) far++;
  }
  d.sort((a,b)=>a-b);
  console.log('    3.6 km from home: nearest '+d[0].toFixed(0)+
              ' m, furthest '+d[d.length-1].toFixed(0)+' m, '+far+' out of range');
  if(far) throw new Error('respawns landing miles away');
});

step('and you can still walk out of the far corner', ()=>{
  ev('P.x=11800; P.z=11800; updateChunks(true)');
  ev('for(const k in K) K[k]=false;');
  const x0=ev('P.x'), z0=ev('P.z');
  ev('K.w=true'); frames(120); ev('K.w=false');
  const moved=Math.hypot(ev('P.x')-x0, ev('P.z')-z0);
  console.log('    11.8 km out, 2 s of walking moved you '+moved.toFixed(1)+' m');
  if(moved < 2) throw new Error('something is holding you in place out there');
});

report();
