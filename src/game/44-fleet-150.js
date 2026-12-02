/* ---- fifty more, and two kinds there were none of: motorbikes, which are all
       speed and no armour, and tanks, which are the other way round. ---- */
for(const v of [
  {id:'ironkettle', name:'IRON KETTLE', cost:3500,
   note:'boils over on a long hill. keeps going anyway.',
   top:18, accel:13, turn:2.3, hp:130, mass:0.84, col:0xc8a83a, w:1.82, l:3.9, h:1.28},
  {id:'coldstart', name:'COLD START', cost:7500,
   note:'takes three goes in the morning and then it is fine.',
   top:19, accel:14, turn:2.38, hp:145, mass:0.88, col:0xc23a2a, w:1.85, l:3.98, h:1.3},
  {id:'sparrowhawk', name:'SPARROWHAWK', cost:11000,
   note:'a light coupe that corners better than it stops.',
   top:20, accel:15, turn:2.47, hp:160, mass:0.93, col:0x7a3a2a, w:1.88, l:4.07, h:1.31},
  {id:'tarmacwidow', name:'TARMAC WIDOW', cost:15000,
   note:'wide arches, no roof, no mercy.',
   top:22, accel:16, turn:2.55, hp:175, mass:0.97, col:0x5f7f9f, w:1.91, l:4.15, h:1.33},
  {id:'sundaybest', name:'SUNDAY BEST', cost:19000,
   note:'somebody polished this once. you can tell.',
   top:23, accel:18, turn:2.64, hp:190, mass:1.01, col:0x2f6a5a, w:1.94, l:4.24, h:1.35},
  {id:'gutterrat', name:'GUTTER RAT', cost:22500,
   note:'low, dented, and quicker than it looks.',
   top:24, accel:19, turn:2.72, hp:205, mass:1.06, col:0x46505c, w:1.97, l:4.32, h:1.36},
  {id:'haywire', name:'HAYWIRE', cost:26500,
   note:'every loom in it has been cut and rejoined twice.',
   top:25, accel:20, turn:2.81, hp:220, mass:1.1, col:0xe0c030, w:2.0, l:4.41, h:1.38},
  {id:'parcelvan', name:'PARCEL VAN', cost:30500,
   note:'sliding door, flat floor, room for all of it.',
   top:27, accel:21, turn:2.89, hp:230, mass:1.14, col:0x4a6a4a, w:2.02, l:4.49, h:1.4},
  {id:'lastbus', name:'LAST BUS', cost:34500,
   note:'an eight seater with the seats taken out.',
   top:28, accel:22, turn:2.98, hp:245, mass:1.18, col:0x9f4a6a, w:2.05, l:4.58, h:1.42},
  {id:'deadreckoning', name:'DEAD RECKONING', cost:38000,
   note:'no instruments left. you drive it on feel.',
   top:29, accel:23, turn:3.06, hp:260, mass:1.23, col:0xc06a40, w:2.08, l:4.66, h:1.43},
  {id:'sheetmetal', name:'SHEET METAL', cost:42000,
   note:'panels cut from a water tank and screwed on.',
   top:30, accel:25, turn:3.15, hp:275, mass:1.27, col:0x7f8a94, w:2.11, l:4.75, h:1.45},
  {id:'twostroke', name:'TWO STROKE', cost:46000,
   note:'sounds like a chainsaw and smells worse.',
   top:32, accel:26, turn:3.23, hp:290, mass:1.31, col:0x2f4a6a, w:2.14, l:4.83, h:1.47},
  {id:'crosswind', name:'CROSSWIND', cost:49500,
   note:'tall, narrow, and twitchy above forty.',
   top:33, accel:27, turn:3.32, hp:305, mass:1.36, col:0xd0c4a0, w:2.17, l:4.92, h:1.48},
  {id:'nightferry', name:'NIGHT FERRY', cost:53500,
   note:'a long bonnet and seats like armchairs.',
   top:34, accel:28, turn:3.4, hp:320, mass:1.4, col:0x3a4438, w:2.2, l:5.0, h:1.5},
  {id:'lamporosso', name:'LAMPO ROSSO', cost:90000, super:true,
   note:'red, loud, and completely impractical.',
   top:40, accel:32, turn:3.1, hp:95, mass:0.6, col:0x2f4a6a, w:1.92, l:4.25, h:0.94},
  {id:'vespero', name:'VESPERO', cost:250000, super:true,
   note:'the evening car. headlights like a cathedral.',
   top:45, accel:36, turn:3.29, hp:130, mass:0.64, col:0xd0c4a0, w:1.98, l:4.36, h:0.97},
  {id:'mezzanotte', name:'MEZZANOTTE', cost:410000, super:true,
   note:'midnight blue, mid engine, no patience.',
   top:50, accel:40, turn:3.48, hp:160, mass:0.68, col:0x3a4438, w:2.03, l:4.47, h:1.0},
  {id:'cavallina', name:'CAVALLINA', cost:570000, super:true,
   note:'a small one that revs to the moon.',
   top:55, accel:45, turn:3.67, hp:195, mass:0.72, col:0x9c5a3c, w:2.09, l:4.58, h:1.02},
  {id:'granfinale', name:'GRAN FINALE', cost:730000, super:true,
   note:'the one they built to end the argument.',
   top:60, accel:49, turn:3.86, hp:225, mass:0.76, col:0xb09060, w:2.14, l:4.69, h:1.05},
  {id:'zerouno', name:'ZERO UNO', cost:890000, super:true,
   note:'chassis number one. still the fastest of them.',
   top:65, accel:53, turn:4.05, hp:260, mass:0.8, col:0x6a5438, w:2.2, l:4.8, h:1.08},
  {id:'concretemixer', name:'CONCRETE MIXER', cost:20000,
   note:'the drum still turns. nobody knows why.',
   top:12, accel:8, turn:1.45, hp:500, mass:2.0, col:0x7f8a94, w:2.5, l:5.8, h:1.9},
  {id:'loghauler', name:'LOG HAULER', cost:80000,
   note:'a bunk and a grab crane behind the cab.',
   top:15, accel:10, turn:1.67, hp:820, mass:2.43, col:0x2f4a6a, w:2.7, l:6.87, h:2.23},
  {id:'snowplough', name:'SNOW PLOUGH', cost:140000,
   note:'a blade wider than the road it is on.',
   top:18, accel:13, turn:1.88, hp:1130, mass:2.87, col:0xd0c4a0, w:2.9, l:7.93, h:2.57},
  {id:'dozer', name:'DOZER', cost:200000,
   note:'tracks at the back, blade at the front, no hurry.',
   top:21, accel:15, turn:2.1, hp:1450, mass:3.3, col:0x3a4438, w:3.1, l:9.0, h:2.9},
  {id:'wasp', name:'WASP', cost:2500, bike:true,
   note:'a 125 with the pipe cut off. all noise.',
   top:30, accel:28, turn:4.0, hp:45, mass:0.26, col:0x4a6a4a, w:0.72, l:2.0, h:1.08},
  {id:'pitbike', name:'PITBIKE', cost:19500, bike:true,
   note:'tiny wheels, big heart, no suspension at all.',
   top:33, accel:31, turn:4.19, hp:55, mass:0.28, col:0x9f4a6a, w:0.73, l:2.05, h:1.1},
  {id:'scrambler', name:'SCRAMBLER', cost:37000, bike:true,
   note:'knobbly tyres and a seat like a plank.',
   top:37, accel:33, turn:4.37, hp:65, mass:0.3, col:0xc06a40, w:0.75, l:2.1, h:1.13},
  {id:'caferacer', name:'CAFE RACER', cost:54000, bike:true,
   note:'clip-ons, a hump seat, and a sore back.',
   top:40, accel:36, turn:4.56, hp:75, mass:0.32, col:0x7f8a94, w:0.76, l:2.15, h:1.15},
  {id:'dirtarrow', name:'DIRT ARROW', cost:71000, bike:true,
   note:'two strokes of fury and a front wheel in the air.',
   top:43, accel:39, turn:4.74, hp:85, mass:0.35, col:0x2f4a6a, w:0.78, l:2.19, h:1.17},
  {id:'roadster', name:'ROADSTER', cost:88000, bike:true,
   note:'the sensible one, if any of these are.',
   top:46, accel:42, turn:4.93, hp:95, mass:0.37, col:0xd0c4a0, w:0.79, l:2.24, h:1.19},
  {id:'supersport', name:'SUPERSPORT', cost:105500, bike:true,
   note:'a racing bike with a numberplate taped on.',
   top:50, accel:44, turn:5.11, hp:105, mass:0.39, col:0x3a4438, w:0.81, l:2.29, h:1.22},
  {id:'hellcat', name:'HELLCAT', cost:122500, bike:true,
   note:'more power than the tyre can hold. mind yourself.',
   top:53, accel:47, turn:5.3, hp:115, mass:0.41, col:0x9c5a3c, w:0.82, l:2.34, h:1.24},
  {id:'tinturtle', name:'TIN TURTLE', cost:300000, tank:true,
   note:'a tractor with plate welded all over it.',
   top:9, accel:6, turn:1.0, hp:1800, mass:4.0, col:0x3a4438, w:3.4, l:6.6, h:2.4},
  {id:'bunker', name:'BUNKER', cost:1200000, tank:true,
   note:'slow, square, and nothing gets through it.',
   top:11, accel:8, turn:1.15, hp:2550, mass:4.87, col:0x9c5a3c, w:3.67, l:7.27, h:2.6},
  {id:'siegeengine', name:'SIEGE ENGINE', cost:2100000, tank:true,
   note:'a gun on tracks. the gun is the point.',
   top:13, accel:9, turn:1.3, hp:3350, mass:5.73, col:0xb09060, w:3.93, l:7.93, h:2.8},
  {id:'leviathan', name:'LEVIATHAN', cost:3000000, tank:true,
   note:'the heaviest thing in the game. the ground complains.',
   top:15, accel:11, turn:1.45, hp:4100, mass:6.6, col:0x6a5438, w:4.2, l:8.6, h:3.0},
  {id:'glidertug', name:'GLIDER TUG', cost:14000, fly:true,
   note:'a big engine and a hook on the tail.',
   top:27, accel:9, turn:0.58, hp:180, mass:1.02, climb:13, col:0x55684f, w:8.8, l:6.8, h:1.4, bombs:6},
  {id:'floatplane', name:'FLOAT PLANE', cost:94000, fly:true,
   note:'wheels on floats, so anywhere flat will do.',
   top:32, accel:12, turn:0.69, hp:260, mass:1.13, climb:16, col:0x9fa8b4, w:10.2, l:7.7, h:1.6, bombs:11},
  {id:'crophopper', name:'CROP HOPPER', cost:174000, fly:true,
   note:'a hopper full of something the zombies will hate.',
   top:36, accel:14, turn:0.81, hp:330, mass:1.24, climb:19, col:0xa87830, w:11.5, l:8.7, h:1.8, bombs:15},
  {id:'airtaxi', name:'AIR TAXI', cost:254000, fly:true,
   note:'six seats, none of them comfortable.',
   top:41, accel:17, turn:0.92, hp:400, mass:1.35, climb:22, col:0x6a4a7f, w:12.9, l:9.6, h:1.9, bombs:20},
  {id:'surveyship', name:'SURVEY SHIP', cost:334000, fly:true,
   note:'a camera port in the floor and very long legs.',
   top:45, accel:20, turn:1.04, hp:480, mass:1.47, climb:25, col:0xc8a83a, w:14.3, l:10.6, h:2.1, bombs:25},
  {id:'rainmaker', name:'RAIN MAKER', cost:414000, fly:true,
   note:'it flies into the weather on purpose.',
   top:50, accel:23, turn:1.15, hp:550, mass:1.58, climb:28, col:0xc23a2a, w:15.7, l:11.5, h:2.3, bombs:30},
  {id:'skylorry', name:'SKY LORRY', cost:494000, fly:true,
   note:'a freighter with a nose that swings open.',
   top:54, accel:25, turn:1.27, hp:620, mass:1.69, climb:31, col:0x7a3a2a, w:17.0, l:12.5, h:2.4, bombs:34},
  {id:'nightmail', name:'NIGHT MAIL', cost:574000, fly:true,
   note:'instruments, a heater, and nothing else.',
   top:59, accel:28, turn:1.38, hp:700, mass:1.8, climb:34, col:0x5f7f9f, w:18.4, l:13.4, h:2.6, bombs:39},
  {id:'mosquito', name:'MOSQUITO', cost:80000, heli:true,
   note:'one seat, one rotor, one very brave pilot.',
   top:21, accel:11, turn:1.25, hp:220, mass:0.98, climb:13, col:0x343a46, w:2.5, l:9.2, h:2.4, bombs:9},
  {id:'cranefly', name:'CRANE FLY', cost:280000, heli:true,
   note:'a skeleton with a hook. lifts twice its weight.',
   top:29, accel:15, turn:1.57, hp:340, mass:1.22, climb:19, col:0xd4d8dc, w:2.9, l:10.7, h:2.7, bombs:16},
  {id:'stormrider', name:'STORM RIDER', cost:480000, heli:true,
   note:'a heavy twin that flies when nothing else will.',
   top:37, accel:20, turn:1.88, hp:470, mass:1.46, climb:24, col:0x3f5a4a, w:3.4, l:12.3, h:3.1, bombs:23},
  {id:'spotlight', name:'SPOTLIGHT', cost:680000, heli:true,
   note:'a searchlight under the nose and a loud hailer.',
   top:45, accel:24, turn:2.2, hp:600, mass:1.7, climb:30, col:0x55684f, w:3.8, l:13.8, h:3.5, bombs:30},
  {id:'daybreak', name:'DAYBREAK', cost:1600000, fly:true, jet:true,
   note:'it gets where it is going before the sun does.',
   top:96, accel:40, turn:1.45, hp:420, mass:1.08, climb:56, col:0x6a4a7f, w:10.0, l:13.0, h:1.9, bombs:20},
  {id:'finalsay', name:'FINAL SAY', cost:4400000, fly:true, jet:true,
   note:'the last word, but angrier.',
   top:128, accel:59, turn:1.95, hp:790, mass:1.58, climb:88, col:0xc8a83a, w:12.6, l:17.2, h:2.5, bombs:38},
]) VEHICLES.push(v);

