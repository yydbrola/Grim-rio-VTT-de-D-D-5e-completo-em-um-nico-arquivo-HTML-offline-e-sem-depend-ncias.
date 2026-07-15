/* Roteiro — editor visual de campanha por nós (grafo narrativo). §v5.
   Autoria + exportação (JSON + texto narrativo Markdown); SEM motor de execução.
   Camada dupla: arestas em SVG (coords de tela) + nós em cartões HTML num "world"
   transformado (translate+scale). Reusa App.commit/undo, o helper campo(), o padrão
   de pointer/hit-testing do editor de mapas e o estilo brutalista (só tokens de CSS).
   Nós de entidade guardam {refTipo, refId, nomeSnapshot, tipo} — renderizam do snapshot
   e toleram refId pendente (estilo marcador de mapa). Nada aqui toca mecânica/regra. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};
  g.DND.telas = g.DND.telas || {};

  const S = () => g.DND.state;
  const icon = (n, o) => (g.icon ? g.icon(n, o) : '');

  // ---- Cores semânticas das portas (tokens; herdadas pela aresta) ----
  const COR = {
    neutro: 'var(--border-strong, var(--ink))',
    ok: 'var(--ok)', warn: 'var(--warn)', err: 'var(--err)',
    gold: 'var(--accent)', info: 'var(--info)',
  };

  // ---- Catálogo de nós ----
  // categoria: fluxo|narrativa|mecanica|logica|entidade
  // entradas: 0|1 ; saidas: [{key, rotulo, cor}] ou fn(no)->[] quando dinamico:true
  // campos: [{key, rotulo, tipo:'text'|'textarea'|'number'|'select', opcoes?, placeholder?}]
  const NODE_DEFS = {
    start: {
      categoria: 'fluxo', rotulo: 'Início', icone: '▸', entradas: 0,
      saidas: [{ key: 'out', rotulo: 'Começo', cor: COR.info }],
      payloadDefault: { titulo: 'Início', premissa: '' },
      campos: [
        { key: 'titulo', rotulo: 'Título', tipo: 'text', placeholder: 'A Carta Selada' },
        { key: 'premissa', rotulo: 'Premissa', tipo: 'textarea', placeholder: 'Como a aventura começa…' },
      ],
    },
    end: {
      categoria: 'fluxo', rotulo: 'Final', icone: '◼', entradas: 1, saidas: [],
      payloadDefault: { texto: '', categoria: 'Neutro' },
      campos: [
        { key: 'categoria', rotulo: 'Tipo de final', tipo: 'select', opcoes: ['Bom', 'Ruim', 'Neutro', 'Secreto', 'TPK'] },
        { key: 'texto', rotulo: 'Desfecho', tipo: 'textarea' },
      ],
    },
    jump: {
      categoria: 'fluxo', rotulo: 'Salto / Portal', icone: '↪', entradas: 1, saidas: [],
      payloadDefault: { alvoNodoId: '' },
      campos: [{ key: 'alvoNodoId', rotulo: 'Ir para o nó', tipo: 'select-nodo' }],
    },
    exposition: {
      categoria: 'narrativa', rotulo: 'Exposição', icone: '❝', entradas: 1,
      saidas: [{ key: 'next', rotulo: 'Seguinte', cor: COR.neutro }],
      payloadDefault: { titulo: '', texto: '' },
      campos: [
        { key: 'titulo', rotulo: 'Título da cena', tipo: 'text' },
        { key: 'texto', rotulo: 'Narração', tipo: 'textarea', placeholder: 'O que o mestre descreve…' },
      ],
    },
    'dialogue-hub': {
      categoria: 'narrativa', rotulo: 'Hub de Diálogo', icone: '💬', entradas: 1, dinamico: true,
      saidas: (no) => (no.payload.respostas || []).map((r, i) => ({ key: 'r' + i, rotulo: r || ('Resposta ' + (i + 1)), cor: COR.gold })),
      payloadDefault: { npc: '', fala: '', respostas: ['', ''] },
      campos: [
        { key: 'npc', rotulo: 'NPC', tipo: 'text' },
        { key: 'fala', rotulo: 'Fala do NPC', tipo: 'textarea' },
        { key: 'respostas', rotulo: 'Respostas (uma por linha) — cada uma vira uma saída', tipo: 'lista' },
      ],
    },
    'skill-check': {
      categoria: 'mecanica', rotulo: 'Teste de Perícia', icone: '🎯', entradas: 1,
      saidas: [
        { key: 'critico', rotulo: 'Crítico', cor: COR.gold },
        { key: 'sucesso', rotulo: 'Sucesso', cor: COR.ok },
        { key: 'falha', rotulo: 'Falha', cor: COR.warn },
        { key: 'falha-critica', rotulo: 'Falha crítica', cor: COR.err },
      ],
      payloadDefault: { atributo: 'Percepção', cd: 15 },
      campos: [
        { key: 'atributo', rotulo: 'Atributo / Perícia', tipo: 'text' },
        { key: 'cd', rotulo: 'Classe de Dificuldade (CD)', tipo: 'number' },
      ],
    },
    combat: {
      categoria: 'mecanica', rotulo: 'Combate', icone: '⚔️', entradas: 1,
      saidas: [
        { key: 'vitoria', rotulo: 'Vitória', cor: COR.ok },
        { key: 'derrota', rotulo: 'Derrota / TPK', cor: COR.err },
      ],
      payloadDefault: { inimigos: '', cr: '', terreno: '' },
      campos: [
        { key: 'inimigos', rotulo: 'Inimigos', tipo: 'text', placeholder: '3 goblins + 1 chefe' },
        { key: 'cr', rotulo: 'Dificuldade (CR)', tipo: 'text' },
        { key: 'terreno', rotulo: 'Terreno / ambiente', tipo: 'text' },
      ],
    },
    'random-table': {
      categoria: 'mecanica', rotulo: 'Tabela Aleatória', icone: '🎲', entradas: 1, dinamico: true,
      saidas: (no) => (no.payload.faixas || []).map((f, i) => ({ key: 'f' + i, rotulo: (f && f.faixa) || ('Faixa ' + (i + 1)), cor: COR.neutro })),
      payloadDefault: { expr: '1d6', faixas: [{ faixa: '1-3', rotulo: 'A' }, { faixa: '4-6', rotulo: 'B' }] },
      campos: [
        { key: 'expr', rotulo: 'Rolagem', tipo: 'text', placeholder: '1d6 / 1d100' },
        { key: 'faixas', rotulo: 'Faixas (uma por linha: 1-3 = Rótulo)', tipo: 'faixas' },
      ],
    },
    'set-flag': {
      categoria: 'logica', rotulo: 'Definir Flag', icone: '⚙', entradas: 1,
      saidas: [{ key: 'next', rotulo: 'Seguinte', cor: COR.neutro }],
      payloadDefault: { variavel: '', operacao: 'definir', valor: 'true' },
      campos: [
        { key: 'variavel', rotulo: 'Variável', tipo: 'text', placeholder: 'matou_o_rei' },
        { key: 'operacao', rotulo: 'Operação', tipo: 'select', opcoes: ['definir', 'somar', 'subtrair'] },
        { key: 'valor', rotulo: 'Valor', tipo: 'text' },
      ],
    },
    condition: {
      categoria: 'logica', rotulo: 'Condição (If/Else)', icone: '◇', entradas: 1,
      saidas: [
        { key: 'verdadeiro', rotulo: 'Verdadeiro', cor: COR.ok },
        { key: 'falso', rotulo: 'Falso', cor: COR.warn },
      ],
      payloadDefault: { variavel: '', comparador: '==', valor: 'true' },
      campos: [
        { key: 'variavel', rotulo: 'Variável', tipo: 'text' },
        { key: 'comparador', rotulo: 'Comparador', tipo: 'select', opcoes: ['==', '!=', '>', '<', '>=', '<='] },
        { key: 'valor', rotulo: 'Valor', tipo: 'text' },
      ],
    },
    time: {
      categoria: 'logica', rotulo: 'Avanço de Tempo', icone: '⏳', entradas: 1,
      saidas: [{ key: 'next', rotulo: 'Seguinte', cor: COR.neutro }],
      payloadDefault: { quantidade: 1, unidade: 'dias' },
      campos: [
        { key: 'quantidade', rotulo: 'Quantidade', tipo: 'number' },
        { key: 'unidade', rotulo: 'Unidade', tipo: 'select', opcoes: ['horas', 'dias', 'semanas', 'meses'] },
      ],
    },
    entity: {
      categoria: 'entidade', rotulo: 'Entidade', icone: '👤', entradas: 1,
      saidas: [{ key: 'out', rotulo: 'Contexto', cor: COR.gold }],
      payloadDefault: {},
      campos: [], // editado por picker dedicado (ref)
    },
  };

  const CAT_ROTULO = { fluxo: 'Fluxo', narrativa: 'Narrativa', mecanica: 'Mecânica', logica: 'Lógica', entidade: 'Entidade' };
  // FALLBACK apenas: usado só quando DND.entidades não cobre o refTipo (resolverRef).
  // O picker e a resolução normais derivam do registro central (DND.entidades.REGISTRO).
  const REF_TIPOS = [
    { tipo: 'npc', rotulo: 'NPC', colecao: 'npcs' },
    { tipo: 'faccao', rotulo: 'Facção', colecao: 'faccoes' },
    { tipo: 'local', rotulo: 'Local', colecao: 'locais' },
    { tipo: 'assentamento', rotulo: 'Assentamento', colecao: 'assentamentos' },
    { tipo: 'reino', rotulo: 'Reino', colecao: 'reinos' },
    { tipo: 'deidade', rotulo: 'Deidade', colecao: 'deidades' },
    { tipo: 'missao', rotulo: 'Missão', colecao: 'missoes' },
  ];
  const refTipoDef = (t) => REF_TIPOS.find((x) => x.tipo === t) || REF_TIPOS[0];

  function saidasDe(no) {
    const def = NODE_DEFS[no.tipo];
    if (!def) return [];
    return typeof def.saidas === 'function' ? def.saidas(no) : def.saidas;
  }

  // ============================================================
  // Travessia → texto narrativo (Markdown). Puro (sem DOM) — testável.
  // ============================================================
  function resolverRef(c, ref) {
    if (!ref) return null;
    // Integração: o registro central (DND.entidades) é a fonte única de resolução.
    if (g.DND.entidades && g.DND.entidades.def(ref.refTipo)) return g.DND.entidades.resolver(c, ref);
    // Fallback (tipo fora do registro): comportamento antigo.
    const def = refTipoDef(ref.refTipo);
    const col = (c && c[def.colecao]) || [];
    const ent = col.find((x) => x.id === ref.refId) || null;
    const nome = ent ? (ent.nome || ent.titulo || ref.nomeSnapshot || '(sem nome)') : (ref.nomeSnapshot || '(removido)');
    return { ent, nome, rotuloTipo: def.rotulo, removido: !ent, mestreOnly: ent ? !!ent.mestreOnly : false };
  }

  function blocoTexto(no, c, incluirSegredos) {
    const p = no.payload || {};
    switch (no.tipo) {
      case 'start': return (p.premissa || '').trim();
      case 'exposition': return (p.texto || '').trim();
      case 'dialogue-hub': return (p.npc ? `**${p.npc}:** ` : '') + (p.fala ? `"${p.fala}"` : '');
      case 'skill-check': return `**Teste:** ${p.atributo || '—'} (CD ${p.cd != null ? p.cd : '—'}).`;
      case 'combat': return `**Combate:** ${p.inimigos || '—'}${p.cr ? ` (CR ${p.cr})` : ''}${p.terreno ? ` — ${p.terreno}` : ''}.`;
      case 'random-table': return `**Rolar ${p.expr || '1d6'}.**`;
      case 'set-flag': return `> Define \`${p.variavel || '?'}\` ${p.operacao || 'definir'} ${p.valor != null ? p.valor : ''}`;
      case 'condition': return `> Se \`${p.variavel || '?'}\` ${p.comparador || '=='} ${p.valor != null ? p.valor : ''}:`;
      case 'time': return `> Passam-se ${p.quantidade != null ? p.quantidade : '?'} ${p.unidade || 'dias'}.`;
      case 'end': return `**Final (${p.categoria || 'Neutro'}):** ${(p.texto || '').trim()}`;
      case 'entity': {
        const r = resolverRef(c, no.ref);
        if (!r) return '_(entidade não vinculada)_';
        if (r.mestreOnly && !incluirSegredos) return `**${r.rotuloTipo}:** ${r.nome} _(oculto para jogadores)_`;
        let extra = '';
        if (r.ent) {
          if (no.ref.refTipo === 'npc' && r.ent.papel) extra = ` — ${r.ent.papel}`;
          else if (no.ref.refTipo === 'missao' && r.ent.descricao) extra = ` — ${r.ent.descricao}`;
        }
        return `**${r.rotuloTipo}:** ${r.nome}${extra}${r.removido ? ' _(removido)_' : ''}`;
      }
      default: return '';
    }
  }

  function tituloNodo(no) {
    const def = NODE_DEFS[no.tipo]; const p = no.payload || {};
    if (no.tipo === 'entity' && no.ref) return no.ref.nomeSnapshot || 'Entidade';
    return (p.titulo && String(p.titulo).trim()) || (def ? def.rotulo : no.tipo);
  }

  // roteiro: {nodos, arestas}; opts: {incluirSegredos}
  function compilarRoteiroMd(roteiro, campanha, opts) {
    opts = opts || {};
    const c = campanha || {};
    const nodos = (roteiro && roteiro.nodos) || [];
    const arestas = (roteiro && roteiro.arestas) || [];
    const byId = {}; nodos.forEach((n) => { byId[n.id] = n; });
    // arestas de saída agrupadas por (nó, handle)
    const outPorHandle = {}; // nodeId -> handle -> [targetId]
    arestas.forEach((a) => {
      (outPorHandle[a.de] = outPorHandle[a.de] || {});
      (outPorHandle[a.de][a.deHandle] = outPorHandle[a.de][a.deHandle] || []).push(a.para);
    });

    const linhas = [`# ${(roteiro && roteiro.nome) || 'Roteiro'}\n`];
    const visitados = new Set();

    function walk(id, depth) {
      const no = byId[id];
      if (!no) return;
      if (visitados.has(id)) { linhas.push(`${'  '.repeat(depth)}↩ _(retorna a "${tituloNodo(no)}")_\n`); return; }
      visitados.add(id);

      const nivel = Math.min(6, depth + 2);
      const txt = blocoTexto(no, c, opts.incluirSegredos);
      if (no.tipo === 'set-flag' || no.tipo === 'condition' || no.tipo === 'time') {
        if (txt) linhas.push(txt + '\n');
      } else {
        linhas.push(`${'#'.repeat(nivel)} ${tituloNodo(no)}\n`);
        if (txt) linhas.push(txt + '\n');
      }

      if (no.tipo === 'jump') {
        const alvo = byId[(no.payload || {}).alvoNodoId];
        linhas.push(`→ _(segue para: ${alvo ? tituloNodo(alvo) : '?'})_\n`);
        return;
      }

      const saidas = saidasDe(no);
      const handles = outPorHandle[id] || {};
      const portasComDestino = saidas.filter((s) => (handles[s.key] || []).length);
      if (!portasComDestino.length) return;

      if (portasComDestino.length === 1 && saidas.length === 1) {
        // caminho único, inline
        (handles[portasComDestino[0].key] || []).forEach((t) => walk(t, depth));
      } else {
        portasComDestino.forEach((porta) => {
          linhas.push(`${'#'.repeat(Math.min(6, nivel + 1))} Caminho: ${porta.rotulo}\n`);
          (handles[porta.key] || []).forEach((t) => walk(t, depth + 1));
        });
      }
    }

    const inicio = nodos.find((n) => n.tipo === 'start');
    if (inicio) walk(inicio.id, 0);
    else linhas.push('_Sem nó de Início — adicione um para gerar a ordem de leitura._\n');

    // nós não alcançados
    const orfaos = nodos.filter((n) => !visitados.has(n.id) && n.tipo !== 'start');
    if (orfaos.length) {
      linhas.push('\n---\n\n## Nós desconectados\n');
      orfaos.forEach((n) => {
        const txt = blocoTexto(n, c, opts.incluirSegredos);
        linhas.push(`- **${tituloNodo(n)}** (${(NODE_DEFS[n.tipo] || {}).rotulo || n.tipo})${txt ? ' — ' + txt.replace(/^\s*[>#]+\s*/, '') : ''}`);
      });
      linhas.push('');
    }
    return linhas.join('\n');
  }

  // ============================================================
  // Editor (DOM)
  // ============================================================
  const EDITOR = { roteiroId: null, sel: null, conn: null, zoom: 100, panX: 40, panY: 40, _app: null };

  const baixarArquivo = (nome, conteudo, mime) => g.DND.ui.baixarArquivo(nome, conteudo, mime);
  const slug = (s) => String(s || 'roteiro').replace(/[^\w\-]+/g, '_').slice(0, 40) || 'roteiro';

  function roteiroAtual(c) {
    const lista = c.roteiros || [];
    if (!lista.length) return null;
    return lista.find((r) => r.id === EDITOR.roteiroId) || lista[0];
  }

  function resumoNodo(no, c) {
    const { esc } = g.DND.ui; const p = no.payload || {};
    if (no.tipo === 'entity') {
      const r = resolverRef(c, no.ref);
      if (!r) return '<span class="ns">clique 2× para vincular uma entidade</span>';
      // Informativo (Tipo · Nome resolvido pelo registro). O cartão NÃO navega — clique
      // seleciona e dblclick edita; o "Abrir" vive no drawer do editor de entidade.
      return `<div class="ns">${esc(r.rotuloTipo)} · ${esc(r.nome)}${r.removido ? ' · <b>removida</b>' : (r.mestreOnly ? ' · oculto' : '')}</div>`;
    }
    const partes = {
      start: p.premissa, exposition: p.texto,
      'dialogue-hub': p.fala, 'skill-check': `${p.atributo || ''} · CD ${p.cd != null ? p.cd : '—'}`,
      combat: `${p.inimigos || ''}${p.cr ? ' · CR ' + p.cr : ''}`,
      'random-table': p.expr, 'set-flag': `${p.variavel || '?'} ${p.operacao || ''} ${p.valor != null ? p.valor : ''}`,
      condition: `${p.variavel || '?'} ${p.comparador || ''} ${p.valor != null ? p.valor : ''}`,
      time: `${p.quantidade != null ? p.quantidade : '?'} ${p.unidade || ''}`,
      end: p.categoria, jump: '', exp: '',
    };
    const s = partes[no.tipo];
    return s ? `<div class="ns">${esc(String(s)).slice(0, 90)}</div>` : '';
  }

  function htmlNodo(no, c) {
    const { esc } = g.DND.ui;
    const def = NODE_DEFS[no.tipo] || {};
    const saidas = saidasDe(no);
    const sel = EDITOR.sel && EDITOR.sel.tipo === 'no' && EDITOR.sel.id === no.id;
    const tit = tituloNodo(no);
    const outsH = saidas.map((s, i) => {
      const total = saidas.length;
      const topPct = total === 1 ? 50 : (100 / (total + 1)) * (i + 1);
      return `<div class="no-porta-linha" style="top:${topPct}%">
        <span class="plabel">${esc(s.rotulo)}</span>
        <span class="no-porta saida" data-no="${no.id}" data-porta="${esc(s.key)}" data-cor="${esc(s.cor)}" style="background:${s.cor}"></span>
      </div>`;
    }).join('');
    const inH = def.entradas ? `<span class="no-porta entrada" data-no="${no.id}" data-porta="in"></span>` : '';
    return `<div class="no cat-${def.categoria}${sel ? ' selecionado' : ''}" data-no="${no.id}" style="left:${no.x}px;top:${no.y}px">
      <div class="no-head" data-arrasto="${no.id}">
        <span class="no-badge">${esc(CAT_ROTULO[def.categoria] || '')}</span>
        <span class="no-ic">${def.icone || ''}</span>
      </div>
      <div class="no-body">
        <div class="nt">${esc(tit)}</div>
        ${resumoNodo(no, c)}
      </div>
      ${inH}${outsH}
    </div>`;
  }

  function render(el, App) {
    const { esc, estadoVazio } = g.DND.ui;
    const c = App.state.campanha;
    if (!c) { el.innerHTML = g.DND.ui.estadoErro('Nenhuma campanha carregada.'); return; }
    if (App.state.papel === 'jogador') {
      el.innerHTML = estadoVazio(icon('lock'), 'Visão do mestre', 'O Roteiro é uma ferramenta de planejamento do mestre.');
      return;
    }
    EDITOR._app = App;
    // default defensivo (compat: save point pré-v5 pode não ter roteiros)
    if (!Array.isArray(c.roteiros)) c.roteiros = [];
    if (!c.roteiros.length) {
      el.innerHTML = estadoVazio(icon('sparkle'), 'Nenhum roteiro ainda',
        'Um roteiro estrutura sua campanha como um grafo de cenas, testes e ramificações.',
        '<button class="btn btn-primary" id="rot-criar-primeiro">Criar roteiro</button>');
      const b = el.querySelector('#rot-criar-primeiro');
      if (b) b.onclick = () => App.commit('Criar roteiro', (cc) => { cc.roteiros = cc.roteiros || []; cc.roteiros.push(S().novoRoteiro('Enredo principal')); });
      return;
    }
    const rot = roteiroAtual(c);
    EDITOR.roteiroId = rot.id;

    const libGrupos = {};
    Object.keys(NODE_DEFS).forEach((k) => {
      const d = NODE_DEFS[k];
      (libGrupos[d.categoria] = libGrupos[d.categoria] || []).push([k, d]);
    });

    el.innerHTML = `
      <div class="linha" style="justify-content:space-between;flex-wrap:wrap;gap:var(--sp-2);margin-bottom:var(--sp-3)">
        <div class="linha" style="gap:var(--sp-2);flex-wrap:wrap;align-items:center">
          <select id="rot-sel" aria-label="Roteiro" style="min-width:150px;font-weight:bold">
            ${(c.roteiros).map((r) => `<option value="${r.id}" ${r.id === rot.id ? 'selected' : ''}>${esc(r.nome)}</option>`).join('')}
          </select>
          <button class="btn btn-sm" id="rot-novo" title="Novo roteiro">+ Roteiro</button>
          <button class="btn btn-sm btn-ghost" id="rot-renomear">Renomear</button>
          <span class="badge">${(rot.nodos || []).length} nós · ${(rot.arestas || []).length} arestas</span>
        </div>
        <div class="linha" style="gap:var(--sp-2);flex-wrap:wrap;align-items:center">
          <span class="linha" style="gap:var(--sp-1);font-size:.85rem" role="group" aria-label="Zoom">Zoom
            <button class="btn btn-sm btn-ghost" id="rot-zoom-menos">−</button>
            <b id="rot-zoom-val" style="min-width:44px;text-align:center">${EDITOR.zoom}%</b>
            <button class="btn btn-sm btn-ghost" id="rot-zoom-mais">+</button>
            <button class="btn btn-sm" id="rot-zoom-fit">Ajustar</button>
          </span>
          <button class="btn btn-sm" id="rot-json">⧉ Baixar JSON</button>
          <button class="btn btn-sm btn-primary" id="rot-md">✒ Exportar História</button>
        </div>
      </div>
      <div class="mapa-wrap">
        <div class="mapa-toolbar">
          ${Object.keys(libGrupos).map((cat) => `<div class="grupo"><h4>${esc(CAT_ROTULO[cat] || cat)}</h4>
            <div class="coluna" style="gap:var(--sp-1)">${libGrupos[cat].map(([k, d]) =>
              `<button class="no-lib-item" data-add="${k}" title="Adicionar ${esc(d.rotulo)}"><span class="sw cat-${cat}"></span>${esc(d.rotulo)}</button>`).join('')}</div></div>`).join('')}
          <div class="grupo"><h4>Seleção</h4>
            <button class="btn btn-sm" id="rot-editar" ${EDITOR.sel ? '' : 'disabled'}>Editar</button>
            <button class="btn btn-sm btn-danger" id="rot-apagar" ${EDITOR.sel ? '' : 'disabled'}>Apagar (Del)</button>
            <p class="ajuda-inline">Arraste o topo do nó para mover. Arraste de uma porta de saída até uma entrada para ligar.</p>
          </div>
        </div>
        <div class="roteiro-canvas" id="rot-canvas">
          <svg class="roteiro-edges" id="rot-edges" aria-hidden="true"></svg>
          <div class="roteiro-world" id="rot-world">
            ${(rot.nodos || []).map((n) => htmlNodo(n, c)).join('')}
          </div>
        </div>
      </div>`;

    const canvas = el.querySelector('#rot-canvas');
    const world = el.querySelector('#rot-world');
    const svg = el.querySelector('#rot-edges');
    const zoomVal = el.querySelector('#rot-zoom-val');

    function aplicarTransform() {
      world.style.transform = `translate(${EDITOR.panX}px, ${EDITOR.panY}px) scale(${EDITOR.zoom / 100})`;
    }
    aplicarTransform();

    function corAresta(a) {
      const p = el.querySelector(`.no-porta[data-no="${a.de}"][data-porta="${a.deHandle}"]`);
      return (p && p.dataset.cor) || COR.neutro;
    }
    function centro(portaEl, wr) {
      const r = portaEl.getBoundingClientRect();
      return { x: r.left + r.width / 2 - wr.left, y: r.top + r.height / 2 - wr.top };
    }
    function bezier(s, t, cor, id, cls) {
      const dx = Math.max(40, Math.abs(t.x - s.x) * 0.5);
      return `<path d="M ${s.x} ${s.y} C ${s.x + dx} ${s.y}, ${t.x - dx} ${t.y}, ${t.x} ${t.y}" stroke="${cor}" class="aresta ${cls || ''}" data-aresta="${id || ''}" fill="none"/>`;
    }
    function desenharArestas(tempTo) {
      const wr = canvas.getBoundingClientRect();
      svg.setAttribute('width', wr.width); svg.setAttribute('height', wr.height);
      svg.setAttribute('viewBox', `0 0 ${wr.width} ${wr.height}`);
      let out = '';
      for (const a of (rot.arestas || [])) {
        const sp = el.querySelector(`.no-porta[data-no="${a.de}"][data-porta="${a.deHandle}"]`);
        const tp = el.querySelector(`.no-porta.entrada[data-no="${a.para}"]`);
        if (!sp || !tp) continue; // ref pendente → aresta omitida
        const selA = EDITOR.sel && EDITOR.sel.tipo === 'aresta' && EDITOR.sel.id === a.id;
        out += bezier(centro(sp, wr), centro(tp, wr), corAresta(a), a.id, selA ? 'sel' : '');
      }
      if (EDITOR.conn && tempTo) {
        const sp = el.querySelector(`.no-porta[data-no="${EDITOR.conn.deNo}"][data-porta="${EDITOR.conn.deHandle}"]`);
        if (sp) out += bezier(centro(sp, wr), tempTo, 'var(--accent)', '', 'preview');
      }
      svg.innerHTML = out;
    }
    requestAnimationFrame(() => desenharArestas());
    setTimeout(desenharArestas, 60);

    // Seleção é estado de VISUALIZAÇÃO: atualiza o DOM cirurgicamente, sem App.render()
    // (um re-render completo reconstruiria a shell e reexecutaria a animação .conteudo → "pisca").
    function refletirSelecao() {
      el.querySelectorAll('.no').forEach((n) => n.classList.toggle('selecionado', !!(EDITOR.sel && EDITOR.sel.tipo === 'no' && EDITOR.sel.id === n.dataset.no)));
      const be = el.querySelector('#rot-editar'); if (be) be.disabled = !EDITOR.sel;
      const ba = el.querySelector('#rot-apagar'); if (ba) ba.disabled = !EDITOR.sel;
      desenharArestas();
    }
    function selecionar(sel) { EDITOR.sel = sel; refletirSelecao(); }

    // ----- topo / roteiro -----
    el.querySelector('#rot-sel').onchange = (e) => { EDITOR.roteiroId = e.target.value; EDITOR.sel = null; App.renderConteudo(); };
    el.querySelector('#rot-novo').onclick = () => {
      App.commit('Novo roteiro', (cc) => { cc.roteiros.push(S().novoRoteiro('Roteiro ' + (cc.roteiros.length + 1))); EDITOR.roteiroId = cc.roteiros[cc.roteiros.length - 1].id; });
    };
    el.querySelector('#rot-renomear').onclick = () => {
      App.modal(`<div class="modal-titulo"><h2>Renomear roteiro</h2></div>
        <label class="campo"><span class="rotulo">Nome</span><input id="rot-rn" value="${esc(rot.nome)}" maxlength="60"></label>
        <div class="linha" style="justify-content:flex-end;gap:var(--sp-2);margin-top:var(--sp-3)"><button class="btn btn-ghost" onclick="App.fecharModal()">Cancelar</button><button class="btn btn-primary" id="rot-rn-ok">Salvar</button></div>`, (m) => {
        m.querySelector('#rot-rn-ok').onclick = () => {
          const nome = m.querySelector('#rot-rn').value.trim() || 'Roteiro';
          App.commit('Renomear roteiro', (cc) => { const r = cc.roteiros.find((x) => x.id === rot.id); if (r) r.nome = nome; });
          App.fecharModal();
        };
      });
    };

    // ----- biblioteca: adicionar nó no centro do viewport -----
    el.querySelectorAll('[data-add]').forEach((b) => {
      b.onclick = () => {
        const tipo = b.dataset.add;
        const def = NODE_DEFS[tipo];
        const wr = canvas.getBoundingClientRect();
        const cx = (wr.width / 2 - EDITOR.panX) / (EDITOR.zoom / 100) - 90;
        const cy = (wr.height / 2 - EDITOR.panY) / (EDITOR.zoom / 100) - 30;
        App.commit('Adicionar nó: ' + def.rotulo, (cc) => {
          const r = cc.roteiros.find((x) => x.id === rot.id);
          const no = S().novoNodo(tipo, Math.round(cx), Math.round(cy));
          no.payload = JSON.parse(JSON.stringify(def.payloadDefault || {}));
          if (tipo === 'entity') no.ref = null;
          r.nodos.push(no);
          EDITOR.sel = { tipo: 'no', id: no.id };
          if (tipo === 'entity') EDITOR._abrirEditorAoRender = no.id;
        });
      };
    });

    // ----- seleção: editar / apagar -----
    el.querySelector('#rot-editar').onclick = () => { if (EDITOR.sel && EDITOR.sel.tipo === 'no') editarNodo(EDITOR.sel.id); };
    el.querySelector('#rot-apagar').onclick = () => apagarSelecao();

    // ----- zoom -----
    function setZoom(z, cxp, cyp) {
      const antes = EDITOR.zoom;
      EDITOR.zoom = Math.max(25, Math.min(250, Math.round(z)));
      if (EDITOR.zoom === antes) return;
      if (cxp != null) {
        const wr = canvas.getBoundingClientRect();
        const wx = (cxp - wr.left - EDITOR.panX) / (antes / 100);
        const wy = (cyp - wr.top - EDITOR.panY) / (antes / 100);
        EDITOR.panX = (cxp - wr.left) - wx * (EDITOR.zoom / 100);
        EDITOR.panY = (cyp - wr.top) - wy * (EDITOR.zoom / 100);
      }
      aplicarTransform(); if (zoomVal) zoomVal.textContent = EDITOR.zoom + '%';
      desenharArestas();
    }
    el.querySelector('#rot-zoom-menos').onclick = () => setZoom(EDITOR.zoom - 15);
    el.querySelector('#rot-zoom-mais').onclick = () => setZoom(EDITOR.zoom + 15);
    el.querySelector('#rot-zoom-fit').onclick = () => {
      const ns = rot.nodos || []; if (!ns.length) return;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      ns.forEach((n) => { minX = Math.min(minX, n.x); minY = Math.min(minY, n.y); maxX = Math.max(maxX, n.x + 200); maxY = Math.max(maxY, n.y + 140); });
      const wr = canvas.getBoundingClientRect();
      const z = Math.min(250, Math.max(25, Math.min((wr.width - 40) / (maxX - minX) * 100, (wr.height - 40) / (maxY - minY) * 100)));
      EDITOR.zoom = Math.round(z);
      EDITOR.panX = 20 - minX * (EDITOR.zoom / 100);
      EDITOR.panY = 20 - minY * (EDITOR.zoom / 100);
      aplicarTransform(); if (zoomVal) zoomVal.textContent = EDITOR.zoom + '%';
      desenharArestas();
    };
    canvas.addEventListener('wheel', (ev) => {
      if (!ev.ctrlKey) return; ev.preventDefault();
      setZoom(EDITOR.zoom * (ev.deltaY < 0 ? 1.12 : 0.9), ev.clientX, ev.clientY);
    }, { passive: false });

    // ----- ponteiro: arrastar nó, conectar, pan, selecionar -----
    let modo = null; // {tipo:'no'|'pan'|'conn', ...}
    canvas.addEventListener('pointerdown', (ev) => {
      const portaOut = ev.target.closest && ev.target.closest('.no-porta.saida');
      if (portaOut) {
        modo = { tipo: 'conn', deNo: portaOut.dataset.no, deHandle: portaOut.dataset.porta };
        EDITOR.conn = modo;
        canvas.setPointerCapture(ev.pointerId);
        ev.preventDefault(); return;
      }
      const cabeca = ev.target.closest && ev.target.closest('[data-arrasto]');
      const noEl = ev.target.closest && ev.target.closest('.no');
      if (cabeca && noEl) {
        const id = noEl.dataset.no;
        const r = rot.nodos.find((n) => n.id === id);
        modo = { tipo: 'no', id, el: noEl, moveu: false, x0: ev.clientX, y0: ev.clientY, nx: r.x, ny: r.y };
        canvas.setPointerCapture(ev.pointerId);
        ev.preventDefault(); return; // sem isto o arrasto inicia seleção de texto dos outros nós
      }
      if (noEl) { // clique no corpo do nó = selecionar (sem re-render)
        selecionar({ tipo: 'no', id: noEl.dataset.no }); return;
      }
      const pathEl = ev.target.closest && ev.target.closest('[data-aresta]');
      if (pathEl && pathEl.dataset.aresta) { selecionar({ tipo: 'aresta', id: pathEl.dataset.aresta }); return; }
      // fundo → pan (desseleciona sem re-render)
      modo = { tipo: 'pan', x0: ev.clientX, y0: ev.clientY, px: EDITOR.panX, py: EDITOR.panY, moveu: false };
      if (EDITOR.sel) { EDITOR.sel = null; refletirSelecao(); }
      canvas.setPointerCapture(ev.pointerId);
    });
    canvas.addEventListener('pointermove', (ev) => {
      if (!modo) return;
      if (modo.tipo === 'pan') {
        modo.moveu = true;
        EDITOR.panX = modo.px + (ev.clientX - modo.x0);
        EDITOR.panY = modo.py + (ev.clientY - modo.y0);
        aplicarTransform(); desenharArestas();
      } else if (modo.tipo === 'no') {
        modo.moveu = true;
        const dx = (ev.clientX - modo.x0) / (EDITOR.zoom / 100);
        const dy = (ev.clientY - modo.y0) / (EDITOR.zoom / 100);
        modo.el.style.left = Math.round(modo.nx + dx) + 'px';
        modo.el.style.top = Math.round(modo.ny + dy) + 'px';
        desenharArestas();
      } else if (modo.tipo === 'conn') {
        const wr = canvas.getBoundingClientRect();
        desenharArestas({ x: ev.clientX - wr.left, y: ev.clientY - wr.top });
      }
    });
    canvas.addEventListener('pointerup', (ev) => {
      if (!modo) return;
      const m = modo; modo = null;
      if (m.tipo === 'no') {
        if (!m.moveu) { selecionar({ tipo: 'no', id: m.id }); return; }
        const dx = (ev.clientX - m.x0) / (EDITOR.zoom / 100);
        const dy = (ev.clientY - m.y0) / (EDITOR.zoom / 100);
        App.commit('Mover nó', (cc) => {
          const r = cc.roteiros.find((x) => x.id === rot.id);
          const no = r && r.nodos.find((n) => n.id === m.id);
          if (no) { no.x = Math.round(m.nx + dx); no.y = Math.round(m.ny + dy); }
        });
      } else if (m.tipo === 'conn') {
        EDITOR.conn = null;
        const alvoPorta = document.elementFromPoint(ev.clientX, ev.clientY);
        const entrada = alvoPorta && alvoPorta.closest && alvoPorta.closest('.no-porta.entrada');
        const noAlvo = alvoPorta && alvoPorta.closest && alvoPorta.closest('.no');
        const paraId = entrada ? entrada.dataset.no : (noAlvo ? noAlvo.dataset.no : null);
        const commitou = paraId ? conectar(m.deNo, m.deHandle, paraId) : false;
        if (!commitou) desenharArestas(); // limpa o rubber-band sem re-render (no sucesso, o commit já redesenhou)
      } else if (m.tipo === 'pan') {
        // pan é só-visualização (transform já aplicado ao vivo) — sem re-render
      }
    });
    canvas.addEventListener('pointercancel', () => { modo = null; EDITOR.conn = null; });

    // abrir editor de entidade recém-criada
    if (EDITOR._abrirEditorAoRender) {
      const id = EDITOR._abrirEditorAoRender; EDITOR._abrirEditorAoRender = null;
      setTimeout(() => editarNodo(id), 0);
    }

    // ---- ações que mutam o grafo ----
    function conectar(deNo, deHandle, paraId) {
      if (deNo === paraId) { App.toast('Um nó não se liga a si mesmo.', 'erro'); return false; }
      const alvo = rot.nodos.find((n) => n.id === paraId);
      if (!alvo || !(NODE_DEFS[alvo.tipo] || {}).entradas) { App.toast('Esse nó não aceita entrada.', 'erro'); return false; }
      const dup = (rot.arestas || []).some((a) => a.de === deNo && a.deHandle === deHandle && a.para === paraId);
      if (dup) { App.toast('Essa ligação já existe.', 'erro'); return false; }
      App.commit('Conectar nós', (cc) => {
        const r = cc.roteiros.find((x) => x.id === rot.id);
        r.arestas.push(S().novaAresta(deNo, deHandle, paraId, 'in'));
      });
      return true;
    }
    function apagarSelecao() {
      const s = EDITOR.sel; if (!s) return;
      const fazer = () => {
        EDITOR.sel = null; // limpa antes do commit para o re-render já refletir a seleção vazia
        App.commit(s.tipo === 'no' ? 'Apagar nó' : 'Apagar aresta', (cc) => {
          const r = cc.roteiros.find((x) => x.id === rot.id);
          if (s.tipo === 'no') {
            r.nodos = r.nodos.filter((n) => n.id !== s.id);
            r.arestas = r.arestas.filter((a) => a.de !== s.id && a.para !== s.id); // cascade
          } else {
            r.arestas = r.arestas.filter((a) => a.id !== s.id);
          }
        });
      };
      // Confirma só quando o nó tem ligações (caso destrutivo em cascata); nó solto/aresta = direto (undoável).
      if (s.tipo === 'no') {
        const nLig = (rot.arestas || []).filter((a) => a.de === s.id || a.para === s.id).length;
        if (nLig > 0) { App.confirmar('Apagar nó', `Apagar o nó e suas ${nLig} ligaç${nLig > 1 ? 'ões' : 'ão'}?`, fazer, 'Apagar'); return; }
      }
      fazer();
    }
    EDITOR._apagar = apagarSelecao;

    function editarNodo(id) {
      const no = rot.nodos.find((n) => n.id === id);
      if (!no) return;
      const def = NODE_DEFS[no.tipo]; if (!def) return;
      if (no.tipo === 'entity') { editorEntidade(no); return; }
      const p = no.payload || {};
      const campoHtml = def.campos.map((cp) => {
        const val = p[cp.key];
        if (cp.tipo === 'textarea') return g.DND.ui.campo(cp.rotulo, `<textarea id="f-${cp.key}" rows="3" placeholder="${esc(cp.placeholder || '')}">${esc(val || '')}</textarea>`);
        if (cp.tipo === 'number') return g.DND.ui.campo(cp.rotulo, `<input type="number" id="f-${cp.key}" value="${esc(val != null ? val : '')}">`);
        if (cp.tipo === 'select') return g.DND.ui.campo(cp.rotulo, `<select id="f-${cp.key}">${cp.opcoes.map((o) => `<option ${o === val ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`);
        if (cp.tipo === 'select-nodo') return g.DND.ui.campo(cp.rotulo, `<select id="f-${cp.key}"><option value="">—</option>${rot.nodos.filter((x) => x.id !== no.id).map((x) => `<option value="${x.id}" ${x.id === val ? 'selected' : ''}>${esc(tituloNodo(x))}</option>`).join('')}</select>`);
        if (cp.tipo === 'lista') return g.DND.ui.campo(cp.rotulo, `<textarea id="f-${cp.key}" rows="4" placeholder="uma por linha">${esc((val || []).join('\n'))}</textarea>`);
        if (cp.tipo === 'faixas') return g.DND.ui.campo(cp.rotulo, `<textarea id="f-${cp.key}" rows="4" placeholder="1-3 = Rótulo">${esc((val || []).map((f) => `${f.faixa} = ${f.rotulo}`).join('\n'))}</textarea>`);
        return g.DND.ui.campo(cp.rotulo, `<input type="text" id="f-${cp.key}" value="${esc(val != null ? val : '')}">`);
      }).join('');
      App.drawer(def.rotulo, `${campoHtml}
        <div class="linha" style="justify-content:flex-end;gap:var(--sp-2);margin-top:var(--sp-3)"><button class="btn btn-ghost" onclick="App.fecharDrawer()">Cancelar</button><button class="btn btn-primary" id="f-salvar">Salvar</button></div>`, (dr) => {
        dr.querySelector('#f-salvar').onclick = () => {
          const novo = {};
          def.campos.forEach((cp) => {
            const inp = dr.querySelector(`#f-${cp.key}`); if (!inp) return;
            if (cp.tipo === 'number') novo[cp.key] = inp.value === '' ? null : Number(inp.value);
            else if (cp.tipo === 'lista') novo[cp.key] = inp.value.split('\n').map((s) => s.trim()).filter(Boolean);
            else if (cp.tipo === 'faixas') novo[cp.key] = inp.value.split('\n').map((s) => s.trim()).filter(Boolean).map((ln) => { const i = ln.indexOf('='); return { faixa: (i >= 0 ? ln.slice(0, i) : ln).trim(), rotulo: (i >= 0 ? ln.slice(i + 1) : '').trim() }; });
            else novo[cp.key] = inp.value;
          });
          App.commit('Editar nó', (cc) => {
            const r = cc.roteiros.find((x) => x.id === rot.id);
            const nn = r && r.nodos.find((n) => n.id === id);
            if (nn) nn.payload = Object.assign({}, nn.payload, novo);
          });
          App.fecharDrawer();
        };
      });
    }

    function editorEntidade(no) {
      // Picker derivado do REGISTRO central (fonte única) — inclui Mapa e Evento.
      const E = g.DND.entidades;
      const PICKER_TIPOS = ['npc', 'faccao', 'local', 'assentamento', 'reino', 'deidade', 'missao', 'mapa', 'evento'];
      const tipoAtual = (no.ref && no.ref.refTipo) || 'npc';
      const montar = (tipo) => {
        const d = E.def(tipo);
        const col = E.listaDe(c, d);
        const selId = no.ref && no.ref.refTipo === tipo ? no.ref.refId : '';
        return `${g.DND.ui.campo('Tipo', `<select id="e-tipo">${PICKER_TIPOS.map((t) => `<option value="${t}" ${t === tipo ? 'selected' : ''}>${esc(E.def(t).rotulo)}</option>`).join('')}</select>`)}
          ${g.DND.ui.campo(d.rotulo, `<select id="e-ref"><option value="">— selecione —</option>${col.map((x) => `<option value="${x.id}" ${x.id === selId ? 'selected' : ''}>${esc(E.nomeDe(x, d) || x.id)}</option>`).join('')}</select>`, col.length ? '' : `Nenhum(a) ${d.rotulo} na campanha ainda.`)}`;
      };
      const vinculoAtual = no.ref
        ? `<div class="campo"><span class="rotulo">Vínculo atual</span><div class="ref-lista">${E.refChip(no.ref.refTipo, no.ref.refId, c, { nome: no.ref.nomeSnapshot })}</div></div>`
        : '';
      App.drawer('Vincular entidade', `${vinculoAtual}<div id="e-form">${montar(tipoAtual)}</div>
        <div class="linha" style="justify-content:space-between;gap:var(--sp-2);margin-top:var(--sp-3)">
          <span>${no.ref ? `<button class="btn btn-sm" id="e-abrir">${icon('folder')} Abrir ${esc((E.def(no.ref.refTipo) || {}).rotulo || 'entidade')}</button>` : ''}</span>
          <span class="linha" style="gap:var(--sp-2)"><button class="btn btn-ghost" onclick="App.fecharDrawer()">Cancelar</button><button class="btn btn-primary" id="e-salvar">Vincular</button></span>
        </div>`, (dr) => {
        const reMontar = (tipo) => { dr.querySelector('#e-form').innerHTML = montar(tipo); ligar(); };
        function ligar() {
          dr.querySelector('#e-tipo').onchange = (ev) => reMontar(ev.target.value);
        }
        ligar();
        const ab = dr.querySelector('#e-abrir');
        if (ab) ab.onclick = () => App.abrirEntidade(no.ref.refTipo, no.ref.refId); // navegar fecha o drawer
        dr.querySelector('#e-salvar').onclick = () => {
          const tipo = dr.querySelector('#e-tipo').value;
          const refId = dr.querySelector('#e-ref').value;
          if (!refId) { App.toast('Escolha uma entidade.', 'erro'); return; }
          const d = E.def(tipo);
          const ent = E.listaDe(c, d).find((x) => x.id === refId);
          const nomeSnapshot = ent ? (E.nomeDe(ent, d) || '') : '';
          App.commit('Vincular entidade', (cc) => {
            const r = cc.roteiros.find((x) => x.id === rot.id);
            const nn = r && r.nodos.find((n) => n.id === no.id);
            if (nn) nn.ref = { refTipo: tipo, refId, nomeSnapshot, tipo: d.rotulo };
          });
          App.fecharDrawer();
        };
      });
    }

    // duplo-clique abre editor
    world.addEventListener('dblclick', (ev) => {
      const noEl = ev.target.closest && ev.target.closest('.no');
      if (noEl) editarNodo(noEl.dataset.no);
    });

    // ----- exportação -----
    el.querySelector('#rot-json').onclick = () => baixarArquivo(slug(rot.nome) + '.json', JSON.stringify(rot, null, 2), 'application/json');
    el.querySelector('#rot-md').onclick = () => {
      App.modal(`<div class="modal-titulo"><h2>Exportar História</h2></div>
        <p class="ajuda-inline">Percorre o grafo a partir do Início e gera um documento narrativo.</p>
        <div class="coluna" style="gap:var(--sp-2);margin-top:var(--sp-3)">
          <button class="btn btn-primary" id="rot-md-jog">Versão do jogador (.md)</button>
          <button class="btn" id="rot-md-mestre">Versão do mestre — com segredos (.md)</button>
          <button class="btn btn-ghost" onclick="App.fecharModal()">Cancelar</button>
        </div>`, (m) => {
        const baixar = (segredos) => { baixarArquivo(slug(rot.nome) + (segredos ? '_mestre' : '_jogador') + '.md', compilarRoteiroMd(rot, c, { incluirSegredos: segredos }), 'text/markdown'); App.fecharModal(); App.toast('História exportada.', 'ok'); };
        m.querySelector('#rot-md-jog').onclick = () => baixar(false);
        m.querySelector('#rot-md-mestre').onclick = () => baixar(true);
      });
    };
  }

  // Tecla Delete apaga a seleção (registrado uma vez).
  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', (e) => {
      if (!EDITOR._app || EDITOR._app.state.tela !== 'roteiro') return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && EDITOR.sel && EDITOR._apagar) { e.preventDefault(); EDITOR._apagar(); }
    });
  }

  g.DND.telas.roteiro = { titulo: 'Roteiro', render };
  g.DND.roteiro = { NODE_DEFS, saidasDe, compilarRoteiroMd, resolverRef };
})(typeof window !== 'undefined' ? window : globalThis);
