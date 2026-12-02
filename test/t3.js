const {sandbox,el,document_,code,step,report}=require('./harness.js');
const vm=require('vm');
console.log('\nEVERY MAP IS STILL ONE CONNECTED SPACE');
function survey(map){
  const n={}; let r=null;
  const sb=Object.assign({},sandbox);
  sb.location={protocol:'file:',host:'',search:'',hash:'#TESTS.'+map,reload(){}};
  sb.document=Object.assign({},document_,{getElementById:i=>(n[i]=n[i]||el())});
  sb.requestAnimationFrame=cb=>{r=cb;return 1;};
  sb.window=sb; sb.globalThis=sb;
  const c=vm.createContext(sb);
  vm.runInContext('"use strict";'+code,c,{filename:map+'.js'});
  const g=e=>vm.runInContext(e,c);
  g('begin("solo")');
  const AREA=g('AREA'), solids=g('JSON.parse(JSON.stringify(solids))');
  const R=0.55, STEP=2, N=Math.floor(AREA*2/STEP), idx=(i,j)=>i*N+j;
  const open=new Uint8Array(N*N); let oc=0;
  for(let i=0;i<N;i++) for(let j=0;j<N;j++){
    const x=-AREA+i*STEP, z=-AREA+j*STEP;
    let hit=false;
    for(const s of solids) if(Math.abs(x-s.x)<s.hw+R && Math.abs(z-s.z)<s.hd+R){hit=true;break;}
    if(!hit){ open[idx(i,j)]=1; oc++; }
  }
  const seen=new Uint8Array(N*N), q=[]; const ci=(N/2)|0;
  let s0=null;
  outer: for(let rr=0;rr<N/2;rr++) for(let di=-rr;di<=rr;di++) for(let dj=-rr;dj<=rr;dj++){
    const i=ci+di,j=ci+dj;
    if(i>=0&&j>=0&&i<N&&j<N&&open[idx(i,j)]){ s0=[i,j]; break outer; }
  }
  q.push(s0); seen[idx(s0[0],s0[1])]=1; let reach=1;
  while(q.length){
    const [i,j]=q.pop();
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const a=i+di,b=j+dj;
      if(a<0||b<0||a>=N||b>=N||!open[idx(a,b)]||seen[idx(a,b)]) continue;
      seen[idx(a,b)]=1; reach++; q.push([a,b]);
    }
  }
  const conn=reach/oc;
  console.log('  '+map.toUpperCase().padEnd(8)+' open '+(100*oc/(N*N)).toFixed(1).padStart(5)+
    '%   reachable '+(100*conn).toFixed(0).padStart(4)+'%   house at '+
    Math.round(g('HOUSE.x'))+','+Math.round(g('HOUSE.z')));
  if(conn<0.90) throw new Error(map+' is cut up: only '+(100*conn).toFixed(0)+'% connects');
}
step('all four maps', ()=>{ for(const m of ['island','grid','depot','nyc']) survey(m); });
report();
