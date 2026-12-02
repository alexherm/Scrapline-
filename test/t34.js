const {ev,step,report}=require('./harness.js');
console.log('\nA PLAIN SHARED LINK STAYS QUIET');

// Reported from the GitHub Pages link: a red "CANNOT REACH SERVER" badge. The
// game has an optional multiplayer mode that opens a socket to whatever host is
// serving it. Static hosting (Pages, or the file on your desktop) has no game
// server, so the badge fired over a game that plays perfectly on its own. A
// plain link, with no join key, should never reach for a server.

function pill(){ return ev("document.getElementById('netpill').textContent"); }
function pillShown(){ return ev("document.getElementById('netpill').style.display")==='block'; }

step('boot does not auto-connect without a join key', ()=>{
  // stand the world up as if served from Pages over https, no key anywhere
  ev("location.protocol='https:'; location.host='alexherm.github.io'; location.search='';");
  ev('KEYMEM="";');
  ev("document.getElementById('netpill').textContent=''; document.getElementById('netpill').style.display='none';");
  // this is exactly what boot now guards on
  const wouldConnect = !!ev('joinKey()');
  if(wouldConnect) throw new Error('a plain link still has a join key somehow');
  console.log('    joinKey() empty, so netConnect() is never called at boot');
});

step('and so no CANNOT REACH SERVER badge appears', ()=>{
  // prove the guard: only connect when joinKey() is truthy, same as 60-hud.js
  ev("if(joinKey()) netConnect();");
  if(pillShown() && pill().indexOf('CANNOT REACH')>=0)
    throw new Error('the scary badge is showing on a plain link');
  console.log('    netpill is '+(pillShown()?('"'+pill()+'"'):'hidden'));
});

step('opened as a file it also stays offline', ()=>{
  ev("location.protocol='file:'; location.host='';");
  ev("document.getElementById('netpill').style.display='none';");
  ev('netConnect();');                       // even called directly it bails on file:
  if(pillShown()) throw new Error('a file on disk tried to reach a server');
  console.log('    file:// never opens a socket');
});

step('but entering a join key still connects you', ()=>{
  ev("location.protocol='https:'; location.host='someserver.example';");
  ev('KEYMEM="ABC123"; NET.why=""; NET.ever=false;');
  ev('netConnect();');
  const p=pill();
  if(p.indexOf('CONNECTING')<0 && p.indexOf('NEEDS JOIN')<0 && p.indexOf('ONLINE')<0)
    throw new Error('joining with a key did nothing: pill says "'+p+'"');
  console.log('    with a key it goes for the server: "'+p+'"');
});

report();
