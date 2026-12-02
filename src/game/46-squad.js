/* ============ your squad ============ */
const MATE_NAMES=['BRAY','KESS','ODIN'];
const mates=[];
let MODE='solo', ORDER='tight';
function addScore(v){ P.score=Math.max(0,P.score+v); }

function mateLoot(m,c){
  c.open=true; P.chests++;
  c.lid.rotation.x=1.72; c.halo.visible=false;
  const sc=gainScrap(4+((R()*8)|0)); addScore(40);
  sparks(new THREE.Vector3(c.x,1.0,c.z),RARITY[c.gun.rar].col,12);
  if(R()<.28) P.patches++;
  const worth=c.gun.dmg*Math.min(c.gun.cap,20);
  if(worth>m.power){                                  // they keep the good ones
    m.power=worth;
    m.dmg=Math.round(16+c.gun.dmg*.5);
    m.cdBase=clamp(c.gun.cd*2.2,.55,1.7);
    m.gunName=c.gun.name;
    m.gunMesh.scale.z=.8+Math.min(c.gun.cap,50)/60;
    feed(m.name+' picked up a '+c.gun.name+'  +'+sc+' scrap','#7fb6d8');
  } else {
    feed(m.name+' cracked a chest  +'+sc+' scrap','#7fb6d8');
  }
}

function makeMate(i){
  const rig=buildHuman({
    skin:M([0xe8bb92,0xc08b57,0x8d5a34][i%3],{roughness:.92}),
    coat:M(0x2f5f7a,{roughness:.85}),          // squad blue, so you never mistake them
    trou:M(0x333a44,{roughness:.92}),
    boot:M(0x2a2723,{roughness:.98}),
    kit:M(0x5a4c38,{roughness:1}),
    hat:'none', pack:.5,
    hair:HAIRS[(R()*HAIRS.length)|0]});
  const gunMesh=piece(new THREE.BoxGeometry(.1,.12,.62),METAL,0,-.5,-.16);
  rig.aR.el.add(gunMesh);
  const ang=(i/3)*TAU;
  const x=P.x+Math.cos(ang)*3.2, z=P.z+Math.sin(ang)*3.2;
  rig.root.position.set(x,0,z); scene.add(rig.root);
  mates.push({name:MATE_NAMES[i],x:x,z:z,hp:90,max:90,yaw:0,state:'follow',
    cd:rnd(.6,1.6),walk:0,down:0,slot:i,rig:rig,g:rig.root,
    gunMesh:gunMesh,gunName:'BOLT GUN',dmg:24,cdBase:1.15,power:0,claim:null,
    px:x,pz:z,stuck:0,unstick:0,side:1});
}
// they have no pathfinding, so give them the sense to walk round a wall
function clearHeading(x,z,want){
  const open=a=>{
    const px=x-Math.sin(a)*2.4, pz=z-Math.cos(a)*2.4;
    return !solids.some(s=>Math.abs(px-s.x)<s.hw+.75 && Math.abs(pz-s.z)<s.hd+.75);
  };
  for(const off of [0,.5,-.5,1,-1,1.7,-1.7,2.5,-2.5]) if(open(want+off)) return want+off;
  return want;
}
function hurtMate(m,d){
  if(m.hp<=0) return;
  m.hp-=d;
  sparks(new THREE.Vector3(m.x,1.3,m.z),0xd8b48a,4);
  if(m.hp<=0){ m.hp=0; m.down=0.001; feed(m.name+' is down','var(--warn)'); }
}
function squadHud(){
  const el=document.getElementById('squad');
  if(!mates.length && !REMOTE_RIGS.size){ el.style.display='none'; return; }
  el.style.display='block';
  let h='';
  if(REMOTE_RIGS.size){
    h+='<div style="color:#7fb6d8;margin-bottom:4px">ON THIS ISLAND \u00b7 '+
       (REMOTE_RIGS.size+1)+'</div>';
    for(const [,r] of REMOTE_RIGS)
      h+='<div style="color:#cfe6f5">'+esc(r.name)+
         ' <span style="color:#6c7a8c">'+esc(r.gun||'')+'  '+
         Math.round(num(r.score,0,1e7))+'</span></div>';
    h+='<div style="height:6px"></div>';
  }
  if(!mates.length && REMOTE_RIGS.size){ el.style.display='block'; el.innerHTML=h; return; }
  h+='<div style="color:#6c7a8c;margin-bottom:4px">SQUAD \u00b7 '+
    (ORDER==='spread'?'SCAVENGING':'ON YOU')+' \u00b7 [F]</div>';
  for(const m of mates){
    const pc=Math.max(0,100*m.hp/m.max);
    const col = m.hp<=0 ? '#ff5f6d' : pc<40 ? '#ffb020' : '#7fb6d8';
    h+='<div style="display:flex;align-items:center;gap:6px;margin-bottom:3px">'+
       '<span style="width:44px;color:'+col+'">'+m.name+'</span>'+
       '<span style="width:70px;height:4px;background:rgba(0,0,0,.5);'+
       'border:1px solid rgba(255,255,255,.16);display:inline-block">'+
       '<span style="display:block;height:100%;width:'+pc+'%;background:'+col+'"></span>'+
       '</span>'+(m.hp<=0?'<span style="color:#ff5f6d">DOWN</span>'
         :'<span style="color:#6c7a8c">'+m.gunName+'</span>')+'</div>';
  }
  el.innerHTML=h;
}

