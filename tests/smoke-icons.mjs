// Verifica o helper de ícones (SVG monolinha): toda chamada icon('X') no código resolve
// a uma chave conhecida; icon() traz o glifo SVG; classe()/raca() trazem monograma.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = vm.createContext({ console, Math, JSON, Date, Array, Object, String, Number, parseInt, parseFloat, RegExp });
vm.runInContext('var window=undefined;', ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/core/uiutil.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/core/icons.js'), 'utf8'), ctx);
const I = vm.runInContext('globalThis.DND.icons', ctx);

let fails = 0;
const t = (n, c, d) => { if (c) console.log('PASS', n); else { console.log('FAIL', n, d == null ? '' : String(d)); fails++; } };

const chaves = new Set(Object.keys(I.UI));
t('registro UI não-vazio', chaves.size >= 40, chaves.size);
t("mapa ICONES_SVG não-vazio", I.ICONES_SVG && Object.keys(I.ICONES_SVG).length >= 40, I.ICONES_SVG && Object.keys(I.ICONES_SVG).length);
t("icon('sword') traz glifo SVG monolinha", /<svg[^>]*class="ico ico-svg"[^>]*viewBox="0 0 24 24"/.test(I.icon('sword')) && I.icon('sword').indexOf('<line') >= 0);
t("icon('close',{label}) é acessível", /role="img"/.test(I.icon('close', { label: 'Fechar' })) && /aria-label="Fechar"/.test(I.icon('close', { label: 'Fechar' })));
t("icon() de chave sem SVG cai no emoji <span>", /<span class="ico"/.test(I.icon('__inexistente__')));
t('classe() traz monograma', /ico-mono/.test(I.classe('mago')) && />M</.test(I.classe('mago')));
t('sem sistema de sprite (SHEETS ausente)', I.SHEETS === undefined);

// varre src/ e valida que todo icon('X') literal resolve
const alvos = [];
(function varre(dir) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (e.isDirectory()) varre(dir + '/' + e.name);
    else if (e.name.endsWith('.js')) alvos.push(dir + '/' + e.name);
  }
})('src');
const desconhecidos = [];
for (const f of alvos) {
  if (f.endsWith('core/icons.js')) continue;
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const re = /\bicon\(\s*['"]([a-zA-Z0-9_-]+)['"]/g;
  let m;
  while ((m = re.exec(src))) if (!chaves.has(m[1])) desconhecidos.push(`${f}: icon('${m[1]}')`);
}
t("toda chamada icon('literal') resolve", desconhecidos.length === 0, desconhecidos.slice(0, 8).join(' · '));

console.log(fails ? `\n${fails} FALHAS` : '\nSMOKE ICONS OK');
process.exit(fails ? 1 : 0);
