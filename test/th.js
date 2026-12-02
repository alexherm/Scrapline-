const {ev,frames,step,report}=require('./harness.js');
console.log('\nHELICOPTERS, PASS '+(process.argv[2]||'1'));
step('every helicopter puts itself on the strip', ()=>{
  const ids=ev('VEHICLES.filter(v=>v.heli).map(v=>v.id)');
  const bad=[], ts=[], on=[];
  for(const id of ids){
    ev("SAVE.opts.allout=0; SAVE.out=['"+id+"']; SAVE.car='"+id+"';");
    ev('over=false; started=false; mates.length=0;');
    ev('begin("solo")'); ev('started=true; over=false;');
    ev('for(const k in K) K[k]=false;');
    ev("(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; })()");
    if(!ev('enterCar()')){ bad.push(id+': no way in'); continue; }
    ev('K.w=true'); ev('K.q=true');
    let up=false;
    for(let i=0;i<40 && !up;i++){ frames(20); if(ev('CAR.air')) up=true; }
    if(!up){ bad.push(id+': never airborne'); ev('K.w=false'); ev('K.q=false'); continue; }
    for(let i=0;i<30;i++) frames(20);
    ev('K.w=false'); ev('K.q=false'); ev('for(const k in K) K[k]=false;');
    ev('for(const f of FIGHTERS) scene.remove(f.g); FIGHTERS.length=0;');
    ev('interact()');
    let t=0, down=false;
    while(t<150 && !down){ frames(30); t+=0.5; if(!ev('CAR.air')) down=true; }
    if(!down){ bad.push(id+': still up after '+t+'s at '+ev('CAR.y').toFixed(0)+'m'); continue; }
    ts.push(t); if(ev('onStrip(CAR.x,CAR.z,16)')) on.push(id);
  }
  const avg=ts.length?ts.reduce((a,b)=>a+b,0)/ts.length:0;
  console.log('    '+ids.length+' tried, '+ts.length+' down, '+on.length+' on the strip, average '+avg.toFixed(0)+' s');
  if(bad.length) throw new Error(bad.join(' | '));
  if(on.length<ids.length) throw new Error(on.length+' of '+ids.length+' made the strip');
});
report();
