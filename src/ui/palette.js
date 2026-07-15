/* Command palette (§6): pular para telas, rolar dados (/r 2d6+3),
   buscar monstro/magia/NPC, criar entidades. */
(function (g) {
  'use strict';
  if (typeof document === 'undefined') return;
  const { esc, nomeBi } = g.DND.ui;

  let aberto = false;
  let selecionado = 0;
  let itensAtuais = [];

  function fontes(App) {
    const itens = [];
    const c = App.state.campanha;
    const mestre = App.state.papel === 'mestre';
    // Telas
    const telas = [
      ['ficha', 'Minha ficha', 'tela', null],
      ['criar', 'Criar personagem', 'tela', null],
      ['compendio', 'Compêndio de monstros', 'tela', null],
      ['ajuda', 'Manuais e ajuda', 'tela', null],
      ['diagnostico', 'Painel de Diagnóstico', 'tela', null],
    ];
    if (mestre) {
      telas.push(['visao-geral', 'Visão geral da campanha', 'tela', null], ['npcs', 'NPCs', 'tela', null],
        ['mapas', 'Mapas', 'tela', null], ['missoes', 'Missões', 'tela', null],
        ['sessao', 'Modo Sessão / Encontro', 'tela', null], ['diario', 'Diário da campanha', 'tela', null],
        ['timeline', 'Timeline / Save points', 'tela', null], ['ferramentas', 'Ferramentas do Mestre', 'tela', null]);
    }
    for (const [id, rotulo] of telas) {
      if (g.DND.telas[id]) itens.push({ rotulo, tipo: 'ir para', acao: () => App.navegar(id) });
    }
    // Ações
    itens.push({ rotulo: 'Rolar dados…', tipo: 'ação', acao: () => App.dialogoRolar() });
    itens.push({ rotulo: 'Salvar / Carregar', tipo: 'ação', chave: 'exportar importar salvar carregar json', acao: () => App.abrirSaveHub() });
    itens.push({ rotulo: 'Alternar tema claro/escuro', tipo: 'ação', acao: () => App.alternarTema() });
    if (mestre && g.DND.telas.npcs) itens.push({ rotulo: 'Criar NPC', tipo: 'criar', acao: () => App.navegar('npcs', { criar: true }) });
    if (mestre && g.DND.telas.mapas) itens.push({ rotulo: 'Criar mapa', tipo: 'criar', acao: () => App.navegar('mapas', { criar: true }) });
    if (mestre && g.DND.telas.missoes) itens.push({ rotulo: 'Criar missão', tipo: 'criar', acao: () => App.navegar('missoes', { criar: true }) });
    // Entidades buscáveis
    const D = g.DND_DATA || {};
    for (const m of D.monstros || []) {
      itens.push({ rotulo: nomeBi(m), tipo: 'monstro', chave: m.nome + ' ' + m.nomeOriginal, acao: () => App.navegar('compendio', { monstro: m.id }) });
    }
    for (const mg of D.magias || []) {
      itens.push({ rotulo: nomeBi(mg), tipo: 'magia', chave: mg.nome + ' ' + mg.nomeOriginal, acao: () => App.navegar('compendio', { sub: 'magias', magia: mg.id }) });
    }
    if (c) {
      for (const n of c.npcs || []) if (mestre) itens.push({ rotulo: n.nome, tipo: 'NPC', acao: () => App.abrirEntidade('npc', n.id) });
      for (const p of c.personagens || []) itens.push({ rotulo: p.identidade.nome || '(sem nome)', tipo: 'personagem', acao: () => { App.state.pcAtualId = p.id; App.navegar('ficha'); } });
      if (mestre) {
        for (const ms of c.missoes || []) itens.push({ rotulo: ms.titulo || '(missão)', tipo: 'missão', chave: ms.titulo, acao: () => App.abrirEntidade('missao', ms.id) });
        for (const lc of c.locais || []) itens.push({ rotulo: lc.nome || '(local)', tipo: 'local', chave: lc.nome, acao: () => App.abrirEntidade('local', lc.id) });
        for (const fc of c.faccoes || []) itens.push({ rotulo: fc.nome || '(facção)', tipo: 'facção', chave: fc.nome, acao: () => App.abrirEntidade('faccao', fc.id) });
      }
    }
    return itens;
  }

  function buscar(query, itens) {
    if (!query) return itens.slice(0, 12);
    if (/^\/r(\s|$)/.test(query)) { // só '/r' exato ou '/r <expr>' — '/rogue' continua sendo busca
      const expr = query.slice(2).trim();
      return [{ rotulo: `🎲 Rolar ${expr || '…'}`, tipo: 'dado', acao: () => { if (expr) g.App.rolarDado(expr); } }];
    }
    if (typeof g.Fuse === 'function') {
      const fuse = new g.Fuse(itens, { keys: ['rotulo', 'chave'], threshold: 0.38, ignoreLocation: true });
      return fuse.search(query).map((r) => r.item).slice(0, 12);
    }
    const q = query.toLowerCase();
    return itens.filter((i) => (i.rotulo + ' ' + (i.chave || '')).toLowerCase().includes(q)).slice(0, 12);
  }

  function renderLista(lista) {
    const ul = document.getElementById('palette-lista');
    if (!ul) return;
    itensAtuais = lista;
    if (!lista.length) {
      ul.innerHTML = '<div class="palette-vazio">Nada encontrado. Tente "/r 2d6+3" para rolar dados.</div>';
      return;
    }
    ul.innerHTML = lista.map((i, ix) =>
      `<div class="palette-item" role="option" aria-selected="${ix === selecionado}" data-ix="${ix}">
        <span>${esc(i.rotulo)}</span><span class="espaco" style="flex:1"></span><span class="tipo">${esc(i.tipo)}</span>
      </div>`).join('');
    ul.querySelectorAll('.palette-item').forEach((el) => {
      el.addEventListener('click', () => executar(parseInt(el.dataset.ix, 10)));
    });
  }

  function executar(ix) {
    const item = itensAtuais[ix];
    g.App.fecharPalette();
    if (item) item.acao();
  }

  g.App = g.App || {};
  // Definidos após o shell carregar (palette carrega antes de shell.js no build?
  // não — palette vem antes; então anexamos no DND e o shell chama).
  g.DND.palette = {
    abrir(App) {
      if (aberto) return;
      aberto = true;
      selecionado = 0;
      const todos = fontes(App);
      const ov = document.createElement('div');
      ov.className = 'palette-overlay';
      ov.id = 'palette-overlay';
      ov.innerHTML = `
        <div class="palette" role="combobox" aria-expanded="true" aria-label="Busca global">
          <input type="search" id="palette-input" placeholder="Buscar tela, monstro, magia… ou /r 2d6+3" aria-label="Buscar" autocomplete="off">
          <div class="palette-lista" id="palette-lista" role="listbox"></div>
        </div>`;
      ov.addEventListener('click', (e) => { if (e.target === ov) g.App.fecharPalette(); });
      document.body.appendChild(ov);
      const inp = document.getElementById('palette-input');
      renderLista(buscar('', todos));
      inp.focus();
      inp.addEventListener('input', () => { selecionado = 0; renderLista(buscar(inp.value.trim(), todos)); });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); selecionado = Math.min(selecionado + 1, itensAtuais.length - 1); renderLista(itensAtuais); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); selecionado = Math.max(selecionado - 1, 0); renderLista(itensAtuais); }
        else if (e.key === 'Enter') { e.preventDefault(); executar(selecionado); }
        else if (e.key === 'Escape') { g.App.fecharPalette(); }
      });
    },
    fechar() {
      aberto = false;
      const ov = document.getElementById('palette-overlay');
      if (ov) ov.remove();
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
