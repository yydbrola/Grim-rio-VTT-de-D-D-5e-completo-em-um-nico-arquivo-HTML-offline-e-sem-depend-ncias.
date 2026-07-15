/* Shell global (§6): topbar, abas por papel, first-run, commit/undo,
   toasts, modais, drawers, atalhos. Define window.App — contrato dos módulos. */
(function (g) {
  'use strict';
  if (typeof document === 'undefined') return; // ambiente node (testes de lógica pura)
  const { esc, estadoVazio } = g.DND.ui;
  const S = g.DND.state;

  const App = {
    state: {
      campanha: null,
      papel: 'jogador',      // 'jogador' | 'mestre'
      pcAtualId: null,
      tela: 'inicio',
      params: {},
      ultimoAutosave: null,
      exportadoLimpo: true,  // false = há mudanças não exportadas
      offlineSimulado: false, // flag do Diagnóstico (§21)
    },
    hist: g.DND.undo.createHistory(),
  };
  g.App = App;

  // ===== Navegação por papel, agrupada na trilha lateral (§6) =====
  const GRUPOS_JOGADOR = [
    { rotulo: 'Ficha', itens: [
      { id: 'ficha', sub: 'combate', rotulo: 'Combate', icone: icon('sword') },
      { id: 'ficha', sub: 'magias', rotulo: 'Magias', icone: icon('sparkle') },
      { id: 'ficha', sub: 'inventario', rotulo: 'Inventário', icone: icon('backpack') },
      { id: 'ficha', sub: 'historia', rotulo: 'História', icone: icon('scroll') },
    ] },
    { rotulo: 'Referência', itens: [
      { id: 'compendio', rotulo: 'Compêndio', icone: icon('book') },
    ] },
  ];
  const GRUPOS_MESTRE = [
    { rotulo: '', itens: [
      { id: 'visao-geral', rotulo: 'Visão Geral', icone: icon('castle') },
    ] },
    { rotulo: 'Narrativa', itens: [
      { id: 'roteiro', rotulo: 'Roteiro', icone: icon('web'), novo: true },
      { id: 'cronica', rotulo: 'Crônica', icone: icon('diary') },
    ] },
    { rotulo: 'Mundo', itens: [
      { id: 'npcs', rotulo: 'NPCs', icone: icon('mask') },
      { id: 'mundoHub', rotulo: 'Mundo', icone: icon('world') },
    ] },
    { rotulo: 'Mesa', itens: [
      { id: 'sessao', rotulo: 'Sessão', icone: icon('sword') },
      { id: 'compendio', rotulo: 'Compêndio', icone: icon('book') },
    ] },
  ];
  const achatarGrupos = (grupos) => grupos.reduce((acc, gr) => acc.concat(gr.itens), []);
  // Hook read-only p/ o diagnóstico assertar a navegação por papel SEM reconstruir a shell.
  App._navGrupos = (papel) => (papel === 'mestre' ? GRUPOS_MESTRE : GRUPOS_JOGADOR);

  // ===== Mutação com undo (§7) =====
  App.commit = function (rotulo, fn) {
    if (!App.state.campanha) return;
    const antes = S.deepClone(App.state.campanha);
    fn(App.state.campanha);
    App.hist.push(rotulo, antes);
    App.state.exportadoLimpo = false;
    App.autosaveAgora();
    App.renderConteudo(); // mutação na mesma tela → só o conteúdo (rail/topbar/scroll intactos)
  };
  App.undo = function () {
    const r = App.hist.undo(App.state.campanha);
    if (!r) { App.toast('Nada para desfazer.'); return; }
    App.state.campanha = r.estado;
    App.toast('Desfeito: ' + r.rotulo);
    App.autosaveAgora();
    App.renderConteudo();
  };
  App.redo = function () {
    const r = App.hist.redo(App.state.campanha);
    if (!r) { App.toast('Nada para refazer.'); return; }
    App.state.campanha = r.estado;
    App.toast('Refeito: ' + r.rotulo);
    App.autosaveAgora();
    App.renderConteudo();
  };

  App.autosaveAgora = function () {
    if (!App.state.campanha) return;
    const r = g.DND.storage.autosave(App.state.campanha);
    if (r.ok) { App.state.ultimoAutosave = r.quando; App._avisoAutosave = false; }
    else if (g.DND.storage.storageDisponivel() && !App._avisoAutosave) {
      // Quota estourada (ou erro de gravação): sem aviso o usuário perderia progresso em silêncio.
      App._avisoAutosave = true; // 1 aviso por sequência de falhas — volta a avisar se salvar OK no meio
      App.toast('⚠ Autosave falhou (armazenamento cheio?) — exporte a campanha em arquivo.', 'erro');
    }
    const txt = indicadorAutosave();
    document.querySelectorAll('.autosave-ind').forEach((el) => { el.textContent = txt; }); // topbar + faixa mobile
  };
  function indicadorAutosave() {
    if (!g.DND.storage.storageDisponivel()) return 'autosave indisponível — use Exportar';
    if (!App.state.ultimoAutosave) return '';
    const d = App.state.ultimoAutosave;
    return 'salvo às ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  // ===== Navegação =====
  App.navegar = function (tela, params) {
    params = params || {};
    // Redirects de navegação unificada (casca + sub-aba) — call-sites antigos não mudam.
    if (tela === 'timeline') { tela = 'cronica'; params = Object.assign({ sub: 'missoes' }, params); } // Linha do Tempo removida → cai em Missões
    else if (tela === 'missoes' || tela === 'diario') { params = Object.assign({ sub: tela }, params); tela = 'cronica'; }
    else if (tela === 'mundo' || tela === 'mapas') { params = Object.assign({ sub: tela }, params); tela = 'mundoHub'; }
    App.state.tela = tela;
    App.state.params = params;
    App._transicao = true; // anima a entrada da tela só na navegação (não em commits/undo)
    App.fecharDrawer();
    App.renderConteudo(); // troca de tela no mesmo papel → só o conteúdo (sem reconstruir a shell)
    const c = document.querySelector('.conteudo');
    if (c) c.scrollTop = 0;
    window.scrollTo(0, 0);
  };

  // Cascas de navegação unificada: renderizam uma tira de sub-abas e DELEGAM o render às
  // telas existentes (módulos, dados, binds e integrações intactos). Registradas aqui (domínio do shell).
  g.DND.telas.cronica = {
    titulo: 'Crônica',
    render(el, App) {
      const subs = [['missoes', 'Missões', icon('pin')], ['diario', 'Diário', icon('diary')]];
      const sub = subs.some((s) => s[0] === App.state.params.sub) ? App.state.params.sub : 'missoes';
      el.innerHTML = `<div class="sub-abas">${subs.map(([id, rot, ic]) => `<button class="btn btn-sm ${id === sub ? 'btn-primary' : ''}" onclick="App.navegar('cronica',{sub:'${id}'})">${ic} ${esc(rot)}</button>`).join('')}</div><div id="cronica-corpo"></div>`;
      const alvo = g.DND.telas[sub];
      if (alvo && alvo.render) alvo.render(el.querySelector('#cronica-corpo'), App);
    },
  };
  g.DND.telas.mundoHub = {
    titulo: 'Mundo',
    render(el, App) {
      const sub = App.state.params.sub === 'mapas' ? 'mapas' : 'mundo';
      const editorMapa = sub === 'mapas' && !!App.state.params.abrir; // no editor a tira some (devolve altura ao canvas)
      const subs = [['mundo', 'Criação de Mundo', icon('world')], ['mapas', 'Mapas', icon('compass')]];
      const tira = editorMapa ? '' : `<div class="sub-abas">${subs.map(([id, rot, ic]) => `<button class="btn btn-sm ${id === sub ? 'btn-primary' : ''}" onclick="App.navegar('mundoHub',{sub:'${id}'})">${ic} ${esc(rot)}</button>`).join('')}</div>`;
      el.innerHTML = tira + '<div id="mundohub-corpo"></div>';
      const alvo = g.DND.telas[sub];
      if (alvo && alvo.render) alvo.render(el.querySelector('#mundohub-corpo'), App);
    },
  };

  // Navegação universal por tipo de entidade (integração): qualquer refChip chama isto.
  App.abrirEntidade = function (refTipo, id) {
    // As telas-alvo são do mestre; para o jogador o clique é um no-op explicado (não navega a bloqueio).
    if (App.state.papel === 'jogador') { App.toast('Disponível na visão do mestre.'); return; }
    const d = g.DND.entidades && g.DND.entidades.def(refTipo);
    if (d && typeof d.abrir === 'function') d.abrir(App, id);
  };

  App.pcAtual = function () {
    const c = App.state.campanha;
    if (!c) return null;
    return c.personagens.find((p) => p.id === App.state.pcAtualId) || c.personagens[0] || null;
  };

  // ===== Feedback (§7) =====
  App.toast = function (msg, tipo) {
    let wrap = document.querySelector('.toasts');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toasts';
      wrap.setAttribute('role', 'status');
      document.body.appendChild(wrap);
    }
    const t = document.createElement('div');
    t.className = 'toast' + (tipo ? ' toast-' + tipo : '');
    t.innerHTML = msg; // chamadas internas; conteúdo dinâmico já escapado na origem
    wrap.appendChild(t);
    setTimeout(() => t.remove(), tipo === 'dado' ? 7000 : 4200);
  };

  App.modal = function (html, onMount) {
    App.fecharModal();
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.id = 'modal-overlay';
    ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
    ov.addEventListener('click', (e) => { if (e.target === ov) App.fecharModal(); });
    document.body.appendChild(ov);
    const foco = ov.querySelector('input, select, textarea, button');
    if (foco) foco.focus();
    if (onMount) onMount(ov.firstElementChild);
  };
  App.fecharModal = function () {
    const m = document.getElementById('modal-overlay');
    if (m) m.remove();
  };

  App.drawer = function (titulo, html, onMount) {
    App.fecharDrawer();
    const ov = document.createElement('div');
    ov.className = 'drawer-overlay';
    ov.id = 'drawer-overlay';
    ov.addEventListener('click', App.fecharDrawer);
    const d = document.createElement('aside');
    d.className = 'drawer';
    d.id = 'drawer';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', titulo);
    d.innerHTML = `<div class="drawer-titulo"><h2>${esc(titulo)}</h2><button class="btn btn-ghost btn-icon" aria-label="Fechar" onclick="App.fecharDrawer()">${icon('close')}</button></div>${html}`;
    document.body.appendChild(ov);
    document.body.appendChild(d);
    // NÃO autofocar o 1º campo: quando um campo fica no fim (ex.: config de IA no menu), o foco
    // arrastava o scroll e o drawer abria "por baixo". Abre pelo topo, foco no próprio drawer.
    d.scrollTop = 0;
    d.setAttribute('tabindex', '-1');
    try { d.focus({ preventScroll: true }); } catch (e) { d.focus(); }
    if (onMount) onMount(d);
  };
  App.fecharDrawer = function () {
    ['drawer', 'drawer-overlay'].forEach((id) => {
      const e = document.getElementById(id);
      if (e) e.remove();
    });
  };

  // Confirmação em ações destrutivas (§7).
  App.confirmar = function (titulo, msg, onOk, rotuloOk) {
    App.modal(`
      <div class="modal-titulo"><h2>${esc(titulo)}</h2></div>
      <p>${esc(msg)}</p>
      <div class="linha" style="justify-content:flex-end; margin-top:var(--sp-4)">
        <button class="btn" id="conf-nao">Cancelar</button>
        <button class="btn btn-danger" id="conf-sim">${esc(rotuloOk || 'Sim, continuar')}</button>
      </div>`, (m) => {
      m.querySelector('#conf-nao').onclick = App.fecharModal;
      m.querySelector('#conf-sim').onclick = () => { App.fecharModal(); onOk(); };
      m.querySelector('#conf-nao').focus();
    });
  };

  // Rolagem com feedback (§7) + log no PC.
  App.rolarDado = function (expr, opts) {
    const r = g.DND.dice.roll(expr, opts);
    if (r.erro) { App.toast(esc(r.erro), 'erro'); return r; }
    const rot = opts && opts.rotulo ? esc(opts.rotulo) + ': ' : '';
    App.toast(`<span class="dado-anim" aria-hidden="true">🎲</span> ${rot}${esc(g.DND.dice.formatResult(r))}`, 'dado');
    const pc = App.pcAtual();
    if (pc && App.state.campanha) {
      pc.logRolagens = pc.logRolagens || [];
      pc.logRolagens.unshift({ quando: new Date().toISOString(), rotulo: (opts && opts.rotulo) || expr, resultado: g.DND.dice.formatResult(r) });
      if (pc.logRolagens.length > 40) pc.logRolagens.pop();
      App.state.exportadoLimpo = false; // a rolagem mudou o save → avisar no beforeunload
      App.autosaveAgora(); // salva + atualiza o indicador (rolagem fica fora do undo, por design)
      App.renderConteudo(); // atualiza o "Log de rolagens" da ficha
    }
    return r;
  };

  // ===== Export / import =====
  // ===== Save global único: 1 fluxo (Salvar / Carregar) via envelope grimorio-save =====
  App.exportarSave = function () {
    if (!App.state.campanha) return;
    g.DND.storage.exportarSave(App.state.campanha);
    App.state.exportadoLimpo = true;
    App.toast(icon('save') + ' Campanha salva em arquivo.', 'ok');
  };
  App.carregarSaveArquivo = function (onDone) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const det = g.DND.storage.detectarSave(rd.result);
        if (det.erro) { App.toast('Não foi possível carregar: ' + esc(det.erro), 'erro'); return; }
        const aplicar = () => {
          const res = g.DND.storage.aplicarSave(App.state.campanha, det);
          if (res.erro) { App.toast('Falha: ' + esc(res.erro), 'erro'); return; }
          App.state.campanha = res.campanha;
          App.hist.clear();
          if (g.DND.wizard && g.DND.wizard._reset) g.DND.wizard._reset(); // draft meio-construído era da campanha antiga
          App.state.exportadoLimpo = true;
          App.autosaveAgora();
          App.fecharModal();
          let msg = det.tipo === 'jogador'
            ? `Personagens: ${res.resumo.novos} novo(s), ${res.resumo.atualizados} atualizado(s).`
            : (res.migrado ? `Carregado e migrado do schema v${res.de}.` : 'Campanha carregada.');
          if (res.resumo && res.resumo.dupNomes.length) msg += ' ⚠ nome repetido: ' + res.resumo.dupNomes.map((n) => esc(n)).join(', '); // nomes vêm do ARQUIVO (dado do usuário) — o toast usa innerHTML
          App.toast(msg, 'ok');
          App.navegar(App.state.papel === 'mestre' ? 'visao-geral' : 'ficha');
          if (onDone) onDone(res.campanha);
        };
        // Substituir a campanha inteira (global/mestre) com trabalho não salvo pede confirmação; upsert de jogador não.
        if (det.tipo !== 'jogador' && App.state.campanha && !App.state.exportadoLimpo) {
          App.confirmar('Carregar campanha', 'Isto substitui a campanha atual. Há alterações não salvas — carregar mesmo assim?', aplicar, 'Carregar');
        } else { aplicar(); }
      };
      rd.readAsText(f);
    };
    inp.click();
  };
  App.abrirSaveHub = function () {
    App.modal(`<div class="modal-titulo"><h2>${icon('save')} Salvar / Carregar</h2></div>
      <div class="coluna" style="gap:var(--sp-3);margin-top:var(--sp-3)">
        <button class="btn btn-primary" id="sh-salvar">${icon('save')} Salvar campanha (arquivo)</button>
        <button class="btn" id="sh-carregar">${icon('folder')} Carregar arquivo</button>
      </div>
      <p class="ajuda-inline" style="margin-top:var(--sp-3)">O arquivo guarda a campanha inteira. Também aceita formatos antigos (campanha ou personagem soltos); carregar um personagem faz <b>merge por id</b> — nunca apaga o que já existe.</p>
      <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-2)"><button class="btn btn-ghost" onclick="App.fecharModal()">Fechar</button></div>`, (m) => {
      m.querySelector('#sh-salvar').onclick = () => App.exportarSave();
      m.querySelector('#sh-carregar').onclick = () => App.carregarSaveArquivo();
    });
  };
  // Aliases de compatibilidade (call-sites antigos continuam funcionando).
  App.exportarCampanha = function () { App.exportarSave(); };
  App.importarArquivo = function (onDone) { App.carregarSaveArquivo(onDone); };

  App.definirPapel = function (papel) {
    App.state.papel = papel;
    const c = App.state.campanha;
    App.state.tela = papel === 'jogador' ? (c && c.personagens.length ? 'ficha' : 'criar') : 'visao-geral';
    App.state.params = {};
    App._transicao = true;
    App.render(); // troca o conjunto de navegação → reconstrói a shell inteira
    const cc = document.querySelector('.conteudo'); if (cc) cc.scrollTop = 0;
    window.scrollTo(0, 0);
  };

  // ===== Render — dividido em "chrome" (rail+topbar) e "conteúdo" =====
  // Evita o "reload": só a troca de papel/campanha reconstrói a shell; commit/undo/redo e
  // navegar (mesmo papel) re-renderizam APENAS o #conteudo, mantendo rail/topbar e o scroll.
  function abaAtiva(a) {
    return a.id === App.state.tela && (!a.sub || a.sub === (App.state.params.sub || 'combate'));
  }
  function contextoAtual() {
    const c = App.state.campanha; if (!c) return '';
    const pc = App.pcAtual();
    return App.state.papel === 'mestre'
      ? c.meta.nome
      : (pc ? pc.identidade.nome || 'Sem nome' : 'Sem personagem') + ' · ' + c.meta.nome;
  }
  function atualizarNavAtiva() {
    const subAtual = App.state.params.sub || 'combate';
    document.querySelectorAll('.rail-nav .nav-item, .tabbar-mobile [role="tab"]').forEach((b) => {
      const ativo = b.dataset.tela === App.state.tela && (!b.dataset.sub || b.dataset.sub === subAtual);
      b.setAttribute('aria-selected', ativo ? 'true' : 'false');
    });
  }

  // Re-renderiza SÓ o conteúdo (+ estado ativo do menu e contexto). Sem rebuild da shell.
  App.renderConteudo = function () {
    const conteudo = document.getElementById('conteudo');
    const c = App.state.campanha;
    if (!conteudo || !c || App.state.tela === 'inicio') { App.render(); return; } // shell ausente/first-run → full
    atualizarNavAtiva();
    const ctx = document.querySelector('.topbar .contexto');
    if (ctx) ctx.textContent = contextoAtual();
    const anim = App._transicao; App._transicao = false;
    conteudo.classList.remove('tela-fade');
    if (anim) { void conteudo.offsetWidth; conteudo.classList.add('tela-fade'); } // re-dispara a fade só na navegação
    // Preserva o scroll de containers internos com overflow (ex.: canvas de mapa) que são
    // recriados no re-render — o scroll da janela já é preservado (o #conteudo persiste).
    const scrollKeep = {};
    conteudo.querySelectorAll('[data-scroll-keep]').forEach((elm) => { scrollKeep[elm.dataset.scrollKeep] = [elm.scrollLeft, elm.scrollTop]; });
    const tela = g.DND.telas[App.state.tela];
    if (tela && tela.render) {
      try { tela.render(conteudo, App); }
      catch (e) {
        conteudo.innerHTML = g.DND.ui.estadoErro('Erro ao renderizar esta tela: ' + e.message,
          `<button class="btn btn-sm" onclick="App.navegar('inicio')">Voltar ao início</button>`);
      }
    } else {
      conteudo.innerHTML = estadoVazio('🚧', 'Não incluído nesta versão',
        `A tela "${App.state.tela}" não está disponível nesta versão da ferramenta.`,
        `<button class="btn" onclick="App.navegar('inicio')">Voltar ao início</button>`);
    }
    conteudo.querySelectorAll('[data-scroll-keep]').forEach((elm) => {
      const s = scrollKeep[elm.dataset.scrollKeep];
      if (s) { elm.scrollLeft = s[0]; elm.scrollTop = s[1]; }
    });
  };

  // Reconstrói a shell inteira (chrome + conteúdo). Usar em boot/carga/troca de papel/first-run.
  App.render = function () {
    const root = document.getElementById('app');
    if (!root) return;
    const c = App.state.campanha;
    if (!c || App.state.tela === 'inicio') { root.className = ''; const anim = App._transicao; App._transicao = false; renderFirstRun(root, anim); return; }

    const grupos = App.state.papel === 'mestre' ? GRUPOS_MESTRE : GRUPOS_JOGADOR;
    const abasFlat = achatarGrupos(grupos);
    const nav = (a) => `App.navegar('${a.id}', ${a.sub ? `{sub:'${a.sub}'}` : '{}'})`;

    root.className = 'com-rail';
    root.innerHTML = `
      <aside class="rail">
        <div class="rail-brand"><button class="marca" onclick="App.navegar('inicio')" aria-label="Início">⟡ Grimório</button></div>
        <div class="papel-toggle" role="group" aria-label="Papel">
          <button aria-pressed="${App.state.papel === 'jogador'}" onclick="App.definirPapel('jogador')">Jogador</button>
          <button aria-pressed="${App.state.papel === 'mestre'}" onclick="App.definirPapel('mestre')">Mestre</button>
        </div>
        <nav class="rail-nav" role="tablist" aria-label="Navegação principal">
          ${grupos.map((gr) => `<div class="nav-group">${gr.rotulo ? `<h4>${esc(gr.rotulo)}</h4>` : ''}${gr.itens.map((a) => `<button class="nav-item" role="tab" data-tela="${a.id}" data-sub="${a.sub || ''}" aria-selected="${abaAtiva(a)}" onclick="${nav(a)}">${a.icone} <span class="nav-rot">${esc(a.rotulo)}</span>${a.novo ? '<span class="estrela" aria-hidden="true">✦</span>' : ''}</button>`).join('')}</div>`).join('')}
        </nav>
        <div class="rail-foot"><span class="print-rodape">SRD 5.1 · CC-BY-4.0</span></div>
      </aside>
      <div class="app-main">
        <header class="topbar">
          <span class="contexto">${esc(contextoAtual())}</span>
          <span class="espaco"></span>
          <button class="btn btn-ghost btn-sm" onclick="App.abrirPalette()" aria-label="Busca global (Ctrl+K)">${icon('search')} <kbd style="font-size:.7rem">Ctrl+K</kbd></button>
          <span class="autosave-ind" id="autosave-ind">${indicadorAutosave()}</span>
          <button class="btn btn-ghost btn-icon" onclick="App.abrirMenu()" aria-label="Menu">${icon('gear')}</button>
        </header>
        <main class="conteudo" id="conteudo"></main>
        <nav class="tabbar-mobile" role="tablist" aria-label="Navegação">
          ${abasFlat.map((a) => `<button role="tab" data-tela="${a.id}" data-sub="${a.sub || ''}" aria-selected="${abaAtiva(a)}" onclick="${nav(a)}"><span class="icone" aria-hidden="true">${a.icone}</span>${esc(a.rotulo)}</button>`).join('')}
        </nav>
      </div>`;

    App.renderConteudo();
    App.talvezIniciarTour();
  };

  // ===== Tour de primeiro acesso (aditivo, 1 vez; flag na CONFIG, fora do save da campanha) =====
  App.talvezIniciarTour = function () {
    if (typeof document === 'undefined' || App._tourAtivo) return;
    if (/jsdom/i.test((g.navigator && g.navigator.userAgent) || '')) return; // não no harness/smokes
    const cfg = g.DND.storage.lerConfig();
    if (cfg.tourVisto) return;
    setTimeout(() => App.iniciarTour(), 350);
  };
  App.encerrarTour = function () {
    App._tourAtivo = false;
    try { const cfg = g.DND.storage.lerConfig(); cfg.tourVisto = true; g.DND.storage.salvarConfig(cfg); } catch (e) { /* config indisponível */ }
    document.querySelectorAll('.tour-alvo').forEach((e) => e.classList.remove('tour-alvo'));
    const ov = document.getElementById('tour-overlay'); if (ov) ov.remove();
    if (App._tourEsc) { document.removeEventListener('keydown', App._tourEsc); App._tourEsc = null; }
  };
  App.iniciarTour = function () {
    if (App._tourAtivo || (g.DND.storage.lerConfig() || {}).tourVisto) return;
    App._tourAtivo = true;
    const passos = [
      App.state.papel === 'jogador'
        ? { sel: '.conteudo', titulo: 'Sua ficha', texto: 'Combate, magias, inventário e história do seu herói ficam aqui.' }
        : { sel: '.conteudo', titulo: 'Visão geral', texto: 'O painel do mestre: checklist de prep, PCs, missões e o calendário.' },
      { sel: '.topbar [onclick*="abrirPalette"]', titulo: 'Busca rápida (Ctrl+K)', texto: 'Vá a qualquer tela, monstro, magia ou entidade num átimo.' },
      { sel: '.topbar [onclick*="abrirMenu"]', titulo: 'Menu', texto: 'Salvar/Carregar a campanha e trocar entre Jogador e Mestre.' },
    ];
    let i = 0;
    App._tourEsc = (e) => { if (e.key === 'Escape') App.encerrarTour(); };
    document.addEventListener('keydown', App._tourEsc);
    const mostrar = () => {
      document.querySelectorAll('.tour-alvo').forEach((e) => e.classList.remove('tour-alvo'));
      let ov = document.getElementById('tour-overlay');
      if (!ov) { ov = document.createElement('div'); ov.id = 'tour-overlay'; document.body.appendChild(ov); }
      const p = passos[i], alvo = document.querySelector(p.sel);
      if (alvo) alvo.classList.add('tour-alvo');
      const r = alvo && alvo.getBoundingClientRect ? alvo.getBoundingClientRect() : null;
      const ult = i === passos.length - 1;
      ov.innerHTML = `<div class="tour-balao" role="dialog" aria-label="${esc(p.titulo)}">
        <h3 style="margin:0 0 4px">${esc(p.titulo)}</h3><p style="margin:0">${esc(p.texto)}</p>
        <div class="linha" style="justify-content:space-between;align-items:center;margin-top:var(--sp-3)">
          <button class="btn btn-ghost btn-sm" id="tour-pular">Pular</button>
          <span class="ajuda-inline">${i + 1}/${passos.length}</span>
          <button class="btn btn-primary btn-sm" id="tour-prox">${ult ? 'Entendi' : 'Próximo →'}</button>
        </div></div>`;
      const balao = ov.querySelector('.tour-balao');
      if (balao) {
        const top = r ? Math.max(10, Math.min(window.innerHeight - 170, r.bottom + 10)) : Math.round(window.innerHeight / 2 - 80);
        const left = r ? Math.max(10, Math.min(window.innerWidth - 310, r.left)) : Math.round(window.innerWidth / 2 - 150);
        balao.style.top = top + 'px'; balao.style.left = left + 'px';
      }
      ov.querySelector('#tour-pular').onclick = () => App.encerrarTour();
      ov.querySelector('#tour-prox').onclick = () => { i++; if (i >= passos.length) App.encerrarTour(); else mostrar(); };
    };
    mostrar();
  };

  // ===== First-run (§5): três portas =====
  function renderFirstRun(root, anim) {
    const temAutosave = !!g.DND.storage.carregarAutosave();
    const temCampanha = !!App.state.campanha;
    root.innerHTML = `
      <main class="conteudo firstrun${anim ? ' tela-fade' : ''}">
        <h1 style="font-size:2.2rem">⟡ Grimório</h1>
        <p style="color:var(--ink-dim)">Sua mesa virtual de D&D 5e — crie heróis, mestre campanhas, explore monstros. Tudo offline, tudo seu.</p>
        <div class="portas">
          <button class="porta" onclick="App.iniciarComo('jogador')"><span class="icone" aria-hidden="true">${icon('wizard')}</span><h3>Criar Personagem</h3><p>Do zero à ficha jogável, passo a passo — mesmo que você nunca tenha jogado.</p></button>
          <button class="porta" onclick="App.iniciarComo('mestre')"><span class="icone" aria-hidden="true">${icon('dragon')}</span><h3>Mestrar uma Campanha</h3><p>NPCs, mapas, missões, combate e save points — com um checklist que te guia.</p></button>
          <button class="porta" onclick="App.iniciarComo('compendio')"><span class="icone" aria-hidden="true">${icon('book')}</span><h3>Explorar o Compêndio</h3><p>Monstros ilustrados com lore, táticas e busca — seu bestiário de bolso.</p></button>
        </div>
        <div class="linha" style="justify-content:center">
          ${temCampanha ? `<button class="btn btn-primary" onclick="App.continuarCampanha()">${icon('restore')} Continuar "${esc(App.state.campanha.meta.nome)}"</button>` : ''}
          ${!temCampanha && temAutosave ? `<button class="btn btn-primary" onclick="App.retomarAutosave()">${icon('restore')} Retomar última sessão</button>` : ''}
          <button class="btn" onclick="App.importarArquivo()">${icon('folder')} Abrir / Importar JSON</button>
          <button class="btn btn-ghost" onclick="App.garantirCampanha();App.navegar('diagnostico')">${icon('stethoscope')} Diagnóstico</button>
        </div>
        <div class="card" style="max-width:560px;margin:32px auto;text-align:left">
          <h3>${icon('seedling')} Primeira vez? Comece aqui</h3>
          <p>Nunca jogou D&D? O manual explica o básico em linguagem simples — o que é uma ficha, como rolar dados e como funciona uma sessão.</p>
          <button class="btn" onclick="App.garantirCampanha(); App.navegar('ajuda')">Abrir o manual</button>
        </div>
        <p class="print-rodape" style="font-size:.72rem;color:var(--ink-faint)">Conteúdo de regras: SRD 5.1 da Wizards of the Coast, licenciado sob CC-BY-4.0. Este projeto não é afiliado à Wizards of the Coast.</p>
      </main>`;
  }

  App.garantirCampanha = function () {
    if (!App.state.campanha) {
      App.state.campanha = S.novaCampanha('Minha Campanha');
      App.autosaveAgora();
    }
    return App.state.campanha;
  };
  App.continuarCampanha = function () {
    App.navegar(App.state.papel === 'mestre' ? 'visao-geral' : (App.state.campanha.personagens.length ? 'ficha' : 'criar'));
  };
  App.retomarAutosave = function () {
    const c = g.DND.storage.carregarAutosave();
    if (!c) { App.toast('Não encontrei autosave.', 'erro'); return; }
    App.state.campanha = c;
    App.toast('Sessão retomada do autosave.', 'ok');
    App.continuarCampanha();
  };
  App.iniciarComo = function (porta) {
    App.garantirCampanha();
    if (porta === 'jogador') { App.state.papel = 'jogador'; App.navegar('criar'); }
    else if (porta === 'mestre') { App.state.papel = 'mestre'; App.navegar('visao-geral', { novaCampanha: true }); }
    else { App.navegar('compendio'); }
  };

  App.abrirMenu = function () {
    const cfg = g.DND.storage.lerConfig();
    App.drawer('Menu', `
      <div class="coluna">
        <div class="papel-toggle" role="group" aria-label="Papel" style="width:100%;margin-bottom:var(--sp-2)">
          <button aria-pressed="${App.state.papel === 'jogador'}" onclick="App.fecharDrawer();App.definirPapel('jogador')">${icon('wizard')} Jogador</button>
          <button aria-pressed="${App.state.papel === 'mestre'}" onclick="App.fecharDrawer();App.definirPapel('mestre')">${icon('dragon')} Mestre</button>
        </div>
        <button class="btn" onclick="App.abrirSaveHub()">${icon('save')} Salvar / Carregar</button>
        <hr>
        ${App.state.papel === 'mestre' ? `<button class="btn" onclick="App.navegar('ferramentas')">🧰 Ferramentas do Mestre</button>` : ''}
        <button class="btn" onclick="App.navegar('ajuda')">${icon('help')} Manuais e ajuda</button>
        <button class="btn" onclick="App.navegar('diagnostico')">${icon('stethoscope')} Painel de Diagnóstico</button>
        <button class="btn" onclick="App.alternarTema()">🌗 Tema ${document.documentElement.dataset.tema === 'claro' ? 'escuro' : 'claro'}</button>
        <hr>
        <h3>Campanhas</h3>
        <button class="btn" onclick="App.novaCampanhaDialogo()">${icon('plus')} Nova campanha</button>
        <hr>
        <h3>IA narrativa (opcional) ${g.DND.ui.tip('Gera SÓ textos de lore/NPC/missão para o mestre. Nunca números. Fica só neste navegador e NUNCA entra em exports. Requer configurar e ATIVAR o switch abaixo.')}</h3>
        <div class="ia-cfg">
          <div class="ia-presets">
            ${Object.keys(g.DND.aiProvider.PRESETS).map((k) => `<button type="button" class="ia-preset" onclick="App.iaPreset('${k}')">${esc(g.DND.aiProvider.PRESETS[k].rotulo)}</button>`).join('')}
          </div>
          <label class="campo"><span class="rotulo">URL base</span>
            <input type="text" id="cfg-ia-url" value="${esc((cfg.ia && cfg.ia.baseURL) || '')}" placeholder="http://localhost:11434/v1"></label>
          <label class="campo"><span class="rotulo">Chave de API ${g.DND.ui.tip('Deixe em branco para IA local (Ollama/LM Studio).')}</span>
            <input type="password" id="cfg-ia-key" value="${esc(cfg.apiKey || '')}" placeholder="(vazio para IA local)"></label>
          <label class="campo"><span class="rotulo">Modelo</span>
            <input type="text" id="cfg-ia-modelo" value="${esc((cfg.ia && cfg.ia.modelo) || '')}" placeholder="ex.: llama3.1, gpt-4o-mini"></label>
          <div class="linha" style="gap:var(--sp-2);align-items:center;margin:8px 0">
            <button type="button" class="btn btn-sm" onclick="App.iaSalvar()">${icon('save')} Salvar</button>
            <button type="button" class="btn btn-sm btn-ghost" onclick="App.iaTestar()">Testar conexão</button>
            <span id="ia-status" style="font-size:.8rem"></span>
          </div>
          <label class="ia-switch-linha">
            <span class="ia-switch">
              <input type="checkbox" id="cfg-ia-ativa" ${(cfg.ia && cfg.ia.ativa) ? 'checked' : ''} onchange="App.iaToggle(this.checked)">
              <span class="ia-sw-track"></span>
            </span>
            <span><b>Ativar IA</b> — quando desligado, nenhuma geração acontece, nem por engano.</span>
          </label>
        </div>
        <hr>
        <p style="font-size:.75rem;color:var(--ink-faint)">Regras: SRD 5.1 © Wizards of the Coast, sob licença CC-BY-4.0.</p>
        <p style="font-size:.75rem;color:var(--ink-faint)">Undo: ${App.hist.size().past} passos · <button class="btn btn-sm btn-ghost" onclick="App.undo()">${icon('undo')} Desfazer</button> <button class="btn btn-sm btn-ghost" onclick="App.redo()">${icon('redo')} Refazer</button></p>
      </div>`);
  };
  App.iaPreset = function (k) {
    const p = g.DND.aiProvider.PRESETS[k];
    if (!p) return;
    const u = document.getElementById('cfg-ia-url'); if (u) u.value = p.baseURL;
    const m = document.getElementById('cfg-ia-modelo'); if (m) m.value = p.modelo;
    const st = document.getElementById('ia-status'); if (st) { st.textContent = p.chave ? 'preencha a chave de API' : 'IA local — sem chave'; st.style.color = 'var(--ink-faint)'; }
  };
  App.iaSalvar = function () {
    const baseURL = (document.getElementById('cfg-ia-url') || {}).value || '';
    const modelo = (document.getElementById('cfg-ia-modelo') || {}).value || '';
    const chave = (document.getElementById('cfg-ia-key') || {}).value || '';
    const ativaAtual = (document.getElementById('cfg-ia-ativa') || {}).checked || false;
    g.DND.aiProvider.salvarConfigIA({ baseURL: baseURL.trim(), modelo: modelo.trim(), chave: chave.trim(), ativa: ativaAtual });
    App.toast('Configuração de IA salva (fica só neste navegador).', 'ok');
  };
  App.iaToggle = function (on) {
    const ia = g.DND.aiProvider.lerConfigIA();
    // exige config mínima para ligar
    if (on && !(document.getElementById('cfg-ia-url') || {}).value) {
      App.toast('Configure a URL base antes de ativar.', 'erro');
      const chk = document.getElementById('cfg-ia-ativa'); if (chk) chk.checked = false;
      return;
    }
    // persiste tudo (inclusive o estado do switch)
    App.iaSalvar();
    App.toast(on ? 'IA ativada.' : 'IA desligada.', 'ok');
  };
  App.iaTestar = async function () {
    const st = document.getElementById('ia-status');
    if (st) { st.textContent = 'testando…'; st.style.color = 'var(--ink-dim)'; }
    // salva antes de testar para usar os valores atuais
    App.iaSalvar();
    try {
      await g.DND.aiProvider.testar();
      if (st) { st.textContent = '✓ conectado'; st.style.color = 'var(--ok)'; }
    } catch (e) {
      if (st) { st.textContent = '✗ ' + (e.message || 'falhou'); st.style.color = 'var(--accent-2)'; }
    }
  };
  // Geração de campo de NPC (segredos/voz/aparencia). Lê nome+papel do formulário aberto.
  App.iaNpcCampo = function (campo) {
    const nome = (document.getElementById('np-nome') || {}).value || '';
    const papel = (document.getElementById('np-papel') || {}).value || '';
    const alvo = campo === 'segredos' ? 'np-segredos' : campo === 'voz' ? 'np-voz-ta' : 'np-notas';
    g.DND.aiUI.executar(alvo, async () => {
      const r = await g.DND.aiPrompts.gerarNpc({ nome, papel }, campo);
      return r[campo] || r.aparencia || r.voz || r.segredos || '';
    });
  };
  // Geração de campo de missão (gancho/ramificações) — usa os IDs reais do editor (ms-).
  App.iaMissaoCampo = function (campo) {
    const titulo = (document.getElementById('ms-titulo') || {}).value || '';
    const ideia = (document.getElementById('ms-ideia-ia') || {}).value || titulo || '';
    const alvo = campo === 'ramificacoes' ? 'ms-ramificacoes' : 'ms-descricao';
    g.DND.aiUI.executar(alvo, async () => {
      const r = await g.DND.aiPrompts.gerarMissao({ ideia, titulo }, campo);
      return r[campo] || r.gancho || r.descricao || r.ramificacoes || '';
    });
  };
  // Geração do registro narrativo de sessão a partir de notas cruas.
  App.iaRegistro = function () {
    const notas = (document.getElementById('reg-notas-cruas') || {}).value || '';
    if (!notas.trim()) { App.toast('Escreva algumas notas cruas primeiro.', 'erro'); return; }
    g.DND.aiUI.executar('di-texto', async () => {
      const r = await g.DND.aiPrompts.gerarRegistro(notas);
      return (r && (r.registro || r.texto)) || (typeof r === 'string' ? r : '');
    });
  };
  // "Gerar completo" NPC: preenche voz + segredos + aparência(→notas) numa chamada.
  App.iaNpcCompleto = function () {
    const nome = (document.getElementById('np-nome') || {}).value || '';
    const papel = (document.getElementById('np-papel') || {}).value || '';
    const btn = document.getElementById('np-gerar-completo');
    if (btn) { btn.disabled = true; btn.dataset.rot = btn.textContent; btn.textContent = 'Gerando…'; }
    g.DND.aiPrompts.gerarNpc({ nome: nome, papel: papel }).then((r) => {
      const set = (id, v) => { const el = document.getElementById(id); if (el && v) el.value = v; };
      set('np-voz-ta', r.voz); set('np-segredos', r.segredos); set('np-notas', r.aparencia);
      App.toast(icon('sparkle') + ' NPC preenchido pela IA.', 'ok');
    }).catch((e) => App.toast('Falha na IA: ' + (e && e.message), 'erro'))
      .then(() => { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.rot || 'Gerar completo'; } });
  };
  // Recap por IA: resume as últimas N entradas do diário num "no episódio anterior…".
  App.iaRecap = function (n) {
    const c = App.state.campanha; if (!c) return;
    const entradas = (c.diario || []).slice().sort((a, b) => (a.quando < b.quando ? 1 : -1)).slice(0, n || 3).reverse()
      .map((e) => ({ sessao: e.sessao, titulo: e.titulo, texto: e.texto }));
    if (!entradas.length) { App.toast('Sem entradas de diário para recapitular.', 'erro'); return; }
    App.modal(`<div class="modal-titulo"><h2>${icon('sparkle')} Recap das últimas ${entradas.length}</h2></div>
      <p class="ajuda-inline">A IA está montando o "no episódio anterior…".</p>
      <textarea id="recap-txt" rows="6" style="width:100%" placeholder="Gerando…"></textarea>
      <div class="linha" style="justify-content:flex-end;gap:var(--sp-2);margin-top:var(--sp-3)">
        <button class="btn" onclick="App.fecharModal()">Fechar</button>
        <button class="btn" id="recap-copiar">Copiar</button>
        <button class="btn btn-primary" id="recap-salvar">Salvar como entrada</button>
      </div>`, (m) => {
      const ta = m.querySelector('#recap-txt');
      g.DND.aiPrompts.gerarRecap(entradas).then((r) => { ta.value = r || ''; }).catch((e) => { ta.value = 'Falha: ' + (e && e.message); });
      m.querySelector('#recap-copiar').onclick = () => { ta.select(); try { document.execCommand('copy'); } catch (e) { /* clipboard indisponível */ } App.toast('Copiado.', 'ok'); };
      m.querySelector('#recap-salvar').onclick = () => {
        const txt = ta.value.trim(); if (!txt) return;
        App.commit('Salvar recap', (cc) => {
          cc.diario = cc.diario || [];
          cc.diario.push({ id: g.DND.state.uid('dia'), quando: new Date().toISOString(), sessao: cc.meta.sessaoAtual || 0, titulo: 'No episódio anterior…', texto: txt, mestreOnly: false });
        });
        App.fecharModal(); App.toast('Recap salvo no diário.', 'ok');
      };
    });
  };
  App.alternarTema = function () {
    const atual = document.documentElement.dataset.tema === 'claro' ? 'escuro' : 'claro';
    document.documentElement.dataset.tema = atual;
    const cfg = g.DND.storage.lerConfig();
    cfg.tema = atual;
    g.DND.storage.salvarConfig(cfg);
    App.fecharDrawer();
  };
  App.novaCampanhaDialogo = function () {
    App.modal(`
      <div class="modal-titulo"><h2>Nova campanha</h2></div>
      <label class="campo"><span class="rotulo">Nome</span><input type="text" id="nc-nome" placeholder="A Maldição de Vharzum"></label>
      <label class="campo"><span class="rotulo">Premissa (1–2 frases)</span><textarea id="nc-premissa" placeholder="Os heróis chegam a uma vila assombrada por desaparecimentos..."></textarea></label>
      <p class="ajuda-inline">A campanha atual continua no autosave até você criar a nova — exporte-a antes se quiser um backup.</p>
      <div class="linha" style="justify-content:flex-end">
        <button class="btn" onclick="App.fecharModal()">Cancelar</button>
        <button class="btn btn-primary" id="nc-ok">Criar</button>
      </div>`, (m) => {
      m.querySelector('#nc-ok').onclick = () => {
        const nome = m.querySelector('#nc-nome').value.trim() || 'Nova Campanha';
        const premissa = m.querySelector('#nc-premissa').value.trim();
        App.state.campanha = S.novaCampanha(nome, premissa);
        App.hist.clear();
        if (g.DND.wizard && g.DND.wizard._reset) g.DND.wizard._reset(); // um draft da campanha anterior não pode vazar p/ a nova
        App.state.exportadoLimpo = false;
        App.fecharModal();
        App.autosaveAgora();
        App.navegar(App.state.papel === 'mestre' ? 'visao-geral' : 'criar');
      };
    });
  };
  // ===== Atalhos de teclado (§6) =====
  document.addEventListener('keydown', (e) => {
    const emCampo = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); App.abrirPalette(); return; }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { if (!emCampo) { e.preventDefault(); App.undo(); } return; }
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { if (!emCampo) { e.preventDefault(); App.redo(); } return; }
    // Escape fecha overlays SEMPRE — inclusive com um campo focado (modais autofocam o 1º campo).
    if (e.key === 'Escape') { App.fecharModal(); App.fecharDrawer(); App.fecharPalette && App.fecharPalette(); return; }
    if (emCampo || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!App.state.campanha) return;
    switch (e.key) {
      // 'r' pertence à Rolagem Rápida (quickroll) — não abrir aqui p/ evitar diálogo duplo.
      case '?': e.preventDefault(); App.navegar('ajuda', { sub: 'atalhos' }); break;
      case 'i': if (g.DND.telas.sessao) { e.preventDefault(); App.navegar('sessao', { acao: 'iniciativa' }); } break;
      case ' ': if (App.state.tela === 'sessao' && g.DND.sessao && g.DND.sessao.proximoTurno) { e.preventDefault(); g.DND.sessao.proximoTurno(App); } break;
      case 'f': if (App.state.tela === 'mapas' && g.DND.mapas && g.DND.mapas.alternarFog) { e.preventDefault(); g.DND.mapas.alternarFog(App); } break;
    }
  });

  // Chips de referência a entidade ([data-ref-abrir]) → abre a entidade em qualquer tela (delegado).
  document.addEventListener('click', (e) => {
    const chip = e.target.closest && e.target.closest('[data-ref-abrir]');
    if (chip) { e.preventDefault(); App.abrirEntidade(chip.dataset.refTipo, chip.dataset.refId); }
  });

  App.abrirPalette = function () { if (g.DND.palette) g.DND.palette.abrir(App); };
  App.fecharPalette = function () { if (g.DND.palette) g.DND.palette.fechar(); };

  App.dialogoRolar = function () {
    App.modal(`
      <div class="modal-titulo"><h2>${icon('d20')} Rolar dados</h2></div>
      <label class="campo"><span class="rotulo">Expressão</span>
        <input type="text" id="rolar-expr" placeholder="2d6+3, 1d20, 4d6dl" value="1d20"></label>
      <div class="linha">
        <button class="btn" id="rolar-normal">Rolar</button>
        <button class="btn" id="rolar-adv">Com vantagem</button>
        <button class="btn" id="rolar-dis">Com desvantagem</button>
      </div>
      <p class="ajuda-inline">Para a bandeja visual, use a tecla R ou o botão flutuante de dados. "4d6dl" descarta o menor dado.</p>`, (m) => {
      const expr = () => m.querySelector('#rolar-expr').value;
      m.querySelector('#rolar-normal').onclick = () => { App.rolarDado(expr()); App.fecharModal(); };
      m.querySelector('#rolar-adv').onclick = () => { App.rolarDado(expr(), { vantagem: 'adv' }); App.fecharModal();
      };
      m.querySelector('#rolar-dis').onclick = () => { App.rolarDado(expr(), { vantagem: 'dis' }); App.fecharModal(); };
      m.querySelector('#rolar-expr').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { App.rolarDado(expr()); App.fecharModal(); } });
    });
  };

  // Aviso antes de sair com mudanças não exportadas (§7).
  window.addEventListener('beforeunload', (e) => {
    if (App.state.campanha && !App.state.exportadoLimpo) {
      e.preventDefault();
      e.returnValue = 'Há mudanças não exportadas.';
    }
  });

  // ===== Boot =====
  function boot() {
    const cfg = g.DND.storage.lerConfig();
    document.documentElement.dataset.tema = cfg.tema || 'claro';
    const auto = g.DND.storage.carregarAutosave();
    if (auto) {
      App.state.campanha = auto;
      App.state.exportadoLimpo = true;
    }
    App._transicao = true; // primeira pintura anima
    App.render();
    // Rolagem Rápida: FAB + hotkey R, usando o motor real via App.rolarDado.
    if (g.DND.quickroll && g.DND.quickroll.init) {
      try { g.DND.quickroll.init(App); } catch (e) { /* não bloquear o boot */ }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
