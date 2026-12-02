/* ============ guns ============ */
const RARITY={
  common:  {label:'common',    col:0xb9b2a4, css:'--common'},
  uncommon:{label:'uncommon',  col:0x6fd08c, css:'--uncommon'},
  rare:    {label:'rare',      col:0x4aa8ff, css:'--rare'},
  epic:    {label:'epic',      col:0xb46bff, css:'--epic'},
  legend:  {label:'legendary', col:0xffb020, css:'--legend'},
  mythic:  {label:'mythic',    col:0x4ff0e0, css:'--mythic'},
};
// ammo goes 2 -> 50. damage per shot drops as capacity climbs,
// so rare guns are forgiving rather than simply bigger numbers.
const GUNS=[
  {id:'scrap', name:'SCRAP PISTOL', rar:'common',   cap:2,  dmg:46, cd:.55, spread:.020, loud:22, w:24},
  {id:'pipe',  name:'PIPE GUN',     rar:'common',   cap:4,  dmg:38, cd:.48, spread:.026, loud:26, w:20},
  {id:'bolt',  name:'BOLT GUN',     rar:'uncommon', cap:6,  dmg:40, cd:.42, spread:.014, loud:30, w:15},
  {id:'snub',  name:'SNUB REPEATER',rar:'uncommon', cap:9,  dmg:32, cd:.30, spread:.030, loud:34, w:12},
  {id:'coil',  name:'COILRIFLE',    rar:'rare',     cap:12, dmg:44, cd:.62, spread:.004, loud:46, w:8},
  {id:'repeat',name:'REPEATER',     rar:'rare',     cap:16, dmg:30, cd:.24, spread:.022, loud:42, w:9},
  {id:'twin',  name:'TWINBORE',     rar:'epic',     cap:22, dmg:28, cd:.18, spread:.026, loud:52, w:5},
  {id:'shred', name:'SHREDDER',     rar:'epic',     cap:32, dmg:22, cd:.13, spread:.034, loud:58, w:4},
  {id:'hail',  name:'HAILSTORM',    rar:'legend',   cap:50, dmg:17, cd:.085,spread:.040, loud:78, w:2.4},
  {id:'long',  name:'LONGSHOT',     rar:'mythic',   cap:5,  dmg:110,cd:1.05,spread:.001, loud:90, w:0.6},
];
const WSUM=GUNS.reduce((a,g)=>a+g.w,0);
const rollGun=()=>{
  let r=R()*WSUM;
  for(const g of GUNS){ r-=g.w; if(r<=0) return g; }
  return GUNS[0];
};

/* ============ player ============ */
const P={x:0,z:0,y:0,fl:0,lift:0,hp:100,maxhp:100,downed:false,bleed:0,gun:null,ammo:0,cd:0,cells:0,chests:0,scrap:0,rep:0,patches:1,score:0,
  arm:0,armMax:0,armSpd:1,regen:0};
{const s=spot(6); P.x=s.x; P.z=s.z;}
