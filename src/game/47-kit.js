/* ============ kit: who you are is free, what you wear costs ============ */
const KIT={
  skin:[{id:'s0',name:'I',col:0xe8bb92},{id:'s1',name:'II',col:0xdda878},
        {id:'s2',name:'III',col:0xc08b57},{id:'s3',name:'IV',col:0x9c6b40},
        {id:'s4',name:'V',col:0x7a4f2e},{id:'s5',name:'VI',col:0x5d3a22}],
  head:[{id:'h_bare',name:'BARE',hat:'none',cost:0},
        {id:'h_cap',name:'CAP',hat:'cap',cost:0},
        {id:'h_band',name:'HEADBAND',hat:'band',cost:15},
        {id:'h_bean',name:'BEANIE',hat:'beanie',cost:25},
        {id:'h_hood',name:'HOOD',hat:'hood',cost:40},
        {id:'h_brim',name:'WIDE BRIM',hat:'brim',cost:60},
        {id:'h_helm',name:'SALVAGE HELM',hat:'helm',cost:110}],
  coat:[{id:'c_org',name:'ORANGE',col:0xd9622b,cost:0},
        {id:'c_oli',name:'OLIVE',col:0x5f6b45,cost:20},
        {id:'c_rus',name:'RUST',col:0x8c4a2f,cost:20},
        {id:'c_tea',name:'TEAL',col:0x2f6b6b,cost:35},
        {id:'c_plu',name:'PLUM',col:0x5c3a5e,cost:35},
        {id:'c_bon',name:'BONE',col:0xcfc0a4,cost:55},
        {id:'c_ink',name:'INK',col:0x24272e,cost:75}],
  trou:[{id:'t_nav',name:'NAVY',col:0x3d444f,cost:0},
        {id:'t_kha',name:'KHAKI',col:0x6b6045,cost:15},
        {id:'t_cha',name:'CHARCOAL',col:0x33363b,cost:15},
        {id:'t_brn',name:'BROWN',col:0x54402c,cost:25}],
  boot:[{id:'b_blk',name:'BLACK',col:0x2a2723,cost:0},
        {id:'b_tan',name:'TAN',col:0x7a5a38,cost:20},
        {id:'b_grn',name:'GREEN',col:0x3f4a35,cost:20}],
  armour:[{id:'a_non',name:'NO PLATES',      tier:'none',   max:0,  spd:1.00, cost:0},
          {id:'a_lgt',name:'LIGHT VEST',     tier:'light',  max:30, spd:.97,  cost:60},
          {id:'a_med',name:'PLATED RIG',     tier:'medium', max:60, spd:.93,  cost:130},
          {id:'a_hvy',name:'SCRAPPER HARNESS',tier:'heavy', max:95, spd:.88,  cost:220}],
  pack:[{id:'p_non',name:'NO PACK',size:0,cost:0},
        {id:'p_sml',name:'SATCHEL',size:.5,cost:0},
        {id:'p_big',name:'FULL PACK',size:.78,cost:45}]
};
const SLOTS=[['armour','ARMOUR — SLOWS YOU DOWN'],['skin','SKIN — FREE'],
             ['head','HEADGEAR'],['coat','COAT'],
             ['trou','TROUSERS'],['boot','BOOTS'],['pack','PACK']];
const OWN=new Set();
for(const k in KIT) for(const it of KIT[k]) if(!it.cost) OWN.add(it.id);
const EQ={armour:'a_non',skin:'s0',head:'h_bare',coat:'c_org',trou:'t_nav',boot:'b_blk',pack:'p_sml'};
const kitFind=(slot,id)=>KIT[slot].find(x=>x.id===id);
let kitOpen=false, paused=false;

