/* data/icones.js — mapa chave->dataURI dos ícones pixel-art (Gemini).
 * GERADO por tools/gerar-icones-js.mjs quando houver arte tratada em
 * imagens/_icones/. Enquanto vazio, iconeURI() devolve null e o icon()
 * cai no emoji (contrato de fallback). NÃO editar à mão. */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  var _icones = {}; // chave (ex.: 'sword') -> 'data:image/png;base64,...'
  g.DND_DATA.iconeURI = function (chave) { return chave && _icones[chave] ? _icones[chave] : null; };
  g.DND_DATA.iconesIds = function () { return Object.keys(_icones); };
})(typeof window !== 'undefined' ? window : globalThis);
