import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const buttons = [...html.matchAll(/<button\\b([^>]*)>([\\s\\S]*?)<\\/button>/gi)];
const unnamed = buttons.filter(([, attrs, body]) =>
  !/aria-label\\s*=\\s*[\"'][^\"']+[\"']/i.test(attrs) &&
  !body.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
);
const imagesWithoutAlt = [...html.matchAll(/<img\\b([^>]*)>/gi)]
  .filter(([, attrs]) => !/\\balt\\s*=/i.test(attrs));
if (unnamed.length || imagesWithoutAlt.length) {
  throw new Error('Bot accessibilité : ' + unnamed.length + ' bouton(s) sans nom et ' + imagesWithoutAlt.length + ' image(s) sans attribut alt.');
}
if (!/<main\\b/i.test(html) || !/<title>[^<]+<\\/title>/i.test(html)) {
  throw new Error('Bot accessibilité : structure principale ou titre de page absent.');
}
console.log('Bot accessibilité : contrôles de base réussis (ce contrôle ne remplace pas un audit humain).');
