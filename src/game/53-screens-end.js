function menuEnd(title,col,body){
  menu('<h1 style="color:'+col+'">'+title+'</h1><p>'+body+'</p>'+
    '<div class="mrow"><button class="mbtn go" data-again="1">RUN IT AGAIN</button></div>');
}
function veil(show){ veilEl.classList.toggle('gone',!show); }
function begin(mode){
  if(over){ location.reload(); return; }
  MODE = mode==='squad' ? 'squad' : 'solo';
  if(MODE==='squad' && !mates.length){
    for(let i=0;i<3;i++) makeMate(i);
    for(let i=0;i<4;i++) addPerson('raider');   // the island answers in kind
    feed('BRAY, KESS and ODIN dropped with you','#7fb6d8');
  }
  audioInit();
  if(!HOUSE) buildHouse();                    // built on the first drop, then kept
  if(HOUSE){                                  // you start on your own doorstep
    const dx=HOUSE.x, dz=HOUSE.z+HOUSE.d/2+3.2;
    if(free(dx,dz,.6)){ P.x=dx; P.z=dz; }
    yaw = 0;                                  // looking at your own front door
  }
  refreshHouse();
  P.fl=0; P.y=0; P.lift=0;
  buildRunway();                              // sweep the airfield first
  if(!RAIN) makeRain();
  updateChunks(true);                         // then land around wherever you start
  spawnCar();
  RUN_T = 1200 + (SAVE.clock||0)*120;
  runWarned = {};
  // pick up where you left off
  LV.level = Math.max(1, SAVE.level||1);
  LV.q     = Math.min(3, Math.max(0, SAVE.q||0));
  const carried = LV.level - 1;
  // clear out any raiders from a previous drop, so two goes never stack up
  for(let i=npcs.length-1;i>=0;i--){
    if(npcs[i].kind!=='raider') continue;
    scene.remove(npcs[i].g);
    npcs.splice(i,1);
  }
  for(let i=0;i<4;i++) addPerson('raider');     // the island's standing four
  newGoal();
  // your rewards keep stacking forever
  P.maxhp = 100 + (SAVE.hull||0)*10 + carried*12; P.hp = P.maxhp;
  P.downed=false; P.bleed=0;
  P.patches = 1 + (SAVE.kit||0) + carried;
  // the island does not. past level 9 it sends elites instead of crowds, so it
  // stays hard without becoming a slideshow you cannot win.
  const wave = Math.min(carried, 8);
  for(let i=0;i<wave;i++){
    addPerson('raider');
    addPerson('raider', LV.level>=3);
  }
  const overflow = Math.max(0, carried - 8);
  for(let i=0;i<Math.min(overflow,6);i++) addPerson('raider', true);
  if(carried) feed('back in at level '+LV.level,'#6fd08c');
  if(MAP==='nyc' && NYC_NOTE) feed(NYC_NOTE,'#8fd0ff');
  if(SAVE.gun >= 2) equip(GUNS[5]);
  else if(SAVE.gun >= 1) equip(GUNS[2]);
  makePet();
  feed(petById(SAVE.active).name+' drifted in beside you','#4ff0e0');
  veil(false); started=true;
  renderer.domElement.focus();
  try{ const p=renderer.domElement.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); }
  catch(err){ /* frame won't allow it — arrow keys cover us */ }
}
screen('home');
