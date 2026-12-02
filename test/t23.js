const vm=require('vm');
const base=require('./harness.js');
const {step,report}=base;
console.log('\nEVERY CAR, TRUCK, PLANE, HELICOPTER AND JET');

const store={};
function boot(){
  const sb=Object.assign({}, base.sandbox);
  let raf=null;
  sb.requestAnimationFrame=cb=>{raf=cb;return 1;};
  sb.cancelAnimationFrame=()=>{};
  sb.localStorage={getItem:k=>(k in store?store[k]:null),
    setItem:(k,v)=>{store[k]=String(v);}, removeItem:k=>{delete store[k];}};
  sb.window=sb; sb.globalThis=sb; sb.self=sb;
  const c=vm.createContext(sb);
  vm.runInContext('"use strict";'+base.code, c, {filename:'game.js'});
  return {ev:e=>vm.runInContext(e,c),
          frames:n=>{for(let i=0;i<n;i++){ if(!raf) return; const k=raf; raf=null; k(Date.now()); }},
          html:()=>vm.runInContext("document.getElementById('vwrap').innerHTML",c),
          click:sel=>vm.runInContext("(function(){const b=veilEl.querySelector('"+sel+
                 "'); b.onclick({stopPropagation(){}});})()",c)};
}

step('a fresh save owns the whole fleet', ()=>{
  const g=boot();
  g.click('[data-guest]');
  const by=c=>g.ev("VEHICLES.filter(v=>VCLASS(v)==='"+c+"').length");
  console.log('    owned '+g.ev('SAVE.garage.length')+' of '+g.ev('VEHICLES.length')+
              ':  cars '+by('CARS')+'  supercars '+by('SUPERCARS')+'  trucks '+by('TRUCKS')+
              '  planes '+by('PLANES')+'  helicopters '+by('HELICOPTERS')+'  jets '+by('JETS'));
  if(g.ev('SAVE.garage.length')!==g.ev('VEHICLES.length')) throw new Error('only '+g.ev('SAVE.garage.length'));
});

step('an old save with next to nothing in it gets topped up', ()=>{
  store['scrapline:guest']=JSON.stringify({v:4, bank:900, level:3, owned:['prism','moss'],
    active:'moss', garage:['runner'], out:[], car:'runner', codes:[], eggs:7});
  const g=boot();
  console.log('    a save with 1 vehicle now holds '+g.ev('SAVE.garage.length'));
  console.log('    floored to level '+g.ev('SAVE.level')+', bank '+g.ev('SAVE.bank')+
              ';  kept active pet '+g.ev('SAVE.active')+' and '+g.ev('SAVE.eggs')+' eggs opened');
  if(g.ev('SAVE.garage.length')!==g.ev('VEHICLES.length')) throw new Error('not topped up');
  if(g.ev('SAVE.level')<9) throw new Error('level not floored');
  if(g.ev('SAVE.bank')<1200000) throw new Error('bank not floored');
  if(g.ev('SAVE.active')!=='moss') throw new Error('it trampled the rest of the save');
  if(g.ev('SAVE.eggs')!==7) throw new Error('it trampled the egg count');
  const miss=g.ev("VEHICLES.filter(v=>SAVE.garage.indexOf(v.id)<0).map(v=>v.id)");
  if(miss.length) throw new Error('missing: '+miss.slice(0,5).join(','));
});

step('and it stays topped up next time you open it', ()=>{
  const g=boot();
  if(g.ev('SAVE.garage.length')!==g.ev('VEHICLES.length')) throw new Error('lost them again');
  console.log('    reopened: still '+g.ev('SAVE.garage.length')+' vehicles');
});

step('the garage has nothing left to buy', ()=>{
  const g=boot();
  g.ev("screen('garage')");
  const h=g.html();
  console.log('    '+(h.match(/OUT FRONT/g)||[]).length+' out front, '+
              (h.match(/BRING OUT/g)||[]).length+' to bring out, '+
              (h.match(/data-buycar/g)||[]).length+' to buy');
  if(h.indexOf('data-buycar')>=0) throw new Error('still asking you to pay for one');
  if(h.indexOf('of them are yours')<0) throw new Error('does not say they are all yours');
});

step('the whole fleet is parked outside by default', ()=>{
  const g=boot();
  g.ev('over=false; started=false;'); g.ev('begin("solo")');
  console.log('    cap '+g.ev('PARK_CAP()')+', on the map '+g.ev('FLEET.length')+
              ', '+g.ev('FLEET.reduce((n,c)=>n+c.rig.g.children.length,0)')+' parts in total');
  if(g.ev('FLEET.length')!==g.ev('VEHICLES.length')) throw new Error('parked '+g.ev('FLEET.length'));
  if(new Set(g.ev('FLEET.map(c=>c.def.id)')).size!==g.ev('VEHICLES.length')) throw new Error('duplicates');
});

step('every class is actually sitting out there', ()=>{
  const g=boot();
  g.ev('over=false; started=false;'); g.ev('begin("solo")');
  console.log('    '+g.ev("VCLASSES.map(c=>c+' '+FLEET.filter(x=>VCLASS(x.def)===c).length).join('   ')"));
  for(const c of g.ev('VCLASSES')){
    const a=g.ev("FLEET.filter(x=>VCLASS(x.def)==='"+c+"').length");
    const b=g.ev("VEHICLES.filter(v=>VCLASS(v)==='"+c+"').length");
    if(a!==b) throw new Error(c+': '+a+' of '+b+' turned up');
  }
});

step('turning PARK EVERYTHING off falls back to thirty', ()=>{
  const g=boot();
  g.ev("screen('garage')");
  g.click('[data-allout]');
  console.log('    switched off: cap '+g.ev('PARK_CAP()')+
              ', on the map '+g.ev('FLEET.length'));
  if(g.ev('FLEET.length')!==30) throw new Error('parked '+g.ev('FLEET.length'));
});

step('and that choice survives closing the game', ()=>{
  const g=boot();
  console.log('    reopened with PARK EVERYTHING '+(g.ev('SAVE.opts.allout')?'ON':'OFF')+
              ', '+g.ev('FLEET.length')+' on the map');
  if(g.ev('SAVE.opts.allout')) throw new Error('did not stay off');
  g.ev("screen('garage')"); g.click('[data-allout]');
  const g2=boot();
  if(!g2.ev('SAVE.opts.allout')) throw new Error('could not turn it back on');
  console.log('    turned back on and that saved too, '+g2.ev('FLEET.length')+' out again');
});

step('you can get into one of them with the whole fleet on the map', ()=>{
  const g=boot();
  g.ev('over=false; started=false;'); g.ev('begin("solo")');
  g.ev('started=true; over=false;');
  g.ev('for(const k in K) K[k]=false;');
  g.ev('(function(){ const c=FLEET.find(x=>x.def.jet); P.x=c.x+2; P.z=c.z; })()');
  if(!g.ev('enterCar()')) throw new Error('could not get in');
  const nm=g.ev('CAR.def.name');
  g.ev('K.w=true'); g.frames(460); g.ev('K.w=false');
  console.log('    walked to the nearest jet, got into the '+nm+
              ', airborne: '+g.ev('CAR.air')+' at '+g.ev('CAR.y').toFixed(0)+' m');
  if(!g.ev('CAR.air')) throw new Error('it will not fly with the whole fleet out');
});

report();
