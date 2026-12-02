/* npm test
   Builds, then runs every suite in test/ against the built file. Each suite
   loads the real game script into a stubbed browser, so it is the actual game
   being tested, not a copy of it. */
import { readdirSync } from 'node:fs';
import { execFileSync, execFileSync as run } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
run(process.execPath, [join(here, '..', 'build.mjs')], { stdio: 'inherit' });

const only = process.argv[2];
const files = readdirSync(here).filter(f => /^t\d*\.js$/.test(f))
  .sort((a,b) => (parseInt(a.slice(1))||0) - (parseInt(b.slice(1))||0))
  .filter(f => !only || f === only || f === only + '.js' || f === 't'+only+'.js');

let pass = 0; const failed = [];
for (const f of files) {
  process.stdout.write(f.padEnd(9));
  try {
    execFileSync(process.execPath, [join(here, f)], { stdio: 'pipe', timeout: 900000 });
    console.log('ok'); pass++;
  } catch { console.log('FAILED'); failed.push(f); }
}
console.log(`\n${pass} of ${files.length} suites pass`);
if (failed.length) { console.log('failing: ' + failed.join(' ')); process.exit(1); }
