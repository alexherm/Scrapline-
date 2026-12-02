/* ============ input ============ */
const K={}; let yaw=0, pitch=-0.12, locked=false, firing=false, started=false;

function keyDown(e){
  if(e.target && e.target.tagName==='INPUT') return;   // let the code box be typed in
  setInputMode('keys');                                // a keypress means a keyboard
  const k=e.key.toLowerCase();
  if(['w','a','s','d','q','z','e',' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))
    e.preventDefault();
  K[k]=true;
  if(k==='e') interact();
  if(k==='q' && !(CAR && CAR.inside && (CAR.def.fly||CAR.def.heli))) usePatch();
  if(k==='f11' || (k==='f' && e.altKey)){
    e.preventDefault();
    try{
      if(document.fullscreenElement) document.exitFullscreen();
      else if(document.documentElement.requestFullscreen)
        document.documentElement.requestFullscreen();
    }catch(err){}
  }
  if(k==='m'){
    SFX.on=!SFX.on;
    if(SFX.amb) SFX.amb.gain.value = SFX.on ? .055 : 0;
    feed(SFX.on?'sound on':'sound off','var(--dim)');
  }
  const menuUp = veilEl && veilEl.classList && !veilEl.classList.contains('gone');
  if(menuUp){
    if(k==='arrowup'){ focusMove(-1); return; }
    if(k==='arrowdown'){ focusMove(1); return; }
    if(k==='enter'||k===' '){ focusPress(); return; }
    if(k==='pageup'){   veilEl.scrollTop -= veilEl.clientHeight*0.8; return; }
    if(k==='pagedown'){ veilEl.scrollTop += veilEl.clientHeight*0.8; return; }
    if(k==='home'){ veilEl.scrollTop=0; return; }
    if(k==='end'){  veilEl.scrollTop=veilEl.scrollHeight; return; }
    const here=NAV[NAV.length-1]||'home';
    if((k==='escape'||k==='backspace') && !paused && here!=='home' && here!=='login'){
      e.preventDefault(); goBack(); return;
    }
  }
  if(k==='h' && started && !over && !paused){        // the horn
    try{ if(sfx.horn) sfx.horn(); }catch(e){}
    feed('HORN','#ffd23f');
    let drew=0;
    for(const n of npcs){
      if(n.hp<=0) continue;
      if(Math.hypot(n.x-P.x, n.z-P.z) > 90) continue;
      n.tx=P.x; n.tz=P.z; n.t=rnd(4,9);
      if(n.state==='wander') n.state='hunt';
      drew++;
    }
    if(drew) feed(drew+' HEARD IT','#ff7a2f');
  }
  if(k==='escape'||k==='p') togglePause();
  if(k==='c') toggleKit();
  if(k==='k' && /^https?:$/.test(location.protocol)){
    const cur=joinKey();
    const v=prompt('Join key from the host\u2019s screen (6 characters)', cur||'');
    if(v!=null){
      localStorage_set(String(v).replace(/[^A-Za-z0-9]/g,'').toUpperCase().slice(0,8));
      NET.why=''; NET.ever=false;
      if(NET.ws){ try{ NET.ws.close(); }catch(e){} }
      netConnect();
    }
  }
  if(k==='f' && mates.length){
    ORDER = ORDER==='tight' ? 'spread' : 'tight';
    for(const mm of mates) mm.claim=null;
    feed(ORDER==='spread' ? 'squad spreading out to scavenge'
                          : 'squad forming up on you','#7fb6d8');
  }
}
function keyUp(e){ K[e.key.toLowerCase()]=false; }
// bound on both so it keeps working however the frame hands out focus
addEventListener('keydown',keyDown); addEventListener('keyup',keyUp);
document.addEventListener('keydown',keyDown); document.addEventListener('keyup',keyUp);

// mouse look works locked OR unlocked — movementX exists either way
addEventListener('mousemove',e=>{
  if(!started) return;
  const mx=e.movementX||0, my=e.movementY||0;
  if(!mx && !my) return;
  yaw  -= mx*0.0024;
  pitch = clamp(pitch - my*0.0021, -0.85, 0.62);
});
renderer.domElement.addEventListener('mousedown',e=>{
  e.preventDefault();
  if(started && !kitOpen && !paused) firing=true;
});
addEventListener('mouseup',()=>firing=false);
addEventListener('contextmenu',e=>e.preventDefault());

document.addEventListener('pointerlockchange',()=>{
  locked = document.pointerLockElement===renderer.domElement;
  document.getElementById('lockmsg').textContent =
    locked ? '' : 'mouse capture unavailable — arrow keys look around';
});
document.addEventListener('pointerlockerror',()=>{
  document.getElementById('lockmsg').textContent =
    'mouse capture unavailable — arrow keys look around';
});

const veilEl=document.getElementById('veil');
{
  const b=document.getElementById('vback');
  if(b) b.onclick=e=>{ if(e&&e.stopPropagation) e.stopPropagation(); goBack(); };
  const t=document.getElementById('vtop');
  if(t) t.onclick=e=>{ if(e&&e.stopPropagation) e.stopPropagation();
    try{ veilEl.scrollTop=0; }catch(err){} };
}
function pubGames(){
  const out=[];
  for(const name of PUB_HOSTS){
    let h=codeSeed(name), c='';
    for(let k=0;k<5;k++){ h=Math.imul(h,48271)>>>0; c+=CODE_CHARS[h%CODE_CHARS.length]; }
    out.push({name:name,code:c,players:1+(codeSeed(c)%3),ping:18+(codeSeed(name)%120)});
  }
  return out;
}
function shopScreen(reveal){
  const owned=new Set(SAVE.owned);
  let list='<div class="pgrid">';
  for(const p of PETS){
    const st=petStats(p), have=owned.has(p.id), on=SAVE.active===p.id;
    const soon=!petOut(p), off=daysOff(p);
    const hex='#'+st.col.toString(16).padStart(6,'0');
    list+='<div class="pcard'+(have?'':' locked')+(on?' on':'')+'"'+
      (have?' data-pet="'+p.id+'"':'')+' style="border-color:'+
      (on?hex:(have?'rgba(255,255,255,.22)':'rgba(255,255,255,.08)'))+'">'+
      '<span class="pdot" style="background:'+(have?hex:'#2b3a4a')+'"></span>'+
      '<span class="pnm" style="color:'+(have?hex:'#46607a')+'">'+
        (have?p.name:'? ? ?')+'</span>'+
      '<span class="prr">'+(soon
        ? (off===1 ? 'TOMORROW' : off+' DAYS AWAY')
        : st.label)+'</span>'+
      (have?'<span class="pst">'+st.dmg+' dmg &nbsp; '+st.hp+' hp</span>':'')+
      (on?'<span class="pon">OUT WITH YOU</span>':'')+
      (have && !on && p.rar!=='starter'
        ? '<button class="psell" data-sell="'+p.id+'">SELL '+sellValue(p)+'</button>'
        : '')+'</div>';
  }
  list+='</div>';

  const left=eggsLeft().length;
  const can=SAVE.bank>=EGG_COST && left>0;
  const today=PETS.find(p=>p.day===dropDay()) || null;
  const soonN=petsToCome();

  menu('<h1 style="color:#8fd0ff">PET SHOP</h1>'+
    (reveal
      ? '<div class="hatch" style="border-color:'+reveal.hex+';color:'+reveal.hex+'">'+
        '<div style="font-size:11px;letter-spacing:.24em;color:#8fb6d8">'+
          (reveal.dupe?'GONE':'HATCHED')+'</div>'+
        '<div style="font-size:30px;letter-spacing:-1px;margin:6px 0">'+reveal.name+'</div>'+
        '<div style="font-size:10px;letter-spacing:.22em">'+reveal.label+'</div></div>'
      : '<p>'+(left
          ? '500 scrap an egg. never one you already have. '+left+' still out there.'
          : 'every last one hatched. nothing left in the eggs.')+'</p>')+
    (today
      ? '<p style="color:#8fd0ff">new today: '+today.name+', '+
        PRAR[today.rar].label.toLowerCase()+'. '+
        (soonN ? soonN+' more still to come, one a day.' : 'that is the last of them.')+'</p>'
      : (soonN ? '<p style="color:#8fb6d8">'+soonN+' more on the way, one a day. next one '+
          (daysOff(nextPet())===1?'tomorrow':'in '+daysOff(nextPet())+' days')+'.</p>' : ''))+
    '<div class="caps">BANKED SCRAP</div>'+
    '<div class="code" style="color:#8fd0ff">'+SAVE.bank+'</div>'+
    '<div class="mrow"><button class="mbtn go" data-egg="1"'+(can?'':' disabled')+
      ' style="'+(can?'':'opacity:.35;')+'">BUY AN EGG &nbsp;\u00b7&nbsp; '+EGG_COST+'</button></div>'+
    '<p style="font-size:10px">'+SAVE.owned.length+' of '+PETS.length+
      ' hatched &nbsp;\u00b7&nbsp; '+(PETS.length-soonN)+' out so far &nbsp;\u00b7&nbsp; '+
      SAVE.eggs+' eggs opened &nbsp;\u00b7&nbsp; '+
      'tap one to take it, or sell the ones you are done with</p>'+
    list+
    '<div class="mrow"><button class="mbtn" data-go="home">BACK</button></div>', true);
}

function menu(html, blue){
  document.getElementById('vwrap').innerHTML=html;
  setTimeout(paintNav, 0);                 // once the new rows have a height
  veilEl.classList.toggle('shop', !!blue);
  veilEl.classList.remove('gone');
  focusIdx=0; paintFocus();
  for(const b of veilEl.querySelectorAll('[data-go]'))
    b.onclick=e=>{ e.stopPropagation(); screen(b.getAttribute('data-go')); };
  for(const g of veilEl.querySelectorAll('[data-code]'))
    g.onclick=e=>{ e.stopPropagation();
      location.hash='#'+g.getAttribute('data-code'); location.reload(); };
  const j=veilEl.querySelector('[data-join]');
  if(j) j.onclick=e=>{
    e.stopPropagation();
    const v=(document.getElementById('codeIn').value||'')
      .replace(/[^A-Za-z0-9]/g,'').toUpperCase().slice(0,5);
    if(v.length!==5){ document.getElementById('jerr').textContent='five characters'; return; }
    location.hash='#'+v; location.reload();
  };
  const s1=veilEl.querySelector('[data-start]');
  if(s1) s1.onclick=e=>{ e.stopPropagation(); begin(s1.getAttribute('data-start')); };
  for(const b of veilEl.querySelectorAll('[data-map]'))
    b.onclick=e=>{ e.stopPropagation(); goMap(b.getAttribute('data-map')); };
  for(const b of veilEl.querySelectorAll('[data-pick]'))
    b.onclick=e=>{ e.stopPropagation(); PENDING=b.getAttribute('data-pick'); screen('pass'); };
  const sgn=veilEl.querySelector('[data-signin]');
  if(sgn) sgn.onclick=e=>{
    e.stopPropagation();
    const msg=document.getElementById('pwmsg');
    const wait=Math.ceil((pwLock-Date.now())/1000);
    if(wait>0){ if(msg) msg.textContent='wait '+wait+' seconds'; return; }
    const u=users(), rec=u[PENDING];
    const pw=(document.getElementById('pwbox')||{}).value||'';
    if(!rec || scramble(rec.salt,pw)!==rec.hash){
      pwTries++;
      if(pwTries>=3) pwLock=Date.now()+5000*(pwTries-2);   // slow down guessing
      if(msg) msg.textContent = pwTries>=3
        ? 'that is not the password. waiting a bit.'
        : 'that is not the password';
      const b2=document.getElementById('pwbox'); if(b2) b2.value='';
      return;
    }
    pwTries=0; pwLock=0;
    USER=PENDING; lsSet('scraplineLast',USER);
    saveReset(); saveLoad(); applyKit(); applyOpts();
    screen('home');
  };
  const crt=veilEl.querySelector('[data-create]');
  if(crt) crt.onclick=e=>{
    e.stopPropagation();
    const msg=document.getElementById('pwmsg');
    const nm=cleanName((document.getElementById('nmbox')||{}).value);
    const pw=(document.getElementById('pwbox')||{}).value||'';
    if(nm.length<2){ if(msg) msg.textContent='name needs two letters or more'; return; }
    if(pw.length<4){ if(msg) msg.textContent='password needs four characters or more'; return; }
    const u=users();
    if(u[nm]){ if(msg) msg.textContent='someone already has that name'; return; }
    const salt=newSalt();
    u[nm]={salt:salt, hash:scramble(salt,pw)};
    usersWrite(u);
    USER=nm; lsSet('scraplineLast',USER);
    saveReset(); saveWrite(); applyKit(); applyOpts();
    screen('home');
  };
  const allB=veilEl.querySelector('[data-allout]');
  if(allB) allB.onclick=e=>{
    e.stopPropagation();
    if(!SAVE.opts) SAVE.opts={};
    SAVE.opts.allout = SAVE.opts.allout ? 0 : 1;
    saveWrite();
    if(typeof spawnCar==='function') spawnCar();
    if(HOUSE) refreshHouse();
    screen('garage');
  };
  const gfxB=veilEl.querySelector('[data-gfx]');
  if(gfxB) gfxB.onclick=e=>{
    e.stopPropagation();
    gfxSet((GFXN()+1)%3);
    screen('access');
  };
  const stayB=veilEl.querySelector('[data-stay]');
  if(stayB) stayB.onclick=e=>{ e.stopPropagation(); staySet(!staysOn()); screen('login'); };
  const gst=veilEl.querySelector('[data-guest]');
  if(gst) gst.onclick=e=>{
    e.stopPropagation();
    USER=''; PENDING='';
    try{ window.localStorage.removeItem('scraplineLast'); }catch(err){}
    saveReset(); saveLoad(); applyKit(); applyOpts();
    screen('home');
  };
  const out=veilEl.querySelector('[data-logout]');
  if(out) out.onclick=e=>{
    e.stopPropagation();
    saveWrite(); USER=''; PENDING='';
    try{ window.localStorage.removeItem('scraplineLast'); }catch(err){}
    screen('login');   // scraplineStay is left alone: it is your choice, not a one off
  };
  for(const b of veilEl.querySelectorAll('[data-buycar]'))
    b.onclick=e=>{
      e.stopPropagation();
      const v=vehById(b.getAttribute('data-buycar'));
      if(!v || SAVE.bank<v.cost) return;
      SAVE.bank-=v.cost;
      SAVE.garage=(SAVE.garage||[]).concat([v.id]);
      bringOut(v.id);
      audioInit(); sfx.egg();
      screen('garage');
    };
  for(const b of veilEl.querySelectorAll('[data-drive]'))
    b.onclick=e=>{
      e.stopPropagation();
      bringOut(b.getAttribute('data-drive')); screen('garage');
    };
  for(const b of veilEl.querySelectorAll('[data-opt]'))
    b.onclick=e=>{
      e.stopPropagation();
      const k=b.getAttribute('data-opt');
      const o=OPTDEF.find(x=>x.k===k);
      if(!o) return;
      SAVE.opts=SAVE.opts||{};
      SAVE.opts[k]=((SAVE.opts[k]||0)+1) % o.vals.length;
      saveWrite(); applyOpts(); screen('access');
    };
  const giv=veilEl.querySelector('[data-giveall]');
  if(giv) giv.onclick=e=>{
    e.stopPropagation();
    backupSave();
    SAVE.owned  = PETS.filter(petOut).map(p=>p.id);
    SAVE.active = SAVE.active && SAVE.owned.includes(SAVE.active) ? SAVE.active : 'prism';
    SAVE.garage = VEHICLES.map(v=>v.id); SAVE.out = defaultOut();
    SAVE.car    = SAVE.car && SAVE.garage.includes(SAVE.car) ? SAVE.car : SAVE.garage[0];
    for(const u of KENNEL) SAVE[u.id] = u.max;
    SAVE.bank   = Math.max(SAVE.bank||0, 1200000);
    SAVE.level  = Math.max(SAVE.level||1, 9);
    if(SAVE.level < 9) SAVE.level = 9;
    if(SAVE.level > SAVE.bestLv) SAVE.bestLv = SAVE.level;
    saveWrite(); applyKit(); applyOpts();
    if(HOUSE) refreshHouse();
    screen('rescue');
  };
  const lsv=veilEl.querySelector('[data-loadsave]');
  if(lsv) lsv.onclick=e=>{
    e.stopPropagation();
    const box=document.getElementById('svbox');
    const msg=document.getElementById('svmsg');
    if(!box) return;
    if(box.readOnly){                      // first tap opens it up to paste into
      box.readOnly=false; box.value='';
      lsv.textContent='USE WHAT I PASTED';
      if(box.focus) box.focus();
      if(msg){ msg.style.color='#8fd0ff'; msg.textContent='paste your save code, then tap again'; }
      return;
    }
    const data=importSave(box.value);
    if(!data){
      if(msg){ msg.style.color='#ff5f6d'; msg.textContent='that is not a save code'; }
      return;
    }
    backupSave();
    Object.assign(SAVE, data);
    if(!Array.isArray(SAVE.owned) || !SAVE.owned.length) SAVE.owned=['prism'];
    if(!Array.isArray(SAVE.garage)) SAVE.garage=[];
    if(!Array.isArray(SAVE.out)) SAVE.out=[];
    if(!Array.isArray(SAVE.codes)) SAVE.codes=[];
    grantFleet();                       // the fleet is yours whatever the code says
    saveWrite(); applyKit(); applyOpts();
    if(typeof spawnCar==='function') spawnCar();
    if(HOUSE) refreshHouse();
    screen('rescue');
  };
  const rst=veilEl.querySelector('[data-restore]');
  if(rst) rst.onclick=e=>{
    e.stopPropagation();
    const bak=readBackup();
    if(!bak) return;
    backupSave();                       // the current one becomes the backup
    Object.assign(SAVE, bak);
    saveWrite(); applyKit(); applyOpts();
    screen('rescue');
  };
  for(const b of veilEl.querySelectorAll('[data-setlvl]'))
    b.onclick=e=>{
      e.stopPropagation();
      backupSave();
      SAVE.level=Math.max(1, parseInt(b.getAttribute('data-setlvl'),10)||1);
      SAVE.q=0;
      if(SAVE.level>SAVE.bestLv) SAVE.bestLv=SAVE.level;
      saveWrite();
      screen('rescue');
    };
  const rdm=veilEl.querySelector('[data-redeem]');
  if(rdm) rdm.onclick=e=>{
    e.stopPropagation();
    const msg=document.getElementById('cdmsg');
    const box=document.getElementById('cdbox');
    const word=String((box&&box.value)||'').trim().toUpperCase();
    // one grant per player, so a friend on this same copy gets nothing
    // Gives back everything, for a player who lost a save. Repeatable on
    // purpose: if it has to be used twice, something has gone wrong twice.
    if(word==='EVERYTHING'){
      SAVE.owned  = PETS.filter(petOut).map(p=>p.id);
      if(!SAVE.owned.includes(SAVE.active)) SAVE.active='prism';
      SAVE.garage = VEHICLES.map(v=>v.id); SAVE.out = defaultOut();
      if(!SAVE.garage.includes(SAVE.car)) SAVE.car=SAVE.garage[0];
      for(const u of KENNEL) SAVE[u.id]=u.max;
      SAVE.bank = Math.max(SAVE.bank||0, 1200000);
      SAVE.level = Math.max(SAVE.level||1, 9);
      if((SAVE.level||1) < 9) SAVE.level = 9;
      if(SAVE.level > SAVE.bestLv) SAVE.bestLv = SAVE.level;
      saveWrite(); applyKit(); applyOpts();
      if(typeof HOUSE!=='undefined' && HOUSE) refreshHouse();
      if(msg){ msg.style.color='#6fd08c';
        msg.textContent='all 30 pets, all 11 vehicles, every upgrade, level '+
          SAVE.level+', bank '+SAVE.bank+'.'; }
      if(box) box.value='';
      return;
    }
    // one grant per player per code, so a friend on this same copy gets nothing
    if(word==='DEEPWATER'){
      if((SAVE.codes||[]).indexOf('DEEPWATER')>=0){
        if(msg){ msg.style.color='#c9a86a'; msg.textContent='you have already used that one'; }
        return;
      }
      SAVE.codes=(SAVE.codes||[]).concat(['DEEPWATER']);
      SAVE.bank+=4000000;
      saveWrite(); audioInit(); sfx.egg();
      if(msg){ msg.style.color='#6fd08c';
        msg.textContent='+4000000 scrap. bank is now '+SAVE.bank+'.'; }
      if(box) box.value='';
      return;
    }
    if(word==='VAULTKEY'){
      if((SAVE.codes||[]).indexOf('VAULTKEY')>=0){
        if(msg){ msg.style.color='#c9a86a'; msg.textContent='you have already used that one'; }
        return;
      }
      SAVE.codes=(SAVE.codes||[]).concat(['VAULTKEY']);
      SAVE.bank+=1000000;
      saveWrite(); audioInit(); sfx.egg();
      if(msg){ msg.style.color='#6fd08c';
        msg.textContent='+1000000 scrap. bank is now '+SAVE.bank+'.'; }
      if(box) box.value='';
      return;
    }
    if(word==='HANGARKEY'){
      if((SAVE.codes||[]).indexOf('HANGARKEY')>=0){
        if(msg){ msg.style.color='#c9a86a'; msg.textContent='you have already used that one'; }
        return;
      }
      SAVE.codes=(SAVE.codes||[]).concat(['HANGARKEY']);
      SAVE.bank+=40000;
      saveWrite(); audioInit(); sfx.egg();
      if(msg){ msg.style.color='#6fd08c';
        msg.textContent='+40000 scrap. bank is now '+SAVE.bank+'.'; }
      if(box) box.value='';
      return;
    }
    if(msg){ msg.style.color='#ff5f6d'; msg.textContent='that is not a code'; }
  };
  const tvb=veilEl.querySelector('[data-tv]');
  if(tvb) tvb.onclick=e=>{
    e.stopPropagation();
    try{ window.localStorage.setItem('scraplineTV', TVMODE?'0':'1'); }catch(err){}
    location.reload();                    // quality is set when the page loads
  };
  const rsm=veilEl.querySelector('[data-resume]');
  if(rsm) rsm.onclick=e=>{ e.stopPropagation(); togglePause(); };
  const qt=veilEl.querySelector('[data-quit]');
  if(qt) qt.onclick=e=>{
    e.stopPropagation();
    paused=false;
    finish(false,'You walked off the line under your own steam.');
  };
  const eg=veilEl.querySelector('[data-egg]');
  if(eg) eg.onclick=e=>{
    e.stopPropagation();
    if(SAVE.bank<EGG_COST) return;
    SAVE.bank-=EGG_COST; SAVE.eggs++;
    const got=rollEgg();
    if(!got){ SAVE.bank+=EGG_COST; SAVE.eggs--; return; }
    const st=petStats(got);
    SAVE.owned.push(got.id); SAVE.active=got.id;
    saveWrite(); audioInit(); sfx.egg();
    shopScreen({name:got.name,label:st.label,dupe:false,
      hex:'#'+st.col.toString(16).padStart(6,'0')});
  };
  for(const b of veilEl.querySelectorAll('[data-sell]'))
    b.onclick=e=>{
      e.stopPropagation();
      const id=b.getAttribute('data-sell');
      if(id===SAVE.active || id==='prism') return;
      const p=petById(id);
      const i=SAVE.owned.indexOf(id);
      if(i<0) return;
      SAVE.owned.splice(i,1);
      SAVE.bank+=sellValue(p);
      saveWrite();
      shopScreen({name:p.name,label:'SOLD FOR '+sellValue(p),dupe:true,hex:'#c9a86a'});
    };
  for(const c of veilEl.querySelectorAll('[data-pet]'))
    c.onclick=e=>{ e.stopPropagation();
      SAVE.active=c.getAttribute('data-pet'); saveWrite(); shopScreen(); };
  const rz=veilEl.querySelector('[data-reset]');
  if(rz) rz.onclick=e=>{
    e.stopPropagation();
    // this throws away everything. it is not something to do by accident.
    if(rz.dataset.armed!=='1'){
      rz.dataset.armed='1';
      rz.textContent='WIPE LEVEL '+(SAVE.level||1)+'? TAP AGAIN';
      rz.style.color='#ff5f6d'; rz.style.borderColor='#ff5f6d';
      setTimeout(()=>{ if(rz){ rz.dataset.armed='0'; rz.textContent='START OVER';
        rz.style.color=''; rz.style.borderColor=''; } }, 4000);
      return;
    }
    backupSave();                      // keep the old one so it can come back
    Object.assign(SAVE,{v:4,bank:0,best:0,bestLv:1,runs:0,eggs:0,level:1,q:0,
      owned:['prism'],active:'prism',hull:0,kit:0,scav:0,gun:0,quick:0,
      light:0,quiet:0,bond:0,clock:0,garage:[],car:'',codes:[]});
    saveWrite(); screen('kennel');
  };
  for(const b of veilEl.querySelectorAll('[data-buy]'))
    b.onclick=e=>{
      e.stopPropagation();
      const id=b.getAttribute('data-buy');
      const u=KENNEL.find(x=>x.id===id);
      const own = id==='pets' ? SAVE.pets-1 : SAVE[id];
      if(own>=u.max) return;
      const c=kenCost(u);
      if(SAVE.bank<c) return;
      SAVE.bank-=c; SAVE[id]++;
      saveWrite(); screen('kennel');
    };
  const rs=veilEl.querySelector('[data-again]');
  if(rs) rs.onclick=e=>{ e.stopPropagation(); location.reload(); };
}
// where you have been, so BACK means back and not just home