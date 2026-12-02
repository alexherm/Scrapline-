const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nGETTING BACK DOWN');
function airborne(id, alt){
  ev("SAVE.garage=['"+id+"']; SAVE.car='"+id+"';");
  ev('over=false; started=false; mates.length=0;');
  ev('begin("solo")'); ev('started=true; P.downed=false; over=false;');
  ev('for(const k in K) K[k]=false;');
  ev('(function(){ const c=FLEET[0]; c.inside=true; c.air=true; c.wrecked=false; c.hp=c.max;'+
     ' c.y='+alt+'; c.v=c.def.top*0.7; c.flying=30; c.pitch=0; c.landing=false; CAR=c; })()');
}
const press=k=>ev("keyDown({key:'"+k+"',preventDefault(){},target:{tagName:'BODY'}})");
const release=k=>ev("K['"+k+"']=false");

step('plane: E at altitude flies it down and leaves you holding it', ()=>{
  airborne('kite', 150);
  console.log('    at '+ev('CAR.y').toFixed(0)+'m, pressed E');
  press('e'); release('e');
  if(!ev('CAR.landing')) throw new Error('E did not start a landing');
  let f=0;
  while(f<200*60 && ev('CAR.air')){ frames(10); f+=10; }
  console.log('    '+(f/60).toFixed(0)+'s later -> down at '+ev('CAR.y').toFixed(0)+
              'm, '+(ev('onStrip(CAR.x,CAR.z,16)')?'on the strip':'in a field')+
              ', still in the seat: '+ev('CAR.inside')+', wrecked: '+ev('CAR.wrecked'));
  if(ev('CAR.air')) throw new Error('never landed');
  if(!ev('CAR.inside')) throw new Error('threw you out of your own aeroplane');
  if(ev('CAR.wrecked')) throw new Error('wrecked it');
  // and it has stopped, rather than bouncing back into the air
  for(let i=0;i<60;i++) frames(10);
  if(ev('CAR.air')) throw new Error('bounced back off the runway');
  console.log('    rolled out to '+ev('CAR.v').toFixed(1)+' m/s and stayed down');
});

step('helicopter: straight down, and you keep the helicopter', ()=>{
  airborne('kestrel', 120);
  press('e'); release('e');
  if(!ev('CAR.landing')) throw new Error('E did not start a landing');
  let f=0;
  while(f<200*60 && ev('CAR.air')){ frames(10); f+=10; }
  console.log('    '+(f/60).toFixed(0)+'s later -> down at '+ev('CAR.y').toFixed(1)+
              'm, '+(ev('onStrip(CAR.x,CAR.z,16)')?'on the strip':'in a field')+
              ', still in the seat: '+ev('CAR.inside'));
  if(ev('CAR.air')) throw new Error('the helicopter never set you down');
  if(!ev('CAR.inside')) throw new Error('threw you out of your own helicopter');
  if(ev('CAR.wrecked')) throw new Error('wrecked it');
});

step('you can call the landing off and keep flying', ()=>{
  airborne('kite', 150);
  press('e'); release('e');
  frames(60);
  press('e'); release('e');
  console.log('    pressed E twice -> landing: '+ev('CAR.landing')+
              ', still inside: '+ev('CAR.inside'));
  if(ev('CAR.landing')) throw new Error('could not call it off');
  if(!ev('CAR.inside')) throw new Error('it put you out anyway');
});

step('touching the controls takes it back off autopilot', ()=>{
  airborne('kite', 150);
  press('e'); release('e');
  frames(30);
  press('q');            // pull the nose up yourself
  frames(10);
  console.log('    grabbed the stick -> landing: '+ev('CAR.landing'));
  release('q');
  if(ev('CAR.landing')) throw new Error('autopilot ignored you');
});

step('you end up standing beside it, not inside a wall', ()=>{
  airborne('kestrel', 60);
  press('e'); release('e');
  let f=0;
  while(f<60*60 && ev('CAR.inside')){ frames(10); f+=10; }
  const d=ev('Math.hypot(P.x-CAR.x, P.z-CAR.z)');
  const clear=ev('!solids.some(s=>Math.abs(P.x-s.x)<s.hw+0.55&&Math.abs(P.z-s.z)<s.hd+0.55)');
  console.log('    standing '+d.toFixed(1)+'m from it, on clear ground: '+clear);
  if(!clear) throw new Error('you were put inside something solid');
  if(d>6) throw new Error('you were put miles away');
});

step('you can get straight back in afterwards', ()=>{
  const got=ev('enterCar()');
  console.log('    pressed E again -> back inside: '+ev('CAR.inside'));
  if(!ev('CAR.inside')) throw new Error('cannot board it again');
  ev('exitCar()');
});

report();
