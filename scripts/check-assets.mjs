import { existsSync, readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const refs = [...html.matchAll(/(?:src|href)=[\"']([^\"']+)[\"']/gi)].map(m => m[1]);
const local = refs.filter(ref => !/^(?:https?:|data:|#|\/\/)/i.test(ref));
const missing = local.filter(ref => !existsSync(ref.split(/[?#]/)[0]));
if (missing.length) throw new Error('Bot ressources : fichiers locaux introuvables : ' + missing.join(', '));
console.log('Bot ressources : toutes les références locales du HTML existent.');
