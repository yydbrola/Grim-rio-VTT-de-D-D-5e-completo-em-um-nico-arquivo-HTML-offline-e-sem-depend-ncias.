// tools/compress-monsters.mjs — comprime o bestiário estendido (306 fichas) com LZString.
// Lê o data/srd.monsters.extra.js atual (array legível), extrai o array, e reescreve o
// arquivo como um único base64 (LZString.compressToBase64) descomprimido no load.
// Contrato inalterado: DND_DATA.monstros continua o mesmo array combinado (28 + 306 = 334).
// Reexecutar é idempotente: também aceita um extra.js JÁ comprimido como entrada.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXTRA = path.join(ROOT, 'data', 'srd.monsters.extra.js');

// contexto isolado com LZString (vendor) — g = globalThis do contexto
const ctx = vm.createContext({ console, Math, JSON, Date, Array, Object, String, Number, parseInt, parseFloat });
vm.runInContext(fs.readFileSync(path.join(ROOT, 'vendor', 'lz-string.min.js'), 'utf8'), ctx, { filename: 'lz-string.min.js' });
vm.runInContext(fs.readFileSync(EXTRA, 'utf8'), ctx, { filename: 'srd.monsters.extra.js' });

const arr = vm.runInContext('(globalThis.DND_DATA && globalThis.DND_DATA.monstros) || []', ctx);
if (!Array.isArray(arr) || arr.length < 300) {
  console.error(`[compress] ABORTADO: extraí ${Array.isArray(arr) ? arr.length : 'nada'} monstros (esperado ≥300).`);
  process.exit(1);
}
const b64 = vm.runInContext('LZString.compressToBase64', ctx)(JSON.stringify(arr));

// round-trip de segurança antes de gravar
const back = JSON.parse(vm.runInContext('LZString.decompressFromBase64', ctx)(b64));
if (back.length !== arr.length || JSON.stringify(back) !== JSON.stringify(arr)) {
  console.error('[compress] ABORTADO: round-trip divergiu.');
  process.exit(1);
}

const out = `/* Bestiário SRD estendido (pipeline) — ${arr.length} fichas COMPRIMIDAS (LZString.compressToBase64).
 * Descompressão ADIADA (após o 1º paint, via requestIdleCallback) e concatenada em
 * DND_DATA.monstros (28 artesanais ficam legíveis em srd.monsters.js). NÃO editar à mão:
 * regenere com tools/compress-monsters.mjs. O alfabeto base64 não contém '<', seguro inline. */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  g.DND_DATA.monstros = g.DND_DATA.monstros || [];
  var _b64 = '${b64}';
  var _carregado = false, _assinantes = [];
  function _descomprimir() {
    if (_carregado) return;
    var lista = [];
    try { lista = JSON.parse(g.LZString.decompressFromBase64(_b64)); }
    catch (e) { lista = []; if (typeof console !== 'undefined') console.error('Falha ao descomprimir bestiário estendido:', e && e.message); }
    for (var i = 0; i < lista.length; i++) g.DND_DATA.monstros.push(lista[i]); // mesmo array (refs intactas)
    _carregado = true;
    for (var j = 0; j < _assinantes.length; j++) { try { _assinantes[j](); } catch (e2) { /* callback tolerante */ } }
    _assinantes = [];
  }
  g.DND_DATA.monstrosProntos = function () { return _carregado; };
  g.DND_DATA.carregarMonstrosAgora = _descomprimir;
  g.DND_DATA.onMonstrosProntos = function (cb) { if (_carregado) cb(); else _assinantes.push(cb); };
  if (typeof window !== 'undefined') {
    (window.requestIdleCallback || function (fn) { return setTimeout(fn, 0); })(_descomprimir); // após o paint
  } else {
    _descomprimir(); // sem janela (testes/harness node): carrega já
  }
})(typeof window !== 'undefined' ? window : globalThis);
`;

const antes = fs.statSync(EXTRA).size;
fs.writeFileSync(EXTRA, out, 'utf8');
const depois = fs.statSync(EXTRA).size;
console.log(`[compress] ${arr.length} monstros · ${(antes / 1024).toFixed(0)} KB → ${(depois / 1024).toFixed(0)} KB (base64 ${(b64.length / 1024).toFixed(0)} KB)`);
