import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { syncEnv } from './sync-env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// 1. Copy directories needed at runtime
// Same as vite.config.js: the built pages in dist/pages already point at the hashed
// assets, so copying the source pages over them would undo that. The css/ and js/ folders
// are still copied because the pages load some of those files at runtime by path.
const dirs = ['js', 'css', 'data', 'assets'];
for (const dir of dirs) {
  const src = path.resolve(rootDir, dir);
  const dest = path.resolve(distDir, dir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
    console.log(`[copy-dist] Copied ${dir}/ -> dist/${dir}/`);
  }
}

// 2. Copy root files needed at runtime
const files = [
  'B2B-TEST-MENU.xlsx',
  'CRL-TEST-MENU.xlsx',
  'lct-menu.xlsx',
  'robots.txt',
  'vercel.json'
];
for (const file of files) {
  const src = path.resolve(rootDir, file);
  const dest = path.resolve(distDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`[copy-dist] Copied ${file} -> dist/${file}`);
  }
}

// 3. Create normalized Excel filename copy for safe web-server URL routing
const b2bSrc = path.resolve(rootDir, 'B2B-TEST-MENU.xlsx');
if (fs.existsSync(b2bSrc)) {
  fs.copyFileSync(b2bSrc, path.resolve(distDir, 'b2b-test-menu.xlsx'));
  console.log('[copy-dist] Copied normalized b2b-test-menu.xlsx -> dist/b2b-test-menu.xlsx');
}

const excelSrc = path.resolve(rootDir, 'CRL-TEST-MENU.xlsx');
if (fs.existsSync(excelSrc)) {
  fs.copyFileSync(excelSrc, path.resolve(distDir, 'crl-test-menu.xlsx'));
  console.log('[copy-dist] Copied normalized crl-test-menu.xlsx -> dist/crl-test-menu.xlsx');
}

// 4. Remove any stray html files Vite might have emitted into dist/assets
const assetsDir = path.resolve(distDir, 'assets');
if (fs.existsSync(assetsDir)) {
  for (const file of fs.readdirSync(assetsDir)) {
    if (file.endsWith('.html')) {
      fs.unlinkSync(path.resolve(assetsDir, file));
      console.log(`[copy-dist] Cleaned stray HTML asset dist/assets/${file}`);
    }
  }
}

// 5. Stamp the scripts and stylesheets the pages load by path
//
// Vite hashes what it bundles, so /assets/... can be cached forever and a deploy is picked up
// at once. The plain <script src="js/..."> tags are not bundled - they are classic scripts that
// set up a global AVM object in a fixed order - so they keep a name that never changes. Served
// with a four hour max-age behind a CDN, that means a deploy reaches index.html immediately and
// the scripts whenever the cache happens to expire. It has already happened: a release went out
// where data.js was current and panels-table.js was two hours old, so profiles showed a test
// count of 28 with nothing listed under it.
//
// Appending the build id gives each release its own URL for those files without touching the
// load order or turning them into modules.
const buildId = Date.now().toString(36);
const stampable = /(\s(?:src|href)=")((?:\.\.\/)*(?:js|css)\/[^"?#]+)(?:\?v=[^"#]*)?(")/g;

function stampHtml(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.resolve(dir, entry.name);
    if (entry.isDirectory()) {
      stampHtml(full);
    } else if (entry.name.endsWith('.html')) {
      const before = fs.readFileSync(full, 'utf8');
      const after = before.replace(stampable, `$1$2?v=${buildId}$3`);
      if (after !== before) fs.writeFileSync(full, after);
    }
  }
}

stampHtml(distDir);
console.log(`[copy-dist] Stamped js/ and css/ references with build id ${buildId}`);

syncEnv();

console.log('[copy-dist] Complete. dist folder is ready for production deployment.');

