import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0').filter(Boolean);
const patterns = [
  ['clé privée PEM', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['clé AWS', /\bAKIA[0-9A-Z]{16}\b/],
  ['jeton GitHub', /\bgh[pousr]_[A-Za-z0-9]{30,}\b/],
  ['jeton Slack', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
  ['clé API Google', /\bAIza[0-9A-Za-z_-]{35}\b/]
];
const failures = [];
for (const file of files) {
  if (/(^|\/)\.env(?:\.|$)/.test(file) && !file.endsWith('.env.example')) {
    failures.push(file + ' : fichier de configuration secret suivi par Git');
    continue;
  }
  let content;
  try {
    const buffer = readFileSync(file);
    if (buffer.includes(0)) continue;
    content = buffer.toString('utf8');
  } catch {
    continue;
  }
  for (const [label, pattern] of patterns) {
    if (pattern.test(content)) failures.push(file + ' : motif ressemblant à ' + label);
  }
}
if (failures.length) {
  console.error(failures.join('\n'));
  throw new Error('Bot secrets : éléments potentiellement sensibles détectés.');
}
console.log('Bot secrets : ' + files.length + ' fichiers suivis examinés ; aucun motif connu détecté.');
