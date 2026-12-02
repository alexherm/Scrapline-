/* Builds src/ into dist/scrapline-3d.html: one self contained file, no network
   calls, nothing to install. Plain node, no dependencies.

   The order of src/game/*.js matters. It is one shared scope, not modules, so
   files run top to bottom by filename. Renaming a file renumbers where it runs.   */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src  = join(here, 'src');
const dist = join(here, 'dist');
const read = p => readFileSync(join(src, p), 'utf8');

const shell = JSON.parse(read('shell.json'));

// every game file, in filename order
const names = readdirSync(join(src, 'game')).filter(f => f.endsWith('.js')).sort();
const game  = names.map(n => read(join('game', n))).join('\n');

const html =
  shell.head_a +
  '<script>' + read('sw-register.js') + '</script>' +
  shell.head_b +
  '<style>'  + read('styles.css')     + '</style>'  +
  shell.head_c +
  '<script>' + read('fatal.js')       + '</script>' +
  shell.mid +
  '<script>' + read('vendor/three.r128.js') + '</script>' +
  shell.mid2 +
  '<script>' + game + '</script>' +
  shell.tail;

mkdirSync(dist, { recursive: true });
writeFileSync(join(dist, 'scrapline-3d.html'), html);
for (const f of ['manifest.webmanifest','sw.js','icon-180.png','icon-192.png',
                 'icon-512.png','LICENSES.txt']) {
  try { copyFileSync(join(src, f), join(dist, f)); } catch {}
}

// docs/ is what GitHub Pages serves, so the published game stays in step with
// the source on every build. Unlike dist/, this one IS committed.
const docs = join(here, 'docs');
mkdirSync(docs, { recursive: true });
writeFileSync(join(docs, 'index.html'), html);
writeFileSync(join(docs, '.nojekyll'), '');
for (const f of ['manifest.webmanifest','sw.js','icon-180.png','icon-192.png',
                 'icon-512.png','LICENSES.txt']) {
  try { copyFileSync(join(src, f), join(docs, f)); } catch {}
}

const kb = (html.length/1024).toFixed(0);
console.log(`built dist/scrapline-3d.html  ${kb} KB  from ${names.length} game files`);
console.log('copied to docs/index.html (the GitHub Pages copy, commit it to publish)');

// If the file it was split from is sitting next to us, prove the build is exact.
try {
  const was = readFileSync(join(here, 'reference.html'), 'utf8');
  console.log(was === html
    ? 'matches reference.html byte for byte'
    : `DIFFERS from reference.html (${was.length} vs ${html.length} bytes)`);
} catch {}
