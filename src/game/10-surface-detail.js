/* ---- Surface detail. The same canvas a texture was drawn from is read back as a
       height field and turned into a normal map, so a painted flat box gets real
       relief that moves as the sun goes round. Costs nothing at runtime. ---- */
function makeNormal(draw, size, rep2, strength){
  const n = Math.min(size||256, 256);
  const cn=document.createElement('canvas'); cn.width=cn.height=n;
  const cx=cn.getContext('2d');
  draw(cx, n);
  let src;
  try{ src = cx.getImageData(0,0,n,n).data; }catch(e){ return null; }
  if(!src || !src.length) return null;
  const out=document.createElement('canvas'); out.width=out.height=n;
  const ox=out.getContext('2d');
  const img=ox.createImageData ? ox.createImageData(n,n) : null;
  if(!img || !img.data) return null;
  const lum=(i)=>(src[i]*0.299 + src[i+1]*0.587 + src[i+2]*0.114)/255;
  const k = (strength||1) * 2.4;
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const at=(xx,yy)=>(((yy+n)%n)*n + ((xx+n)%n))*4;
    const dx = lum(at(x+1,y)) - lum(at(x-1,y));
    const dy = lum(at(x,y+1)) - lum(at(x,y-1));
    let nx=-dx*k, ny=-dy*k, nz=1;
    const len=Math.hypot(nx,ny,nz);
    const o=(y*n+x)*4;
    img.data[o  ]=Math.round((nx/len*0.5+0.5)*255);
    img.data[o+1]=Math.round((ny/len*0.5+0.5)*255);
    img.data[o+2]=Math.round((nz/len*0.5+0.5)*255);
    img.data[o+3]=255;
  }
  ox.putImageData(img,0,0);
  const t=new THREE.CanvasTexture(out);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(rep2||1, rep2||1);
  t.anisotropy=4;
  return t;
}
// give a material that already has a colour map the matching relief
function addDetail(mat, draw, size, rep2, strength){
  if(GFXN() < 2 || !mat) return mat;
  const nm = makeNormal(draw, size, rep2, strength);
  if(!nm) return mat;
  mat.normalMap = nm;
  if(mat.normalScale && mat.normalScale.set) mat.normalScale.set(0.9, 0.9);
  mat.needsUpdate = true;
  return mat;
}

const ri=(a,b)=>Math.floor(rnd(a,b));

