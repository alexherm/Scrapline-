const {ev,frames,step,report,document_}=require('./harness.js');
console.log('\nSCROLLING, AND A BACK BUTTON THAT GOES BACK');

const back = () => ev("document.getElementById('vback').classList.contains('on')");
const top_ = () => ev("document.getElementById('vtop').classList.contains('on')");
const here = () => ev("NAV[NAV.length-1]||'home'");

step('the menu box is set up to scroll', ()=>{
  const css=require('fs').readFileSync('/mnt/user-data/outputs/scrapline-3d.html','utf8');
  const blk=css.slice(css.indexOf('#veil{position:fixed'), css.indexOf('#veil.gone'));
  for(const want of ['overflow-y:auto','-webkit-overflow-scrolling:touch','touch-action:pan-y']){
    if(blk.indexOf(want)<0) throw new Error('missing '+want);
  }
  if(css.indexOf('#vwrap{max-width:470px;width:100%;margin:auto')<0)
    throw new Error('the wrap will still clip its own top off');
  console.log('    overflow-y:auto, touch scrolling on, and margin:auto so the top is reachable');
});

step('no back button on the title screen', ()=>{
  ev("screen('home')");
  console.log('    on '+here()+': back button '+(back()?'shown':'hidden'));
  if(back()) throw new Error('back button on the home screen');
});

step('and no back button on the login screen', ()=>{
  ev("screen('login')");
  if(back()) throw new Error('back button on the login screen');
  console.log('    on login: hidden, as it should be');
});

step('it shows up on every screen you can be in', ()=>{
  const shown=[], missing=[];
  for(const n of ['garage','maps','shop','kennel','code','access','rescue','credits',
                  'priv','pub','newuser']){
    ev("screen('"+n+"')");
    (back()?shown:missing).push(n);
  }
  console.log('    shown on: '+shown.join(', '));
  if(missing.length) throw new Error('no back button on: '+missing.join(', '));
});

step('BACK goes where you came from, not just home', ()=>{
  ev("screen('home')");
  ev("screen('shop')");
  ev("screen('kennel')");
  console.log('    home -> shop -> kennel, now on '+here());
  ev('goBack()');
  if(here()!=='shop') throw new Error('went to '+here()+' instead of shop');
  console.log('    back once  -> '+here());
  ev('goBack()');
  if(here()!=='home') throw new Error('went to '+here()+' instead of home');
  console.log('    back again -> '+here());
  if(back()) throw new Error('back button still showing at home');
});

step('tapping the button itself works', ()=>{
  ev("screen('home'); screen('garage');");
  ev("document.getElementById('vback').click()");
  console.log('    tapped BACK from the garage, landed on '+here());
  if(here()!=='home') throw new Error('button did nothing');
});

step('escape backs out of a menu instead of pausing', ()=>{
  ev("screen('home'); screen('garage');");
  ev("keyDown({key:'Escape',target:{tagName:'DIV'},preventDefault(){}})");
  console.log('    escape in the garage -> '+here()+'   paused: '+ev('paused'));
  if(here()!=='home') throw new Error('escape went to '+here());
  if(ev('paused')) throw new Error('escape paused the game instead of backing out');
});

step('backspace does the same', ()=>{
  ev("screen('home'); screen('shop');");
  ev("keyDown({key:'Backspace',target:{tagName:'DIV'},preventDefault(){}})");
  if(here()!=='home') throw new Error('backspace went to '+here());
  console.log('    backspace in the pet shop -> '+here());
});

step('page up and down scroll a long list', ()=>{
  ev("screen('home'); screen('garage');");
  ev('veilEl.scrollTop=0; veilEl.clientHeight=700; veilEl.scrollHeight=9000;');
  ev("keyDown({key:'PageDown',target:{tagName:'DIV'},preventDefault(){}})");
  const a=ev('veilEl.scrollTop');
  ev("keyDown({key:'End',target:{tagName:'DIV'},preventDefault(){}})");
  const b=ev('veilEl.scrollTop');
  ev("keyDown({key:'Home',target:{tagName:'DIV'},preventDefault(){}})");
  const c=ev('veilEl.scrollTop');
  console.log('    page down -> '+a+'   end -> '+b+'   home -> '+c);
  if(a<=0) throw new Error('page down did nothing');
  if(b!==9000) throw new Error('end did not go to the bottom');
  if(c!==0) throw new Error('home did not go back to the top');
});

step('a long screen offers a jump back to the top', ()=>{
  ev("screen('home');");
  ev('veilEl.clientHeight=700; veilEl.scrollHeight=9000;');
  ev("screen('garage')");
  console.log('    garage with 100 rows: TOP button '+(top_()?'shown':'hidden'));
  if(!top_()) throw new Error('no way back to the top of a long list');
  ev('veilEl.scrollTop=4000;');
  ev("document.getElementById('vtop').click()");
  if(ev('veilEl.scrollTop')!==0) throw new Error('TOP did not scroll up');
  console.log('    tapping it put the list back to 0');
});

step('a short screen does not clutter itself with one', ()=>{
  ev('veilEl.clientHeight=700; veilEl.scrollHeight=400;');
  ev("screen('home'); screen('maps')");
  console.log('    maps screen: TOP button '+(top_()?'shown':'hidden'));
  if(top_()) throw new Error('TOP button on a screen that fits');
});

step('opening a new screen starts you at the top of it', ()=>{
  ev('veilEl.scrollTop=3000;');
  ev("screen('shop')");
  console.log('    scrolled to 3000, opened the pet shop, now at '+ev('veilEl.scrollTop'));
  if(ev('veilEl.scrollTop')!==0) throw new Error('kept the old scroll position');
});

step('the garage still has the whole fleet in it to scroll through', ()=>{
  ev("screen('garage')");
  const h=ev("document.getElementById('vwrap').innerHTML");
  let n=0;
  const all=ev('VEHICLES.map(v=>v.name)');
  for(const v of all) if(h.indexOf('>'+v+'<')>=0) n++;
  console.log('    '+n+' vehicle names on the one screen, under '+
              ev('VCLASSES.length')+' headings');
  if(n!==all.length) throw new Error('only '+n+' of '+all.length+' are on the screen');
});

report();
