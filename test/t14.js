const {sandbox,ev,frames,step,report}=require('./harness.js');
console.log('\nLOSING A SAVE, AND GETTING IT BACK');

step('a level 9 save survives a wipe, in the backup', ()=>{
  ev("USER='ALEX'; saveReset();");
  ev("SAVE.level=9; SAVE.bank=7400; SAVE.owned=['prism','chroma']; SAVE.garage=['kite']; saveWrite();");
  console.log('    playing: level '+ev('SAVE.level')+', bank '+ev('SAVE.bank'));
  // now wipe it, the way START OVER does
  ev("backupSave(); Object.assign(SAVE,{v:4,bank:0,level:1,q:0,bestLv:1,owned:['prism'],garage:[],codes:[]}); saveWrite();");
  console.log('    after a wipe: level '+ev('SAVE.level')+', bank '+ev('SAVE.bank'));
  const bak=ev('readBackup()');
  console.log('    the backup still holds: level '+bak.level+', bank '+bak.bank+
              ', '+bak.owned.length+' pets, '+bak.garage.length+' vehicles');
  if(bak.level!==9) throw new Error('the backup did not keep the level');
});

step('restoring brings it all back', ()=>{
  ev("(function(){ const bak=readBackup(); backupSave(); Object.assign(SAVE,bak); saveWrite(); })()");
  console.log('    restored: level '+ev('SAVE.level')+', bank '+ev('SAVE.bank')+
              ', '+ev('SAVE.owned.length')+' pets, '+ev('SAVE.garage.length')+' vehicles');
  if(ev('SAVE.level')!==9) throw new Error('restore failed');
  if(ev('SAVE.bank')!==7400) throw new Error('bank not restored');
});

step('a big step backwards is spotted and kept', ()=>{
  ev("USER='SAM'; saveReset();");
  ev("SAVE.level=12; SAVE.bank=9000; saveWrite();");
  ev("SAVE.level=1; SAVE.bank=0; saveWrite();");       // something goes wrong
  const bak=ev('readBackup()');
  console.log('    went from level 12 to level 1 -> backup holds level '+bak.level);
  if(bak.level!==12) throw new Error('did not notice the loss');
});

step('normal play does not keep overwriting the backup with worse', ()=>{
  ev("USER='KIT'; saveReset();");
  ev("SAVE.level=5; SAVE.bank=3000; saveWrite();");
  ev("SAVE.level=6; SAVE.bank=3500; saveWrite();");
  ev("SAVE.level=7; SAVE.bank=4000; saveWrite();");
  const bak=ev('readBackup()');
  console.log('    climbed 5 -> 6 -> 7, backup trails at level '+bak.level);
  if((bak.level||1) < 5) throw new Error('backup fell behind badly');
});

step('setting the level by hand works and keeps a backup', ()=>{
  ev("USER='ALEX'; saveReset(); saveLoad();");
  const before=ev('SAVE.level');
  ev("(function(){ backupSave(); SAVE.level=9; SAVE.q=0;"+
     " if(SAVE.level>SAVE.bestLv) SAVE.bestLv=SAVE.level; saveWrite(); })()");
  console.log('    set by hand: '+before+' -> '+ev('SAVE.level')+
              ', best ever now '+ev('SAVE.bestLv'));
  if(ev('SAVE.level')!==9) throw new Error('could not set it');
});

step('and the level you set is the one you drop in at', ()=>{
  ev('over=false; started=false; mates.length=0;');
  ev('begin("solo")');
  console.log('    dropped in at level '+ev('LV.level')+', hull '+ev('P.maxhp')+
              ', zombies '+ev('npcs.filter(n=>n.kind==="raider").length'));
  if(ev('LV.level')!==9) throw new Error('the run did not use it');
  if(ev('P.maxhp')<=100) throw new Error('level bonuses missing');
});

step('nothing is loaded before someone signs in', ()=>{
  const vm=require('vm');
  const {code,el,document_}=require('./harness.js');
  const store={};
  const n={}; let r=null;
  const sb=Object.assign({},sandbox);
  sb.localStorage={getItem:k=>(k in store?store[k]:null),
    setItem:(k,v)=>{store[k]=String(v);}, removeItem:k=>{delete store[k];}};
  sb.document=Object.assign({},document_,{getElementById:i=>(n[i]=n[i]||el())});
  sb.requestAnimationFrame=cb=>{r=cb;return 1;};
  sb.window=sb; sb.globalThis=sb;
  const c=vm.createContext(sb);
  vm.runInContext('"use strict";'+code,c,{filename:'boot.js'});
  const g=e=>vm.runInContext(e,c);
  console.log('    fresh launch -> signed in as "'+g('USER')+'", level shows '+g('SAVE.level'));
  if(g('USER')!=='') throw new Error('it signed itself in');
});

report();
