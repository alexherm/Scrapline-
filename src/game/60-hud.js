/* ============ hud ============ */
const $=i=>document.getElementById(i);
let miniCtx=null;
function drawMini(){
  const cv=document.getElementById('mini');
  if(!cv || !cv.getContext) return;
  if(!miniCtx) miniCtx=cv.getContext('2d');
  const g=miniCtx, S=150, C=S/2, SC=C/270;      // whole island fits
  g.clearRect(0,0,S,S);
  g.save(); g.translate(C,C); g.rotate(-yaw);   // turns with you

  g.fillStyle='rgba(120,104,66,.30)';
  g.beginPath(); g.arc(-P.x*SC,-P.z*SC,300*SC,0,TAU); g.fill();
  g.strokeStyle='rgba(120,190,210,.45)'; g.lineWidth=2;
  g.beginPath(); g.arc(-P.x*SC,-P.z*SC,262*SC,0,TAU); g.stroke();

  for(const r of RIVERS){                        // the water, so you can read the map
    g.strokeStyle='rgba(80,150,180,.5)'; g.lineWidth=Math.max(1.5,r.hw*2*SC);
    g.beginPath();
    for(let i=0;i<r.path.length;i++){
      const p=r.path[i];
      const x=(p.x-P.x)*SC, z=(p.z-P.z)*SC;
      i?g.lineTo(x,z):g.moveTo(x,z);
    }
    g.stroke();
  }
  const dot=(x,z,col,rad)=>{
    g.fillStyle=col; g.beginPath();
    g.arc((x-P.x)*SC,(z-P.z)*SC,rad,0,TAU); g.fill();
  };
  for(const m of money) if(!m.open) dot(m.x,m.z,'#ffd23f',3);
  for(const c of cells) if(!c.got) dot(c.x,c.z,'#ffe98a',3);
  if(P.cells===3) dot(EX.x,EX.z,'#ffd23f',4);
  for(const c of FLEET)                        // everything you own
    if(!c.wrecked && !c.inside) dot(c.x, c.z, '#ffd23f', 4);
  if(HOUSE){                                   // your own place, always marked
    g.strokeStyle='#8fd0ff'; g.lineWidth=1.6;
    const hx=(HOUSE.x-P.x)*SC, hz=(HOUSE.z-P.z)*SC;
    g.strokeRect(hx-3.5, hz-3, 7, 6);
  }
  for(const n of npcs){
    if(n.hp<=0) continue;
    if(n.kind==='trader') dot(n.x,n.z,'#4ff0e0',2.5);
    else if(n.kind==='raider' && n.state==='chase')
      dot(n.x,n.z, n.rk==='marksman' ? '#b07fd0'
                 : n.rk==='runner'   ? '#ff9a4a' : '#ff5f6d', n.elite?5:3);
  }
  for(const m of mates) if(m.hp>0) dot(m.x,m.z,'#7fb6d8',2.5);
  for(const p of pets) if(p.hp>0) dot(p.x,p.z,'#cfe6f5',2);
  g.restore();

  g.fillStyle='#ff7a2f';                         // you, always pointing up
  g.beginPath(); g.moveTo(C,C-6); g.lineTo(C-4.5,C+5); g.lineTo(C+4.5,C+5);
  g.closePath(); g.fill();
}
function hud(){
  $('hpn').textContent=Math.ceil(P.hp);
  $('hpfill').style.width=P.hp+'%';
  const ab=$('armbar');
  ab.style.display = P.armMax>0 ? 'block' : 'none';
  if(P.armMax>0) $('armfill').style.width=(100*P.arm/P.armMax)+'%';
  $('scoren').textContent=P.score;
  const tm=Math.max(0,RUN_T);
  const tEl=$('timen');
  tEl.textContent=Math.floor(tm/60)+':'+String(Math.floor(tm%60)).padStart(2,'0');
  tEl.style.color = tm<=60 ? '#ff5f6d' : tm<=300 ? '#ffb020' : '#efe6d6';
  $('lvn').textContent=LV.level;
  // every kill nudges it, not just every finished contract
  const part = (GOAL && GOAL.need) ? Math.min(1, GOAL.have/GOAL.need) : 0;
  $('lvfill').style.width = (100*(LV.q + part)/4) + '%';
  const gl=$('goal');
  if(CAR && !CAR.wrecked && started && !over){
    const near = !CAR.inside && Math.hypot(P.x-CAR.x,P.z-CAR.z)<4.6;
    const ce=$('carhp');
    ce.style.display = (CAR.inside||near) ? 'block' : 'none';
    if(CAR.inside||near){
      const pct=Math.max(0,CAR.hp/CAR.max);
      let line = CAR.def.name;
      if(CAR.inside && (CAR.def.fly || CAR.def.heli)){
        line += ' \u00b7 '+Math.round(CAR.y)+'m \u00b7 '+Math.round(CAR.v)+' m/s'+
                ' \u00b7 '+CAR.bombs+' bombs';
        if(FIGHTERS.length) line += ' \u00b7 '+FIGHTERS.length+' on you';
        if(CAR.landing) line += ' \u00b7 LANDING';
        else if(CAR.air) line += ' \u00b7 E TO LAND';
        else line += CAR.def.heli ? ' \u00b7 HOLD Q TO LIFT'
                                  : ' \u00b7 HOLD W TO TAKE OFF';
      } else if(CAR.inside){
        line += ' \u00b7 '+Math.round(Math.abs(CAR.v)*3.6)+' km/h';
      } else line += ' \u00b7 PRESS E';
      ce.innerHTML='<span class="caps" style="color:#ffd23f">'+line+
        '</span><div class="bar" style="width:140px;margin-top:3px">'+
        '<i style="width:'+(pct*100).toFixed(0)+'%;background:'+
        (pct<.3?'#ff5f6d':'#ffd23f')+'"></i></div>';
    }
  } else { const ce=$('carhp'); if(ce) ce.style.display='none'; }
  if(P.downed && started && !over){
    const up=mates.filter(m=>m.hp>0).length;
    gl.innerHTML='<span style="color:#ff5f6d">DOWN</span>'+
      '<span style="color:#fff;font-size:17px;letter-spacing:0">   '+
      Math.max(0,P.bleed).toFixed(1)+'s</span>'+
      '<span style="color:var(--dim)">   '+up+' coming for you</span>';
  }
  else if(GOAL && started && !over){
    gl.innerHTML='<span style="color:#ffd23f">'+GOAL.text+'</span>'+
      '<span style="color:#fff;font-size:15px;letter-spacing:0">   '+
      GOAL.have+'</span><span style="color:var(--dim)"> / '+GOAL.need+'</span>';
  } else gl.innerHTML='';
  $('cellsn').textContent=P.cells+'/3';
  const pn=$('patchn');
  pn.textContent=P.patches;
  pn.style.color = (P.patches===0 && P.hp<55) ? 'var(--warn)' : 'var(--ink)';
  squadHud();
  $('scrapn').textContent=P.scrap;
  const rp=$('repn');
  rp.textContent=(P.rep>0?'+':'')+P.rep;
  rp.style.color = P.rep<0 ? 'var(--warn)' : P.rep>0 ? '#6fd08c' : 'var(--ink)';
  $('chestn').textContent=P.chests;

  if(P.gun){
    const r=RARITY[P.gun.rar];
    $('gname').textContent=P.gun.name;
    $('gname').style.color='var('+r.css+')';
    $('rar').textContent=r.label;
    $('rar').style.color='var('+r.css+')';
    $('ammo').innerHTML=P.ammo+`<small> / ${P.gun.cap}</small>`;
    $('ammo').classList.toggle('dry',P.ammo<=0);
  }

  // waypoint to nearest objective
  let tx,tz,label;
  const rem=cells.filter(c=>!c.got);
  if(rem.length){
    const n=rem.reduce((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)<Math.hypot(b.x-P.x,b.z-P.z)?a:b);
    tx=n.x; tz=n.z; label='NEAREST CELL';
  } else { tx=EX.x; tz=EX.z; label='EXTRACTION'; }
  let a=Math.atan2(-(tx-P.x),-(tz-P.z))-yaw;
  while(a>Math.PI)a-=TAU; while(a<-Math.PI)a+=TAU;
  const dm=Math.round(Math.hypot(tx-P.x,tz-P.z));
  const arrow = Math.abs(a)<.35?'▲' : a>0?'◀ turn left':'turn right ▶';
  // and the way home, because the land does not end any more and it is a long walk
  let home='';
  if(HOUSE){
    let ha=Math.atan2(-(HOUSE.x-P.x),-(HOUSE.z-P.z))-yaw;
    while(ha>Math.PI)ha-=TAU; while(ha<-Math.PI)ha+=TAU;
    const hd=Math.round(Math.hypot(HOUSE.x-P.x,HOUSE.z-P.z));
    const harrow = Math.abs(ha)<.35?'▲' : ha>0?'◀':'▶';
    home = `<span style="opacity:.62"> &nbsp;|&nbsp; HOME <b>${
      hd>999?(hd/1000).toFixed(1)+'km':hd+'m'}</b> ${harrow}</span>`;
  }
  const clock = `<span style="opacity:.5"> &nbsp;|&nbsp; ${dayLabel()}</span>`;
  $('compass').innerHTML=`${label} &nbsp; <b>${dm}m</b> &nbsp; ${arrow}${home}${clock}`;
}

// you are put straight back into whoever played last, and if nobody made a player
// then the guest save is loaded, which is where everything was going missing.
USER = '';
saveReset();
const SIGNED = signInLast();
if(!SIGNED) saveLoad();                    // the guest save, if there is one
applyKit();
applyOpts();
// Only reach for a multiplayer server when this player is actually joining one,
// i.e. they have a join key. A plain shared link (GitHub Pages, a file on the
// desktop) has no server behind it, so connecting would only paint a red
// "CANNOT REACH SERVER" badge over a game that plays fine on its own. Press K
// any time to enter a key and join a friend.
if(joinKey()) netConnect();
if(SIGNED) screen('home');
else if(Object.keys(users()).length || !lsGet('scrapline:guest')) screen('login');
else screen('home');
tick();