// they hold a loose wedge behind you and break off to shoot raiders
function updateMates(dt){
  for(let i=0;i<mates.length;i++){
    const m=mates[i];
    if(m.hp<=0){
      if(m.down<1){
        m.down=Math.min(1,m.down+dt*2.6);
        const e=1-Math.pow(1-m.down,3);
        m.rig.hips.position.y=.92-e*.42;
        m.rig.lL.hp.rotation.x=e*1.5; m.rig.lL.kn.rotation.x=-e*2.1;
        m.rig.lR.hp.rotation.x=e*1.5; m.rig.lR.kn.rotation.x=-e*2.1;
        m.rig.torso.rotation.x=e*.3;  m.rig.neck.rotation.x=e*.4;
      }
      m.g.position.set(m.x,0,m.z);
      continue;
    }
    m.cd-=dt;

    if(P.downed){                               // nothing matters more than this
      const gd=Math.hypot(P.x-m.x,P.z-m.z);
      if(gd>1.7){
        const sp2=Math.min(13, 5+gd*.7);
        /* Getting to you is the one job that must not fail, so it uses the same
           jammed-on-a-wall handling as the rest of their walking, which the revive
           run never had: they would push into a corner of the house until you died. */
        const moved2=Math.hypot(m.x-(m.px??m.x), m.z-(m.pz??m.z));
        m.px=m.x; m.pz=m.z;
        if(moved2 < sp2*dt*0.3) m.stuck=(m.stuck||0)+dt; else m.stuck=0;
        if(m.stuck>0.6){ m.unstick=1.0; m.side=R()<.5?1:-1; m.stuck=0;
                         m.lost=(m.lost||0)+1; }
        if((m.lost||0)>=3 && gd>22){           // properly wedged, and you are bleeding
          for(let t=0;t<60;t++){
            const a3=R()*TAU, rr3=5+R()*7;
            const nx=P.x+Math.cos(a3)*rr3, nz=P.z+Math.sin(a3)*rr3;
            if(free(nx,nz,1.2)){ m.x=nx; m.z=nz; m.px=nx; m.pz=nz; break; }
          }
          m.lost=0; m.unstick=0;
        }
        let want=Math.atan2(-(P.x-m.x),-(P.z-m.z));
        if(m.unstick>0){ m.unstick-=dt; want += (m.side||1)*1.5; }
        const a2=clearHeading(m.x,m.z,want);
        let wa2=a2-m.yaw; while(wa2>Math.PI)wa2-=TAU; while(wa2<-Math.PI)wa2+=TAU;
        m.yaw+=wa2*Math.min(1,dt*7);
        slide(m, m.x-Math.sin(m.yaw)*sp2*dt, m.z-Math.cos(m.yaw)*sp2*dt, .6);
        m.walk+=dt*sp2*1.7; m.rev=0;
      } else {
        m.rev=(m.rev||0)+dt;
        if(m.rev>2.6) pickUp(m.name);
      }
      m.g.position.set(m.x,0,m.z); m.g.rotation.y=m.yaw;
      const sw2=Math.sin(m.walk), amp2=gd>1.7?1:0;
      m.rig.lL.hp.rotation.x= sw2*.6*amp2; m.rig.lR.hp.rotation.x=-sw2*.6*amp2;
      m.rig.lL.kn.rotation.x=-Math.max(0,-sw2)*.9*amp2;
      m.rig.lR.kn.rotation.x=-Math.max(0, sw2)*.9*amp2;
      m.rig.hips.position.y=.92+Math.abs(Math.cos(m.walk))*.045*amp2;
      continue;
    }
    let tgt=null, best=46;
    for(const n of npcs){                       // raiders only. never the locals.
      if(n.kind!=='raider'||n.hp<=0) continue;
      const d=Math.hypot(n.x-m.x,n.z-m.z);
      if(d<best && los(m.x,m.z,n.x,n.z)){ best=d; tgt=n; }
    }

    let aimAt, mv=0;
    if(tgt){
      aimAt=Math.atan2(-(tgt.x-m.x),-(tgt.z-m.z));
      const far=Math.hypot(P.x-m.x,P.z-m.z);
      mv = best>24 ? 5.2 : (ORDER==='tight'&&far>26 ? 5.4 : 0);
      if(m.cd<=0 && best<40){
        m.cd=m.cdBase;
        tracer(new THREE.Vector3(m.x,1.5,m.z),
               new THREE.Vector3(tgt.x+rnd(-.7,.7),1.4,tgt.z+rnd(-.7,.7)),0x8fd0ff);
        if(R() < .62 - best*.008)
          damagePerson(tgt,m.dmg,new THREE.Vector3(tgt.x,1.3,tgt.z),true);
      }
    } else if(ORDER==='spread'){
      if(!m.claim || m.claim.open){                   // find something worth walking to
        m.claim=null;
        let bd=150;
        for(const c of chests){
          if(c.open) continue;
          if(mates.some(o=>o!==m && o.claim===c)) continue;
          const dd=Math.hypot(c.x-P.x,c.z-P.z);
          if(dd<bd){ bd=dd; m.claim=c; }
        }
        if(!m.claim){                                 // nothing close, take the nearest anywhere
          let md=1e9;
          for(const c of chests){
            if(c.open) continue;
            if(mates.some(o=>o!==m && o.claim===c)) continue;
            const dd=Math.hypot(c.x-m.x,c.z-m.z);
            if(dd<md){ md=dd; m.claim=c; }
          }
        }
      }
      let gx,gz;
      if(m.claim){ gx=m.claim.x; gz=m.claim.z; }
      else {                                          // nothing left, sweep near you
        const a=(m.slot/3)*TAU + performance.now()/9000;
        gx=P.x+Math.cos(a)*26; gz=P.z+Math.sin(a)*26;
      }
      const gd=Math.hypot(gx-m.x,gz-m.z);
      aimAt=Math.atan2(-(gx-m.x),-(gz-m.z));
      mv = gd>2.0 ? Math.min(gd>22?12.5:7.0, 3.2+gd*.6) : 0;
      if(m.claim && gd<2.4){ mateLoot(m,m.claim); m.claim=null; }
    } else {
      const off=[[-3.4,-3.2],[3.4,-3.2],[0,-5.0]][m.slot%3];
      const fx=-Math.sin(yaw), fz=-Math.cos(yaw);
      const rx= Math.cos(yaw), rz=-Math.sin(yaw);
      const gx=P.x+rx*off[0]+fx*off[1], gz=P.z+rz*off[0]+fz*off[1];
      const gd=Math.hypot(gx-m.x,gz-m.z);
      aimAt=Math.atan2(-(gx-m.x),-(gz-m.z));
      mv = gd>2.2 ? Math.min(gd>22?12.5:7.4, 3.2+gd*.6) : 0;   // sprint if left behind
    }
    // if they have barely moved while trying to, they are jammed on something.
    // sidestep for a beat rather than pushing into it forever.
    const moved=Math.hypot(m.x-(m.px??m.x), m.z-(m.pz??m.z));
    m.px=m.x; m.pz=m.z;
    if(mv>0 && moved < mv*dt*0.3) m.stuck=(m.stuck||0)+dt; else m.stuck=0;
    if(m.stuck>0.7){ m.unstick=1.1; m.side=R()<.5?1:-1; m.stuck=0; m.lost=(m.lost||0)+1; }
    else if(mv===0) m.lost=0;
    // properly wedged and a long way off: quietly step them back into view.
    // every game with followers has this. you never notice it working.
    if((m.lost||0)>=4 && Math.hypot(P.x-m.x,P.z-m.z)>45){
      for(let t=0;t<60;t++){
        const a=R()*TAU, rr2=4+R()*5;
        const nx=P.x+Math.cos(a)*rr2, nz=P.z+Math.sin(a)*rr2;
        if(free(nx,nz,1.2)){ m.x=nx; m.z=nz; m.px=nx; m.pz=nz; break; }
      }
      m.lost=0; m.unstick=0;
    }
    if(m.unstick>0){ m.unstick-=dt; aimAt += m.side*1.6; }
    else if(mv>0) aimAt=clearHeading(m.x,m.z,aimAt);
    let wa=aimAt-m.yaw; while(wa>Math.PI)wa-=TAU; while(wa<-Math.PI)wa+=TAU;
    m.yaw += wa*Math.min(1,dt*6);
    if(mv>0){
      slide(m, m.x-Math.sin(m.yaw)*mv*dt, m.z-Math.cos(m.yaw)*mv*dt, .6);
      m.walk += dt*mv*1.7;
    }

    m.g.position.set(m.x,0,m.z); m.g.rotation.y=m.yaw;
    const L=m.rig.lL, Rg=m.rig.lR, sw=Math.sin(m.walk), amp=mv>0?1:0;
    L.hp.rotation.x= sw*.55*amp; Rg.hp.rotation.x=-sw*.55*amp;
    L.kn.rotation.x=-Math.max(0,-sw)*.85*amp; Rg.kn.rotation.x=-Math.max(0,sw)*.85*amp;
    m.rig.hips.position.y=.92+Math.abs(Math.cos(m.walk))*.045*amp;
    if(tgt){
      m.rig.aR.sh.rotation.set(1.45,0,-.14); m.rig.aR.el.rotation.set(-.30,0,0);
      m.rig.aL.sh.rotation.set(1.35,0,.50);  m.rig.aL.el.rotation.set(-.70,0,0);
    } else {
      m.rig.aR.sh.rotation.set(-sw*.45*amp,0,-.06);
      m.rig.aL.sh.rotation.set( sw*.45*amp,0,.06);
      m.rig.aR.el.rotation.set(-.2,0,0); m.rig.aL.el.rotation.set(-.2,0,0);
    }
  }
}
