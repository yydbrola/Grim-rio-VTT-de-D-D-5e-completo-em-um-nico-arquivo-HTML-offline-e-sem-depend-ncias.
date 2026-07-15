// tools/gerar-sprites-js.mjs — lê imagens/_normalizado/**/*.png e gera data/sprites.js
// (mapa spriteId -> dataURI, comprimido com LZString, descomprimido sob demanda). Dev-only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'imagens', '_normalizado');
if (!fs.existsSync(SRC)) { console.error('Falta imagens/_normalizado — rode normalizar-sprites.mjs antes.'); process.exit(2); }

// Compêndio usa apenas medalhões de iniciais p/ monstros — os sprites mon-* saíram do bundle
// (economia ~190 KB). `--com-monstros` reinclui, se um dia forem reativados.
const INCLUIR_MON = process.argv.includes('--com-monstros');

const mapa = {};
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.png$/i.test(e.name) && !/\.preview\.png$/i.test(e.name)) {
      const id = e.name.replace(/\.png$/i, '');
      if (!INCLUIR_MON && id.indexOf('mon-') === 0) continue; // pula sprites de monstro
      mapa[id] = 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
    }
  }
})(SRC);

const ids = Object.keys(mapa).sort();
const json = JSON.stringify(mapa); // base64 de PNG já é alta-entropia → comprimir não ajuda; mapa inline puro

const out = `/* data/sprites.js — GERADO por tools/gerar-sprites-js.mjs. NÃO editar à mão.
   Mapa spriteId -> dataURI (PNG 96x96 tratado). ${ids.length} sprites: ${ids.join(', ')}
   (Base64 de PNG não comprime; ao escalar p/ o bestiário cheio, mover p/ irmão via SPLITTABLE.) */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  var _mapa = ${json};
  g.DND_DATA.spriteURI = function (id) { return id ? (_mapa[id] || null) : null; };
  // Retrato de PC: combo exato pc-<classe>-<raca>; senão qualquer retrato da classe; senão null.
  g.DND_DATA.spriteRetratoPC = function (classeId, racaId) {
    if (classeId && racaId && _mapa['pc-' + classeId + '-' + racaId]) return 'pc-' + classeId + '-' + racaId;
    if (classeId) { var pre = 'pc-' + classeId + '-'; for (var k in _mapa) if (k.indexOf(pre) === 0) return k; }
    return null;
  };
  g.DND_DATA.spritesIds = function () { return Object.keys(_mapa); };
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(path.join(ROOT, 'data', 'sprites.js'), out, 'utf8');
console.log(`data/sprites.js: ${ids.length} sprites | ${(json.length / 1024).toFixed(1)} KB inline`);
