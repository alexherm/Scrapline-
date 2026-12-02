/* ============ network: only runs when a server is actually serving this ============ */
const NET = { on:false, id:0, name:'YOU', ws:null, tick:0, ever:false, why:'' };
function netPill(text,col){
  const el=document.getElementById('netpill');
  if(!el) return;
  el.style.display='block';
  el.textContent=text;
  el.style.color=col; el.style.borderColor=col;
}
// everything below arrives over a socket, so it is untrusted text until checked
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,
  c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = (v,lo,hi) => (typeof v==='number' && isFinite(v))
  ? Math.min(hi,Math.max(lo,v)) : 0;
const REMOTE_RIGS = new Map();

function joinKey(){
  return (localStorage_get('slkey') ||
          new URLSearchParams(location.search).get('k') || '')
    .replace(/[^A-Za-z0-9]/g,'').toUpperCase().slice(0,8);
}
// no localStorage in some sandboxes, so keep it in memory and fail quietly
let KEYMEM='';
function localStorage_get(){ return KEYMEM; }
function localStorage_set(v){ KEYMEM=v; }

function netConnect(){
  if(!/^https?:$/.test(location.protocol)) return;      // opened as a file, stay offline
  netPill('CONNECTING','#9a8f7c');
  let ws;
  try{ ws = new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host); }
  catch(e){ netPill('CANNOT REACH SERVER','#ff5f6d'); return; }
  NET.ws = ws;

  ws.onopen  = ()=>{
    NET.ever=true;
    const k=joinKey();
    if(!k){ NET.why='NO JOIN KEY'; netPill('NEEDS JOIN KEY \u00b7 PRESS K','#ffb020');
            ws.close(); return; }
    ws.send(JSON.stringify({t:'auth',k:k}));
  };
  ws.onerror = ()=>{ if(!NET.ever) NET.why='UNREACHABLE'; };
  ws.onclose = ()=>{
    if(NET.on){ feed('lost the server','var(--warn)'); netPill('DISCONNECTED','#ff5f6d'); }
    else if(NET.why==='NO JOIN KEY') netPill('NEEDS JOIN KEY \u00b7 PRESS K','#ffb020');
    else if(NET.why==='BAD KEY')     netPill('WRONG JOIN KEY \u00b7 PRESS K','#ff5f6d');
    else if(!NET.ever)               netPill('CANNOT REACH SERVER','#ff5f6d');
    else                             netPill('REFUSED BY SERVER','#ff5f6d');
    NET.on=false;
    for(const id of [...REMOTE_RIGS.keys()]) dropRemote(id); };

  ws.onmessage = ev=>{
    let m; try{ m=JSON.parse(ev.data); }catch(e){ return; }
    if(m.t==='hello'){
      NET.id=m.id; NET.name=m.name;
      // the server owns the code, so every player builds the identical island
      if(m.code && m.code!==GAMECODE){ location.hash='#'+m.code+'.'+MAP; location.reload(); return; }
      NET.on=true;
      netPill('ONLINE \u00b7 '+esc(m.name),'#6fd08c');
      feed('you are '+esc(m.name),'#7fb6d8');
    }
    else if(m.t==='denied'){ NET.why='BAD KEY'; }
    else if(m.t==='join') feed(esc(m.name)+' joined','#7fb6d8');
    else if(m.t==='left') dropRemote(m.id);
    else if(m.t==='w'){
      const seen=new Set();
      for(const p of m.players){
        if(p.id===NET.id) continue;
        seen.add(p.id);
        let r=REMOTE_RIGS.get(p.id);
        if(!r){ r=makeRemote(p); REMOTE_RIGS.set(p.id,r); }
        r.tx=num(p.x,-400,400); r.tz=num(p.z,-400,400);
        r.ty=num(p.y,-7,7);      r.hp=num(p.hp,0,999);
        r.moving=!!p.moving;
        r.name=esc(p.name).slice(0,14);
        r.gun=esc(p.gun).slice(0,18);
        r.score=Math.round(num(p.score,0,1e7));
      }
      for(const id of [...REMOTE_RIGS.keys()]) if(!seen.has(id)) dropRemote(id);
    }
    else if(m.t==='shot')
      tracer(new THREE.Vector3(num(m.x,-400,400),1.5,num(m.z,-400,400)),
             new THREE.Vector3(num(m.tx,-400,400),1.4,num(m.tz,-400,400)), 0x8fd0ff);
  };
}
function makeRemote(p){
  const rig=buildHuman({
    skin:M(0xdda878,{roughness:.92}),
    coat:M((typeof p.colour==='number'&&isFinite(p.colour))
      ? (p.colour>>>0)&0xffffff : 0x2f5f7a,{roughness:.85}),
    trou:M(0x333a44,{roughness:.92}),
    boot:M(0x2a2723,{roughness:.98}),
    kit:M(0x5a4c38,{roughness:1}), hat:'none', pack:.5,
    hair:HAIRS[(p.id||1)%HAIRS.length]});
  rig.aR.el.add(piece(new THREE.BoxGeometry(.1,.12,.62),METAL,0,-.5,-.16));
  const x=num(p.x,-400,400), z=num(p.z,-400,400), y=num(p.y,-7,7);
  rig.root.position.set(x,0,z); scene.add(rig.root);
  return {rig,g:rig.root,x:x,z:z,yaw:y,tx:x,tz:z,ty:y,
          walk:0,hp:num(p.hp,0,999),name:esc(p.name).slice(0,14),
          gun:esc(p.gun).slice(0,18),score:0,moving:false};
}
function dropRemote(id){
  const r=REMOTE_RIGS.get(id);
  if(r){ scene.remove(r.g); REMOTE_RIGS.delete(id); }
}
function updateRemotes(dt){
  for(const [,r] of REMOTE_RIGS){
    r.x += (r.tx-r.x)*Math.min(1,dt*12);        // smooth the gaps between packets
    r.z += (r.tz-r.z)*Math.min(1,dt*12);
    let d=r.ty-r.yaw; while(d>Math.PI)d-=TAU; while(d<-Math.PI)d+=TAU;
    r.yaw += d*Math.min(1,dt*10);
    r.g.position.set(r.x,0,r.z); r.g.rotation.y=r.yaw;
    const amp=r.moving?1:0;
    if(amp) r.walk += dt*7;
    const sw=Math.sin(r.walk);
    r.rig.lL.hp.rotation.x= sw*.6*amp;  r.rig.lR.hp.rotation.x=-sw*.6*amp;
    r.rig.lL.kn.rotation.x=-Math.max(0,-sw)*.9*amp;
    r.rig.lR.kn.rotation.x=-Math.max(0, sw)*.9*amp;
    r.rig.hips.position.y=.92+Math.abs(Math.cos(r.walk))*.045*amp;
    r.rig.aR.sh.rotation.set(1.45,0,-.14); r.rig.aR.el.rotation.set(-.3,0,0);
    r.rig.aL.sh.rotation.set(1.35,0,.5);   r.rig.aL.el.rotation.set(-.7,0,0);
  }
}
function netPush(dt){
  if(!NET.on || !NET.ws || NET.ws.readyState!==1) return;
  NET.tick-=dt;
  if(NET.tick>0) return;
  NET.tick=1/15;                                 // 15 updates a second is plenty
  NET.ws.send(JSON.stringify({t:'s',x:+P.x.toFixed(2),z:+P.z.toFixed(2),
    y:+yaw.toFixed(2),hp:Math.round(P.hp),moving:!!P.moving,
    gun:P.gun?P.gun.name:'BARE HANDS',score:P.score}));
}
function netShot(tx,tz){
  if(!NET.on || !NET.ws || NET.ws.readyState!==1) return;
  NET.ws.send(JSON.stringify({t:'shot',x:+P.x.toFixed(2),z:+P.z.toFixed(2),
    tx:+tx.toFixed(2),tz:+tz.toFixed(2)}));
}
