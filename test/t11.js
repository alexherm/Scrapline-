const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nFLYING ON A CONTROLLER');
const PAD={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
ev('navigator.getGamepads = undefined');
sandbox.navigator.getGamepads = () => [PAD];
function reset(){ PAD.axes=[0,0,0,0]; for(const b of PAD.buttons) b.pressed=false; }

function grounded(id){
  ev("SAVE.garage=['"+id+"']; SAVE.car='"+id+"';");
  ev('over=false; started=false; mates.length=0;');
  ev('begin("solo")'); ev('started=true; P.downed=false; over=false;');
  ev('for(const k in K) K[k]=false;');
  reset();
  ev('(function(){ const c=FLEET[0]; P.x=c.x+2; P.z=c.z; CAR=c; })()');
  ev('enterCar()');
}

step('the pad is seen at all', ()=>{
  grounded('kestrel');
  frames(4);
  console.log('    controller detected: '+ev('PAD.on'));
  if(!ev('PAD.on')) throw new Error('pad not picked up');
});

step('Y lifts the helicopter off the ground', ()=>{
  grounded('kestrel');
  frames(4);
  PAD.buttons[3].pressed=true;          // Y
  frames(180);
  PAD.buttons[3].pressed=false;
  console.log('    held Y for 3s -> '+ev('CAR.y').toFixed(0)+'m up, airborne: '+ev('CAR.air'));
  if(!ev('CAR.air')) throw new Error('Y does not lift it');
});

step('X brings it back down', ()=>{
  const up=ev('CAR.y');
  PAD.buttons[2].pressed=true;          // X
  frames(240);
  PAD.buttons[2].pressed=false;
  console.log('    held X -> from '+up.toFixed(0)+'m down to '+ev('CAR.y').toFixed(0)+'m');
  if(ev('CAR.y') >= up) throw new Error('X does not bring it down');
});

step('the left stick moves and turns it', ()=>{
  grounded('kestrel');
  frames(4);
  PAD.buttons[3].pressed=true; frames(150); PAD.buttons[3].pressed=false;
  const y0=ev('CAR.yaw');
  PAD.axes[0]=1; frames(60); PAD.axes[0]=0;
  console.log('    stick right -> turned '+(ev('CAR.yaw')-y0).toFixed(2)+' rad');
  const x0=ev('CAR.x'), z0=ev('CAR.z');
  PAD.axes[1]=-1; frames(90); PAD.axes[1]=0;
  console.log('    stick forward -> moved '+
    Math.hypot(ev('CAR.x')-x0, ev('CAR.z')-z0).toFixed(0)+'m');
  if(ev('CAR.yaw')===y0) throw new Error('the stick does not turn it');
});

step('B drops a bomb, A lands it', ()=>{
  ev('BOMBS.length=0');
  ev('CAR.bombs=8; CAR.bombDelay=0;');
  PAD.buttons[1].pressed=true; frames(2); PAD.buttons[1].pressed=false; frames(2);
  console.log('    B -> bombs in the air: '+ev('BOMBS.length')+
              ', left on the rails: '+ev('CAR.bombs'));
  if(ev('BOMBS.length')<1) throw new Error('B did not drop a bomb');
  PAD.buttons[0].pressed=true; frames(2); PAD.buttons[0].pressed=false; frames(2);
  console.log('    A -> landing: '+ev('CAR.landing'));
  if(!ev('CAR.landing')) throw new Error('A did not start a landing');
});

step('Y and X fly the plane too', ()=>{
  grounded('kite');
  frames(4);
  PAD.axes[1]=-1;                      // stick forward is throttle on a plane
  frames(300);
  console.log('    stick forward 5s -> '+ev('CAR.v').toFixed(0)+' m/s, airborne: '+ev('CAR.air'));
  if(!ev('CAR.air')) throw new Error('cannot take off on a pad');
  PAD.axes[1]=0;
  const y0=ev('CAR.y');
  PAD.buttons[3].pressed=true; frames(150); PAD.buttons[3].pressed=false;
  console.log('    Y -> climbed from '+y0.toFixed(0)+'m to '+ev('CAR.y').toFixed(0)+'m');
  if(ev('CAR.y') <= y0) throw new Error('Y does not climb the plane');
});

step('on foot the buttons go back to their normal jobs', ()=>{
  grounded('hauler');
  ev('exitCar()');
  frames(4);
  ev('P.patches=3; P.hp=10; P.maxhp=100;');
  PAD.buttons[1].pressed=true; frames(2); PAD.buttons[1].pressed=false; frames(2);
  console.log('    out of the car, B -> used a patch, health now '+Math.round(ev('P.hp')));
  if(ev('P.hp')<=10) throw new Error('B stopped being the med patch on foot');
});

report();
