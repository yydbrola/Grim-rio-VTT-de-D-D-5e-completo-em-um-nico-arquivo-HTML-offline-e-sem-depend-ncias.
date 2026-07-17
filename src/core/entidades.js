/* Registro central de entidades da campanha (Fase 0 da integração).
 * Fonte única de verdade para: resolver uma referência {refTipo,refId} num objeto,
 * renderizar um "chip" clicável que abre a entidade, e navegar até ela.
 * Unifica os dois idiomas que existiam soltos (refTipo/refId do roteiro/mapas + campos xId).
 * Puro no que dá (resolver); a navegação recebe App em runtime. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};
  const esc = (s) => (g.DND.ui ? g.DND.ui.esc(s) : String(s == null ? '' : s));
  const ico = (nome, opts) => (g.icon ? g.icon(nome, opts) : '');

  // refTipo → { colecao?, lista?(c), rotulo, icone, nomeDe?(ent), abrir(App,id) }.
  // `lista` sobrepõe `colecao` quando a entidade não vive numa coleção-raiz (ex.: eventos).
  const REGISTRO = {
    // 'personagem' ainda sem chip renderizado — consumidor chega na Fase 2 (tokens de mapa;
    // atenção: tokens usam refTipo legado 'pc'/'monstro', reconciliar nomes lá).
    personagem: {
      colecao: 'personagens', rotulo: 'Personagem', icone: 'wizard',
      nomeDe: (e) => e && e.identidade && e.identidade.nome,
      abrir: (App, id) => { App.state.pcAtualId = id; App.navegar('ficha', { sub: 'combate' }); },
    },
    npc: { colecao: 'npcs', rotulo: 'NPC', icone: 'mask', abrir: (App, id) => App.navegar('npcs', { abrir: id }) },
    faccao: { colecao: 'faccoes', rotulo: 'Facção', icone: 'flag', abrir: (App, id) => App.navegar('mundo', { abrir: id, tipo: 'faccao' }) },
    local: { colecao: 'locais', rotulo: 'Local', icone: 'pin', abrir: (App, id) => App.navegar('visao-geral', { abrir: id, tipo: 'local' }) },
    assentamento: { colecao: 'assentamentos', rotulo: 'Assentamento', icone: 'village', abrir: (App, id) => App.navegar('mundo', { abrir: id, tipo: 'assentamento' }) },
    reino: { colecao: 'reinos', rotulo: 'Reino', icone: 'crown', abrir: (App, id) => App.navegar('mundo', { abrir: id, tipo: 'reino' }) },
    deidade: { colecao: 'deidades', rotulo: 'Deidade', icone: 'deity', abrir: (App, id) => App.navegar('mundo', { abrir: id, tipo: 'deidade' }) },
    missao: { colecao: 'missoes', rotulo: 'Missão', icone: 'target', abrir: (App, id) => App.navegar('missoes', { abrir: id }) },
    mapa: { colecao: 'mapas', rotulo: 'Mapa', icone: 'compass', abrir: (App, id) => App.navegar('mapas', { abrir: id }) },
    // 'evento' vira entidade de 1ª classe na Fase 3 (gatilhos no avanço de tempo) — rota já pronta.
    evento: {
      rotulo: 'Evento', icone: 'calendar',
      lista: (c) => (c && c.meta && c.meta.calendario && c.meta.calendario.eventos) || [],
      abrir: (App, id) => App.navegar('visao-geral', { abrir: id, tipo: 'evento' }),
    },
  };

  function def(refTipo) { return REGISTRO[refTipo] || null; }
  function listaDe(c, d) { return (d.lista ? d.lista(c) : (c && c[d.colecao]) || []) || []; }

  // Índice id→entidade por refTipo, construído UMA vez. Passado a resolver/refChip
  // para trocar o find() linear (O(n) por chip) por get() O(1) — mata o O(n²)/O(n³)
  // de telas que renderizam muitos chips (hub Mundo). Opcional: sem ele, cai no find.
  function indicePorId(c) {
    const idx = {};
    for (const tipo in REGISTRO) {
      const m = new Map();
      for (const e of listaDe(c, REGISTRO[tipo])) if (e && e.id) m.set(e.id, e);
      idx[tipo] = m;
    }
    return idx;
  }
  function nomeDe(ent, d) {
    if (!ent) return '';
    if (d && d.nomeDe) { const n = d.nomeDe(ent); if (n) return n; }
    return ent.nome || ent.titulo || '';
  }

  // resolve {refTipo, refId, nomeSnapshot} → { ent, nome, rotuloTipo, icone, removido, mestreOnly }.
  // Tolera alvo removido (usa nomeSnapshot). Mesma forma do antigo resolverRef do roteiro.
  function resolver(c, ref, idx) {
    if (!ref || !ref.refTipo) return null;
    const d = def(ref.refTipo);
    if (!d) return { ent: null, nome: ref.nomeSnapshot || '(?)', rotuloTipo: '?', icone: 'tag', removido: true, mestreOnly: false };
    const ent = (idx && idx[ref.refTipo] ? (idx[ref.refTipo].get(ref.refId) || null)
      : listaDe(c, d).find((x) => x.id === ref.refId)) || null;
    const nome = ent ? (nomeDe(ent, d) || ref.nomeSnapshot || '(sem nome)') : (ref.nomeSnapshot || '(removido)');
    return { ent, nome, rotuloTipo: d.rotulo, icone: d.icone, removido: !ent, mestreOnly: ent ? !!ent.mestreOnly : false };
  }

  // Chip clicável (elemento button com data-ref-abrir); o clique é tratado por delegação no shell.
  // Se a entidade sumiu, vira um span inerte. NÃO aninhar dentro de outro elemento clicável (guarda G1).
  function refChip(refTipo, id, c, opts, idx) {
    opts = opts || {};
    const r = resolver(c, { refTipo: refTipo, refId: id, nomeSnapshot: opts.nome }, idx);
    const d = def(refTipo);
    const glifo = ico(d ? d.icone : 'tag');
    const nome = esc((r && r.nome) || opts.nome || '(?)');
    if (!r || r.removido) {
      return `<span class="ref-chip ref-chip--removido" title="Entidade removida">${glifo} ${nome}</span>`;
    }
    return `<button type="button" class="ref-chip" data-ref-abrir data-ref-tipo="${esc(refTipo)}" data-ref-id="${esc(id)}" title="Abrir ${esc(r.rotuloTipo)}">${glifo} ${nome}</button>`;
  }

  g.DND.entidades = { REGISTRO, def, resolver, refChip, nomeDe, listaDe, indicePorId };
})(typeof window !== 'undefined' ? window : globalThis);