// One hundred of them is more than any map can have parked outside at once, so
// the ones you have driven most recently sit out front and the rest wait inside.
// how many sit outside the house at once. PARK EVERYTHING in the garage lifts the
// lid off it: a hundred of them on the map will slow an older machine right down.
const PARK_CAP = () => (SAVE.opts && SAVE.opts.allout) ? VEHICLES.length
                 : TIER==='phone' ? 8 : TIER==='tablet' ? 14 : 30;
function parkedIds(){
  const own=new Set(SAVE.garage||[]), out=[];
  const put=id=>{ if(id && own.has(id) && out.indexOf(id)<0) out.push(id); };
  put(SAVE.car);
  for(const id of (SAVE.out||[])) put(id);
  const g=SAVE.garage||[];
  for(let i=g.length-1;i>=0;i--) put(g[i]);        // newest first
  return out.slice(0, PARK_CAP());
}
function bringOut(id){
  if(!(SAVE.garage||[]).includes(id)) return;
  SAVE.out = [id].concat((SAVE.out||[]).filter(x=>x!==id)).slice(0,40);
  SAVE.car = id;
  saveWrite();
  if(typeof spawnCar==='function') spawnCar();
  if(HOUSE) refreshHouse();
}
const VCLASS = v => v.jet ? 'JETS' : v.heli ? 'HELICOPTERS' : v.fly ? 'PLANES'
               : v.bike ? 'MOTORBIKES' : v.tank ? 'TANKS'
               : v.super ? 'SUPERCARS' : v.mass>=1.8 ? 'TRUCKS' : 'CARS';
