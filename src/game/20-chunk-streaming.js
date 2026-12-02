/* ---- keep the squares near you loaded, and drop the ones behind ---- */
function buildChunk(key, cx, cz){
  if(CHUNKS.has(key)) return;
  const rec={objs:[]};
  CHUNKS.set(key, rec);
  CHUNK_TAG = key;
  const h0 = HIDE.length;
  try{ fillChunk(cx, cz, chunkRand(cx,cz)); }
  catch(e){ /* one bad square must never stop the world */ }
  for(let i=h0;i<HIDE.length;i++) HIDE[i].ck = key;
  CHUNK_TAG = null;
}
function dropChunk(key){
  const rec=CHUNKS.get(key);
  if(!rec) return;
  for(const m of rec.objs){
    scene.remove(m);
    const ci=colliderMeshes.indexOf(m);
    if(ci>=0) colliderMeshes.splice(ci,1);
  }
  for(let i=solids.length-1;i>=0;i--) if(solids[i].ck===key) solids.splice(i,1);
  for(let i=HIDE.length-1;i>=0;i--) if(HIDE[i].ck===key) HIDE.splice(i,1);
  CHUNKS.delete(key);
}
let lastChunkKey='';
const CHUNK_Q=[];
function updateChunks(force){
  const cx=Math.floor(P.x/CH), cz=Math.floor(P.z/CH);
  const key=cx+','+cz;
  if(force || key!==lastChunkKey){
    lastChunkKey=key;
    const ring=chunkRing();
    const keep=(M0.water ? SQ : AREA) + CH;   // the middle is hand built, leave it
    const want=new Set();
    CHUNK_Q.length=0;
    for(let i=-ring;i<=ring;i++) for(let j=-ring;j<=ring;j++){
      const k=(cx+i)+','+(cz+j);
      want.add(k);
      if(Math.abs((cx+i)*CH)<keep && Math.abs((cz+j)*CH)<keep) continue;
      {                                        // leave the airfield bare
        const ccx=((cx+i)+0.5)*CH, ccz=((cz+j)+0.5)*CH;
        if(onField(ccx, ccz, CH*0.75)) continue;
      }
      if(!CHUNKS.has(k)) CHUNK_Q.push({k:k, cx:cx+i, cz:cz+j, d:Math.abs(i)+Math.abs(j)});
    }
    CHUNK_Q.sort((a,b)=>a.d-b.d);             // the ground you are about to stand on first
    for(const k of Array.from(CHUNKS.keys())) if(!want.has(k)) dropChunk(k);
  }
  // two squares a frame, so crossing a line never stutters
  let budget = force ? 400 : 2;
  while(budget-- > 0 && CHUNK_Q.length){
    const c=CHUNK_Q.shift();
    buildChunk(c.k, c.cx, c.cz);
  }
}

if(MAP==='nyc') genNYC();
else if(MAP==='grid') genGrid();
else if(MAP==='depot') genDepot();
else genIsland();
