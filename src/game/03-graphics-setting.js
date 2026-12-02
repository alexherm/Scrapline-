/* ---- How hard to push the look. The heavy parts are the environment map, the
       surface detail and the sharper shadows; none of it is forced on you. ---- */
const GFX_DEF = TVMODE ? 1 : {phone:1, tablet:1, desktop:2}[TIER];
/* The world is built before any save is read, so the setting is kept on its own
   rather than inside the save. That also means a change takes effect the next
   time the game opens, which the options screen says. */
let GFX_CACHE = null;
const GFXN = () => {
  if(GFX_CACHE===null){
    let v=null;
    try{
      const r=window.localStorage.getItem('scraplineGfx');
      if(r!==null && r!=='') v=parseInt(r,10);
    }catch(e){}
    GFX_CACHE = (v===0||v===1||v===2) ? v : GFX_DEF;
  }
  return GFX_CACHE;
};
function gfxSet(n){
  GFX_CACHE = n;
  try{ window.localStorage.setItem('scraplineGfx', String(n)); }catch(e){}
  try{ if(SAVE && SAVE.opts){ SAVE.opts.gfx=n; saveWrite(); } }catch(e){}
}
const GFX_NAMES=['PLAIN','NORMAL','FULL'];
renderer.setPixelRatio(Math.min(QUAL.px, devicePixelRatio||1));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
