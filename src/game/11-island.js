/* ---- the island ---- */
function drawSand(g,s){
  g.fillStyle='#a08a5c'; g.fillRect(0,0,s,s);
  for(let i=0;i<1800;i++){
    g.fillStyle=`hsla(${ri(34,50)},${ri(20,38)}%,${ri(38,62)}%,${rnd(.06,.22)})`;
    g.beginPath(); g.arc(rnd(0,s),rnd(0,s),rnd(1.5,6),0,TAU); g.fill();
  }
  for(let i=0;i<70;i++){                                   // shells and driftwood
    g.fillStyle=`hsla(${ri(30,50)},18%,${ri(60,80)}%,.5)`;
    g.beginPath(); g.arc(rnd(0,s),rnd(0,s),rnd(1,2.6),0,TAU); g.fill();
  }
}
const ISLE_R = M0.water?300:M0.area+30, SHORE = M0.water?262:M0.area+14;
const SQ = 334;            // water maps: the channel ends here and the mainland begins
function drawAsphalt(g,s){
  g.fillStyle='#3a3d42'; g.fillRect(0,0,s,s);
  for(let i=0;i<1600;i++){
    g.fillStyle=`hsla(${ri(200,225)},${ri(3,10)}%,${ri(18,36)}%,${rnd(.06,.22)})`;
    g.beginPath(); g.arc(rnd(0,s),rnd(0,s),rnd(2,8),0,TAU); g.fill();
  }
  for(let i=0;i<40;i++){                                   // cracks and patches
    let x=rnd(0,s), y=rnd(0,s);
    g.strokeStyle='rgba(20,22,26,.45)'; g.lineWidth=rnd(.8,2);
    g.beginPath(); g.moveTo(x,y);
    for(let k=0;k<6;k++){ x+=rnd(-22,22); y+=rnd(6,26); g.lineTo(x,y); }
    g.stroke();
  }
}
function drawShedFloor(g,s){
  g.fillStyle='#4c4a45'; g.fillRect(0,0,s,s);
  for(let i=0;i<1200;i++){
    g.fillStyle=`hsla(${ri(28,44)},${ri(4,14)}%,${ri(20,40)}%,${rnd(.06,.22)})`;
    g.beginPath(); g.arc(rnd(0,s),rnd(0,s),rnd(2,9),0,TAU); g.fill();
  }
  g.strokeStyle='rgba(20,20,18,.45)'; g.lineWidth=2;       // slab joints
  for(let k=0;k<=4;k++){
    const p=k*s/4;
    g.beginPath(); g.moveTo(0,p); g.lineTo(s,p); g.stroke();
    g.beginPath(); g.moveTo(p,0); g.lineTo(p,s); g.stroke();
  }
  for(let i=0;i<14;i++){                                   // oil
    g.fillStyle='rgba(16,14,12,'+rnd(.12,.3)+')';
    g.beginPath(); g.ellipse(rnd(0,s),rnd(0,s),rnd(8,26),rnd(5,16),rnd(0,TAU),0,TAU); g.fill();
  }
}
const GROUND_TEX = MAP==='grid' ? drawAsphalt : MAP==='depot' ? drawShedFloor : drawGround;