const VCLASSES = ['MOTORBIKES','CARS','SUPERCARS','TRUCKS','TANKS',
                  'PLANES','HELICOPTERS','JETS'];
// when you are handed the lot, park one cheap, one middling and one dear of each
// Every vehicle in the game is yours, in every save, for good. Asked for enough
// times that it should not be something you have to ask for.
function grantFleet(){
  const have=new Set(SAVE.garage||[]);
  for(const v of VEHICLES) if(!have.has(v.id)) SAVE.garage.push(v.id);
  if(!SAVE.out || !SAVE.out.length) SAVE.out = defaultOut();
  if(!SAVE.car || !SAVE.garage.includes(SAVE.car)) SAVE.car = SAVE.out[0] || VEHICLES[0].id;
  // level nine and 1.2 million are the floor, not a reward. no save drops below them.
  SAVE.level = Math.max(9, SAVE.level||1);
  SAVE.bestLv = Math.max(9, SAVE.bestLv||1);
  SAVE.bank  = Math.max(1200000, SAVE.bank||0);
  if(!SAVE.opts) SAVE.opts={};
  for(const u of KENNEL) SAVE[u.id] = Math.max(SAVE[u.id]||0, u.max);
  if(!(SAVE.v >= 5)){ SAVE.v = 5; SAVE.opts.allout = 1; }   // the lot, parked outside
}
function defaultOut(){
  const out=[];
  for(const c of VCLASSES){
    const l=VEHICLES.filter(v=>VCLASS(v)===c);
    if(!l.length) continue;
    for(const v of [l[0], l[(l.length/2)|0], l[l.length-1]])
      if(out.indexOf(v.id)<0) out.push(v.id);
  }
  return out;
}

