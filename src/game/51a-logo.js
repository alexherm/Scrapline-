/* ============================================================================
   THE LOGO

   Drawn in code like everything else here, so there is no image file to lose and
   it stays sharp at any size. A hexagonal salvage plate, sheared across the
   middle, with a cut steel S standing in it and a rivet at every corner.

   logoBadge(px)  just the plate. Used for the app icon and small spots.
   logoMark(px)   the plate with SCRAPLINE set beside it. Used on the way in.
   ========================================================================== */

// the plate's six corners, flat top, which reads more like plate steel than a
// pointy hex does
const LOGO_HEX = (() => {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    pts.push([(120 + Math.cos(a) * 108).toFixed(1),
              (120 + Math.sin(a) * 108).toFixed(1)]);
  }
  return pts;
})();
const LOGO_HEX_PTS = LOGO_HEX.map(p => p.join(',')).join(' ');

// the S, as one thick mitred stroke. Far easier to keep square than an outline,
// and it comes out looking cut rather than typed.
const LOGO_S = 'M168,78 L92,78 L76,94 L76,110 L92,126 L150,126 ' +
               'L162,138 L162,154 L148,168 L72,168';

function logoBadge(px, idSuffix){
  const u = 'lg' + (idSuffix || '');
  return (
`<svg viewBox="0 0 240 240" width="${px}" height="${px}" aria-label="Scrapline"
     style="display:block;overflow:visible">
  <defs>
    <linearGradient id="${u}plate" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0"   stop-color="#3b3a36"/>
      <stop offset="0.52" stop-color="#26251f"/>
      <stop offset="1"   stop-color="#15130f"/>
    </linearGradient>
    <linearGradient id="${u}steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0"    stop-color="#ffd23f"/>
      <stop offset="0.46" stop-color="#ff9a2f"/>
      <stop offset="1"    stop-color="#d4541f"/>
    </linearGradient>
    <clipPath id="${u}clip"><polygon points="${LOGO_HEX_PTS}"/></clipPath>
  </defs>

  <polygon points="${LOGO_HEX_PTS}" fill="url(#${u}plate)"/>
  <g clip-path="url(#${u}clip)">
    <!-- the shear: where the plate was cut, and the lip of light along it -->
    <polygon points="-20,196 260,96 260,112 -20,212" fill="#000" opacity="0.46"/>
    <polygon points="-20,194 260,94 260,98 -20,198" fill="#ffd23f" opacity="0.30"/>
    <!-- a few scratches, so it is not a flat field of paint -->
    <g stroke="#ffffff" stroke-opacity="0.055" stroke-width="2">
      <line x1="30" y1="60"  x2="210" y2="44"/>
      <line x1="24" y1="150" x2="206" y2="132"/>
      <line x1="40" y1="200" x2="188" y2="186"/>
    </g>
  </g>
  <polygon points="${LOGO_HEX_PTS}" fill="none"
           stroke="#0c0b09" stroke-width="9"/>
  <polygon points="${LOGO_HEX_PTS}" fill="none"
           stroke="#6b6655" stroke-width="2.5"/>

  <!-- the S, laid in twice: once dark and offset, once in steel -->
  <path d="${LOGO_S}" fill="none" stroke="#0c0b09" stroke-width="26"
        stroke-linejoin="miter" stroke-linecap="butt"
        transform="translate(0,4)" opacity="0.65"/>
  <path d="${LOGO_S}" fill="none" stroke="url(#${u}steel)" stroke-width="22"
        stroke-linejoin="miter" stroke-linecap="butt"/>
  <path d="${LOGO_S}" fill="none" stroke="#fff3cf" stroke-width="2.4"
        stroke-linejoin="miter" stroke-linecap="butt"
        transform="translate(-1.6,-2.2)" opacity="0.55"/>

  <!-- a rivet at every corner -->
  <g>${LOGO_HEX.map(p =>
    `<circle cx="${(120+(p[0]-120)*0.845).toFixed(1)}" `+
    `cy="${(120+(p[1]-120)*0.845).toFixed(1)}" r="6.4" fill="#17150f"/>`+
    `<circle cx="${(120+(p[0]-120)*0.845).toFixed(1)}" `+
    `cy="${(120+(p[1]-120)*0.845-1.4).toFixed(1)}" r="3.4" fill="#8a8470"/>`
  ).join('')}</g>
</svg>`);
}

// the badge with the name beside it. `wide` lays it out in a row, otherwise it
// stacks, which is what a phone wants.
function logoMark(px, wide){
  const bp = wide ? Math.round(px*0.86) : Math.round(px*1.0);
  const name =
`<div style="text-align:${wide?'left':'center'};line-height:1">
   <div style="font-size:${Math.round(px*0.62)}px;letter-spacing:-0.035em;
               font-weight:700;
               background:linear-gradient(176deg,#fff6de 6%,#ffd23f 44%,#ff8a2f 96%);
               -webkit-background-clip:text;background-clip:text;color:transparent;
               -webkit-text-fill-color:transparent;
               filter:drop-shadow(0 2px 0 rgba(0,0,0,.55))">SCRAPLINE<span
      style="font-size:${Math.round(px*0.17)}px;letter-spacing:0;
             vertical-align:super;-webkit-text-fill-color:#c9a86a;
             color:#c9a86a">™</span></div>
   <div style="font-size:${Math.round(px*0.135)}px;letter-spacing:.42em;
               color:#c9a86a;margin-top:${Math.round(px*0.07)}px">
     DROP IN · CLEAR IT · GET OUT</div>
 </div>`;
  return (
`<div style="display:flex;align-items:center;justify-content:center;
            flex-direction:${wide?'row':'column'};
            gap:${Math.round(px*(wide?0.34:0.2))}px">
   <div style="flex:0 0 auto">${logoBadge(bp,'m')}</div>
   ${name}
 </div>`);
}
