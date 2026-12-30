import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8'
};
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

const failures = [];
let browser;
try {
  await new Promise((resolveListen, reject) => {
    server.once('error', reject);
    server.listen(4173, '127.0.0.1', resolveListen);
  });

  browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--disable-dev-shm-usage']
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', error => failures.push(error.message));

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('#landing').waitFor({ state: 'visible' });
  await page.locator('canvas').waitFor({ state: 'attached', timeout: 20000 });
  console.log('OK — chargement du salon 3D');

  await page.locator('#playOpen').click();
  await page.locator('#modePanel').waitFor({ state: 'visible' });
  await page.locator('#soloStart').click();
  await page.locator('#intro').waitFor({ state: 'visible' });
  await page.locator('#backToLobby').click();
  await page.locator('#landing').waitFor({ state: 'visible' });
  console.log('OK — salon, choix solo, préparation et retour');

  await page.locator('#playOpen').click();
  await page.locator('#multiStart').click();
  const notice = await page.locator('#multiNotice').innerText();
  if (!notice.includes('encore à connecter')) {
    throw new Error('Le statut réel du multijoueur ne s’affiche pas correctement.');
  }
  await page.locator('#modeBack').click();
  console.log('OK — statut du multijoueur');

  await page.locator('#shopOpen').click();
  await page.locator('#shopPanel').waitFor({ state: 'visible' });
  await page.locator('#shopBack').click();
  await page.locator('#skinsOpen').click();
  await page.locator('[data-lobby-skin="1"]').click();
  await page.locator('#skinsBack').click();
  await page.locator('#wheelOpen').click();
  await page.locator('#wheelPanel').waitFor({ state: 'visible' });
  await page.locator('#spinWheel').click();
  await page.locator('#wheelBack').click();
  console.log('OK — boutique, sélection des skins et roue quotidienne');

  await page.locator('#playOpen').click();
  await page.locator('#soloStart').click();
  await page.locator('#start').click();

  const buildCount = page.locator('#buildCount');
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(300);
  if (!(await buildCount.innerText()).startsWith('4 blocs')) {
    throw new Error('La construction du premier bloc ne décrémente pas le stock.');
  }
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(300);
  if (!(await buildCount.innerText()).startsWith('4 blocs')) {
    throw new Error('Le système autorise un bloc superposé au premier.');
  }
  await page.locator('#pause').click({ force: true });
  await page.locator('#quit').click();
  await page.locator('#playOpen').click();
  await page.locator('#soloStart').click();
  await page.locator('#start').click();
  if (!(await buildCount.innerText()).startsWith('5 blocs')) {
    throw new Error('Le lancement d’une nouvelle partie ne restaure pas le stock.');
  }
  console.log('OK — construction, refus du chevauchement et réinitialisation');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#mobileControls').waitFor({ state: 'visible' });
  await page.locator('#touchLook').waitFor({ state: 'visible' });
  await page.locator('#jump').click({ force: true });
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(250);
  await page.keyboard.up('KeyW');
  console.log('OK — commandes tactiles et clavier sur écran mobile');

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('#pause').click({ force: true });
  await page.locator('#pauseOverlay').waitFor({ state: 'visible' });
  await page.locator('#resume').click();
  await page.locator('#pauseOverlay').waitFor({ state: 'hidden' });
  await page.locator('#pause').click({ force: true });
  await page.locator('#quit').click();
  await page.locator('#landing').waitFor({ state: 'visible' });
  console.log('OK — démarrage, pause, reprise et retour au salon');

  if (failures.length) throw new Error('Erreurs JavaScript navigateur : ' + failures.join(' | '));
  console.log('Bot navigateur : tous les parcours testés ont réussi.');
} catch (error) {
  console.error('Bot navigateur : ' + error.message);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
