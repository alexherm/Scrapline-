/* ---- forty more on the same drip, arriving on days fifty one to ninety. ---- */
for(const p of [
  {id:'cinderwisp',   name:'CINDERWISP',   rar:'common',    col:0xd08a5a, day:51},
  {id:'hearthstone',  name:'HEARTHSTONE',  rar:'uncommon',  col:0xb06a4a, day:52},
  {id:'driftwood',    name:'DRIFTWOOD',    rar:'common',    col:0xbfae92, day:53},
  {id:'lanternfly',   name:'LANTERNFLY',   rar:'rare',      col:0xffc86a, day:54},
  {id:'pebbleback',   name:'PEBBLEBACK',   rar:'common',    col:0x8a8578, day:55},
  {id:'seaglass',     name:'SEAGLASS',     rar:'uncommon',  col:0x7fd0c0, day:56},
  {id:'tumbleweed',   name:'TUMBLEWEED',   rar:'common',    col:0xc8b07a, day:57},
  {id:'mooncalf',     name:'MOONCALF',     rar:'rare',      col:0xd8e0f0, day:58},
  {id:'sootfall',     name:'SOOTFALL',     rar:'common',    col:0x4a4440, day:59},
  {id:'bracken',      name:'BRACKEN',      rar:'uncommon',  col:0x6a7a3f, day:60},
  {id:'starling',     name:'STARLING',     rar:'common',    col:0x4a5a6a, day:61},
  {id:'glowworm',     name:'GLOWWORM',     rar:'epic',      col:0xaaff8f, day:62},
  {id:'rimefrost',    name:'RIMEFROST',    rar:'rare',      col:0xcfe8f5, day:63},
  {id:'tallgrass',    name:'TALLGRASS',    rar:'uncommon',  col:0x8fa05a, day:64},
  {id:'claymote',     name:'CLAYMOTE',     rar:'common',    col:0xb08060, day:65},
  {id:'wintergreen',  name:'WINTERGREEN',  rar:'uncommon',  col:0x4f8f6a, day:66},
  {id:'penumbra',     name:'PENUMBRA',     rar:'epic',      col:0x4a4258, day:67},
  {id:'shale',        name:'SHALE',        rar:'common',    col:0x6a7078, day:68},
  {id:'kingfisher',   name:'KINGFISHER',   rar:'rare',      col:0x2f9fd0, day:69},
  {id:'meadowlark',   name:'MEADOWLARK',   rar:'uncommon',  col:0xe0c86a, day:70},
  {id:'chrysalis',    name:'CHRYSALIS',    rar:'epic',      col:0xd8c0f0, day:71},
  {id:'pumice',       name:'PUMICE',       rar:'common',    col:0xa8a098, day:72},
  {id:'saltmarsh',    name:'SALTMARSH',    rar:'uncommon',  col:0x7f8a6a, day:73},
  {id:'amberfall',    name:'AMBERFALL',    rar:'rare',      col:0xffb03a, day:74},
  {id:'gritstone',    name:'GRITSTONE',    rar:'common',    col:0x8f8a80, day:75},
  {id:'wildfire',     name:'WILDFIRE',     rar:'epic',      col:0xff6a2a, day:76},
  {id:'dustbell',     name:'DUSTBELL',     rar:'common',    col:0xc0b4a0, day:77},
  {id:'hawthorn',     name:'HAWTHORN',     rar:'uncommon',  col:0x9f4a4a, day:78},
  {id:'slipstream',   name:'SLIPSTREAM',   rar:'rare',      col:0xa0d8ff, day:79},
  {id:'corvid',       name:'CORVID',       rar:'uncommon',  col:0x3a3a44, day:80},
  {id:'bellwether',   name:'BELLWETHER',   rar:'legend',    col:0xffd060, day:81},
  {id:'flintlock',    name:'FLINTLOCK',    rar:'common',    col:0x7a7268, day:82},
  {id:'tidewrack',    name:'TIDEWRACK',    rar:'rare',      col:0x3f7f8f, day:83},
  {id:'noctiluca',    name:'NOCTILUCA',    rar:'epic',      col:0x7fffd8, day:84},
  {id:'heather',      name:'HEATHER',      rar:'uncommon',  col:0xb07fb0, day:85},
  {id:'firmament',    name:'FIRMAMENT',    rar:'legend',    col:0x5f7fff, day:86},
  {id:'ravelin',      name:'RAVELIN',      rar:'rare',      col:0x6a6a8f, day:87},
  {id:'zenith',       name:'ZENITH',       rar:'legend',    col:0xfff0c0, day:88},
  {id:'equinox',      name:'EQUINOX',      rar:'legend',    col:0xff9f4a, day:89},
  {id:'infinitude',   name:'INFINITUDE',   rar:'mythic',    col:0xc0a0ff, day:90, rainbow:true},
]) PETS.push(p);

