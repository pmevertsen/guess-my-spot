// Snelle controle vóór publiceren: klopt de code van index.html, en zijn alle stadsbestanden er?
import {readFileSync, readdirSync, existsSync, writeFileSync, mkdtempSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const fout = [], lees = f => JSON.parse(readFileSync(f, 'utf8'));

for (const f of readdirSync('.').filter(f => f.endsWith('.json'))) {
  try { lees(f); } catch (e) { fout.push(`${f}: geen geldige JSON (${e.message})`); }
}

const html = readFileSync('index.html', 'utf8'), map = mkdtempSync(join(tmpdir(), 'gms-'));
let n = 0;
for (const [, kop, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
  if (/\bsrc=/.test(kop) || !code.trim() || /type="(?!module|text\/javascript)/.test(kop)) continue;
  const f = join(map, `script${++n}.${/type="module"/.test(kop) ? 'mjs' : 'cjs'}`);
  writeFileSync(f, code);
  try { execFileSync('node', ['--check', f], {stdio: 'pipe'}); } catch (e) { fout.push(`index.html, script ${n}: ${String(e.stderr).split('\n').slice(1, 5).join(' ')}`); }
}
for (const f of readdirSync('.').filter(f => f.endsWith('.js'))) {
  const g = join(map, `${f.slice(0, -3)}.mjs`);
  writeFileSync(g, readFileSync(f, 'utf8'));
  try { execFileSync('node', ['--check', g], {stdio: 'pipe'}); } catch (e) { fout.push(`${f}: ${String(e.stderr).split('\n').slice(1, 5).join(' ')}`); }
}
if (!n) fout.push('index.html: geen script gevonden');

if (!fout.length) for (const c of lees('steden.json')) {
  if (c.pakket) { if (!existsSync(c.pakket)) fout.push(`${c.naam}: ${c.pakket} ontbreekt`); continue; }
  (c.stops || []).forEach((s, i) => {
    if (!existsSync(`${c.id}${i + 1}.json`)) fout.push(`${c.naam}: ${c.id}${i + 1}.json ontbreekt`);
    if (s.foto && !/^https?:/.test(s.foto) && !existsSync(s.foto)) fout.push(`${c.naam}: ${s.foto} ontbreekt`);
    if (s.keuzes && !s.keuzes.includes(s.antwoord)) fout.push(`${c.naam}: "${s.antwoord}" staat niet tussen de keuzes`);
  });
}
if (fout.length) { console.error(fout.join('\n')); process.exit(1); }
console.log(`Alles klopt (${n} scripts gecontroleerd).`);
