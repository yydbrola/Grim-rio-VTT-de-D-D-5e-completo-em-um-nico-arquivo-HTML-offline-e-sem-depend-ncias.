// tools/gerar-icones-js.mjs — lê imagens/_icones/*.png (tratados) e gera data/icones.js
// (mapa chave->dataURI). A chave = nome do arquivo sem extensão e DEVE bater com uma chave
// do mapa UI em src/core/icons.js (ex.: sword.png -> 'sword'). Dev-only.
// Fluxo completo:
//   1) gere os PNGs no Gemini (prompts em imagens/manifesto-icones.md), fundo magenta #FF00FF
//   2) node tools/normalizar-sprites.mjs imagens/icones --out imagens/_icones --size 24
//   3) node tools/gerar-icones-js.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'imagens', '_icones');
if (!fs.existsSync(SRC)) { console.error('Falta imagens/_icones — rode normalizar-sprites.mjs --size 24 antes.'); process.exit(2); }

const mapa = {};
for (const e of fs.readdirSync(SRC)) {
  if (!/\.png$/i.test(e) || /\.preview\.png$/i.test(e)) continue;
  const chave = e.replace(/\.png$/i, '');
  mapa[chave] = 'data:image/png;base64,' + fs.readFileSync(path.join(SRC, e)).toString('base64');
}
const chaves = Object.keys(mapa).sort();
const out = `/* data/icones.js — GERADO por tools/gerar-icones-js.mjs. NÃO editar à mão.
   Mapa chave->dataURI dos ícones pixel-art (Gemini). ${chaves.length} ícones: ${chaves.join(', ')} */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  var _icones = ${JSON.stringify(mapa)};
  g.DND_DATA.iconeURI = function (chave) { return chave && _icones[chave] ? _icones[chave] : null; };
  g.DND_DATA.iconesIds = function () { return Object.keys(_icones); };
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(path.join(ROOT, 'data', 'icones.js'), out, 'utf8');
console.log(`data/icones.js: ${chaves.length} ícones | ${(JSON.stringify(mapa).length / 1024).toFixed(1)} KB inline`);
