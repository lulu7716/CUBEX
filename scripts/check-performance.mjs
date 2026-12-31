import { readFileSync } from 'node:fs';

const js = readFileSync('src/main.js', 'utf8');

const checks = [
  ['limitation du pixel ratio', /setPixelRatio\([^)]*Math\.min\(devicePixelRatio,\s*2\)/.test(js)],
  ['limitation du temps de frame', /Math\.min\(clock\.getDelta\(\),\s*\.04\)/.test(js)],
  ['boucle de rendu animée', /requestAnimationFrame\(animate\)/.test(js)],
  ['préférence GPU', /powerPreference\s*:\s*(?:['"]high-performance['"]|testMode\s*\?\s*['"]low-power['"]\s*:\s*['"]high-performance['"])/.test(js)],
  ['ombres avec résolution maîtrisée', /shadow\.mapSize\.set\(2048,\s*2048\)/.test(js)]
];

const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
if (failed.length) throw new Error('Bot performances : protections manquantes : ' + failed.join(', '));
console.log('Bot performances : limites de rendu et de temps de frame présentes.');
