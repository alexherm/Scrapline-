/* ============ renderer / scene ============ */
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
// Can this thing take a finger? iPads often claim to be desktops, so ask about
// touch points rather than trusting the user agent or a media query.
const HAS_TOUCH = ((navigator && navigator.maxTouchPoints)|0) > 0
  || ('ontouchstart' in window);
const SCR = (typeof screen==='object' && screen.width)
  ? Math.min(screen.width, screen.height)
  : Math.min(window.innerWidth, window.innerHeight);
const MQ = q => typeof matchMedia==='function' && matchMedia(q).matches;
const FINE = MQ('(pointer: fine)') || MQ('(hover: hover)');   // is there a mouse
// phone, tablet, or a real computer. a touchscreen laptop has a mouse, so it is a computer.
const TIER = SCR < 520 && !FINE ? 'phone'
           : (HAS_TOUCH && !FINE && SCR < 1150) ? 'tablet'
           : 'desktop';
let TVMODE = false;
try{ TVMODE = !!(window.localStorage && window.localStorage.getItem('scraplineTV')==='1'); }catch(e){}
const QUAL = TVMODE
  // TV chips are weak and the panel is huge, so draw fewer pixels, not more
  ? {px:1.0, shadow:1024, scenery:200, drifters:11, traders:3, fog:320}
  : {
  phone:   {px:1.3, shadow:1024, scenery:150, drifters:9,  traders:3, fog:280},
  tablet:  {px:1.7, shadow:1536, scenery:240, drifters:12, traders:3, fog:330},
  desktop: {px:2.0, shadow:2048, scenery:320, drifters:15, traders:4, fog:9999},
}[TIER];
const TOUCH = HAS_TOUCH;                 // input, not quality