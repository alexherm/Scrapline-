/* ---- accessibility, all of it optional and saved with your player ---- */
const OPT = k => (SAVE.opts && SAVE.opts[k]) || 0;
const OPTDEF = [
  {k:'cb',     name:'COLOURBLIND SAFE',  vals:['OFF','DEUTAN','TRITAN'],
   note:'swaps the red and green cues for blue and orange'},
  {k:'caps',   name:'CAPTIONS',          vals:['OFF','ON'],
   note:'writes out the sounds you cannot hear'},
  {k:'motion', name:'REDUCED MOTION',    vals:['OFF','ON'],
   note:'no screen shake, no head bob, gentler camera'},
  {k:'ui',     name:'TEXT SIZE',         vals:['SMALL','NORMAL','LARGE','HUGE'],
   note:'scales every word on the screen'},
  {k:'assist', name:'AIM HELP',          vals:['OFF','SOME','A LOT'],
   note:'pulls your shot toward what you are nearly aiming at'},
  {k:'easy',   name:'FORGIVING',         vals:['OFF','ON'],
   note:'you take a third less damage and bleed out slower'},
  {k:'glow',   name:'GLOW',               vals:['ON','OFF'],
   note:'the soft light around bright things. turn it off for a flatter, sharper look'},
];
// red and green are the two most common colours to lose. these are the swaps.
const CB = {
  danger: () => OPT('cb') ? '#4aa8ff' : '#ff5f6d',
  good:   () => OPT('cb') ? '#ffb020' : '#6fd08c',
  dangerHex: () => OPT('cb') ? 0x4aa8ff : 0xff5f6d,
  goodHex:   () => OPT('cb') ? 0xffb020 : 0x6fd08c,
};
function applyOpts(){
  const b=document.body;
  if(b && b.classList){
    b.classList.toggle('cb', !!OPT('cb'));
    b.classList.toggle('ui0', OPT('ui')===0);
    b.classList.toggle('ui2', OPT('ui')===2);
    b.classList.toggle('ui3', OPT('ui')===3);
  }
}
