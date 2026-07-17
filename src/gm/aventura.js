/* Núcleo de geração de aventura inicial: monta uma aventura INTERLIGADA (premissa +
 * locais + NPCs + missões + facção) de forma determinística e a aplica na campanha.
 * SÓ helpers puros (_gerarFallback/_sanitizar/_aplicar) sem DOM/commit — testáveis no QG
 * e reusados pelo gerador de roteiros (roteiroGen N1–N5, que substituiu o antigo modal). */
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

  // Só o núcleo puro é exportado — o gerador (roteiroGen) e o QG reusam estes 3.
  // O antigo gerador-modal (abrir/gerar/preview) saiu: substituido pelo roteiroGen N1–N5.
  g.DND.aventura = { _sanitizar, _gerarFallback, _aplicar };
})(typeof window !== 'undefined' ? window : globalThis);