function drawGround(g,s){
  g.fillStyle='#6b5f3a'; g.fillRect(0,0,s,s);
  for(let i=0;i<340;i++){                                  // broad tonal drift
    g.fillStyle=`hsla(${ri(32,50)},${ri(18,34)}%,${ri(20,36)}%,.14)`;
    g.beginPath(); g.arc(rnd(0,s),rnd(0,s),rnd(30,110),0,TAU); g.fill();
  }
  for(let i=0;i<2400;i++){                                 // grit
    g.fillStyle=`hsla(${ri(28,48)},${ri(18,38)}%,${ri(18,40)}%,${rnd(.06,.20)})`;
    g.beginPath(); g.arc(rnd(0,s),rnd(0,s),rnd(2,9),0,TAU); g.fill();
  }
  for(let i=0;i<520;i++){                                  // dry grass
    g.strokeStyle=`hsla(${ri(50,74)},30%,${ri(24,42)}%,.30)`; g.lineWidth=rnd(.6,1.7);
    const x=rnd(0,s),y=rnd(0,s);
    g.beginPath(); g.moveTo(x,y); g.lineTo(x+rnd(-8,8),y+rnd(-8,8)); g.stroke();
  }
  for(let i=0;i<55;i++){                                   // gravel patches
    const x=rnd(0,s),y=rnd(0,s),r=rnd(8,26);
    for(let k=0;k<18;k++){
      g.fillStyle=`hsla(${ri(26,42)},12%,${ri(26,42)}%,.42)`;
      g.beginPath(); g.arc(x+rnd(-r,r),y+rnd(-r,r),rnd(1,2.6),0,TAU); g.fill();
    }
  }
}
function drawConcrete(g,s){
  g.fillStyle='#918a7e'; g.fillRect(0,0,s,s);
  for(let i=0;i<1300;i++){                                 // aggregate speckle
    g.fillStyle=`rgba(${ri(70,140)},${ri(68,134)},${ri(62,124)},${rnd(.04,.16)})`;
    g.fillRect(rnd(0,s),rnd(0,s),rnd(2,13),rnd(2,13));
  }
  g.strokeStyle='rgba(0,0,0,.24)'; g.lineWidth=2;          // panel seams
  for(let k=1;k<4;k++){ const y=k*s/4;
    g.beginPath(); g.moveTo(0,y); g.lineTo(s,y); g.stroke(); }
  g.beginPath(); g.moveTo(s/2,0); g.lineTo(s/2,s); g.stroke();
  for(let k=1;k<4;k++){                                    // rain streaks below seams
    const y=k*s/4;
    for(let i=0;i<26;i++){
      const x=rnd(0,s), h=rnd(14,54);
      for(let q=0;q<h;q++){
        g.fillStyle=`rgba(48,42,34,${.12*(1-q/h)})`;
        g.fillRect(x,y+q,rnd(1,3),1);
      }
    }
  }
  for(let i=0;i<14;i++){                                   // cracks
    let x=rnd(0,s), y=rnd(0,s);
    g.strokeStyle='rgba(40,36,30,.35)'; g.lineWidth=rnd(.6,1.5); g.beginPath(); g.moveTo(x,y);
    for(let k=0;k<7;k++){ x+=rnd(-16,16); y+=rnd(4,20); g.lineTo(x,y); }
    g.stroke();
  }
}
function drawBrick(g,s){
  g.fillStyle='#4d3a30'; g.fillRect(0,0,s,s);
  const rows=9, h=s/rows, bw=s/5;
  for(let r=0;r<rows;r++){
    const off=(r%2)*(bw/2);
    for(let c=-1;c<6;c++){
      g.fillStyle=`hsl(${ri(8,24)},${ri(22,40)}%,${ri(24,42)}%)`;
      g.fillRect(off+c*bw+1.5, r*h+1.5, bw-3, h-3);
    }
  }
  for(let i=0;i<200;i++){                                  // weathering
    g.fillStyle=`rgba(${ri(90,150)},${ri(80,130)},${ri(70,120)},${rnd(.03,.12)})`;
    g.beginPath(); g.arc(rnd(0,s),rnd(0,s),rnd(4,20),0,TAU); g.fill();
  }
}
function drawTin(g,s){
  g.fillStyle='#7f7c73'; g.fillRect(0,0,s,s);
  const p=s/18;
  for(let x=0;x<s;x+=p){                                   // corrugation
    g.fillStyle='rgba(255,255,255,.11)'; g.fillRect(x,0,p*.45,s);
    g.fillStyle='rgba(0,0,0,.19)';       g.fillRect(x+p*.55,0,p*.45,s);
  }
  for(let i=0;i<110;i++){                                  // rust
    g.fillStyle=`rgba(${ri(112,168)},${ri(54,92)},${ri(28,52)},${rnd(.10,.42)})`;
    g.beginPath(); g.arc(rnd(0,s),rnd(0,s),rnd(3,24),0,TAU); g.fill();
  }
  g.fillStyle='rgba(30,28,24,.5)';                         // bolt line
  for(let y=p;y<s;y+=s/4) for(let x=p;x<s;x+=p*2) g.fillRect(x,y,1.6,1.6);
}
function drawClouds(g,s){
  g.clearRect(0,0,s,s);
  for(let i=0;i<70;i++){
    const x=rnd(0,s), y=rnd(0,s), r=rnd(24,78);
    for(let k=0;k<9;k++){
      g.fillStyle=`rgba(255,247,236,${rnd(.02,.055)})`;
      g.beginPath();
      g.arc(x+rnd(-r,r), y+rnd(-r*.42,r*.42), rnd(r*.35,r*.95), 0, TAU); g.fill();
    }
  }
}
