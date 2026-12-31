import { readFileSync, existsSync } from 'node:fs';

const requiredFiles = ['index.html', 'style.css', 'src/main.js'];
for (const file of requiredFiles) {
  if (!existsSync(file)) throw new Error('Fichier manquant : ' + file);
}
const html = readFileSync('index.html', 'utf8');
const js = readFileSync('src/main.js', 'utf8');
const css = readFileSync('style.css', 'utf8');

for (const [label, pattern] of [
  ['feuille de style', /href=["']\.\/style\.css["']/],
  ['module de jeu', /src=["']\.\/src\/main\.js["']/],
  ['zone de jeu', /id=["']game["']/]
]) {
  if (!pattern.test(html)) throw new Error('Élément HTML absent : ' + label);
}

const selectors = [...js.matchAll(/document\.querySelector\(['"]#([\w-]+)['"]\)/g)].map(m => m[1]);
const missing = [...new Set(selectors)].filter(id => !new RegExp(`id=["']${id}["']`).test(html));
if (missing.length) throw new Error('Identifiants HTML utilisés mais absents : ' + missing.join(', '));

const checks = [
  ['retour au salon depuis la préparation', html.includes('id="backToLobby"')],
  ['salon social affiché au démarrage', /id=["']landing["']/.test(html) && /id=["']playOpen["']/.test(html)],
  ['choix des modes avec tailles d’équipes', /id=["']soloStart["']/.test(html) && /id=["']multiStart["']/.test(html) && /3 équipes de 10/.test(html) && /30 joueurs par partie/.test(html)],
  ['trois blasters', /data-weapon="0"[\s\S]*data-weapon="1"[\s\S]*data-weapon="2"/.test(html)],
  ['construction de rampes', /function buildPiece\(type\)/.test(js)],
  ['collecte des cubes', /const pickups=\[\]/.test(js)],
  ['cibles mobiles', /const targets=\[\]/.test(js)],
  ['zone de regard tactile', /id=["']touchLook["']/.test(html)],
  ['mise en page mobile', /@media\(max-width:850px\)/.test(css)]
];
checks.push(
  ['bouton JOUER désactivé dans le salon', /id=["']playOpen["'][^>]*disabled/.test(html)],
  ['boutique accessible depuis le salon', /id=["']shopOpen["']/.test(html) && /#shopOpen['"]?\)?\.addEventListener/.test(js)],
  ['collection de dix skins achetables et équipables', /const skinPalettes=\[/.test(js) && (js.match(/\{name:'/g)||[]).length >= 10 && /const skinPrices=\[0,100,200,300,400,500,600,700,800,3000\]/.test(js) && /ownedSkinsKey/.test(js)],
  ['bonus quotidien garanti sans tirage aléatoire', /id=["']spinWheel["']/.test(html) && /dailyBonusKey/.test(js) && /starCount\+=50/.test(js) && /sans tirage aléatoire/.test(html)],
  ['série quotidienne et récupération', /id=["']claimStreak["']/.test(html) && /streakKey/.test(js)],
  ['chat local sans prétendre être connecté', /APERÇU LOCAL/.test(html) && /id=["']chatForm["']/.test(html) && /chatForm['"]?\)?\.addEventListener/.test(js)],
  ['passage secret et peluche présents', /secretPassage/.test(js) && /plush/.test(js) && /function interactSecret\(/.test(js)],
  ['déblocage du skin secret sauvegardé', /cubex-secret-plush-skin-v1/.test(js) && /secretSkinUnlocked/.test(js)]
);
const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
if (failed.length) throw new Error('Vérifications échouées : ' + failed.join(', '));
console.log('CUBEX : vérifications statiques réussies.');
