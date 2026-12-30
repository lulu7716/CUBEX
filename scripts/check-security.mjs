import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const js = readFileSync('src/main.js', 'utf8');

const forbidden = [
  ['eval()', /\beval\s*\(/],
  ['new Function()', /new\s+Function\s*\(/],
  ['document.write()', /document\.write\s*\(/],
  ['écriture HTML directe via innerHTML', /\.innerHTML\s*=/],
  ['écriture DOM via outerHTML', /\.outerHTML\s*=/],
  ['URL javascript:', /javascript\s*:/i]
];

const failed = forbidden.filter(([, pattern]) => pattern.test(js + '\n' + html)).map(([name]) => name);
if (failed.length) {
  console.error('Bot sécurité : éléments à examiner : ' + failed.join(', '));
  process.exitCode = 1;
}

if (/\son[a-z]+\s*=/i.test(html)) {
  console.error('Bot sécurité : gestionnaire JavaScript inline détecté dans le HTML.');
  process.exitCode = 1;
}

const imports = [...js.matchAll(/from\s+['"]([^'"]+)['"]/g)].map(match => match[1]);
const allowed = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
if (imports.some(url => url !== allowed) || imports.length === 0) {
  console.error('Bot sécurité : dépendance externe non approuvée ou absente : ' + imports.filter(url => url !== allowed).join(', '));
  process.exitCode = 1;
}

if (process.exitCode) throw new Error('Contrôle sécurité statique échoué.');
console.log('Bot sécurité : aucun motif dangereux connu détecté ; dépendance Three.js épinglée.');
