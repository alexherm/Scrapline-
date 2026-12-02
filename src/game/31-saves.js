/* ============ what carries over between runs ============ */
const SAVE = { v:4, bank:500, best:0, bestLv:1, runs:0, eggs:0,
               owned:['prism'], active:'prism',
               hull:0, kit:0, scav:0, gun:0, quick:0, light:0, quiet:0, bond:0, clock:0,
               level:1, q:0, garage:[], out:[], car:'', codes:[],
               opts:{cb:0, caps:0, motion:0, ui:1, assist:0, easy:0, glow:0} };
let USER = '';                                   // who is signed in
// You stay signed in between sessions unless you sign out or turn this off.
const staysOn = () => lsGet('scraplineStay') !== '0';
function staySet(on){ lsSet('scraplineStay', on ? '1' : '0'); }
function signInLast(){
  try{
    const last = lsGet('scraplineLast');
    if(!last || !staysOn()) return false;
    if(!users()[last]) return false;
    USER = last;
    saveReset(); saveLoad(); applyKit(); applyOpts();
    return true;
  }catch(e){ return false; }
}
// a glance at another player's save, so the list tells you who is who
function peekSave(name){
  try{
    const raw = lsGet('scrapline:' + name);
    if(!raw) return null;
    const o = JSON.parse(raw);
    return {level:o.level||1, bank:o.bank||0, pets:(o.owned||[]).length,
            cars:(o.garage||[]).length, runs:o.runs||0, best:o.bestLv||1};
  }catch(e){ return null; }
}
let MEMSAVE = null;                              // fallback when storage is blocked
const SAVEKEY = () => 'scrapline:' + (USER || 'guest');

