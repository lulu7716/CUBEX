import { readFileSync } from 'node:fs';

const js = readFileSync('src/main.js', 'utf8');
const html = readFileSync('index.html', 'utf8');

const checks = [
 ['visiteurs de démonstration animés dans le salon', /const lobbyVisitors=\[\]/.test(js) && /lobbyVisitors\.forEach\(v=>/.test(js) && /VISITEURS DE DÉMO/.test(html)],
 ['salon 3D explorable au démarrage', /const lobbyGroup=new THREE.Group\(\)/.test(js) && /const fountain=new THREE.Group\(\)/.test(js) && /function lobbyTree\(/.test(js)],
 ['personnage déplacé entre salon et arène', /lobbyGroup.add\(player\)/.test(js) && /arenaGroup.add\(player\)/.test(js)],
 ['déplacement et saut dans le salon', /if\(lobbyMode\)\{[\s\S]*player\.position\.x=clamp\(player\.position\.x\+dir\.x\*dt\*8/.test(js) && /velocityY=7\.2/.test(js)],
 ['bonus quotidien fixe et garanti', /const dailyBonusKey='cubex-daily-bonus-day'/.test(js) && /starCount\+=50/.test(js) && /spinButton.addEventListener\('click'/.test(js)],
 ['messages du chat ajoutés sans HTML dynamique', /line\.append\(author,document\.createTextNode\(' '\+value\)\)/.test(js)],
 ['placement des rampes avec rectangles orientés', /function rectsOverlap\(a,b,padding=\.12\)[\s\S]*const axes=\[[\s\S]*function rampFootprint\(ramp\)[\s\S]*angle:ramp\.group\.rotation\.y/.test(js) && /canPlacePiece\(pos\.x,pos\.z,halfX,halfZ,type==='ramp'\?yaw:0\)/.test(js)],
 ['collision précise des coins des obstacles mobiles', /const closestX=clamp\(player\.position\.x,hx-half,hx\+half\)/.test(js) && /distanceSq>=PLAYER_RADIUS\*PLAYER_RADIUS/.test(js) && /const nearest=Math\.min\(toLeft,toRight,toBack,toFront\)/.test(js)],
 ['rails des rampes bloquants', /for\(const ramp of ramps\)/.test(js) && /Math\.abs\(Math\.abs\(lx\)-1\.55\)<\.08\+PLAYER_RADIUS/.test(js)],
 ['déplacement diagonal avec glissement sur obstacle', /if\(!playerBlockedAt\(nextX,nextZ\)\)/.test(js) && /if\(Math\.abs\(dir\.x\)>=Math\.abs\(dir\.z\)\)\{tryX\(\);tryZ\(\);\}else\{tryZ\(\);tryX\(\);\}/.test(js)],
 ['atterrissage uniquement en descente', /velocityY<=0&&player\.position\.y<=top\+\.38/.test(js) && /velocityY<=0&&Math\.abs\(player\.position\.x\)<=3\.5/.test(js) && /velocityY<=0&&Math\.abs\(player\.position\.x\)<=4\.5/.test(js) && /velocityY<=0&&o\.userData\.solid/.test(js)],
 ['libération des ressources des projectiles', /function removeProjectile\(projectile\)[\s\S]*projectile\.mesh\.geometry\.dispose\(\)/.test(js) && /if\(hit\)\{removeProjectile\(p\)/.test(js)],
 ['libération des ressources des grenades', /function removeGrenade\(grenade\)[\s\S]*grenade\.mesh\.material\.dispose\(\)/.test(js) && /removeGrenade\(g\);grenadeProjectiles\.splice/.test(js)],
 ['nettoyage des objets construits au redémarrage', /built\.forEach\(o=>\{o\.parent\?\.remove\(o\);disposeObject3D\(o\)/.test(js)],
 ['effets visuels distincts des grenades', /g\.type===1\?\[\.68,1\]:\[1\]/.test(js) && /g\.type===2/.test(js) && /effect\.geometry\.dispose\(\);effect\.material\.dispose\(\)/.test(js)],
 ['blaster CHARGE plus puissant et visuellement distinct', /\{cooldown:760,speed:23,damage:3\}/.test(js) && /SphereGeometry\(weapon===2\?\.22:weapon===1\?\.18:\.12/.test(js)],
 ['couleur du skin restaurée après un choc', /setTimeout\(\(\)=>body\.material\.color\.setHex\(skinPalettes\[selectedSkin\]\.shirt\),220\)/.test(js)],
  ['système de tir', /function fire\(/.test(js)],
  ['gestion des projectiles', /function updateProjectiles\(/.test(js)],
  ['projectiles gelés hors partie active', /if\(started&&!ended&&!paused\)\{[\s\S]*updateProjectiles\(dt\);[\s\S]*updateGrenades\(dt\);\s*\}\s*const behind=/.test(js)],
  ['construction des blocs et rampes', /function buildPiece\(type\)/.test(js)],
  ['collisions du joueur', /function playerBlockedAt\(x,z\)/.test(js)],
  ['obstacles mobiles inclus dans les collisions', /\.\.\.hazards\.map\(h=>\(\{x:h\.mesh\.position\.x,z:h\.mesh\.position\.z,halfX:1\.05,halfZ:1\.05,topY:1\.0\}\)\)/.test(js)],
  ['collision des hazards limitée au joueur au sol', /if\(player\.position\.y>=1\.1\)return;/.test(js) && /distanceSq>=PLAYER_RADIUS\*PLAYER_RADIUS/.test(js)],
  ['repoussement hors des obstacles mobiles', /push=\(PLAYER_RADIUS-distance\)\/distance/.test(js) && /player\.position\.x\+=dx\*push;player\.position\.z\+=dz\*push;/.test(js) && /player\.position\.x=hx\+half\+PLAYER_RADIUS/.test(js)],
  ['collecte des cubes', /const pickups=\[\]/.test(js)],
  ['cibles mobiles', /const targets=\[\]/.test(js)],
  ['redémarrage de partie', /function reset\(/.test(js)],
  ['équipement conservé au redémarrage', /function beginGame\(\)[\s\S]*setWeapon\(selectedWeapon\)[\s\S]*addEventListener\('click',beginGame\)[\s\S]*addEventListener\('click',beginGame\)/.test(js)],
  ['sélection et application des skins', /function applySkin\(index\)/.test(js) && /skin\.color\.setHex/.test(js) && /shirt\.color\.setHex/.test(js) && /playerRing\.material\.color\.setHex/.test(js) && /data-pick-skin/.test(js) && /data-pick-skin="2"/.test(html)],
  ['réinitialisation du délai de tir', /lastShot=0/.test(js)],
  ['réinitialisation des états du joueur', /invuln=0;isMoving=false;walkClock=0/.test(js)],
  ['clavier inactif hors partie', /if\(!started\|\|paused\|\|ended\)\{keys\.clear\(\);return;\}/.test(js)],
  ['nettoyage des touches en pause', /function setPause\(v\)[\s\S]*keys\.clear\(\);touchKeys\.clear\(\)/.test(js)],
  ['capture des commandes tactiles', /setPointerCapture\?\.\(e\.pointerId\)/.test(js)],
  ['collision réelle des projectiles', /distanceToSegment\(target\.group\.position,previous,p\.mesh\.position\)/.test(js)],
  ['projectiles sans rebond', !/p\.weapon===2&&p\.bounces>0/.test(js) && !/bounces:weapon===2/.test(js)],
  ['boutons tactiles de tir et construction', /id="fireTouch"/.test(html) && /id="blockTouch"/.test(html) && /id="rampTouch"/.test(html)]
];

const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
if (failed.length) throw new Error('Bot gameplay : éléments absents : ' + failed.join(', '));
console.log('Bot gameplay : les principaux systèmes de jeu sont présents (contrôle statique uniquement).');
