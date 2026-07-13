/* Utilitários de UI compartilhados (carregado antes dos módulos de tela). */
(function (g) {
  'use strict';
  g.DND = g.DND || {};
  g.DND.telas = g.DND.telas || {}; // registro de telas: módulos preenchem, shell consome

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Tooltip de ajuda contextual (§19): rotulo com "?" acessível.
  function tip(texto) {
    return `<span class="tip"><button type="button" class="tip-gatilho" aria-label="Ajuda">?</button><span class="tip-corpo" role="tooltip">${esc(texto)}</span></span>`;
  }

  function campo(rotulo, inputHtml, ajuda, tooltip) {
    return `<label class="campo"><span class="rotulo">${esc(rotulo)}${tooltip ? tip(tooltip) : ''}</span>${inputHtml}${ajuda ? `<span class="ajuda-inline">${esc(ajuda)}</span>` : ''}</label>`;
  }

  function estadoVazio(icone, titulo, texto, ctaHtml) {
    return `<div class="estado-vazio"><div class="icone" aria-hidden="true">${icone}</div><h3>${esc(titulo)}</h3><p>${esc(texto)}</p>${ctaHtml || ''}</div>`;
  }

  function estadoErro(msg, retryHtml) {
    return `<div class="estado-erro" role="alert">${esc(msg)} ${retryHtml || ''}</div>`;
  }

  // Nome bilíngue: "Esqueleto (Skeleton)" (§8).
  function nomeBi(obj) {
    if (!obj) return '';
    if (obj.nomeOriginal && obj.nomeOriginal !== obj.nome) return `${obj.nome} (${obj.nomeOriginal})`;
    return obj.nome || '';
  }

  function debounce(fn, ms) {
    let t;
    return function () {
      const args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(self, args), ms);
    };
  }

  // Download de arquivo (Blob + <a download>) — idiom único usado por export JSON/MD/SVG.
  function baixarArquivo(nome, conteudo, mime) {
    const blob = new Blob([conteudo], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 800);
  }

  // Cabeçalho de tela padrão (flex-wrap): título + ações que nunca se sobrepõem no mobile.
  function cabecalhoTela(opts) {
    opts = opts || {};
    const ico = opts.icone ? opts.icone + ' ' : '';
    const badge = opts.badge != null && opts.badge !== '' ? ` <span class="badge">${esc(String(opts.badge))}</span>` : '';
    const acoes = opts.acoesHtml ? `<div class="tela-cab-acoes">${opts.acoesHtml}</div>` : '';
    return `<div class="tela-cab"><h1 class="tela-cab-titulo">${ico}${esc(opts.titulo || '')}${badge}</h1>${acoes}</div>`;
  }

  g.DND.ui = { esc, tip, campo, estadoVazio, estadoErro, nomeBi, debounce, baixarArquivo, cabecalhoTela };
})(typeof window !== 'undefined' ? window : globalThis);
