import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const ids = [...html.matchAll(/\\bid=[\"']([\\w-]+)[\"']/g)].map(m => m[1]);
const duplicates = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
const required = ['game', 'intro', 'start', 'pause', 'end', 'touchLook', 'mobileControls'];
const missing = required.filter(id => !ids.includes(id));
if (duplicates.length || missing.length) {
  throw new Error('Bot HTML : identifiants dupliqués [' + duplicates.join(', ') + '] ; manquants [' + missing.join(', ') + '].');
}
if ((html.match(/<section\\b/gi) || []).length !== (html.match(/<\\/section>/gi) || []).length) {
  throw new Error('Bot HTML : balises section déséquilibrées.');
}
console.log('Bot HTML : identifiants et structure vérifiés.');