// each pet gets a body shape and a number of eyes, so two of them never look alike
const FORMS=['orb','tall','squat','drop','split','ring','spiky','crystal','coil','moon'];
(function(){
  for(let i=0;i<PETS.length;i++){
    const p=PETS[i];
    p.form = p.form || FORMS[(i*7+3) % FORMS.length];
    p.eyes = p.eyes || (1 + ((i*5+1) % 3));
  }
  const set=(id,f,e)=>{ const p=PETS.find(q=>q.id===id); if(p){ p.form=f; p.eyes=e; } };
  set('prism','orb',2);   set('chroma','crystal',3); set('void','moon',1);
  set('phoen','spiky',2); set('warden','ring',1);    set('aurel','crystal',2);
})();
const SELLBACK = {common:120,uncommon:200,rare:320,epic:520,legend:850,mythic:1400};
const sellValue = p => p.rar==='starter' ? 0 : (SELLBACK[p.rar]||100);
const EGG_COST = 500;

// Something to spend a real pile of scrap on. Bought once, yours forever.
const VEHICLES = [
  {id:'runner', name:'SCRAP RUNNER', cost:2500,
   note:'a hatchback held together with wire. quick enough.',
   top:19, accel:14, turn:2.5, hp:150, mass:1.0, col:0xb4562f, w:1.9,l:4.0,h:1.35},
  {id:'hauler', name:'HAULER',       cost:6000,
   note:'a flatbed ute. slower, but it shrugs off a crowd.',
   top:15, accel:10, turn:1.9, hp:420, mass:1.9, col:0x4a6b4f, w:2.2,l:5.2,h:1.6},
  {id:'bolt',   name:'BOLT',         cost:14000,
   note:'stripped to the frame and far too fast for a city street.',
   top:29, accel:22, turn:3.2, hp:95,  mass:0.7, col:0xd8c23a, w:1.8,l:3.8,h:1.1},
];
// A slow bush plane. 32 m/s so the turning circle is 43m and the map holds it.
// Supercars. Original names on purpose: the real badges are trademarks, and
// you cannot sell a game with someone else's marque on the bonnet.
VEHICLES.push({id:'scarlatta', name:'SCARLATTA', cost:60000, super:true,
  note:'a red wedge from a country that takes engines seriously. fragile.',
  top:38, accel:30, turn:3.4, hp:90, mass:0.65, col:0xd42c1f, w:1.9, l:4.3, h:1.05});
VEHICLES.push({id:'toro', name:'TORO BRAVO', cost:85000, super:true,
  note:'all angles and no manners. loud enough that they hear you coming.',
  top:41, accel:34, turn:3.1, hp:120, mass:0.75, col:0xe8c020, w:2.1, l:4.6, h:0.98});
VEHICLES.push({id:'crate', name:'OLD CRATE', cost:9000, fly:true,
  note:'a patched-up biplane. slow, turns on a sixpence, cheap as anything.',
  top:26, accel:10, turn:1.35, climb:15, hp:170, mass:1.0,
  col:0xc0a36a, w:8.6, l:6.2, h:1.5, bombs:5});
VEHICLES.push({id:'drifter', name:'LONG DRIFTER', cost:48000, fly:true,
  note:'a glider with an engine. huge wings, hangs in the air, carries plenty.',
  top:30, accel:7, turn:0.55, climb:20, hp:240, mass:1.1,
  col:0xe4e0d4, w:16.5, l:8.0, h:1.3, bombs:14});
VEHICLES.push({id:'packhorse', name:'PACKHORSE', cost:110000, fly:true,
  note:'a fat twin-engine hauler. slow and steady and takes a beating.',
  top:34, accel:12, turn:0.70, climb:14, hp:460, mass:1.6,
  col:0x5d6b52, w:13.5, l:11.0, h:2.4, bombs:24});
VEHICLES.push({id:'kestrel', name:'KESTREL', cost:140000, heli:true,
  note:'a helicopter. it can stop in mid air, which a plane cannot.',
  top:24, accel:11, turn:1.5, climb:14, hp:260, mass:1.0,
  col:0x3f4a52, w:2.4, l:9.5, h:2.4, bombs:12});
VEHICLES.push({id:'vanguard', name:'VANGUARD', cost:400000, fly:true, jet:true,
  note:'a jet. far too fast for the island, so the sky is opened right up for it.',
  top:86, accel:34, turn:1.5, climb:46, hp:300, mass:1.0,
  col:0x8d949c, w:9.0, l:12.0, h:1.8, bombs:16});
VEHICLES.push({id:'kite', name:'PAPER KITE', cost:25000, fly:true,
  note:'a slow old bush plane. bombs under the wings, one gun up front.',
  top:32, accel:9, turn:0.85, climb:16, hp:220, mass:1.0,
  col:0xd8d2c0, w:9.5, l:7.0, h:1.5, bombs:8});