const vehById = id => VEHICLES.find(v=>v.id===id) || null;
const SKY_LO = 6, SKY_HI = 330;        // the ceiling clears Midtown's tallest tower
// am I over my own runway? used to tell a proper landing from a lucky one.
function onStrip(x,z,pad){
  if(!HOUSE || !RUNWAY.on) return false;
  const dx=x-HOUSE.x, dz=z-HOUSE.z;
  const along=dx*RUNWAY.fx+dz*RUNWAY.fz, side=dx*RUNWAY.sx+dz*RUNWAY.sz;
  const p=pad||0;
  return Math.abs(along-RW_ALONG()) < RUNWAY.wid/2 + p &&
         Math.abs(side) < RUNWAY.len/2 + p;
}
// where to aim when putting one down: the near threshold, lined up with the strip
function stripApproach(){
  if(!HOUSE || !RUNWAY.on) return null;
  const end=airPt(RW_ALONG(), -RUNWAY.len/2 + 26);
  return {x:end.x, z:end.z,
          yaw:Math.atan2(-RUNWAY.sx, -RUNWAY.sz)};   // heading down the strip
}
const petById = id => PETS.find(p => p.id === id) || PETS[0];
const petStats = p => p.rar === 'starter'
  ? {dmg:16, hp:90, label:'STARTER', col:0xffffff}
  : {dmg:PRAR[p.rar].dmg, hp:PRAR[p.rar].hp,
     label:PRAR[p.rar].label, col:PRAR[p.rar].col};

const eggPool = () => PETS.filter(p => p.rar !== 'starter' && petOut(p));
// the rarity odds stay put as more of them arrive: the tier keeps its weight and
// the pets inside it share it out, so mythic is still about one egg in sixty.
const petWeight = p => PRAR[p.rar].w / Math.max(1, eggPool().filter(q=>q.rar===p.rar).length);
function eggsLeft(){
  const own=new Set(SAVE.owned||[]);
  return eggPool().filter(p=>!own.has(p.id));
}
const petsToCome = () => PETS.filter(p=>!petOut(p)).length;
const nextPet = () => PETS.filter(p=>!petOut(p)).sort((a,b)=>a.day-b.day)[0] || null;
// only ever hatches something you do not have, so no duplicates
function rollEgg(){
  const pool=eggsLeft();
  if(!pool.length) return null;
  let sum=0; for(const p of pool) sum+=petWeight(p);
  let r=R()*sum;
  for(const p of pool){ r-=petWeight(p); if(r<=0) return p; }
  return pool[pool.length-1];
}
