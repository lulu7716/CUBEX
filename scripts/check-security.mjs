import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const sourceFiles = ['index.html'];
function collectRuntimeFiles(directory) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) collectRuntimeFiles(path);
    else if (['.js', '.mjs', '.html'].includes(extname(path))) sourceFiles.push(path);
  }
}
collectRuntimeFiles('src');

const sources = sourceFiles.map(path => ({ path, content: readFileSync(path, 'utf8') }));
const allSource = sources.map(file => file.content).join('\\n');

const forbidden = [
  ['eval()', /\\beval\\s*\\(/],
  ['new Function()', /\\bnew\\s+Function\\s*\\(/],
  ['document.write()', /document\\.write\\s*\\(/],
  ['écriture HTML directe via innerHTML', /\\.innerHTML\\s*=/],
  ['écriture DOM via outerHTML', /\\.outerHTML\\s*=/],
  ['insertion HTML non fiable', /\\.insertAdjacentHTML\\s*\\(/],
  ['URL javascript:', /javascript\\s*:/i]
];

const failed = forbidden
  .filter(([, pattern]) => pattern.test(allSource))
  .map(([name]) => name);

for (const file of sources.filter(item => item.path.endsWith('.html'))) {
  if (/\\son[a-z]+\\s*=/i.test(file.content)) {
    failed.push(file.path + ' : gestionnaire JavaScript inline');
  }
  if (/<script\\b(?![^>]*\\bsrc=)[^>]*>/i.test(file.content)) {
    failed.push(file.path + ' : script inline non autorisé');
  }
}

const jsFiles = sources.filter(file => file.path.endsWith('.js') || file.path.endsWith('.mjs'));
const imports = jsFiles.flatMap(file =>
  [...file.content.matchAll(/from\\s+['"]([^'"]+)['"]/g)].map(match => ({ path: file.path, url: match[1] }))
);
const allowed = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
if (imports.length === 0 || imports.some(item => item.url !== allowed)) {
  failed.push('dépendance externe absente ou non approuvée : ' +
    imports.filter(item => item.url !== allowed).map(item => item.path + ' → ' + item.url).join(', '));
}

if (failed.length) {
  console.error('Bot sécurité : éléments à corriger ou examiner : ' + failed.join(' ; '));
  throw new Error('Contrôle sécurité statique échoué.');
}

console.log('Bot sécurité : sources analysées : ' + sourceFiles.join(', '));
console.log('Bot sécurité : aucun motif dangereux connu détecté ; dépendance Three.js épinglée.');
