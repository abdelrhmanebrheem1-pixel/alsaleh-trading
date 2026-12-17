import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const checks = [];
const pass = (name, ok, detail = '') => {
  checks.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(name);
};

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  return e.isDirectory() ? walk(p) : [p];
});
const sourceFiles = [...walk(path.join(root, 'src')), ...walk(path.join(root, 'worker'))]
  .filter((p) => /\.(ts|tsx|js|jsx)$/.test(p));
let missing = [];
for (const file of sourceFiles) {
  const source = fs.readFileSync(file, 'utf8');
  const re = /(?:from\s*|import\s*)["'](\.[^"']+)["']/g;
  for (const match of source.matchAll(re)) {
    const target = path.resolve(path.dirname(file), match[1]);
    const candidates = [target, ...['.ts', '.tsx', '.js', '.jsx', '.json'].map((ext) => target + ext), ...['index.ts', 'index.tsx', 'index.js'].map((f) => path.join(target, f))];
    if (!candidates.some((p) => fs.existsSync(p))) missing.push(`${path.relative(root, file)} -> ${match[1]}`);
  }
}
pass('All local source imports resolve', missing.length === 0, missing.join('; '));

let pkg;
try { pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')); } catch { pkg = null; }
pass('package.json parses', !!pkg);
pass('Required scripts exist', !!pkg?.scripts?.build && !!pkg?.scripts?.typecheck && !!pkg?.scripts?.['test:api']);

let manifest;
try { manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/manifest.webmanifest'), 'utf8')); } catch { manifest = null; }
pass('PWA manifest parses', !!manifest && Array.isArray(manifest.icons) && !!manifest.start_url);
pass('PWA service worker exists', fs.existsSync(path.join(root, 'public/sw.js')));
pass('D1 migrations exist', fs.existsSync(path.join(root, 'migrations/0001_init.sql')) && fs.existsSync(path.join(root, 'migrations/0002_defaults.sql')));

const wrangler = fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8');
pass('Cloudflare D1 binding is configured', /"binding"\s*:\s*"DB"/.test(wrangler));
const hasPlaceholder = wrangler.includes('REPLACE_WITH_YOUR_D1_DATABASE_ID');
console.log(`${hasPlaceholder ? 'BLOCK' : 'PASS'} Production D1 database_id ${hasPlaceholder ? 'still needs your real Cloudflare D1 ID' : 'is populated'}`);

console.log(`\nPreflight: ${checks.filter((x) => x.ok).length}/${checks.length} checks passed.`);
if (hasPlaceholder) console.log('Deployment is intentionally blocked until database_id is replaced.');
if (failures.length) process.exitCode = 1;
