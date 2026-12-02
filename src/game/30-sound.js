/* ============ sound: every noise here is made from maths ============ */
const SFX={ctx:null,on:true,master:null,noise:null,amb:null};
function audioInit(){
  if(SFX.ctx){
    if(SFX.ctx.state==='suspended' && SFX.ctx.resume) SFX.ctx.resume();
    return;
  }
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    const c=new AC();
    SFX.ctx=c;
    SFX.master=c.createGain(); SFX.master.gain.value=.32;
    SFX.master.connect(c.destination);
    const n=c.sampleRate*2, b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<n;i++) d[i]=Math.random()*2-1;
    SFX.noise=b;
    // sea and wind, always there, quiet
    const src=c.createBufferSource(); src.buffer=b; src.loop=true;
    const f=c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=420;
    const g=c.createGain(); g.gain.value=.055;
    const lfo=c.createOscillator(), lg=c.createGain();
    lfo.frequency.value=.09; lg.gain.value=.03;
    lfo.connect(lg); lg.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(SFX.master);
    src.start(); lfo.start();
    SFX.amb=g;
    if(c.state==='suspended' && c.resume) c.resume();
  }catch(e){ SFX.ctx=null; }
}
function sVol(x,z){                                 // quieter the further off it is
  if(x===undefined) return 1;
  const d=Math.hypot(x-P.x,z-P.z);
  return Math.max(0, 1 - d/85);
}
function sNoise(vol,cut,fall,dur){
  if(!SFX.ctx||!SFX.on||vol<=0.01) return;
  const c=SFX.ctx,t=c.currentTime;
  const src=c.createBufferSource(); src.buffer=SFX.noise;
  src.playbackRate.value=.8+R()*.4;
  const f=c.createBiquadFilter(); f.type='lowpass';
  f.frequency.setValueAtTime(cut,t);
  f.frequency.exponentialRampToValueAtTime(Math.max(90,fall),t+dur);
  const g=c.createGain();
  g.gain.setValueAtTime(vol,t);
  g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  src.connect(f); f.connect(g); g.connect(SFX.master);
  src.start(t); src.stop(t+dur+.02);
}
function sTone(f0,f1,dur,vol,type){
  if(!SFX.ctx||!SFX.on||vol<=0.01) return;
  const c=SFX.ctx,t=c.currentTime;
  const o=c.createOscillator(), g=c.createGain();
  o.type=type||'sine';
  o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(vol,t);
  g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  o.connect(g); g.connect(SFX.master);
  o.start(t); o.stop(t+dur+.02);
}
const sfx={
  shot(cap,x,z){ const v=sVol(x,z);
    sNoise(.45*v, 2800-cap*20, 300, .17); sTone(150,48,.13,.32*v,'sine'); },
  enemyShot(x,z){ const v=sVol(x,z);
    sNoise(.30*v, 1700, 240, .19); sTone(110,40,.14,.22*v,'sine'); },
  hit(x,z){ const v=sVol(x,z); sNoise(.34*v, 1500, 400, .07); sTone(340,180,.06,.18*v,'square'); },
  thud(x,z){ sNoise(.25*sVol(x,z), 700, 180, .13); },
  down(x,z){ const v=sVol(x,z); sTone(300,90,.32,.24*v,'sawtooth'); sNoise(.25*v,900,200,.3); },
  zap(x,z){ const v=sVol(x,z); sTone(900,220,.13,.22*v,'triangle'); },
  hurt(){ sNoise(.4,900,160,.26); sTone(190,70,.22,.3,'sine'); },
  dry(){ sTone(320,240,.05,.2,'square'); },
  pick(){ sTone(520,880,.10,.22,'triangle'); sTone(880,1180,.09,.14,'triangle'); },
  cell(){ [523,659,784].forEach((f,i)=>setTimeout(()=>sTone(f,f,.22,.20,'triangle'),i*90)); },
  contract(){ [440,554,659,880].forEach((f,i)=>setTimeout(()=>sTone(f,f,.26,.18,'triangle'),i*80)); },
  levelUp(){ [392,523,659,784,1046].forEach((f,i)=>setTimeout(()=>sTone(f,f,.4,.2,'triangle'),i*110)); },
  egg(){ [660,880,1100].forEach((f,i)=>setTimeout(()=>sTone(f,f*1.2,.3,.2,'sine'),i*120)); },
  step(){ sNoise(.10,520,200,.06); },
  groan(x,z){ const v=sVol(x,z)*0.8;
    sTone(rnd(58,96), rnd(30,48), rnd(.5,.95), .22*v, 'sawtooth');
    sNoise(.10*v, 340, 120, .5); },
  shriek(x,z){ const v=sVol(x,z);
    sTone(420, 900, .28, .26*v, 'sawtooth');
    sTone(900, 300, .34, .18*v, 'square'); },
  horn(){ sTone(300,300,.55,.26,'square'); sTone(402,402,.55,.20,'square');
          setTimeout(()=>{ sTone(300,300,.4,.2,'square');
                           sTone(402,402,.4,.16,'square'); }, 620); },
  // a held hiss rather than a shot of noise, faded in and out with the squall
  rain(level){
    const c=SFX.ctx;
    if(!c || !SFX.noise) return;
    if(!RHISS){
      try{
        const n=c.createBufferSource();
        n.buffer=SFX.noise; n.loop=true;
        const f=c.createBiquadFilter(); f.type='bandpass';
        f.frequency.value=1700; f.Q.value=0.55;
        const g=c.createGain(); g.gain.value=0;
        n.connect(f); f.connect(g); g.connect(SFX.master);
        n.start();
        RHISS={n:n, g:g};
      }catch(e){ RHISS={g:{gain:{value:0}}}; return; }
    }
    try{ RHISS.g.gain.value = Math.max(0, level)*0.085; }catch(e){}
  },
};
let RHISS=null;
