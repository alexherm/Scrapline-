
// catch anything that blows up before or during the game and put it on the screen,
// because there is no console on a phone
window.__fatal = function(msg){
  var el=document.getElementById('fatal');
  if(!el) return;
  el.className='on';
  el.textContent='SOMETHING BROKE\n\n'+msg+'\n\nSend this to Claude.';
};
window.addEventListener('error',function(e){
  window.__fatal((e.message||'unknown')+'\nline '+(e.lineno||'?')+
    ((e.filename||'').indexOf('three')>=0 ? '\n(in the 3D library)' : ''));
});
window.addEventListener('unhandledrejection',function(e){
  window.__fatal('promise: '+(e.reason && e.reason.message || e.reason));
});