function lsGet(k){ try{ return window.localStorage && window.localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k,v){ try{ window.localStorage && window.localStorage.setItem(k,v); }catch(e){} }

function users(){
  try{ return JSON.parse(lsGet('scraplineUsers')||'{}') || {}; }catch(e){ return {}; }
}
function usersWrite(u){ lsSet('scraplineUsers', JSON.stringify(u)); }
const cleanName = v => String(v||'').replace(/[^A-Za-z0-9 _-]/g,'').trim().slice(0,14);

// The password never gets stored, only a scrambled version of it. This keeps saves
// apart on a shared computer. It is not real security, and it says so on the screen.
function scramble(salt, pw){
  const str = salt + '|' + pw;
  let a=0x9e3779b9, b=0x85ebca6b, c=0xc2b2ae35, d=0x27d4eb2f;
  for(let i=0;i<str.length;i++){
    const ch=str.charCodeAt(i);
    a=(a^ch)>>>0; a=Math.imul(a,16777619)>>>0;
    b=(b+Math.imul(ch+i,2654435761))>>>0;
    c=(c^(a>>>7))>>>0; c=Math.imul(c,2246822519)>>>0;
    d=(d+((b^c)>>>3))>>>0; d=Math.imul(d,3266489917)>>>0;
  }
  for(let r=0;r<400;r++){                       // slow it down a little
    a=Math.imul(a^d,2654435761)>>>0;
    b=Math.imul(b^a,2246822519)>>>0;
    c=Math.imul(c^b,3266489917)>>>0;
    d=Math.imul(d^c,668265263)>>>0;
  }
  return [a,b,c,d].map(x=>('00000000'+x.toString(16)).slice(-8)).join('');
}
function newSalt(){
  let s2='';
  for(let i=0;i<16;i++) s2+='0123456789abcdef'[(Math.random()*16)|0];
  return s2;
}
function saveLoad(){
  try{
    const raw = lsGet(SAVEKEY()) || (USER ? null : lsGet('scrapline'));
    if(raw){
      const old = JSON.parse(raw);
      Object.assign(SAVE, old);
      if(!(old.v >= 4)){                      // upgrades added after this save
        SAVE.v = 4;
        for(const k of ['kit','scav','gun','quick','light','quiet','bond','clock'])
          if(typeof SAVE[k] !== 'number') SAVE[k] = 0;
        if(typeof SAVE.level!=='number') SAVE.level=1;
        if(!Array.isArray(SAVE.garage)) SAVE.garage=[];
      if(!Array.isArray(SAVE.codes)) SAVE.codes=[];
      if(!SAVE.opts) SAVE.opts={cb:0,caps:0,motion:0,ui:1,assist:0,easy:0};
      for(const k of ['cb','caps','motion','ui','assist','easy','glow','allout','noday'])
        if(typeof SAVE.opts[k]!=='number') SAVE.opts[k]=(k==='ui')?1:0;
      if(typeof SAVE.opts.gfx!=='number') SAVE.opts.gfx=GFX_DEF;
        if(!Array.isArray(SAVE.codes)) SAVE.codes=[];
        if(!SAVE.opts) SAVE.opts={cb:0,caps:0,motion:0,ui:1,assist:0,easy:0};
        if(typeof SAVE.car!=='string') SAVE.car='';
        if(typeof SAVE.q!=='number') SAVE.q=0;
        saveWrite();
      }
      if(!(old.v >= 3)){                      // saved before blobs and eggs
        SAVE.v = 3;
        SAVE.owned = ['prism']; SAVE.active = 'prism'; SAVE.eggs = 0;
        SAVE.bank = Math.max(500, SAVE.bank|0);
        saveWrite();
      }
      if(!Array.isArray(SAVE.garage)) SAVE.garage=[];
      if(!Array.isArray(SAVE.out)) SAVE.out=[];
      grantFleet();              // every car, truck, plane, helicopter and jet
      if(typeof SAVE.car!=='string') SAVE.car='';
      if(!Array.isArray(SAVE.owned) || !SAVE.owned.length) SAVE.owned=['prism'];
      if(!SAVE.owned.includes(SAVE.active)) SAVE.active='prism';
    }
  }catch(e){ if(MEMSAVE) Object.assign(SAVE, MEMSAVE); }
}
const BACKKEY = () => 'scraplineBak:' + (USER || 'guest');

// Local storage belongs to the exact file the page was opened from. Download a
// new copy of the game and the old save stays with the old file. So the save has
// to be something you can carry across by hand.
function exportSave(){
  try{
    const body = JSON.stringify(SAVE);
    let out='';
    for(let i=0;i<body.length;i++){
      const c=body.charCodeAt(i) ^ 0x5c;
      out += ('0'+(c & 0xff).toString(16)).slice(-2);
      if(c > 0xff) return 'SL1:' + encodeURIComponent(body);   // odd characters
    }
    return 'SL1:' + out;
  }catch(e){ return ''; }
}
function importSave(text){
  try{
    let t=String(text||'').trim();
    if(t.indexOf('SL1:')!==0) return null;
    t=t.slice(4);
    let body;
    if(/^[0-9a-f]+$/i.test(t) && t.length%2===0){
      body='';
      for(let i=0;i<t.length;i+=2)
        body += String.fromCharCode(parseInt(t.substr(i,2),16) ^ 0x5c);
    } else body = decodeURIComponent(t);
    const data=JSON.parse(body);
    if(typeof data!=='object' || data===null) return null;
    return data;
  }catch(e){ return null; }
}
function backupSave(){
  // snapshot whatever is currently on disk, before it gets written over
  try{
    const cur = lsGet(SAVEKEY());
    if(cur) lsSet(BACKKEY(), cur);
  }catch(e){}
}
function readBackup(){
  try{ const r=lsGet(BACKKEY()); return r ? JSON.parse(r) : null; }
  catch(e){ return null; }
}
function saveWrite(){
  MEMSAVE = JSON.parse(JSON.stringify(SAVE));
  // Keep a copy of the last good save. If what we are about to write is a big
  // step backwards, the old one is worth hanging on to.
  try{
    const prevRaw = lsGet(SAVEKEY());
    if(prevRaw){
      const prev = JSON.parse(prevRaw);
      const lost = (prev.level||1) > (SAVE.level||1) + 1
                || (prev.bank||0)  > (SAVE.bank||0) + 2000;
      const bak = readBackup();
      if(lost || !bak || (prev.level||1) >= (bak.level||1)) lsSet(BACKKEY(), prevRaw);
    }
  }catch(e){}
  lsSet(SAVEKEY(), JSON.stringify(SAVE));
}
// A new player starts with the lot. No buttons to find, no codes to type: open
// the game, sign in, and everything is already yours.
function saveReset(){
  Object.assign(SAVE,{
    v:5, bank:1200000, best:0, bestLv:9, runs:0, eggs:0, level:9, q:0,
    codes:[], opts:{cb:0,caps:0,motion:0,ui:1,assist:0,easy:0,glow:0,allout:1,noday:0,
                    gfx:GFX_DEF},
    owned: PETS.filter(petOut).map(p=>p.id), active:'prism',
    garage: VEHICLES.map(v=>v.id), out: defaultOut(), car: VEHICLES[0].id,
    hull:3, kit:3, scav:3, gun:2, quick:3, light:3, quiet:3, bond:3, clock:3
  });
  for(const u of KENNEL) SAVE[u.id] = u.max;   // whatever the upgrade list says
}
const KENNEL = [
  {id:'hull',  name:'PADDED JACKET', note:'+10 hull when you land',     max:3, base:110, step:90},
  {id:'kit',   name:'FIELD SURGEON', note:'+1 med patch when you land', max:3, base:90,  step:80},
  {id:'scav',  name:'SCAVENGER',     note:'+12% scrap from everything', max:3, base:140, step:120},
  {id:'gun',   name:'GUNRUNNER',     note:'land holding a real weapon', max:2, base:200, step:280},
  {id:'quick', name:'QUICK HANDS',   note:'8% less time between shots', max:3, base:160, step:140},
  {id:'light', name:'LIGHT STEP',    note:'+5% move speed',             max:3, base:130, step:110},
  {id:'quiet', name:'QUIET BOOTS',   note:'raiders spot you 8% later',  max:3, base:150, step:130},
  {id:'bond',  name:'PACK BOND',     note:'+15% pet damage',            max:3, base:120, step:100},
  {id:'clock', name:'TIDE CHART',     note:'+2 minutes on the clock',    max:3, base:170, step:150},
];
const kenCost = u => u.base + u.step * (SAVE[u.id]||0);
// one place that decides what a pile of scrap is actually worth to you
function gainScrap(n){
  const got = Math.round(n * (1 + (SAVE.scav||0)*0.12));
  P.scrap += got;
  return got;
}
