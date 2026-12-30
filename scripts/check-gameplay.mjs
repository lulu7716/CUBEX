import { readFileSync } from 'node:fs';

const js = readFileSync('src/main.js', 'utf8');
const html = readFileSync('index.html', 'utf8');

const checks = [
  ['système de tir', /function fire\(/.test(js)],
  ['gestion des projectiles', /function updateProjectiles\(/.test(js)],
  ['construction des blocs et rampes', /function buildPiece\(type\)/.test(js)],
  ['collisions du joueur', /function playerBlockedAt\(x,z\)/.test(js)],
  ['collecte des cubes', /const pickups=\[\]/.test(js)],
  ['cibles mobiles', /const targets=\[\]/.test(js)],
  ['redémarrage de partie', /function reset\(/.test(js)],
  ['boutons tactiles de tir et construction', /id="fireTouch"/.test(html) && /id="blockTouch"/.test(html) && /id="rampTouch"/.test(html)]
];

const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
if (failed.length) throw new Error('Bot gameplay : éléments absents : ' + failed.join(', '));
console.log('Bot gameplay : les principaux systèmes de jeu sont présents (contrôle statique uniquement).');
