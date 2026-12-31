import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const file = resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + sep)) throw new Error('Invalid path');
    const target = file === root ? resolve(root, 'index.html') : file;
    const data = await readFile(target);
    res.writeHead(200, { 'content-type': mime[extname(target)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});

let browser;
try {
  await new Promise(resolveListen => server.listen(4173, '127.0.0.1', resolveListen));
  browser = await chromium.launch({ headless: true, args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto('http://127.0.0.1:4173/?test=1', { waitUntil: 'domcontentloaded' });
  await page.locator('#shopOpen').waitFor();
  await page.waitForFunction(() => Boolean(window.__CUBEX_TEST__));
  await page.waitForTimeout(1200);

  const initialPseudo = (await page.locator('#chatPseudo').textContent()).trim();
  if (!initialPseudo || initialPseudo === 'JOUEUR') throw new Error('Un pseudo aléatoire doit être attribué automatiquement, sans inscription');
  const expectVisible = async (selector, label) => {
    if (!(await page.locator(selector).isVisible())) throw new Error(label + ' ne s’ouvre pas');
  };
  const openAndClose = async (open, panel, close, label) => {
    await page.locator(open).click();
    await expectVisible(panel, label);
    await page.locator(close).click();
    if (await page.locator(panel).isVisible()) throw new Error(label + ' ne se ferme pas');
  };

  if (!(await page.locator('#playOpen').isDisabled())) throw new Error('Le bouton JOUER doit rester désactivé');

  // Déplacement continu au clavier, guidé par les coordonnées réelles (sans téléportation).
  await page.bringToFront();
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(() => {
      const p = window.__CUBEX_TEST__.getPlayerPosition();
      return p.z <= -12.2 && p.z >= -15.5;
    }, null, { timeout: 25000 });
  } catch {
    const position = await page.evaluate(() => window.__CUBEX_TEST__.getPlayerPosition());
    const controls = await page.evaluate(() => window.__CUBEX_TEST__.getControlDiagnostics());
    throw new Error('Le déplacement vers le nord ne progresse pas comme prévu : ' + JSON.stringify({position,controls}));
  } finally {
    await page.keyboard.up('w');
  }
  await page.keyboard.down('a');
  try {
    await page.waitForFunction(() => {
      const p = window.__CUBEX_TEST__.getPlayerPosition();
      return p.x <= -17.5 && p.x >= -20.8;
    }, null, { timeout: 25000 });
  } finally {
    await page.keyboard.up('a');
  }
  const approach = await page.evaluate(() => window.__CUBEX_TEST__.getPlayerPosition());
  if (Math.hypot(approach.x + 19.25, approach.z + 13.9) >= 2.8) {
    throw new Error('Le déplacement clavier n’atteint pas le buisson secret : ' + JSON.stringify(approach));
  }
  try {
    await page.waitForFunction(() => window.__CUBEX_TEST__.getSecretDiagnostics().promptVisible, null, { timeout: 3000 });
  } catch {
    throw new Error('Invite du passage absente : ' + JSON.stringify(await page.evaluate(() => window.__CUBEX_TEST__.getSecretDiagnostics())));
  }
  await page.keyboard.press('e');
  if (!(await page.locator('#secretNotice').textContent()).includes('porte secrète s’ouvre')) {
    throw new Error('La porte secrète ne s’ouvre pas à proximité');
  }
  await page.keyboard.down('a');
  try {
    await page.waitForFunction(() => window.__CUBEX_TEST__.getSecretDiagnostics().plushDistance < 2.8, null, { timeout: 25000 });
  } catch {
    throw new Error('Le passage ne permet pas de rejoindre la peluche : ' + JSON.stringify(await page.evaluate(() => window.__CUBEX_TEST__.getSecretDiagnostics())));
  } finally {
    await page.keyboard.up('a');
  }
  try {
    await page.waitForFunction(() => window.__CUBEX_TEST__.getSecretDiagnostics().promptVisible, null, { timeout: 3000 });
  } catch {
    throw new Error('Invite de la peluche absente : ' + JSON.stringify(await page.evaluate(() => window.__CUBEX_TEST__.getSecretDiagnostics())));
  }
  await page.keyboard.press('e');
  if (!(await page.locator('#secretNotice').textContent()).includes('GARDIEN DE LA PELUCHE')) {
    throw new Error('La peluche ne débloque pas le skin secret');
  }
  if (!(await page.locator('#secretNotice').textContent()).includes('3 000 étoiles')) {
    throw new Error('Le secret doit révéler le skin rare à 3 000 étoiles');
  }
  await page.evaluate(() => localStorage.setItem('cubex-stars-v1', '3100'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__CUBEX_TEST__));
  await page.locator('#shopOpen').click();
  await expectVisible('#shopPanel', 'Boutique');
  if (!(await page.locator('[data-skin-buy="9"]').count())) throw new Error('Le skin secret révélé est absent de la boutique');
  await page.locator('[data-skin-buy="9"]').click();
  let skinState = await page.evaluate(() => window.__CUBEX_TEST__.getSkinDiagnostics());
  if (!skinState.owned.includes(9) || skinState.coins !== 100) throw new Error('Le skin secret doit coûter 3 000 étoiles : ' + JSON.stringify(skinState));
  await page.locator('[data-skin-buy="1"]').click();
  skinState = await page.evaluate(() => window.__CUBEX_TEST__.getSkinDiagnostics());
  if (!skinState.owned.includes(1) || skinState.coins !== 0) throw new Error('L’achat du skin NÉON doit débiter 100 étoiles : ' + JSON.stringify(skinState));
  await page.locator('#shopBack').click();
  await page.locator('#skinsOpen').click();
  await expectVisible('#skinsPanel', 'Skins');
  await page.locator('[data-lobby-skin="1"]').click();
  skinState = await page.evaluate(() => window.__CUBEX_TEST__.getSkinDiagnostics());
  if (skinState.equipped !== 1) throw new Error('Le skin acheté doit pouvoir être équipé');
  await page.locator('#skinsBack').click();
  await openAndClose('#wheelOpen', '#wheelPanel', '#wheelBack', 'Bonus quotidien');
  await page.locator('#wheelOpen').click();
  await page.locator('#spinWheel').click();
  const bonusState = await page.evaluate(() => window.__CUBEX_TEST__.getSkinDiagnostics());
  if (bonusState.coins !== 50) throw new Error('Le bonus quotidien doit toujours donner 50 étoiles : ' + JSON.stringify(bonusState));
  if (!(await page.locator('#spinWheel').isDisabled())) throw new Error('Le bonus quotidien peut être récupéré deux fois');
  await page.locator('#wheelBack').click();
  await openAndClose('#streakOpen', '#streakPanel', '#streakBack', 'Série quotidienne');

  await page.locator('#streakOpen').click();
  await page.locator('#claimStreak').click();
  if (!(await page.locator('#claimStreak').isDisabled())) throw new Error('La récompense quotidienne reste récupérable après validation');
  await page.reload({ waitUntil: 'domcontentloaded' });
  try {
    await page.waitForFunction(expected => (document.querySelector('#chatPseudo')?.textContent || '').trim() === expected, initialPseudo, { timeout: 20000 });
  } catch {
    throw new Error('Le pseudo ne revient pas après rechargement. Erreurs navigateur : ' + pageErrors.join(' | '));
  }
  if ((await page.locator('#chatPseudo').textContent()).trim() !== initialPseudo) throw new Error('Le pseudo automatique doit être conservé sans compte');
  skinState = await page.evaluate(() => window.__CUBEX_TEST__.getSkinDiagnostics());
  if (!skinState.owned.includes(9) || !skinState.owned.includes(1) || skinState.equipped !== 1) throw new Error('Les skins achetés et équipés doivent être conservés après rechargement : ' + JSON.stringify(skinState));
  if (skinState.coins !== 75) throw new Error('Le solde doit conserver le bonus quotidien et la série : ' + JSON.stringify(skinState));
  await page.locator('#streakOpen').click();
  if (!(await page.locator('#claimStreak').isDisabled())) throw new Error('La récompense quotidienne peut être récupérée deux fois le même jour');
  await page.locator('#streakBack').click();

  // Une boisson achetée est réellement attachée à la main et déclenche le geste de service.
  await page.locator('#barOpen').click();
  await page.locator('[data-drink="SODA NÉON"]').click();
  if (!(await page.locator('#barStatus').textContent()).includes('servi')) throw new Error('La commande du bar ne confirme pas le service');
  await page.waitForFunction(() => {
    const d = window.__CUBEX_TEST__.getDrinkDiagnostics();
    return d.active && d.visible && d.armRotation > 0.5;
  }, null, { timeout: 3000 });
  await page.waitForTimeout(2800);
  if (await page.evaluate(() => window.__CUBEX_TEST__.getDrinkDiagnostics().visible)) {
    throw new Error('Le personnage garde le gobelet après la fin de l’animation');
  }

  const landmarks = await page.evaluate(() => window.__CUBEX_TEST__.getLobbyLandmarks());
  if (landmarks.stairs !== 9 || !landmarks.boutique || !landmarks.toys) throw new Error('La cabane, la boutique ou le magasin de jouets manque dans le salon : ' + JSON.stringify(landmarks));
  await page.waitForTimeout(1000);
  const wheelAfter = await page.evaluate(() => window.__CUBEX_TEST__.getLobbyLandmarks().wheelRotation);
  if (wheelAfter === landmarks.wheelRotation) throw new Error('La Grande Ronde ne tourne pas');
  await page.keyboard.down('d');
  try {
    await page.waitForFunction(() => window.__CUBEX_TEST__.getPlayerPosition().x > 14.8 && window.__CUBEX_TEST__.getPlayerPosition().x < 18.2, null, { timeout: 10000 });
  } finally { await page.keyboard.up('d'); }
  await page.keyboard.down('s');
  try {
    await page.waitForFunction(() => window.__CUBEX_TEST__.getPlayerPosition().z > 28.5 && window.__CUBEX_TEST__.getPlayerPosition().z < 30.2, null, { timeout: 10000 });
  } finally { await page.keyboard.up('s'); }
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(() => window.__CUBEX_TEST__.getPlayerPosition().y >= 4.45, null, { timeout: 10000 });
  } catch {
    const stairPosition = await page.evaluate(() => window.__CUBEX_TEST__.getPlayerPosition());
    throw new Error('Le personnage ne peut pas monter les marches de la cabane : ' + JSON.stringify(stairPosition));
  } finally { await page.keyboard.up('w'); }
  await page.keyboard.down('s');
  try {
    await page.waitForFunction(() => {
      const p = window.__CUBEX_TEST__.getPlayerPosition();
      const place = window.__CUBEX_TEST__.getLobbyLandmarks();
      return p.z > place.treehouseZ + 1.4 && p.y > 4.0;
    }, null, { timeout: 5000 });
  } catch {
    const deckPosition = await page.evaluate(() => window.__CUBEX_TEST__.getPlayerPosition());
    throw new Error('Le personnage ne peut pas circuler sur la plateforme de la cabane : ' + JSON.stringify(deckPosition));
  } finally { await page.keyboard.up('s'); }

  // Vérifie aussi les commandes du salon sur une vraie taille d'écran mobile.
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  mobile.on('pageerror', error => pageErrors.push(error.message));
  await mobile.goto('http://127.0.0.1:4173/?test=1', { waitUntil: 'domcontentloaded' });
  await mobile.waitForFunction(() => Boolean(window.__CUBEX_TEST__));
  await mobile.waitForTimeout(900);
  const lobbyControls = mobile.locator('#lobbyTouchControls');
  if (!(await lobbyControls.isVisible())) throw new Error('Les commandes tactiles du salon ne sont pas visibles sur mobile');
  const start = await mobile.evaluate(() => window.__CUBEX_TEST__.getPlayerPosition());
  const forwardButton = lobbyControls.locator('[data-lobby-key="KeyW"]');
  const forwardBox = await forwardButton.boundingBox();
  await mobile.mouse.move(forwardBox.x + forwardBox.width / 2, forwardBox.y + forwardBox.height / 2);
  await mobile.mouse.down();
  await mobile.waitForTimeout(1800);
  await mobile.mouse.up();
  const afterMove = await mobile.evaluate(() => window.__CUBEX_TEST__.getPlayerPosition());
  if (afterMove.z >= start.z - 1) throw new Error('La flèche tactile ne fait pas avancer le personnage : ' + JSON.stringify({start,afterMove}));
  const jumpButton = lobbyControls.locator('#lobbyJump');
  const jumpBox = await jumpButton.boundingBox();
  await mobile.mouse.move(jumpBox.x + jumpBox.width / 2, jumpBox.y + jumpBox.height / 2);
  await mobile.mouse.down();
  try {
    await mobile.waitForFunction(() => window.__CUBEX_TEST__.getPlayerPosition().y > 0.25, null, { timeout: 2500 });
  } catch {
    const afterJump = await mobile.evaluate(() => window.__CUBEX_TEST__.getPlayerPosition());
    throw new Error('Le bouton tactile SAUT ne fait pas décoller le personnage : ' + JSON.stringify(afterJump));
  } finally {
    await mobile.mouse.up();
  }
  await mobile.close();

  if (pageErrors.length) throw new Error('Erreur JavaScript navigateur : ' + pageErrors.join(' | '));
  console.log('Bot navigateur : menus, fermeture, bouton JOUER et récompense quotidienne validés.');
} finally {
  if (browser) await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
