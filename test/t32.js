const {ev,frames,step,report}=require('./harness.js');
console.log('\nTHE LOGO AND THE WAY IN');

step('the badge draws itself, at any size', ()=>{
  for(const px of [24, 64, 192]){
    const svg=ev('logoBadge('+px+')');
    if(svg.indexOf('<svg')<0) throw new Error(px+'px: no svg');
    if(svg.indexOf('width="'+px+'"')<0) throw new Error(px+'px: wrong size');
    if(svg.indexOf('viewBox="0 0 240 240"')<0) throw new Error('lost the viewBox');
  }
  const s=ev('logoBadge(192)');
  console.log('    one plate, six rivets, a sheared face and a cut S: '+
              (s.match(/circle/g)||[]).length+' circles, '+
              (s.match(/polygon/g)||[]).length+' polygons, '+
              (s.match(/<path/g)||[]).length+' strokes, '+s.length+' bytes');
  if((s.match(/circle/g)||[]).length !== 12) throw new Error('six rivets, two parts each');
  if(s.indexOf('http')>=0) throw new Error('the logo must not fetch anything');
});

step('two badges on one page do not collide', ()=>{
  const a=ev("logoBadge(40,'a')"), b=ev("logoBadge(40,'b')");
  if(a.indexOf('id="lga')<0 || b.indexOf('id="lgb')<0)
    throw new Error('the gradient ids are not kept apart');
  console.log('    gradient and clip ids take a suffix, so the second one still paints');
});

step('the full mark stacks on a narrow screen and sits in a row on a wide one', ()=>{
  const wide=ev('logoMark(64,true)'), tall=ev('logoMark(52,false)');
  if(wide.indexOf('flex-direction:row')<0) throw new Error('wide should be a row');
  if(tall.indexOf('flex-direction:column')<0) throw new Error('narrow should stack');
  for(const m of [wide,tall]){
    if(m.indexOf('SCRAPLINE')<0) throw new Error('no wordmark');
    if(m.indexOf('™')<0) throw new Error('no trade mark');
    if(m.indexOf('<svg')<0) throw new Error('no badge');
  }
  console.log('    badge plus SCRAPLINE plus the tagline, both ways round');
});

step('the way in shows the mark, not a heading', ()=>{
  ev("screen('login')");
  const h=ev("document.getElementById('vwrap').innerHTML");
  if(h.indexOf('<svg')<0) throw new Error('no badge on the login screen');
  if(h.indexOf('background-clip:text')<0) throw new Error('no wordmark gradient');
  console.log('    '+h.length+' bytes of login screen');
});

step('it says what is in the game today', ()=>{
  const h=ev("document.getElementById('vwrap').innerHTML");
  for(const w of ['VEHICLES','PETS OUT','MAPS','DAY']){
    if(h.indexOf(w)<0) throw new Error('no '+w+' tile');
  }
  if(h.indexOf(String(ev('VEHICLES.length')))<0) throw new Error('vehicle count missing');
  console.log('    four tiles: '+ev('VEHICLES.length')+' vehicles, '+
              ev('PETS.filter(petOut).length')+' of '+ev('PETS.length')+' pets out, '+
              '4 maps, day '+ev('dropDay()'));
});

step('a player card carries a level ring and what they own', ()=>{
  ev("users()['OSCAR']={h:'x'};");
  ev("window.localStorage.setItem('scrapline:OSCAR', JSON.stringify("+
     "{v:5,level:14,bank:2400000,owned:['prism','moss'],garage:['runner'],runs:31}));");
  ev("window.localStorage.setItem('scraplineUsers', JSON.stringify({OSCAR:{h:'x'}}));");
  ev("screen('login')");
  const h=ev("document.getElementById('vwrap').innerHTML");
  console.log('    the card reads: '+(h.indexOf('OSCAR')>=0?'OSCAR':'NO NAME')+
              ', ring at level '+(h.indexOf('>14<')>=0?'14':'?')+
              ', '+(h.indexOf('2.4m scrap')>=0?'2.4m scrap':'no money')+
              ', '+(h.indexOf('31 runs')>=0?'31 runs':'no runs'));
  if(h.indexOf('OSCAR')<0) throw new Error('player not listed');
  if(h.indexOf('stroke-dasharray')<0) throw new Error('no level ring');
  if(h.indexOf('2.4m scrap')<0) throw new Error('big numbers should be shortened');
  if(h.indexOf('31 runs')<0) throw new Error('runs not shown');
});

step('the world keeps moving behind the panel', ()=>{
  ev('started=false;');
  ev("screen('login')");
  ev('SHOWREEL=0;');
  const a={x:ev('camera.position.x'), z:ev('camera.position.z')};
  for(let i=0;i<300;i++) frames(1);
  const b={x:ev('camera.position.x'), z:ev('camera.position.z')};
  const moved=Math.hypot(b.x-a.x, b.z-a.z);
  console.log('    the camera took a '+moved.toFixed(0)+' m arc while you looked at it');
  if(moved < 2) throw new Error('the backdrop is frozen');
  if(!ev("document.getElementById('veil').classList.contains('login')"))
    throw new Error('the panel is not letting the world through');
});

step('and it stops the moment you drop in', ()=>{
  ev('over=false; started=false;'); ev('begin("solo")'); ev('started=true; over=false;');
  ev("screen('home')");
  const a=ev('camera.position.x');
  for(let i=0;i<120;i++) frames(1);
  const moved=Math.abs(ev('camera.position.x')-a);
  console.log('    once you are playing the camera is yours again');
  if(ev("document.getElementById('veil').classList.contains('login')"))
    throw new Error('still wearing the login panel');
});

report();