function applyKit(){
  SKIN.color.setHex(kitFind('skin',EQ.skin).col);
  COAT.color.setHex(kitFind('coat',EQ.coat).col);
  DENIM.color.setHex(kitFind('trou',EQ.trou).col);
  PBOOT.color.setHex(kitFind('boot',EQ.boot).col);
  dressHat(RIG.hatG, kitFind('head',EQ.head).hat,
    {skin:SKIN,coat:COAT,trou:DENIM,kit:CANVAS});
  const ps=kitFind('pack',EQ.pack).size;
  RIG.packG.visible = ps>0;
  if(ps>0) RIG.packG.scale.y = ps/.5;
  const a=kitFind('armour',EQ.armour);
  dressArmour(RIG.armG, a.tier);
  P.armMax=a.max; P.armSpd=a.spd; P.arm=a.max;      // strapping in fills the plates
}
function paintKit(){
  let h='<div class="ktop">KIT<span>SCRAP '+P.scrap+'</span></div>';
  for(const [slot,label] of SLOTS){
    h+='<div class="klab">'+label+'</div><div class="krow">';
    for(const it of KIT[slot]){
      const owned=OWN.has(it.id), on=EQ[slot]===it.id;
      const can=owned||P.scrap>=it.cost;
      const sw=it.col!==undefined
        ? ' style="border-left:9px solid #'+it.col.toString(16).padStart(6,'0')+'"' : '';
      const note = slot==='armour' && it.max
        ? ' <i style="font-style:normal;color:var(--dim)">+'+it.max+' / '+
          Math.round((1-it.spd)*100)+'% slower</i>' : '';
      h+='<div class="kchip'+(on?' on':'')+(can?'':' no')+
         '" data-slot="'+slot+'" data-id="'+it.id+'"'+sw+'>'+it.name+note+
         (owned?'':' <b>'+it.cost+'</b>')+'</div>';
    }
    h+='</div>';
  }
  h+='<div class="khint">CLICK TO WEAR OR BUY &nbsp;\u00b7&nbsp; C TO CLOSE</div>';
  const body=document.getElementById('kitbody');
  body.innerHTML=h;
  for(const el of body.querySelectorAll('.kchip')) el.onclick=kitClick;
}
function kitClick(e){
  e.stopPropagation();
  const slot=this.getAttribute('data-slot'), id=this.getAttribute('data-id');
  const it=kitFind(slot,id);
  if(!OWN.has(id)){
    if(P.scrap<it.cost) return;
    P.scrap-=it.cost; OWN.add(id);
    feed('bought '+it.name.toLowerCase(),'#ffb020');
  }
  EQ[slot]=id; applyKit(); paintKit();
}
function togglePause(){
  if(!started || over) return;
  paused=!paused;
  firing=false;
  if(paused){
    if(SFX.amb) SFX.amb.gain.value=0;
    menu('<h1>PAUSED</h1>'+
      '<p>level '+LV.level+' &nbsp;\u00b7&nbsp; score '+P.score+
      ' &nbsp;\u00b7&nbsp; '+P.scrap+' scrap on you</p>'+
      '<div class="mrow"><button class="mbtn go" data-resume="1">BACK IN</button></div>'+
      '<div class="mrow"><button class="mbtn" data-quit="1">LEAVE THE ISLAND</button></div>'+
      '<p style="font-size:10px">leaving banks half your scrap, same as being wiped</p>'+
      '<p style="font-size:10px"><kbd>esc</kbd> also gets you back in</p>');
  } else {
    if(SFX.amb && SFX.on) SFX.amb.gain.value=.055;
    veil(false);
  }
}
function toggleKit(){
  if(!kitOpen){
    for(const n of npcs)
      if(n.kind==='raider' && n.hp>0 && n.state==='chase'
         && Math.hypot(n.x-P.x,n.z-P.z)<70){
        feed('not while they are on you','var(--warn)'); return;
      }
    paintKit();
  }
  kitOpen=!kitOpen;
  document.getElementById('kit').classList.toggle('on',kitOpen);
  firing=false;
}
