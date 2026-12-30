import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const css = readFileSync('style.css', 'utf8');

const checks = [
  ['viewport mobile', /<meta[^>]+name=["']viewport["'][^>]+>/i.test(html)],
  ['commandes tactiles', /id=["']mobileControls["']/.test(html)],
  ['zone de regard tactile', /id=["']touchLook["']/.test(html)],
  ['boutons de déplacement', /data-key=["']Key[WASD]["']/.test(html)],
  ['règles CSS mobile', /@media\\s*\\(\\s*max-width\\s*:\\s*850px\\s*\\)/i.test(css)],
  ['commandes tactiles visibles sur mobile', /#mobileControls\\s*\\{[^}]*display\\s*:\\s*flex/i.test(css)],
  ['zone de jeu adaptée au tactile', /canvas\\s*\\{[^}]*touch-action\\s*:\\s*none/i.test(css)]
];

const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
if (failed.length) throw new Error('Bot mobile : contrôles absents ou incomplets : ' + failed.join(', '));
console.log('Bot mobile : structure tactile et règles responsive présentes.');
