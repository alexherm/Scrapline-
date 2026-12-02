// This one boots the game more than once over the same localStorage, which is the
// only way to prove you are still signed in after you close it and come back.
const vm=require('vm'), fs=require('fs');
const base=require('./harness.js');
const {step,report}=base;
console.log('\nSTAYING SIGNED IN, AND THE NEW FRONT DOOR');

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
                 "'); if(!b) throw new Error('no "+sel+"'); b.onclick({stopPropagation(){}}); return true;})()",c)};
}

let g;
step('first run with nothing saved lands on the login screen', ()=>{
  g=boot();
  const h=g.html();
  console.log('    mark on the screen: '+g.ev('MARK')+g.ev("'\\u2122'")+
              '   notice: '+g.ev('NOTICE'));
  if(h.indexOf('PLAY NOW')<0) throw new Error('not the login screen');
  if(h.indexOf('1,200,000')<0) throw new Error('does not say what you start with');
  if(h.indexOf('™')<0) throw new Error('the mark is not shown');
  if(h.indexOf('2026')<0) throw new Error('no copyright line');
});

step('make a player', ()=>{
  g.ev("screen('newuser')");
  g.ev("document.getElementById('nmbox').value='OSCAR'");
  g.ev("document.getElementById('pwbox').value='island'");
  g.click('[data-create]');
  console.log('    signed in as '+g.ev('USER')+', remembered as '+
              g.ev("lsGet('scraplineLast')")+', stay '+g.ev('staysOn()'));
  if(g.ev('USER')!=='OSCAR') throw new Error('not signed in');
  g.ev('SAVE.bank=2500000; SAVE.level=12; saveWrite();');
});

step('close the game, open it again, still signed in', ()=>{
  const g2=boot();
  console.log('    reopened as '+(g2.ev('USER')||'(nobody)')+
              '   level '+g2.ev('SAVE.level')+'   bank '+g2.ev('SAVE.bank'));
  if(g2.ev('USER')!=='OSCAR') throw new Error('signed out again');
  if(g2.ev('SAVE.bank')!==2500000) throw new Error('save did not come back');
  if(g2.html().indexOf('PLAY SOLO')<0) throw new Error('did not open into the game');
  g=g2;
});

step('three more times, to be sure', ()=>{
  for(let i=0;i<3;i++){
    const gn=boot();
    if(gn.ev('USER')!=='OSCAR') throw new Error('signed out on open '+(i+2));
    if(gn.ev('SAVE.bank')!==2500000) throw new Error('save lost on open '+(i+2));
  }
  console.log('    opened five times in a row, signed in every time');
});

step('turning STAY SIGNED IN off asks for the password again', ()=>{
  g.ev('staySet(false)');
  const g2=boot();
  console.log('    with it off, reopened as '+(g2.ev('USER')||'(nobody)')+
              ' and showed '+(g2.html().indexOf('NEW PLAYER')>=0?'the login screen':'the game'));
  if(g2.ev('USER')) throw new Error('still signed in with the setting off');
  if(g2.html().indexOf('NEW PLAYER')<0) throw new Error('should be back at login');
  g2.ev('staySet(true)');
});

step('signing out puts you back at the door, and the save keeps', ()=>{
  const g2=boot();
  if(g2.ev('USER')!=='OSCAR') throw new Error('not signed in to start with');
  g2.ev("screen('home')");
  g2.click('[data-logout]');
  if(g2.ev('USER')) throw new Error('still signed in');
  if(g2.html().indexOf('NEW PLAYER')<0) throw new Error('not at the login screen');
  const g3=boot();
  console.log('    after signing out: '+(g3.ev('USER')||'(nobody)')+
              ', and OSCAR is still on the list with '+
              g3.ev("peekSave('OSCAR').bank")+' scrap');
  if(g3.ev('USER')) throw new Error('signed itself back in after a sign out');
  if(g3.ev("peekSave('OSCAR').bank")!==2500000) throw new Error('save was wiped');
});

step('the login screen says who is who', ()=>{
  const g2=boot();
  g2.ev("screen('login')");
  const h=g2.html();
  console.log('    the card reads: level '+g2.ev("peekSave('OSCAR').level")+
              ', '+g2.ev("peekSave('OSCAR').pets")+' pets, '+
              g2.ev("peekSave('OSCAR').cars")+' vehicles');
  if(h.indexOf('OSCAR')<0) throw new Error('player not listed');
  // the level moved into the ring on the card, so it is svg text now
  if(h.indexOf('>12<')<0) throw new Error('no level ring on the card');
  if(h.indexOf('stroke-dasharray')<0) throw new Error('the ring is not filled in');
  if(h.indexOf('STAY SIGNED IN')<0) throw new Error('no stay signed in control');
  if(h.indexOf('PLAY AS GUEST')<0) throw new Error('no guest option');
});

step('signing back in with the password works', ()=>{
  const g2=boot();
  g2.ev("PENDING='OSCAR'; screen('pass')");
  g2.ev("document.getElementById('pwbox').value='island'");
  g2.click('[data-signin]');
  console.log('    back in as '+g2.ev('USER')+' on level '+g2.ev('SAVE.level'));
  if(g2.ev('USER')!=='OSCAR') throw new Error('password sign in broken');
  if(g2.ev('SAVE.level')!==12) throw new Error('save not loaded');
  const g3=boot();
  if(g3.ev('USER')!=='OSCAR') throw new Error('not remembered after signing in again');
});

step('a wrong password still gets you nowhere', ()=>{
  const g2=boot();
  g2.ev("USER=''; PENDING='OSCAR'; screen('pass')");
  g2.ev("document.getElementById('pwbox').value='wrong'");
  g2.click('[data-signin]');
  console.log('    wrong password: '+(g2.ev('USER')||'(still nobody)'));
  if(g2.ev('USER')) throw new Error('let a wrong password through');
});

report();
