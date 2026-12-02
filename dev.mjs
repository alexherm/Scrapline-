/* npm run dev
   Serves dist/ on http://localhost:5173, rebuilds whenever anything in src/
   changes, and reloads the browser when it does. Plain node, no dependencies. */
import { createServer } from 'node:http';
import { readFileSync, existsSync, watch, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, 'dist');
const PORT = Number(process.env.PORT || 5173);

let version = 0;
function build() {
  try {
    execFileSync(process.execPath, [join(here, 'build.mjs')], { stdio: 'inherit' });
    version++;
  } catch { console.log('build failed, leaving the last good one up'); }
}
build();

// one line of script, injected only for the dev server, that polls for a rebuild
const LIVE = `<script>
(function(){ let v=null;
  setInterval(async function(){
    try{ const r=await fetch('/__v',{cache:'no-store'}); const n=await r.text();
      if(v===null){ v=n; return; }
      if(n!==v){ location.reload(); }
    }catch(e){}
  }, 700);
})();
</script>`;

const TYPES = {'.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.png':'image/png',
  '.webmanifest':'application/manifest+json'};

let timer = null;
watch(join(here, 'src'), { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(build, 120);           // settle, then build once
});

createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (url === '/__v') {
    res.writeHead(200, {'content-type':'text/plain','cache-control':'no-store'});
    return res.end(String(version));
  }
  const rel = url === '/' ? 'scrapline-3d.html' : url.replace(/^\/+/, '');
  const file = join(dist, rel);
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404); return res.end('not here');
  }
  const type = TYPES[extname(file)] || 'application/octet-stream';
  let body = readFileSync(file);
  if (extname(file) === '.html') {
    body = Buffer.from(body.toString('utf8').replace('</body>', LIVE + '</body>'));
  }
  res.writeHead(200, {'content-type':type, 'cache-control':'no-store'});
  res.end(body);
}).listen(PORT, () => {
  console.log(`\n  SCRAPLINE dev server\n`);
  console.log(`  http://localhost:${PORT}`);
  console.log(`  edit anything in src/ and the page reloads\n`);
});
