import { execFileSync } from 'node:child_process';
import { statSync, readFileSync } from 'node:fs';

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0').filter(Boolean);
const failures = [];
for (const file of files) {
  if (/(^|\/)(?:Library|Temp|Obj|Logs|UserSettings)(\/|$)/i.test(file)) {
    failures.push(file + ' : dossier Unity généré ne devant pas être versionné');
  }
  if (/\.map$/i.test(file)) failures.push(file + ' : source map publiée dans le dépôt');
  try {
    if (statSync(file).size > 8 * 1024 * 1024) {
      failures.push(file + ' : fichier supérieur à 8 Mio');
    }
  } catch {
    failures.push(file + ' : fichier suivi introuvable');
  }
}
const ignore = readFileSync('.gitignore', 'utf8');
if (!/^\.env\s*$/m.test(ignore) || !/^\.env\.\*\s*$/m.test(ignore)) {
  failures.push('.gitignore : règles de protection des fichiers .env manquantes');
}
if (failures.length) {
  console.error(failures.join('\n'));
  throw new Error('Bot hygiène : vérifications du dépôt échouées.');
}
console.log('Bot hygiène : ' + files.length + ' fichiers suivis ; dépôt sans artefact interdit détecté.');
