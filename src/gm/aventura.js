/* "Gerar Aventura Inicial": IA (ou fallback determinístico) popula a campanha do mestre
 * com uma aventura coerente e INTERLIGADA — premissa + locais + NPCs + missões (+ facção).
 * Preview editável; inserção num único App.commit; a IA só toca campos NARRATIVOS.
 * Núcleo puro (_sanitizar/_gerarFallback/_aplicar) sem DOM/commit — testável no QG. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};
  const S = () => g.DND.state;
  const T = () => (g.DND_DATA && g.DND_DATA.tabelas) || {};

  const TAMANHOS = {
    enxuta: { locais: 2, npcs: 3, missoes: 1, faccao: false },
    media: { locais: 3, npcs: 5, missoes: 2, faccao: true },
    completa: { locais: 4, npcs: 7, missoes: 3, faccao: true },
  };
  const TONS = [
    { id: 'heroico', rotulo: 'Heroico' }, { id: 'sombrio', rotulo: 'Sombrio' },
    { id: 'intriga', rotulo: 'Intriga política' }, { id: 'exploracao', rotulo: 'Exploração' },
    { id: 'misterio', rotulo: 'Mistério' },
  ];
  const ATITUDES_FAC = ['aliada', 'neutra', 'hostil'];
  const TIPOS_FAC = ['guilda', 'culto', 'casa nobre', 'templo', 'ordem', 'exercito', 'governo', 'seita'];
  const PAPEIS = ['taverneiro(a)', 'guarda', 'mercador(a)', 'sacerdote(a)', 'nobre', 'artesão(ã)', 'informante', 'curandeiro(a)', 'capitão(ã)', 'erudito(a)', 'contrabandista', 'andarilho(a)'];

  const txt = (s) => String(s == null ? '' : s).trim();
  function mkKeyer() { let n = 0; return () => 'k' + (++n); }

  // ---- Sanitização (puro): normaliza/clampa/valida um draft montado (IA ou fallback) ----
  // Preserva _key existentes; clampa tamanhos e enums; descarta itens sem nome/título;
  // anula referências (localKey/npcKeys) que não apontam para itens presentes.
  function _sanitizar(draft, tam) {
    draft = draft || {}; tam = tam || {};
    let seq = 0; const chave = (k) => k || ('s' + (++seq)); // fallback de chave para itens sem _key
    const d = {
      tema: txt(draft.tema), tom: txt(draft.tom),
      titulo: txt(draft.titulo).slice(0, 80), premissa: txt(draft.premissa),
      locais: [], faccao: null, npcs: [], missoes: [],
    };
    (draft.locais || []).forEach((l) => {
      const nome = txt(l && l.nome); if (!nome) return;
      d.locais.push({ _key: chave(l._key), nome: nome.slice(0, 60), descricao: txt(l.descricao), notas: txt(l.notas) });
    });
    if (tam.locais) d.locais = d.locais.slice(0, tam.locais);
    const locKeys = {}; d.locais.forEach((l) => { locKeys[l._key] = true; });

    if (draft.faccao && txt(draft.faccao.nome)) {
      const f = draft.faccao;
      d.faccao = {
        nome: txt(f.nome).slice(0, 60), objetivo: txt(f.objetivo), notas: txt(f.notas),
        tipo: TIPOS_FAC.indexOf(txt(f.tipo)) >= 0 ? txt(f.tipo) : 'guilda',
        atitude: ATITUDES_FAC.indexOf(txt(f.atitude)) >= 0 ? txt(f.atitude) : 'neutra',
      };
    }
    (draft.npcs || []).forEach((n) => {
      const nome = txt(n && n.nome); if (!nome) return;
      const lk = (n.localKey && locKeys[n.localKey]) ? n.localKey : null;
      d.npcs.push({ _key: chave(n._key), nome: nome.slice(0, 60), papel: txt(n.papel), voz: txt(n.voz), segredos: txt(n.segredos), notas: txt(n.notas), localKey: lk, naFaccao: !!n.naFaccao && !!d.faccao });
    });
    if (tam.npcs) d.npcs = d.npcs.slice(0, tam.npcs);
    const npcKeys = {}; d.npcs.forEach((n) => { npcKeys[n._key] = true; });

    (draft.missoes || []).forEach((m) => {
      const titulo = txt(m && m.titulo); if (!titulo) return;
      const lk = (m.localKey && locKeys[m.localKey]) ? m.localKey : null;
      const nk = (m.npcKeys || []).filter((k) => npcKeys[k]);
      const objs = (m.objetivos || []).map(txt).filter(Boolean).slice(0, 6);
      d.missoes.push({ _key: chave(m._key), titulo: titulo.slice(0, 80), descricao: txt(m.descricao), objetivos: objs, recompensa: txt(m.recompensa), localKey: lk, npcKeys: nk });
    });
    if (tam.missoes) d.missoes = d.missoes.slice(0, tam.missoes);
    return d;
  }

  // ---- Fallback determinístico (sem IA): monta um draft coerente das tabelas + PRNG ----
  function nomePessoa(rng, tb) {
    const nm = tb.nomes || {};
    const culturas = Object.keys(nm);
    const cult = culturas.length ? nm[rng.pick(culturas)] : null;
    if (!cult) return 'Fulano de Tal';
    const gen = rng.chance(0.5) ? 'fem' : 'masc';
    const primeiro = rng.pick(cult[gen] || cult.masc || ['Alden']);
    const familia = rng.pick(cult.familia || ['']);
    return (primeiro + ' ' + familia).trim();
  }
  function _gerarFallback(rng, opts) {
    const tam = TAMANHOS[(opts && opts.tamanho)] || TAMANHOS.media;
    const tb = T();
    const nk = mkKeyer();
    const tensao = (tb.reinos && tb.reinos.tensoes && rng.pick(tb.reinos.tensoes)) || 'Uma ameaça cresce nas sombras da região.';
    const rumor = (tb.rumores && rng.pick(tb.rumores)) || 'Dizem que algo se move onde não deveria.';
    const lugarBase = (tb.reinos && tb.reinos.lugares && rng.pick(tb.reinos.lugares)) || 'Corvim';
    const d = {
      tema: txt(opts && opts.tema), tom: txt(opts && opts.tom),
      titulo: 'Sombras sobre ' + lugarBase,
      premissa: tensao + ' ' + rumor,
      locais: [], faccao: null, npcs: [], missoes: [],
    };
    // Locais: alterna nomes de lugar (assentamentos) e tavernas.
    const lugares = rng.shuffle((tb.reinos && tb.reinos.lugares) || ['Corvim', 'Eldras', 'Tharen', 'Vok']);
    const tavs = rng.shuffle((tb.tavernas && tb.tavernas.nomes) || ['O Javali Dourado', 'A Caneca Rachada']);
    for (let i = 0; i < tam.locais; i++) {
      if (i % 2 === 0) d.locais.push({ _key: nk(), nome: lugares[(i / 2) | 0] || ('Vilarejo ' + (i + 1)), descricao: 'Um assentamento marcado pelas tensões da região.', notas: '' });
      else d.locais.push({ _key: nk(), nome: tavs[(i / 2) | 0] || ('Taverna ' + (i + 1)), descricao: 'Uma taverna onde rumores e problemas se encontram.', notas: '' });
    }
    // Facção (Média/Completa).
    if (tam.faccao) {
      const alcunha = rng.pick(['A Mão', 'A Ordem', 'A Irmandade', 'A Liga', 'A Corte', 'O Círculo']);
      const cognome = rng.pick(['Escarlate', 'Cinzenta', 'do Véu', 'de Ferro', 'Dourada', 'das Sombras']);
      d.faccao = { nome: alcunha + ' ' + cognome, objetivo: 'Aumentar sua influência aproveitando o caos: ' + tensao.toLowerCase(), tipo: rng.pick(TIPOS_FAC), atitude: rng.pick(ATITUDES_FAC), notas: '' };
    }
    // NPCs: nome + papel + traço/mania/objetivo (→notas) + segredo; ligados a um local.
    const tracos = tb.tracosNpc || ['Fala pouco e observa muito.'];
    const manias = tb.manias || ['Tamborila os dedos quando mente.'];
    const objetivos = tb.objetivos || ['Quer pagar uma dívida antiga.'];
    const segredos = tb.segredos || ['Esconde um passado que voltou a caçá-lo.'];
    for (let i = 0; i < tam.npcs; i++) {
      const local = d.locais.length ? rng.pick(d.locais) : null;
      d.npcs.push({
        _key: nk(), nome: nomePessoa(rng, tb), papel: rng.pick(PAPEIS),
        voz: '', segredos: rng.pick(segredos),
        notas: rng.pick(tracos) + ' ' + rng.pick(manias) + ' Objetivo: ' + rng.pick(objetivos),
        localKey: local ? local._key : null, naFaccao: !!(d.faccao && i === 0),
      });
    }
    // Missões: gancho + rumor; ligadas a um local e a 1–2 NPCs.
    const ganchos = tb.ganchosBackstory || ['Alguém pede ajuda com um problema que é maior do que parece.'];
    for (let i = 0; i < tam.missoes; i++) {
      const local = d.locais.length ? rng.pick(d.locais) : null;
      const npcsMissao = rng.shuffle(d.npcs).slice(0, Math.min(2, d.npcs.length)).map((n) => n._key);
      d.missoes.push({
        _key: nk(), titulo: rng.pick(['O Preço do Silêncio', 'Dívida de Sangue', 'A Última Encomenda', 'O Sino Afundado', 'Fumaça sobre o Vale', 'A Carta que Não Chegou']),
        descricao: rng.pick(ganchos) + ' ' + rumor,
        objetivos: ['Descobrir quem está por trás disso', 'Decidir o que fazer com a verdade'],
        recompensa: rng.pick(['Ouro e o favor de um poderoso', 'Um item incomum e uma nova pista', 'Reputação — e um inimigo a menos']),
        localKey: local ? local._key : null, npcKeys: npcsMissao,
      });
    }
    return _sanitizar(d, tam);
  }

  // ---- Inserção PURA (muta a campanha; sem commit/render — testável no QG) ----
  // Resolve _key→id real; nunca toca campos mecânicos (statBlock fica no default da factory).
  function _aplicar(cc, draft) {
    const st = S();
    if (draft.premissa && !cc.meta.premissa) cc.meta.premissa = draft.premissa;
    const locId = {};
    (draft.locais || []).forEach((l) => {
      const o = st.novoLocal(); o.nome = l.nome; o.descricao = l.descricao; o.notas = l.notas || '';
      cc.locais = cc.locais || []; cc.locais.push(o); locId[l._key] = o.id;
    });
    let facId = null;
    if (draft.faccao) {
      const f = draft.faccao;
      const nova = { id: st.uid('fac'), nome: f.nome, objetivo: f.objetivo || '', atitude: f.atitude || 'neutra', tipo: f.tipo || 'guilda', poder: { influencia: 50, recursos: 'modesto', alcance: 'local' }, hierarquia: [], reputacao: {}, deidadeId: null, localBaseId: null, notas: f.notas || '' };
      cc.faccoes = cc.faccoes || []; cc.faccoes.push(nova); facId = nova.id;
    }
    const npcId = {};
    (draft.npcs || []).forEach((n) => {
      const o = st.novoNpc(); o.nome = n.nome; o.papel = n.papel || ''; o.notasVoz = n.voz || ''; o.segredos = n.segredos || ''; o.notas = n.notas || '';
      o.localId = (n.localKey && locId[n.localKey]) || null;
      o.faccaoId = (n.naFaccao && facId) ? facId : null;
      cc.npcs = cc.npcs || []; cc.npcs.push(o); npcId[n._key] = o.id;
    });
    (draft.missoes || []).forEach((m) => {
      const o = st.novaMissao(); o.titulo = m.titulo; o.descricao = m.descricao || ''; o.recompensa = m.recompensa || '';
      o.objetivos = (m.objetivos || []).map((tt) => ({ texto: tt, feito: false }));
      o.localId = (m.localKey && locId[m.localKey]) || null;
      o.npcIds = (m.npcKeys || []).map((k) => npcId[k]).filter(Boolean);
      cc.missoes = cc.missoes || []; cc.missoes.push(o);
    });
    return { locais: (draft.locais || []).length, faccoes: draft.faccao ? 1 : 0, npcs: (draft.npcs || []).length, missoes: (draft.missoes || []).length };
  }

  // ---- Geração por IA (estágios encadeados, cancelável) ----
  const SIS_AVENTURA = 'Você é um assistente de mestre de RPG de fantasia (D&D 5e), escrevendo em português do Brasil. '
    + 'Crie APENAS conteúdo narrativo (nomes, descrições, ganchos, história, segredos) — NUNCA números, CA, PV, CR, dados ou regras mecânicas. '
    + 'Seja evocativo e conciso. Responda SEMPRE apenas com o JSON pedido, sem texto fora dele.';

  function acharPorNome(lista, nome) {
    const n = txt(nome).toLowerCase(); if (!n) return null;
    const f = lista.find((x) => x.nome.toLowerCase() === n) || lista.find((x) => x.nome.toLowerCase().indexOf(n) >= 0 || n.indexOf(x.nome.toLowerCase()) >= 0);
    return f ? f._key : null;
  }

  // Cada estágio muta `d` (adiciona itens já com _key e refs resolvidas). `chamar` lança em erro.
  const ESTAGIOS = {
    async premissa(d, ctx, tam, nk, etapa) {
      const j = await etapa(ctx.base + ' Escreva a premissa de uma aventura inicial jogável (2–3 frases) e um título curto e evocativo. JSON: {"titulo":"...","premissa":"..."}', 300);
      if (j) { if (txt(j.titulo)) d.titulo = txt(j.titulo); if (txt(j.premissa)) d.premissa = txt(j.premissa); }
    },
    async locais(d, ctx, tam, nk, etapa) {
      const j = await etapa(ctx.full + ` Liste ${tam.locais} locais marcantes e distintos desta aventura (cada um: nome + 1–2 frases de descrição sensorial). JSON: {"locais":[{"nome":"...","descricao":"..."}]}`, 800);
      (j && j.locais || []).forEach((l) => { if (txt(l && l.nome)) d.locais.push({ _key: nk(), nome: txt(l.nome), descricao: txt(l.descricao), notas: '' }); });
    },
    async npcs(d, ctx, tam, nk, etapa) {
      const nomes = d.locais.map((l) => l.nome).join(', ') || '(nenhum)';
      const j = await etapa(ctx.full + ` Locais disponíveis: ${nomes}. Crie ${tam.npcs} NPCs vivos (nome; papel; voz/maneirismo; um segredo; e "local" = o nome EXATO de um dos locais onde ele costuma estar). JSON: {"npcs":[{"nome":"...","papel":"...","voz":"...","segredos":"...","local":"..."}]}`, 900);
      (j && j.npcs || []).forEach((n) => { if (txt(n && n.nome)) d.npcs.push({ _key: nk(), nome: txt(n.nome), papel: txt(n.papel), voz: txt(n.voz), segredos: txt(n.segredos), notas: '', localKey: acharPorNome(d.locais, n.local), naFaccao: false }); });
    },
    async missoes(d, ctx, tam, nk, etapa) {
      const nl = d.locais.map((l) => l.nome).join(', '); const nn = d.npcs.map((n) => n.nome).join(', ');
      const j = await etapa(ctx.full + ` Locais: ${nl}. NPCs: ${nn}. Crie ${tam.missoes} missão(ões) (título; descrição/gancho; 2–3 objetivos; recompensa; "local" = nome exato de um local; "npcs" = lista de nomes exatos de NPCs envolvidos). JSON: {"missoes":[{"titulo":"...","descricao":"...","objetivos":["..."],"recompensa":"...","local":"...","npcs":["..."]}]}`, 900);
      (j && j.missoes || []).forEach((m) => { if (txt(m && m.titulo)) d.missoes.push({ _key: nk(), titulo: txt(m.titulo), descricao: txt(m.descricao), objetivos: (m.objetivos || []).map(txt).filter(Boolean), recompensa: txt(m.recompensa), localKey: acharPorNome(d.locais, m.local), npcKeys: (m.npcs || []).map((nm) => acharPorNome(d.npcs, nm)).filter(Boolean) }); });
    },
    async faccao(d, ctx, tam, nk, etapa) {
      const j = await etapa(ctx.full + ' Crie UMA facção relevante para a aventura. "tipo" ∈ {guilda,culto,casa nobre,templo,ordem,exercito,governo,seita}; "atitude" ∈ {aliada,neutra,hostil}. JSON: {"nome":"...","objetivo":"...","tipo":"...","atitude":"...","notas":"..."}', 400);
      if (j && txt(j.nome)) d.faccao = { nome: txt(j.nome), objetivo: txt(j.objetivo), tipo: txt(j.tipo), atitude: txt(j.atitude), notas: txt(j.notas) };
    },
  };

  function fazerEtapa(opts) {
    const prov = g.DND.aiProvider, pj = g.DND.aiPrompts.parseJson;
    return async (userMsg, maxTok) => {
      const r = await prov.chamar([{ role: 'system', content: SIS_AVENTURA }, { role: 'user', content: userMsg }], { max_tokens: maxTok, temperature: 0.9 });
      return pj(r);
    };
  }
  function ctxDe(opts, d) {
    // Tema/tom vêm de input do usuário — truncar (texto gigante estoura o budget do prompt).
    const base = `Tema: "${txt(opts.tema).slice(0, 400) || 'aventura de fantasia'}". Tom: ${txt(opts.tom).slice(0, 100) || 'heroico'}.`;
    return { base: base, full: base + (d.premissa ? ' Premissa: "' + txt(d.premissa).slice(0, 600) + '".' : '') };
  }

  // Geração completa por IA. onProgresso(msg); token = {cancelado:bool}. Retorna draft ou null (cancelado).
  async function gerar(opts, onProgresso, token) {
    const tam = TAMANHOS[opts && opts.tamanho] || TAMANHOS.media;
    const nk = mkKeyer(); const etapa = fazerEtapa(opts);
    const prog = (m) => { if (onProgresso) onProgresso(m); };
    const vivo = () => !token || !token.cancelado;
    const d = { tema: txt(opts.tema), tom: txt(opts.tom), titulo: '', premissa: '', locais: [], faccao: null, npcs: [], missoes: [] };
    const ordem = ['premissa', 'locais', 'npcs', 'missoes'];
    if (tam.faccao) ordem.push('faccao');
    const rotulos = { premissa: 'Premissa', locais: 'Locais', npcs: 'NPCs', missoes: 'Missões', faccao: 'Facção' };
    for (const et of ordem) {
      if (!vivo()) return null;
      prog(rotulos[et] + '…');
      try { await ESTAGIOS[et](d, ctxDe(opts, d), tam, nk, etapa); }
      catch (e) { prog(rotulos[et] + ' falhou (' + (e && e.message || 'erro') + ') — pode preencher/regenerar à mão.'); }
    }
    if (!vivo()) return null;
    return _sanitizar(d, tam);
  }

  // Regenera UMA seção de um draft existente (preview). Retorna o draft re-sanitizado.
  async function regenerarSecao(draft, secao, opts, token) {
    if (!ESTAGIOS[secao]) return draft;
    const tam = TAMANHOS[opts && opts.tamanho] || TAMANHOS.media;
    const nk = mkKeyer(); // novas chaves (evita colisão com as existentes de outras seções)
    const etapa = fazerEtapa(opts);
    const d = { tema: draft.tema, tom: draft.tom, titulo: draft.titulo, premissa: draft.premissa, locais: draft.locais.slice(), faccao: draft.faccao, npcs: draft.npcs.slice(), missoes: draft.missoes.slice() };
    // limpa a seção-alvo antes de regenerar
    if (secao === 'locais') d.locais = [];
    else if (secao === 'npcs') d.npcs = [];
    else if (secao === 'missoes') d.missoes = [];
    else if (secao === 'faccao') d.faccao = null;
    try { await ESTAGIOS[secao](d, ctxDe(opts, d), tam, nk, etapa); }
    catch (e) { if (token) token._erro = e && e.message; }
    if (token && token.cancelado) return draft;
    return _sanitizar(d, tam); // _sanitizar anula refs órfãs (ex.: npc apontando a local regenerado)
  }

  // ---- Inserção com App (um único commit) ----
  function inserir(App, draft) {
    const clean = _sanitizar(draft, {}); // normaliza/valida refs; sem clamp (mantém itens do usuário)
    if (!clean.locais.length && !clean.npcs.length && !clean.missoes.length && !clean.faccao && !clean.premissa) { App.toast('Nada para inserir — gere ou preencha algo.', 'erro'); return; }
    let resumo = {};
    App.commit('Gerar aventura inicial', (cc) => { resumo = _aplicar(cc, clean); });
    rascunho = null;
    App.fecharModal();
    App.toast((g.icon ? g.icon('sparkle') : '✨') + ' Aventura inserida: ' + resumo.locais + ' locais · ' + resumo.npcs + ' NPCs · ' + resumo.missoes + ' missões.', 'ok');
    App.navegar('visao-geral');
  }

  // ---- Modal + preview EDITÁVEL ----
  let rascunho = null;       // draft persistente (sobrevive ao Esc/fechar)
  let opts = { tema: '', tom: 'heroico', tamanho: 'media', usarIA: true };
  let etapaAtual = 'config'; // 'config' | 'gerando' | 'preview'
  let token = null;

  function abrir(App) {
    const esc = g.DND.ui.esc, icon = g.icon;
    const iaOk = !!(g.DND.aiProvider && g.DND.aiProvider.ativa());
    if (etapaAtual === 'gerando') etapaAtual = rascunho ? 'preview' : 'config';
    opts.usarIA = iaOk;
    App.modal(`<div class="modal-titulo"><h2>${icon('sparkle')} Gerar aventura inicial</h2>
      <button class="btn btn-ghost btn-icon" aria-label="Fechar" onclick="App.fecharModal()">${icon('close')}</button></div>
      <div id="av-corpo"></div>`, (m) => { pintar(App, m); });

    function pintar(App2, m) {
      const corpo = m.querySelector('#av-corpo'); if (!corpo) return;
      if (etapaAtual === 'preview' && rascunho) pintarPreview(App2, corpo);
      else pintarConfig(App2, corpo);
    }

    function pintarConfig(App2, corpo) {
      corpo.innerHTML = `
        ${g.DND.ui.campo('Tema', `<input type="text" id="av-tema" value="${esc(opts.tema)}" placeholder="ex.: um pântano amaldiçoado e um sino que chama os mortos">`)}
        <div class="grid-2">
          ${g.DND.ui.campo('Tom', `<select id="av-tom">${TONS.map((t) => `<option value="${t.id}" ${opts.tom === t.id ? 'selected' : ''}>${esc(t.rotulo)}</option>`).join('')}</select>`)}
          ${g.DND.ui.campo('Tamanho', `<select id="av-tam"><option value="enxuta" ${opts.tamanho === 'enxuta' ? 'selected' : ''}>Enxuta (2 locais · 3 NPCs · 1 missão)</option><option value="media" ${opts.tamanho === 'media' ? 'selected' : ''}>Média (3 · 5 · 2 + facção)</option><option value="completa" ${opts.tamanho === 'completa' ? 'selected' : ''}>Completa (4 · 7 · 3 + facção)</option></select>`)}
        </div>
        <label class="linha" style="gap:var(--sp-2);margin:6px 0"><input type="checkbox" id="av-ia" ${opts.usarIA ? 'checked' : ''} ${iaOk ? '' : 'disabled'}> Usar IA ${iaOk ? '' : '<span class="ajuda-inline">— configure a IA no menu, ou gere sem IA (tabelas).</span>'}</label>
        <div id="av-prog" class="ajuda-inline" style="min-height:1.2em"></div>
        <div class="linha" style="justify-content:space-between;margin-top:var(--sp-3)">
          <span>${rascunho ? '<button class="btn" id="av-continuar">Continuar rascunho →</button>' : ''}</span>
          <button class="btn btn-primary" id="av-gerar">${icon('d20')} Gerar</button>
        </div>`;
      const setOpts = () => {
        opts.tema = corpo.querySelector('#av-tema').value;
        opts.tom = corpo.querySelector('#av-tom').value;
        opts.tamanho = corpo.querySelector('#av-tam').value;
        opts.usarIA = corpo.querySelector('#av-ia').checked;
      };
      const cont = corpo.querySelector('#av-continuar');
      if (cont) cont.onclick = () => { etapaAtual = 'preview'; pintar(App2, corpo.closest('.modal') || corpo.parentElement); };
      corpo.querySelector('#av-gerar').onclick = async () => {
        setOpts();
        etapaAtual = 'gerando'; token = { cancelado: false };
        const prog = corpo.querySelector('#av-prog');
        const gbtn = corpo.querySelector('#av-gerar'); if (gbtn) gbtn.disabled = true;
        const setProg = (msg) => { const p = document.getElementById('av-prog'); if (p) p.textContent = msg; };
        try {
          if (opts.usarIA && iaOk) {
            setProg('Gerando com IA…');
            const d = await gerar(opts, setProg, token);
            if (!token || token.cancelado) return; // cancelado/fechado
            if (!d) return;
            rascunho = d;
          } else {
            rascunho = _gerarFallback(g.DND.prng.liveRng(), opts);
          }
          etapaAtual = 'preview';
          const cc = document.getElementById('av-corpo');
          if (cc) pintarPreview(App2, cc); // só redesenha se o modal ainda está aberto
        } catch (e) {
          setProg('Falha: ' + (e && e.message || 'erro'));
          etapaAtual = 'config';
          if (gbtn) gbtn.disabled = false;
        }
      };
    }

    function selLocais(sel) {
      return `<option value="">— nenhum —</option>${rascunho.locais.map((l) => `<option value="${esc(l._key)}" ${sel === l._key ? 'selected' : ''}>${esc(l.nome)}</option>`).join('')}`;
    }
    function pintarPreview(App2, corpo) {
      const d = rascunho;
      corpo.innerHTML = `
        <div class="card" style="margin-bottom:var(--sp-2)">
          ${g.DND.ui.campo('Título', `<input type="text" id="av-titulo" value="${esc(d.titulo)}">`)}
          ${g.DND.ui.campo('Premissa', `<textarea id="av-premissa" rows="2">${esc(d.premissa)}</textarea>`)}
        </div>
        <div class="card" style="margin-bottom:var(--sp-2)"><div class="card-titulo"><h3>${icon('pin')} Locais (${d.locais.length})</h3><span><button class="btn btn-sm" data-av-add="local">${icon('plus')} Adicionar</button>${opts.usarIA && iaOk ? `<button class="btn btn-sm btn-ghost" data-av-regen="locais">${icon('d20')} Regenerar</button>` : ''}</span></div><div id="av-locais"></div></div>
        <div class="card" style="margin-bottom:var(--sp-2)"><div class="card-titulo"><h3>${icon('flag')} Facção</h3><span>${d.faccao ? '' : '<button class="btn btn-sm" data-av-add="faccao">' + icon('plus') + ' Adicionar</button>'}${opts.usarIA && iaOk ? `<button class="btn btn-sm btn-ghost" data-av-regen="faccao">${icon('d20')} Regenerar</button>` : ''}</span></div><div id="av-faccao"></div></div>
        <div class="card" style="margin-bottom:var(--sp-2)"><div class="card-titulo"><h3>${icon('mask')} NPCs (${d.npcs.length})</h3><span><button class="btn btn-sm" data-av-add="npc">${icon('plus')} Adicionar</button>${opts.usarIA && iaOk ? `<button class="btn btn-sm btn-ghost" data-av-regen="npcs">${icon('d20')} Regenerar</button>` : ''}</span></div><div id="av-npcs"></div></div>
        <div class="card" style="margin-bottom:var(--sp-2)"><div class="card-titulo"><h3>${icon('target')} Missões (${d.missoes.length})</h3><span><button class="btn btn-sm" data-av-add="missao">${icon('plus')} Adicionar</button>${opts.usarIA && iaOk ? `<button class="btn btn-sm btn-ghost" data-av-regen="missoes">${icon('d20')} Regenerar</button>` : ''}</span></div><div id="av-missoes"></div></div>
        <div class="linha" style="justify-content:space-between;margin-top:var(--sp-2)">
          <button class="btn btn-ghost" id="av-voltar">← Config</button>
          <span class="linha" style="gap:var(--sp-2)"><button class="btn btn-danger btn-sm" id="av-descartar">${icon('trash')} Descartar</button>
          <button class="btn btn-primary" id="av-inserir">${icon('save')} Inserir na campanha</button></span>
        </div>`;
      // Premissa/título
      corpo.querySelector('#av-titulo').oninput = (e) => { d.titulo = e.target.value; };
      corpo.querySelector('#av-premissa').oninput = (e) => { d.premissa = e.target.value; };
      // Locais
      corpo.querySelector('#av-locais').innerHTML = d.locais.map((l) => `<div class="linha" style="gap:var(--sp-2);align-items:flex-start;margin-bottom:var(--sp-2)" data-lk="${esc(l._key)}">
        <div style="flex:1"><input type="text" data-f="nome" value="${esc(l.nome)}" placeholder="Nome do local" style="width:100%;font-weight:600"><textarea data-f="descricao" rows="2" placeholder="Descrição" style="width:100%;margin-top:2px">${esc(l.descricao)}</textarea></div>
        <button class="btn btn-sm btn-ghost" data-av-rm="local" title="Remover">${icon('close')}</button></div>`).join('') || '<p class="ajuda-inline">Nenhum local.</p>';
      // Facção
      corpo.querySelector('#av-faccao').innerHTML = d.faccao ? `<div class="linha" style="gap:var(--sp-2);align-items:flex-start" data-fac="1">
        <div style="flex:1"><input type="text" data-f="nome" value="${esc(d.faccao.nome)}" placeholder="Nome" style="width:100%;font-weight:600">
        <div class="grid-2" style="margin-top:2px"><select data-f="tipo">${TIPOS_FAC.map((t) => `<option value="${t}" ${d.faccao.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select><select data-f="atitude">${ATITUDES_FAC.map((a) => `<option value="${a}" ${d.faccao.atitude === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
        <textarea data-f="objetivo" rows="2" placeholder="Objetivo" style="width:100%;margin-top:2px">${esc(d.faccao.objetivo)}</textarea></div>
        <button class="btn btn-sm btn-ghost" data-av-rm="faccao" title="Remover">${icon('close')}</button></div>` : '<p class="ajuda-inline">Sem facção.</p>';
      // NPCs
      corpo.querySelector('#av-npcs').innerHTML = d.npcs.map((n) => `<div class="linha" style="gap:var(--sp-2);align-items:flex-start;margin-bottom:var(--sp-2);border-bottom:1px solid var(--border);padding-bottom:6px" data-nk="${esc(n._key)}">
        <div style="flex:1">
          <div class="linha" style="gap:var(--sp-2)"><input type="text" data-f="nome" value="${esc(n.nome)}" placeholder="Nome" style="flex:1;font-weight:600"><input type="text" data-f="papel" value="${esc(n.papel)}" placeholder="Papel" style="flex:1"></div>
          <div class="linha" style="gap:var(--sp-2);margin-top:2px;align-items:center"><span class="ajuda-inline">Local:</span><select data-f="localKey">${selLocais(n.localKey)}</select>${d.faccao ? `<label class="linha" style="gap:var(--sp-1)"><input type="checkbox" data-f="naFaccao" ${n.naFaccao ? 'checked' : ''}> na facção</label>` : ''}</div>
          <textarea data-f="segredos" rows="1" placeholder="Segredo" style="width:100%;margin-top:2px">${esc(n.segredos)}</textarea>
          <textarea data-f="notas" rows="1" placeholder="Voz / notas" style="width:100%;margin-top:2px">${esc(n.notas)}</textarea>
        </div><button class="btn btn-sm btn-ghost" data-av-rm="npc" title="Remover">${icon('close')}</button></div>`).join('') || '<p class="ajuda-inline">Nenhum NPC.</p>';
      // Missões
      corpo.querySelector('#av-missoes').innerHTML = d.missoes.map((m) => `<div style="margin-bottom:var(--sp-2);border-bottom:1px solid var(--border);padding-bottom:6px" data-mk="${esc(m._key)}">
        <div class="linha" style="gap:var(--sp-2);align-items:flex-start"><input type="text" data-f="titulo" value="${esc(m.titulo)}" placeholder="Título" style="flex:1;font-weight:600"><button class="btn btn-sm btn-ghost" data-av-rm="missao" title="Remover">${icon('close')}</button></div>
        <textarea data-f="descricao" rows="2" placeholder="Gancho / descrição" style="width:100%;margin-top:2px">${esc(m.descricao)}</textarea>
        <textarea data-f="objetivos" rows="2" placeholder="Objetivos (um por linha)" style="width:100%;margin-top:2px">${esc((m.objetivos || []).join('\n'))}</textarea>
        <div class="linha" style="gap:var(--sp-2);margin-top:2px;align-items:center"><span class="ajuda-inline">Local:</span><select data-f="localKey">${selLocais(m.localKey)}</select><input type="text" data-f="recompensa" value="${esc(m.recompensa)}" placeholder="Recompensa" style="flex:1"></div>
        <div class="linha" style="flex-wrap:wrap;gap:var(--sp-1);margin-top:var(--sp-1)">${d.npcs.map((n) => `<button type="button" class="badge" data-av-npctog="${esc(n._key)}" aria-pressed="${(m.npcKeys || []).indexOf(n._key) >= 0}" style="cursor:pointer;${(m.npcKeys || []).indexOf(n._key) >= 0 ? '' : 'opacity:.4'}">${esc(n.nome)}</button>`).join('')}</div>
      </div>`).join('') || '<p class="ajuda-inline">Nenhuma missão.</p>';

      ligarPreview(App2, corpo);
    }

    function ligarPreview(App2, corpo) {
      const d = rascunho;
      const redes = () => pintarPreview(App2, corpo);
      // campos de texto (sem re-render → não perde foco)
      corpo.querySelectorAll('#av-locais [data-lk]').forEach((row) => {
        const l = d.locais.find((x) => x._key === row.dataset.lk); if (!l) return;
        row.querySelectorAll('[data-f]').forEach((inp) => { inp.oninput = () => { l[inp.dataset.f] = inp.value; }; });
        row.querySelector('[data-av-rm]').onclick = () => { d.locais = d.locais.filter((x) => x._key !== l._key); redes(); };
      });
      const facRow = corpo.querySelector('#av-faccao [data-fac]');
      if (facRow && d.faccao) {
        facRow.querySelectorAll('[data-f]').forEach((inp) => { const on = inp.tagName === 'SELECT' ? 'onchange' : 'oninput'; inp[on] = () => { d.faccao[inp.dataset.f] = inp.value; }; });
        facRow.querySelector('[data-av-rm]').onclick = () => { d.faccao = null; d.npcs.forEach((n) => { n.naFaccao = false; }); redes(); };
      }
      corpo.querySelectorAll('#av-npcs [data-nk]').forEach((row) => {
        const n = d.npcs.find((x) => x._key === row.dataset.nk); if (!n) return;
        row.querySelectorAll('[data-f]').forEach((inp) => {
          if (inp.dataset.f === 'localKey') inp.onchange = () => { n.localKey = inp.value || null; };
          else if (inp.dataset.f === 'naFaccao') inp.onchange = () => { n.naFaccao = inp.checked; };
          else inp.oninput = () => { n[inp.dataset.f] = inp.value; };
        });
        row.querySelector('[data-av-rm]').onclick = () => { d.npcs = d.npcs.filter((x) => x._key !== n._key); d.missoes.forEach((m) => { m.npcKeys = (m.npcKeys || []).filter((k) => k !== n._key); }); redes(); };
      });
      corpo.querySelectorAll('#av-missoes [data-mk]').forEach((row) => {
        const m = d.missoes.find((x) => x._key === row.dataset.mk); if (!m) return;
        row.querySelectorAll('[data-f]').forEach((inp) => {
          if (inp.dataset.f === 'localKey') inp.onchange = () => { m.localKey = inp.value || null; };
          else if (inp.dataset.f === 'objetivos') inp.oninput = () => { m.objetivos = inp.value.split('\n').map((s) => s.trim()).filter(Boolean); };
          else inp.oninput = () => { m[inp.dataset.f] = inp.value; };
        });
        row.querySelectorAll('[data-av-npctog]').forEach((b) => { b.onclick = () => { const k = b.dataset.avNpctog; m.npcKeys = m.npcKeys || []; const i = m.npcKeys.indexOf(k); if (i >= 0) m.npcKeys.splice(i, 1); else m.npcKeys.push(k); redes(); }; });
        row.querySelector('[data-av-rm]').onclick = () => { d.missoes = d.missoes.filter((x) => x._key !== m._key); redes(); };
      });
      // Adicionar item em branco
      corpo.querySelectorAll('[data-av-add]').forEach((b) => { b.onclick = () => {
        const nk = mkKeyer(); const key = 'u' + Date.now().toString(36) + Math.floor(rascunho.locais.length + rascunho.npcs.length + rascunho.missoes.length);
        const tipo = b.dataset.avAdd;
        if (tipo === 'local') d.locais.push({ _key: key, nome: '', descricao: '', notas: '' });
        else if (tipo === 'npc') d.npcs.push({ _key: key, nome: '', papel: '', voz: '', segredos: '', notas: '', localKey: null, naFaccao: false });
        else if (tipo === 'missao') d.missoes.push({ _key: key, titulo: '', descricao: '', objetivos: [], recompensa: '', localKey: null, npcKeys: [] });
        else if (tipo === 'faccao') d.faccao = { nome: '', objetivo: '', tipo: 'guilda', atitude: 'neutra', notas: '' };
        redes();
      }; });
      // Regenerar seção (IA)
      corpo.querySelectorAll('[data-av-regen]').forEach((b) => { b.onclick = async () => {
        const secao = b.dataset.avRegen; b.disabled = true; b.textContent = 'Regenerando…';
        try { const novo = await regenerarSecao(rascunho, secao, opts, {}); rascunho = novo; }
        catch (e) { App2.toast('Falha ao regenerar: ' + (e && e.message), 'erro'); }
        const cc = document.getElementById('av-corpo'); if (cc) pintarPreview(App2, cc);
      }; });
      corpo.querySelector('#av-voltar').onclick = () => { etapaAtual = 'config'; pintarConfig(App2, corpo); };
      corpo.querySelector('#av-descartar').onclick = () => App2.confirmar('Descartar rascunho', 'Descartar a aventura gerada? Isto não afeta a campanha.', () => { rascunho = null; App2.fecharModal(); }, 'Descartar');
      corpo.querySelector('#av-inserir').onclick = () => inserir(App2, rascunho);
    }
  }

  g.DND.aventura = {
    TAMANHOS, TONS, ATITUDES_FAC, TIPOS_FAC,
    _sanitizar, _gerarFallback, _aplicar, _mkKeyer: mkKeyer,
    gerar, regenerarSecao, inserir, abrir,
  };
})(typeof window !== 'undefined' ? window : globalThis);
