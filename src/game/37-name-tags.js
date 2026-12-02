/* ---- name tags, pinned above whoever they belong to ---- */
const _tagV = new THREE.Vector3();
function makeTag(text, col, mine){
  const el=document.createElement('div');
  el.className = 'tag' + (mine ? ' mine' : '');
  el.textContent = text;
  el.style.color = col;
  document.body.appendChild(el);
  return el;
}
function placeTag(el, x, y, z, maxDist){
  if(!el) return;
  const d = Math.hypot(x-P.x, z-P.z);
  if(!started || over || paused || kitOpen || d > (maxDist||9999)){
    el.style.opacity = 0; return;
  }
  _tagV.set(x, y, z).project(camera);
  if(_tagV.z > 1){ el.style.opacity = 0; return; }
  el.style.left = ((_tagV.x*.5+.5)*window.innerWidth) + 'px';
  el.style.top  = ((-_tagV.y*.5+.5)*window.innerHeight) + 'px';
  el.style.opacity = maxDist ? Math.max(.25, 1 - d/maxDist) : 1;
}
let myTag=null;
const mateTags=new Map(), farTags=new Map();
function updateTags(){
  if(!myTag) myTag = makeTag(USER || 'YOU', '#ff7a2f', true);
  if(myTag.textContent !== (USER || 'YOU')) myTag.textContent = USER || 'YOU';
  placeTag(myTag, P.x, 2.28, P.z);

  for(const m of mates){                       // your squad
    let t=mateTags.get(m);
    if(!t){ t=makeTag(m.name,'#7fb6d8'); mateTags.set(m,t); }
    placeTag(t, m.x, m.hp>0 ? 2.28 : 1.25, m.z, 70);
  }
  for(const [id,r] of REMOTE_RIGS){            // and anyone else on the island
    let t=farTags.get(id);
    if(!t){ t=makeTag(r.name || 'PLAYER','#cfe6f5'); farTags.set(id,t); }
    if(t.textContent !== r.name) t.textContent = r.name;
    placeTag(t, r.x, 2.28, r.z, 140);
  }
  for(const [id,t] of farTags)
    if(!REMOTE_RIGS.has(id)){ t.remove(); farTags.delete(id); }
  for(const [m,t] of mateTags)                 // and tidy up anyone who has gone
    if(mates.indexOf(m)<0){ t.remove(); mateTags.delete(m); }
}
function popDamage(v3,text,col){
  const el=document.createElement('div');
  el.className='pop'; el.textContent=text; el.style.color=col;
  document.body.appendChild(el);
  POPS.push({el,v:v3.clone(),t:1.0,rise:0});
}
function updatePops(dt){
  for(let i=POPS.length-1;i>=0;i--){
    const p=POPS[i];
    p.t-=dt*1.5; p.rise+=dt*1.1;
    if(p.t<=0){ p.el.remove(); POPS.splice(i,1); continue; }
    const v=p.v.clone(); v.y+=p.rise; v.project(camera);
    if(v.z>1){ p.el.style.opacity=0; continue; }
    p.el.style.left=((v.x*.5+.5)*window.innerWidth)+'px';
    p.el.style.top =((-v.y*.5+.5)*window.innerHeight)+'px';
    p.el.style.opacity=Math.min(1,p.t*1.6);
    p.el.style.transform='translate(-50%,-50%) scale('+(0.85+p.t*0.3)+')';
  }
}
let markT=0, hurtDir=null, hurtDirT=0;
function hitMark(){ markT=.22; }
function showHurtFrom(x,z){ hurtDir={x,z}; hurtDirT=1.1; }
