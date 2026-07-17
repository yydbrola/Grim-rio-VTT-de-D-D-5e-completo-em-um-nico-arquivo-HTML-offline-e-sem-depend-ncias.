/* Medalhão de iniciais (substitui o antigo avatar/sprite).
   - iniciais(nome, px)      → SVG com 1–2 letras num círculo colorido por nome.
   - tokenMonstro(nome, px)  → alias de iniciais (mantém call sites do compêndio/sessão).
   Determinístico: mesma string ⇒ mesmo medalhão. Dependência única: g.DND.prng. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // Paleta fantasy escura (8 cores) — escolhida pelo seed do nome.
  const PALETA = ['#4a1e2e', '#1e402f', '#1f2c47', '#4a3414', '#37204a', '#571f1f', '#16494f', '#3c3a16'];

  function escXml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  // clareia um hex por fator (0–1) — usado para borda/realce.
  function clarear(hex, f) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex));
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const r = Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * f);
    const gc = Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * f);
    const b = Math.round((n & 255) + (255 - (n & 255)) * f);
    return '#' + ((1 << 24) + (r << 16) + (gc << 8) + b).toString(16).slice(1);
  }

  function letrasDe(nome) {
    const partes = String(nome == null ? '' : nome).split(/[\s\-_]+/).filter(Boolean);
    let ini = partes.length >= 2 ? partes[0].charAt(0) + partes[1].charAt(0) : (partes[0] || '?').charAt(0);
    return ini.toUpperCase();
  }

  // Cache do SVG (determinístico por nome/tamanho/sprite): listas grandes chamam
  // iniciais() uma vez por card a cada render — memoizar evita recriar rng + string.
  const _cacheIniciais = new Map();
  function iniciais(nome, tamanhoPx, opts) {
    const nomeStr = String(nome == null ? '' : nome).trim() || '?';
    const size = Math.max(8, Math.round(tamanhoPx || 64));
    const chave = nomeStr + '|' + size + '|' + ((opts && opts.spriteId) || '');
    if (_cacheIniciais.has(chave)) return _cacheIniciais.get(chave);
    const svg = _construirIniciais(nomeStr, size, opts);
    if (_cacheIniciais.size > 500) _cacheIniciais.clear(); // teto simples anti-crescimento
    _cacheIniciais.set(chave, svg);
    return svg;
  }
  function _construirIniciais(nomeStr, size, opts) {
    // Sprite tratado, se houver (opts.spriteId no registro DND_DATA.sprites); senão, medalhão procedural (fallback).
    const spriteId = opts && opts.spriteId;
    const uri = spriteId && g.DND_DATA && g.DND_DATA.spriteURI ? g.DND_DATA.spriteURI(spriteId) : null;
    if (uri) {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 96 96" role="img" aria-label="${escXml(nomeStr)}">` +
        `<image href="${uri}" x="0" y="0" width="96" height="96" style="image-rendering:pixelated" preserveAspectRatio="xMidYMid meet"/></svg>`;
    }
    const rng = g.DND.prng.createRng(nomeStr);
    const base = rng.pick(PALETA);
    const aro = clarear(base, 0.5);
    const ini = escXml(letrasDe(nomeStr));
    const fs = ini.length > 1 ? 40 : 52;
    const dy = ini.length > 1 ? 15 : 18;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${escXml(nomeStr)}">` +
      `<circle cx="50" cy="50" r="47" fill="${base}" stroke="${aro}" stroke-width="2.5"/>` +
      `<text x="50" y="${50 + dy}" text-anchor="middle" font-family="Cinzel, Georgia, 'Times New Roman', serif" font-size="${fs}" font-weight="bold" fill="#efe4c8">${ini}</text>` +
      `</svg>`;
  }

  g.DND.avatar = { iniciais, tokenMonstro: iniciais, letrasDe };
})(typeof window !== 'undefined' ? window : globalThis);
